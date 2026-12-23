/* Modeling in Maya, the opening: the five orthographic views from the sheet of 2 and 3 August 2023, one after another. */
(function () {
  var stage = document.querySelector('.md-stage'); if (!stage || !window.Open) return;
  /* left edge of each view in the 1600 px sheet, 340 px wide; past the edge the background is the same grey */
  var X = [-42, 309, 660, 998, 1306];
  var w = Open.words({
    en: { v: ['Front', 'Three-quarter', 'Side', 'Back', 'Top'], p: 'polygons in 56 parts', aria: 'Turn the cabinet' }, zh: { v: ['正面', '四分之三', '侧面', '背面', '顶面'], p: '个面，56 个部件', aria: '转动街机' },
    tw: { v: ['正面', '四分之三', '側面', '背面', '頂面'], p: '個面，56 個部件', aria: '轉動街機' }, ja: { v: ['正面', '斜め', '側面', '背面', '上面'], p: 'ポリゴン、56 パーツ', aria: '筐体を回す' },
    fr: { v: ['Face', 'Trois quarts', 'Profil', 'Dos', 'Dessus'], p: 'polygones en 56 pièces', aria: 'Tourner la borne' }, de: { v: ['Vorn', 'Schräg', 'Seite', 'Hinten', 'Oben'], p: 'Polygone in 56 Teilen', aria: 'Automaten drehen' }
  });
  var box = Open.el('div', 'op-in md-in', stage), name = Open.el('p', 'md-name', box), view = Open.el('div', 'md-view', box), poly = Open.el('p', 'md-poly', box);
  var r = Open.el('input', 'op-range', Open.el('div', 'op-in md-bar', stage)), at = 1; r.type = 'range'; r.min = 0; r.max = 4; r.step = 1; view.setAttribute('role', 'img');
  function show(i) { at = Open.clamp(i, 0, 4); r.value = at; view.style.setProperty('--px', X[at]); name.textContent = w('v')[at]; view.setAttribute('aria-label', w('v')[at]); r.setAttribute('aria-valuetext', w('v')[at]); }
  r.addEventListener('input', function () { show(+r.value); });
  var x0 = null, a0 = 0;
  box.addEventListener('pointerdown', function (e) { x0 = e.clientX; a0 = at; try { box.setPointerCapture(e.pointerId); } catch (_) {} });
  box.addEventListener('pointermove', function (e) { if (x0 === null) return; var i = Open.clamp(a0 + Math.round((e.clientX - x0) / 80), 0, 4); if (i !== at) show(i); });
  ['pointerup', 'pointercancel'].forEach(function (n) { box.addEventListener(n, function () { x0 = null; }); });
  Open.on(function () { poly.textContent = ''; Open.el('b', '', poly, Open.num(20650)); poly.append(w('p')); r.setAttribute('aria-label', w('aria')); show(at); });
})();
