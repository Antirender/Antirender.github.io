/* FareWind, a pile of receipts a visitor can sort (December 2026). Styles: pile.css.
   1. The rides: the app's own demo generator, src/data/seed.ts, with the same seed (42), so the 29 rides from home to
      school and every average on this page are the ones in the live app. No address is in here.
   2. The rule: the app's first advice rule, src/pages/Recommendation.tsx. It averages the fares of each hour, names the
      cheapest and the priciest, and stays silent under three rides.
   3. The desk: receipts to drag and read. Pick an hour and they sort themselves; tap an hour to take a ride at the
      demo's fare formula; open a slip to leave it out. The tip follows at once.
   4. The roll: the same rides in the order they were logged, and the tip after each one. */
(function () {
  var hero = document.querySelector('.fd-hero'), roll = document.querySelector('.fd-roll');
  if (!hero || !roll) return;
  var root = document.documentElement, box = document.querySelector('.fw');
  var still = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---- words ---- */
  var T = {
    en: { home: 'Home', school: 'School', town: 'Downtown', air: 'Airport',
      ask: 'Which hour is the cheapest? Look through the pile, then pick one.', cant: 'No idea, sort them', right: 'Right.', wrong: 'You picked {h}.',
      tip: 'Book around {h} for {r}.', body: 'Average fare at {h} is {a}, compared to {b} at {x}.', solo: 'Average fare at {h} is {a}.',
      base: 'Based on {n} rides, {k} of them at {h}.', base1: 'Based on {n} rides, and only one at {h}. Take another one then and see if the tip holds.',
      wait: 'No tip yet.', waitwhy: 'The app waits for {m} rides on a route. This one has {n}.', empty: 'No rides yet at {l}. Tap an hour to take one.', and: ' or ',
      back: 'Back to the pile', reset: 'Start over', rides: '{n} rides', ride: '1 ride', zero: 'none yet',
      left: 'Left', surge: 'Surge', total: 'Total', demo: 'Demo ride {n}', yours: 'Your ride', out: 'Leave it out', put: 'Put it back', take: 'Take a ride at {h}',
      after: 'After {n} rides', after1: 'After 1 ride', none: 'no tip', kept: 'The tip never changed after that.', once: 'The tip changed once after that, at ride {l}.', many: 'The tip changed {n} times after that, at rides {l}.', rno: 'ride {n}', slide: 'Rides logged so far', less: 'Fewer rides', more: 'More rides' },
    zh: { home: '家', school: '学校', town: '市中心', air: '机场',
      ask: '哪个钟点最便宜？先翻翻这堆小票，再选一个。', cant: '看不出来，直接排好', right: '猜对了。', wrong: '你选的是 {h}。',
      tip: '{r}，建议 {h} 左右叫车。', body: '{h} 平均 {a}，{x} 平均 {b}。', solo: '{h} 平均 {a}。',
      base: '依据 {n} 趟行程，其中 {k} 趟在 {h}。', base1: '依据 {n} 趟行程，{h} 只有一趟。那个钟点再叫一次，看建议还成不成立。',
      wait: '还没有建议。', waitwhy: '一条路线满 {m} 趟，应用才给建议，现在有 {n} 趟。', empty: '{l} 还没有行程。点一个钟点，叫一趟车试试。', and: '、',
      back: '放回一堆', reset: '重新开始', rides: '{n} 趟', ride: '1 趟', zero: '还没有',
      left: '出发', surge: '溢价', total: '合计', demo: '示例行程 {n}', yours: '你叫的车', out: '去掉这张', put: '放回来', take: '在 {h} 叫一趟车',
      after: '记了 {n} 趟之后', none: '没有建议', kept: '之后建议再没变过。', once: '之后建议变过一次，在第 {l} 趟。', many: '之后建议变过 {n} 次，在第 {l} 趟。', rno: '第 {n} 趟', slide: '已记录的行程', less: '减少一趟', more: '增加一趟' },
    tw: { home: '家', school: '學校', town: '市中心', air: '機場',
      ask: '哪個鐘點最便宜？先翻翻這堆收據，再選一個。', cant: '看不出來，直接排好', right: '猜對了。', wrong: '你選的是 {h}。',
      tip: '{r}，建議 {h} 左右叫車。', body: '{h} 平均 {a}，{x} 平均 {b}。', solo: '{h} 平均 {a}。',
      base: '依據 {n} 趟行程，其中 {k} 趟在 {h}。', base1: '依據 {n} 趟行程，{h} 只有一趟。那個鐘點再叫一次，看建議還成不成立。',
      wait: '還沒有建議。', waitwhy: '一條路線滿 {m} 趟，應用才給建議，現在有 {n} 趟。', empty: '{l} 還沒有行程。點一個鐘點，叫一趟車試試。', and: '、',
      back: '放回一堆', reset: '重新開始', rides: '{n} 趟', ride: '1 趟', zero: '還沒有',
      left: '出發', surge: '加價', total: '合計', demo: '示範行程 {n}', yours: '你叫的車', out: '去掉這張', put: '放回來', take: '在 {h} 叫一趟車',
      after: '記了 {n} 趟之後', none: '沒有建議', kept: '之後建議再沒變過。', once: '之後建議變過一次，在第 {l} 趟。', many: '之後建議變過 {n} 次，在第 {l} 趟。', rno: '第 {n} 趟', slide: '已記錄的行程', less: '減少一趟', more: '增加一趟' },
    ja: { home: '家', school: '学校', town: '都心', air: '空港',
      ask: '一番安い時間は？レシートの山を見て、選んでください。', cant: '分からないので並べる', right: '正解です。', wrong: '選んだのは {h}。',
      tip: '{r}は {h} ごろの配車がおすすめ。', body: '{h} の平均は {a}、{x} の平均は {b}。', solo: '{h} の平均は {a}。',
      base: '{n} 回の乗車のうち、{h} は {k} 回。', base1: '{n} 回の乗車のうち、{h} は 1 回だけ。もう一度乗って、助言が変わらないか見てみましょう。',
      wait: 'まだ助言はありません。', waitwhy: 'ルートごとに {m} 回たまると助言が出ます。今は {n} 回です。', empty: '{l} はまだ乗車なし。時間をタップすると 1 回乗れます。', and: '、',
      back: '山に戻す', reset: '最初から', rides: '{n} 回', ride: '1 回', zero: 'まだなし',
      left: '出発', surge: '割増', total: '合計', demo: 'デモ乗車 {n}', yours: 'あなたの乗車', out: 'これを外す', put: '戻す', take: '{h} に乗る',
      after: '{n} 回乗ったあと', none: '助言なし', kept: 'その後、助言は変わっていません。', once: 'その後、助言は {l} 回目に 1 度変わりました。', many: 'その後、助言は {n} 度変わりました（{l} 回目）。', rno: '{n} 回目', slide: '記録した乗車', less: '1 回減らす', more: '1 回増やす' },
    fr: { home: 'Maison', school: 'École', town: 'Centre-ville', air: 'Aéroport',
      ask: 'Quelle heure est la moins chère ? Fouillez dans la pile, puis choisissez.', cant: 'Aucune idée, triez', right: 'Exact.', wrong: 'Vous avez choisi {h}.',
      tip: '{r} : réservez vers {h}.', body: 'Prix moyen à {h} : {a}, contre {b} à {x}.', solo: 'Prix moyen à {h} : {a}.',
      base: 'D’après {n} courses, dont {k} à {h}.', base1: 'D’après {n} courses, dont une seule à {h}. Prenez-en une autre pour voir si le conseil tient.',
      wait: 'Pas encore de conseil.', waitwhy: 'L’application attend {m} courses par trajet. Il y en a {n}.', empty: 'Aucune course à {l}. Touchez une heure pour en prendre une.', and: ' ou ',
      back: 'Remettre en pile', reset: 'Recommencer', rides: '{n} courses', ride: '1 course', zero: 'aucune',
      left: 'Départ', surge: 'Hausse', total: 'Total', demo: 'Course démo {n}', yours: 'Votre course', out: 'L’écarter', put: 'La remettre', take: 'Prendre une course à {h}',
      after: 'Après {n} courses', after1: 'Après 1 course', none: 'aucun conseil', kept: 'Le conseil n’a plus changé ensuite.', once: 'Le conseil a changé une fois ensuite, à la course {l}.', many: 'Le conseil a changé {n} fois ensuite, aux courses {l}.', rno: 'course {n}', slide: 'Courses notées', less: 'Une de moins', more: 'Une de plus' },
    de: { home: 'Zuhause', school: 'Schule', town: 'Innenstadt', air: 'Flughafen',
      ask: 'Welche Stunde ist am günstigsten? Im Stapel stöbern, dann wählen.', cant: 'Keine Ahnung, sortieren', right: 'Richtig.', wrong: 'Gewählt: {h}.',
      tip: '{r}: am besten gegen {h} buchen.', body: 'Durchschnitt um {h}: {a}, um {x}: {b}.', solo: 'Durchschnitt um {h}: {a}.',
      base: 'Aus {n} Fahrten, davon {k} um {h}.', base1: 'Aus {n} Fahrten, davon nur eine um {h}. Noch eine Fahrt zeigt, ob der Tipp hält.',
      wait: 'Noch kein Tipp.', waitwhy: 'Die App wartet auf {m} Fahrten pro Strecke. Hier sind es {n}.', empty: 'Noch keine Fahrt um {l}. Eine Stunde antippen und fahren.', and: ' oder ',
      back: 'Zurück zum Stapel', reset: 'Von vorn', rides: '{n} Fahrten', ride: '1 Fahrt', zero: 'keine',
      left: 'Abfahrt', surge: 'Aufschlag', total: 'Summe', demo: 'Demofahrt {n}', yours: 'Deine Fahrt', out: 'Weglassen', put: 'Zurücklegen', take: 'Um {h} fahren',
      after: 'Nach {n} Fahrten', after1: 'Nach 1 Fahrt', none: 'kein Tipp', kept: 'Danach blieb der Tipp gleich.', once: 'Danach wechselte der Tipp einmal, bei Fahrt {l}.', many: 'Danach wechselte der Tipp {n} Mal, bei den Fahrten {l}.', rno: 'Fahrt {n}', slide: 'Bisher notierte Fahrten', less: 'Eine weniger', more: 'Eine mehr' }
  };
  var LOC = { en: 'en-CA', zh: 'zh-CN', tw: 'zh-TW', ja: 'ja-JP', fr: 'fr-CA', de: 'de-DE' };
  function lang() { var l = root.getAttribute('lang') || 'en'; l = l === 'zh-Hans' ? 'zh' : l === 'zh-Hant' ? 'tw' : l.slice(0, 2); return T[l] ? l : 'en'; }
  function w(k, v) { var s = T[lang()][k]; for (var n in v) s = s.split('{' + n + '}').join(v[n]); return s; }
  function money(v, d) { var s = v.toFixed(d === undefined ? 2 : d); return /^(fr|de)$/.test(lang()) ? s.replace('.', ',') + '\u00a0$' : '$' + s; }
  function clock(h, m) { return h + ':' + ('0' + (m || 0)).slice(-2); }
  function day(d) { return new Intl.DateTimeFormat(LOC[lang()], { weekday: 'short', day: 'numeric', month: 'short' }).format(d).replace(/(\d)([年月日])/g, '$1 $2').replace(/([年月])(\d)/g, '$1 $2'); }

  /* ---- 1. the rides: src/data/seed.ts ---- */
  function seeded(seed) { var s = seed; return function () { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; }
  function fare(rand, km, min, surge) { return +((3.25 + 0.20 * min + 0.88 * km + 2.50) * (0.80 + rand() * 0.40) * surge).toFixed(2); }
  function surgeFactor(rand, hour, dow) {
    var wd = dow >= 1 && dow <= 5;
    if (wd && hour >= 7 && hour <= 9) return +(1.2 + rand() * 0.9).toFixed(2);
    if (wd && hour >= 14 && hour <= 15) return +(1.0 + rand() * 0.3).toFixed(2);
    if (wd && hour >= 17 && hour <= 19) return +(1.3 + rand() * 1.0).toFixed(2);
    if (hour >= 22 || hour <= 2) return +(1.4 + rand() * 1.1).toFixed(2);
    if (!wd && hour >= 8 && hour <= 11) return +(1.0 + rand() * 0.2).toFixed(2);
    if (!wd && hour >= 15 && hour <= 21) return +(1.1 + rand() * 0.5).toFixed(2);
    return +(1.0 + rand() * 0.15).toFixed(2);
  }
  function ride(rand, id, date) {
    var r = R[id], s = surgeFactor(rand, date.getHours(), date.getDay());
    return { route: id, price: fare(rand, r.km, r.min, s), date: date, hour: date.getHours(), surge: s > 1.1 ? +s.toFixed(1) : 1 };
  }
  /* from, to, length, the hours on the chart, the days it is ridden, the highest fare the formula can give there */
  var R = {
    a: { from: 'home', to: 'school', km: 4.5, min: 9, hours: [6, 11], days: [2, 3, 5], top: 2.1 },
    b: { from: 'school', to: 'home', km: 4.5, min: 9, hours: [12, 17], days: [2, 3, 5], top: 2.3 },
    c: { from: 'home', to: 'town', km: 45, min: 38, hours: [7, 13], days: [4, 6, 0], top: 2.1 },
    d: { from: 'town', to: 'home', km: 45, min: 38, hours: [13, 22], days: [4, 6, 0], top: 2.5 },
    e: { from: 'home', to: 'air', km: 28, min: 25, hours: [6, 14], days: [1, 4, 6], top: 2.1 }
  };
  function seedRides() {
    var rand = seeded(42), out = [], anchor = new Date(2026, 2, 17), gaps = [9, 26, 46];
    function dt(ago, h, m) { var d = new Date(anchor); d.setDate(d.getDate() - ago); d.setHours(h, m, 0, 0); return d; }
    var school = { 2: [8, 15], 3: [7, 14], 5: [8, 12] };
    for (var ago = 0; ago < 70; ago++) {
      if (gaps.indexOf(ago) > -1) continue;
      var dow = dt(ago, 0, 0).getDay();
      if (school[dow]) {
        out.push(ride(rand, 'a', dt(ago, school[dow][0], 20 + Math.floor(rand() * 20))));
        if (rand() > 0.25) out.push(ride(rand, 'b', dt(ago, school[dow][1], Math.floor(rand() * 20))));
      }
      if ((dow === 4 || dow === 0 || dow === 6) && rand() > 0.15) {
        var o = 8 + Math.floor(rand() * 4); out.push(ride(rand, 'c', dt(ago, o, Math.floor(rand() * 50))));
        var b = 13 + Math.floor(rand() * 10); out.push(ride(rand, 'd', dt(ago, b, Math.floor(rand() * 50))));
      }
    }
    out.push(ride(rand, 'e', new Date(2025, 7, 15, 6, 30)));
    rand(); rand(); /* the ride back from the airport, not shown here */
    out.push(ride(rand, 'e', new Date(2026, 0, 3, 14, 15)));
    return out.sort(function (x, y) { return x.date - y.date; });
  }
  var ALL = seedRides(), LOG = {};
  for (var k in R) LOG[k] = ALL.filter(function (x) { return x.route === k; }).map(function (x, i) { x.no = i + 1; return x; });
  function name(id) { return T[lang()][R[id].from] + ' → ' + T[lang()][R[id].to]; }

  /* ---- 2. the rule: src/pages/Recommendation.tsx ---- */
  var MIN = 3;
  function advise(rides, min) {
    var by = {}, low = null, high = null;
    rides.forEach(function (x) { (by[x.hour] = by[x.hour] || []).push(x.price); });
    var hours = {};
    for (var h in by) {
      var avg = by[h].reduce(function (a, b) { return a + b; }, 0) / by[h].length;
      hours[h] = { h: +h, avg: avg, n: by[h].length };
      if (!low || avg < low.avg) low = hours[h];
      if (!high || avg > high.avg) high = hours[h];
    }
    return { ok: rides.length >= (min || MIN), n: rides.length, hours: hours, low: low, high: high };
  }

  function el(tag, cls, html, p) { var e = document.createElement(tag); if (cls) e.className = cls; if (html) e.innerHTML = html; if (p) p.appendChild(e); return e; }
  var NS = 'http://www.w3.org/2000/svg';
  function sv(n, a, p, t) { var e = document.createElementNS(NS, n); for (var k in a) e.setAttribute(k, a[k]); if (t !== undefined) e.textContent = t; p.appendChild(e); return e; }
  function say(node, s) { if (node.textContent !== s) node.textContent = s; node.hidden = !s; }

  /* ---- 3. the desk ---- */
  var stage = hero.querySelector('.fd-stage'), plot = stage.querySelector('.fd-plot'), hoursBox = stage.querySelector('.fd-hours');
  var pickBox = hero.querySelector('.fd-pick'), sel = hero.querySelector('select');
  var pileUI = hero.querySelector('.fd-pileui'), sortUI = hero.querySelector('.fd-sortui');
  var said = sortUI.querySelector('.fd-said'), tip = sortUI.querySelector('.fd-tip'), why = sortUI.querySelector('.fd-why'), next = sortUI.querySelector('.fd-next');
  var resetBtn = hero.querySelector('[data-do="reset"]');
  var desk = { id: 'a', sorted: false, guess: null, cards: [], z: 1, open: null, at: 0 };
  var G = {}, luck = seeded((Date.now() % 2147483000) + 7), jig = seeded(11);

  function measure() {
    var r = stage.getBoundingClientRect(), small = r.width < 560;
    G = { W: r.width, H: r.height, rw: small ? 131 : 140, rh: 162, ax: small ? 34 : 46, hb: 78, top: 18 };
    var long = name(desk.id).length * (/^(zh|tw|ja)$/.test(lang()) ? 11 : 7.3) > G.rw - 20; if (long) G.rh += 18; stage.classList.toggle('is-long', long);
    var h = R[desk.id].hours; G.n = h[1] - h[0] + 1; G.cw = (G.W - G.ax) / G.n;
    G.sw = Math.max(28, Math.min(40, G.cw * .54)); G.sh = small ? 19 : 22;
    var base = 3.25 + .2 * R[desk.id].min + .88 * R[desk.id].km + 2.5;
    G.lo = base * .74; G.hi = base * 1.2 * R[desk.id].top * 1.02;
    desk.cards.forEach(function (c) { G.hi = Math.max(G.hi, c.x.price * 1.03); });
    stage.classList.toggle('is-tight', G.cw < 46); stage.classList.toggle('is-close', G.cw < 72);
    [['--rw', G.rw], ['--rh', G.rh], ['--sw', G.sw], ['--sh', G.sh], ['--ax', G.ax]].forEach(function (q) { stage.style.setProperty(q[0], q[1] + 'px'); });
    stage.style.setProperty('--n', G.n);
  }
  function Y(v) { return G.top + (G.H - G.hb - G.top - 14) * (1 - (v - G.lo) / (G.hi - G.lo)); }
  function X(h) { return G.ax + G.cw * (h - R[desk.id].hours[0] + .5); }

  function face(c) {
    var x = c.x, f = c.el.querySelector('.rc-full');
    f.innerHTML = '';
    function ln(cls, a, b) { var s = el('span', cls, '', f); el('i', '', '', s).textContent = a; if (b) el('i', '', '', s).textContent = b; }
    ln('n', x.mine ? w('yours') : w('demo', { n: x.no })); ln('t', name(desk.id));
    ln('', day(x.date)); ln('', w('left'), clock(x.hour, x.date.getMinutes()));
    ln('s', w('surge'), '×' + (lang() === 'fr' || lang() === 'de' ? x.surge.toFixed(1).replace('.', ',') : x.surge.toFixed(1))); ln('sum', w('total'), money(x.price));
    c.el.querySelector('.rc-tag').textContent = '$' + Math.round(x.price);
    c.el.querySelector('.rc-out').textContent = w(c.left ? 'put' : 'out');
    c.btn.setAttribute('aria-label', [day(x.date), clock(x.hour, x.date.getMinutes()), w('surge') + ' ×' + x.surge.toFixed(1), money(x.price)].join(', '));
  }
  function card(x) {
    var e = el('div', 'rc' + (x.surge >= 1.5 ? ' is-hot' : ''), '<button type="button" class="rc-face" tabindex="-1"><span class="rc-full"></span><span class="rc-tag"></span></button><button type="button" class="rc-out"></button>', stage);
    var c = { x: x, el: e, btn: e.firstChild, left: false, r: (jig() - .5) * 26 };
    face(c); grab(c);
    e.lastChild.addEventListener('click', function () { c.left = !c.left; face(c); shut(); settle(); });
    return c;
  }
  /* a loose grid with a lot of jitter: a pile, with a corner of every receipt in sight */
  function scatter() {
    var n = desk.cards.length, cols = Math.max(1, Math.min(n, Math.round(Math.sqrt(n * (G.W / G.H) * 1.05)))), rows = Math.ceil(n / cols);
    var order = desk.cards.map(function (_, i) { return i; }).sort(function () { return jig() - .5; });
    order.forEach(function (k, i) {
      var c = desk.cards[k], few = n < 5;
      c.px = few ? .3 + .4 * (i + .5) / n : ((i % cols) + .5 + (jig() - .5) * .8) / cols; c.py = few ? .4 + jig() * .15 : (Math.floor(i / cols) + .5 + (jig() - .5) * .7) / rows;
      c.el.style.zIndex = ++desk.z;
    });
  }
  function put(c, x, y, r, d) { c.tx = x; c.ty = y; var s = c.el.style; s.setProperty('--x', x.toFixed(1) + 'px'); s.setProperty('--y', y.toFixed(1) + 'px'); s.setProperty('--r', r.toFixed(1) + 'deg'); s.setProperty('--d', (still ? 0 : d || 0) + 's'); }
  function lay(stagger) {
    if (!desk.sorted) {
      desk.cards.forEach(function (c, i) { put(c, Math.max(0, Math.min(G.W - G.rw, c.px * G.W - G.rw / 2)), Math.max(0, Math.min(G.H - G.rh - 6, c.py * G.H - G.rh / 2)), c.r, stagger ? i * .012 : 0); });
      return;
    }
    var cols = {};
    desk.cards.slice().sort(function (a, b) { return a.x.price - b.x.price; }).forEach(function (c) { (cols[c.x.hour] = cols[c.x.hour] || []).push(c); });
    for (var h in cols) {
      var done = [], room = Math.max(4, (G.cw - G.sw) / 2 + 1), steps = [0];
      for (var o = 3; o <= room; o += 3) steps.push(o, -o);
      cols[h].forEach(function (c) {
        var y = Y(c.x.price), best = 0, low = Infinity;
        steps.forEach(function (o) {
          var hit = 0; done.forEach(function (q) { var a = G.sw - Math.abs(q.o - o), b = G.sh - Math.abs(q.y - y); if (a > 0 && b > 0) hit += a * b; });
          hit += Math.abs(o) * .4; if (hit < low) { low = hit; best = o; }
        });
        done.push({ o: best, y: y }); c.sx = X(+h) + best - G.sw / 2; c.sy = y - G.sh / 2;
      });
    }
    desk.cards.forEach(function (c, i) {
      if (c === desk.open) put(c, Math.max(0, Math.min(G.W - G.rw, c.sx + G.sw / 2 - G.rw / 2)), Math.max(0, Math.min(G.H - G.rh - 44, c.sy - G.rh / 2)), 0);
      else if (!c.fresh) put(c, c.sx, c.sy, 0, stagger ? i * .016 : 0);
    });
  }
  function live() { return desk.cards.filter(function (c) { return !c.left; }).map(function (c) { return c.x; }); }
  function chart(a) {
    plot.textContent = ''; plot.setAttribute('viewBox', '0 0 ' + G.W + ' ' + G.H);
    var step = [2, 5, 10, 20, 25, 50].filter(function (s) { return (G.hi - G.lo) / s <= 6; })[0] || 50;
    for (var v = Math.ceil(G.lo / step) * step; v < G.hi; v += step) {
      sv('line', { x1: G.ax, x2: G.W, y1: Y(v), y2: Y(v), stroke: '#2a2d39' }, plot); sv('text', { x: G.ax - 8, y: Y(v) + 4, 'text-anchor': 'end' }, plot, '$' + v);
    }
    for (var h in a.hours) {
      var q = a.hours[h], c = q === a.low ? '#34d399' : q === a.high ? '#f87171' : '#7b8196';
      sv('line', { x1: X(q.h) - G.cw / 2 + 3, x2: X(q.h) + G.cw / 2 - 3, y1: Y(q.avg), y2: Y(q.avg), stroke: c, 'stroke-width': 3 }, plot);
    }
  }
  function hourButtons(a) {
    var r = R[desk.id].hours, tight = G.cw < 46, close = G.cw < 72;
    if (hoursBox.children.length !== G.n) {
      hoursBox.textContent = '';
      for (var h = r[0]; h <= r[1]; h++) (function (h) {
        var b = el('button', '', '<b></b><span class="a"></span><span class="c"></span>', hoursBox); b.type = 'button';
        b.addEventListener('click', function () { take(+b.getAttribute('data-h')); });
      })(h);
    }
    [].forEach.call(hoursBox.children, function (b, i) {
      var h = r[0] + i, q = a.hours[h];
      b.setAttribute('data-h', h); b.className = q === a.low && q ? 'is-low' : q === a.high && q ? 'is-high' : '';
      b.children[0].textContent = tight ? h : clock(h); b.children[1].textContent = q ? money(q.avg, tight ? 0 : 2) : close ? '+' : '\u00a0'; b.children[1].className = !q && close ? 'plus' : 'a';
      b.children[2].textContent = close && !q ? '' : close ? '×' + q.n : q ? (q.n === 1 ? w('ride') : w('rides', { n: q.n })) : w('zero');
      b.setAttribute('aria-label', w('take', { h: clock(h) }) + '. ' + (q ? money(q.avg) + ', ' + (q.n === 1 ? w('ride') : w('rides', { n: q.n })) : w('zero')));
    });
  }
  function words(a) {
    pileUI.hidden = desk.sorted; sortUI.hidden = !desk.sorted;
    if (!desk.sorted) {
      say(hero.querySelector('.fd-ask'), w('ask'));
      pickBox.textContent = '';
      Object.keys(a.hours).map(Number).sort(function (x, y) { return x - y; }).forEach(function (h) { var b = el('button', '', '', pickBox); b.type = 'button'; b.textContent = clock(h); b.addEventListener('click', function () { sort(h); }); });
      hero.querySelector('[data-do="sort"]').textContent = w('cant');
      return;
    }
    resetBtn.hidden = !desk.cards.some(function (c) { return c.left || c.x.mine; });
    resetBtn.textContent = w('reset'); hero.querySelector('[data-do="back"]').textContent = w('back');
    var r = R[desk.id].hours, none = [];
    for (var h = r[0]; h <= r[1]; h++) if (!a.hours[h]) none.push(clock(h));
    var ask = none.length ? w('empty', { l: none.length > 1 ? none.slice(0, -1).join(w('and') === '、' ? '、' : ', ') + w('and') + none[none.length - 1] : none[0] }) : '';
    if (!a.ok) { say(said, ''); say(tip, w('wait')); say(why, w('waitwhy', { m: MIN, n: a.n })); say(next, ask); return; }
    say(said, desk.guess === null ? '' : desk.guess === a.low.h ? w('right') : w('wrong', { h: clock(desk.guess) }));
    var v = { h: clock(a.low.h), x: clock(a.high.h), a: money(a.low.avg), b: money(a.high.avg), n: a.n, k: a.low.n, r: name(desk.id) };
    say(tip, w('tip', v)); say(why, w(a.low === a.high ? 'solo' : 'body', v) + ' ' + w('base', v));
    if (a.low.n === 1) { say(why, w(a.low === a.high ? 'solo' : 'body', v)); say(next, w('base1', v)); } else say(next, ask);
  }
  function settle(stagger) { var a = advise(live()); measure(); lay(stagger); chart(a); hourButtons(a); words(a); marks(); }
  function marks() {
    desk.cards.forEach(function (c, i) {
      c.el.classList.toggle('is-left', c.left); c.el.classList.toggle('is-open', c === desk.open);
      c.btn.tabIndex = i === desk.at ? 0 : -1; if (desk.sorted) c.btn.setAttribute('aria-expanded', c === desk.open); else c.btn.removeAttribute('aria-expanded');
    });
  }
  function shut() { desk.open = null; }
  function sort(h) { desk.guess = h; desk.sorted = true; stage.classList.add('is-sorted'); settle(true); (still ? tip : tip).focus && sortUI.focus({ preventScroll: true }); }
  function back() { shut(); desk.sorted = false; desk.guess = null; stage.classList.remove('is-sorted'); settle(true); }
  function load(id) {
    desk.cards.forEach(function (c) { c.el.remove(); });
    desk.id = id; desk.sorted = false; desk.guess = null; desk.open = null; desk.at = 0; desk.z = 1; stage.classList.remove('is-sorted');
    desk.cards = LOG[id].map(card); hoursBox.textContent = '';
    desk.cards.forEach(function (c) { c.el.classList.add('is-now'); });
    measure(); scatter(); settle(); stage.offsetWidth;
    desk.cards.forEach(function (c) { c.el.classList.remove('is-now'); });
  }
  /* a ride at any hour: the next day this route is ridden, the demo's own surge and fare formula */
  function take(h) {
    if (desk.cards.length > 70) return;
    var last = desk.cards.reduce(function (m, c) { return c.x.date > m ? c.x.date : m; }, new Date(2026, 2, 17)), d = new Date(last);
    do d.setDate(d.getDate() + 1); while (R[desk.id].days.indexOf(d.getDay()) < 0);
    d.setHours(h, 10 + Math.floor(luck() * 40), 0, 0);
    var x = ride(luck, desk.id, d); x.mine = true;
    var c = card(x); c.px = .15 + luck() * .7; c.py = .2 + luck() * .6; c.el.style.zIndex = ++desk.z; desk.cards.push(c); shut();
    if (still) { settle(); return; }
    /* it prints at full size over its hour, stays long enough to read, then takes its place */
    c.fresh = true; c.el.classList.add('is-now', 'is-open'); c.el.style.zIndex = 950;
    var x0 = Math.max(0, Math.min(G.W - G.rw, X(h) - G.rw / 2)), y0 = G.H - G.hb - G.rh - 12;
    put(c, x0, y0, 0); c.el.style.height = G.rh + 'px';
    if (c.el.animate) c.el.animate([{ clipPath: 'inset(100% -20px -10px -20px)', translate: '0 ' + G.rh + 'px' }, { clipPath: 'inset(-20px -20px -10px -20px)', translate: '0 0' }], { duration: 420, easing: 'steps(9)' });
    var a = advise(live()); measure(); lay(); chart(a); hourButtons(a); words(a);
    setTimeout(function () { c.fresh = false; c.el.classList.remove('is-now'); c.el.style.height = ''; c.el.offsetWidth; c.el.style.zIndex = ++desk.z; if (desk.cards.indexOf(c) > -1) settle(); }, 1150);
  }
  function openCard(c) { desk.open = desk.open === c ? null : c; lay(); marks(); }
  function grab(c) {
    var on = false, moved = false, x0, y0, px, py;
    c.btn.addEventListener('pointerdown', function (e) {
      if (e.button) return; on = true; moved = false; x0 = e.clientX; y0 = e.clientY; px = (c.tx + G.rw / 2) / G.W; py = (c.ty + G.rh / 2) / G.H; /* from where it lies now */
      if (!desk.sorted) { c.el.style.zIndex = ++desk.z; try { c.btn.setPointerCapture(e.pointerId); } catch (_) {} }
    });
    c.btn.addEventListener('pointermove', function (e) {
      if (!on || desk.sorted) return;
      var dx = e.clientX - x0, dy = e.clientY - y0; if (!moved && Math.abs(dx) + Math.abs(dy) < 5) return;
      moved = true; c.el.classList.add('is-drag');
      c.px = Math.max(.02, Math.min(.98, px + dx / G.W)); c.py = Math.max(.02, Math.min(.98, py + dy / G.H));
      put(c, c.px * G.W - G.rw / 2, c.py * G.H - G.rh / 2, c.r);
    });
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function (n) { c.btn.addEventListener(n, function () { on = false; c.el.classList.remove('is-drag'); }); });
    c.btn.addEventListener('click', function () {
      desk.at = desk.cards.indexOf(c);
      if (desk.sorted) { openCard(c); return; }
      if (moved) { moved = false; return; }
      c.el.style.zIndex = ++desk.z; c.r = (Math.abs(c.r) < 1 ? 7 : 0); lay(); marks();
    });
    c.btn.addEventListener('keydown', function (e) {
      var d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
      if (d) { e.preventDefault(); desk.at = (desk.at + d + desk.cards.length) % desk.cards.length; shut(); if (!desk.sorted) desk.cards[desk.at].el.style.zIndex = ++desk.z; lay(); marks(); desk.cards[desk.at].btn.focus({ preventScroll: true }); }
      if (e.key === 'Escape' && desk.open) { shut(); lay(); marks(); }
    });
  }
  document.addEventListener('pointerdown', function (e) { if (desk.open && !desk.open.el.contains(e.target)) { shut(); lay(); marks(); } });
  hero.querySelector('[data-do="sort"]').addEventListener('click', function () { sort(null); });
  hero.querySelector('[data-do="back"]').addEventListener('click', back);
  resetBtn.addEventListener('click', function () {
    desk.cards = desk.cards.filter(function (c) { if (c.x.mine) { c.el.remove(); return false; } c.left = false; face(c); return true; });
    desk.guess = null; desk.at = 0; shut(); settle();
  });
  sel.addEventListener('change', function () { load(sel.value); });

  /* ---- 4. the roll ---- */
  var sel2 = roll.querySelector('select'), line = roll.querySelector('.fd-line2'), svg = line.querySelector('svg'), out = roll.querySelector('.fd-step output');
  var rs = { id: 'a', at: 9, min: MIN, W: 0 };
  function tips() { var L = LOG[rs.id]; return L.map(function (_, i) { var a = advise(L.slice(0, i + 1), rs.min); return a.ok ? a.low.h : null; }); }
  function drawRoll() {
    var L = LOG[rs.id], N = L.length, W = line.clientWidth, H = W < 560 ? 320 : 360, l = 38, rgt = W < 560 ? 44 : 64, top = 26, bot = 58;
    if (!W) return; rs.W = W; rs.l = l; rs.r = rgt; rs.at = Math.max(1, Math.min(N, rs.at));
    var seen = L.slice(0, rs.at), a = advise(seen, rs.min), all = tips();
    var lo = Math.min.apply(0, L.map(function (x) { return x.price; })) * .95, hi = Math.max.apply(0, L.map(function (x) { return x.price; })) * 1.03;
    function X(i) { return l + (W - l - rgt) * (i - .5) / N; } function Yv(v) { return top + (H - top - bot) * (1 - (v - lo) / (hi - lo)); }
    svg.textContent = ''; svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H); svg.setAttribute('height', H);
    var step = [2, 5, 10, 20, 25].filter(function (s) { return (hi - lo) / s <= 5; })[0] || 50;
    for (var v = Math.ceil(lo / step) * step; v < hi; v += step) { sv('line', { x1: l, x2: W - rgt, y1: Yv(v), y2: Yv(v), stroke: 'var(--rule)' }, svg); sv('text', { x: l - 8, y: Yv(v) + 5, 'text-anchor': 'end' }, svg, '$' + v); }
    L.forEach(function (x, i) { var c = i < rs.at; sv('rect', { x: X(i + 1) - 4, y: Yv(x.price) - 5, width: 8, height: 10, fill: c ? 'var(--dot)' : 'none', stroke: 'var(--dot)', opacity: c ? .75 : .35 }, svg); });
    /* the running average of each hour, up to the ride under the handle */
    var ends = [];
    Object.keys(a.hours).forEach(function (h) {
      var s = 0, n = 0, d = '';
      seen.forEach(function (x, i) { if (x.hour === +h) { s += x.price; n++; d += (d ? 'H' + X(i + 1).toFixed(1) + 'V' : 'M' + X(i + 1).toFixed(1) + ' ') + Yv(s / n).toFixed(1); } });
      d += 'H' + (X(rs.at) + 10).toFixed(1);
      var q = a.hours[h], cls = a.ok && q === a.low ? 'lo' : a.ok && q === a.high ? 'hi' : '';
      sv('path', { d: d, fill: 'none', 'class': cls, stroke: 'var(--dot)', 'stroke-width': cls ? 3 : 1.5, 'stroke-linejoin': 'round' }, svg);
      ends.push({ y: Yv(q.avg), cls: cls, t: clock(q.h) });
    });
    ends.sort(function (p, q) { return p.y - q.y; }).forEach(function (e, i) { e.ty = Math.max(e.y, i ? ends[i - 1].ty + 15 : -99); sv('text', { x: X(rs.at) + 15, y: e.ty + 5, 'class': e.cls }, svg, e.t); });
    var gx = X(rs.at) ;
    sv('line', { x1: gx, x2: gx, y1: 8, y2: H - bot + 8, stroke: 'var(--ink)', 'stroke-width': 1.5 }, svg); sv('rect', { x: gx - 9, y: 0, width: 18, height: 20, rx: 2, 'class': 'grip' }, svg);
    sv('path', { d: 'M' + (gx - 3) + ' 6v8M' + (gx + 3) + ' 6v8', stroke: 'var(--bg)', 'stroke-width': 1.5 }, svg);
    /* the tip after every ride */
    var i0 = 0, y = H - bot + 14, cw = (W - l - rgt) / N;
    for (var i = 1; i <= N; i++) if (i === N || all[i] !== all[i0]) {
      var x0 = l + cw * i0, ww = cw * (i - i0), t = all[i0] === null ? w('none') : clock(all[i0]), here = rs.at - 1 >= i0 && rs.at - 1 < i;
      sv('rect', { x: x0 + 1, y: y, width: Math.max(1, ww - 2), height: 26, fill: all[i0] === null ? 'none' : 'var(--fw-tint)', stroke: here ? 'var(--ink)' : 'var(--rule)' }, svg);
      if (ww > t.length * 8.2 + 6) sv('text', { x: x0 + ww / 2, y: y + 18, 'text-anchor': 'middle', style: here ? 'fill:var(--ink);font-weight:700' : '' }, svg, t);
      i0 = i;
    }
    sv('text', { x: l, y: H - 2 }, svg, w('rno', { n: 1 })); sv('text', { x: W - rgt, y: H - 2, 'text-anchor': 'end' }, svg, w('rno', { n: N }));
    /* words */
    var now = roll.querySelector('.fd-now'), vals = a.low && { h: clock(a.low.h), x: clock(a.high.h), a: money(a.low.avg), b: money(a.high.avg), r: name(rs.id) };
    say(now.querySelector('.fd-said'), w(rs.at === 1 && T[lang()].after1 ? 'after1' : 'after', { n: rs.at }) + ({ zh: '，', tw: '，', ja: '、' }[lang()] || ', ') + day(L[rs.at - 1].date));
    say(now.querySelector('.fd-tip'), a.ok ? w('tip', vals) : w('wait')); say(now.querySelector('.fd-why'), a.ok ? w(a.low === a.high ? 'solo' : 'body', vals) : w('waitwhy', { m: rs.min, n: rs.at }));
    var ch = []; all.forEach(function (t, i) { if (i && all[i - 1] !== null && t !== all[i - 1]) ch.push(i + 1); });
    out.textContent = rs.min; say(roll.querySelector('.fd-changed'), w(!ch.length ? 'kept' : ch.length === 1 ? 'once' : 'many', { n: ch.length, l: ch.join(', ') }));
    line.setAttribute('aria-label', w('slide')); line.setAttribute('aria-valuemin', 1); line.setAttribute('aria-valuemax', N); line.setAttribute('aria-valuenow', rs.at);
    line.setAttribute('aria-valuetext', w(rs.at === 1 && T[lang()].after1 ? 'after1' : 'after', { n: rs.at }) + ': ' + (a.ok ? w('tip', vals) : w('wait')));
    roll.querySelector('[data-min="-1"]').setAttribute('aria-label', w('less')); roll.querySelector('[data-min="1"]').setAttribute('aria-label', w('more'));
  }
  function toRide(e) { var r = line.getBoundingClientRect(), n = LOG[rs.id].length; var v = Math.max(1, Math.min(n, Math.ceil((e.clientX - r.left - rs.l) / (r.width - rs.l - rs.r) * n))); if (v !== rs.at) { rs.at = v; drawRoll(); } }
  var pull = false;
  line.addEventListener('pointerdown', function (e) { if (e.button) return; pull = true; try { line.setPointerCapture(e.pointerId); } catch (_) {} toRide(e); });
  line.addEventListener('pointermove', function (e) { if (pull) toRide(e); });
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function (n) { line.addEventListener(n, function () { pull = false; }); });
  line.addEventListener('keydown', function (e) {
    var N = LOG[rs.id].length, v = { ArrowRight: rs.at + 1, ArrowUp: rs.at + 1, ArrowLeft: rs.at - 1, ArrowDown: rs.at - 1, Home: 1, End: N, PageUp: rs.at + 5, PageDown: rs.at - 5 }[e.key];
    if (v === undefined) return; e.preventDefault(); rs.at = Math.max(1, Math.min(N, v)); drawRoll();
  });
  [].forEach.call(roll.querySelectorAll('[data-min]'), function (b) { b.addEventListener('click', function () { rs.min = Math.max(1, Math.min(20, rs.min + +b.getAttribute('data-min'))); drawRoll(); }); });
  sel2.addEventListener('change', function () { rs.id = sel2.value; rs.at = Math.min(9, LOG[rs.id].length); drawRoll(); });

  /* ---- run ---- */
  function options() {
    [[sel, desk.id, Object.keys(R)], [sel2, rs.id, ['a', 'b', 'c', 'd']]].forEach(function (q) {
      q[0].textContent = ''; q[2].forEach(function (id) { var o = el('option', '', '', q[0]); o.value = id; o.textContent = name(id) + ' (' + LOG[id].length + ')'; }); q[0].value = q[1];
    });
  }
  options(); load('a'); drawRoll();
  new MutationObserver(function () { options(); desk.cards.forEach(face); settle(); drawRoll(); }).observe(root, { attributes: true, attributeFilter: ['lang'] });
  if ('ResizeObserver' in window) {
    var lw = 0; new ResizeObserver(function () { var r = stage.getBoundingClientRect(); if (r.width && (Math.abs(r.width - G.W) > 1 || Math.abs(r.height - G.H) > 1)) settle(); if (line.clientWidth !== lw) { lw = line.clientWidth; drawRoll(); } }).observe(box);
  } else window.addEventListener('resize', function () { settle(); drawRoll(); });
})();
