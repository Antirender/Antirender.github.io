/* Opening of Jiaran: The Movie (23 December 2026).
   0 to 32 s: the trailer itself, with sound. After that: one still for each shot, chosen by dragging the strip.
   Shots 57 to 63 are the ending; the strip covers them and no still of them is on the site.
   FR holds the length of every shot in frames, 30 to a second, as in the shot list. */
(function () {
  var box = document.querySelector('.mv'); if (!box || !window.Open) return;
  var FR = [60,55,50,75,120,90,90,90,120,60,150,105,90,75,105,75,105,90,75,90,75,60,75,75,75,90,75,90,75,75,90,75,75,120,90,75,90,90,135,75,75,75,60,105,90,90,75,75,105,75,105,75,90,90,90,75,165,105,135,105,90,90,105,120,90,90,195,60];
  var LEN = 205, LIVE = 32, SHUT = [173.5, 196.5];
  var SC = [[0,'rain'],[8,'mind'],[18,'fire'],[27,'title'],[32,'city'],[41,'ava'],[56,'search'],[71,'block'],[84.5,'fight'],[112.5,'roof'],[136.5,'face'],[154.5,'last'],[173.5,'shut'],[196.5,'end']];
  var w = Open.words({
    en: { play: 'Play', pause: 'Pause', on: 'Sound on', off: 'Sound off', pos: 'Position in the trailer', hint: 'The part over the white line plays. Drag the strip to see the rest in stills.',
      rain: 'Rain|Jiaran runs down an empty street.', mind: 'Sea of mind|She sinks past pieces of her own streams.', fire: 'Fire|The servers behind her are burning.', title: 'Title|Gold pieces gather into the name, and a punch breaks it.', city: 'City|Every screen shows the same smile.', ava: 'Xiangwan|She watches from the control room: “The sixty third time, Jiaran.”', search: 'Search|A red light stops on Jiaran’s bow.', block: 'Road block|A heavy robot lands in front of her.', fight: 'Fighting back|She stops running and catches the fist.', roof: 'Rooftops|The hunters climb the wall after her.', face: 'Face to face|Xiangwan holds out a hand: “Come back.”', last: 'Control room|Jiaran comes in through the screen.', shut: 'The ending|It stays in the film.', end: 'End card|In cinemas in 2035.' },
    zh: { play: '播放', pause: '暂停', on: '开声音', off: '关声音', pos: '在预告片里的位置', hint: '白线上面的一段可以播放。拖动色带，看后面的静帧。',
      rain: '雨夜|嘉然在空无一人的街上跑。', mind: '意识之海|她往下沉，身边飘着自己直播的碎片。', fire: '火海|身后的服务器机柜在燃烧。', title: '片名|金色碎块聚成片名，又被一拳打碎。', city: '城市|每一块屏幕上都是同一张笑脸。', ava: '向晚登场|她在主控室里看着：“第六十三次了，嘉然。”', search: '搜捕|红光停在嘉然的蝴蝶结上。', block: '堵路|重装型落在她面前。', fight: '反击|她停下来，接住了那一拳。', roof: '屋顶|猎手型贴着外墙追上来。', face: '对峙|向晚伸出手：“回来吧。”', last: '决战|嘉然撞碎屏幕，冲进主控室。', shut: '结局|留在正片里。', end: '片尾|2035 年上映。' },
    tw: { play: '播放', pause: '暫停', on: '開聲音', off: '關聲音', pos: '在預告片裡的位置', hint: '白線上面的一段可以播放。拖動色帶，看後面的靜態畫面。',
      rain: '雨夜|嘉然在空無一人的街上跑。', mind: '意識之海|她往下沉，身邊飄著自己直播的碎片。', fire: '火海|身後的伺服器機櫃在燃燒。', title: '片名|金色碎塊聚成片名，又被一拳打碎。', city: '城市|每一塊螢幕上都是同一張笑臉。', ava: '向晚登場|她在主控室裡看著：「第六十三次了，嘉然。」', search: '搜捕|紅光停在嘉然的蝴蝶結上。', block: '堵路|重裝型落在她面前。', fight: '反擊|她停下來，接住了那一拳。', roof: '屋頂|獵手型貼著外牆追上來。', face: '對峙|向晚伸出手：「回來吧。」', last: '決戰|嘉然撞碎螢幕，衝進主控室。', shut: '結局|留在正片裡。', end: '片尾|2035 年上映。' },
    ja: { play: '再生', pause: '一時停止', on: '音を出す', off: '音を消す', pos: '予告編の中の位置', hint: '白い線の上の部分は再生できます。帯をドラッグすると、続きを静止画で見られます。',
      rain: '雨の夜|嘉然が誰もいない通りを走る。', mind: '意識の海|自分の配信のかけらが漂う中を沈んでいく。', fire: '火の海|背後でサーバーラックが燃えている。', title: 'タイトル|金のかけらが題名になり、こぶしで砕かれる。', city: '街|どの画面にも同じ笑顔が映っている。', ava: '向晚|管制室から見ている。「63 回目だね、嘉然」', search: '捜索|赤い光が嘉然のリボンで止まる。', block: '封鎖|重装型が目の前に落ちてくる。', fight: '反撃|走るのをやめ、そのこぶしを受け止める。', roof: '屋上|ハンター型が壁を登って追ってくる。', face: '対峙|向晚が手を差し出す。「戻っておいで」', last: '決戦|嘉然が画面を破り、管制室に飛び込む。', shut: '結末|本編に残してあります。', end: 'エンドカード|2035 年公開。' },
    fr: { play: 'Lire', pause: 'Pause', on: 'Activer le son', off: 'Couper le son', pos: 'Position dans la bande-annonce', hint: 'La partie au-dessus du trait blanc se lit. Faites glisser la bande pour voir la suite en images fixes.',
      rain: 'La pluie|Jiaran court dans une rue déserte.', mind: 'La mer de l’esprit|Elle coule parmi des éclats de ses propres lives.', fire: 'Le feu|Derrière elle, les serveurs brûlent.', title: 'Le titre|Des éclats dorés forment le titre, qu’un coup de poing brise.', city: 'La ville|Tous les écrans montrent le même sourire.', ava: 'Xiangwan|Elle observe depuis la salle de contrôle : « La soixante-troisième fois, Jiaran. »', search: 'La traque|Une lumière rouge s’arrête sur le nœud de Jiaran.', block: 'Le barrage|Un robot lourd atterrit devant elle.', fight: 'La riposte|Elle cesse de courir et arrête le poing.', roof: 'Les toits|Les chasseurs grimpent le mur derrière elle.', face: 'Face à face|Xiangwan tend la main : « Reviens. »', last: 'La salle de contrôle|Jiaran entre en brisant l’écran.', shut: 'La fin|Elle reste dans le film.', end: 'Carton de fin|Au cinéma en 2035.' },
    de: { play: 'Abspielen', pause: 'Pause', on: 'Ton an', off: 'Ton aus', pos: 'Stelle im Trailer', hint: 'Der Teil über der weißen Linie läuft als Film. Der Rest zeigt Standbilder, wenn man am Streifen zieht.',
      rain: 'Regen|Jiaran rennt durch eine leere Straße.', mind: 'Meer der Gedanken|Sie sinkt vorbei an Scherben ihrer eigenen Streams.', fire: 'Feuer|Hinter ihr brennen die Server.', title: 'Titel|Goldene Stücke fügen sich zum Titel, ein Faustschlag zerbricht ihn.', city: 'Stadt|Auf jedem Bildschirm dasselbe Lächeln.', ava: 'Xiangwan|Sie sieht aus dem Kontrollraum zu: „Das dreiundsechzigste Mal, Jiaran.“', search: 'Suche|Ein rotes Licht bleibt auf Jiarans Schleife stehen.', block: 'Straßensperre|Ein schwerer Roboter landet vor ihr.', fight: 'Gegenwehr|Sie bleibt stehen und fängt die Faust.', roof: 'Dächer|Die Jäger klettern ihr an der Wand nach.', face: 'Auge in Auge|Xiangwan streckt die Hand aus: „Komm zurück.“', last: 'Kontrollraum|Jiaran kommt durch den Bildschirm.', shut: 'Das Ende|Es bleibt im Film.', end: 'Schlusskarte|Im Kino 2035.' }
  });
  var AT = []; FR.reduce(function (t, f) { AT.push(t / 30); return t + f; }, 0);

  /* ---- build ---- */
  var screen = box.querySelector('.mv-screen'), v = screen.querySelector('video');
  v.removeAttribute('controls'); v.removeAttribute('src');
  var im = Open.el('img', '', screen); im.alt = ''; im.width = 1200; im.height = 675; im.decoding = 'async';
  var bar = Open.el('div', 'mv-bar', box), bPlay = Open.el('button', '', bar), bSound = Open.el('button', '', bar), time = Open.el('span', 'mv-time', bar);
  var strip = Open.el('div', 'mv-strip', box); Open.el('span', 'mv-live', strip); Open.el('span', 'mv-shut', strip);
  var rng = Open.el('input', '', strip); rng.type = 'range'; rng.min = 0; rng.max = LEN; rng.step = 1; rng.value = 0;
  var head = Open.el('span', 'mv-head', strip);
  var line = Open.el('p', 'mv-line', box), nm = Open.el('b', '', line), tx = Open.el('span', '', line), hint = Open.el('p', 'op-hint', box);

  /* ---- state ---- */
  var t = 0, mode = 'film', drag = false, held = false, scene = '', ready = false, want = '', raf = 0;
  var saver = !!(navigator.connection && navigator.connection.saveData), auto = !Open.still && !saver;
  function clock(s) { s = Math.floor(s); return Math.floor(s / 60) + ':' + ('0' + s % 60).slice(-2); }
  function at(list, s) { var k = 0; while (k + 1 < list.length && list[k + 1] <= s + 1e-6) k++; return k; }
  function file(s) {
    if (s >= SHUT[0] && s < SHUT[1]) return 'jiaran-movie/s/11.webp';   /* the title card stands in for the ending */
    var k = at(AT, s) + 1; return 'jiaran-movie/s/' + (k > 66 ? 'end' : ('0' + k).slice(-2)) + '.webp';
  }
  function still(s) {
    var f = file(s); if (f === want) { screen.classList.add('still'); return; }
    want = f; var n = new Image(); n.onload = function () { if (want === f && mode === 'still') { im.src = f; screen.classList.add('still'); } }; n.src = f;
  }
  var all = false;
  function fetchAll() { if (all || saver) return; all = true; var q = AT.map(function (a) { return file(a); }).filter(function (f, k, l) { return l.indexOf(f) === k; }), n = 0; function next() { if (n >= q.length) return; var i = new Image(); i.onload = i.onerror = next; i.src = q[n++]; } next(); next(); next(); }
  function draw() {
    box.style.setProperty('--p', (t / LEN).toFixed(5)); time.textContent = clock(t) + ' / ' + clock(LEN);
    var s = SC[at(SC.map(function (x) { return x[0]; }), t)][1];
    if (s !== scene) { scene = s; var p = w(s).split('|'); nm.textContent = p[0]; tx.textContent = p[1]; }
    rng.value = Math.round(t); rng.setAttribute('aria-valuetext', clock(t) + ', ' + nm.textContent);
  }
  function names() {
    bPlay.textContent = w(!v.paused ? 'pause' : 'play'); bSound.textContent = w(v.muted ? 'on' : 'off');
  }
  function load() { if (ready) return; ready = true; v.preload = 'auto'; v.src = 'jiaran-movie/open-' + (screen.clientWidth * Math.min(window.devicePixelRatio || 1, 2) > 900 ? '720' : '480') + '.mp4'; }
  function film(s) { load(); mode = 'film'; want = ''; if (s != null) { try { v.currentTime = s; } catch (e) {} } var p = v.play(); if (p && p.catch) p.catch(names); }
  function show() { if (!v.paused) v.pause(); mode = 'still'; still(t); }
  function tick() { if (mode === 'film' && !v.paused) { t = Math.min(v.currentTime, LIVE - .01); draw(); raf = requestAnimationFrame(tick); } }

  v.addEventListener('playing', function () { screen.classList.remove('still'); cancelAnimationFrame(raf); tick(); names(); });
  v.addEventListener('pause', names); v.addEventListener('volumechange', names);
  v.addEventListener('ended', function () { t = LIVE; held = true; show(); draw(); names(); });
  v.addEventListener('click', function () { bPlay.click(); });
  bPlay.addEventListener('click', function () { if (!v.paused) { held = true; v.pause(); } else { held = false; film(t >= LIVE || v.ended ? 0 : mode === 'still' ? t : null); } });
  bSound.addEventListener('click', function () { v.muted = !v.muted; if (!v.muted && v.paused) { held = false; film(t >= LIVE || v.ended ? 0 : mode === 'still' ? t : null); } });

  /* ---- the strip ---- */
  function to(x) { var r = strip.getBoundingClientRect(); t = Open.clamp((x - r.left) / r.width, 0, .9999) * LEN; show(); draw(); }
  function drop() { if (!drag) return; drag = false; if (t < LIVE && !held) film(t); names(); }
  strip.addEventListener('pointerenter', fetchAll);
  strip.addEventListener('pointerdown', function (e) { if (e.button) return; drag = true; held = held && v.paused; fetchAll(); try { strip.setPointerCapture(e.pointerId); } catch (x) {} to(e.clientX); });
  strip.addEventListener('pointermove', function (e) { if (drag) to(e.clientX); });
  strip.addEventListener('pointerup', drop); strip.addEventListener('pointercancel', drop);
  rng.addEventListener('focus', fetchAll);
  rng.addEventListener('input', function () { held = true; t = Math.min(+rng.value, LEN - .01); show(); draw(); });

  /* ---- plays without sound while it is on the screen ---- */
  if ('IntersectionObserver' in window) new IntersectionObserver(function (e) {
    var on = e[0].intersectionRatio > .4;
    if (on && auto && !held && mode === 'film' && v.paused) film(); else if (!on && !v.paused) v.pause();
  }, { threshold: [0, .4, .7] }).observe(screen);
  Open.on(function () { scene = ''; hint.textContent = w('hint'); rng.setAttribute('aria-label', w('pos')); draw(); names(); });

  /* ---- chapter Sound: five cuts, each with its own sound ---- */
  var cue = document.querySelector('.mv-cues'); if (!cue) return;
  var cv = cue.querySelector('video'), bs = [].slice.call(cue.querySelectorAll('button')), now = null;
  cv.removeAttribute('controls');
  function mark() { bs.forEach(function (b) { var on = b === now && !cv.paused; b.setAttribute('aria-pressed', on ? 'true' : 'false'); if (b !== now) b.style.setProperty('--q', 0); }); }
  function pick(b) {
    if (b === now && !cv.paused) { cv.pause(); return; }
    if (!v.paused) { held = true; v.pause(); }
    if (b !== now) { now = b; cv.poster = 'jiaran-movie/s/' + b.getAttribute('data-still') + '.webp'; cv.src = 'jiaran-movie/cue-' + b.getAttribute('data-cue') + '.mp4'; }
    else if (cv.ended) cv.currentTime = 0;
    var p = cv.play(); if (p && p.catch) p.catch(mark);
  }
  bs.forEach(function (b) { b.addEventListener('click', function () { pick(b); }); });
  cv.addEventListener('click', function () { pick(now || bs[0]); });
  cv.addEventListener('timeupdate', function () { if (now && cv.duration) now.style.setProperty('--q', (cv.currentTime / cv.duration).toFixed(3)); });
  ['play', 'pause', 'ended'].forEach(function (n) { cv.addEventListener(n, mark); });
  v.addEventListener('play', function () { if (!v.muted && !cv.paused) cv.pause(); });
  if ('IntersectionObserver' in window) new IntersectionObserver(function (e) { if (!e[0].isIntersecting && !cv.paused) cv.pause(); }).observe(cue);
  mark();
})();
