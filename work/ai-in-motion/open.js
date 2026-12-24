/* AI in Motion, the opening: a wave of the hand sends light out from the letters, and the flip counter adds one, as on the wall. A wave
   is a sideways move of at least 90 px that turns back; the button does the same for keyboard and touch. */
(function () {
  var wall = document.querySelector('.am-wall'); if (!wall || !window.Open) return;
  var w = Open.words({
    en: { say: 'Wave across the wall: move left, then back. Light runs out from the letters and the counter turns.', wave: 'Wave', n: '{n} waves' },
    zh: { say: '对着墙挥挥手：向左移，再移回来。光从字母向外跑，计数器翻一页。', wave: '挥手', n: '挥手 {n} 次' },
    tw: { say: '對著牆揮揮手：向左移，再移回來。光從字母向外跑，計數器翻一頁。', wave: '揮手', n: '揮手 {n} 次' },
    ja: { say: '壁に向かって手を振ってみてください。左へ動かして、戻します。文字から光が走り、カウンターが 1 つ進みます。', wave: '手を振る', n: '{n} 回' },
    fr: { say: 'Faites signe au mur : à gauche, puis retour. La lumière part des lettres et le compteur avance.', wave: 'Faire signe', n: '{n} signes' },
    de: { say: 'Vor der Wand winken: nach links und wieder zurück. Das Licht läuft von den Buchstaben los, und der Zähler springt weiter.', wave: 'Winken', n: '{n}-mal gewinkt' }
  });
  var lit = wall.querySelector('.am-lit'), bar = Open.el('div', 'am-bar', wall), row = Open.el('div', 'op-in', bar), say = Open.el('p', 'am-say', row), flip = Open.el('div', 'am-flip', row), key = Open.el('button', 'am-wave', row), live = Open.el('span', 'visually-hidden', row);
  live.setAttribute('role', 'status'); live.style.cssText = 'position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)'; flip.setAttribute('aria-hidden', 'true');
  var d = [0, 0, 0].map(function () { return Open.el('b', '', flip, '0'); }), n = 0, from = 0, raf = 0;
  function count() { String(n % 1000).padStart(3, '0').split('').forEach(function (c, i) { if (d[i].textContent !== c) { d[i].textContent = c; d[i].classList.remove('is-new'); void d[i].offsetWidth; d[i].classList.add('is-new'); } }); live.textContent = n ? w('n', { n: n }) : ''; }
  function light(add) {
    if (add) { n++; count(); }
    var far = Math.hypot(wall.clientWidth, wall.clientHeight) * .8 + 90;
    if (Open.still) { lit.style.setProperty('--r', far + 'px'); return; }
    from = performance.now(); if (!raf) raf = requestAnimationFrame(step);
    function step(t) {
      var k = (t - from) / 1500, out = Open.clamp((t - from - 3400) / 1800, 0, 1);
      lit.style.setProperty('--r', (far * Math.min(1, 1 - Math.pow(1 - Math.min(1, k), 2))).toFixed(0) + 'px'); lit.style.setProperty('--o', (1 - out * .72).toFixed(3));
      raf = out < 1 ? requestAnimationFrame(step) : 0;
    }
  }
  /* a wave: far enough one way, then back */
  var turn = null, dir = 0, last = 0;
  wall.addEventListener('pointermove', function (e) {
    if (turn === null) { turn = last = e.clientX; return; }
    var s = Math.sign(e.clientX - last); if (s && s !== dir) { if (dir && Math.abs(last - turn) > 90) light(true); turn = last; dir = s; } last = e.clientX;
  });
  wall.addEventListener('pointerleave', function () { turn = null; dir = 0; });
  key.addEventListener('click', function () { light(true); });
  Open.on(function () { say.textContent = w('say'); key.textContent = w('wave'); count(); });
  light(false);
})();
/* 24 December 2026: the wall at four stages. A stage opens under the pointer, by its button, or by a tap on its strip */
(function () {
  var box = document.querySelector('.am-stage'); if (!box) return;
  var frame = box.querySelector('.am-frame'), keys = [].slice.call(box.querySelectorAll('[data-st]')), held = -1;
  function open(i) {
    frame.className = 'am-frame' + (i < 0 ? '' : ' on-' + i);
    keys.forEach(function (k, n) { k.setAttribute('aria-pressed', n === i); });
  }
  function strip(e) { /* which strip lies under the pointer: read the borders from the state that is showing */
    var r = frame.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, s = getComputedStyle(frame);
    var e3 = ['--a', '--b', '--c'].map(function (v) { return parseFloat(s.getPropertyValue(v)) / 100; });
    return x < e3[0] ? 0 : x < e3[1] ? 1 : x < e3[2] ? 2 : 3;
  }
  keys.forEach(function (k, n) { k.addEventListener('click', function () { held = held === n ? -1 : n; open(held); }); });
  frame.addEventListener('click', function (e) { var n = strip(e); held = held === n ? -1 : n; open(held); });
  frame.addEventListener('pointermove', function (e) { if (e.pointerType === 'mouse' && held < 0) open(strip(e)); });
  frame.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') open(held); });
})();
