/* MoodPeek Pro (December 2026).
   1. The first screen is five weeks on paper, up to today. Pick a crayon and scribble on a day: that is the mood of
      the day, one per day as in the app. The week's report sits beside the week, by the rules in the app's own
      weekInsights.ts: happy 5, calm 4, neutral 3, sad 2, stressed 1; A from 4.2, B from 3.4, C from 2.6, D below;
      a report needs two logged days; weeks start on Sunday; streaks run to the last logged day.
   2. "What the average leaves out": the same week as squares on a beam. The average is where it balances.
   The first three weeks are made up. Nothing is saved or sent. */
(function () {
  'use strict';
  var root = document.documentElement, pad = document.querySelector('.cr-pad'), how = document.querySelector('.cr-how');
  if (!pad || !how) return;
  var reduced = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var MOODS = ['happy', 'calm', 'neutral', 'sad', 'stressed'], SCORE = { happy: 5, calm: 4, neutral: 3, sad: 2, stressed: 1 };
  var T = {
    en: { happy: 'Happy', calm: 'Calm', neutral: 'Neutral', sad: 'Sad', stressed: 'Stressed', erase: 'Eraser', A: 'Mostly positive', B: 'Generally calm', C: 'Mixed moments', D: 'Challenging week',
      sA: 'An upbeat week with consistent check-ins.', sB: 'Mostly calm, with a few ups and downs. The habits that help are worth keeping.', sC: 'A blend of highs and lows. Even a short note helps to see where things turned.', sD: 'A tougher week. Go gently, and count the small wins.',
      report: 'Weekly report', week: '{a} to {b}', wait: 'Two logged days open the report', waitp: 'This week has {n} so far.', logged: 'Days logged', of7: '{n} of 7', best: 'Best day', tough: 'Tough day', row: 'Days in a row', rowv: '{a}, longest {b}',
      today: 'Today', none: 'no mood', later: 'still to come', crayons: 'Crayons', sheet: 'Five weeks, up to today', open: 'Open the report for {w}', got: '{n} logged',
      q0: 'How is today?', q1: 'How was yesterday?', q: 'How was {d}?', done: 'Seven days in a row.', s0: 'Pick a crayon, then scribble on {d}.', s1: 'One more day in the same week opens its report.', s2: 'Colour over a day to change it.', s3: 'The last one to colour in: {d}.', sdone: 'See what the grade leaves out ↓',
      oA: '“Mostly positive”, with a hard day in it.', oB: '“Generally calm”, without one calm day.', oC: '“Mixed moments”, and every day was neutral.', oD: '“Challenging week”, with a happy day in it.', olink: 'See what the average leaves out ↓',
      v: '{v} out of 5. The report says {g}, “{l}”.', bt: 'It also lists the two ends of the beam: best day {b}, tough day {t}.', n: '{n} different weeks with {k} logged days have this same average.', n1: 'With {k} logged days, this is the only week with this average.', few: 'The report needs at least two logged days. Drag a square up onto the beam.', shelf: 'Not logged', shelf0: 'Drag a day down here to leave it out', mix: 'Another week, same average', cal: 'Back to the week on the calendar', tok: '{d}, {m}' },
    zh: { happy: '开心', calm: '平静', neutral: '一般', sad: '难过', stressed: '压力大', erase: '橡皮', A: '大多开心', B: '总体平静', C: '有起有落', D: '不太容易的一周',
      sA: '这一周很有活力，也一直在记录。', sB: '大多平静，有一点起伏。对自己有帮助的习惯值得继续。', sC: '有高有低。写一句备注，也能看出是从哪里开始变化的。', sD: '这一周比较难。对自己温柔一点，小小的进步也算数。',
      report: '每周报告', week: '{a}到 {b}', wait: '记满两天，报告就会打开', waitp: '这一周现在记了 {n} 天。', logged: '记录天数', of7: '{n} / 7 天', best: '最好的一天', tough: '最难的一天', row: '连续记录', rowv: '{a} 天，最长 {b} 天',
      today: '今天', none: '没有记录', later: '还没到', crayons: '蜡笔', sheet: '到今天为止的五周', open: '打开{w}的报告', got: '记了 {n} 天',
      q0: '今天过得怎么样？', q1: '{d}过得怎么样？', q: '{d}过得怎么样？', done: '七天都涂好了。', s0: '选一支蜡笔，在 {d}那格涂一涂。', s1: '同一周再涂一天，报告就会打开。', s2: '想改哪天，直接在上面重涂。', s3: '还差最后一格：{d}。', sdone: '看看评分没说的事 ↓',
      oA: '写着“大多开心”，里面却有难熬的一天。', oB: '写着“总体平静”，却没有一天是平静的。', oC: '写着“有起有落”，其实每天都一样。', oD: '写着“不太容易的一周”，里面却有开心的一天。', olink: '看看平均分没说的事 ↓',
      v: '平均 {v} 分，满分 5 分。报告写着 {g}，“{l}”。', bt: '报告还会列出跷跷板的两头：最好的是{b}，最难的是{t}。', n: '同样记录 {k} 天，平均分也一样的一周，共有 {n} 种。', n1: '同样记录 {k} 天，只有这一种一周是这个平均分。', few: '至少记录两天才有报告。把下面的小方块拖到板上。', shelf: '没有记录', shelf0: '把某一天拖到这里，就当那天没记', mix: '换一周，平均分照旧', cal: '回到日历上的那一周', tok: '{d}，{m}' },
    tw: { happy: '開心', calm: '平靜', neutral: '一般', sad: '難過', stressed: '壓力大', erase: '橡皮擦', A: '大多開心', B: '整體平靜', C: '有起有落', D: '不太容易的一週',
      sA: '這一週很有活力，也一直在記錄。', sB: '大多平靜，有一點起伏。對自己有幫助的習慣值得繼續。', sC: '有高有低。寫一句備註，也能看出是從哪裡開始變化的。', sD: '這一週比較難。對自己溫柔一點，小小的進步也算數。',
      report: '每週報告', week: '{a}到 {b}', wait: '記滿兩天，報告就會打開', waitp: '這一週現在記了 {n} 天。', logged: '記錄天數', of7: '{n} / 7 天', best: '最好的一天', tough: '最難的一天', row: '連續記錄', rowv: '{a} 天，最長 {b} 天',
      today: '今天', none: '沒有記錄', later: '還沒到', crayons: '蠟筆', sheet: '到今天為止的五週', open: '打開{w}的報告', got: '記了 {n} 天',
      q0: '今天過得怎麼樣？', q1: '{d}過得怎麼樣？', q: '{d}過得怎麼樣？', done: '七天都塗好了。', s0: '選一支蠟筆，在 {d}那格塗一塗。', s1: '同一週再塗一天，報告就會打開。', s2: '想改哪天，直接在上面重塗。', s3: '還差最後一格：{d}。', sdone: '看看評分沒說的事 ↓',
      oA: '寫著「大多開心」，裡面卻有難熬的一天。', oB: '寫著「整體平靜」，卻沒有一天是平靜的。', oC: '寫著「有起有落」，其實每天都一樣。', oD: '寫著「不太容易的一週」，裡面卻有開心的一天。', olink: '看看平均分沒說的事 ↓',
      v: '平均 {v} 分，滿分 5 分。報告寫著 {g}，「{l}」。', bt: '報告還會列出蹺蹺板的兩頭：最好的是{b}，最難的是{t}。', n: '同樣記錄 {k} 天，平均分也一樣的一週，共有 {n} 種。', n1: '同樣記錄 {k} 天，只有這一種一週是這個平均分。', few: '至少記錄兩天才有報告。把下面的小方塊拖到板上。', shelf: '沒有記錄', shelf0: '把某一天拖到這裡，就當那天沒記', mix: '換一週，平均分照舊', cal: '回到日曆上的那一週', tok: '{d}，{m}' },
    ja: { happy: 'うれしい', calm: '穏やか', neutral: 'ふつう', sad: 'かなしい', stressed: 'ストレス', erase: '消しゴム', A: 'おおむね前向き', B: 'おおむね穏やか', C: 'いろいろな日', D: '大変な週',
      sA: '明るい週で、記録も続いています。', sB: 'おおむね穏やかで、少し波がありました。助けになる習慣は続けましょう。', sC: '良い日もつらい日もありました。短いメモでも、変わり目が見えてきます。', sD: '大変な週でした。自分にやさしく、小さな前進も数えましょう。',
      report: '週のレポート', week: '{a}から {b}', wait: '2 日記録するとレポートが開きます', waitp: 'この週の記録は今 {n} 日です。', logged: '記録した日', of7: '{n} / 7 日', best: 'いい日', tough: 'つらかった日', row: '連続記録', rowv: '{a} 日、最長 {b} 日',
      today: '今日', none: '記録なし', later: 'これから', crayons: 'クレヨン', sheet: '今日までの 5 週間', open: '{w}のレポートを開く', got: '{n} 日記録',
      q0: '今日はどんな日？', q1: '{d}はどんな日だった？', q: '{d}はどんな日だった？', done: '7 日分、塗れました。', s0: 'クレヨンを選んで、{d}のマスを塗ってください。', s1: '同じ週をもう 1 日塗ると、レポートが開きます。', s2: '変えたい日は、上から塗り直せます。', s3: '残りは 1 マス、{d}です。', sdone: '評価に出ないことを見る ↓',
      oA: '「おおむね前向き」の中に、つらい日があります。', oB: '「おおむね穏やか」なのに、穏やかな日は 1 日もありません。', oC: '「いろいろな日」なのに、毎日が同じでした。', oD: '「大変な週」の中に、うれしい日があります。', olink: '平均点に出ないことを見る ↓',
      v: '平均は 5 点満点で {v}。レポートには {g}、「{l}」と出ます。', bt: '板の両端も載ります。いい日は{b}、つらかった日は{t}。', n: '{k} 日記録して平均点が同じになる週は、{n} 通りあります。', n1: '{k} 日の記録でこの平均点になる週は、これだけです。', few: 'レポートには 2 日以上の記録が必要です。下の四角を板の上へドラッグしてください。', shelf: '記録なし', shelf0: '日をここへ下ろすと、記録なしになります', mix: '平均点が同じ別の週', cal: 'カレンダーの週に戻す', tok: '{d}、{m}' },
    fr: { happy: 'Joyeux', calm: 'Calme', neutral: 'Neutre', sad: 'Triste', stressed: 'Stressé', erase: 'Gomme', A: 'Plutôt positive', B: 'Plutôt calme', C: 'Contrastée', D: 'Semaine difficile',
      sA: 'Une semaine pleine d’élan, notée avec régularité.', sB: 'Plutôt calme, avec quelques variations. Les habitudes qui aident méritent d’être gardées.', sC: 'Des hauts et des bas. Une courte note aide à voir où tout a basculé.', sD: 'Une semaine plus dure. De la douceur, et chaque petit progrès compte.',
      report: 'Bilan de la semaine', week: 'Du {a} au {b}', wait: 'Deux jours notés ouvrent le bilan', waitp: 'Pour l’instant, cette semaine en compte {n}.', logged: 'Jours notés', of7: '{n} sur 7', best: 'Meilleur jour', tough: 'Jour difficile', row: 'Jours d’affilée', rowv: '{a}, record {b}',
      today: 'Auj.', none: 'aucune humeur', later: 'à venir', crayons: 'Craies grasses', sheet: 'Cinq semaines, jusqu’à aujourd’hui', open: 'Ouvrir le bilan : {w}', got: '{n} notés',
      q0: 'Et aujourd’hui ?', q1: 'Et hier ?', q: 'Et {d} ?', done: 'Sept jours d’affilée.', s0: 'Prenez une couleur et gribouillez la case du {d}.', s1: 'Encore un jour cette semaine-là, et le bilan s’ouvre.', s2: 'Pour changer un jour, coloriez par-dessus.', s3: 'Plus qu’une case : le {d}.', sdone: 'Voir ce que la note laisse de côté ↓',
      oA: '« Plutôt positive », avec un jour difficile dedans.', oB: '« Plutôt calme », sans un seul jour calme.', oC: '« Contrastée », alors que chaque jour était neutre.', oD: '« Semaine difficile », avec un jour joyeux dedans.', olink: 'Voir ce que la moyenne laisse de côté ↓',
      v: '{v} sur 5. Le bilan dit {g}, « {l} ».', bt: 'Il donne aussi les deux bouts de la planche : meilleur jour {b}, jour difficile {t}.', n: '{n} semaines différentes de {k} jours notés ont cette même moyenne.', n1: 'Avec {k} jours notés, seule cette semaine a cette moyenne.', few: 'Le bilan demande au moins deux jours notés. Faites glisser un carré sur la planche.', shelf: 'Sans humeur', shelf0: 'Glissez un jour ici pour l’enlever', mix: 'Une autre semaine, même moyenne', cal: 'Revenir à la semaine du calendrier', tok: '{d}, {m}' },
    de: { happy: 'Fröhlich', calm: 'Ruhig', neutral: 'Neutral', sad: 'Traurig', stressed: 'Gestresst', erase: 'Radierer', A: 'Meist positiv', B: 'Meist ruhig', C: 'Gemischt', D: 'Schwere Woche',
      sA: 'Eine schwungvolle Woche mit regelmäßigen Einträgen.', sB: 'Meist ruhig, mit kleinen Schwankungen. Hilfreiche Gewohnheiten lohnen sich.', sC: 'Höhen und Tiefen. Schon eine kurze Notiz zeigt, wo es kippte.', sD: 'Eine schwerere Woche. Sanft bleiben und kleine Erfolge zählen.',
      report: 'Wochenbericht', week: '{a} bis {b}', wait: 'Zwei Einträge öffnen den Bericht', waitp: 'Diese Woche hat bisher {n}.', logged: 'Eingetragene Tage', of7: '{n} von 7', best: 'Bester Tag', tough: 'Schwerster Tag', row: 'Tage am Stück', rowv: '{a}, längste Serie {b}',
      today: 'Heute', none: 'keine Stimmung', later: 'kommt noch', crayons: 'Wachsstifte', sheet: 'Fünf Wochen bis heute', open: 'Bericht öffnen: {w}', got: '{n} eingetragen',
      q0: 'Wie ist heute?', q1: 'Wie war gestern?', q: 'Wie war {d}?', done: 'Sieben Tage am Stück.', s0: 'Einen Stift nehmen und das Feld {d} ausmalen.', s1: 'Noch ein Tag in derselben Woche, und ihr Bericht öffnet sich.', s2: 'Zum Ändern einfach drübermalen.', s3: 'Nur noch ein Feld: {d}.', sdone: 'Sehen, was die Note auslässt ↓',
      oA: '„Meist positiv“, mit einem harten Tag darin.', oB: '„Meist ruhig“, ohne einen einzigen ruhigen Tag.', oC: '„Gemischt“, dabei war jeder Tag neutral.', oD: '„Schwere Woche“, mit einem fröhlichen Tag darin.', olink: 'Sehen, was der Durchschnitt auslässt ↓',
      v: '{v} von 5. Der Bericht sagt {g}, „{l}“.', bt: 'Dazu nennt er die beiden Enden der Wippe: bester Tag {b}, schwerster Tag {t}.', n: '{n} verschiedene Wochen mit {k} Einträgen haben denselben Durchschnitt.', n1: 'Mit {k} Einträgen hat nur diese Woche diesen Durchschnitt.', few: 'Der Bericht braucht mindestens zwei Einträge. Ein Quadrat auf die Wippe ziehen.', shelf: 'Ohne Eintrag', shelf0: 'Einen Tag hierher ziehen, um ihn auszulassen', mix: 'Andere Woche, gleicher Durchschnitt', cal: 'Zurück zur Woche im Kalender', tok: '{d}, {m}' }
  };
  function lang() { var l = root.getAttribute('lang') || 'en'; l = l === 'zh-Hans' ? 'zh' : l === 'zh-Hant' ? 'tw' : l.slice(0, 2); return T[l] ? l : 'en'; }
  /* 24 December 2026: Chinese and Japanese have a comma of their own; it was ', ' in every language */
  function COMMA() { return { zh: '，', tw: '，', ja: '、' }[lang()] || ', '; }
  function w(k, o) { return T[lang()][k].replace(/\{(\w)\}/g, function (_, x) { return o[x]; }).replace('..', '.'); }
  var LC = { en: 'en-US', zh: 'zh-CN', tw: 'zh-TW', ja: 'ja', fr: 'fr', de: 'de' }, FM = {};
  function fm(d, o, k) { var id = lang() + k; return (FM[id] = FM[id] || new Intl.DateTimeFormat(LC[lang()], o)).format(d).replace(/(\d)([年月日])/g, '$1 $2').replace(/([年月])(\d)/g, '$1 $2'); } /* the spaces around numbers in Chinese and Japanese dates since 23 December 2026 */
  function dShort(d) { return fm(d, { month: 'short', day: 'numeric' }, 's'); }
  function dLong(d) { return fm(d, { weekday: 'long', month: 'long', day: 'numeric' }, 'l'); }
  function dDay(d) { return fm(d, { weekday: 'long' }, 'd'); }
  function dDow(d) { return fm(d, { weekday: 'short' }, 'w'); }
  function one(v) { return new Intl.NumberFormat(LC[lang()], { minimumFractionDigits: 1, maximumFractionDigits: 1 }).format(v); }
  function el(tag, cls, text, to) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; if (to) to.appendChild(e); return e; }
  function rng(s) { return function () { s |= 0; s = s + 0x6D2B79F5 | 0; var t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

  /* ---- the crayon: a stroke through paper grain ---- */
  var inks = {}, tiles = {};
  function ink(m) { return inks[m] || (inks[m] = getComputedStyle(pad).getPropertyValue('--cr-' + m).trim()); }
  function tile(m, k) {
    var id = m + k; if (tiles[id]) return tiles[id];
    var n = 96, c = document.createElement('canvas'), g = c.getContext('2d'), r = rng(40 + k), i, x, y; c.width = c.height = n;
    g.fillStyle = ink(m); g.fillRect(0, 0, n, n);
    var im = g.getImageData(0, 0, n, n), coarse = []; for (i = 0; i < 1024; i++) coarse.push(r());
    for (y = 0; y < n; y++) for (x = 0; x < n; x++) {
      var v = r() * .3 + coarse[(y / 3 | 0) * 32 + (x / 3 | 0)] * .28 + coarse[((y / 6 | 0) * 32 + ((x + y) / 6 | 0) + 500) % 1024] * .42, a = v > (k ? .46 : .37) ? 225 + r() * 30 : v > (k ? .38 : .29) ? 125 : v > .24 ? 45 : 0;
      im.data[(y * n + x) * 4 + 3] = a;
    }
    g.putImageData(im, 0, 0);
    return (tiles[id] = g.createPattern(c, 'repeat'));
  }
  function stroke(g, m, pts, lw) {
    if (!pts.length) return;
    [[lw, 0], [lw * .55, 1]].forEach(function (p) {
      g.strokeStyle = tile(m, p[1]); g.lineWidth = p[0]; g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo(pts[0][0], pts[0][1]);
      if (pts.length < 3) g.lineTo(pts[pts.length - 1][0] + .01, pts[pts.length - 1][1]);
      else { for (var i = 1; i < pts.length - 1; i++) g.quadraticCurveTo(pts[i][0], pts[i][1], (pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2); g.lineTo(pts[i][0], pts[i][1]); }
      g.stroke();
    });
  }
  /* a tap or the keyboard leaves a scribble too, and each mood has its own hand */
  function auto(m, seed) {
    var r = rng(seed), p = [], j = function (a) { return (r() - .5) * a; }, i, k, t, y0 = .38, y1 = .88;
    if (m === 'happy') for (i = 0; i <= 84; i++) { t = i / 84; k = t * Math.PI * 2 * 4.6; p.push([.22 + .56 * t + .11 * Math.cos(k) + j(.012), .63 + (.2 + .03 * Math.sin(t * 5)) * Math.sin(k) + j(.02)]); }
    if (m === 'calm') for (k = 0; k < 4; k++) for (i = 0; i <= 14; i++) { t = k % 2 ? 1 - i / 14 : i / 14; p.push([.13 + .74 * t + j(.01), y0 + .05 + k * .135 + .035 * Math.sin(t * Math.PI * 3) + j(.012)]); }
    if (m === 'neutral') for (k = 0; k < 7; k++) { t = y0 + .02 + k * .077; p.push([k % 2 ? .86 + j(.05) : .14 + j(.05), t + j(.02)], [k % 2 ? .14 + j(.05) : .86 + j(.05), t + .02 + j(.02)]); }
    if (m === 'sad') for (k = 0; k < 9; k++) { t = .1 + k * .078; p.push([t + j(.02), y0 + j(.05)], [t + .15 + j(.03), y1 + j(.05)]); }
    if (m === 'stressed') { for (k = 0; k < 17; k++) { t = .13 + k * .046; p.push([t + j(.05), k % 2 ? y1 + j(.09) : y0 + j(.09)]); } for (k = 0; k < 11; k++) p.push([k % 2 ? .16 + j(.08) : .84 + j(.08), .82 - k * .04 + j(.05)]); }
    return p;
  }
  /* straight hands need more points, so that a half drawn one looks half drawn */
  function dense(p) { var o = [p[0]], i, k, n; for (i = 1; i < p.length; i++) { n = Math.max(1, Math.round(Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]) / .07)); for (k = 1; k <= n; k++) o.push([p[i - 1][0] + (p[i][0] - p[i - 1][0]) * k / n, p[i - 1][1] + (p[i][1] - p[i - 1][1]) * k / n]); } return o; }
  function hand(m, seed) { return dense(auto(m, seed)); }
  function mark(g, q, x, y, cw, ch, part) {
    var lw = Math.max(3.4, Math.min(9, Math.min(cw, ch) * .095));
    q.s.forEach(function (s) { var n = part == null ? s.length : Math.max(1, Math.ceil(s.length * part)); stroke(g, q.m, s.slice(0, n).map(function (p) { return [x + p[0] * cw, y + p[1] * ch]; }), lw); });
  }

  /* ---- five weeks up to today ---- */
  var now = new Date(); now.setHours(0, 0, 0, 0);
  var TODAY = 28 + now.getDay(), days = [], marks = {};
  for (var i = 0; i < 35; i++) days.push(new Date(now.getFullYear(), now.getMonth(), now.getDate() - TODAY + i));
  function put(i, m, own) { marks[i] = { m: m, s: [hand(m, i * 31 + SCORE[m])], own: own }; }
  [[1, 'calm'], [3, 'neutral'], [8, 'happy'], [9, 'sad'], [14, 'happy'], [15, 'happy'], [16, 'neutral'], [17, 'stressed'], [18, 'happy'], [19, 'happy'], [20, 'sad']].forEach(function (q) { put(q[0], q[1], false); });
  var week = 2, tool = 'happy', focus = TODAY;

  function grade(a) { return a >= 4.2 ? 'A' : a >= 3.4 ? 'B' : a >= 2.6 ? 'C' : 'D'; }
  /* list: [day index, mood], in order. Ties as in the app: the first best day, the last tough day */
  function reckon(list) {
    var r = { n: list.length, sum: 0, best: null, tough: null, has: {} };
    list.forEach(function (q) { var v = SCORE[q[1]]; r.sum += v; r.has[q[1]] = (r.has[q[1]] || 0) + 1; if (!r.best || v > SCORE[r.best[1]]) r.best = q; if (!r.tough || v <= SCORE[r.tough[1]]) r.tough = q; });
    if (r.n) { r.avg = r.sum / r.n; r.g = grade(r.avg); }
    r.odd = r.n < 2 ? '' : r.g === 'B' && !r.has.calm ? 'oB' : r.g === 'A' && (r.has.sad || r.has.stressed) ? 'oA' : r.g === 'C' && r.has.neutral === r.n ? 'oC' : r.g === 'D' && r.has.happy ? 'oD' : '';
    return r;
  }
  function listOf(k) { var l = []; for (var i = k * 7; i < k * 7 + 7; i++) if (marks[i]) l.push([i, marks[i].m]); return l; }
  function streak() { var best = 0, run = 0, last = 0; for (var i = 0; i < 35; i++) if (marks[i]) { run++; last = run; best = Math.max(best, run); } else run = 0; return { now: last, best: best }; }
  function weekName(k) { return w('week', { a: dShort(days[k * 7]), b: dShort(days[k * 7 + 6]) }); }

  /* the sheet */
  var tray = document.querySelector('.cr-tray'), q1 = tray.querySelector('.cr-q'), q2 = tray.querySelector('.cr-sub'), box = tray.querySelector('.cr-box');
  var sheet = pad.querySelector('.cr-sheet'), rep = pad.querySelector('.cr-rep'), live = pad.querySelector('.cr-live');
  var head = el('div', 'cr-dows', null, sheet); head.setAttribute('aria-hidden', 'true');
  var grid = el('div', 'cr-grid', null, sheet), cv = el('canvas', 'cr-wax', null, grid), g2 = cv.getContext('2d'), cells = [], rows = [], scores = [];
  cv.setAttribute('aria-hidden', 'true'); grid.setAttribute('role', 'group');
  for (i = 0; i < 7; i++) el('span', '', '', head);
  for (i = 0; i < 35; i++) {
    if (i % 7 === 0) rows.push(el('div', 'cr-week', null, grid));
    var c = el('button', 'cr-day', null, rows[rows.length - 1]); c.type = 'button'; c.setAttribute('data-i', i); el('b', '', days[i].getDate(), c); el('span', '', '', c); cells.push(c);
    if (i > TODAY) { c.disabled = true; c.classList.add('is-later'); }
    if (i % 7 === 6) { var sc = el('button', 'cr-score', null, rows[rows.length - 1]); sc.type = 'button'; sc.setAttribute('data-w', (i - 6) / 7); scores.push(sc); }
  }
  var G = { x: 0, y: 0, w: 1, h: 1 }, dpr = 1;
  function fit() {
    var a = grid.getBoundingClientRect(), f = cells[0].getBoundingClientRect(), l = cells[34].getBoundingClientRect(); if (!a.width) return false;
    G = { x: f.left - a.left, y: f.top - a.top, w: (l.right - f.left) / 7, h: (l.bottom - f.top) / 5 }; dpr = Math.min(3, window.devicePixelRatio || 1);
    cv.width = Math.round(a.width * dpr); cv.height = Math.round(a.height * dpr); return true;
  }
  function wax(only, part) {
    g2.setTransform(dpr, 0, 0, dpr, 0, 0); g2.clearRect(0, 0, cv.width, cv.height);
    for (var k in marks) mark(g2, marks[k], G.x + (k % 7) * G.w, G.y + (k / 7 | 0) * G.h, G.w, G.h, +k === only ? part : null);
  }
  var run = 0;
  function scribble(i) {
    var t0 = 0, me = ++run; if (reduced) { wax(); return; }
    requestAnimationFrame(function f(t) { if (me !== run) return; t0 = t0 || t; var p = Math.min(1, (t - t0) / 420); wax(i, p); if (p < 1) requestAnimationFrame(f); });
  }

  /* the crayons */
  MOODS.concat('erase').forEach(function (m) {
    var b = el('button', 'cr-cray' + (m === 'erase' ? ' cr-rub' : ''), null, box); b.type = 'button'; b.setAttribute('role', 'radio'); b.setAttribute('data-m', m);
    el('span', '', '', b); if (SCORE[m]) { b.style.setProperty('--m', 'var(--cr-' + m + ')'); el('i', '', SCORE[m], b); }
  });
  var crays = [].slice.call(box.children);
  function pick(m, go) {
    tool = m;
    crays.forEach(function (b) { var on = b.getAttribute('data-m') === m; b.setAttribute('aria-checked', String(on)); b.tabIndex = on ? 0 : -1; if (on && go) b.focus(); });
    var c = m === 'erase' ? '#e79aa5' : ink(m);
    var s = m === 'erase' ? '<rect x="3" y="12" width="22" height="13" rx="3" transform="rotate(-40 14 18)" fill="' + c + '" stroke="#333" stroke-width="1"/>'
      : '<g transform="rotate(45 3 29)"><path d="M3 29l-4.5-9V-4h9v24z" fill="' + c + '" stroke="#222" stroke-opacity=".55"/><path d="M-1.5 2h9M-1.5 14h9" stroke="#222" stroke-opacity=".5" stroke-width="2"/></g>';
    grid.style.setProperty('--cr-cur', 'url("data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32">' + s + '</svg>') + '") ' + (m === 'erase' ? '10 20' : '3 29') + ',crosshair');
  }
  box.addEventListener('click', function (e) { var b = e.target.closest('.cr-cray'); if (b) pick(b.getAttribute('data-m')); });
  box.addEventListener('keydown', function (e) {
    var s = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (!s) return; e.preventDefault();
    var a = MOODS.concat('erase'); pick(a[(a.indexOf(tool) + s + 6) % 6], true);
  });

  /* one mood a day */
  function apply(i, m) {
    if (i > TODAY) return;
    week = i / 7 | 0;
    if (m === 'erase') { delete marks[i]; run++; wax(); } else { put(i, m, true); scribble(i); }
    refresh(true);
  }
  function cellAt(x, y) { var c = Math.floor((x - G.x) / G.w), r = Math.floor((y - G.y) / G.h), i = r * 7 + c; return c < 0 || c > 6 || r < 0 || r > 4 || i > TODAY ? -1 : i; }
  var pen = null;
  function here(e) { var r = grid.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }
  grid.addEventListener('pointerdown', function (e) {
    if (e.button || pen || !e.isPrimary) return; if (e.target.closest('.cr-score')) return;
    if (!fitted) return;
    var p = here(e), i = cellAt(p[0], p[1]); if (i < 0) return;
    pen = { id: e.pointerId, from: i, at: p, last: -1, all: 0, len: {}, seg: {}, done: {}, any: false }; run++; wax();
    try { grid.setPointerCapture(e.pointerId); } catch (_) {}
    if (tool === 'erase' && marks[i]) rub(i);
  });
  function rub(i) { delete marks[i]; pen.any = true; week = i / 7 | 0; wax(); refresh(true); }
  function draw(p) {
    var a = pen.at, d = Math.hypot(p[0] - a[0], p[1] - a[1]); if (d < 1.5) return; pen.at = p; pen.all += d;
    var i = cellAt((a[0] + p[0]) / 2, (a[1] + p[1]) / 2); if (i < 0) { pen.last = -1; return; }
    if (tool === 'erase') { if (marks[i]) rub(i); return; }
    var ox = G.x + (i % 7) * G.w, oy = G.y + (i / 7 | 0) * G.h, n = function (q) { return [(q[0] - ox) / G.w, (q[1] - oy) / G.h]; };
    pen.seg[i] = pen.seg[i] || []; if (pen.last !== i) pen.seg[i].push([n(a)]); pen.last = i; pen.seg[i][pen.seg[i].length - 1].push(n(p));
    if (pen.done[i] && marks[i].s.indexOf(pen.seg[i][pen.seg[i].length - 1]) < 0) marks[i].s.push(pen.seg[i][pen.seg[i].length - 1]);
    stroke(g2, tool, [a, p], Math.max(3.4, Math.min(9, Math.min(G.w, G.h) * .095)));
    pen.len[i] = (pen.len[i] || 0) + d;
    if (!pen.done[i] && pen.len[i] > G.w * .55) {
      pen.done[i] = pen.any = true;
      if (!marks[i] || marks[i].m !== tool) { marks[i] = { m: tool, s: [], own: true }; }
      marks[i].own = true; pen.seg[i].forEach(function (s) { marks[i].s.push(s); }); if (marks[i].s.length > 24) marks[i].s.splice(0, marks[i].s.length - 24);
      week = i / 7 | 0; wax(); refresh(true);
    }
  }
  grid.addEventListener('pointermove', function (e) {
    if (!pen || e.pointerId !== pen.id) return;
    var l = e.getCoalescedEvents ? e.getCoalescedEvents() : []; (l.length ? l : [e]).forEach(function (q) { draw(here(q)); });
  });
  function lift(e) {
    if (!pen || e.pointerId !== pen.id) return; var q = pen; pen = null;
    if (e.type === 'pointerup' && !q.any) apply(q.from, tool); else { wax(); paintToks(); }
  }
  grid.addEventListener('pointerup', lift); grid.addEventListener('pointercancel', lift);
  grid.addEventListener('click', function (e) {
    var s = e.target.closest('.cr-score'), c = e.target.closest('.cr-day');
    if (s) { week = +s.getAttribute('data-w'); refresh(true); }
    else if (c && e.detail === 0) apply(+c.getAttribute('data-i'), tool);
  });
  grid.addEventListener('keydown', function (e) {
    var c = e.target.closest('.cr-day'); if (!c) return; var i = +c.getAttribute('data-i'), s = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key];
    if (s) { e.preventDefault(); var n = i + s; if (n < 0 || n > TODAY) return; focus = n; cells.forEach(function (b, k) { b.tabIndex = k === focus ? 0 : -1; }); cells[n].focus(); return; }
    if (/^[1-5]$/.test(e.key)) { e.preventDefault(); pick(MOODS[5 - +e.key]); apply(i, tool); }
    if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); apply(i, 'erase'); }
  });

  /* the report beside the week */
  function line(dl, k, v, s) { var d = el('div', '', null, dl); el('dt', '', k, d); var dd = el('dd', '', v, d); if (s) el('span', '', s, dd); }
  function report() {
    var r = reckon(listOf(week)), k = streak(); rep.textContent = '';
    el('p', 'cr-k', w('report'), rep); el('p', 'cr-w', weekName(week), rep);
    if (r.n < 2) { el('p', 'cr-g', w('wait'), rep); el('p', 'cr-say', w('waitp', { n: r.n }), rep); return weekName(week) + '. ' + w('waitp', { n: r.n }); }
    var b = el('p', 'cr-big', null, rep); el('b', '', one(r.avg), b); b.appendChild(document.createTextNode(' / 5'));
    el('p', 'cr-g', r.g + COMMA() + w(r.g), rep); el('p', 'cr-say', w('s' + r.g), rep);
    var dl = el('dl', '', null, rep);
    line(dl, w('logged'), w('of7', { n: r.n })); line(dl, w('best'), dShort(days[r.best[0]]), w(r.best[1])); line(dl, w('tough'), dShort(days[r.tough[0]]), w(r.tough[1])); line(dl, w('row'), w('rowv', { a: k.now, b: k.best }));
    if (r.odd) { var o = el('p', 'cr-odd', w(r.odd) + ' ', rep), a = el('a', '', w('olink'), o); a.href = '#mk-how'; }
    return weekName(week) + '. ' + one(r.avg) + ' / 5' + COMMA() + r.g + COMMA() + w(r.g);
  }
  function ask() {
    var left = [], n = 0, i; for (i = TODAY; i > TODAY - 7; i--) if (!marks[i]) left.push(i); else n++;
    cells.forEach(function (c, k) { c.classList.toggle('is-ask', k === left[0]); });
    q2.textContent = '';
    if (!left.length) { q1.textContent = w('done'); var a = el('a', '', w('sdone'), q2); a.href = '#mk-how'; return; }
    var d = days[left[0]], nm = dDay(d);
    q1.textContent = left[0] === TODAY ? w('q0') : left[0] === TODAY - 1 ? w('q1', { d: nm }) : w('q', { d: nm });
    q2.textContent = !n ? w('s0', { d: dShort(d) }) : left.length === 1 ? w('s3', { d: dShort(d) }) : listOf(left[0] / 7 | 0).length === 1 ? w('s1') : w('s2');
  }
  function refresh(speak) {
    var t = T[lang()];
    [].forEach.call(head.children, function (s, k) { s.textContent = dDow(days[k]); });
    cells.forEach(function (c, k) {
      var m = marks[k] && marks[k].m, s = c.lastChild; s.textContent = m ? t[m] : k === TODAY ? t.today : ''; c.classList.toggle('is-today', k === TODAY); c.classList.toggle('has', !!m);
      c.setAttribute('aria-label', dLong(days[k]) + ', ' + (m ? t[m] : k > TODAY ? t.later : t.none)); c.tabIndex = k === focus ? 0 : -1;
    });
    rows.forEach(function (e, k) {
      var r = reckon(listOf(k)), s = scores[k]; e.classList.toggle('is-on', k === week); s.textContent = '';
      if (r.n > 1) { el('b', '', one(r.avg), s); el('span', '', r.g, s); } else el('span', 'cr-dot', r.n + '/2', s);
      s.setAttribute('aria-pressed', String(k === week)); s.setAttribute('aria-label', w('open', { w: weekName(k) }) + ', ' + (r.n > 1 ? one(r.avg) + ' / 5, ' + r.g : w('got', { n: r.n })));
    });
    crays.forEach(function (b) { b.firstChild.textContent = t[b.getAttribute('data-m')]; });
    box.setAttribute('aria-label', t.crayons); grid.setAttribute('aria-label', t.sheet);
    var said = report(); ask(); if (speak) live.textContent = said;
    follow();
  }

  /* ---- 2: the beam ---- */
  var stage = how.querySelector('.cr-beam'), out = { v: how.querySelector('.cr-v'), o: how.querySelector('.cr-o'), n: how.querySelector('.cr-n') }, mix = how.querySelector('[data-do="mix"]'), back = how.querySelector('[data-do="cal"]');
  var plank = el('div', 'cr-plank', null, stage), fulcrum = el('div', 'cr-fulcrum', null, stage), floor = el('div', 'cr-floor', null, stage), shelf = el('p', 'cr-shelf', '', stage);
  for (i = 1; i <= 5; i++) { var tk = el('span', '', null, plank); el('b', '', i, tk); el('i', '', '', tk); }
  [['D', 1, 2.6], ['C', 2.6, 3.4], ['B', 3.4, 4.2], ['A', 4.2, 5]].forEach(function (z) { var s = el('span', '', z[0], floor); s.setAttribute('data-g', z[0]); s.z = z; });
  el('b', '', '', fulcrum);
  var B = { m: [0, 0, 0, 0, 0, 0, 0], wk: 2, own: false }, S = {}, th = 0, thv = 0, pv = 0, pvv = 0, busy = false, grab = null, toks = [];
  for (i = 0; i < 7; i++) {
    var tb = el('button', 'cr-tok', null, stage); tb.type = 'button'; tb.setAttribute('role', 'slider'); tb.setAttribute('aria-valuemin', 0); tb.setAttribute('aria-valuemax', 5); tb.setAttribute('data-k', i);
    toks.push({ b: tb, c: el('canvas', '', null, tb), t: el('span', '', '', tb), x: 0, y: 0, vx: 0, vy: 0, shown: '' });
  }
  function X(v) { return S.p + (v - 1) / 4 * (S.W - 2 * S.p); }
  function V(x) { return Math.max(1, Math.min(5, 1 + (x - S.p) / (S.W - 2 * S.p) * 4)); }
  function moodOf(v) { return MOODS[5 - v]; }
  function plan() {
    var W = stage.clientWidth, small = W < 620; if (!W) return false;
    S = { W: W, s: small ? 40 : 56, p: small ? 30 : 74, top: small ? 190 : 232, ph: small ? 40 : 36, small: small }; S.floor = S.top + S.ph + 40; S.shelf = S.floor + 62;
    stage.style.height = S.shelf + S.s + 30 + 'px'; stage.style.setProperty('--s', S.s + 'px');
    plank.style.top = S.top + 'px'; plank.style.height = S.ph + 'px'; fulcrum.style.top = S.top + S.ph + 'px'; floor.style.top = S.floor + 'px'; shelf.style.top = S.shelf - 2 + 'px';
    [].forEach.call(plank.children, function (e, k) { e.style.left = X(k + 1) + 'px'; });
    [].forEach.call(floor.children, function (e) { var a = e.z[1] === 1 ? 0 : X(e.z[1]), b = e.z[2] === 5 ? W : X(e.z[2]); e.style.left = a + 'px'; e.style.width = b - a + 'px'; });
    toks.forEach(function (t) { t.shown = ''; }); return true;
  }
  function homes() {
    var by = {}, off = 0, n = {}; B.m.forEach(function (v, k) { if (!(grab && grab.k === k)) n[v] = (n[v] || 0) + 1; });
    B.m.forEach(function (v, k) {
      var t = toks[k]; if (grab && grab.k === k) return;
      if (!v) { t.hx = S.s / 2 + (S.small ? 4 : 0) + (S.small ? 0 : 96) + off++ * (S.s + 8); t.hy = S.shelf + S.s / 2 + (S.small ? 22 : 0); return; }
      by[v] = by[v] || 0; var step = Math.min(S.s + 3, (S.top - S.s - 4) / Math.max(1, n[v] - 1)); t.hx = X(v); t.hy = S.top - S.s / 2 - 1 - by[v]++ * step;
    });
  }
  function lean() { var s = 0, n = 0; toks.forEach(function (t, k) { var on = grab && grab.k === k ? grab.on : B.m[k] && t.y < S.top + S.ph; if (on) { s += V(t.x); n++; } }); return n ? s / n : 3; }
  function place() {
    var o = S.top + S.ph, c = Math.cos(th), s = Math.sin(th);
    plank.style.transformOrigin = pv + 'px 100%'; plank.style.transform = 'rotate(' + th + 'rad)'; fulcrum.style.transform = 'translateX(' + pv + 'px)';
    toks.forEach(function (t, k) {
      var x = t.x, y = t.y, a = 0, held = grab && grab.k === k;
      if (!held && t.y < S.top) { var dx = x - pv, dy = y - o; x = pv + dx * c - dy * s; y = o + dx * s + dy * c; a = th; }
      t.b.style.transform = 'translate(' + (x - S.s / 2) + 'px,' + (y - S.s / 2) + 'px) rotate(' + a + 'rad)' + (held ? ' scale(1.08)' : '');
    });
    if (S.n > 0) { var v = V(pv); fulcrum.firstChild.textContent = one(busy && !reduced ? v : S.avg || v); [].forEach.call(floor.children, function (e) { e.classList.toggle('is-on', e.getAttribute('data-g') === (S.n > 1 ? grade(busy ? v : S.avg) : '')); }); } else fulcrum.firstChild.textContent = '';
  }
  function step() {
    var still = !grab, tx = X(lean());
    toks.forEach(function (t, k) {
      if (grab && grab.k === k) return; var ax = (t.hx - t.x), ay = (t.hy - t.y);
      t.vx = (t.vx + ax * .09) * .7; t.vy = (t.vy + ay * .09) * .7; t.x += t.vx; t.y += t.vy;
      if (Math.abs(ax) + Math.abs(ay) + Math.abs(t.vx) + Math.abs(t.vy) > .4) still = false; else { t.x = t.hx; t.y = t.hy; }
    });
    pvv = (pvv + (tx - pv) * .035) * .78; pv += pvv;
    var want = Math.max(-.1, Math.min(.1, (tx - pv) / S.W * 1.5)); thv = (thv + (want - th) * .12) * .84; th += thv;
    if (Math.abs(tx - pv) + Math.abs(pvv) > .3 || Math.abs(th) + Math.abs(thv) > .0012) still = false; else if (still) { pv = tx; th = 0; thv = 0; }
    if (still) busy = false; place(); if (busy) requestAnimationFrame(step);
  }
  function go() {
    if (!S.W) return; homes(); paintToks();
    if (reduced || !S.ready) { toks.forEach(function (t, k) { if (!(grab && grab.k === k)) { t.x = t.hx; t.y = t.hy; } }); pv = X(lean()); th = 0; S.ready = true; place(); return; }
    if (!busy) { busy = true; requestAnimationFrame(step); }
  }
  function paintToks() {
    toks.forEach(function (t, k) {
      var v = B.m[k], id = v + '|' + B.wk + '|' + (v && marks[B.wk * 7 + k] ? marks[B.wk * 7 + k].s.reduce(function (n, s) { return n + s.length; }, 0) : 0); if (t.shown === id) return; t.shown = id;
      var g = t.c.getContext('2d'), q = marks[B.wk * 7 + k]; t.c.width = t.c.height = Math.round(S.s * dpr); g.setTransform(dpr, 0, 0, dpr, 0, 0); if (!v) return;
      mark(g, q && q.m === moodOf(v) ? q : { m: moodOf(v), s: [hand(moodOf(v), k * 17 + v)] }, 0, 0, S.s, S.s);
    });
  }
  /* how many weeks of n days add up to s */
  var WAYS = [[1]]; for (i = 1; i <= 7; i++) { WAYS[i] = []; for (var a = i; a <= i * 5; a++) { WAYS[i][a] = 0; for (var b5 = 1; b5 <= 5; b5++) WAYS[i][a] += WAYS[i - 1][a - b5] || 0; } }
  function read() {
    var t = T[lang()], l = [], base = B.wk * 7; B.m.forEach(function (v, k) { if (v) l.push([base + k, moodOf(v)]); });
    var r = reckon(l), n = r.n ? WAYS[r.n][r.sum] : 0; S.avg = r.avg; S.n = r.n;
    out.v.textContent = r.n < 2 ? w('few') : w('v', { v: one(r.avg), g: r.g, l: w(r.g) });
    out.o.textContent = r.n < 2 ? '' : (r.odd ? w(r.odd) + (/^(zh|tw|ja)$/.test(lang()) ? '' : ' ') : '') + (r.best[1] === r.tough[1] ? '' : w('bt', { b: dDay(days[r.best[0]]), t: dDay(days[r.tough[0]]) }));
    out.n.textContent = r.n < 2 ? '' : n === 1 ? w('n1', { k: r.n }) : w('n', { n: new Intl.NumberFormat(LC[lang()]).format(n), k: r.n });
    mix.textContent = t.mix; mix.disabled = r.n < 2 || n < 2; back.textContent = t.cal; shelf.textContent = r.n === 7 ? t.shelf0 : t.shelf; shelf.classList.toggle('is-free', r.n === 7);
    var same = B.wk === week && B.m.every(function (v, k) { var q = marks[base + k]; return v === (q ? SCORE[q.m] : 0); }); back.hidden = same || listOf(week).length < 2;
    [].forEach.call(plank.children, function (e, k) { e.lastChild.textContent = t[moodOf(k + 1)]; });
    toks.forEach(function (q, k) { var v = B.m[k], d = days[base + k]; q.t.textContent = dDow(d); q.b.setAttribute('aria-valuenow', v); q.b.setAttribute('aria-valuetext', v ? t[moodOf(v)] : t.none); q.b.setAttribute('aria-label', dDay(d)); });
  }
  function take(k) { B.wk = k; B.own = false; B.m = [0, 0, 0, 0, 0, 0, 0]; listOf(k).forEach(function (q) { B.m[q[0] % 7] = SCORE[q[1]]; }); }
  function follow() { if (!B.own && listOf(week).length > 1) take(week); read(); go(); }
  function set(k, v) { if (B.m[k] !== v) { B.m[k] = v; B.own = true; } read(); go(); }
  mix.addEventListener('click', function () {
    var n = S.n, s0 = B.m.reduce(function (x, y) { return x + y; }, 0), was = B.m.join(), m, tries = 0;
    do { var s = s0, left = n; m = B.m.map(function (v) { if (!v) return 0; var z = Math.random() * WAYS[left][s], c = 0; for (var q = 1; q <= 5; q++) { c += WAYS[left - 1][s - q] || 0; if (z < c) break; } s -= q; left--; return q; }); } while (m.join() === was && tries++ < 40);
    B.m = m; B.own = true; read(); go();
  });
  back.addEventListener('click', function () { take(week); read(); go(); mix.focus({ preventScroll: true }); });
  stage.addEventListener('pointerdown', function (e) {
    var t = e.target.closest('.cr-tok'); if (!t || e.button || grab) return; var k = +t.getAttribute('data-k'), r = stage.getBoundingClientRect(), q = toks[k];
    grab = { k: k, id: e.pointerId, dx: q.x - (e.clientX - r.left), dy: q.y - (e.clientY - r.top), x: e.clientX, y: e.clientY, far: false, on: !!B.m[k] }; try { t.setPointerCapture(e.pointerId); } catch (_) {}
    t.classList.add('is-held'); q.vx = q.vy = 0; go();
  });
  stage.addEventListener('pointermove', function (e) {
    if (!grab || e.pointerId !== grab.id) return; var r = stage.getBoundingClientRect(), q = toks[grab.k];
    if (!grab.far && Math.hypot(e.clientX - grab.x, e.clientY - grab.y) < 5) return; grab.far = true;
    q.x = Math.max(S.s / 2, Math.min(S.W - S.s / 2, e.clientX - r.left + grab.dx)); q.y = Math.max(S.s / 2, Math.min(S.shelf + S.s, e.clientY - r.top + grab.dy)); grab.on = q.y < S.top + S.ph * .5;
    if (reduced) { pv = X(lean()); place(); } else if (!busy) { busy = true; requestAnimationFrame(step); }
  });
  function drop(e) {
    if (!grab || e.pointerId !== grab.id) return; var k = grab.k, q = toks[k], v = B.m[k], far = grab.far, on = grab.on; grab = null; q.b.classList.remove('is-held');
    set(k, e.type === 'pointercancel' ? v : !far ? (v ? v % 5 + 1 : 3) : on ? Math.round(V(q.x)) : 0);
  }
  stage.addEventListener('pointerup', drop); stage.addEventListener('pointercancel', drop);
  stage.addEventListener('keydown', function (e) {
    var t = e.target.closest('.cr-tok'); if (!t) return; var k = +t.getAttribute('data-k'), v = { ArrowRight: B.m[k] + 1, ArrowUp: B.m[k] + 1, ArrowLeft: B.m[k] - 1, ArrowDown: B.m[k] - 1, Home: 0, End: 5, Delete: 0 }[e.key];
    if (v === undefined) return; e.preventDefault(); set(k, Math.max(0, Math.min(5, v)));
  });

  /* ---- run ---- */
  var fitted = fit(); plan(); pick('happy'); refresh(false); wax();
  new MutationObserver(function (l) {
    if (l.some(function (q) { return q.attributeName === 'data-theme'; })) { inks = {}; tiles = {}; toks.forEach(function (t) { t.shown = ''; }); pick(tool); wax(); }
    refresh(false);
  }).observe(root, { attributes: true, attributeFilter: ['lang', 'data-theme'] });
  function resize() { fitted = fit(); if (fitted && !pen) wax(); if (stage.clientWidth !== S.W) { S.ready = false; if (plan()) { S.ready = false; read(); go(); } } }
  if ('ResizeObserver' in window) { var ro = new ResizeObserver(resize); ro.observe(grid); ro.observe(stage.parentNode); } else window.addEventListener('resize', resize);
})();
