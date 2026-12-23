/* Dear Deer, the opening: bars 38 to 52 of the 2021 sketch and of the 2026 master (31 seconds each). Both files run together and one of
   them is heard, so changing version keeps the place in the song. Each column is the loudness of 0.2 seconds, cut into as many steps as
   the version has tracks: 6 and 21. */
(function () {
  var box = document.querySelector('.do-side'); if (!box || !window.Open) return;
  var P = ['30,70,66,73,64,59,62,55,57,60,93,84,74,72,69,54,59,58,58,84,74,87,69,65,81,75,80,70,58,50,52,77,88,76,61,66,70,75,64,71,74,75,78,85,71,73,73,62,64,62,54,60,70,99,70,72,78,70,57,55,60,76,72,77,86,79,76,75,83,81,66,58,58,64,95,83,82,79,83,70,83,74,70,76,82,83,75,71,72,71,63,61,61,69,69,79,89,74,68,64,72,52,64,64,85,87,90,81,68,75,80,66,77,60,56,58,72,96,84,68,78,74,79,68,71,75,85,79,90,81,75,75,69,61,63,64,64,62,92,79,73,73,74,61,68,57,68,88,78,98,72,75,71,64,60,36,31,16,11,3',
    '34,75,74,80,86,75,86,78,78,98,77,92,80,82,73,88,99,77,89,84,80,86,88,87,70,87,73,92,87,83,67,79,93,81,77,69,78,74,74,80,85,92,75,86,86,91,80,93,88,72,73,71,86,94,90,75,83,81,86,90,92,74,86,77,82,89,80,75,83,78,76,80,69,67,75,85,81,78,81,92,92,88,82,81,79,85,82,79,72,76,84,75,85,88,99,95,84,86,71,74,77,83,99,90,93,87,88,84,84,74,79,81,76,85,77,75,74,92,85,74,67,72,74,81,89,79,82,83,87,91,82,67,83,80,74,71,71,68,81,93,80,77,76,87,88,75,82,86,82,74,92,84,65,83,58,58,39,27,13,4'].map(function (s) { return s.split(',').map(Number); }), TR = [6, 21];
  var w = Open.words({
    en: { a: ['2021 sketch', '2026 master'], t: '{n} tracks', ask: 'Play, then tap the other version. The song keeps its place.', play: 'Play', stop: 'Pause' },
    zh: { a: ['2021 年草稿', '2026 年母带'], t: '{n} 条音轨', ask: '先播放，再点另一个版本，歌会接着原来的位置走。', play: '播放', stop: '暂停' },
    tw: { a: ['2021 年草稿', '2026 年母帶'], t: '{n} 條音軌', ask: '先播放，再點另一個版本，歌會接著原來的位置走。', play: '播放', stop: '暫停' },
    ja: { a: ['2021 年のスケッチ', '2026 年のマスター'], t: '{n} トラック', ask: '再生してから、もう一方の版を押してみてください。同じ位置のまま切り替わります。', play: '再生', stop: '停止' },
    fr: { a: ['Esquisse de 2021', 'Master de 2026'], t: '{n} pistes', ask: 'Lancez la lecture, puis touchez l’autre version : le morceau garde sa place.', play: 'Lecture', stop: 'Pause' },
    de: { a: ['Skizze von 2021', 'Master von 2026'], t: '{n} Spuren', ask: 'Abspielen und dann die andere Version antippen: Das Lied läuft an derselben Stelle weiter.', play: 'Abspielen', stop: 'Pause' }
  });
  var au = ['sketch-2021', 'master-2026'].map(function (f) { var a = new Audio('dear-deer/' + f + '.m4a'); a.preload = 'none'; return a; }), on = 0, run = false, DUR = 31.045;
  var top = Open.el('div', 'do-top', box), key = Open.el('button', 'do-play', top), ask = Open.el('p', '', top);
  var rows = [0, 1].map(function (i) { var b = Open.el('button', 'do-row', box), s = Open.el('span', '', b); Open.el('b', '', s); Open.el('b', '', s); Open.el('canvas', '', b).setAttribute('aria-hidden', 'true'); b.addEventListener('click', function (e) { if (e.detail) { var c = b.lastChild.getBoundingClientRect(); if (e.clientY > c.top && i === on) jump((e.clientX - c.left) / c.width); } pick(i); }); return b; });
  function now() { return au[on].currentTime || 0; }
  function jump(k) { au.forEach(function (a) { try { a.currentTime = Open.clamp(k, 0, .995) * DUR; } catch (_) {} }); }
  function pick(i) { if (Math.abs(au[0].currentTime - au[1].currentTime) > .06) au[i].currentTime = now(); on = i; au.forEach(function (a, k) { a.muted = k !== i; }); draw(); }
  function toggle() { run = !run; if (run) { au.forEach(function (a, k) { a.muted = k !== on; var p = a.play(); if (p && p.catch) p.catch(function () {}); }); requestAnimationFrame(tick); } else au.forEach(function (a) { a.pause(); }); draw(); }
  au.forEach(function (a) { a.addEventListener('ended', function () { if (!run) return; run = false; au.forEach(function (x) { x.pause(); x.currentTime = 0; }); draw(); }); });
  key.addEventListener('click', toggle);
  function tick() { if (!run) return; if (Math.abs(au[0].currentTime - au[1].currentTime) > .12) au[1 - on].currentTime = now(); rows.forEach(plot); requestAnimationFrame(tick); }
  function plot(b, i) {
    var c = b.lastChild, d = Math.min(window.devicePixelRatio || 1, 2), W = Math.round(c.clientWidth * d), H = Math.round(c.clientHeight * d); if (!W) return; if (c.width !== W || c.height !== H) { c.width = W; c.height = H; }
    var x = c.getContext('2d'), n = P[i].length, cw = W / n, N = TR[i], ch = H / N, k = now() / DUR; x.clearRect(0, 0, W, H);
    for (var q = 0; q < n; q++) { var h = Math.max(1, Math.round(P[i][q] / 99 * N)); x.fillStyle = q / n < k && i === on ? '#f4a52a' : i ? '#e9553a' : '#8fb75a'; for (var r = 0; r < h; r++) x.fillRect(q * cw, H - (r + 1) * ch, cw - Math.max(1, d * .8), ch - Math.max(1, d)); }
  }
  function draw() { key.innerHTML = run ? '<svg width="24" height="24" aria-hidden="true"><path d="M5 3h5v18H5zM14 3h5v18h-5z"/></svg>' : '<svg width="24" height="24" aria-hidden="true"><path d="M6 2l16 10L6 22z"/></svg>'; key.setAttribute('aria-label', w(run ? 'stop' : 'play')); ask.textContent = w('ask'); rows.forEach(function (b, i) { b.setAttribute('aria-pressed', String(i === on)); b.firstChild.firstChild.textContent = w('a')[i]; b.firstChild.lastChild.textContent = w('t', { n: TR[i] }); plot(b, i); }); }
  window.addEventListener('resize', function () { rows.forEach(plot); }); Open.on(draw);
})();
