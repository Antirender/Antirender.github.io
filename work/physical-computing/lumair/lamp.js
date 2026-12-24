/* LUMAIR, the lamp a visitor can work (December 2026). Styles: lamp.css.
   1. The rule: computeTier() from the lamp's own sketch, sketch_nov5a.ino, lines 17 to 57, kept branch by branch.
      The limits and the margin (HYS) are the numbers a visitor can drag.
   2. The room: simulated. A hand warms the sensor, an open window cools the room, and the sensor is read every
      1.2 seconds with a jitter of a few tenths, as in the serial logs of the real one.
   3. The picture: two layers from a video of the finished lamp, room light and lamp light, added up in WebGL.
      Without WebGL the still picture stays and everything else still works.
   4. The parts: on the picture and in the list. Press, hold, or use Enter and Space.
   5. The bench: the code with the line that ran, the last minute of readings, and how often the colour changed. */
(function () {
  var hero = document.querySelector('.lw-hero'), bench = document.querySelector('.lw-bench');
  if (!hero || !bench) return;
  var root = document.documentElement, box = document.querySelector('.lm');
  var still = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var base = hero.getAttribute('data-base');

  /* ---- words ---- */
  var T = {
    en: { room: 'Room temperature', plot: 'Readings of the last minute, with the colour the lamp chose for each', on: 'on', off: 'off', shut: 'shut', open: 'open', dark: 'dark', bright: 'bright', covered: 'covered',
      sOff: 'The lamp is off. Tap the switch on top.',
      GREEN: 'Green: the room is comfortable.', YELL: 'Yellow: it is getting warm. Open the window.', YELLo: 'Yellow: still warm. The window is open, give it a moment.',
      RED: 'Red: too hot. Open the window.', REDo: 'Red: too hot. The window is open, give it a moment.', BLUE: 'Blue: it is cold.', BLUEo: 'Blue: it is cold now. Shut the window.',
      up: 'It is past {l} °C, and the lamp waits. It changes at {n} °C.', down: 'It is back under {l} °C, and the lamp waits. It changes at {n} °C.',
      held: 'Your hand is on the sensor.', cover: 'The light sensor is covered, so the lamp dims.', now: 'now', ago: '1 minute ago' },
    zh: { room: '室温', plot: '最近一分钟的读数，以及灯为每次读数选的颜色', on: '开', off: '关', shut: '关着', open: '开着', dark: '暗', bright: '亮', covered: '被挡住',
      sOff: '灯关着。点一下顶上的开关。',
      GREEN: '绿色：房间很舒服。', YELL: '黄色：开始热了，打开窗户吧。', YELLo: '黄色：还有点热。窗户开着，稍等一下。',
      RED: '红色：太热了，打开窗户吧。', REDo: '红色：太热了。窗户开着，稍等一下。', BLUE: '蓝色：有点冷。', BLUEo: '蓝色：现在冷了，关上窗户吧。',
      up: '已经过了 {l} °C，灯还在等。到 {n} °C 才换颜色。', down: '已经回到 {l} °C 以下，灯还在等。到 {n} °C 才换颜色。',
      held: '你的手正捂着传感器。', cover: '光线传感器被挡住了，灯跟着变暗。', now: '现在', ago: '1 分钟前' },
    tw: { room: '室溫', plot: '最近一分鐘的讀數，以及燈為每次讀數選的顏色', on: '開', off: '關', shut: '關著', open: '開著', dark: '暗', bright: '亮', covered: '被擋住',
      sOff: '燈關著。點一下頂上的開關。',
      GREEN: '綠色：房間很舒服。', YELL: '黃色：開始熱了，打開窗戶吧。', YELLo: '黃色：還有點熱。窗戶開著，稍等一下。',
      RED: '紅色：太熱了，打開窗戶吧。', REDo: '紅色：太熱了。窗戶開著，稍等一下。', BLUE: '藍色：有點冷。', BLUEo: '藍色：現在冷了，關上窗戶吧。',
      up: '已經過了 {l} °C，燈還在等。到 {n} °C 才換顏色。', down: '已經回到 {l} °C 以下，燈還在等。到 {n} °C 才換顏色。',
      held: '你的手正捂著感測器。', cover: '光線感測器被擋住了，燈跟著變暗。', now: '現在', ago: '1 分鐘前' },
    ja: { room: '室温', plot: '直近 1 分間の測定値と、それぞれにランプが選んだ色', on: 'オン', off: 'オフ', shut: '閉', open: '開', dark: '暗い', bright: '明るい', covered: '覆われている',
      sOff: 'ランプは消えています。上のスイッチに触れてください。',
      GREEN: '緑：部屋は快適です。', YELL: '黄：暖かくなってきました。窓を開けてください。', YELLo: '黄：まだ暖かめです。窓は開いています。少し待ちましょう。',
      RED: '赤：暑すぎます。窓を開けてください。', REDo: '赤：暑すぎます。窓は開いています。少し待ちましょう。', BLUE: '青：寒い状態です。', BLUEo: '青：寒くなりました。窓を閉めてください。',
      up: '{l} °C を超えましたが、ランプは待っています。{n} °C で色が変わります。', down: '{l} °C を下回りましたが、ランプは待っています。{n} °C で色が変わります。',
      held: '手がセンサーを温めています。', cover: '光センサーが覆われ、ランプが暗くなります。', now: '現在', ago: '1 分前' },
    fr: { room: 'Température de la pièce', plot: 'Mesures de la dernière minute, avec la couleur choisie par la lampe', on: 'allumée', off: 'éteinte', shut: 'fermée', open: 'ouverte', dark: 'sombre', bright: 'clair', covered: 'couvert', lOn: 'allumé', lOff: 'éteint',
      sOff: 'La lampe est éteinte. Touchez l’interrupteur sur le dessus.',
      GREEN: 'Vert : la pièce est confortable.', YELL: 'Jaune : il commence à faire chaud. Ouvrez la fenêtre.', YELLo: 'Jaune : encore chaud. La fenêtre est ouverte, patientez un peu.',
      RED: 'Rouge : trop chaud. Ouvrez la fenêtre.', REDo: 'Rouge : trop chaud. La fenêtre est ouverte, patientez un peu.', BLUE: 'Bleu : il fait froid.', BLUEo: 'Bleu : il fait froid maintenant. Fermez la fenêtre.',
      up: 'Au-dessus de {l} °C, la lampe attend. Elle change à {n} °C.', down: 'Repassée sous {l} °C, la lampe attend. Elle change à {n} °C.',
      held: 'Votre main est sur le capteur.', cover: 'Le capteur de lumière est couvert, la lampe baisse.', now: 'maintenant', ago: 'il y a 1 minute' },
    de: { room: 'Raumtemperatur', plot: 'Messwerte der letzten Minute mit der Farbe, die die Lampe gewählt hat', on: 'an', off: 'aus', shut: 'zu', open: 'offen', dark: 'dunkel', bright: 'hell', covered: 'verdeckt',
      sOff: 'Die Lampe ist aus. Den Schalter oben antippen.',
      GREEN: 'Grün: Der Raum ist angenehm.', YELL: 'Gelb: Es wird warm. Fenster öffnen.', YELLo: 'Gelb: noch warm. Das Fenster ist offen, einen Moment warten.',
      RED: 'Rot: zu heiß. Fenster öffnen.', REDo: 'Rot: zu heiß. Das Fenster ist offen, einen Moment warten.', BLUE: 'Blau: Es ist kalt.', BLUEo: 'Blau: Jetzt ist es kalt. Fenster schließen.',
      up: 'Über {l} °C, und die Lampe wartet. Sie wechselt bei {n} °C.', down: 'Wieder unter {l} °C, und die Lampe wartet. Sie wechselt bei {n} °C.',
      held: 'Deine Hand liegt auf dem Sensor.', cover: 'Der Lichtsensor ist verdeckt, die Lampe wird dunkler.', now: 'jetzt', ago: 'vor 1 Minute' }
  };
  function lang() { var l = root.getAttribute('lang') || 'en'; l = l === 'zh-Hans' ? 'zh' : l === 'zh-Hant' ? 'tw' : l.slice(0, 2); return T[l] ? l : 'en'; }
  function w(k) { return T[lang()][k] || T.en[k]; }
  function num(v, d) { var s = v.toFixed(d === undefined ? 1 : d); return /^(fr|de)$/.test(lang()) ? s.replace('.', ',') : s; }

  /* ---- 1. the rule ---- */
  var DEF = { B: 16, G: 26, Y: 34, H: 0.7 }, P = { B: 16, G: 26, Y: 34, H: 0.7 };
  var NAME = { B: 'T_BLUE_MAX', G: 'T_GREEN_MAX', Y: 'T_YELL_MAX' };
  /* each branch: comparisons that must all hold, then the tier it returns. n is the line number in the sketch */
  var CASES = {
    BLUE: { n: 35, b: [[[['>', 'B', 1], ['<=', 'G', -1]], 'GREEN'], [[['>', 'G', 1], ['<=', 'Y', -1]], 'YELL'], [[['>=', 'Y', 1]], 'RED']] },
    GREEN: { n: 40, b: [[[['<=', 'B', -1]], 'BLUE'], [[['>', 'G', 1], ['<=', 'Y', -1]], 'YELL'], [[['>=', 'Y', 1]], 'RED']] },
    YELL: { n: 45, b: [[[['<=', 'G', -1], ['>', 'B', 1]], 'GREEN'], [[['<=', 'B', -1]], 'BLUE'], [[['>=', 'Y', 1]], 'RED']] },
    RED: { n: 50, b: [[[['<', 'Y', -1], ['>', 'G', 1]], 'YELL'], [[['<=', 'G', -1], ['>', 'B', 1]], 'GREEN'], [[['<=', 'B', -1]], 'BLUE']] }
  };
  function lim(c) { return Math.round((P[c[1]] + c[2] * P.H) * 100) / 100; }
  function test(t, c) { var l = lim(c); return c[0] === '>' ? t > l : c[0] === '>=' ? t >= l : c[0] === '<' ? t < l : t <= l; }
  function computeTier(t, last) {
    var b = CASES[last].b;
    for (var i = 0; i < b.length; i++) if (b[i][0].every(function (c) { return test(t, c); })) return { tier: b[i][1], line: i };
    return { tier: last, line: 3 };
  }
  function plain(t) { return t <= P.B ? 'BLUE' : t <= P.G ? 'GREEN' : t <= P.Y ? 'YELL' : 'RED'; }

  /* ---- 2. the room ---- */
  var KEEP = 50, EVERY = 1.2;
  var S = { on: true, window: false, lights: false, hand: false, cover: false, home: 22, room: 22, sensor: 22 };
  var hist = [], shown = null, seed = 7;
  function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
  function read() { return Math.round((S.sensor + (rnd() - .5) * .6) * 10) / 10; }
  function judge() {
    var last = plain(hist[0].t);
    hist.forEach(function (h, i) { h.from = last; var r = computeTier(h.t, last); h.tier = i ? r.tier : last; h.line = r.line; last = h.tier; });
    shown = hist[hist.length - 1];
  }
  function fill() { hist = []; for (var i = 0; i < KEEP; i++) hist.push({ t: read() }); judge(); }
  function push() {
    var last = shown.tier, h = { t: read(), from: last }, r = computeTier(h.t, last);
    h.tier = r.tier; h.line = r.line;
    hist.push(h); if (hist.length > KEEP) hist.shift();
    shown = h;
  }
  function changes() { var n = 0; for (var i = 1; i < hist.length; i++) if (hist[i].tier !== hist[i - 1].tier) n++; return n; }
  function step(dt) {
    var out = S.window ? 10 : S.home;
    S.room += (out - S.room) * (1 - Math.exp(-dt / (S.window ? 9 : 7)));
    var to = S.hand ? 37 : S.room, tau = S.hand ? 6 : S.window ? 4 : S.sensor > S.room + 1 ? 13 : 3;
    S.sensor += (to - S.sensor) * (1 - Math.exp(-dt / tau));
  }

  /* ---- 3. the picture ---- */
  var LED = { BLUE: [.05, .42, 1], GREEN: [.05, 1.15, .16], YELL: [1, 1, .05], RED: [1, .05, .04] };
  var CSSC = { BLUE: '#7cb4ff', GREEN: '#5fd68a', YELL: '#f5cc3d', RED: '#ff8a80' };
  var FS = 'precision highp float;varying vec2 p;uniform sampler2D A,E;uniform vec3 led;uniform float room,ex;' +
    'vec3 lin(vec3 c){return mix(c/12.92,pow((c+.055)/1.055,vec3(2.4)),step(.04045,c));}' +
    'vec3 enc(vec3 c){c=clamp(c,0.,1.);return mix(12.92*c,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c));}' +
    'void main(){vec3 l=lin(texture2D(E,p).rgb)*1.25*led;' +
    'vec3 lit=vec3(l.r+.033*l.g,l.g+.023*l.r+.002*l.b,l.b+.183*l.g+.006*l.r);' +
    'vec3 x=(lin(texture2D(A,p).rgb)*room*mix(vec3(.92,.97,1.1),vec3(1.),smoothstep(.1,1.,room))+lit)*ex;' +
    'float m=max(x.r,max(x.g,x.b)),over=clamp((m-.8)/2.2,0.,1.);' +
    'vec3 y=x/max(m,1e-5)*(m<.6?m:.6+.4*(1.-exp(-(m-.6)/.4)));' +
    'y=mix(y,vec3(max(y.r,max(y.g,y.b))),over);' +
    'float n=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5;' +
    'gl_FragColor=vec4(enc(y)+n/255.,1.);}';
  var VS = 'attribute vec2 a;varying vec2 p;uniform vec4 crop;void main(){p=crop.xy+(a*vec2(.5,-.5)+.5)*crop.zw;gl_Position=vec4(a,0.,1.);}';
  function View(cv, crop, max) {
    var gl; try { gl = cv.getContext('webgl', { alpha: false, antialias: false }); } catch (_) {}
    if (!gl) return null;
    function sh(t, s) { var o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return o; }
    var pr = gl.createProgram();
    gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return null;
    gl.useProgram(pr);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    var a = gl.getAttribLocation(pr, 'a'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
    var u = {}; ['A', 'E', 'led', 'room', 'ex', 'crop'].forEach(function (k) { u[k] = gl.getUniformLocation(pr, k); });
    this.gl = gl; this.u = u; this.cv = cv; this.crop = crop; this.max = max; this.ok = false; this.seen = true;
    cv.addEventListener('webglcontextlost', function () { cv.classList.remove('is-ready'); cv.style.display = 'none'; });
  }
  View.prototype.load = function (imgs) {
    var gl = this.gl;
    imgs.forEach(function (im, i) {
      gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, im);
      [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]].forEach(function (q) { gl.texParameteri(gl.TEXTURE_2D, q[0], q[1]); });
    });
    gl.uniform1i(this.u.A, 0); gl.uniform1i(this.u.E, 1); gl.uniform4fv(this.u.crop, this.crop);
    this.ok = true; this.size();
  };
  View.prototype.size = function () {
    var r = this.cv.getBoundingClientRect(), d = Math.min(window.devicePixelRatio || 1, 2);
    var W = Math.max(1, Math.min(this.max, Math.round(r.width * d))), H = Math.max(1, Math.round(W * r.height / Math.max(1, r.width)));
    if (this.cv.width !== W || this.cv.height !== H) { this.cv.width = W; this.cv.height = H; this.gl.viewport(0, 0, W, H); }
  };
  View.prototype.draw = function () {
    if (!this.ok || !this.seen) return;
    var g = this.gl, u = this.u, k = now.b;
    g.uniform3f(u.led, now.c[0] * k, now.c[1] * k, now.c[2] * k); g.uniform1f(u.room, now.r); g.uniform1f(u.ex, now.e);
    g.drawArrays(g.TRIANGLE_STRIP, 0, 4);
    this.cv.classList.add('is-ready');
  };
  var now = { c: LED.GREEN.slice(), b: .8, r: .065, e: 1.4 }, raf = 0, lastT = 0;
  /* the lamp follows the light in the room: bright room, bright lamp; dark or covered sensor, dim lamp */
  function goal() {
    var seen = S.cover ? 0 : S.lights ? 1 : .55;
    return { c: LED[shown.tier], b: S.on ? .28 + .85 * seen : 0, r: S.lights ? 1 : .065, e: S.lights ? .9 : 1.4 };
  }
  function views() { return [vHero, vMini].filter(Boolean); }
  function frame(t) {
    raf = 0;
    var g = goal(), dt = Math.min(.05, (t - lastT) / 1000 || .016), k = still ? 1 : 1 - Math.exp(-dt / .11), far = 0; lastT = t;
    function go(a, b) { var d = b - a; far = Math.max(far, Math.abs(d)); return Math.abs(d) < .002 ? b : a + d * k; }
    now.c = now.c.map(function (v, i) { return go(v, g.c[i]); });
    now.b = go(now.b, g.b); now.r = go(now.r, g.r); now.e = go(now.e, g.e);
    views().forEach(function (v) { v.draw(); });
    if (far > .002) paint();
  }
  function paint() { if (!raf) { lastT = performance.now(); raf = requestAnimationFrame(frame); } }

  var vHero = new View(hero.querySelector('canvas'), [0, 0, 1, 1], 1920);
  var vMini = new View(bench.querySelector('.lw-mini canvas'), [590 / 1920, .06, 720 / 1920, .9], 420);
  if (!vHero.gl) vHero = null; if (!vMini.gl) vMini = null;
  if (vHero) {
    Promise.all(['lamp-room.webp', 'lamp-light.webp'].map(function (f) {
      return new Promise(function (ok, no) { var im = new Image(); im.onload = function () { ok(im); }; im.onerror = no; im.src = base + f; });
    })).then(function (imgs) { views().forEach(function (v) { v.load(imgs); }); paint(); }).catch(function () {});
    if ('ResizeObserver' in window) new ResizeObserver(function () { views().forEach(function (v) { if (v.ok) v.size(); }); paint(); }).observe(hero);
  }

  /* ---- 4. the parts ---- */
  var say = hero.querySelector('.lw-say span'), spots = [].slice.call(hero.querySelectorAll('.lw-spot')), rows = [].slice.call(hero.querySelectorAll('.lw-row'));
  var heat = hero.querySelector('.lw-heat'), lastSay = '';
  function both(part) { return spots.concat(rows).filter(function (e) { return e.getAttribute('data-part') === part; }); }
  function line() {
    if (!S.on) return w('sOff');
    if (S.cover) return w('cover');
    var t = shown.t, tier = shown.tier;
    if (plain(t) !== tier) { /* inside the margin of the nearest limit: say where it will change */
      var l = [P.B, P.G, P.Y].sort(function (a, b) { return Math.abs(a - t) - Math.abs(b - t); })[0], up = t > l;
      return w(up ? 'up' : 'down').replace('{l}', num(l, l % 1 ? 1 : 0)).replace('{n}', num(l + (up ? P.H : -P.H)));
    }
    if (S.hand && tier === 'GREEN') return w('held');
    return w(tier + (S.window && tier !== 'GREEN' ? 'o' : ''));
  }
  function tell() {
    var s = line(); if (s !== lastSay) { say.textContent = s; lastSay = s; }
    var v = { 'switch': w(S.on ? 'on' : 'off'), heat: num(shown.t) + ' °C', light: w(S.cover ? 'covered' : S.lights ? 'bright' : 'dark'),
      window: w(S.window ? 'open' : 'shut'), lights: S.lights ? (T[lang()].lOn || w('on')) : (T[lang()].lOff || w('off')) };
    rows.forEach(function (r) { r.querySelector('output').textContent = v[r.getAttribute('data-part')]; });
    both('switch').forEach(function (e) { e.setAttribute('aria-pressed', S.on); });
    both('window').forEach(function (e) { e.setAttribute('aria-pressed', S.window); });
    both('lights').forEach(function (e) { e.setAttribute('aria-pressed', S.lights); });
    bench.querySelector('.lw-mini').setAttribute('aria-pressed', S.on);
    box.style.setProperty('--lamp', S.on ? CSSC[shown.tier] : '#5a565c');
    wire();
  }
  /* the messages between the lamp and the phone, further down: the ones the lamp sends follow this lamp */
  var link = document.querySelector('.lm-link');
  function wire() {
    if (!link) return;
    var v = { t: shown.t.toFixed(1), t2: num(shown.t) + ' °C', l: S.lights && !S.cover ? 1 : 0, s: shown.tier === 'YELL' ? 'YELLOW' : shown.tier, p: S.on ? 1 : 0 };
    [].forEach.call(link.querySelectorAll('[data-say]'), function (e) { var s = String(v[e.getAttribute('data-say')]); if (e.textContent !== s) e.textContent = s; });
  }
  function used() { spots.forEach(function (e) { e.classList.remove('is-next'); }); }
  var ACT = {
    'switch': function () { S.on = !S.on; }, window: function () { S.window = !S.window; }, lights: function () { S.lights = !S.lights; }
  };
  function act(part) { ACT[part](); tell(); paint(); }
  function hold(part, on) {
    var k = part === 'heat' ? 'hand' : 'cover';
    if (S[k] === on) return;
    S[k] = on; both(part).forEach(function (e) { e.classList.toggle('is-held', on); });
    if (on) used();
    tell(); paint();
  }
  spots.concat(rows).forEach(function (el) {
    var part = el.getAttribute('data-part');
    function lit(on) { both(part).forEach(function (e) { e.classList.toggle('is-lit', on); }); }
    el.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') lit(true); });
    el.addEventListener('pointerleave', function () { lit(false); });
    if (!el.hasAttribute('data-hold')) { el.addEventListener('click', function () { act(part); }); return; }
    var byHand = false;
    el.addEventListener('pointerdown', function (e) {
      if (e.button) return;
      byHand = true; try { el.setPointerCapture(e.pointerId); } catch (_) {}
      hold(part, true);
    });
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function (n) { el.addEventListener(n, function () { hold(part, false); }); });
    el.addEventListener('contextmenu', function (e) { e.preventDefault(); });
    el.addEventListener('keydown', function (e) { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); byHand = true; hold(part, true); } });
    el.addEventListener('keyup', function (e) { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); hold(part, false); } });
    el.addEventListener('blur', function () { hold(part, false); });
    /* a screen reader sends a click alone: keep the hand there for four seconds */
    el.addEventListener('click', function () { if (byHand) { byHand = false; return; } hold(part, true); setTimeout(function () { hold(part, false); }, 4000); });
  });
  bench.querySelector('.lw-mini').addEventListener('click', function () { act('switch'); });

  /* ---- 5. the bench ---- */
  var code = bench.querySelector('.lw-lines'), counter = bench.querySelector('.lw-count b'), svg = bench.querySelector('.lw-plot svg');
  var caseNow = null, NS = 'http://www.w3.org/2000/svg';
  function esc(s) { return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function row(n, indent, html, cls) { return '<div class="lw-ln' + (cls ? ' ' + cls : '') + '" data-n="' + n + '"><span aria-hidden="true">' + n + '</span><code style="--in:' + indent + '">' + html + '<span class="ev' + (/ return |return<\/span>/.test(html) && /if<\/span>/.test(html) ? '' : ' none') + '"></span></code></div>'; }
  function cond(cs) { return cs.map(function (c) { return 't ' + esc(c[0]) + ' ' + NAME[c[1]] + (c[2] > 0 ? ' + ' : ' - ') + 'HYS'; }).join(' &amp;&amp; '); }
  function drawCase(name) {
    var c = CASES[name], h = row(c.n, 2, '<span class="k">case</span> <span class="t">' + name + '</span>:');
    c.b.forEach(function (b, i) { h += row(c.n + 1 + i, 3, '<span class="k">if</span> (' + cond(b[0]) + ') <span class="k">return</span> <span class="t">' + b[1] + '</span>;'); });
    h += row(c.n + 4, 3, '<span class="k">return</span> <span class="t">' + name + '</span>;');
    code.innerHTML = h; caseNow = name;
  }
  function trace() {
    var from = shown.from; if (caseNow !== from) drawCase(from);
    var c = CASES[from], t = shown.t;
    [].forEach.call(code.children, function (d, i) {
      if (!i) return;
      var ev = d.querySelector('.ev'), k = i - 1;
      d.classList.toggle('is-run', k === shown.line);
      if (k < 3 && k <= shown.line) ev.textContent = '// ' + c.b[k][0].map(function (q) { return t.toFixed(1) + ' ' + q[0] + ' ' + lim(q).toFixed(1); }).join(' && ') + (k === shown.line ? ': true' : ': false');
      else ev.textContent = '';
    });
  }
  function el(n, a, p) { var e = document.createElementNS(NS, n); for (var k in a) e.setAttribute(k, a[k]); p.appendChild(e); return e; }
  var yr = null;
  function plot() {
    var W = 480, H = 190, L = 38, R = 6, top = 8, bot = 34, lo = Infinity, hi = -Infinity;
    hist.forEach(function (h) { lo = Math.min(lo, h.t); hi = Math.max(hi, h.t); });
    var want = [lo - 1.2, hi + 1.2]; if (want[1] - want[0] < 4) { var mid = (want[0] + want[1]) / 2; want = [mid - 2, mid + 2]; }
    /* the nearest limit stays in view, so the band the lamp waits in is always there to aim for */
    var near1 = ['B', 'G', 'Y'].map(function (k) { return P[k]; }).sort(function (a, b) { return Math.abs(a - shown.t) - Math.abs(b - shown.t); })[0];
    want = [Math.min(want[0], near1 - P.H - .5), Math.max(want[1], near1 + P.H + .5)];
    yr = want;
    function Y(v) { return top + (H - top - bot) * (1 - (v - yr[0]) / (yr[1] - yr[0])); }
    function X(i) { return L + (W - L - R) * (i + .5) / KEEP; }
    svg.setAttribute('aria-label', w('plot'));
    svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H); svg.textContent = '';
    var bw = (W - L - R) / KEEP, y0 = top, y1 = H - bot;
    ['B', 'G', 'Y'].forEach(function (k) {
      var a = Y(P[k] + P.H), b = Y(P[k] - P.H), m = Y(P[k]);
      if (b < y0 || a > y1) return;
      a = Math.max(a, y0); b = Math.min(b, y1);
      if (P.H > 0) el('rect', { x: L, width: W - L - R, y: a, height: Math.max(0, b - a), fill: 'rgba(224,168,104,.16)' }, svg);
      if (m >= y0 && m <= y1) {
        el('line', { x1: L, x2: W - R, y1: m, y2: m, stroke: '#e0a868', 'stroke-width': 1.2 }, svg);
        el('text', { x: L - 6, y: m + 4.5, 'text-anchor': 'end' }, svg).textContent = num(P[k], P[k] % 1 ? 1 : 0) + '°';
      }
    });
    var run = null;
    hist.forEach(function (h, i) {
      if (i && hist[i - 1].tier === h.tier) run.setAttribute('width', +run.getAttribute('width') + bw);
      else run = el('rect', { x: X(i) - bw / 2, width: bw, y: y1 + 6, height: 12, fill: CSSC[h.tier] }, svg);
      el('circle', { cx: X(i), cy: Y(h.t), r: i === hist.length - 1 ? 4 : 2.3, fill: i === hist.length - 1 ? '#fff' : '#b9ada0' }, svg);
    });
    el('text', { x: L, y: H - 3 }, svg).textContent = w('ago');
    el('text', { x: W - R, y: H - 3, 'text-anchor': 'end' }, svg).textContent = w('now');
  }
  function show() { trace(); plot(); counter.textContent = changes(); }

  /* the numbers in the code: drag sideways, or use the arrow keys */
  var RANGE = { B: [5, 24, .5, 1], G: [18, 32, .5, 1], Y: [28, 40, .5, 1], H: [0, 3, .1, 1], R: [8, 38, .5, 1] };
  var nums = [].slice.call(bench.querySelectorAll('.lw-num'));
  function getv(k) { return k === 'R' ? S.home : P[k]; }
  function numbers() {
    nums.forEach(function (n) {
      var k = n.getAttribute('data-k'), v = getv(k), s = k === 'R' ? num(v) : v.toFixed(1);
      if (n.textContent !== s) n.textContent = s;
      n.setAttribute('aria-valuenow', v);
      if (k === 'R') n.setAttribute('aria-label', w('room'));
      n.setAttribute('aria-valuetext', num(v) + ' °C');
    });
  }
  function setv(k, v) {
    var r = RANGE[k], lo = r[0], hi = r[1];
    if (k === 'B') hi = Math.min(hi, P.G - 2); if (k === 'G') { lo = Math.max(lo, P.B + 2); hi = Math.min(hi, P.Y - 2); } if (k === 'Y') lo = Math.max(lo, P.G + 2);
    v = Math.round(Math.max(lo, Math.min(hi, v)) / r[2]) * r[2]; v = Math.round(v * 10) / 10;
    if (v === getv(k)) return;
    if (k === 'R') { S.home = v; S.window = false; S.room = v; } else { P[k] = v; judge(); }
    numbers(); show(); tell(); paint();
  }
  nums.forEach(function (n) {
    var k = n.getAttribute('data-k'), r = RANGE[k], x0 = 0, v0 = 0, on = false;
    n.setAttribute('aria-valuemin', r[0]); n.setAttribute('aria-valuemax', r[1]);
    n.addEventListener('pointerdown', function (e) { if (e.button) return; on = true; x0 = e.clientX; v0 = getv(k); n.classList.add('is-drag'); n.setPointerCapture(e.pointerId); n.focus({ preventScroll: true }); e.preventDefault(); });
    n.addEventListener('pointermove', function (e) { if (on) setv(k, v0 + Math.round((e.clientX - x0) / (k === 'H' ? 9 : 12)) * r[2]); });
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function (q) { n.addEventListener(q, function () { on = false; n.classList.remove('is-drag'); }); });
    n.addEventListener('dblclick', function () { setv(k, k === 'R' ? 22 : DEF[k]); });
    n.addEventListener('keydown', function (e) {
      var d = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key];
      if (d) { e.preventDefault(); setv(k, getv(k) + d * r[2]); }
      if (e.key === 'Home') { e.preventDefault(); setv(k, r[0]); } if (e.key === 'End') { e.preventDefault(); setv(k, r[1]); }
    });
  });
  bench.querySelector('[data-do="edge"]').addEventListener('click', function () {
    S.home = S.room = S.sensor = P.G; S.window = false; S.on = true; fill(); numbers(); show(); tell(); paint();
  });
  bench.querySelector('[data-do="reset"]').addEventListener('click', function () {
    for (var k in DEF) P[k] = DEF[k];
    S.home = S.room = S.sensor = 22; S.window = false; S.on = true; fill(); numbers(); show(); tell(); paint();
  });

  /* ---- run ---- */
  var near = { hero: true, bench: false, link: false }, acc = 0, past = performance.now();
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.target === link) near.link = e.isIntersecting;
        else if (e.target === hero) { near.hero = e.isIntersecting; if (vHero) vHero.seen = near.hero; }
        else { near.bench = e.isIntersecting; if (vMini) vMini.seen = near.bench; }
      });
      paint(); if (near.bench) show();
    }, { rootMargin: '80px 0px' });
    io.observe(hero); io.observe(bench); if (link) io.observe(link);
  } else near.bench = true;
  setInterval(function () {
    var t = performance.now(), dt = Math.min(.5, (t - past) / 1000); past = t;
    if (document.hidden || box.hidden || !(near.hero || near.bench || near.link)) return;
    step(dt);
    if (heat) heat.style.setProperty('--heat', S.hand ? Math.min(1, (S.sensor - S.room) / 12 + .25).toFixed(2) : 0);
    acc += dt;
    if (acc >= EVERY) { acc -= EVERY; push(); tell(); paint(); if (near.bench) show(); }
  }, 100);
  new MutationObserver(function () { lastSay = ''; tell(); numbers(); show(); }).observe(root, { attributes: true, attributeFilter: ['lang'] });
  fill(); numbers(); tell(); show();
  window.LumairLamp = { state: S, limits: P, tier: function () { return shown.tier; }, history: function () { return hist; } };
})();
