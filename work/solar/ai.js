/* Solar, the AI chapter: 40 layers of 96 experts, 6 lit in each layer for one token. The positions are random; the counts are the model's own. */
(function () {
  var fig = document.querySelector('.ai-moe'); if (!fig || !window.Open) return;
  var all = fig.querySelector('.ai-all'), on = fig.querySelector('.ai-on'), sum = fig.querySelector('.ai-sum'), next = fig.querySelector('.ai-next'), full = fig.querySelector('.ai-full');
  var LAYERS = 40, EXPERTS = 96, PICK = 6 /* v4.230 had 28, 32 and 4 */, rows = [], every = false, run = 0;
  var w = Open.words({
    en: { one: '4.8 billion for this token', all: '32 billion in total' },
    zh: { one: '这个词元用到 48 亿', all: '全部 320 亿' },
    tw: { one: '這個詞元用到 48 億', all: '全部 320 億' },
    ja: { one: 'このトークンで 48 億', all: '全部で 320 億' },
    fr: { one: '4,8 milliards pour ce token', all: '32 milliards au total' },
    de: { one: '4,8 Milliarden für dieses Token', all: '32 Milliarden insgesamt' }
  });
  function cell(x, y) { return 'M' + (x * 10 + 1) + ' ' + (y * 10 + 1.5) + 'h8v7h-8z'; }
  function row(y, list) { return list.map(function (x) { return cell(x, y); }).join(''); }
  var line = []; for (var i = 0; i < EXPERTS; i++) line.push(i);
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
