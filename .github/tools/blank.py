#!/usr/bin/env python3
"""Finds links and buttons whose words cannot be seen, because the words and what is behind them have almost the same colour.
check.py reads the files only, so it cannot see this; here a real browser works out the colours (December 2026).

    python3 .github/tools/blank.py            every page, light and dark
    python3 .github/tools/blank.py work/solar.html ...

Needs Google Chrome and, beside this file, cdp3w.py. Exit code 1 when something is found."""
import glob, http.server, json, os, socketserver, sys, threading, functools
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from cdp3w import Browser
ROOT = os.environ.get('SITE') or os.path.dirname(os.path.dirname(HERE))
pages = sys.argv[1:] or [os.path.relpath(p, ROOT) for p in sorted(glob.glob(ROOT + '/*.html') + glob.glob(ROOT + '/work/*.html')) if not p.endswith('index-old.html')]
class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
    def handle_one_request(self):
        try: super().handle_one_request()
        except (BrokenPipeError, ConnectionResetError): self.close_connection = True
class Server(socketserver.ThreadingTCPServer): daemon_threads = True; allow_reuse_address = True
srv = Server(('127.0.0.1', 0), functools.partial(Quiet, directory=ROOT)); port = srv.server_address[1]
threading.Thread(target=srv.serve_forever, daemon=True).start()
JS = r"""(function(){
  function rgb(s){var m=s.match(/[\d.]+/g);return m?m.map(Number):[0,0,0,0]}
  function lum(c){var v=[0,1,2].map(function(i){var x=c[i]/255;return x<=.03928?x/12.92:Math.pow((x+.055)/1.055,2.4)});return .2126*v[0]+.7152*v[1]+.0722*v[2]}
  function behind(e){var own=['::before','::after'].some(function(n){var s=getComputedStyle(e,n);return s.content!=='none'&&(s.backgroundImage!=='none'||(rgb(s.backgroundColor)[3]!==0))&&/absolute/.test(s.position)});if(own||[].some.call(e.children,function(c){return getComputedStyle(c).position==='absolute'}))return null; /* its ground is a drawing of its own, as on the crayons of MoodPeek */
    for(;e;e=e.parentElement){var s=getComputedStyle(e);
    /* an underline drawn as a background has no height or width of its own, so it covers nothing */
    if(s.backgroundImage!=='none'&&!/^(0(px|%)?|100%) [\d.]+px|^0(px|%)?( |$)/.test(s.backgroundSize))return null;
    var c=rgb(s.backgroundColor);if(c.length<4||c[3]>.5)return c;
    /* a layer of its own can lie on anything, so its parents say nothing about what is behind it */
    if(/fixed|absolute|sticky/.test(s.position)||e.matches('header'))return null}return [255,255,255]}
  var out=[];document.querySelectorAll('a,button,summary,[role=button]').forEach(function(e){
    var t=e.textContent.trim();if(!t||e.querySelector('img,picture,video,canvas'))return;var s=getComputedStyle(e);
    if(e.closest('[hidden],.skip-link')&&!e.closest('[data-version]'))return;var b=behind(e);if(!b)return;var c=rgb(s.color);if(c.length>3&&c[3]<.5)return;
    var x=lum(c),y=lum(b),r=(Math.max(x,y)+.05)/(Math.min(x,y)+.05);if(r<1.5)out.push(t.replace(/\s+/g,' ').slice(0,40)+' ('+(e.className||e.tagName.toLowerCase()+' in '+(e.closest('[class]')||{}).className)+', '+r.toFixed(2)+')')});
  return JSON.stringify(out)})()"""
b = Browser(9977); total = 0
for p in pages:
    b.setup(w=1280, h=900, mobile=False); b.cmd('Page.navigate', {'url': 'http://127.0.0.1:%d/%s' % (port, p)})
    for _ in range(40):
        b.pump(.1)
        if b.js("document.readyState!=='loading'&&!!document.body"): break
    b.js("var st=document.createElement('style');st.textContent='*{transition:none!important;animation:none!important}';document.head.append(st);window.SiteLang&&SiteLang.set('en');1"); b.pump(.15)
    for t in ('light', 'dark'):
        b.js("document.documentElement.setAttribute('data-theme','%s');1" % t); b.pump(.05)
        f = json.loads(b.js(JS) or '[]')
        if f: print(p, t, len(f), f[:3])
        total += len(f)
b.close(); srv.shutdown(); print(len(pages), 'pages,', total, 'blank links or buttons (light and dark counted apart)'); sys.exit(1 if total else 0)
