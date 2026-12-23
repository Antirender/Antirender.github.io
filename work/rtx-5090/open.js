/* RTX 5090, the opening: up to 24 Gbps the picture is clean, above it the picture falls apart, a little more with every step.
   The damage is drawn here, one still frame for each speed, so nothing flashes. */
(function () {
  var box = document.querySelector('.gx'); if (!box || !window.Open) return;
  var img = box.querySelector('img'), cv = box.querySelector('canvas'), range = box.querySelector('input'), say = box.querySelector('.gx-say'), ctx = cv.getContext('2d'), touched = false;
  var HOLDS = 24, RATED = 28, INK = ['#ff2bd6', '#21f0ff', '#39ff5a', '#fff', '#000', '#ff5a1f'];
  var w = Open.words({
    en: { ok: 'the picture holds', bad: 'the picture can break up', aria: 'Memory speed', unit: '{v} Gbps' },
    zh: { ok: '画面稳定', bad: '可能花屏', aria: '显存速度', unit: '{v} Gbps' },
    tw: { ok: '畫面穩定', bad: '可能花屏', aria: '記憶體速度', unit: '{v} Gbps' },
    ja: { ok: '画面は安定', bad: '画面が乱れることがある', aria: 'メモリの速度', unit: '{v} Gbps' },
    fr: { ok: 'l’image tient', bad: 'l’image peut se brouiller', aria: 'Vitesse de la mémoire', unit: '{v} Gbit/s' },
    de: { ok: 'das Bild hält', bad: 'das Bild kann zerfallen', aria: 'Speichertempo', unit: '{v} Gbit/s' }
  });
  function rand(seed) { return function () { seed = seed + 1831565813 | 0; var t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function paint(v) {
    var W = cv.clientWidth, H = cv.clientHeight; if (!W || !img.naturalWidth) return;
    if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
    ctx.clearRect(0, 0, W, H); if (v <= HOLDS) return;
    /* the photo again, cropped as the page crops it, then blocks of it go wrong */
    var s = Math.max(W / img.naturalWidth, H / img.naturalHeight), ox = (W - img.naturalWidth * s) * .5, oy = (H - img.naturalHeight * s) * .55;
    function part(sx, sy, pw, ph, dx, dy) { ctx.drawImage(img, (sx - ox) / s, (sy - oy) / s, pw / s, ph / s, dx, dy, pw, ph); }
    var e = (v - HOLDS) / (RATED - HOLDS), r = rand(5090), T = Math.max(16, Math.round(W / 60)), cols = Math.ceil(W / T), lines = Math.ceil(H / T);
    /* bands slip sideways */
    for (var y = 0; y < lines; y++) { var a = r(), d = Math.round((r() - .5) * T * 9); if (a < e * .5) part(0, y * T, W, T, d, y * T); }
    /* tiles repeat a neighbour or fill with one loud colour; a tile that is wrong stays wrong at every higher speed */
    for (var j = 0; j < lines; j++) for (var i = 0; i < cols; i++) {
      var k = r(), q = r(), c = INK[Math.floor(r() * INK.length)], x = i * T, z = j * T; if (k > e * e * .42) continue;
      if (q < .45) part(Math.min(W - T, r() * W), Math.min(H - T, r() * H), T, T, x, z); else r(), r();
      if (q >= .45) { ctx.fillStyle = c; for (var m = 0; m < 4; m++) for (var n = 0; n < 4; n++) if (q > .8 || (m + n) % 2) ctx.fillRect(x + m * T / 4, z + n * T / 4, T / 4 + .5, T / 4 + .5); }
    }
  }
  function show() {
    var v = +range.value, u = w('unit', { v: Open.num(v, v % 1 ? 1 : 0) }), t = w(v > HOLDS ? 'bad' : 'ok'), gap = /^(zh|tw|ja)$/.test(Open.lang()) ? '：' : ': ';
    say.textContent = ''; Open.el('b', '', say, u); say.append(gap + t); range.setAttribute('aria-valuetext', u + gap + t); range.setAttribute('aria-label', w('aria')); paint(v);
  }
  range.addEventListener('input', function () { touched = true; show(); });
  window.addEventListener('resize', show); img.addEventListener('load', show); Open.on(show);
  /* once, on arrival: it starts at the rated speed and comes down to the one that holds */
  if (!Open.still) Open.near(box, function () { range.value = RATED; show(); setTimeout(function down() { if (touched || +range.value <= HOLDS) return; range.value = +range.value - .5; show(); setTimeout(down, 210); }, 900); });
})();
