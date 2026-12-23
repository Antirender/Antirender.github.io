/* Channel data, the opening (December 2026). One line on the screen is ten views of the day the bar stands on, drifting past
   like the comments over a video. The 192 days are the page's own numbers (window.bdDays), 3 April to 11 October 2025.
   On arrival the days run by and stop at the busiest one; then the bar, the button and the arrow keys are the visitor's. */
(function () {
  var box = document.getElementById('bdPlayer'), data = window.bdDays;
  if (!box || !data || !window.Open) return;
  var views = data.map(function (r) { return r[0]; }), N = views.length, SUM = views.reduce(function (a, b) { return a + b; }, 0);
  var A0 = Date.UTC(2025, 3, 3), DAY = 864e5, PER = 10, TOP = views.indexOf(Math.max.apply(null, views)), HOT = [TOP, TOP + 6];
  var w = Open.words({
    en: { v: '{n} views', wk: 'The week of {a}: {p} of the half year', go: 'Play the half year', stop: 'Pause', day: 'Day' },
    zh: { v: '{n} 次播放', wk: '{a}起的这一周，占半年的 {p}', go: '播放这半年', stop: '暂停', day: '日期' },
    tw: { v: '{n} 次播放', wk: '{a}起的這一週，占半年的 {p}', go: '播放這半年', stop: '暫停', day: '日期' },
    ja: { v: '{n} 回再生', wk: '{a}からの 1 週間で、半年の {p}', go: '半年分を再生', stop: '一時停止', day: '日付' },
    fr: { v: '{n} vues', wk: 'Semaine du {a} : {p} du semestre', go: 'Lire les six mois', stop: 'Pause', day: 'Jour' },
    de: { v: '{n} Aufrufe', wk: 'Woche ab {a}: {p} des Halbjahrs', go: 'Halbjahr abspielen', stop: 'Pause', day: 'Tag' }
  });
  function date(i, year) { var o = { month: 'long', day: 'numeric', timeZone: 'UTC' }; if (year) o.year = 'numeric'; return new Intl.DateTimeFormat(Open.lang() === 'en' ? 'en-GB' : Open.loc(), o).format(A0 + i * DAY).replace(/(\d)([年月日])/g, '$1 $2').replace(/([年月])(\d)/g, '$1 $2'); } /* 7 July, as in the rest of the page */
  function share(p) { return new Intl.NumberFormat(Open.loc(), p < .01 ? { style: 'percent', maximumSignificantDigits: 2 } : { style: 'percent', maximumFractionDigits: 0 }).format(p); }

  var cv = box.querySelector('canvas'), g = cv.getContext('2d'), big = box.querySelector('.bp-day b'), when = box.querySelector('.bp-when'), week = box.querySelector('.bp-week');
  var go = box.querySelector('.bp-go'), range = box.querySelector('input'), head = box.querySelector('.bp-head'), was = box.querySelector('.was'), top = box.querySelector('.top'), axis = box.querySelector('.bp-ax');

  /* the bar: every day at its true height, and never thinner than a hair */
  function bars(from, to) { var d = ''; for (var i = from; i < to; i++) { var h = Math.max(1.4, views[i] / views[TOP] * 52); d += 'M' + i + ' 52v' + -h.toFixed(2) + 'h1v' + h.toFixed(2) + 'z'; } return d; }
  box.querySelector('.all').setAttribute('d', bars(0, N));
  range.max = N - 1;

  /* the lines: fixed places, so a busier day only adds to what is there */
  var seed = 7; function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
  var L = []; for (var i = 0, M = Math.ceil(views[TOP] / PER); i < M; i++) L.push([rnd(), rnd(), .55 + rnd() * 1.5, .5 + rnd()]);
  var W = 0, H = 0, shown = 0, at = 0, seen = true, raf = 0, t0 = 0, clock = 0, speed = 1;
  function size() { var r = cv.getBoundingClientRect(), k = Math.min(2, window.devicePixelRatio || 1); W = r.width; H = r.height; cv.width = Math.round(W * k); cv.height = Math.round(H * k); g.setTransform(k, 0, 0, k, 0, 0); }
  function paint() {
    var hot = at >= HOT[0] && at <= HOT[1], tone = hot ? ['#58c8f5', '#2ba3d6', '#a5e2fb'] : ['#ffffff', '#aab8c2', '#d9e1e6'], n = Math.round(shown);
    var th = W < 560 ? 3 : 4, step = th + 3, rows = Math.max(1, Math.floor((H - 6) / step)), len = W < 560 ? 9 : 16;
    g.clearRect(0, 0, W, H);
    for (var s = 0; s < 3; s++) {
      g.fillStyle = tone[s];
      for (var j = s; j < n; j += 3) {
        var q = L[j], l = len * q[2], span = W + l + 24, x = W - ((q[0] * span + clock * 46 * q[3]) % span);
        g.fillRect(x, 4 + Math.floor(q[1] * rows) * step, l, th);
      }
    }
  }
  function goal() { return Math.ceil(views[at] / PER); }
  function frame(t) {
    raf = 0; if (!seen || document.hidden) { t0 = 0; return; }
    if (t0) { var dt = Math.min(.05, (t - t0) / 1000); speed += ((timer || drag ? 1 : 0) - speed) * Math.min(1, dt * 2.2); clock += dt * speed; var d = goal() - shown; shown = Math.abs(d) < 1 ? goal() : shown + d * Math.min(1, dt * 11); }
    t0 = t; paint();
    if (!timer && !drag && speed < .02 && shown === goal()) { t0 = 0; return; } /* paused: the picture comes to rest, like a video */
    raf = requestAnimationFrame(frame);
  }
  function wake() { if (Open.still) { shown = goal(); paint(); } else if (!raf) raf = requestAnimationFrame(frame); }

  var timer = 0, drag = false;
  function show(i) {
    at = i; if (+range.value !== i) range.value = i;
    var a = Math.max(0, i - (i + 3) % 7), b = Math.min(N, i - (i + 3) % 7 + 7), sum = 0; for (var k = a; k < b; k++) sum += views[k]; /* 3 April 2025 was a Thursday; weeks start on Monday */
    big.textContent = w('v', { n: Open.num(views[i]) }); big.classList.toggle('hot', i >= HOT[0] && i <= HOT[1]);
    when.textContent = date(i, true); week.textContent = w('wk', { a: date(a), p: share(sum / SUM) });
    was.setAttribute('d', bars(0, i + 1)); top.setAttribute('d', i >= HOT[0] ? bars(HOT[0], Math.min(i, HOT[1]) + 1) : '');
    head.style.left = (i + .5) / N * 100 + '%';
    range.setAttribute('aria-valuetext', date(i, true) + ', ' + w('v', { n: Open.num(views[i]) }));
    wake();
  }

  /* playing */
  function stop() { clearInterval(timer); timer = 0; name(); }
  function name() { go.classList.toggle('on', !!timer); go.setAttribute('aria-label', w(timer ? 'stop' : 'go')); }
  function run(until, ms) { clearInterval(timer); timer = setInterval(function () { if (at >= until) return stop(); show(at + 1); }, ms); name(); }
  go.addEventListener('click', function () { if (timer) return stop(); if (at >= N - 1) show(0); run(N - 1, 80); });
  /* the pointer is read here, because a phone may only move a slider by its thumb; the slider itself serves the keyboard */
  var line = box.querySelector('.bp-line');
  function point(e) { var r = line.getBoundingClientRect(); show(Open.clamp(Math.floor((e.clientX - r.left) / r.width * N), 0, N - 1)); }
  line.addEventListener('pointerdown', function (e) { if (e.button) return; if (timer) stop(); drag = true; try { line.setPointerCapture(e.pointerId); } catch (x) {} point(e); });
  line.addEventListener('pointermove', function (e) { if (drag) point(e); });
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function (k) { line.addEventListener(k, function () { drag = false; range.value = at; }); });
  range.addEventListener('input', function () { if (drag) { range.value = at; return; } if (timer) stop(); show(+range.value); });

  function label() {
    axis.textContent = '';
    for (var m = 4; m <= 9; m++) { var i = (Date.UTC(2025, m, 1) - A0) / DAY, e = Open.el('span', '', axis, new Intl.DateTimeFormat(Open.loc(), { month: 'short', timeZone: 'UTC' }).format(Date.UTC(2025, m, 1))); e.style.left = i / N * 100 + '%'; }
    range.setAttribute('aria-label', w('day')); name(); show(at);
  }
  size(); show(Open.still ? TOP : 0); Open.on(label);
  if (window.ResizeObserver) new ResizeObserver(function () { size(); paint(); }).observe(cv); else window.addEventListener('resize', function () { size(); paint(); });
  if ('IntersectionObserver' in window) new IntersectionObserver(function (e) { seen = e[0].isIntersecting; if (seen) wake(); }).observe(box);
  document.addEventListener('visibilitychange', function () { if (!document.hidden) wake(); });
  /* wait for the page and its charts, so the first run is smooth; a visitor who has already touched the bar keeps their day */
  function begin() { setTimeout(function () { if (!at && !timer && !drag) run(TOP, 34); }, 250); }
  if (!Open.still) { if (document.readyState === 'complete') begin(); else window.addEventListener('load', begin); }
})();
