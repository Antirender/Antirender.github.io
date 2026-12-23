/* QuickPick, the opening: the app's own four lists (DESN18654V3/js/main.js). The app fetches a photo for each answer; here the
   answer comes with the symbol the app puts next to its name, so no request is made and the counter only shows what one would cost. */
(function () {
  var stage = document.querySelector('.qp-in'); if (!stage || !window.Open) return;
  var L = ['en', 'zh', 'tw', 'ja', 'fr', 'de'];
  var KEYS = [['Food', '吃什么', '吃什麼', '食べる', 'Manger', 'Essen'], ['Drink', '喝什么', '喝什麼', '飲む', 'Boire', 'Trinken'], ['Dessert', '甜点', '甜點', 'デザート', 'Dessert', 'Dessert'], ['Entertainment', '玩什么', '玩什麼', '遊ぶ', 'Sortir', 'Freizeit']];
  var LIST = [
    [['🍕', 'Pizza', '披萨', '披薩', 'ピザ', 'Pizza', 'Pizza'], ['🍣', 'Sushi', '寿司', '壽司', '寿司', 'Sushis', 'Sushi'], ['🌮', 'Tacos', '塔可', '塔可', 'タコス', 'Tacos', 'Tacos'], ['🍔', 'Burger', '汉堡', '漢堡', 'ハンバーガー', 'Burger', 'Burger'], ['🍝', 'Pasta', '意面', '義大利麵', 'パスタ', 'Pâtes', 'Pasta'], ['🥗', 'Salad', '沙拉', '沙拉', 'サラダ', 'Salade', 'Salat']],
    [['☕', 'Coffee', '咖啡', '咖啡', 'コーヒー', 'Café', 'Kaffee'], ['🍵', 'Tea', '茶', '茶', 'お茶', 'Thé', 'Tee'], ['🥤', 'Soda', '汽水', '汽水', 'ソーダ', 'Soda', 'Limo'], ['🍹', 'Smoothie', '果昔', '果昔', 'スムージー', 'Smoothie', 'Smoothie'], ['🥛', 'Milkshake', '奶昔', '奶昔', 'ミルクシェイク', 'Milk-shake', 'Milchshake'], ['💧', 'Water', '水', '水', '水', 'Eau', 'Wasser']],
    [['🍨', 'Ice Cream', '冰淇淋', '冰淇淋', 'アイスクリーム', 'Glace', 'Eis'], ['🎂', 'Cake', '蛋糕', '蛋糕', 'ケーキ', 'Gâteau', 'Kuchen'], ['🍫', 'Brownie', '布朗尼', '布朗尼', 'ブラウニー', 'Brownie', 'Brownie'], ['🍪', 'Cookies', '曲奇', '餅乾', 'クッキー', 'Cookies', 'Kekse'], ['🧁', 'Cupcake', '纸杯蛋糕', '杯子蛋糕', 'カップケーキ', 'Cupcake', 'Cupcake'], ['🥧', 'Tart', '水果挞', '水果塔', 'タルト', 'Tarte', 'Tarte']],
    [['🎬', 'Watch a movie', '看场电影', '看場電影', '映画を見る', 'Voir un film', 'Film schauen'], ['🚶', 'Go for a walk', '出门走走', '出門走走', '散歩に行く', 'Se promener', 'Spazieren gehen'], ['🎮', 'Play a game', '玩个游戏', '玩個遊戲', 'ゲームをする', 'Jouer', 'Etwas spielen'], ['🏛️', 'Visit a museum', '逛博物馆', '逛博物館', '博物館へ行く', 'Aller au musée', 'Ins Museum gehen'], ['🎤', 'Attend a concert', '听演唱会', '聽演唱會', 'コンサートへ行く', 'Aller au concert', 'Ins Konzert gehen'], ['🎳', 'Bowling', '打保龄球', '打保齡球', 'ボウリング', 'Bowling', 'Bowling']]];
  var w = Open.words({
    en: { start: 'What should we choose for you?', left: '{n} of 50 photo requests left this hour', none: 'The 50 requests are used up. The app would wait for the next hour here.', load: 'Choosing your perfect match...' },
    zh: { start: '要替你决定什么？', left: '这个小时还能请求 {n} 张照片（共 50 张）', none: '50 次用完了，应用到这里要等下一个小时。', load: '正在替你选……' },
    tw: { start: '要替你決定什麼？', left: '這個小時還能請求 {n} 張照片（共 50 張）', none: '50 次用完了，應用到這裡要等下一個小時。', load: '正在替你選……' },
    ja: { start: '何を選びましょうか？', left: 'この 1 時間に使える写真リクエスト：残り {n} / 50', none: '50 回を使い切りました。アプリはここで次の 1 時間を待ちます。', load: '選んでいます…' },
    fr: { start: 'Que faut-il choisir pour vous ?', left: 'Encore {n} requêtes photo sur 50 cette heure-ci', none: 'Les 50 requêtes sont épuisées. L’appli attendrait ici l’heure suivante.', load: 'Un instant…' },
    de: { start: 'Was soll gewählt werden?', left: 'Noch {n} von 50 Fotoanfragen in dieser Stunde', none: 'Die 50 Anfragen sind verbraucht. Hier würde die App auf die nächste Stunde warten.', load: 'Wird ausgewählt …' }
  });
  var keys = Open.el('div', 'qp-keys', stage), out = Open.el('div', 'qp-out', stage), face = Open.el('div', 'qp-face', out), name = Open.el('p', 'qp-name', out), left = Open.el('p', 'qp-left', out);
  face.setAttribute('aria-hidden', 'true'); name.setAttribute('role', 'status');
  var n = 50, cat = -1, item = null, busy = 0;
  var btn = KEYS.map(function (k, i) { var b = Open.el('button', '', keys); b.addEventListener('click', function () { pick(i); }); return b; });
  function pick(i) {
    if (!n || busy) return; n--; cat = i; busy = 1;
    var from = LIST[i].filter(function (x) { return x !== item; }); item = from[Math.floor(Math.random() * from.length)];
    out.classList.add('is-wait'); out.classList.remove('is-in'); draw();
    setTimeout(function () { busy = 0; out.classList.remove('is-wait'); out.classList.add('is-in'); draw(); }, Open.still ? 0 : 420);
  }
  function draw() {
    var l = L.indexOf(Open.lang());
    btn.forEach(function (b, i) { b.textContent = KEYS[i][l]; b.setAttribute('aria-pressed', i === cat ? 'true' : 'false'); });
    face.textContent = item ? item[0] : '🎲'; name.textContent = busy ? '' : item ? item[l + 1] : w('start');
    left.textContent = busy ? w('load') : n ? w('left', { n: n }) : w('none');
  }
  Open.on(draw);
})();
