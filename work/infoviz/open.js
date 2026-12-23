/* Information Graphics, the opening: the mean temperature of every January from 1938 to 2013 at Toronto Pearson, from the project's own
   monthly file. The middle colour is the 1937 to 1966 mean for January, -6.3 °C. */
(function () {
  var box = document.querySelector('.iv-stripes'), read = document.querySelector('.iv-read'); if (!box || !window.Open) return;
  var T = [-7.2, -6.7, -9.4, -6.9, -5.5, -9.1, -2.7, -11.9, -5.3, -4.6, -9.7, -2.9, -1.8, -4.3, -4.7, -2.9, -8, -5.8, -5.7, -8.5, -5.1, -7.2, -5.1, -8.1, -7.3, -8.6, -4, -6.9, -8.2, -3.5, -8.8, -6.5, -10.9, -9.2, -6, -4.3, -5.9, -3.4, -10.1, -11.7, -8.6, -7.7, -5.1, -10.2, -10.1, -4.1, -9.7, -8.4, -5.6, -4.6, -4.5, -2.2, -.8, -5.7, -4.2, -4, -12.4, -3.1, -6.7, -6.4, -2.2, -6.2, -5.8, -4.1, -.5, -8.3, -9.4, -6.8, .2, -2.9, -2.1, -8.8, -5.2, -7, -1.7, -2.1], Y0 = 1938, BASE = -6.35;
  var w = Open.words({
    en: { up: 'January averaged {t}, {d} warmer than the 1937 to 1966 mean.', dn: 'January averaged {t}, {d} colder than the 1937 to 1966 mean.', eq: 'January averaged {t}, right at the 1937 to 1966 mean.', top: 'January averaged {t}, the only one in 76 years above freezing.', low: 'January averaged {t}, the coldest of the 76.', aria: 'Year' },
    zh: { up: '一月平均 {t}，比 1937 至 1966 年的均值高 {d}。', dn: '一月平均 {t}，比 1937 至 1966 年的均值低 {d}。', eq: '一月平均 {t}，和 1937 至 1966 年的均值持平。', top: '一月平均 {t}，76 年里唯一一个高于零度的一月。', low: '一月平均 {t}，76 年里最冷。', aria: '年份' },
    tw: { up: '一月平均 {t}，比 1937 至 1966 年的均值高 {d}。', dn: '一月平均 {t}，比 1937 至 1966 年的均值低 {d}。', eq: '一月平均 {t}，和 1937 至 1966 年的均值持平。', top: '一月平均 {t}，76 年裡唯一一個高於零度的一月。', low: '一月平均 {t}，76 年裡最冷。', aria: '年份' },
    ja: { up: '1 月の平均は {t}。1937〜1966 年の平均より {d} 高い年です。', dn: '1 月の平均は {t}。1937〜1966 年の平均より {d} 低い年です。', eq: '1 月の平均は {t}。1937〜1966 年の平均とほぼ同じです。', top: '1 月の平均は {t}。76 年間でただ一度、0 °C を上回りました。', low: '1 月の平均は {t}。76 年間でいちばん寒い 1 月です。', aria: '年' },
    fr: { up: 'Moyenne de janvier : {t}, soit {d} de plus que la moyenne 1937 à 1966.', dn: 'Moyenne de janvier : {t}, soit {d} de moins que la moyenne 1937 à 1966.', eq: 'Moyenne de janvier : {t}, au niveau de la moyenne 1937 à 1966.', top: 'Moyenne de janvier : {t}, le seul au-dessus de zéro en 76 ans.', low: 'Moyenne de janvier : {t}, le plus froid des 76.', aria: 'Année' },
    de: { up: 'Januarmittel {t}, das sind {d} mehr als im Mittel 1937 bis 1966.', dn: 'Januarmittel {t}, das sind {d} weniger als im Mittel 1937 bis 1966.', eq: 'Januarmittel {t}, genau im Mittel von 1937 bis 1966.', top: 'Januarmittel {t}, der einzige über null in 76 Jahren.', low: 'Januarmittel {t}, der kälteste der 76.', aria: 'Jahr' }
  });
  var COLD = [[214, 222, 226], [126, 178, 214], [44, 111, 173], [12, 48, 104]], HOT = [[214, 222, 226], [244, 170, 132], [214, 78, 54], [122, 8, 26]];
  function col(t) { var d = t - BASE, a = d < 0 ? COLD : HOT, k = Math.min(1, Math.abs(d) / 6.4) * 3, i = Math.min(2, Math.floor(k)), f = k - i; return 'rgb(' + a[i].map(function (v, n) { return Math.round(v + (a[i + 1][n] - v) * f); }).join(',') + ')'; }
  var bars = T.map(function (t) { var i = Open.el('i', '', box); i.style.setProperty('--c', col(t)); return i; });
  var r = Open.el('input', '', box); r.type = 'range'; r.min = Y0; r.max = Y0 + T.length - 1; r.value = 2006; var year = Open.el('b', '', read), say = Open.el('p', '', read), at = 2006;
  function deg(v) { return Open.num(v, 1).replace('-', '−') + ' °C'; }
  function show(y) {
    at = y; r.value = y; var t = T[y - Y0], d = t - BASE, k = t > 0 ? 'top' : t === -12.4 ? 'low' : Math.abs(d) < .25 ? 'eq' : d > 0 ? 'up' : 'dn';
    year.textContent = y; say.textContent = w(k, { t: deg(t), d: deg(Math.abs(d)) }); bars.forEach(function (b, i) { b.className = i === y - Y0 ? 'on' : ''; }); r.setAttribute('aria-valuetext', y + ', ' + say.textContent);
  }
  r.addEventListener('input', function () { show(+r.value); });
  box.addEventListener('pointermove', function (e) { if (e.pointerType !== 'mouse') return; var b = box.getBoundingClientRect(); show(Y0 + Open.clamp(Math.floor((e.clientX - b.left) / b.width * T.length), 0, T.length - 1)); });
  Open.on(function () { r.setAttribute('aria-label', w('aria')); show(at); });
})();
