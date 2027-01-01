/* Antirender, the opening: write a few words, and each one lights 8 of 256 routed experts plus 1 shared expert in all 40 layers.
   The same word always lights the same places. The split into words and the places are made up; the counts are the model's own. */
(function () {
  var box = document.querySelector('.an'); if (!box || !window.Open) return;
  var field = box.querySelector('input'), words = box.querySelector('.an-words'), all = box.querySelector('.ai-all'), on = box.querySelector('.ai-on'), sum = box.querySelector('.an-sum');
  var LAYERS = 40, ROUTED = 256, SHARED = ROUTED, EXPERTS = ROUTED + 1, PICK = 8, MOST = 14, list = [], at = 0, run = 0, timer = 0, touched = false, typed = false;
  var w = Open.words({
    en: { start: 'The farmhouse gets its power first', say: '“{t}” routes to {a} of {b} experts at each layer, plus 1 shared expert; {c} billion of 57 billion parameters are activated.', none: 'Write a few words first.' },
    zh: { start: '先供农家，再供村里', say: '“{t}”每层会路由到 {b} 位专家中的 {a} 位，另加 1 位共享专家；激活参数为 570 亿中的 {d} 亿。', none: '先写几个字。' },
    tw: { start: '先供農家，再供村裡', say: '「{t}」每層會路由到 {b} 位專家中的 {a} 位，另加 1 位共享專家；啟用參數為 570 億中的 {d} 億。', none: '先寫幾個字。' },
    ja: { start: '電力はまず農家へ', say: '「{t}」は各層で {b} の専門家から {a} を選び、共有専門家 1 つも使います。活性化されるのは 570 億パラメータ中 {d} 億です。', none: 'まず言葉を書いてください。' },
    fr: { start: 'La ferme reçoit le courant en premier', say: '« {t} » route vers {a} experts sur {b} à chaque couche, plus 1 expert partagé ; {c} milliards de paramètres sur 57 sont activés.', none: 'Écrivez d’abord quelques mots.' },
    de: { start: 'Der Hof bekommt zuerst Strom', say: '„{t}“ leitet je Schicht an {a} von {b} Experten sowie 1 gemeinsamen Experten weiter; {c} von 57 Milliarden Parametern werden aktiviert.', none: 'Schreiben Sie zuerst ein paar Wörter.' }
  });
  /* words by the browser's own rules where it has them; long ones are cut in two, as a model would */
  function split(text) {
    var out = [], raw;
    if (window.Intl && Intl.Segmenter) raw = Array.from(new Intl.Segmenter(Open.loc(), { granularity: 'word' }).segment(text), function (s) { return s.segment; });
    else raw = text.match(/[\u3040-\u30ff\u3400-\u9fff]{1,2}|[^\s\u3040-\u30ff\u3400-\u9fff]+/g) || [];
    raw.forEach(function (s) {
      s = s.trim(); if (!s) return; var c = Array.from(s), k = c.length > 7 ? Math.floor(c.length / 2) : 0;
      if (k) out.push(c.slice(0, k).join(''), c.slice(k).join('')); else out.push(s);
    });
    return out.slice(0, MOST);
  }
  function seeded(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return function () { h = Math.imul(h ^ (h >>> 15), 2246822507) + 1831565813 | 0; var t = Math.imul(h ^ (h >>> 13), 3266489909); return ((t ^ (t >>> 16)) >>> 0) / 4294967296; }; }
  function cell(x, y) { return 'M' + (x * 3.7 + .25) + ' ' + (y * 10 + 1.5) + 'h3v7h-3z'; }
  function rows(t) { var r = seeded(t.toLowerCase()), out = []; for (var y = 0; y < LAYERS; y++) { var s = '', used = {}, k = 0; while (k < PICK) { var x = Math.floor(r() * ROUTED); if (used[x]) continue; used[x] = 1; k++; s += cell(x, y); } s += cell(SHARED, y); out.push(s); } return out; }
  var base = ''; for (var y = 0; y < LAYERS; y++) for (var x = 0; x < EXPERTS; x++) base += cell(x, y); all.setAttribute('d', base);
  /* the word passes through the layers from the first to the last */
  function show(i, slow) {
    var id = ++run, t0 = 0; at = i;
    words.querySelectorAll('button').forEach(function (b, k) { b.setAttribute('aria-pressed', String(k === i)); });
    if (!list.length) { on.setAttribute('d', ''); sum.textContent = w('none'); return; }
    var p = w('say', { a: Open.num(PICK), b: Open.num(ROUTED), c: Open.num(3), d: Open.num(30) }).split('{t}'), r = rows(list[i]);
    sum.textContent = ''; sum.append(p[0]); Open.el('b', '', sum, list[i]); sum.append(p[1]);
    if (Open.still || !slow) { on.setAttribute('d', r.join('')); return; }
    requestAnimationFrame(function step(t) { if (id !== run) return; t0 = t0 || t; var n = Math.min(LAYERS, Math.ceil((t - t0) / 420 * LAYERS)); on.setAttribute('d', r.slice(0, n).join('')); if (n < LAYERS) requestAnimationFrame(step); });
  }
  function build(i) {
    list = split(field.value); words.textContent = '';
    list.forEach(function (t, k) { Open.el('button', '', words, t).addEventListener('click', function () { stop(); show(k, true); }); });
    show(Open.clamp(i, 0, Math.max(0, list.length - 1)), false);
  }
  function stop() { touched = true; clearTimeout(timer); sum.setAttribute('aria-live', 'polite'); }
  field.addEventListener('input', function () { typed = true; stop(); build(MOST); });
  /* a new language brings its own first sentence, unless the visitor has written one */
  Open.on(function () { if (!typed) field.value = w('start'); build(at); });
  sum.setAttribute('aria-live', 'off');
  /* once, on arrival: the sentence goes through word by word and rests on the last */
  if (!Open.still) Open.near(box, function () { (function next(k) { if (touched || k >= list.length) return; show(k, true); timer = setTimeout(next, 620, k + 1); })(0); });
})();
