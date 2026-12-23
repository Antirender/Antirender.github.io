/* Learn Code, the opening: four questions from the finished app (DESN18654V17/index.html), with its words, its colours and the
   two buttons the paper testers asked for. */
(function () {
  var app = document.querySelector('.lc-app'); if (!app || !window.Open) return;
  var Q = [['What does HTML stand for?', ['HyperText Marking Language', 'HyperText Markup Language', 'Hyper Transfer Markup Language'], 1],
    ['Which tag is for links?', ['<p>', '<a>', '<img>'], 1], ['Which tag is used for table rows?', ['<td>', '<th>', '<tr>'], 2], ['What does CSS stand for?', ['Cute Styling Studio', 'Cascading Style Sheets', 'Creative Style System'], 1]];
  var YES = '✅ Correct! Great work, you are learning fast. This shows you understood the concept well.', NO = '❌ Incorrect. Do not worry, think again and try once more! Remember the lesson hint.';
  var w = Open.words({
    en: { ask: 'Answer a question from the app. Reset and Dark mode, at the top of the phone, are the two buttons the paper testers asked for.' },
    zh: { ask: '答一道应用里的题。手机顶部的重置和深色模式，就是纸面测试者要的那两个按钮。' },
    tw: { ask: '答一道應用裡的題。手機頂部的重設和深色模式，就是紙面測試者要的那兩個按鈕。' },
    ja: { ask: 'アプリの問題に答えてみてください。画面上のリセットとダークモードが、紙のテストで求められた 2 つのボタンです。' },
    fr: { ask: 'Répondez à une question de l’appli. Reset et Dark Mode, en haut du téléphone, sont les deux boutons demandés lors des tests papier.' },
    de: { ask: 'Beantworten Sie eine Frage aus der App. Reset und Dark Mode oben im Telefon sind die beiden Knöpfe, die sich die Papiertester wünschten.' }
  });
  app.lang = 'en';
  var bar = Open.el('div', 'lc-bar', app), reset = Open.el('button', '', bar, 'Reset'); Open.el('b', '', bar, 'CodeOnTheGo'); var dark = Open.el('button', '', bar);
  var prog = Open.el('div', 'lc-prog', app), fill = Open.el('i', '', prog), card = Open.el('div', 'lc-card', app), at = 0, isDark = false; prog.setAttribute('aria-hidden', 'true');
  function ask(focus) {
    card.textContent = ''; var q = Q[at], done = false; Open.el('p', 'lc-q', card, 'Quiz: ' + q[0]);
    var bs = q[1].map(function (t, i) { var b = Open.el('button', '', card, t); b.addEventListener('click', function () { if (done) return; if (i === q[2]) { done = true; b.className = 'is-yes'; fb.textContent = YES; fill.style.setProperty('--k', at + 1); next(); } else { b.className = 'is-no'; fb.textContent = NO; } }); return b; });
    var fb = Open.el('p', 'lc-fb', card); fb.setAttribute('role', 'status');
    function next() { var n = Open.el('button', '', card, at < Q.length - 1 ? 'Next Lesson' : 'Start again'); n.style.margin = '.8rem 0 0'; n.addEventListener('click', function () { if (at < Q.length - 1) { at++; ask(true); } else start(true); }); }
    if (focus) bs[0].focus({ preventScroll: true });
  }
  function start(f) { at = 0; fill.style.setProperty('--k', 0); ask(f); }
  function mode() { app.classList.toggle('is-dark', isDark); dark.textContent = isDark ? 'Light Mode' : 'Dark Mode'; }
  reset.addEventListener('click', function () { start(false); }); dark.addEventListener('click', function () { isDark = !isDark; mode(); });
  start(false); mode(); Open.on(function () { document.querySelector('.lc-ask').textContent = w('ask'); });
})();
