"""Small headless Chrome driver over the DevTools protocol (no downloads: Chrome + websocket-client)."""
import base64, json, os, shutil, subprocess, tempfile, time, urllib.request
import websocket

CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
SCRATCH = None  # the system's own temporary folder
KEYS = {'Tab': (9, 'Tab', None), 'Enter': (13, 'Enter', '\r'), 'Escape': (27, 'Escape', None),
        'ArrowRight': (39, 'ArrowRight', None), 'ArrowLeft': (37, 'ArrowLeft', None),
        'ArrowDown': (40, 'ArrowDown', None), 'ArrowUp': (38, 'ArrowUp', None),
        'End': (35, 'End', None), 'Home': (36, 'Home', None), ' ': (32, 'Space', ' ')}


class Browser:
    def __init__(self, port, lang='en-US'):
        self.port = port
        self.dir = tempfile.mkdtemp(prefix='cdp3-', dir=SCRATCH)
        args = [CHROME, '--headless=new', '--remote-debugging-port=%d' % port, '--remote-allow-origins=*',
                '--user-data-dir=' + self.dir, '--no-first-run', '--no-default-browser-check',
                '--disable-background-networking', '--disable-component-update', '--disable-sync',
                '--hide-scrollbars', '--mute-audio', '--lang=' + lang, '--accept-lang=' + lang,
                '--window-size=1280,900',
                # the same as Playwright's defaults: keep the page's renderer and timers at full priority
                '--disable-background-timer-throttling', '--disable-backgrounding-occluded-windows',
                '--disable-renderer-backgrounding', '--disable-ipc-flooding-protection', '--disable-hang-monitor',
                'about:blank']
        self.proc = subprocess.Popen(args, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        page = None
        for _ in range(600):
            try:
                tabs = json.load(urllib.request.urlopen('http://127.0.0.1:%d/json' % port, timeout=1))
                pages = [t for t in tabs if t.get('type') == 'page']
                if pages:
                    page = pages[0]; break
            except Exception:
                pass
            time.sleep(0.1)
        if not page:
            raise RuntimeError('Chrome did not start')
        self.ws = websocket.create_connection(page['webSocketDebuggerUrl'], timeout=60, suppress_origin=True)
        self.mid = 0
        self.events, self.logs, self.errors = [], [], []
        self.on_fetch = None
        self.locale = None
        for d in ('Page.enable', 'Runtime.enable', 'Log.enable', 'Network.enable'):
            self.cmd(d)

    # ---- protocol ----
    def _event(self, m):
        meth = m.get('method')
        if not meth:
            return
        p = m.get('params', {})
        if meth == 'Fetch.requestPaused' and self.on_fetch:
            self.on_fetch(self, p); return
        if meth == 'Runtime.exceptionThrown':
            d = p.get('exceptionDetails', {})
            self.errors.append((d.get('exception') or {}).get('description') or d.get('text'))
        elif meth == 'Runtime.consoleAPICalled' and p.get('type') in ('error', 'warning'):
            self.logs.append(' '.join(str(a.get('value', a.get('description', ''))) for a in p.get('args', [])))
        elif meth == 'Log.entryAdded' and p.get('entry', {}).get('level') == 'error':
            self.logs.append(p['entry'].get('text', '') + ' ' + p['entry'].get('url', ''))
        self.events.append(m)

    def cmd(self, method, params=None, timeout=90):
        self.mid += 1
        i = self.mid
        self.ws.send(json.dumps({'id': i, 'method': method, 'params': params or {}}))
        end = time.time() + timeout
        while True:
            left = end - time.time()
            if left <= 0:
                raise TimeoutError(method)
            self.ws.settimeout(left)
            m = json.loads(self.ws.recv())
            if m.get('id') == i:
                if 'error' in m:
                    raise RuntimeError('%s: %s' % (method, m['error']))
                return m.get('result', {})
            self._event(m)

    def pump(self, secs):
        end = time.time() + secs
        while True:
            left = end - time.time()
            if left <= 0:
                return
            self.ws.settimeout(left)
            try:
                m = json.loads(self.ws.recv())
            except websocket.WebSocketTimeoutException:
                return
            self._event(m)

    def wait_event(self, name, timeout=30):
        start = len(self.events)
        end = time.time() + timeout
        while time.time() < end:
            for m in self.events[start:]:
                if m.get('method') == name:
                    return m
            start = len(self.events)
            self.pump(0.05)
        return None

    # ---- page ----
    def setup(self, w=390, h=844, mobile=True, dpr=1, theme=None, reduced=False, locale=None):
        self.cmd('Emulation.setDeviceMetricsOverride', {'width': w, 'height': h, 'deviceScaleFactor': dpr, 'mobile': mobile})
        self.cmd('Emulation.setTouchEmulationEnabled', {'enabled': bool(mobile), 'maxTouchPoints': 5 if mobile else 1})
        self.cmd('Emulation.setEmulatedMedia', {'features': [
            {'name': 'prefers-color-scheme', 'value': theme or ''},
            {'name': 'prefers-reduced-motion', 'value': 'reduce' if reduced else ''}]})
        if locale and locale != self.locale:
            try:
                self.cmd('Emulation.setLocaleOverride', {'locale': ''})
            except Exception:
                pass
            self.cmd('Emulation.setLocaleOverride', {'locale': locale})
            self.locale = locale

    def open(self, url, wait=1.0, **kw):
        self.setup(**kw)
        n = len(self.events)
        self.cmd('Page.navigate', {'url': url})
        end = time.time() + 45
        while time.time() < end:
            if any(m.get('method') == 'Page.loadEventFired' for m in self.events[n:]):
                break
            self.pump(0.05)
        self.pump(wait)

    def js(self, expr, await_promise=True):
        r = self.cmd('Runtime.evaluate', {'expression': expr, 'returnByValue': True, 'awaitPromise': await_promise}, timeout=180)
        if 'exceptionDetails' in r:
            d = r['exceptionDetails']
            raise RuntimeError((d.get('exception') or {}).get('description') or d.get('text'))
        return r['result'].get('value')

    def key(self, name, shift=False):
        kc, code, text = KEYS[name]
        base = {'key': name if name != ' ' else ' ', 'code': code, 'windowsVirtualKeyCode': kc,
                'nativeVirtualKeyCode': kc, 'modifiers': 8 if shift else 0}
        down = dict(base, type='keyDown' if text else 'rawKeyDown')
        if text:
            down['text'] = text; down['unmodifiedText'] = text
        self.cmd('Input.dispatchKeyEvent', down)
        self.cmd('Input.dispatchKeyEvent', dict(base, type='keyUp'))
        self.pump(0.05)

    def shot(self, path, full=False):
        p = {'format': 'png'}
        if full:
            m = self.cmd('Page.getLayoutMetrics')
            cs = m.get('cssContentSize') or m['contentSize']
            p['clip'] = {'x': 0, 'y': 0, 'width': cs['width'], 'height': cs['height'], 'scale': 1}
            p['captureBeyondViewport'] = True
        data = self.cmd('Page.captureScreenshot', p)['data']
        if not path.startswith('/'):
            path = os.path.join(SCRATCH or '.', path)
        with open(path, 'wb') as f:
            f.write(base64.b64decode(data))
        return path

    def intercept(self, patterns, handler):
        self.on_fetch = handler
        self.cmd('Fetch.enable', {'patterns': patterns})

    def fulfill(self, rid, body, ctype='text/html; charset=utf-8', status=200):
        if isinstance(body, str):
            body = body.encode('utf-8')
        self.cmd('Fetch.fulfillRequest', {'requestId': rid, 'responseCode': status,
                                          'responseHeaders': [{'name': 'Content-Type', 'value': ctype},
                                                              {'name': 'Cache-Control', 'value': 'no-store'}],
                                          'body': base64.b64encode(body).decode()})

    def cont(self, rid):
        self.cmd('Fetch.continueRequest', {'requestId': rid})

    def close(self):
        try:
            self.ws.close()
        except Exception:
            pass
        self.proc.terminate()
        try:
            self.proc.wait(5)
        except Exception:
            self.proc.kill()
        shutil.rmtree(self.dir, ignore_errors=True)
