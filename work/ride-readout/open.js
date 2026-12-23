/* Ride Readout, the opening. The ride is the app's own made-up sample (src/lib/sample.ts): a loop of 24.3 km with two hills, whose
   height is the same function; the sentence and the minutes are what the app says about it. */
(function () {
  var box = document.querySelector('.rr'); if (!box || !window.Open) return;
  var KM = 24.3;
  function high(u) { function b(c, d, h) { return h * Math.exp(-Math.pow((u - c) / d, 2)); } return 82 + b(.31, .085, 64) + b(.71, .06, 104) + 3 * Math.sin(u * 46) + 2 * Math.sin(u * 17 + 1); }
  var w = Open.words({
    en: { s: 'A [len|medium-length], [eff|moderate-effort] ride: [two|two climbs], the steepest starting at [top|km 14], and one [stop|3 min stop] at km 18.', len: '24.3 km from start to finish.', eff: 'Of 1 h 14 min recorded, 50 minutes were moderate, 14 vigorous and 10 light, by heart rate.', two: 'The road goes up twice, and those are the two parts it means.', top: 'The second climb starts here and rises about 100 m in 3 km.', stop: 'Three minutes without moving, at km 18, just after the top.', ask: 'Pick any underlined words to see the part of the ride they come from. This is the sample ride inside the app.', km: 'km' },
    zh: { s: '一次[len|中等长度]、[eff|中等强度]的骑行：[two|两段爬坡]，最陡的一段从[top|第 14 公里]开始，在第 18 公里[stop|停了 3 分钟]。', len: '从起点到终点 24.3 公里。', eff: '记录了 1 小时 14 分，按心率看，50 分钟中等、14 分钟高强度、10 分钟轻松。', two: '路面有两次明显升高，说的就是这两段。', top: '第二段爬坡从这里开始，3 公里里升高约 100 米。', stop: '过了坡顶不久，在第 18 公里停了三分钟。', ask: '点带下划线的词，看它说的是骑行里的哪一段。这是应用自带的示例骑行。', km: '公里' },
    tw: { s: '一次[len|中等長度]、[eff|中等強度]的騎行：[two|兩段爬坡]，最陡的一段從[top|第 14 公里]開始，在第 18 公里[stop|停了 3 分鐘]。', len: '從起點到終點 24.3 公里。', eff: '記錄了 1 小時 14 分，按心率看，50 分鐘中等、14 分鐘高強度、10 分鐘輕鬆。', two: '路面有兩次明顯升高，說的就是這兩段。', top: '第二段爬坡從這裡開始，3 公里裡升高約 100 公尺。', stop: '過了坡頂不久，在第 18 公里停了三分鐘。', ask: '點帶底線的詞，看它說的是騎行裡的哪一段。這是應用內建的示例騎行。', km: '公里' },
    ja: { s: '[len|中くらいの距離]、[eff|中くらいの強度]のライド。[two|登りは 2 回]、いちばん急な登りは [top|14 km 地点]から、18 km 地点で [stop|3 分休憩]。', len: 'スタートからゴールまで 24.3 km。', eff: '記録は 1 時間 14 分。心拍数で見ると、中強度 50 分、高強度 14 分、軽め 10 分。', two: '道が大きく登るのは 2 回。この 2 か所のことです。', top: '2 つ目の登りはここから。3 km で約 100 m 上がります。', stop: '頂上を過ぎてすぐ、18 km 地点で 3 分止まりました。', ask: '下線の言葉を選ぶと、ライドのどの部分のことかがわかります。アプリに入っているサンプルのライドです。', km: 'km' },
    fr: { s: 'Une sortie [len|de longueur moyenne], à [eff|effort modéré] : [two|deux montées], la plus raide à partir du [top|km 14], et un [stop|arrêt de 3 min] au km 18.', len: '24,3 km du départ à l’arrivée.', eff: 'Sur 1 h 14 enregistrée, 50 minutes modérées, 14 intenses et 10 légères, selon le cœur.', two: 'La route monte deux fois, et ce sont ces deux passages.', top: 'La seconde montée commence ici et gagne environ 100 m en 3 km.', stop: 'Trois minutes à l’arrêt au km 18, juste après le sommet.', ask: 'Choisissez des mots soulignés pour voir de quel passage ils parlent. C’est la sortie d’exemple de l’appli.', km: 'km' },
    de: { s: 'Eine [len|mittellange] Fahrt mit [eff|mäßiger Belastung]: [two|zwei Anstiege], der steilste ab [top|km 14], und [stop|3 Minuten Pause] bei km 18.', len: '24,3 km vom Start bis zum Ziel.', eff: 'Von 1 Std. 14 Min. waren nach Herzfrequenz 50 Minuten mäßig, 14 intensiv und 10 leicht.', two: 'Zweimal geht es deutlich bergauf, und genau diese Stellen sind gemeint.', top: 'Hier beginnt der zweite Anstieg: rund 100 m Höhe auf 3 km.', stop: 'Drei Minuten Stillstand bei km 18, kurz nach der Kuppe.', ask: 'Unterstrichene Wörter wählen, um die passende Stelle der Fahrt zu sehen. Es ist die Beispielfahrt aus der App.', km: 'km' }
  });
  var W = 1000, H = 230, B = 196, NS = 'http://www.w3.org/2000/svg';
  var say = Open.el('p', 'rr-say', box), svg = document.createElementNS(NS, 'svg'), eff = Open.el('div', 'rr-eff', box), why = Open.el('p', 'rr-why', box), on = '';
  box.insertBefore(svg, eff); svg.setAttribute('class', 'rr-plot'); svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H); svg.setAttribute('aria-hidden', 'true'); eff.setAttribute('aria-hidden', 'true'); why.setAttribute('role', 'status');
  [10, 50, 14].forEach(function (m) { Open.el('i', '', eff).style.flex = m + ' 1 0'; });
  function x(k) { return k / KM * W; } function y(k) { return B - (high(k / KM) - 70) * 1.42; }
  function area(a, b) { var d = 'M' + x(a) + ' ' + B; for (var i = 0; i <= 60; i++) { var k = a + (b - a) * i / 60; d += 'L' + x(k).toFixed(1) + ' ' + y(k).toFixed(1); } return d + 'L' + x(b) + ' ' + B + 'Z'; }
  function put(tag, o, t) { var e = document.createElementNS(NS, tag); for (var k in o) e.setAttribute(k, o[k]); if (t != null) e.textContent = t; svg.appendChild(e); return e; }
  var PART = { len: [[0, KM]], eff: [], two: [[4.6, 7.5], [14, 17.2]], top: [[14, 17.2]], stop: [] };
  function draw() {
    svg.textContent = ''; put('path', { 'class': 'rr-hill', d: area(0, KM) });
    (PART[on] || []).forEach(function (p) { put('path', { 'class': 'rr-on', d: area(p[0], p[1]) }); });
    if (on === 'stop' || on === 'top') { var k = on === 'stop' ? 18 : 14; put('line', { x1: x(k), x2: x(k), y1: 6, y2: B }); }
    put('line', { x1: 0, x2: W, y1: B, y2: B });
    [0, 6, 12, 18, 24].forEach(function (k) { put('text', { x: x(k), y: B + 26, 'text-anchor': k ? k === 24 ? 'end' : 'middle' : 'start' }, k === 24 ? '24 ' + w('km') : k); });
    eff.classList.toggle('is-on', on === 'eff'); why.textContent = w(on || 'ask');
    [].forEach.call(say.querySelectorAll('button'), function (b) { b.setAttribute('aria-pressed', String(b.dataset.k === on)); });
  }
  Open.on(function () {
    say.textContent = '';
    w('s').split(/(\[[^\]]+\])/).forEach(function (t) {
      var m = /^\[(\w+)\|(.+)\]$/.exec(t); if (!m) { say.append(t); return; }
      var b = Open.el('button', '', say, m[2]); b.dataset.k = m[1];
      b.addEventListener('click', function () { on = m[1]; draw(); }); b.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') { on = m[1]; draw(); } });
    }); draw();
  });
})();
