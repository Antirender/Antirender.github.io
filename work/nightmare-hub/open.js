/* Trafalgar Labyrinth, the opening: the two route maps of the game. Normal is a string of pearls (puzzle 1, 2, 3, exit, with AR and VR as
   shortcuts after puzzle 1); Hard opens all six fragments at once and the exit asks for every one. */
(function () {
  var stage = document.querySelector('.th-stage'); if (!stage || !window.Open) return;
  var w = Open.words({
    en: { n: ['Entry poster', 'Puzzle 1', 'Puzzle 2', 'Puzzle 3', 'Poster in AR', 'Maze in VR', 'Envelope', 'Exit'], m: ['Normal Mode', 'Hard Mode'], g: 'Mode', s0: 'One path, puzzle by puzzle. Tap where the thread goes next.', s1: 'All six fragments are open. Take them in any order; the exit wants every one.', p: 'AR and VR are open too, as shortcuts.', x: 'The exit is open.', w0: 'Out. Now try Hard Mode, where nothing says which way to go.', w1: 'Out, with all six letters.', f: '{n} of 6 fragments.' },
    zh: { n: ['入口海报', '谜题 1', '谜题 2', '谜题 3', '海报 AR', 'VR 迷宫', '信封', '出口'], m: ['普通模式', '困难模式'], g: '模式', s0: '一条路，一题接一题。点下一站，把线牵过去。', s1: '六个碎片全部开放，顺序随你，出口要集齐六个。', p: 'AR 和 VR 也开了，可以当捷径。', x: '出口开了。', w0: '出来了。再试试困难模式，那里没有人告诉你往哪走。', w1: '集齐六个字母，走出来了。', f: '已有 {n} / 6 个碎片。' },
    tw: { n: ['入口海報', '謎題 1', '謎題 2', '謎題 3', '海報 AR', 'VR 迷宮', '信封', '出口'], m: ['普通模式', '困難模式'], g: '模式', s0: '一條路，一題接一題。點下一站，把線牽過去。', s1: '六個碎片全部開放，順序隨你，出口要集齊六個。', p: 'AR 和 VR 也開了，可以當捷徑。', x: '出口開了。', w0: '出來了。再試試困難模式，那裡沒有人告訴你往哪走。', w1: '集齊六個字母，走出來了。', f: '已有 {n} / 6 個碎片。' },
    ja: { n: ['入口のポスター', '謎解き 1', '謎解き 2', '謎解き 3', 'ポスター AR', 'VR 迷路', '封筒', '出口'], m: ['ノーマルモード', 'ハードモード'], g: 'モード', s0: '道は 1 本、謎を順に解きます。次の場所を押して糸を伸ばしてください。', s1: '6 つのかけらが最初から開いています。順番は自由、出口には全部必要です。', p: 'AR と VR も近道として開きました。', x: '出口が開きました。', w0: '脱出。次は、行き先を誰も教えてくれないハードモードへ。', w1: '6 文字そろえて脱出しました。', f: 'かけら {n} / 6。' },
    fr: { n: ['Affiche d’entrée', 'Énigme 1', 'Énigme 2', 'Énigme 3', 'Affiche en RA', 'Labyrinthe RV', 'Enveloppe', 'Sortie'], m: ['Mode Normal', 'Mode Difficile'], g: 'Mode', s0: 'Un seul chemin, énigme après énigme. Touchez l’étape suivante pour tirer le fil.', s1: 'Les six fragments sont ouverts. L’ordre est libre ; la sortie les veut tous.', p: 'La RA et la RV s’ouvrent aussi, comme raccourcis.', x: 'La sortie est ouverte.', w0: 'Dehors. Essayez le mode Difficile, où rien n’indique le chemin.', w1: 'Dehors, avec les six lettres.', f: '{n} fragments sur 6.' },
    de: { n: ['Plakat am Eingang', 'Rätsel 1', 'Rätsel 2', 'Rätsel 3', 'Plakat in AR', 'VR-Labyrinth', 'Umschlag', 'Ausgang'], m: ['Normaler Modus', 'Schwerer Modus'], g: 'Modus', s0: 'Ein Weg, Rätsel für Rätsel. Die nächste Station antippen und den Faden ziehen.', s1: 'Alle sechs Fragmente sind offen. Die Reihenfolge ist frei, der Ausgang will jedes.', p: 'AR und VR sind als Abkürzungen ebenfalls offen.', x: 'Der Ausgang ist offen.', w0: 'Draußen. Nun der schwere Modus, in dem nichts den Weg zeigt.', w1: 'Draußen, mit allen sechs Buchstaben.', f: '{n} von 6 Fragmenten.' }
  });
  var WIDE = [[13, 75], [27, 52], [44, 68], [61, 50], [38, 38], [72, 34], [77, 69], [90, 50]], TALL = [[25, 76], [22, 61], [62, 68], [30, 47], [68, 54], [72, 40], [28, 36], [76, 30]];
  var head = stage.querySelector('.th-head'), mode = Open.el('div', 'th-mode', head), map = Open.el('div', 'th-map', stage), foot = Open.el('div', 'op-in', Open.el('div', 'th-foot', stage)), word = Open.el('p', 'th-word', foot), say = Open.el('p', 'th-say', foot);
  mode.setAttribute('role', 'group'); say.setAttribute('role', 'status'); word.setAttribute('aria-hidden', 'true'); 'THREAD'.split('').forEach(function (c) { Open.el('span', '', word, c); });
  var NS = 'http://www.w3.org/2000/svg', svg = document.createElementNS(NS, 'svg'), path = document.createElementNS(NS, 'path'); svg.setAttribute('aria-hidden', 'true'); svg.appendChild(path); map.appendChild(svg);
  var hard = 0, way = [0], M = [0, 1].map(function (i) { var b = Open.el('button', '', mode); b.addEventListener('click', function () { hard = i; way = [0]; draw(); }); return b; });
  var N = WIDE.map(function (_, i) { var b = Open.el('button', 'th-node', map); b.addEventListener('click', function () { if (i === 0) way = [0]; else if (way.indexOf(i) < 0) way.push(i); draw(true); }); return b; });
  function has(i) { return way.indexOf(i) > -1; }
  function open(i) { if (i === 0) return true; if (has(7)) return false; if (hard) return i === 7 ? way.length === 7 : true; return i === 1 ? true : i === 7 ? has(3) : i === 6 ? false : i === 3 ? has(2) : has(1); }
  function draw(grow) {
    var P = stage.clientWidth < 701 ? TALL : WIDE, W = map.clientWidth, H = map.clientHeight, fr = way.filter(function (i) { return i > 0 && i < 7; }).length;
    N.forEach(function (b, i) { b.style.left = P[i][0] + '%'; b.style.top = P[i][1] + '%'; b.textContent = w('n')[i]; b.disabled = !open(i) && !has(i); b.className = 'th-node' + (has(i) ? ' is-done' : ''); b.style.visibility = i === 6 && !hard ? 'hidden' : 'visible'; });
    M.forEach(function (b, i) { b.textContent = w('m')[i]; b.setAttribute('aria-pressed', String(i === hard)); }); mode.setAttribute('aria-label', w('g'));
    var q = way.map(function (i) { return [P[i][0] / 100 * W, P[i][1] / 100 * H]; }), d = 'M' + q[0];
    for (var k = 1; k < q.length; k++) { var a = q[k - 1], b = q[k], p = q[k - 2] || a, n = q[k + 1] || b; d += 'C' + [a[0] + (b[0] - p[0]) / 5, a[1] + (b[1] - p[1]) / 5 + 26, b[0] - (n[0] - a[0]) / 5, b[1] - (n[1] - a[1]) / 5 + 26, b[0], b[1]].map(function (v) { return v.toFixed(1); }).join(' '); }
    path.setAttribute('d', q.length > 1 ? d : ''); path.style.transition = 'none'; path.style.strokeDasharray = '';
    if (grow && q.length > 1 && !Open.still) { var L = path.getTotalLength(), z = path.dataset.l || 0; path.style.strokeDasharray = L; path.style.strokeDashoffset = Math.max(0, L - z); path.getBoundingClientRect(); path.style.transition = 'stroke-dashoffset .55s ease-out'; path.style.strokeDashoffset = 0; }
    path.dataset.l = q.length > 1 ? path.getTotalLength() : 0;
    [].forEach.call(word.children, function (s, i) { s.className = i < fr ? 'on' : ''; });
    say.textContent = has(7) ? w(hard ? 'w1' : 'w0') : way.length === 1 ? w(hard ? 's1' : 's0') : w('f', { n: fr }) + (/^(zh|tw|ja)$/.test(Open.lang()) ? '' : ' ') + (open(7) ? w('x') : !hard && way.length === 2 ? w('p') : '');
  }
  window.addEventListener('resize', function () { draw(); }); Open.on(function () { draw(); });
})();
