/* Snapchat Data Transparency, the opening: Ghost Mode in five steps, as the study found it, and in one, as the redesign has it. */
(function () {
  var stage = document.querySelector('.sn-stage'); if (!stage || !window.Open) return;
  var w = Open.words({
    en: { on: 'Friends can see where you are', off: 'Nobody can see where you are', a: 'In Snapchat, as studied', b: 'In the redesign', a1: 'Open the menus one by one until Ghost Mode appears.', b1: 'The switch is on the privacy screen, beside Friends Only Location.', s: ['Map page', 'User center', 'Settings', 'Scroll to privacy controls', 'Turn on Ghost Mode'], done: 'Ghost Mode on after 5 steps', g: 'Ghost Mode', st: 'Step {n} of 5: {s}' },
    zh: { on: '好友能看到你在哪里', off: '没有人能看到你在哪里', a: '调研时的 Snapchat', b: '改版之后', a1: '一层一层点进去，直到出现幽灵模式。', b1: '开关就在隐私页面上，紧挨着“仅好友可见位置”。', s: ['地图页', '用户中心', '设置', '下滑到隐私控制', '开启幽灵模式'], done: '走了 5 步，幽灵模式已开启', g: '幽灵模式', st: '第 {n} 步，共 5 步：{s}' },
    tw: { on: '好友能看到你在哪裡', off: '沒有人能看到你在哪裡', a: '調查時的 Snapchat', b: '改版之後', a1: '一層一層點進去，直到出現幽靈模式。', b1: '開關就在隱私頁面上，緊挨著「僅好友可見位置」。', s: ['地圖頁', '使用者中心', '設定', '下滑到隱私控制', '開啟幽靈模式'], done: '走了 5 步，幽靈模式已開啟', g: '幽靈模式', st: '第 {n} 步，共 5 步：{s}' },
    ja: { on: '友だちに居場所が見えています', off: '居場所は誰にも見えません', a: '調査時の Snapchat', b: '改善後', a1: 'ゴーストモードが出てくるまで、メニューを順に開きます。', b1: 'スイッチはプライバシー画面にあり、「友だちのみに位置を公開」の隣です。', s: ['マップ画面', 'ユーザーセンター', '設定', 'プライバシー設定までスクロール', 'ゴーストモードをオン'], done: '5 ステップでゴーストモードがオン', g: 'ゴーストモード', st: '5 ステップ中 {n}：{s}' },
    fr: { on: 'Vos amis voient où vous êtes', off: 'Personne ne voit où vous êtes', a: 'Dans Snapchat, lors de l’étude', b: 'Dans la refonte', a1: 'Ouvrir les menus un à un jusqu’au mode Fantôme.', b1: 'L’interrupteur est sur l’écran de confidentialité, à côté de la position réservée aux amis.', s: ['Page Carte', 'Espace utilisateur', 'Réglages', 'Défiler jusqu’aux contrôles', 'Activer le mode Fantôme'], done: 'Mode Fantôme activé en 5 étapes', g: 'Mode Fantôme', st: 'Étape {n} sur 5 : {s}' },
    de: { on: 'Freunde sehen, wo Sie sind', off: 'Niemand sieht, wo Sie sind', a: 'In Snapchat, Stand der Studie', b: 'Im neuen Entwurf', a1: 'Menü für Menü öffnen, bis der Geistermodus auftaucht.', b1: 'Der Schalter steht auf der Datenschutzseite, neben dem Standort nur für Freunde.', s: ['Kartenseite', 'Nutzerbereich', 'Einstellungen', 'Zu den Datenschutz-Optionen scrollen', 'Geistermodus einschalten'], done: 'Geistermodus nach 5 Schritten an', g: 'Geistermodus', st: 'Schritt {n} von 5: {s}' }
  });
  stage.insertAdjacentHTML('afterbegin', '<svg class="sn-map" viewBox="0 0 1440 520" preserveAspectRatio="xMidYMin slice" aria-hidden="true" focusable="false"><path d="M-20 372C220 318 372 430 640 392s470-150 820-96v240H-20Z" fill="#b8d6e2"/><path d="M96 44h214v132H96zM1080 34h232v116h-232z" fill="#bcd8b4"/><g fill="none" stroke="#fff"><path d="M-20 214C300 176 620 246 1460 170M720 -20c-26 170 34 300-14 560M388 -20l66 560M1012 -20l-40 560" stroke-width="20"/><path d="M-20 92 1460 58M-20 300 1460 268M196 -20l34 560M560 -20l-12 560M868 -20l28 560M1204 -20l-52 560M1352 -20l-30 560" stroke-width="8"/></g></svg>');
  var box = Open.el('div', 'op-in sn-in', stage), me = Open.el('div', 'sn-me', box); Open.el('i', '', me).setAttribute('aria-hidden', 'true'); var lab = Open.el('b', '', me); lab.setAttribute('role', 'status');
  function way() { var d = Open.el('div', 'sn-way', box); return { h: Open.el('h2', '', d), p: Open.el('p', '', d), b: Open.el('button', 'sn-go', d) }; }
  var A = way(), B = way(), at = 0, off = false, by = '';
  var an = Open.el('span', '', A.b), pips = Open.el('span', 'sn-pips', A.b); pips.setAttribute('aria-hidden', 'true'); for (var i = 0; i < 5; i++) Open.el('s', '', pips);
  var bn = Open.el('span', '', B.b); Open.el('span', 'sn-sw', B.b).setAttribute('aria-hidden', 'true'); B.b.setAttribute('role', 'switch');
  A.b.addEventListener('click', function () { if (at < 5) at++; if (at === 5) { off = true; by = 'a'; } draw(); });
  B.b.addEventListener('click', function () { off = !off; by = off ? 'b' : ''; if (!off) at = 0; draw(); });
  function draw() {
    stage.classList.toggle('is-off', off); lab.textContent = w(off ? 'off' : 'on');
    A.h.textContent = w('a'); A.p.textContent = w('a1'); B.h.textContent = w('b'); B.p.textContent = w('b1'); bn.textContent = w('g');
    an.textContent = at === 5 ? w('done') : w('st', { n: at + 1, s: w('s')[at] }); A.b.disabled = at === 5;
    [].forEach.call(pips.children, function (s, k) { s.className = k < at ? 'on' : ''; });
    B.b.setAttribute('aria-checked', String(off));
  }
  Open.on(draw);
})();
