/* Design and Visual Language, the opening: the mark from page 3 of the manual with its widths in units of a (7a overall, 1.8a handle,
   2a lid, 1.5a spout, 4.3a body). */
(function () {
  var stage = document.querySelector('.vl-stage'), pot = document.querySelector('.vl-pot'); if (!stage || !window.Open) return;
  var w = Open.words({
    en: { say: 'Change the unit. Every width of the teapot stays the same multiple of it.', aria: 'Unit a' }, zh: { say: '改变单位 a，茶壶的每个宽度始终是它的同一个倍数。', aria: '单位 a' }, tw: { say: '改變單位 a，茶壺的每個寬度始終是它的同一個倍數。', aria: '單位 a' },
    ja: { say: '単位 a を変えても、ティーポットの各部の幅はいつも同じ倍数のままです。', aria: '単位 a' }, fr: { say: 'Changez l’unité : chaque largeur de la théière en reste le même multiple.', aria: 'Unité a' }, de: { say: 'Die Einheit ändern: Jede Breite der Teekanne bleibt dasselbe Vielfache davon.', aria: 'Einheit a' }
  });
  /* from, to (in units), factor in the manual, height above the pot in px (negative: below) */
  var D = [[0, 7, 7, 74], [0, 1.88, 1.8, 26], [2.41, 4.73, 2, 26], [5.6, 7, 1.5, 26], [1.5, 5.9, 4.3, -12]].map(function (d) { var e = Open.el('div', 'vl-dim' + (d[3] < 0 ? ' is-low' : ''), pot); e.style.setProperty('--x0', d[0]); e.style.setProperty('--x1', d[1]); e.style[d[3] < 0 ? 'bottom' : 'top'] = (d[3] < 0 ? d[3] : -d[3]) + 'px'; e.f = d[2]; Open.el('span', '', e); return e; });
  var row = Open.el('div', 'op-in', Open.el('div', 'vl-bar', stage)), out = Open.el('b', '', row), r = Open.el('input', 'op-range', row), say = Open.el('p', '', row); r.type = 'range'; r.min = 20; r.step = 1;
  function fit() { var m = Math.floor(Math.min((stage.clientWidth - 24) / 7, (stage.clientHeight - 96 - 118) / 6.8)); r.max = m; if (+r.value > m) r.value = m; }
  function draw() { var a = +r.value, wide = a > 34; stage.style.setProperty('--a', a + 'px'); out.textContent = 'a = ' + a + ' px'; D.forEach(function (e, i) { e.firstChild.textContent = Open.num(e.f, e.f % 1 ? 1 : 0) + 'a' + (wide || i === 0 || i === 4 ? ' = ' + Math.round(e.f * a) : ''); }); }
  r.addEventListener('input', draw); window.addEventListener('resize', function () { fit(); draw(); });
  fit(); r.value = Math.round(+r.max * .82); Open.on(function () { say.textContent = w('say'); r.setAttribute('aria-label', w('aria')); draw(); });
})();
