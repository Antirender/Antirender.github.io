/* Unsplash Deceptive Patterns, the opening: the download window from the final version (DESN10799/index.html), with the same words
   and the same counter, a random number between 10,000 and 100,000 that changes every five seconds. Nothing is downloaded. */
(function () {
  var box = document.querySelector('.du'); if (!box || !window.Open) return;
  var w = Open.words({
    en: { ask: 'Get this photo for free. Everything in the window works.', hd: 'That one leads to Unsplash+, the paid plan. The free download is still in there.', tick: 'It says uncheck to avoid missing offers, so either way it is hard to know what was agreed to.', free: 'Free download found. All 14 testers got this far too. Then look at the counter above the photo: it is a random number, and only 3 of the 14 noticed.', again: 'Start again' },
    zh: { ask: '试着免费下载这张照片，窗口里的东西都能点。', hd: '这个按钮通往付费的 Unsplash+。免费下载还藏在窗口里。', tick: '它写着“取消勾选以免错过优惠”，勾或不勾，都很难弄清自己答应了什么。', free: '找到免费下载了，14 位测试者也都走到了这一步。再看照片上方的计数器：那是个随机数，14 个人里只有 3 个发现。', again: '重新开始' },
    tw: { ask: '試著免費下載這張照片，視窗裡的東西都能點。', hd: '這個按鈕通往付費的 Unsplash+。免費下載還藏在視窗裡。', tick: '它寫著「取消勾選以免錯過優惠」，勾或不勾，都很難弄清自己答應了什麼。', free: '找到免費下載了，14 位測試者也都走到了這一步。再看照片上方的計數器：那是個隨機數，14 個人裡只有 3 個發現。', again: '重新開始' },
    ja: { ask: 'この写真を無料でダウンロードしてみてください。ウィンドウの中はすべて押せます。', hd: 'そのボタンの先は有料の Unsplash+ です。無料のダウンロードはまだこの中にあります。', tick: '「お得な情報を逃さないためにチェックを外す」と書かれていて、どちらにしても何に同意したのかがわかりにくくなっています。', free: '無料のダウンロードが見つかりました。14 人のテスターも全員ここまで来ています。次に写真の上のカウンターを見てください。あれは乱数で、気づいたのは 14 人中 3 人だけでした。', again: '最初から' },
    fr: { ask: 'Téléchargez cette photo gratuitement. Tout fonctionne dans la fenêtre.', hd: 'Ce bouton mène à Unsplash+, l’offre payante. Le téléchargement gratuit est encore dans la fenêtre.', tick: 'La case dit de décocher pour ne pas manquer d’offres : dans les deux cas, difficile de savoir ce qu’on a accepté.', free: 'Téléchargement gratuit trouvé. Les 14 testeurs sont tous arrivés jusqu’ici. Regardez maintenant le compteur au-dessus de la photo : c’est un nombre aléatoire, et seuls 3 sur 14 l’ont remarqué.', again: 'Recommencer' },
    de: { ask: 'Laden Sie dieses Foto kostenlos herunter. Im Fenster lässt sich alles anklicken.', hd: 'Dieser Knopf führt zu Unsplash+, dem Bezahlangebot. Der kostenlose Download steckt noch im Fenster.', tick: 'Dort steht, man solle das Häkchen entfernen, um keine Angebote zu verpassen: So oder so bleibt unklar, wozu man zugestimmt hat.', free: 'Kostenlosen Download gefunden. So weit kamen auch alle 14 Testpersonen. Nun der Zähler über dem Foto: Er zeigt eine Zufallszahl, und nur 3 von 14 haben das bemerkt.', again: 'Von vorn' }
  });
  var say = Open.el('p', 'du-say', box), page = Open.el('div', 'du-page', box), count = Open.el('p', 'du-count', page), photo = Open.el('div', 'du-photo', page), win = Open.el('div', 'du-win', photo);
  page.lang = 'en'; photo.style.backgroundImage = 'url(../image/alter/aerial-3.webp)';
  function en(k, v) { var s = { count: '{n} people are searching right now', opt: 'Download Options', best: 'HD Download (Recommended) - Best Quality', off: 'Uncheck to avoid missing exclusive offers', no: 'No Thanks, Continue with Free Download' }[k]; return v ? s.replace('{n}', v) : s; }
  Open.el('p', '', win, en('opt'));
  var hd = Open.el('button', 'du-hd', win, '🔥 ' + en('best'));
  var lab = Open.el('label', '', win), tick = Open.el('input', '', lab); tick.type = 'checkbox'; tick.checked = true; Open.el('span', '', lab, en('off'));
  var free = Open.el('button', 'du-free', win, en('no'));
  var again = Open.el('button', 'du-again', box), at = 'ask';
  say.setAttribute('role', 'status');
  function roll() { count.textContent = '🔥 ' + en('count', Math.floor(Math.random() * 90000 + 10000)); }
  function go(k) { at = k; draw(); }
  function draw() {
    say.textContent = w(at); again.textContent = w('again'); again.style.visibility = at === 'ask' ? 'hidden' : 'visible';
    win.classList.toggle('is-shut', at === 'free'); count.classList.toggle('is-lit', at === 'free');
  }
  hd.addEventListener('click', function () { go('hd'); });
  tick.addEventListener('change', function () { go('tick'); });
  free.addEventListener('click', function () { go('free'); again.focus({ preventScroll: true }); });
  again.addEventListener('click', function () { tick.checked = true; go('ask'); hd.focus({ preventScroll: true }); });
  roll(); setInterval(roll, 5000); Open.on(draw);
})();
