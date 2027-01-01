/* Solar, the AI chapter: 40 layers of 256 routed experts, 8 lit in each layer plus 1 shared expert. The positions are random; the counts are the model's own. */
(function () {
  var fig = document.querySelector('.ai-moe'); if (!fig || !window.Open) return;
  var all = fig.querySelector('.ai-all'), on = fig.querySelector('.ai-on'), sum = fig.querySelector('.ai-sum'), next = fig.querySelector('.ai-next'), full = fig.querySelector('.ai-full');
  var LAYERS = 40, ROUTED = 256, SHARED = ROUTED, PICK = 8, rows = [], every = false, run = 0;
  var w = Open.words({
    en: { one: '8 of 256 routed + 1 shared expert per layer; 3 billion of 57 billion parameters activated', all: 'All 257 experts per layer are shown' },
    zh: { one: '每层从 256 位路由专家中选 8 位，另加 1 位共享专家；570 亿参数中激活 30 亿', all: '每层 257 位专家全部显示' },
    tw: { one: '每層從 256 位路由專家中選 8 位，另加 1 位共享專家；570 億參數中啟用 30 億', all: '每層 257 位專家全部顯示' },
    ja: { one: '各層で 256 のルーティング専門家から 8 つを選び、共有専門家 1 つも使用。570 億パラメータ中 30 億が活性化', all: '各層の専門家 257 個すべてを表示' },
    fr: { one: '8 experts routés sur 256 + 1 partagé par couche ; 3 milliards de paramètres activés sur 57', all: 'Les 257 experts de chaque couche sont affichés' },
    de: { one: '8 von 256 gerouteten + 1 gemeinsamer Experte je Schicht; 3 von 57 Milliarden Parametern aktiviert', all: 'Alle 257 Experten je Schicht werden angezeigt' }
  });
  function cell(x, y) { return 'M' + (x * 3.7 + .25) + ' ' + (y * 10 + 1.5) + 'h3v7h-3z'; }
  function row(y, list) { return list.map(function (x) { return cell(x, y); }).join('') + cell(SHARED, y); }
  var line = []; for (var i = 0; i < ROUTED; i++) line.push(i);
  function draw(n) { var d = ''; for (var y = 0; y < n; y++) d += row(y, every ? line : rows[y]); on.setAttribute('d', d); }
  function pick() {
    rows = []; for (var y = 0; y < LAYERS; y++) { var bag = line.slice(), r = []; for (var k = 0; k < PICK; k++) r.push(bag.splice(Math.floor(Math.random() * bag.length), 1)[0]); rows.push(r); }
  }
  /* the signal passes through the layers from the first to the last */
  function play() {
    var id = ++run, t0 = 0; words();
    if (Open.still) return draw(LAYERS);
    requestAnimationFrame(function step(t) { if (id !== run) return; t0 = t0 || t; var n = Math.min(LAYERS, Math.ceil((t - t0) / 700 * LAYERS)); draw(n); if (n < LAYERS) requestAnimationFrame(step); });
  }
  function words() { sum.textContent = w(every ? 'all' : 'one'); full.setAttribute('aria-pressed', String(every)); }
  var base = ''; for (var y = 0; y < LAYERS; y++) base += row(y, line); all.setAttribute('d', base);
  next.addEventListener('click', function () { every = false; pick(); play(); });
  full.addEventListener('click', function () { every = !every; play(); });
  /* the grid sits in a fold: the signal runs once each time it opens */
  var fold = fig.querySelector('details'); if (fold) fold.addEventListener('toggle', function () { if (fold.open) play(); });
  pick(); draw(LAYERS); Open.on(words);
})();
