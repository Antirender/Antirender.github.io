/* Solar, the opening (December 2026). Sixteen months of output, April 2025 to July 2026, from the monitoring app (the same
   figures as GEN on the page). One day of each month's sun, measured in hours of server time: the servers' bill without
   solar was 32,888 kWh for June 2026, so they draw 32,888 / 30 / 24 = 45.7 kWh an hour. */
(function () {
  var stage = document.querySelector('.so-stage'), bars = stage && stage.querySelector('.so-year');
  if (!bars || !window.Open) return;
  var GEN = [['2025-04', 322.9], ['2025-05', 1076], ['2025-06', 1882.9], ['2025-07', 2869.9], ['2025-08', 3555.6], ['2025-09', 3181.6], ['2025-10', 3058.9], ['2025-11', 3660.9], ['2025-12', 3061.8],
    ['2026-01', 2866.3], ['2026-02', 3297.3], ['2026-03', 3636.4], ['2026-04', 3885.6], ['2026-05', 3534.1], ['2026-06', 3562.8], ['2026-07', 4025.9]];
  var BILL = 32888, HOUR = BILL / 30 / 24, TOP = 4025.9;
  /* until 23 December 2026 the line said the sun ran the servers, although they come last in line for it: en "In {m}, one day of sun ran the servers for {t}."; zh "{m}，一天的日照够服务器跑 {t}。"; tw "{m}，一天的日照夠伺服器跑 {t}。"; ja "{m}、1 日分の日差しで動いたサーバーの時間は {t}。"; fr "En {m}, un jour de soleil a fait tourner les serveurs {t}."; de "Im {m} reichte ein Tag Sonne für {t} Serverbetrieb." */
  var w = Open.words({
    en: { say: 'In {m}, a day of sun equalled what the servers use in {t}.', sub: '{k} kWh came off the roof that month; the servers use about {d}.', t: '{h} h {n} min', t0: '{n} min', aria: 'Month', stop: 'Pause the drone film, December 2024', go: 'Play the drone film, December 2024' },
    zh: { say: '{m}，一天的日照相当于服务器 {t} 的用电量。', sub: '屋顶当月发电 {k} kWh，服务器一个月约用 {d} kWh。', t: '{h} 小时 {n} 分', t0: '{n} 分钟', aria: '月份', stop: '暂停 2024 年 12 月的航拍', go: '播放 2024 年 12 月的航拍' },
    tw: { say: '{m}，一天的日照相當於伺服器 {t} 的用電量。', sub: '屋頂當月發電 {k} kWh，伺服器一個月約用 {d} kWh。', t: '{h} 小時 {n} 分', t0: '{n} 分鐘', aria: '月份', stop: '暫停 2024 年 12 月的航拍', go: '播放 2024 年 12 月的航拍' },
    ja: { say: '{m}、1 日分の日差しは、サーバーが {t} で使う電力と同じでした。', sub: 'この月の発電量は {k} kWh、サーバーは月に約 {d} kWh を使います。', t: '{h} 時間 {n} 分', t0: '{n} 分', aria: '月', stop: '2024 年 12 月の空撮を止める', go: '2024 年 12 月の空撮を再生' },
    fr: { say: 'En {m}, un jour de soleil équivalait à {t} de consommation des serveurs.', sub: '{k} kWh produits ce mois-là ; les serveurs en consomment environ {d}.', t: '{h} h {n} min', t0: '{n} min', aria: 'Mois', stop: 'Mettre en pause le survol de décembre 2024', go: 'Lire le survol de décembre 2024' },
    de: { say: 'Im {m} entsprach ein Tag Sonne dem Verbrauch der Server in {t}.', sub: '{k} kWh kamen in diesem Monat vom Dach; die Server brauchen rund {d}.', t: '{h} Std. {n} Min.', t0: '{n} Min.', aria: 'Monat', stop: 'Drohnenflug vom Dezember 2024 anhalten', go: 'Drohnenflug vom Dezember 2024 abspielen' }
  });
  var say = stage.querySelector('.so-say'), sub = stage.querySelector('.so-sub'), axis = stage.querySelector('.so-axis');
  var cols = GEN.map(function (g) { var i = document.createElement('i'); i.style.setProperty('--h', (g[1] / TOP * 100).toFixed(1)); bars.appendChild(i); return i; });
  var range = document.createElement('input'); range.type = 'range'; range.min = 0; range.max = GEN.length - 1; range.value = GEN.length - 1; bars.appendChild(range);
  var at = GEN.length - 1, touched = false;
  /* the film behind it can be paused; its own controls would sit under the bars, so they show only on the previous version */
  var film = document.getElementById('heroVideo'), key = Open.el('button', 'so-film', stage.querySelector('.so-front > div'));
  function filmKey() { if (film) key.textContent = w(film.paused ? 'go' : 'stop'); }
  function place() { if (film) film.controls = Open.still && !stage.contains(film); }
  if (film) {
    key.addEventListener('click', function () { if (film.paused) { film.muted = true; film.play(); } else film.pause(); });
    film.addEventListener('play', filmKey); film.addEventListener('pause', filmKey);
    window.addEventListener('resize', place); setTimeout(place, 0);
  } else key.remove();
  function days(k) { return new Date(+k.slice(0, 4), +k.slice(5), 0).getDate(); }
  /* 23 December 2026: Chinese and Japanese dates get the same spaces as the rest of the site (2026 年 5 月) */
  // function month(k) { return new Intl.DateTimeFormat(Open.loc(), { year: 'numeric', month: 'long' }).format(new Date(+k.slice(0, 4), +k.slice(5) - 1, 1)); }
  function month(k) { return new Intl.DateTimeFormat(Open.loc(), { year: 'numeric', month: 'long' }).format(new Date(+k.slice(0, 4), +k.slice(5) - 1, 1)).replace(/(\d)([年月日])/g, '$1 $2').replace(/([年月])(\d)/g, '$1 $2'); }
  function show(i) {
    at = i; if (+range.value !== i) range.value = i;
    var g = GEN[i], min = Math.round(g[1] / days(g[0]) / HOUR * 60), h = Math.floor(min / 60), n = min % 60;
    var t = h ? w('t', { h: h, n: n }) : w('t0', { n: n }), parts = w('say', { m: month(g[0]) }).split('{t}');
    say.textContent = ''; var line = Open.el('span', '', say); line.append(parts[0]); Open.el('b', '', line, t); line.append(parts[1]);
    sub.textContent = w('sub', { k: Open.num(g[1], 1), d: Open.num(BILL) });
    cols.forEach(function (c, k) { c.classList.toggle('on', k === i); });
    range.setAttribute('aria-valuetext', line.textContent);
  }
  function label() {
    axis.textContent = '';
    GEN.forEach(function (g, i) { Open.el('span', '', axis, i === 0 || g[0].slice(5) === '01' ? g[0].slice(0, 4) : ''); });
    range.setAttribute('aria-label', w('aria')); show(at); filmKey();
  }
  range.addEventListener('input', function () { touched = true; show(+range.value); });
  bars.addEventListener('pointermove', function (e) {
    if (e.pointerType !== 'mouse') return; touched = true;
    var r = bars.getBoundingClientRect(); show(Open.clamp(Math.floor((e.clientX - r.left) / r.width * GEN.length), 0, GEN.length - 1));
  });
  Open.on(label);
  /* once, on arrival: the sixteen months pass by and stop at the latest one */
  if (!Open.still) { var k = 0; (function next() { if (touched) return; show(k); if (++k < GEN.length) setTimeout(next, 95); })(); }
})();
