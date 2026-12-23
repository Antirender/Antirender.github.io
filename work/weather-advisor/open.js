/* Weather Advisor, the opening. The same three functions as the project (DESN31927P1V2/index.html): heat index from 27 °C and
   40 % humidity up, wind chill from 10 °C down with 17 km/h of wind or more, the plain temperature in between. */
(function () {
  var stage = document.querySelector('.wa-stage'); if (!stage || !window.Open) return;
  function heat(T, H) { return -8.784695 + 1.61139411 * T + 2.338549 * H - 0.14611605 * T * H - 0.012308094 * T * T - 0.016424828 * H * H + 0.002211732 * T * T * H + 0.00072546 * T * H * H - 0.000003582 * T * T * H * H; }
  function chill(T, V) { var p = Math.pow(Math.max(.1, V), .16); return 13.12 + .6215 * T - 11.37 * p + .3965 * T * p; }
  var w = Open.words({
    en: { t: 'Temperature', h: 'Humidity', v: 'Wind', chill: 'The thermometer says {t}. Wind at {v} takes {d} more off.', heat: 'The thermometer says {t}. At {h} humidity sweat dries slowly, which adds {d}.', heat0: 'The thermometer says {t}. At {h} humidity the air still lets sweat dry.', plain: 'The thermometer says {t}, and it feels that way: there is too little wind or damp air to change it.' },
    zh: { t: '气温', h: '湿度', v: '风速', chill: '温度计显示 {t}，{v} 的风又带走 {d}。', heat: '温度计显示 {t}，湿度 {h} 让汗干得慢，体感再升 {d}。', heat0: '温度计显示 {t}，湿度 {h}，汗还能蒸发掉。', plain: '温度计显示 {t}，体感也一样：风和湿气都没到能改变它的程度。' },
    tw: { t: '氣溫', h: '濕度', v: '風速', chill: '溫度計顯示 {t}，{v} 的風又帶走 {d}。', heat: '溫度計顯示 {t}，濕度 {h} 讓汗乾得慢，體感再升 {d}。', heat0: '溫度計顯示 {t}，濕度 {h}，汗還能蒸發掉。', plain: '溫度計顯示 {t}，體感也一樣：風和濕氣都沒到能改變它的程度。' },
    ja: { t: '気温', h: '湿度', v: '風速', chill: '温度計は {t}。{v} の風がさらに {d} 奪います。', heat: '温度計は {t}。湿度 {h} で汗が乾きにくく、体感は {d} 上がります。', heat0: '温度計は {t}。湿度 {h} なら、まだ汗が乾きます。', plain: '温度計は {t}。体感も同じです。風も湿気も、変えるほどの強さがありません。' },
    fr: { t: 'Température', h: 'Humidité', v: 'Vent', chill: 'Le thermomètre indique {t}. Un vent de {v} retire encore {d}.', heat: 'Le thermomètre indique {t}. Avec {h} d’humidité la sueur sèche mal, ce qui ajoute {d}.', heat0: 'Le thermomètre indique {t}. Avec {h} d’humidité, la sueur sèche encore.', plain: 'Le thermomètre indique {t}, et le corps sent la même chose : trop peu de vent ou d’humidité pour changer quoi que ce soit.' },
    de: { t: 'Temperatur', h: 'Luftfeuchte', v: 'Wind', chill: 'Das Thermometer zeigt {t}. Wind mit {v} nimmt noch {d} weg.', heat: 'Das Thermometer zeigt {t}. Bei {h} Luftfeuchte trocknet Schweiß langsam, das gibt {d} dazu.', heat0: 'Das Thermometer zeigt {t}. Bei {h} Luftfeuchte trocknet Schweiß noch.', plain: 'Das Thermometer zeigt {t}, und so fühlt es sich an: Wind und Feuchte sind zu schwach, um etwas zu ändern.' }
  });
  /* field colours, dark enough for white text at every point */
  var MAP = [[-35, 27, 47, 122], [-10, 35, 81, 156], [5, 38, 105, 135], [16, 40, 112, 88], [25, 122, 94, 18], [33, 172, 72, 24], [46, 148, 26, 40]];
  function colour(t) {
    t = Open.clamp(t, -35, 46); var i = 0; while (i < MAP.length - 2 && t > MAP[i + 1][0]) i++;
    var a = MAP[i], b = MAP[i + 1], k = (t - a[0]) / (b[0] - a[0]);
    return 'rgb(' + [1, 2, 3].map(function (n) { return Math.round(a[n] + (b[n] - a[n]) * k); }).join(',') + ')';
  }
  var left = Open.el('div', '', stage.querySelector('.wa-front')), num = Open.el('p', 'wa-num', left), why = Open.el('p', 'wa-why', left);
  why.setAttribute('role', 'status');
  var box = Open.el('div', 'wa-ctl', stage.querySelector('.wa-front'));
  var S = { t: [-25, 35, -2], h: [20, 85, 60], v: [0, 60, 30] }, ui = {};
  Object.keys(S).forEach(function (k) {
    var l = Open.el('label', '', box), n = Open.el('span', '', l), o = Open.el('output', '', l), r = Open.el('input', 'op-range', l);
    r.type = 'range'; r.min = S[k][0]; r.max = S[k][1]; r.step = 1; r.value = S[k][2]; r.addEventListener('input', draw); ui[k] = { name: n, out: o, r: r };
  });
  function deg(x, d) { return Open.num(x, d) + ' °C'; }
  function draw() {
    var T = +ui.t.r.value, H = +ui.h.r.value, V = +ui.v.r.value, f = T, key = 'plain';
    if (T >= 27 && H >= 40) { f = heat(T, H); key = f - T > .4 ? 'heat' : 'heat0'; } else if (T <= 10 && V >= 17) { f = chill(T, V); key = 'chill'; }
    f = Math.round(f * 10) / 10; if (Object.is(f, -0)) f = 0;
    num.textContent = Open.num(f, 1).replace('-', '−'); Open.el('sup', '', num, '°C');
    var v = { t: deg(T).replace('-', '−'), h: H + (Open.lang() === 'fr' || Open.lang() === 'de' ? ' %' : '%'), v: V + ' km/h', d: deg(Math.abs(f - T), 1) };
    why.textContent = w(key, v); ui.t.out.textContent = v.t; ui.h.out.textContent = v.h; ui.v.out.textContent = v.v;
    stage.style.setProperty('--wa', colour(f));
  }
  Open.on(function () { ['t', 'h', 'v'].forEach(function (k) { ui[k].name.textContent = w(k); }); draw(); });
})();
