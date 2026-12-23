/* Floating player for four songs: Dear Deer, September Oath, I'm fine if You're Mine, T.T.
   It appears on every page whose <html> has data-music-mode, and it never starts by itself:
   nothing plays and no audio downloads until someone presses play on the disc.
   Volume is a loudness scale that starts at 30%. Each halving of loudness is -10 dB, so a level p
   plays at 10*log2(p) dB: 30% is about -17 dB, an amplitude of 0.135.
   While a song plays the panel stays open; a pause folds it back into the disc.
   During one visit a song the listener started carries on to the next page from the same position,
   with a short fade in. If the browser blocks that, the player stays paused until the next press.
   The volume level is remembered on this device. */
(function () {
  if (!document.documentElement.hasAttribute('data-music-mode')) return;

  var TRACKS = [
    { title: 'Dear Deer', src: 'assets/audio/DearDeer.m4a', id: '1x9cwZclgWFJTPFpwgvHFd', seconds: 203 },
    { title: 'September Oath', src: 'assets/audio/SeptemberOath.m4a', id: '6lwfu8koKFhQXWRrKs7wYO', seconds: 228 },
    { title: 'I’m fine if You’re Mine', src: 'assets/audio/ImFineIfYoureMine.m4a', id: '6RBtBXukNVfRCsReW6CzhI', seconds: 199 },
    { title: 'T.T', src: 'assets/audio/TT.m4a', id: '1c75fmmHDbCGNg96YtraxE', seconds: 197 }
  ];
  var KEY = 'siteMusic';
  var LEVEL_KEY = 'siteMusicLevel';
  var DEFAULT_LEVEL = 0.3;
  var FADE_MS = 1500;
  var ICON = {
    play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M8 5.5v13l11-6.5z"/></svg>',
    pause: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>',
    next: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M6 5.5v13l9-6.5zM16 5h2.5v14H16z"/></svg>',
    volume: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M4 9.5h4l5-4v13l-5-4H4z"/><path fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" d="M16 9a4 4 0 0 1 0 6"/></svg>'
  };
  var TEXT = {
    en: { hint: 'Listen while you browse', playing: 'Now playing', paused: 'Paused', play: 'Play {t}', pause: 'Pause {t}', next: 'Next song', volume: 'Volume', spotify: 'Open {t} on Spotify', region: 'Music player' },
    'zh-CN': { hint: '边看边听', playing: '正在播放', paused: '已暂停', play: '播放 {t}', pause: '暂停 {t}', next: '下一首', volume: '音量', spotify: '在 Spotify 打开 {t}', region: '音乐播放器' },
    'zh-TW': { hint: '邊看邊聽', playing: '正在播放', paused: '已暫停', play: '播放 {t}', pause: '暫停 {t}', next: '下一首', volume: '音量', spotify: '在 Spotify 開啟 {t}', region: '音樂播放器' },
    ja: { hint: '見ながら聴けます', playing: '再生中', paused: '一時停止中', play: '{t} を再生', pause: '{t} を一時停止', next: '次の曲', volume: '音量', spotify: 'Spotify で {t} を開く', region: '音楽プレーヤー' },
    fr: { hint: 'À écouter en naviguant', playing: 'En lecture', paused: 'En pause', play: 'Lire {t}', pause: 'Mettre {t} en pause', next: 'Morceau suivant', volume: 'Volume', spotify: 'Ouvrir {t} sur Spotify', region: 'Lecteur de musique' },
    de: { hint: 'Beim Stöbern hören', playing: 'Läuft gerade', paused: 'Pausiert', play: '{t} abspielen', pause: '{t} pausieren', next: 'Nächster Song', volume: 'Lautstärke', spotify: '{t} auf Spotify öffnen', region: 'Musikplayer' }
  };

  /* Loudness level 0..1 to amplitude: 10^(10*log2(p)/20) = p^(log2(10)/2), about p^1.66 */
  function gainFor(p) { return p <= 0.005 ? 0 : Math.min(1, Math.pow(p, Math.log(10) / Math.LN2 / 2)); }

  function read() { try { return JSON.parse(sessionStorage.getItem(KEY)) || {}; } catch (_) { return {}; } }
  /* { i: song, t: seconds, on: the listener had it playing when the last page closed } */
  var saved = read();
  function save() { try { sessionStorage.setItem(KEY, JSON.stringify(saved)); } catch (_) {} }
  var level = DEFAULT_LEVEL;
  try { var stored = parseFloat(localStorage.getItem(LEVEL_KEY)); if (stored >= 0 && stored <= 1) level = stored; } catch (_) {}

  var index = saved.i >= 0 && saved.i < TRACKS.length ? saved.i : 0;
  function track() { return TRACKS[index]; }

  var root = document.createElement('aside');
  root.className = 'music-player';
  root.id = 'siteMusicPlayer';
  root.innerHTML =
    '<div class="mp-panel">' +
      '<span class="mp-meta"><span class="mp-status" aria-live="polite"></span><span class="mp-time"></span></span>' +
      '<strong class="mp-title"></strong>' +
      '<span class="mp-credit"><span data-i18n="art.credit">Cover art by </span><a href="https://tataqwq233.carrd.co" target="_blank" rel="noopener" data-i18n="art.name">TaTa (tataqwq233) ↗</a></span>' +
    '</div>' +
    '<div class="mp-controls">' +
      '<button class="mp-next" type="button">' + ICON.next + '</button>' +
      '<label class="mp-vol">' + ICON.volume + '<input type="range" min="0" max="100" step="1"></label>' +
      '<a class="mp-link" target="_blank" rel="noopener">Spotify ↗</a>' +
    '</div>' +
    '<button class="mp-disc" type="button"><img alt="" width="120" height="120"><span class="mp-icon"></span></button>' +
    '<audio></audio>';
  document.body.appendChild(root);

  var audio = root.querySelector('audio');
  var disc = root.querySelector('.mp-disc');
  var cover = disc.querySelector('img');
  var icon = root.querySelector('.mp-icon');
  var statusEl = root.querySelector('.mp-status');
  var timeEl = root.querySelector('.mp-time');
  var titleEl = root.querySelector('.mp-title');
  var nextBtn = root.querySelector('.mp-next');
  var slider = root.querySelector('.mp-vol input');
  var link = root.querySelector('.mp-link');
  var select = document.querySelector('.lang-sel');

  /* iPhone and iPad ignore audio.volume: the hardware buttons set the level there. */
  var canVolume = (function () { try { var a = document.createElement('audio'); a.volume = 0.5; return Math.abs(a.volume - 0.5) < 0.01; } catch (_) { return false; } })();
  if (!canVolume) root.classList.add('no-volume');

  var fadeFrame = null;
  var lastSave = 0;

  function text() { return TEXT[select && select.value] || TEXT.en; }
  function fill(s, t) { return s.replace('{t}', t.title); }

  function setTrack(i, keepTime) {
    index = (i + TRACKS.length) % TRACKS.length;
    var t = track();
    audio.src = t.src;
    cover.src = 'image/tracks/' + t.id + '.webp';
    link.href = 'https://open.spotify.com/track/' + t.id;
    titleEl.textContent = t.title;
    saved.i = index;
    if (!keepTime) saved.t = 0;
    save();
  }

  function renderTime() {
    var total = audio.duration > 0 && isFinite(audio.duration) ? audio.duration : track().seconds;
    var left = Math.max(0, Math.ceil(total - audio.currentTime));
    timeEl.textContent = Math.floor(left / 60) + ':' + ('0' + (left % 60)).slice(-2);
  }
  /* While music plays the panel stays open ("Now playing"); after a pause it shows "Paused"
     for a moment, then folds back into the disc. The short wait also keeps the panel still
     between two songs, when the player is paused for an instant. */
  var collapseTimer = null;
  function setExpanded(on) {
    if (on) {
      clearTimeout(collapseTimer);
      collapseTimer = null;
      root.classList.add('is-expanded');
      return;
    }
    if (!root.classList.contains('is-expanded') || collapseTimer) return;
    collapseTimer = setTimeout(function () {
      collapseTimer = null;
      if (audio.paused) root.classList.remove('is-expanded');
    }, 1200);
  }
  function render() {
    var t = text(), tr = track();
    var audible = !audio.paused;
    setExpanded(audible);
    root.classList.toggle('is-playing', audible);
    root.setAttribute('aria-label', t.region);
    statusEl.textContent = audible ? t.playing : t.paused;
    disc.setAttribute('aria-label', fill(audible ? t.pause : t.play, tr));
    var want = audible ? 'pause' : 'play';
    if (icon.getAttribute('data-icon') !== want) { icon.innerHTML = ICON[want]; icon.setAttribute('data-icon', want); }
    nextBtn.setAttribute('aria-label', t.next);
    slider.setAttribute('aria-label', t.volume);
    link.setAttribute('aria-label', fill(t.spotify, tr));
    renderTime();
  }

  function stopFade() { if (fadeFrame) cancelAnimationFrame(fadeFrame); fadeFrame = null; }
  function fadeIn() {
    stopFade();
    if (!canVolume) return;
    var startAt = performance.now();
    audio.volume = 0;
    (function step(now) {
      var k = Math.min(1, (now - startAt) / FADE_MS);
      audio.volume = gainFor(level) * k;
      fadeFrame = k < 1 ? requestAnimationFrame(step) : null;
    })(startAt);
  }

  /* Play with a short fade in. Called from a press, at the end of a song, or to carry on
     a song the listener started on the last page. A blocked start leaves the player paused. */
  function play() {
    if (canVolume) audio.volume = 0;
    audio.muted = false;
    var p = audio.play();
    (p && p.then ? p : Promise.resolve()).then(function () {
      fadeIn();
      if (channel) channel.postMessage('playing');
      render();
    }).catch(function () {
      if (canVolume) audio.volume = gainFor(level);
      render();
    });
  }
  function pause() {
    stopFade();
    audio.pause();
    saved.on = false;
    save();
    render();
  }

  function carryOn() {
    if (!saved.on) return;
    if (document.hidden) {
      document.addEventListener('visibilitychange', function again() {
        if (document.hidden) return;
        document.removeEventListener('visibilitychange', again);
        carryOn();
      });
      return;
    }
    play();
  }

  disc.addEventListener('click', function () {
    if (audio.paused) play(); else pause();
  });
  nextBtn.addEventListener('click', function () {
    var wasPlaying = !audio.paused;
    setTrack(index + 1, false);
    if (wasPlaying) play(); else render();
  });
  slider.value = Math.round(level * 100);
  slider.addEventListener('input', function () {
    level = slider.value / 100;
    try { localStorage.setItem(LEVEL_KEY, String(level)); } catch (_) {}
    if (!fadeFrame && canVolume) audio.volume = gainFor(level);
  });
  /* A Spotify track on the page would play over this one. */
  document.addEventListener('click', function (e) {
    if (!audio.paused && e.target.closest && e.target.closest('[data-embed]')) pause();
  }, true);
  /* Same for a video with sound, such as the showreel. */
  document.addEventListener('play', function (e) {
    var v = e.target;
    if (v !== audio && v.tagName === 'VIDEO' && !v.muted && !audio.paused) pause();
  }, true);
  /* A muted video that loops on its own counts once its sound is turned on. */
  document.addEventListener('volumechange', function (e) {
    var v = e.target;
    if (v !== audio && v.tagName === 'VIDEO' && !v.muted && !v.paused && !audio.paused) pause();
  }, true);

  /* Only one tab plays at a time. */
  var channel = null;
  try {
    channel = new BroadcastChannel(KEY);
    channel.onmessage = function () { stopFade(); audio.pause(); render(); };
  } catch (_) {}

  audio.addEventListener('play', render);
  audio.addEventListener('pause', render);
  audio.addEventListener('ended', function () {
    setTrack(index + 1, false);
    play();
  });
  audio.addEventListener('loadedmetadata', function () {
    if (saved.t && audio.currentTime < 0.5) audio.currentTime = saved.t;
    renderTime();
  });
  audio.addEventListener('timeupdate', function () {
    renderTime();
    var now = Date.now();
    if (now - lastSave > 1000 && audio.currentTime > 0) {
      lastSave = now;
      saved.t = audio.currentTime;
      save();
    }
  });
  window.addEventListener('pagehide', function () {
    if (audio.currentTime > 0) saved.t = audio.currentTime;
    saved.on = !audio.paused;
    save();
  });
  /* Back and forward can restore this page from memory. */
  window.addEventListener('pageshow', function (e) {
    if (!e.persisted) return;
    saved = read();
    if (saved.t) audio.currentTime = saved.t;
    if (saved.on) carryOn(); else audio.pause();
    render();
  });
  if (select) select.addEventListener('change', render);

  audio.loop = false;
  if (canVolume) audio.volume = gainFor(level);
  /* Nothing downloads until someone presses play, unless a song is carrying on from the last page. */
  audio.preload = saved.on ? 'auto' : 'none';
  setTrack(index, true);
  if (saved.t) audio.currentTime = saved.t;

  /* First the player asks for attention, then it gets out of the way. On the first page of a
     visit the disc hops (until 23 December 2026 the whole bar opened for four seconds and covered the page). Once the visitor scrolls down it tucks into
     the right edge, with only a sliver of the disc showing; scrolling back up or reaching the top
     brings it out again. A tap on the tucked disc only brings it out, the next tap plays. */
  var HINT_KEY = 'siteMusicHint';
  function tuck(on) { root.classList.toggle('is-tucked', on); }
  var hinted = false;
  try { hinted = sessionStorage.getItem(HINT_KEY) === '1'; } catch (_) {}
  if (!hinted && !saved.on) {
    setTimeout(function () {
      if (!audio.paused || root.classList.contains('is-tucked')) return;
      try { sessionStorage.setItem(HINT_KEY, '1'); } catch (_) {}
      // root.classList.add('is-open', 'is-hint');
      // statusEl.textContent = text().hint;
      root.classList.add('is-hint');
      setTimeout(function () { root.classList.remove('is-open', 'is-hint'); render(); }, 4000);
    }, 1600);
  }
  var lastY = window.scrollY, run = 0;
  window.addEventListener('scroll', function () {
    var y = window.scrollY, d = y - lastY;
    lastY = y;
    if (y < 120) { run = 0; tuck(false); return; }
    run = (d > 0) === (run > 0) ? run + d : d;
    if (run > 60 && !root.matches(':hover') && !root.contains(document.activeElement)) {
      root.classList.remove('is-open', 'is-hint');
      tuck(true);
    } else if (run < -160) tuck(false);
  }, { passive: true });
  root.addEventListener('click', function (e) {
    if (!root.classList.contains('is-tucked')) return;
    e.preventDefault(); e.stopPropagation();
    tuck(false);
  }, true);
  root.addEventListener('mouseenter', function () { tuck(false); });
  root.addEventListener('focusin', function () { tuck(false); });

  render();
  if (window.siteI18n) window.siteI18n.refresh();
  carryOn();
})();
