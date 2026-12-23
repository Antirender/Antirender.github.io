/* FluxMap (December 2026): two things to do on the page.
   1. The first screen: five sources in line, each with a cable into the map. Pull a plug and the next one takes
      over. The order and the limits are the app's own (src/data/providerChain.ts and gdeltApi.ts): NewsData.io
      12 s, The Guardian 12 s, GDELT 20 s for a one hour window, then the saved copy (30 minutes), then the demo
      set, one after another. While it refreshes the old map stays; after a reload nothing is drawn until one of
      them answers, so with the first three silent the map is empty for 44 s. Time runs ten times faster here.
   2. "Where the dots land": six headlines to pin. The app keeps one spot per country (PLACES in
      src/data/places.ts), and that is where its pin goes.
   The map is printed like a newspaper picture: one plate of dots for the land, one for the news. The outline is
   drawn by hand for this page, about two degrees true. Nothing is loaded, saved or sent. */
(function () {
  'use strict';
  var root = document.documentElement, desk = document.querySelector('.wd-desk'), how = document.querySelector('.wd-how');
  if (!desk || !how) return;
  var reduced = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var T = {
    en: { sv: 'Saved copy', dm: 'Demo set', lim: 'waits up to {n} s', svn: 'kept for 30 min', dmn: 'packed in the app', reload: 'Reload the app', back: 'Put every plug back', clock: 'waited, shown 10× faster', load: 'Loading news data…',
      cL: 'live', cS: 'up to 30 min old', cD: '20 places', plug: '{s}, place {k} of 5, {v}', vi: 'plugged in', vo: 'pulled out', von: 'on the map now', desk: 'Five sources in line. Enter pulls a plug or puts it back, the arrow keys move it along the line.',
      q0: 'Try to empty this map.', s0: 'Pull a plug. The next source in line takes over.',
      qTook: 'Still there.', sTook: '{s} took over after {n} seconds. Pull that one too.', qIdle: 'Nothing changed.', sIdle: 'Still waiting its turn: {s}. The map comes from: {c}.',
      qSaved: 'Down to the saved copy.', sSaved: 'It is the last good answer. Pull it, and it counts as expired.', qDemo: 'Only the demo set is left.', sDemo: 'It is packed in the app, so this plug stays in. Now reload the app.',
      qTug: 'This one stays in.', sTug: 'The demo set is packed in the app. It can only change places.', qOld: 'Still there.', sOld: 'Asking {s}. It gets {n} seconds, and the old map stays up.',
      qBlank: 'The map is empty.', sBlank: 'Asking {s}. It gets {n} seconds to answer.', qEmpty: 'Empty for {n} seconds.', sEmpty: 'After a reload the app asks down the line before drawing. Swap two plugs and reload again.',
      qQuick: '{s} answered at once.', sQuick: 'Pull its plug, then reload again.', qFirst: 'No wait, at a price.', sFirst: 'First in line: {s}. The sources behind it are never asked.', qBack: '{s} is back.', sBack: 'Its plug is in again, so the map is live.',
      qSwap: 'A new order.', sSwap: 'Reload the app and watch the wait.',
      h: 'Headline {k} of 6', pinhere: 'Tap the map where it happened.', you: 'You', app: 'FluxMap', off: '{n} km off', near: 'right there', moon: 'the Moon', res: 'FluxMap puts it in {c}, {n} km away.', resY: 'Your pin is {n} km off.', resYm: 'Your pin is on the Moon.', resYe: 'Your pin is still on Earth.', next: 'Next headline', again: 'Start again', cross: 'Crosshair. Arrow keys move it, Enter pins.',
      end: 'You were closer {n} times out of 6.', ends: 'With one spot per country, the bigger the country, the further off the dot.',
      H: ['Wildflowers open across Western Australia', 'Ice closes over Lake Baikal', 'Northern lights fill the sky above Tromsø', 'Harbin starts carving its city of ice', 'Rare rain turns the Atacama Desert pink', 'India’s lander touches down on the Moon'],
      P: ['Western Australia', 'Lake Baikal', 'Tromsø', 'Harbin', 'Atacama', 'the Moon'], C: ['Sydney', 'Moscow', 'Oslo', 'Beijing', 'Santiago', 'New Delhi'] },
    zh: { sv: '存档', dm: '演示数据', lim: '最多 {n} 秒', svn: '30 分钟内', dmn: '应用自带', reload: '重新载入', back: '插头全部插回', clock: '已等待，10 倍速播放', load: '正在载入新闻…',
      cL: '实时', cS: '最多 30 分钟前', cD: '20 个地点', plug: '{s}，第 {k} 位，共 5 位，{v}', vi: '已插上', vo: '已拔掉', von: '正在供图', desk: '五个来源排成一队。回车键拔掉或插回，左右方向键换位置。',
      q0: '试着让这张地图变空。', s0: '拔掉一个插头，下一个来源就会顶上。',
      qTook: '地图还在。', sTook: '{n} 秒后，{s} 顶上了。再拔一个试试。', qIdle: '没有变化。', sIdle: '还没轮到 {s}，现在供图的是 {c}。',
      qSaved: '只剩存档了。', sSaved: '这是上一次成功的回答。拔掉它，就当它过期了。', qDemo: '只剩演示数据了。', sDemo: '它就装在应用里，这个插头拔不掉。现在重新载入试试。',
      qTug: '这个是固定的。', sTug: '演示数据就装在应用里，只能换位置。', qOld: '地图还在。', sOld: '正在问 {s}，最多等 {n} 秒。这期间旧地图一直在。',
      qBlank: '地图空了。', sBlank: '正在问 {s}，最多等 {n} 秒。', qEmpty: '空了 {n} 秒。', sEmpty: '重新载入后，应用要先按顺序问一遍，才开始画图。换两个插头的位置，再载入一次。',
      qQuick: '{s} 马上回答了。', sQuick: '拔掉它的插头，再重新载入一次。', qFirst: '不用等了，但有代价。', sFirst: '现在 {s} 排在最前，后面的来源就不会被问到。', qBack: '{s} 回来了。', sBack: '插头插好了，地图又是实时的。',
      qSwap: '顺序变了。', sSwap: '重新载入，看看要等多久。',
      h: '第 {k} 条，共 6 条', pinhere: '这件事发生在哪里？点一下地图。', you: '你', app: 'FluxMap', off: '差 {n} 公里', near: '正中', moon: '月球', res: 'FluxMap 把它放在{c}，差了 {n} 公里。', resY: '你差了 {n} 公里。', resYm: '你钉在了月球上。', resYe: '你还钉在地球上。', next: '下一条', again: '重新开始', cross: '十字准星。方向键移动，回车键钉下。',
      end: '六条里，你有 {n} 条更准。', ends: '一个国家只有一个点，国家越大，点就偏得越远。',
      H: ['西澳大利亚野花盛开', '贝加尔湖封冻', '特罗姆瑟上空布满极光', '哈尔滨开始雕刻冰城', '罕见降雨让阿塔卡马沙漠变成粉色', '印度着陆器登上月球'],
      P: ['西澳大利亚', '贝加尔湖', '特罗姆瑟', '哈尔滨', '阿塔卡马', '月球'], C: ['悉尼', '莫斯科', '奥斯陆', '北京', '圣地亚哥', '新德里'] },
    tw: { sv: '存檔', dm: '示範資料', lim: '最多 {n} 秒', svn: '30 分鐘內', dmn: '應用自帶', reload: '重新載入', back: '插頭全部插回', clock: '已等待，10 倍速播放', load: '正在載入新聞…',
      cL: '即時', cS: '最多 30 分鐘前', cD: '20 個地點', plug: '{s}，第 {k} 位，共 5 位，{v}', vi: '已插上', vo: '已拔掉', von: '正在供圖', desk: '五個來源排成一隊。Enter 鍵拔掉或插回，左右方向鍵換位置。',
      q0: '試著讓這張地圖變空。', s0: '拔掉一個插頭，下一個來源就會頂上。',
      qTook: '地圖還在。', sTook: '{n} 秒後，{s} 頂上了。再拔一個試試。', qIdle: '沒有變化。', sIdle: '還沒輪到 {s}，現在供圖的是 {c}。',
      qSaved: '只剩存檔了。', sSaved: '這是上一次成功的回答。拔掉它，就當它過期了。', qDemo: '只剩示範資料了。', sDemo: '它就裝在應用裡，這個插頭拔不掉。現在重新載入試試。',
      qTug: '這個是固定的。', sTug: '示範資料就裝在應用裡，只能換位置。', qOld: '地圖還在。', sOld: '正在問 {s}，最多等 {n} 秒。這期間舊地圖一直在。',
      qBlank: '地圖空了。', sBlank: '正在問 {s}，最多等 {n} 秒。', qEmpty: '空了 {n} 秒。', sEmpty: '重新載入後，應用要先按順序問一遍，才開始畫圖。換兩個插頭的位置，再載入一次。',
      qQuick: '{s} 馬上回答了。', sQuick: '拔掉它的插頭，再重新載入一次。', qFirst: '不用等了，但有代價。', sFirst: '現在 {s} 排在最前，後面的來源就不會被問到。', qBack: '{s} 回來了。', sBack: '插頭插好了，地圖又是即時的。',
      qSwap: '順序變了。', sSwap: '重新載入，看看要等多久。',
      h: '第 {k} 條，共 6 條', pinhere: '這件事發生在哪裡？點一下地圖。', you: '你', app: 'FluxMap', off: '差 {n} 公里', near: '正中', moon: '月球', res: 'FluxMap 把它放在{c}，差了 {n} 公里。', resY: '你差了 {n} 公里。', resYm: '你釘在了月球上。', resYe: '你還釘在地球上。', next: '下一條', again: '重新開始', cross: '十字準星。方向鍵移動，Enter 鍵釘下。',
      end: '六條裡，你有 {n} 條更準。', ends: '一個國家只有一個點，國家越大，點就偏得越遠。',
      H: ['西澳野花盛開', '貝加爾湖封凍', '特羅姆瑟上空布滿極光', '哈爾濱開始雕刻冰城', '罕見降雨讓阿塔卡馬沙漠變成粉色', '印度登陸器登上月球'],
      P: ['西澳', '貝加爾湖', '特羅姆瑟', '哈爾濱', '阿塔卡馬', '月球'], C: ['雪梨', '莫斯科', '奧斯陸', '北京', '聖地牙哥', '新德里'] },
    ja: { sv: '保存した結果', dm: 'デモデータ', lim: '最大 {n} 秒', svn: '30 分間', dmn: 'アプリに内蔵', reload: '再読み込み', back: 'プラグをすべて戻す', clock: '待ち時間、10 倍速', load: 'ニュースを読み込み中…',
      cL: 'ライブ', cS: '最大 30 分前', cD: '20 か所', plug: '{s}、5 番中 {k} 番目、{v}', vi: '接続中', vo: '抜いてある', von: '地図に表示中', desk: '5 つのソースが順番に並んでいます。Enter で抜き差し、左右の矢印キーで順番を変えます。',
      q0: 'この地図を空にしてみてください。', s0: 'プラグを抜くと、次のソースが引き継ぎます。',
      qTook: 'まだ出ています。', sTook: '{n} 秒後に {s} が引き継ぎました。それも抜いてみてください。', qIdle: '変わりません。', sIdle: '{s} はまだ順番待ちでした。いまは {c} の地図です。',
      qSaved: '保存した結果だけになりました。', sSaved: '前回うまく取れた結果です。抜くと、期限切れとして扱います。', qDemo: '残りはデモデータだけです。', sDemo: 'アプリに内蔵なので、このプラグは抜けません。再読み込みしてみてください。',
      qTug: 'これは抜けません。', sTug: 'デモデータはアプリに内蔵です。順番だけ変えられます。', qOld: 'まだ出ています。', sOld: '{s} に問い合わせ中。最大 {n} 秒待つ間、前の地図が残ります。',
      qBlank: '地図が空になりました。', sBlank: '{s} に問い合わせ中。最大 {n} 秒待ちます。', qEmpty: '{n} 秒間、空でした。', sEmpty: '再読み込みの後は、順番に問い合わせてから描き始めます。プラグを 2 つ入れ替えて、もう一度どうぞ。',
      qQuick: '{s} がすぐ答えました。', sQuick: 'プラグを抜いて、もう一度再読み込みしてください。', qFirst: '待ち時間なし。ただし代わりに。', sFirst: '{s} が先頭なので、後ろのソースには問い合わせません。', qBack: '{s} が戻りました。', sBack: 'プラグが戻り、地図はまたライブです。',
      qSwap: '順番が変わりました。', sSwap: '再読み込みして、待ち時間を見てください。',
      h: '見出し {k} / 6', pinhere: 'どこの出来事？ 地図をタップしてください。', you: 'あなた', app: 'FluxMap', off: '{n} km のずれ', near: 'ぴったり', moon: '月', res: 'FluxMap は{c}に置きます。{n} km 離れています。', resY: 'あなたのピンは {n} km のずれ。', resYm: 'あなたのピンは月の上です。', resYe: 'あなたのピンはまだ地球の上です。', next: '次の見出し', again: '最初から', cross: '十字カーソル。矢印キーで動かし、Enter でピンを刺します。',
      end: '6 本のうち {n} 本で、あなたのほうが近い。', ends: '国ごとに点は 1 つだけ。国が大きいほど、点は遠くなります。',
      H: ['西オーストラリアで野の花が満開', 'バイカル湖が凍る', 'トロムソの空いっぱいにオーロラ', 'ハルビンで氷の街づくりが始まる', 'めずらしい雨でアタカマ砂漠がピンクに', 'インドの着陸機が月に降りる'],
      P: ['西オーストラリア', 'バイカル湖', 'トロムソ', 'ハルビン', 'アタカマ', '月'], C: ['シドニー', 'モスクワ', 'オスロ', '北京', 'サンティアゴ', 'ニューデリー'] },
    fr: { sv: 'Copie gardée', dm: 'Jeu de démo', lim: '{n} s max', svn: '30 min', dmn: 'dans l’appli', reload: 'Recharger l’appli', back: 'Tout rebrancher', clock: 'd’attente, vitesse × 10', load: 'Chargement des articles…',
      cL: 'en direct', cS: '30 min au plus', cD: '20 lieux', plug: '{s}, place {k} sur 5, {v}', vi: 'branchée', vo: 'débranchée', von: 'sur la carte', desk: 'Cinq sources en file. Entrée débranche ou rebranche, les flèches changent la place.',
      q0: 'Essayez de vider cette carte.', s0: 'Tirez une fiche. La source suivante prend le relais.',
      qTook: 'Toujours là.', sTook: '{s} a pris le relais après {n} secondes. Tirez aussi celle-là.', qIdle: 'Rien n’a changé.', sIdle: 'Pas encore son tour : {s}. Carte actuelle : {c}.',
      qSaved: 'Il reste la copie gardée.', sSaved: 'C’est la dernière bonne réponse. La tirer, c’est la laisser expirer.', qDemo: 'Il ne reste que la démo.', sDemo: 'Elle est dans l’appli, cette fiche ne sort pas. Rechargez maintenant.',
      qTug: 'Celle-ci ne sort pas.', sTug: 'Le jeu de démo est dans l’appli. Il peut seulement changer de place.', qOld: 'Toujours là.', sOld: 'Question à {s}, {n} secondes au plus. L’ancienne carte reste affichée.',
      qBlank: 'La carte est vide.', sBlank: 'Question à {s}, {n} secondes au plus.', qEmpty: 'Vide pendant {n} secondes.', sEmpty: 'Après un rechargement, l’appli interroge la file avant de dessiner. Échangez deux fiches et rechargez.',
      qQuick: '{s} a répondu aussitôt.', sQuick: 'Tirez sa fiche, puis rechargez.', qFirst: 'Plus d’attente, mais à un prix.', sFirst: 'En tête de file : {s}. Les sources derrière ne sont jamais interrogées.', qBack: '{s} est de retour.', sBack: 'La fiche est remise, la carte est de nouveau en direct.',
      qSwap: 'Nouvel ordre.', sSwap: 'Rechargez l’appli et regardez l’attente.',
      h: 'Titre {k} sur 6', pinhere: 'Où est-ce arrivé ? Touchez la carte.', you: 'Vous', app: 'FluxMap', off: 'à {n} km', near: 'en plein dedans', moon: 'la Lune', res: 'FluxMap le place à {c}, à {n} km de là.', resY: 'Votre épingle est à {n} km.', resYm: 'Votre épingle est sur la Lune.', resYe: 'Votre épingle est restée sur Terre.', next: 'Titre suivant', again: 'Recommencer', cross: 'Viseur. Les flèches le déplacent, Entrée pose l’épingle.',
      end: 'Vous étiez plus près {n} fois sur 6.', ends: 'Avec un seul point par pays, plus le pays est grand, plus le point tombe loin.',
      H: ['Les fleurs sauvages couvrent l’Australie-Occidentale', 'La glace se referme sur le lac Baïkal', 'Des aurores boréales remplissent le ciel de Tromsø', 'Harbin commence à sculpter sa ville de glace', 'Une pluie rare rend rose le désert d’Atacama', 'L’atterrisseur indien se pose sur la Lune'],
      P: ['Australie-Occ.', 'Lac Baïkal', 'Tromsø', 'Harbin', 'Atacama', 'la Lune'], C: ['Sydney', 'Moscou', 'Oslo', 'Pékin', 'Santiago', 'New Delhi'] },
    de: { sv: 'Speicher', dm: 'Demo', lim: 'bis {n} s', svn: '30 Min.', dmn: 'in der App', reload: 'App neu laden', back: 'Alle Stecker zurück', clock: 'gewartet, 10× schneller', load: 'Nachrichten werden geladen…',
      cL: 'live', cS: 'bis 30 Min. alt', cD: '20 Orte', plug: '{s}, Platz {k} von 5, {v}', vi: 'eingesteckt', vo: 'gezogen', von: 'gerade auf der Karte', desk: 'Fünf Quellen in einer Reihe. Enter zieht einen Stecker oder steckt ihn ein, die Pfeiltasten ändern den Platz.',
      q0: 'Versuchen Sie, diese Karte zu leeren.', s0: 'Einen Stecker ziehen. Die nächste Quelle übernimmt.',
      qTook: 'Noch da.', sTook: '{s} hat nach {n} Sekunden übernommen. Den Stecker auch ziehen.', qIdle: 'Nichts passiert.', sIdle: 'Noch nicht dran: {s}. Karte gerade von: {c}.',
      qSaved: 'Nur noch Gespeichertes.', sSaved: 'Das ist die letzte gute Antwort. Gezogen gilt sie als abgelaufen.', qDemo: 'Nur noch die Demodaten.', sDemo: 'Sie stecken in der App, dieser Stecker bleibt drin. Jetzt die App neu laden.',
      qTug: 'Der bleibt drin.', sTug: 'Die Demodaten stecken in der App. Sie können nur den Platz wechseln.', qOld: 'Noch da.', sOld: 'Frage an {s}, höchstens {n} Sekunden. Die alte Karte bleibt stehen.',
      qBlank: 'Die Karte ist leer.', sBlank: 'Frage an {s}, höchstens {n} Sekunden.', qEmpty: '{n} Sekunden lang leer.', sEmpty: 'Nach dem Neuladen fragt die App erst die Reihe ab und zeichnet dann. Zwei Stecker tauschen und neu laden.',
      qQuick: '{s} hat sofort geantwortet.', sQuick: 'Den Stecker ziehen und noch einmal neu laden.', qFirst: 'Kein Warten, aber zu einem Preis.', sFirst: 'Vorn steht jetzt: {s}. Die Quellen dahinter werden nie gefragt.', qBack: '{s} ist zurück.', sBack: 'Der Stecker sitzt wieder, die Karte ist live.',
      qSwap: 'Neue Reihenfolge.', sSwap: 'App neu laden und auf die Wartezeit achten.',
      h: 'Schlagzeile {k} von 6', pinhere: 'Wo ist das passiert? Auf die Karte tippen.', you: 'Sie', app: 'FluxMap', off: '{n} km daneben', near: 'genau dort', moon: 'der Mond', res: 'FluxMap setzt es nach {c}, {n} km entfernt.', resY: 'Ihre Nadel liegt {n} km daneben.', resYm: 'Ihre Nadel steckt auf dem Mond.', resYe: 'Ihre Nadel steckt noch auf der Erde.', next: 'Nächste Schlagzeile', again: 'Von vorn', cross: 'Fadenkreuz. Pfeiltasten bewegen es, Enter setzt die Nadel.',
      end: 'Sie lagen {n} von 6 Mal näher dran.', ends: 'Bei einem Punkt pro Land gilt: Je größer das Land, desto weiter weg der Punkt.',
      H: ['Wildblumen blühen in Westaustralien', 'Eis schließt sich über dem Baikalsee', 'Polarlichter füllen den Himmel über Tromsø', 'Harbin beginnt seine Stadt aus Eis', 'Seltener Regen färbt die Atacama rosa', 'Indiens Landegerät setzt auf dem Mond auf'],
      P: ['Westaustralien', 'Baikalsee', 'Tromsø', 'Harbin', 'Atacama', 'der Mond'], C: ['Sydney', 'Moskau', 'Oslo', 'Peking', 'Santiago', 'Neu-Delhi'] }
  };
  function lang() { var l = root.getAttribute('lang') || 'en'; l = l === 'zh-Hans' ? 'zh' : l === 'zh-Hant' ? 'tw' : l.slice(0, 2); return T[l] ? l : 'en'; }
  function w(k, o) { return T[lang()][k].replace(/\{(\w)\}/g, function (_, x) { return o[x]; }); }
  var LC = { en: 'en-US', zh: 'zh-CN', tw: 'zh-TW', ja: 'ja', fr: 'fr', de: 'de' };
  function num(n) { return new Intl.NumberFormat(LC[lang()]).format(n); }
  function secs(n) { var l = lang(); return new Intl.NumberFormat(LC[l], { style: 'unit', unit: 'second', unitDisplay: /^(zh|tw|ja)$/.test(l) ? 'short' : 'narrow' }).format(n); }
  function el(tag, cls, to, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; if (to) to.appendChild(e); return e; }
  function css(n) { return getComputedStyle(desk).getPropertyValue(n).trim(); }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }

  /* ---- the outline, lon lat pairs ---- */
  var LAND = [
    '-168,65.6 -166,68.3 -163,69.5 -156.6,71.3 -150,70.5 -141,69.7 -135,69.2 -128,70 -124,69.5 -115,68 -108,68 -101,67.8 -96,68.3 -94,71.5 -92,69.5 -88,68.5 -85,69.5 -82,69 -82,67 -86.5,66.3 -87,64.5 -91,63.5 -94,61 -94.7,58.8 -92.5,57 -88,56.5 -82.5,55.2 -82,53 -80,51.3 -78.8,52 -79.5,54.5 -77,56 -78.4,58.5 -77.5,60.5 -78,62.4 -73.5,62.4 -70,61 -69.5,59 -67.5,58.3 -64.5,60.3 -62,57.5 -60,55 -57,53.5 -55.7,52 -60,50.2 -66,50.2 -65,48.8 -64.5,47 -61,45.6 -63.5,44.5 -66,43.6 -67,44.8 -70,43.7 -70.5,41.8 -74,40.5 -75.5,38 -76,36.9 -75.6,35.3 -78,33.9 -81,31.5 -80.2,27 -80.3,25.4 -81.6,25.6 -82.7,27.6 -83,29.2 -85,29.7 -89.5,30.2 -89.5,29.1 -94,29.6 -97.3,27.5 -97.7,23.5 -97,20.5 -95,18.5 -91.5,18.5 -90.4,21 -87,21.4 -88,18.5 -88.5,16 -83.2,15 -83.6,11 -82,9 -79.5,9.6 -77.4,8.6 -78.4,8 -80.5,7.3 -83,8.3 -85.8,10 -87.6,12.9 -92,14.4 -94.7,16.2 -99,16.7 -105.5,20 -105.4,21.5 -109.4,25.7 -112.5,29.5 -114.7,31.7 -112.5,27.5 -109.5,23.1 -112,25 -115,28 -117.1,32.5 -120.6,34.5 -122.5,37.5 -124.3,40.4 -124.2,43.5 -124.6,48.3 -122.8,49 -127.5,51 -130.3,54.5 -133.5,57.5 -139,59.8 -144,60 -148,60.2 -151.5,59.3 -154,58.7 -158.5,56 -163,54.8 -160,56 -157.5,58.6 -162,58.8 -164.5,60.5 -165.5,62 -161,64.3 -166.3,64.6',
    '-73,78.2 -67,80.5 -60,82 -40,83.3 -25,83 -18,80 -20,76 -22,72 -25,70.5 -32,68 -38,65.7 -42,62 -44,60 -48,61 -52,64.5 -54,68 -55,71 -58,75 -68,76',
    '-62,66.7 -68,62.6 -78,64.5 -73,66.5 -73,68 -79,70 -89,70.5 -90,73.5 -80,73.7 -72,71.5 -67,69',
    '-117,69.5 -105,69 -102,70 -105,72.8 -113,73 -118,71.5',
    '-125,72 -120,71.5 -116,73.5 -123,74.3',
    '-90,76.5 -78,76.5 -68,80.5 -65,82.5 -90,81.5',
    '-98,75 -80,74.6 -80,75.7 -98,76.6',
    '-59.3,47.7 -55.5,46.9 -53,46.7 -53.5,48.5 -55.5,51.5 -57.5,50.5',
    '-84.8,21.9 -82.5,23.1 -77,21.8 -74.2,20.2 -77.5,19.9 -78,20.8 -82,22.3',
    '-74.4,18.5 -72.8,19.9 -69.9,19.7 -68.4,18.6 -71,17.8',
    '-78.3,18.5 -76.3,18.2 -76.8,17.8 -78,17.9',
    '-67.2,18.5 -65.6,18.4 -65.8,18 -67.2,18',
    '-77.4,8.6 -75.5,10.7 -72,12.2 -71.5,10.8 -68,11 -64,10.4 -62,10.7 -60,8.5 -57,6 -52,5 -50,1.5 -48.3,-0.6 -44.3,-2.4 -40,-2.9 -37,-4.8 -35,-6 -34.8,-8.5 -38.4,-13 -39,-17.5 -41,-21.5 -44,-23 -48.5,-26 -48.7,-28.3 -52,-32.5 -54.5,-34.9 -57.8,-34.4 -58.4,-34.7 -57,-36.5 -58,-38.3 -62,-39 -65,-41 -63.7,-42.5 -65.5,-45 -67.5,-46.3 -65.8,-47.8 -69,-51 -68.4,-52.4 -65.3,-54.8 -69,-55.3 -73,-53.2 -75.5,-49 -75.5,-46.7 -73,-42 -73.6,-39 -71.6,-33 -71.5,-29 -70.3,-24 -70.3,-18.3 -76,-14 -77.2,-12 -79,-8 -81.2,-6 -81,-4 -80,-2.6 -80.8,-1 -79,1.5 -77.3,3.8 -77.5,7',
    '-61,-51.3 -57.8,-51.4 -59,-52.4',
    '-6,35.9 -2,35.1 3,36.9 10,37.3 11,35 10.3,34 15.2,32.4 20,30.7 20,32.5 23,32.6 29,31 32.3,31.4 32.6,29.9 35.5,24 37.2,21 37.3,19 39.5,15.5 43.4,12 43,11.3 44.5,10.4 51.2,11.9 50.5,9 48,4.5 45.4,1.8 41.5,-1.8 39.5,-4.5 39.4,-7 40.5,-10.5 40.7,-15 37,-17.8 34.8,-20 35.5,-23.8 32.9,-26 32.5,-28.5 28.5,-32.8 25.5,-34 20,-34.8 18.3,-34.2 18.2,-31.7 15.2,-27 14.5,-22.8 11.8,-18 13.6,-12.5 13,-9 12,-5.8 8.8,-1 9.5,3.5 8.5,4.6 6,4.3 4,6.3 1,5.8 -2,4.8 -7.5,4.4 -11,6.2 -13.4,8.5 -13.8,9.6 -16.7,12.4 -17.5,14.7 -16.3,19 -17,21 -14.5,26 -13.3,27.7 -9.8,30 -9.2,32.5 -6.8,34.1',
    '49.3,-12 50.4,-15.5 47.2,-25 45.2,-25.5 43.3,-22 44.4,-19.8 44.2,-16.5 47,-15',
    '-9,37 -9.5,38.8 -8.8,43.2 -1.8,43.4 -1.2,46 -4.6,48.4 -1.5,48.7 -1.8,49.7 1.5,50.2 2.5,51.1 4.5,52.3 7,53.5 8.6,53.9 8.1,55.6 8.2,57 10.6,57.7 10.3,56 9.8,54.8 11,54.2 14.2,53.9 18.5,54.7 21,55.2 21,57 24,57.1 23.5,59 28,59.6 30,59.9 25,60.2 22.5,60 21.4,61.5 22,63 25.4,65 22,65.8 21,64.2 17.3,62 17.2,60.7 18.9,59.7 18.3,59 16.7,57.5 14.3,55.4 12.6,55.6 11.2,59 10.5,59.4 8,58 5.3,59 5,61.8 10,64 14,67.5 19,69.8 25.7,71.1 31,70.3 37,69 41,67 40,66.2 33.5,66.7 35,64.3 38,64 40,64.7 44,66 44,68.5 54,68.5 60.5,69.6 68,68.5 67,71 70,73 73,71 73,67.5 76,68.5 78,72 87,75 98,76 104,77.6 113,75.8 110,73.5 120,73 128,72.5 131,71 140,72.5 152,71 160,69.7 170,69.8 180,69 180,65 177.5,64.6 179,62.4 170.5,60 163.5,60 162,56.5 156.7,51 155.5,55 157,58 163,61.5 160,61.8 155,59.3 143,59.3 135.5,54.8 140,53.5 140.5,50 138,46.5 135,44 131.5,42.9 127.5,39.8 129.4,37 129,35.1 126.4,34.5 126.5,37.3 125,39.6 121.3,39 122,40.7 118,39 119,37.3 122.5,37.2 119.3,35 121.9,31.4 121.9,29.5 119.5,25.7 116.5,22.9 114.2,22.2 110.5,21.2 108,21.6 105.8,19 107.5,16.5 109.2,13 107,10.4 105,8.7 105,10.3 102.5,12 100.8,13.4 100,13.2 99.4,10 100.5,7.2 103.4,4 104.2,1.3 103.4,1.2 101.3,2.9 100.3,5.8 98.5,8.3 98.7,12 97.7,16.4 95.3,15.8 94.3,18 92,21.5 90.5,22.8 88.5,21.8 86.8,21.2 85,19.5 82.2,16.6 80.2,15.5 80.3,12.5 79.5,10.3 77.5,8.1 76,11 73.5,16 72.7,20.5 71,20.8 69,22.3 67,24.7 61.5,25.2 57,26.8 54,26.6 51.3,28 50,30.2 48,30 48.3,28.4 50,26.7 50.8,24.8 51.1,26 51.7,25.3 51.6,24.3 54.3,24.3 56.3,26.2 56.7,24.3 58.8,23.5 59.8,22.5 57.7,19.5 55,17 52,15.6 45,12.8 43.3,12.7 42.7,16.5 39,21.5 37,24.8 35,28 34.9,29.5 34,27.9 32.6,29.9 32.3,31.4 34.3,31.3 35.4,33.8 35.9,35 36,36.8 33,36.1 30.5,36.4 27.5,36.8 26.2,39.3 29,40.9 33,42 36,41.6 41.5,41.5 39,44 37.5,45.3 39,47.1 35,46.3 35.2,45 33.5,44.4 32.6,45.6 30.8,46.5 28.6,43.8 28,42 29,41.2 26,40.8 23.5,40.3 24,37.8 22.8,36.5 21.3,37.5 19.5,41 19,42 15.5,44 13.6,45.6 12.4,44.7 14,42.5 18.4,40.1 16.6,40 17,39 15.8,38 14.5,40.5 12.2,41.8 10.3,43.6 8.5,44.4 6,43.1 3.2,43.3 3,41.8 0,39.5 -0.5,37.6 -2,36.8 -5.5,36',
    '-5.5,50 1.4,51.2 1.7,52.7 -0.2,54 -2,56 -2,57.6 -4,57.6 -3.1,58.6 -5,58.6 -6,56.5 -4.8,54.7 -3,54 -4.5,53.2 -4.2,52.3 -5.2,51.8 -3,51.4',
    '-10,52 -6.3,52.2 -5.9,54.6 -8,55.3 -10,54',
    '-24,65.5 -22.5,66.4 -16,66.4 -13.7,65 -18.8,63.4 -22.7,63.9',
    '12.5,38 15.5,38.2 15,36.7',
    '8.2,41 9.7,41 9.5,39.2 8.5,39',
    '8.6,42.4 9.4,43 9.4,41.5',
    '23.6,35.6 26.2,35.4 26.2,35 23.6,35.2',
    '32.3,35 34.5,35.6 34,34.9 33,34.6',
    '52,71 57,70.7 56,73.5 68,76.8 60,76 54,73',
    '142,54 143.5,53 143,49 143.5,46.5 142,46 142,50',
    '130.8,34 133,35.5 136.7,37.3 139.5,38.5 140,41 141.5,41.3 142,39.5 141,38 140.8,35.7 139.8,35 138.8,34.7 135.8,33.5 132,33.9',
    '140,41.5 141.5,45.4 145.3,43.3 143.2,42',
    '129.8,33 131.8,33.6 131.4,31.4 130.3,31.2',
    '132.2,33.4 134.5,34.2 134.2,33.3 133,32.8',
    '120.1,23 121.4,25.3 122,25 120.8,22',
    '108.7,19.2 110.5,20.1 111,19.6 109.5,18.2',
    '79.8,8 80.2,9.7 81.8,7.5 80.5,6',
    '120.3,16 120.8,18.5 122.2,18.4 121.5,15.8 124,13 123.8,12.6 120.7,13.8',
    '122,11.8 125,12.4 125.2,10.2 123,9.2',
    '122,7 123.5,8.6 125.5,9.8 126.5,7.5 125.5,5.7 124,6.5',
    '109,1.5 111.3,2.5 113.5,3.8 115,5.2 116.8,7 119,5.2 117.7,3 118.8,1 117.5,0.5 116.3,-3 114.5,-4 110.3,-2.9 109.1,0',
    '95.3,5.6 98,4.4 100.5,2 103.5,-0.8 106,-3 105.8,-5.8 102.3,-4 100.3,-1 98.5,1.8',
    '105.2,-6.8 106.8,-5.9 110.8,-6.4 114.4,-7.7 114.4,-8.6 110,-8.1 106.5,-7.4',
    '115,-8.2 119,-8.2 123,-8.3 127,-8.4 125,-9.4 123.6,-10.3 120,-9.9 117,-9',
    '119.5,-5.5 118.8,-2.8 120,0.8 125,1.6 123.5,0.4 120.3,0.3 121.5,-1 123.3,-0.9 121.6,-2 122.5,-4.8 121,-2.8 120.4,-5.5',
    '127.5,2 128.6,1 128,-0.8 127.6,0.5',
    '128,-3 130.8,-3.2 130,-3.6 128,-3.5',
    '131,-0.8 134,-0.9 135,-3.3 138,-1.7 141,-2.6 145.8,-5 147.8,-6 147.3,-7 150.8,-10.3 147,-9.6 143.5,-8.3 141,-9.1 138,-8.3 138,-5.5 133,-4 132.8,-2.6',
    '148.5,-5.7 152,-4.2 151.5,-5.6 149.5,-6.3',
    '156,-7 160.8,-9.5 159.5,-9.8 155.5,-6.8',
    '164,-20.2 167,-22.2 166,-22.4',
    '166.6,-15 168.6,-17.7 167.8,-17.8',
    '177.2,-17.4 179.8,-16.6 178.6,-18.4 177.3,-18.2',
    '113.7,-22.5 114.2,-26.3 115.7,-31.8 115,-34.2 118,-35 123.7,-33.9 129,-31.7 131.2,-31.5 135.2,-34.7 137.8,-32.6 138.3,-35.6 140.5,-38 144.5,-38.2 146.4,-39 150,-37.4 151.4,-33.6 153,-31 153.5,-28.2 153,-25 150.8,-23.3 149,-20.5 146,-18.8 145.4,-15 143.5,-14 142.5,-10.8 141.6,-13 140.8,-17.5 139,-17.4 135.5,-15 136.8,-12.2 132.7,-11.4 130.6,-12.3 129.5,-15 126.8,-14 124,-16.3 122.2,-18.1 119,-20 116.8,-20.7',
    '144.8,-40.8 148.2,-40.9 147.8,-43.2 146,-43.5',
    '172.8,-34.5 175.5,-36.8 178.4,-37.7 176.8,-40.2 175.2,-41.6 174,-39.3 174.7,-37.8',
    '172.7,-40.6 174.2,-41.6 171,-44.5 169.5,-46.6 166.5,-46 168.3,-44 171.5,-41.8'
  ];
  var LAKES = ['47,45 50,46.6 52.8,46.8 53,45 51,44.5 52.6,41.5 54,37 49.2,37.5 49.8,40.4 47.6,43', '-92,46.8 -88,48.8 -84.6,46.7 -87.5,46.5', '-87.8,42 -87.8,44.8 -85.5,46 -80.3,45.2 -82,43.2 -83.6,45.4 -86.2,44'];
  function pairs(s) { return s.split(' ').map(function (q) { var p = q.split(','); return [+p[0], +p[1]]; }); }
  LAND = LAND.map(pairs); LAKES = LAKES.map(pairs);

  /* ---- a map: flat projection, two plates of dots ---- */
  function Geo(W, H, top) {
    var kx = W / 354, use = H - top, ky = clamp(use / 128, kx * .86, kx * 1.24), lat = 10.5 + use / ky / 2;
    return { W: W, H: H, top: top, x: function (lo) { return (lo + 172) * kx; }, y: function (la) { return top + (lat - la) * ky; }, lon: function (x) { return x / kx - 172; }, lat: function (y) { return lat - (y - top) / ky; } };
  }
  function sheet(W, H) { var c = document.createElement('canvas'), d = Math.min(2, window.devicePixelRatio || 1); c.width = Math.round(W * d); c.height = Math.round(H * d); c.getContext('2d').scale(c.width / W, c.height / H); return c; }
  function fit(c, W, H) { var d = Math.min(2, window.devicePixelRatio || 1); c.width = Math.round(W * d); c.height = Math.round(H * d); c.style.width = W + 'px'; c.style.height = H + 'px'; var g = c.getContext('2d'); g.setTransform(c.width / W, 0, 0, c.height / H, 0, 0); return g; }
  function pitch(W) { return clamp(W / 176, 3.7, 6.4); }
  function lattice(W, H, p, deg, each) {
    var a = deg * Math.PI / 180, c = Math.cos(a) * p, s = Math.sin(a) * p, R = Math.ceil(Math.hypot(W, H) / p / 2) + 1, i, j, x, y;
    for (i = -R; i <= R; i++) for (j = -R; j <= R; j++) { x = W / 2 + i * c - j * s; y = H / 2 + i * s + j * c; if (x > -p && x < W + p && y > -p && y < H + p) each(x, y); }
  }
  function mask(G) {
    var c = document.createElement('canvas'), g; c.width = Math.ceil(G.W); c.height = Math.ceil(G.H); g = c.getContext('2d', { willReadFrequently: true });
    function shape(p) { g.beginPath(); p.forEach(function (q, i) { g[i ? 'lineTo' : 'moveTo'](G.x(q[0]), G.y(q[1])); }); g.closePath(); g.fill(); }
    LAND.forEach(shape); g.globalCompositeOperation = 'destination-out'; LAKES.forEach(shape);
    var d = g.getImageData(0, 0, c.width, c.height).data, w0 = c.width, h0 = c.height;
    return function (x, y) { x = x | 0; y = y | 0; return x < 0 || y < 0 || x >= w0 || y >= h0 ? 0 : d[(y * w0 + x) * 4 + 3] / 255; };
  }
  function land(g, G) {
    var m = mask(G), p = pitch(G.W), q = p * .34; g.fillStyle = css('--wd-land'); g.beginPath();
    lattice(G.W, G.H, p, 45, function (x, y) {
      var c = (m(x, y) * 2 + m(x - q, y) + m(x + q, y) + m(x, y - q) + m(x, y + q)) / 6; if (c < .08) return;
      var r = p * .37 * Math.sqrt(c); g.moveTo(x + r, y); g.arc(x, y, r, 0, 6.2832);
    });
    g.fill();
  }
  function news(g, G, pts, how) {
    var p = pitch(G.W), s = clamp(G.W * .0165, 7.5, 17), k = 1 / (2 * s * s), far = 9 * s * s, top = Math.max.apply(0, pts.map(function (q) { return q[2]; }));
    var P = pts.map(function (q) { return [G.x(q[0]), G.y(q[1]), .34 + .66 * Math.sqrt(q[2] / top)]; });
    g.fillStyle = g.strokeStyle = css('--wd-red'); g.globalAlpha = how === 'saved' ? .46 : 1; g.lineWidth = Math.max(1, p * .2); g.beginPath();
    lattice(G.W, G.H, p, 15, function (x, y) {
      var h = 0, i, d; for (i = 0; i < P.length; i++) { d = (x - P[i][0]) * (x - P[i][0]) + (y - P[i][1]) * (y - P[i][1]); if (d < far) h += P[i][2] * Math.exp(-d * k); }
      if (h < .07) return; var r = p * .68 * Math.sqrt(Math.min(1, h)); if (how === 'demo') r = Math.max(.6, r * .8 - g.lineWidth / 2);
      g.moveTo(x + r, y); g.arc(x, y, r, 0, 6.2832);
    });
    if (how === 'demo') g.stroke(); else g.fill(); g.globalAlpha = 1;
  }

  /* ---- 1 the desk ---- */
  var S = [{ n: 'NewsData.io', lim: 12 }, { n: 'The Guardian', lim: 12 }, { n: 'GDELT', lim: 20 }, { k: 'sv', lim: 0 }, { k: 'dm', lim: 0 }], SAVED = 3, DEMO = 4;
  /* NewsData.io: the ten stories it sent on 22 December 2026, where the app put them that day (one had no place). The demo
     set is DEMO_GEO.all from the app. The Guardian and GDELT are examples. */
  var DOTS = [
    [[-0.12, 51.51, 2], [106.85, -6.21, 2], [151.21, -33.87, 1], [36.82, -1.29, 1], [-3.7, 40.42, 1], [77.21, 28.61, 1], [101.69, 3.14, 1]],
    [[-0.12, 51.51, 5], [-77.04, 38.9, 4], [2.35, 48.86, 2], [31.24, 30.04, 1], [30.52, 50.45, 2], [151.21, -33.87, 2], [77.21, 28.61, 1], [-43.17, -22.91, 1], [36.82, -1.29, 1]],
    [[-74.01, 40.71, 9], [-87.63, 41.88, 4], [-118.24, 34.05, 6], [-99.13, 19.43, 4], [-74.07, 4.71, 2], [-58.38, -34.6, 3], [-46.63, -23.55, 5], [-0.12, 51.51, 8], [4.9, 52.37, 3], [13.41, 52.52, 4], [12.49, 41.88, 3], [21.01, 52.23, 2], [28.98, 41.01, 4], [31.24, 30.04, 3], [3.38, 6.52, 4], [28.04, -26.2, 3], [36.82, -1.29, 2], [55.27, 25.2, 3], [72.88, 19.08, 6], [90.41, 23.81, 2], [100.5, 13.75, 2], [106.85, -6.21, 3], [121.47, 31.23, 4], [126.98, 37.57, 4], [139.69, 35.69, 6], [151.21, -33.87, 3], [174.78, -41.29, 1]],
    null,
    [[-77.04, 38.9, 245], [-0.12, 51.51, 198], [2.35, 48.86, 165], [139.69, 35.69, 143], [116.4, 39.9, 132], [-73.94, 40.67, 210], [37.62, 55.75, 95], [28.98, 41.01, 88], [77.21, 28.61, 120], [151.21, -33.87, 78], [-43.17, -22.91, 66], [31.24, 30.04, 72], [-3.7, 40.42, 58], [13.41, 52.52, 91], [126.98, 37.57, 104], [-118.24, 34.05, 155], [100.5, 13.75, 52], [-99.13, 19.43, 68], [44.42, 33.31, 47], [36.28, 33.51, 42]]
  ];
  var order = [0, 1, 2, 3, 4], on = [1, 1, 1, 1, 1], shown = 0, live = 0, run = null, waited = 0, msg = ['0', {}], G = null, W = 0, Hm = 0, seatY = 0, floorY = 0, tagY = 0, sheets = {}, wipe = null;
  function sname(i) { return S[i].n || T[lang()][S[i].k]; }
  function slot(i) { return order.indexOf(i); }
  function kind(i) { return i === SAVED ? 'saved' : i === DEMO ? 'demo' : 'live'; }

  var bar = document.querySelector('.wd-bar'), q = bar.querySelector('.wd-q'), sub = bar.querySelector('.wd-sub'), ctl = bar.querySelector('.wd-ctl');
  var clock = el('p', 'wd-clock', ctl), cb = el('b', '', clock), cs = el('span', '', clock), again = el('button', 'wd-btn', ctl); again.type = 'button';
  desk.textContent = '';
  var stage = el('div', 'wd-stage', desk), cl = el('canvas', 'wd-land', stage), cn = el('canvas', 'wd-news', stage), cap = el('p', 'wd-cap', stage), capb = el('b', '', cap), caps = el('span', '', cap), load = el('p', 'wd-load', stage);
  var rail = el('div', 'wd-rail', stage), holes = order.map(function (_, k) { var h = el('span', 'wd-hole', rail); el('i', '', h); el('em', '', h, String(k + 1)); return h; });
  var cr = el('canvas', 'wd-ropes', stage), tags = el('ol', 'wd-tags', stage), tag = S.map(function () { var l = el('li', '', tags); return [el('b', '', l), el('span', '', l)]; });
  var line = el('div', 'wd-line5', stage); line.setAttribute('role', 'group');
  var PLUG = '<svg viewBox="0 0 28 62" width="28" height="62" aria-hidden="true" focusable="false"><path class="t" d="M11.4 20V8.6c0-1.2.5-1.8 1-2.6L14 1.4 15.6 6c.5.8 1 1.4 1 2.6V20z"/><path class="r" d="M11.4 12.4h5.2v1.7h-5.2z"/><path class="c" d="M8.6 19.4h10.8v4.2H8.6z"/><path class="b" d="M6.4 23.4h15.2c.9 0 1.4.6 1.3 1.5l-1.7 21.5c0 .7-.4 1.2-.9 1.6l-2.5 1.8-.8 11.2h-6l-.8-11.2L7.700 48c-.5-.4-.9-.9-.9-1.6L5.100 24.900c-.1-.9.4-1.500 1.300-1.500z"/><path class="g" d="M8.800 29h10.400M9.100 33h9.800M9.400 37h9.200"/></svg>';
  var plugs = S.map(function (_, i) { var b = el('button', 'wd-plug', line); b.type = 'button'; b.dataset.s = i; b.innerHTML = PLUG; return b; });
  var allin = el('button', 'wd-allin', desk); allin.type = 'button'; allin.hidden = true;
  var say = el('p', 'wd-live', desk); say.setAttribute('aria-live', 'polite');

  var N = 11, rope = S.map(function () { return { p: [], x: 0, y: 0, vx: 0, vy: 0, a: 0, held: false, gx: 0, gy: 0 }; });
  function seat(i) { return [(slot(i) + .5) / 5 * W, seatY]; }
  function anchor(i) { return [(i + .5) / 5 * W, tagY]; }

  function layout() {
    var r = stage.clientWidth; if (!r) return;
    W = r; var small = W < 620; Hm = Math.round(small ? W * .47 : clamp(window.innerHeight - 540, W * (window.innerHeight < 760 ? .265 : .325), W * .405));
    var railH = small ? 28 : 32, R = small ? 104 : 118; seatY = Hm + railH + 38; tagY = Hm + railH + R; floorY = tagY - 7;
    G = Geo(W, Hm, 0); land(fit(cl, W, Hm), G); fit(cn, W, Hm); fit(cr, W, tagY + 4); sheets = {};
    rail.style.top = Hm + 'px'; cap.style.top = Hm - (small ? 40 : 52) + 'px'; load.style.top = Math.round(Hm * .4) + 'px'; rail.style.height = railH + 'px'; tags.style.top = tagY + 'px'; stage.style.height = tagY + tags.offsetHeight + 'px';
    rope.forEach(function (o, i) {
      var a = anchor(i), s = on[i] ? seat(i) : [a[0] + 26, floorY - 4]; o.x = s[0]; o.y = s[1]; o.vx = o.vy = 0; o.a = on[i] ? 0 : 1.55; o.p = [];
      for (var k = 0; k < N; k++) { var t = k / (N - 1), x = a[0] + (s[0] - a[0]) * t + Math.sin(t * Math.PI) * 9 * (i % 2 ? 1 : -1), y = a[1] + (s[1] - a[1]) * t; o.p.push([x, y, x, y]); }
    });
    wipe = null; print(); ropes(); place();
  }
  function picture(i) {
    if (i < 0) return null; var from = i === SAVED ? live : i, id = i + '/' + from;
    if (!sheets[id]) { var c = sheet(W, Hm); news(c.getContext('2d'), G, DOTS[from], kind(i)); sheets[id] = c; }
    return sheets[id];
  }
  function print() {
    var g = cn.getContext('2d'), x = wipe ? Math.round(W * wipe.t) : W, a = picture(shown); g.clearRect(0, 0, W, Hm);
    function part(c, l, r) { if (!c || r <= l) return; g.save(); g.beginPath(); g.rect(l, 0, r - l, Hm); g.clip(); g.drawImage(c, 0, 0, W, Hm); g.restore(); }
    part(a, 0, x); if (wipe) { part(wipe.old, x, W); g.fillStyle = css('--wd-red'); g.fillRect(x - 1, 0, 2, Hm); }
  }
  function show(i) {
    var old = shown < 0 ? null : picture(shown); shown = i; if (i < 3) live = i;
    if (!reduced) { wipe = { t: 0, old: old }; wake(); } else print();
  }

  /* the app asks down the line, one at a time */
  function ask(fresh, why) {
    waited = 0; run = { i: 0, t: 0, fresh: fresh, why: why, was: shown, said: -1 };
    if (fresh) { shown = -1; wipe = null; print(); }
    step(0); wake(); draw();
  }
  function step(dt) {
    while (run) {
      var s = order[run.i];
      if (on[s]) { done(s); return; }
      if (run.t + dt >= S[s].lim) { dt -= S[s].lim - run.t; waited += S[s].lim - run.t; run.i++; run.t = 0; continue; }
      run.t += dt; waited += dt;
      if (run.said !== run.i) { run.said = run.i; tell(run.fresh ? 'Blank' : 'Old', { s: s, n: S[s].lim }); }
      return;
    }
  }
  function done(s) {
    var r = run, n = Math.round(waited), y = r.why; run = null;
    if (r.fresh) { show(s); tell(n ? 'Empty' : s < 3 ? 'Quick' : 'First', { s: s, n: n }); }
    else {
      var same = s === r.was; if (!same) show(s);
      if (y.swap) tell(s > 2 ? 'First' : 'Swap', { s: s });
      else if (same) tell('Idle', { s: y.pull != null ? y.pull : y.in, c: s });
      else tell(s === DEMO ? 'Demo' : s === SAVED ? 'Saved' : y.pull != null ? 'Took' : 'Back', { s: s, n: n });
    }
    say.textContent = q.textContent + ' ' + sub.textContent; draw();
  }
  function tell(k, o) { msg = [k, o]; words(); }
  function words() {
    var k = msg[0], o = msg[1], p = { n: o.n, s: o.s != null ? sname(o.s) : '', c: o.c != null ? sname(o.c) : '' };
    q.textContent = w('q' + k, p); sub.textContent = w('s' + k, p);
    again.classList.toggle('is-hot', /^(Demo|Swap|First)$/.test(k) && !run);
  }
  function draw() {
    var changed = false;
    tag.forEach(function (t, i) { t[0].textContent = sname(i); t[1].textContent = i === SAVED ? w('svn') : i === DEMO ? w('dmn') : w('lim', { n: S[i].lim }); t[0].parentNode.classList.toggle('is-on', shown === i); });
    plugs.forEach(function (b, i) {
      b.setAttribute('aria-pressed', String(!!on[i])); b.setAttribute('aria-label', w('plug', { s: sname(i), k: slot(i) + 1, v: shown === i ? w('von') : on[i] ? w('vi') : w('vo') }));
      b.classList.toggle('is-on', shown === i); b.classList.toggle('is-off', !on[i]); if (!on[i] || slot(i) !== i) changed = true;
    });
    holes.forEach(function (h, k) { h.classList.toggle('is-on', shown === order[k]); h.classList.toggle('is-out', !on[order[k]]); });
    capb.textContent = shown < 0 ? '' : sname(shown); caps.textContent = shown < 0 ? '' : w(shown === SAVED ? 'cS' : shown === DEMO ? 'cD' : 'cL'); cap.hidden = shown < 0; load.hidden = shown >= 0; load.textContent = w('load');
    again.textContent = w('reload'); allin.textContent = w('back'); allin.hidden = !changed; cs.textContent = w('clock'); line.setAttribute('aria-label', w('desk')); time();
  }
  function time() {
    cb.textContent = secs(Math.floor(waited + .001)); clock.classList.toggle('is-run', !!run); clock.classList.toggle('is-idle', !run && !waited);
    holes.forEach(function (h, k) { h.style.setProperty('--p', run && run.i === k ? (run.t / (S[order[k]].lim || 1)).toFixed(3) : 0); h.classList.toggle('is-ask', !!run && run.i === k); });
  }

  function pull(i) { if (!on[i]) return; on[i] = 0; ask(false, { pull: i }); }
  function tug(i) { var o = rope[i]; if (!reduced) { o.y += 9; o.vy = 60; } tell('Tug', {}); say.textContent = q.textContent + ' ' + sub.textContent; draw(); wake(); }
  function put(i, k) {
    var own = slot(i), other = order[k], was = on[i]; on[i] = 1;
    if (k !== own) { order[k] = i; order[own] = other; if (!on[other]) fall(other); ask(false, { swap: 1 }); }
    else if (!was) ask(false, { in: i });
    wake(); draw();
  }
  function fall(i) { var o = rope[i]; if (reduced) { var a = anchor(i); o.x = a[0] + 26; o.y = floorY - 4; o.a = 1.55; } }

  /* ---- the cables ---- */
  var raf = 0, last = 0, still = 0;
  function wake() { still = 0; if (!raf) { last = 0; raf = requestAnimationFrame(tick); } }
  function tick(now) {
    raf = 0; if (!W) return; var dt = last ? Math.min(.034, (now - last) / 1000) : .016, move = 0; last = now;
    if (run) { step(dt * 10); time(); if (!run) draw(); }
    if (wipe) { wipe.t += dt / .7; if (wipe.t >= 1) wipe = null; print(); move = 1; }
    rope.forEach(function (o, i) { move = Math.max(move, sim(o, i, dt)); });
    ropes(); place();
    still = move > .12 || run ? 0 : still + 1;
    if (still < 14) raf = requestAnimationFrame(tick);
  }
  function sim(o, i, dt) {
    var a = anchor(i), p = o.p, n = N - 1, k, j, s, m = 0, free = !o.held && !on[i], x0 = o.x, y0 = o.y;
    if (reduced) { if (o.held) { o.x = o.gx; o.y = o.gy; o.a = 0; } else if (on[i]) { s = seat(i); o.x = s[0]; o.y = s[1]; o.a = 0; } else fall(i); return o.held ? 1 : 0; }
    if (o.held) { o.x += (o.gx - o.x) * Math.min(1, dt * 26); o.y += (o.gy - o.y) * Math.min(1, dt * 26); o.a += (clamp((o.gx - o.x) * .02, -.5, .5) - o.a) * Math.min(1, dt * 14); }
    else if (on[i]) { s = seat(i); o.vx = (o.vx + (s[0] - o.x) * 260 * dt) * Math.pow(.0009, dt); o.vy = (o.vy + (s[1] - o.y) * 260 * dt) * Math.pow(.0009, dt); o.x += o.vx * dt; o.y += o.vy * dt; o.a += (0 - o.a) * Math.min(1, dt * 16); }
    var span = Math.hypot(o.x - a[0], o.y - a[1]), L = (free ? (tagY - seatY) * 1.4 : Math.max((tagY - seatY) * 1.07, span * (o.held ? 1.03 : 1.07))) / n;
    for (k = 1; k <= n; k++) { var c = p[k], vx = (c[0] - c[2]) * .975, vy = (c[1] - c[3]) * .975; c[2] = c[0]; c[3] = c[1]; c[0] += vx + (free || o.held ? 0 : (i % 2 ? 420 : -420) * dt * dt); c[1] += vy + (free || o.held ? 1500 : 260) * dt * dt; }
    if (o.kick) { p[n][2] = p[n][0] - o.kick[0]; p[n][3] = p[n][1] - o.kick[1]; o.kick = null; }
    for (j = 0; j < 14; j++) {
      for (k = 1; k < n; k++) { p[k][0] += ((p[k - 1][0] + p[k + 1][0]) / 2 - p[k][0]) * .34; p[k][1] += ((p[k - 1][1] + p[k + 1][1]) / 2 - p[k][1]) * .34; }
      p[0][0] = a[0]; p[0][1] = a[1]; if (!free) { p[n][0] = o.x; p[n][1] = o.y; }
      for (k = 0; k < n; k++) {
        var u = p[k], v = p[k + 1], dx = v[0] - u[0], dy = v[1] - u[1], d = Math.hypot(dx, dy) || .01, f = (d - L) / d, wu = k ? .5 : 0, wv = k + 1 === n ? (free ? .18 : 0) : .5, t = wu + wv || 1;
        u[0] += dx * f * wu / t; u[1] += dy * f * wu / t; v[0] -= dx * f * wv / t; v[1] -= dy * f * wv / t;
      }
      for (k = 1; k <= n; k++) { if (p[k][1] > floorY) { p[k][1] = floorY; p[k][2] += (p[k][0] - p[k][2]) * .3; } p[k][0] = clamp(p[k][0], 6, W - 6); }
      if (free) { var tip = p[n][0] + Math.sin(o.a) * 60; if (tip < 2) p[n][0] += 2 - tip; else if (tip > W - 2) p[n][0] -= tip - W + 2; }
    }
    if (free) {
      o.x = p[n][0]; o.y = p[n][1]; var want = Math.atan2(p[n][0] - p[n - 2][0], p[n - 2][1] - p[n][1]); if (o.y > floorY - 12) want = want < 0 ? Math.max(-1.62, Math.min(-1.5, want)) : Math.min(1.62, Math.max(1.5, want));
      var da = want - o.a; da = Math.atan2(Math.sin(da), Math.cos(da)); o.a += da * Math.min(1, dt * 12);
    }
    for (k = 1; k < n; k++) m = Math.max(m, Math.abs(p[k][0] - p[k][2]), Math.abs(p[k][1] - p[k][3]) - (free || o.held ? 1500 : 260) * dt * dt);
    return Math.max(o.held ? 1 : 0, m, Math.abs(o.x - x0), Math.abs(o.y - y0));
  }
  function ropes() {
    var g = cr.getContext('2d'), base = css('--wd-cable'), lit = css('--wd-shine'), red = css('--wd-red'), paper = css('--wd-paper'); g.clearRect(0, 0, W, tagY + 4); g.lineCap = g.lineJoin = 'round';
    rope.map(function (_, i) { return i; }).sort(function (a, b) { return (shown === a) - (shown === b); }).forEach(function (i) {
      var o = rope[i], p = reduced ? null : o.p, a = anchor(i), hot = shown === i;
      function path() {
        g.beginPath(); g.moveTo(a[0], a[1]);
        if (!p) { g.quadraticCurveTo((a[0] + o.x) / 2, Math.max(a[1], o.y) - 6, o.x, o.y); return; }
        for (var k = 1; k < N - 1; k++) g.quadraticCurveTo(p[k][0], p[k][1], (p[k][0] + p[k + 1][0]) / 2, (p[k][1] + p[k + 1][1]) / 2); g.lineTo(o.x, o.y);
      }
      path(); g.lineWidth = 7; g.strokeStyle = paper; g.stroke(); path(); g.lineWidth = 5; g.strokeStyle = hot ? red : base; g.stroke();
      path(); g.lineWidth = hot && i === DEMO ? 2.4 : 1.2; g.strokeStyle = hot ? i === DEMO ? paper : 'rgba(255,255,255,.5)' : lit; g.stroke();
    });
  }
  function place() { plugs.forEach(function (b, i) { var o = rope[i]; b.style.transform = 'translate(' + (o.x - 14).toFixed(1) + 'px,' + (o.y - 60).toFixed(1) + 'px) rotate(' + o.a.toFixed(3) + 'rad)'; b.style.zIndex = o.held ? 6 : on[i] ? 2 : 5; }); }

  /* pull by hand, tap, or use the keys */
  plugs.forEach(function (b, i) {
    var h = null;
    b.addEventListener('pointerdown', function (e) { if (e.button) return; var r = stage.getBoundingClientRect(), o = rope[i]; h = { x: e.clientX, y: e.clientY, dx: o.x - (e.clientX - r.left), dy: o.y - (e.clientY - r.top), far: false, was: on[i] }; try { b.setPointerCapture(e.pointerId); } catch (_) {} });
    b.addEventListener('pointermove', function (e) {
      if (!h) return; var r = stage.getBoundingClientRect(), o = rope[i];
      if (!h.far && Math.hypot(e.clientX - h.x, e.clientY - h.y) < 6) return;
      if (!h.far) { h.far = true; if (Math.abs(o.a) > .6) h.dy = 20; b.classList.add('is-held'); }
      o.held = true; o.gx = clamp(e.clientX - r.left + h.dx, 14, W - 14); o.gy = clamp(e.clientY - r.top + h.dy, 62, floorY); near(o); wake();
      if (h.was && on[i] && i !== DEMO && Math.hypot(o.gx - seat(i)[0], o.gy - seat(i)[1]) > 30) { on[i] = 0; ask(false, { pull: i }); }
    });
    function near(o) { var k = clamp(Math.floor(o.gx / W * 5), 0, 4), ok = Math.abs(o.gx - (k + .5) / 5 * W) < Math.min(56, W / 10) && o.gy < seatY + 34 && o.gy > Hm - 30; holes.forEach(function (x, j) { x.classList.toggle('is-near', ok && j === k); }); return ok ? k : -1; }
    function up(e) {
      if (!h) return; var far = h.far, o = rope[i]; h = null; b.classList.remove('is-held'); if (!far) return; b.dataset.drag = '1'; setTimeout(function () { delete b.dataset.drag; }, 0);
      var k = e.type === 'pointercancel' ? -1 : near(o); holes.forEach(function (x) { x.classList.remove('is-near'); }); o.held = false; o.vx = o.vy = 0;
      if (k >= 0) { if (k === slot(i) && on[i]) { wake(); return; } put(i, k); } else if (i === DEMO) tug(i); else { on[i] = 0; if (!run && shown === i) ask(false, { pull: i }); draw(); wake(); }
    }
    b.addEventListener('pointerup', up); b.addEventListener('pointercancel', up);
    b.addEventListener('click', function () { if (b.dataset.drag) return; toggle(i); });
    b.addEventListener('keydown', function (e) {
      var d = e.key === 'ArrowLeft' ? -1 : e.key === 'ArrowRight' ? 1 : 0; if (!d) return; e.preventDefault(); var k = slot(i) + d; if (k < 0 || k > 4) return;
      var other = order[k]; order[k] = i; order[k - d] = other; ask(false, { swap: 1 }); draw(); wake();
    });
  });
  function toggle(i) { if (!on[i]) { put(i, slot(i)); return; } if (i === DEMO) { tug(i); return; } rope[i].kick = [7, 3]; pull(i); }
  again.addEventListener('click', function () { ask(true); });
  allin.addEventListener('click', function () { order = [0, 1, 2, 3, 4]; on = [1, 1, 1, 1, 1]; run = null; waited = 0; if (shown !== 0) show(0); tell('0', {}); draw(); wake(); again.focus({ preventScroll: true }); });

  /* ---- 2 where the dots land ---- */
  /* where it happened, then where the app draws a story with that country's tag */
  var REAL = [[116.5, -29.5], [108.2, 53.5], [18.96, 69.65], [126.53, 45.8], [-70.3, -27.4], null], APP = [[151.21, -33.87], [37.62, 55.75], [10.75, 59.91], [116.4, 39.9], [-70.65, -33.45], [77.21, 28.61]], MOON = 384400;
  var box = how.querySelector('.wd-pin'); box.textContent = '';
  var slip = el('div', 'wd-slip', box), no = el('p', 'wd-no', slip), hd = el('p', 'wd-head', slip), field = el('div', 'wd-field', box), fl = el('canvas', 'wd-land', field), fo = el('canvas', 'wd-over', field);
  var lab = [0, 1, 2].map(function (k) { return el('span', 'wd-lab wd-lab' + k, field); }), aim = el('button', 'wd-aim', field); aim.type = 'button';
  var foot = el('div', 'wd-foot', box), res = el('div', 'wd-res', foot); res.setAttribute('aria-live', 'polite'); var rq = el('p', 'wd-rq', res), rs = el('p', 'wd-rs', res), nx = el('button', 'wd-btn', foot); nx.type = 'button';
  var tally = el('ol', 'wd-tally', box), cell = REAL.map(function () { var l = el('li', '', tally); return [l, el('b', '', l), el('span', 'wd-ty', l), el('span', 'wd-ta', l)]; });
  var F = null, fw = 0, fh = 0, moon = [0, 0, 0], turn = 0, mine = [], grow = 1, graf = 0, ax = 0, ay = 0;
  function km(a, b) { var p = Math.PI / 180, x = Math.pow(Math.sin((b[1] - a[1]) * p / 2), 2) + Math.cos(a[1] * p) * Math.cos(b[1] * p) * Math.pow(Math.sin((b[0] - a[0]) * p / 2), 2); return 12742 * Math.asin(Math.min(1, Math.sqrt(x))); }
  function dist(a, b) { return a === b ? 0 : !a || !b || a === 'moon' || b === 'moon' ? (a || 'moon') === (b || 'moon') ? 0 : MOON : km(a, b); }
  function round(n) { return n >= 100000 ? n : n >= 1000 ? Math.round(n / 10) * 10 : Math.round(n / 5) * 5; }
  function far(n) { return n < 40 ? w('near') : w('off', { n: num(round(n)) }); }
  function spot(p) { return !p || p === 'moon' ? [moon[0], moon[1]] : [F.x(p[0]), F.y(p[1])]; }
  function pinSize() {
    fw = field.clientWidth; if (!fw) return; var small = fw < 620, band = small ? 34 : 50; fh = Math.round(band + fw * (small ? .47 : .375)); F = Geo(fw, fh, band); field.style.height = fh + 'px';
    moon = [fw - (small ? 24 : 40), small ? 19 : 28, small ? 15 : 23]; var g = fit(fl, fw, fh); land(g, F); fit(fo, fw, fh);
    var p = pitch(fw) * .62; g.fillStyle = css('--wd-paper'); g.beginPath(); g.arc(moon[0], moon[1], moon[2] + 3, 0, 6.2832); g.fill(); g.beginPath(); g.arc(moon[0], moon[1], moon[2] + 1, 0, 6.2832); g.lineWidth = 1.4; g.strokeStyle = css('--wd-ink'); g.stroke(); g.fillStyle = css('--wd-ink'); g.beginPath();
    lattice(fw, fh, p, 45, function (x, y) {
      var dx = (x - moon[0]) / moon[2], dy = (y - moon[1]) / moon[2], d = dx * dx + dy * dy; if (d > 1) return;
      var sea = Math.exp(-(Math.pow(dx + .25, 2) + Math.pow(dy + .3, 2)) * 9) + Math.exp(-(Math.pow(dx - .3, 2) + Math.pow(dy + .1, 2)) * 14), r = p * clamp(.1 + .62 * Math.pow(clamp(dx * .62 + dy * .42 + .3, 0, 1), 1.4) + .26 * sea, 0, .62); g.moveTo(x + r, y); g.arc(x, y, r, 0, 6.2832);
    }); g.fill();
    if (!ax) { ax = fw * .5; ay = fh * .45; } over();
  }
  function string(g, a, b, col, t, wd) { var mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2 + Math.min(26, Math.hypot(a[0] - b[0], a[1] - b[1]) * .1), k, u, n = 24; g.beginPath(); g.moveTo(a[0], a[1]); for (k = 1; k <= n * t; k++) { u = k / n; g.lineTo((1 - u) * (1 - u) * a[0] + 2 * u * (1 - u) * mx + u * u * b[0], (1 - u) * (1 - u) * a[1] + 2 * u * (1 - u) * my + u * u * b[1]); } g.strokeStyle = col; g.lineWidth = wd; g.stroke(); }
  function pinhead(g, p, col, r) { var pp = css('--wd-paper'); g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(p[0] + r * .7, p[1] - r * 2.1); g.lineWidth = 1.8; g.strokeStyle = col; g.stroke(); g.beginPath(); g.arc(p[0] + r * .75, p[1] - r * 2.3, r, 0, 6.2832); g.fillStyle = col; g.fill(); g.lineWidth = 1.5; g.strokeStyle = pp; g.stroke(); g.beginPath(); g.arc(p[0] + r * .5, p[1] - r * 2.6, r * .28, 0, 6.2832); g.fillStyle = 'rgba(255,255,255,.75)'; g.fill(); }
  function over() {
    if (!F) return; var g = fo.getContext('2d'), ink = css('--wd-text'), red = css('--wd-red'), k, end = mine.length === 6; g.clearRect(0, 0, fw, fh);
    for (k = 0; k < mine.length; k++) if (k !== turn || end) { g.globalAlpha = end ? .95 : .3; string(g, spot(REAL[k]), spot(APP[k]), red, end && k === turn ? grow : 1, 1.6); g.beginPath(); var s = spot(APP[k]); g.arc(s[0], s[1], 3.2, 0, 6.2832); g.fillStyle = red; g.fill(); g.globalAlpha = 1; }
    var done = mine[turn]; lab.forEach(function (l) { l.hidden = !done; });
    if (done) {
      var r = spot(REAL[turn]), a = spot(APP[turn]), m = spot(done), small = fw < 620, e = small ? 5 : 6.5;
      string(g, r, a, red, grow, 2.4); if (dist(done, REAL[turn]) > 40) string(g, r, m, ink, grow, 2.4);
      g.lineWidth = 2.4; g.strokeStyle = ink; g.beginPath(); g.arc(r[0], r[1], REAL[turn] ? e : moon[2] + 4, 0, 6.2832); g.stroke();
      pinhead(g, m, ink, e); if (grow > .6) pinhead(g, a, red, e);
      put3([[r, T[lang()].P[turn], 1], [m, w('you'), -1], [a, w('app') + ' · ' + T[lang()].C[turn], 1]]);
    }
  }
  /* three short labels that keep out of each other's way */
  function put3(q) {
    var used = [];
    q.forEach(function (o, k) {
      var l = lab[k]; l.textContent = o[1]; var lw = l.offsetWidth, lh = l.offsetHeight, p = o[0], c = [[p[0] + 14, p[1] - lh / 2 + 2], [p[0] - lw - 12, p[1] - lh / 2 + 2], [p[0] - lw / 2, p[1] + 11], [p[0] - lw / 2, p[1] - lh - 26], [p[0] + 14, p[1] + 14], [p[0] - lw - 12, p[1] + 14], [p[0] - lw - 12, p[1] - lh - 14]], best = c[0], low = 1e9;
      c.forEach(function (z, j) { var x = clamp(z[0], 2, fw - lw - 2), y = clamp(z[1], 2, fh - lh - 2), cost = j + Math.abs(x - z[0]) + Math.abs(y - z[1]); used.forEach(function (u) { if (x < u[0] + u[2] + 4 && x + lw + 4 > u[0] && y < u[1] + u[3] + 2 && y + lh + 2 > u[1]) cost += 200; }); q.forEach(function (z2, j2) { var h = z2[0]; if (j2 !== k && h[0] > x - 4 && h[0] < x + lw + 4 && h[1] > y - 2 && h[1] < y + lh + 14) cost += 60; }); if (cost < low) { low = cost; best = [x, y]; } });
      used.push([best[0], best[1], lw, lh]); l.style.transform = 'translate(' + Math.round(best[0]) + 'px,' + Math.round(best[1]) + 'px)';
    });
  }
  function pinWords() {
    var n = mine.length, t = T[lang()], done = !!mine[turn], end = n === 6, d; no.textContent = w('h', { k: turn + 1 }); hd.textContent = t.H[turn]; aim.setAttribute('aria-label', w('cross')); aim.hidden = done;
    field.classList.toggle('is-open', !done);
    if (!done) { rq.textContent = w('pinhere'); rs.textContent = ''; }
    else if (end) { rq.textContent = w('end', { n: mine.filter(function (m, k) { return closer(k); }).length }); rs.textContent = w('ends'); }
    else { d = dist(mine[turn], REAL[turn]); rq.textContent = !REAL[turn] ? w(mine[turn] === 'moon' ? 'resYm' : 'resYe') : mine[turn] === 'moon' ? w('resYm') : w('resY', { n: num(round(d)) }); rs.textContent = w('res', { c: t.C[turn], n: num(round(dist(APP[turn], REAL[turn]))) }); }
    nx.textContent = end ? w('again') : w('next'); nx.classList.toggle('is-wait', !done);
    cell.forEach(function (c, k) { var a = mine[k]; c[0].classList.toggle('is-done', !!a); c[0].classList.toggle('is-now', k === turn && !end); c[1].textContent = a ? t.P[k] : String(k + 1); c[2].textContent = a ? w('you') + ' ' + far(dist(a, REAL[k])) : ''; c[3].textContent = a ? w('app') + ' ' + far(dist(APP[k], REAL[k])) : ''; c[2].classList.toggle('is-best', !!a && closer(k)); c[3].classList.toggle('is-best', !!a && !closer(k)); });
    over();
  }
  function closer(k) { return dist(mine[k], REAL[k]) < dist(APP[k], REAL[k]); }
  function stick(x, y) {
    if (mine[turn] || !F) return; mine[turn] = Math.hypot(x - moon[0], y - moon[1]) < moon[2] + 10 ? 'moon' : [clamp(F.lon(x), -180, 188), clamp(F.lat(y), -60, 84)];
    grow = reduced ? 1 : 0; pinWords(); if (grow < 1) { var t0 = 0; cancelAnimationFrame(graf); graf = requestAnimationFrame(function f(t) { t0 = t0 || t; grow = Math.min(1, (t - t0) / 620); over(); if (grow < 1) graf = requestAnimationFrame(f); }); }
  }
  field.addEventListener('click', function (e) { if (e.target === aim && e.detail === 0) return; var r = field.getBoundingClientRect(); stick(e.clientX - r.left, e.clientY - r.top); });
  aim.addEventListener('keydown', function (e) {
    var d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key], s = e.shiftKey ? 2 : 10;
    if (d) { e.preventDefault(); ax = clamp(ax + d[0] * s, 4, fw - 4); ay = clamp(ay + d[1] * s, 4, fh - 4); aimAt(); }
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); stick(ax, ay); nx.focus({ preventScroll: true }); }
  });
  function aimAt() { aim.style.transform = 'translate(' + (ax - 22) + 'px,' + (ay - 22) + 'px)'; }
  nx.addEventListener('click', function () { if (!mine[turn]) return; if (mine.length === 6) { mine = []; turn = 0; } else turn = mine.length; grow = 1; pinWords(); aimAt(); if (nx.matches(':focus-visible')) aim.focus({ preventScroll: true }); });
  function all() { words(); draw(); pinWords(); }
  new MutationObserver(function (m) { m.forEach(function (x) { if (x.attributeName === 'lang') { all(); size(); } else if (x.attributeName === 'data-theme') { layout(); pinSize(); } }); }).observe(root, { attributes: true, attributeFilter: ['lang', 'data-theme'] });
  var seen = 0; function size() { layout(); pinSize(); }
  if ('ResizeObserver' in window) new ResizeObserver(function () { var x = stage.clientWidth; if (x && x !== seen) { seen = x; size(); } }).observe(stage); else window.addEventListener('resize', size);
  window.addEventListener('resize', function () { if (stage.clientWidth && W >= 620) layout(); });
  all(); size();
})();
