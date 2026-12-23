/* Smart Sleep Tracker, the opening. V7 counts four to seven whole cycles of 90 minutes and leaves 15 minutes to fall asleep.
   Up to V6 the numbers were 5.5, 5.1, 4.76, 4.4 and 3.8 cycles plus an hour (DESN18654V6/js/main.js). */
(function () {
  var stage = document.querySelector('.st-stage .op-in'); if (!stage || !window.Open) return;
  var w = Open.words({
    en: { up: 'Up at', v7: 'V7, whole cycles', v6: 'V6, before the fix', s7: 'Go to bed at one of these times and the alarm lands at the end of a cycle. Each block is 90 minutes; the dotted strip is 15 minutes to fall asleep.', s6: 'The red pieces are cycles cut short: 5.5, 5.1, 4.76 and so on. The times looked exact, and nobody could say where they came from.', row: '{t}, {n} cycles', aria: 'Wake-up time', set: 'Calculator version' },
    zh: { up: '起床时间', v7: 'V7，完整周期', v6: 'V6，修正之前', s7: '在这些时间上床，闹钟就会落在一个周期的末尾。每一格 90 分钟，虚线是入睡用的 15 分钟。', s6: '红色是被截断的周期：5.5、5.1、4.76……时间看着精确，却没人说得清它从哪来。', row: '{t}，{n} 个周期', aria: '起床时间', set: '计算器版本' },
    tw: { up: '起床時間', v7: 'V7，完整週期', v6: 'V6，修正之前', s7: '在這些時間上床，鬧鐘就會落在一個週期的末尾。每一格 90 分鐘，虛線是入睡用的 15 分鐘。', s6: '紅色是被截斷的週期：5.5、5.1、4.76……時間看著精確，卻沒人說得清它從哪來。', row: '{t}，{n} 個週期', aria: '起床時間', set: '計算器版本' },
    ja: { up: '起きる時刻', v7: 'V7、整数のサイクル', v6: 'V6、修正前', s7: 'この時刻に布団に入ると、アラームがサイクルの終わりに鳴ります。1 マスが 90 分、点線は寝つくまでの 15 分です。', s6: '赤い部分は途中で切れたサイクルです。5.5、5.1、4.76 と続きます。時刻は正確に見えても、根拠を説明できる人はいませんでした。', row: '{t}、{n} サイクル', aria: '起きる時刻', set: '計算機のバージョン' },
    fr: { up: 'Réveil à', v7: 'V7, cycles entiers', v6: 'V6, avant la correction', s7: 'Couché à l’une de ces heures, on se réveille à la fin d’un cycle. Chaque bloc dure 90 minutes ; les pointillés sont les 15 minutes d’endormissement.', s6: 'En rouge, les cycles coupés : 5,5, 5,1, 4,76 et ainsi de suite. L’heure semblait exacte, et personne ne savait d’où elle venait.', row: '{t}, {n} cycles', aria: 'Heure de réveil', set: 'Version du calculateur' },
    de: { up: 'Aufstehen um', v7: 'V7, ganze Zyklen', v6: 'V6, vor der Korrektur', s7: 'Wer zu einer dieser Zeiten ins Bett geht, wacht am Ende eines Zyklus auf. Jeder Block dauert 90 Minuten; gestrichelt sind 15 Minuten zum Einschlafen.', s6: 'Rot sind abgeschnittene Zyklen: 5,5, 5,1, 4,76 und so weiter. Die Zeiten wirkten genau, und niemand konnte sagen, woher sie kamen.', row: '{t}, {n} Zyklen', aria: 'Aufstehzeit', set: 'Version des Rechners' }
  });
  var ask = Open.el('div', 'st-ask', stage), lab = Open.el('label', '', ask), t = Open.el('input', '', ask); t.type = 'time'; t.id = 'stWake'; lab.htmlFor = 'stWake'; t.value = '07:00'; t.required = true;
  var pair = Open.el('div', 'st-pair', ask), b7 = Open.el('button', '', pair), b6 = Open.el('button', '', pair); pair.setAttribute('role', 'group');
  var rows = Open.el('ul', 'st-rows', stage), say = Open.el('p', 'st-say', stage), old = false, wake = 420;
  say.setAttribute('role', 'status');
  function clock(m) { m = ((Math.round(m) % 1440) + 1440) % 1440; return new Intl.DateTimeFormat(Open.loc(), { hour: 'numeric', minute: '2-digit' }).format(new Date(2026, 0, 5, 0, m)); }
  function draw() {
    lab.textContent = w('up'); b7.textContent = w('v7'); b6.textContent = w('v6'); pair.setAttribute('aria-label', w('set'));
    b7.setAttribute('aria-pressed', String(!old)); b6.setAttribute('aria-pressed', String(old)); rows.textContent = '';
    (old ? [5.5, 5.1, 4.76, 4.4, 3.8] : [7, 6, 5, 4]).forEach(function (n) {
      var pre = old ? 60 : 15, at = clock(wake - n * 90 - pre), li = Open.el('li', 'st-row', rows), full = Math.floor(n), cut = n - full;
      Open.el('b', '', li, at); li.setAttribute('aria-label', w('row', { t: at, n: Open.num(n, old ? (n === 4.76 ? 2 : 1) : 0) }));
      function bar(m, c) { var i = Open.el('i', c, li); i.style.setProperty('--m', m + 'px'); i.style.width = 'calc(var(--u) * ' + m + ')'; }
      bar(pre, 'st-in'); if (cut > .01) bar(cut * 90, 'st-bad'); for (var k = 0; k < full; k++) bar(90, '');
    });
    say.textContent = w(old ? 's6' : 's7');
  }
  t.addEventListener('input', function () { if (!t.value) return; var p = t.value.split(':'); wake = p[0] * 60 + +p[1]; draw(); });
  b7.addEventListener('click', function () { old = false; draw(); }); b6.addEventListener('click', function () { old = true; draw(); });
  Open.on(draw);
})();
