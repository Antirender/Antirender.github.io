/* ===== Shared site behaviour: theme, i18n, header, reveal, filters ===== */
(function () {
  /* motion tokens from the stylesheet (--dur-1/2/3, --ease), with the same values as fallback */
  function tok(n) {
    var v = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--dur-' + n));
    return isNaN(v) ? [0, 150, 300, 600][n] : v * 1000;
  }
  function curve(name) {
    return getComputedStyle(document.documentElement).getPropertyValue(name || '--ease').trim() || 'cubic-bezier(.2,.7,.2,1)';
  }
  var root = document.documentElement;
  root.classList.add('js');

  /* ---- Theme ---- */
  var KEY = 'siteTheme';
  var btn = document.getElementById('themeToggle');
  function applyTheme(t, save) {
    root.setAttribute('data-theme', t);
    if (btn) btn.textContent = t === 'dark' ? '☀' : '☾';
    /* only a click on the button is remembered; otherwise the page follows the system setting */
    if (save) try { localStorage.setItem(KEY, t); } catch (_) {}
  }
  var saved; try { saved = localStorage.getItem(KEY); } catch (_) {}
  if (saved) applyTheme(saved);
  else if (window.matchMedia && window.matchMedia('(prefers-color-scheme:dark)').matches) applyTheme('dark');
  if (btn) btn.addEventListener('click', function () { applyTheme(root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark', true); });
  try {
    window.matchMedia('(prefers-color-scheme:dark)').addEventListener('change', function (e) {
      var s; try { s = localStorage.getItem(KEY); } catch (_) {}
      if (!s) applyTheme(e.matches ? 'dark' : 'light');
    });
  } catch (_) {}

  /* ---- Year ---- */
  document.querySelectorAll('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });

  /* ---- Header ---- */
  var header = document.getElementById('siteHeader');
  if (header) {
    var onScroll = function () { header.classList.toggle('scrolled', window.scrollY > 10); };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    /* the header is taller on a phone (the menu wraps to a second row) and in some languages;
       css/site.css reads --head-h so a link to a section stops below the header */
    var fitHead = function () { root.style.setProperty('--head-h', header.offsetHeight + 'px'); };
    fitHead();
    window.addEventListener('resize', fitHead);
    window.addEventListener('load', fitHead);
    document.querySelectorAll('.lang-sel').forEach(function (s) { s.addEventListener('change', function () { setTimeout(fitHead, 0); }); });
  }

  /* ---- A strip that sticks under the header (the work page filter) ----
     It needs the header's height, which changes with the screen width and the language;
     links to a section land below both. */
  var strip = document.querySelector('.filter-rail');
  if (strip && header) {
    var fitStrip = function () {
      var h = header.offsetHeight;
      root.style.setProperty('--head-h', h + 'px');
      root.style.scrollPaddingTop = (h + strip.offsetHeight + 8) + 'px';
    };
    fitStrip();
    window.addEventListener('resize', fitStrip);
    window.addEventListener('load', fitStrip);
    document.querySelectorAll('.lang-sel').forEach(function (s) { s.addEventListener('change', function () { setTimeout(fitStrip, 0); }); });
  }

  /* ---- Reveal ----
     Only what is on the first screen when the page opens fades up. Anything further down is shown at
     once (rv-now), so a fast scroll never lands on empty space; it still gets is-visible on the way in,
     which grows the short rule under a section title. */
  var items = document.querySelectorAll('.reveal');
  if (items.length && 'IntersectionObserver' in window) {
    var obs = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('is-visible'); obs.unobserve(e.target); } });
    /* a pixel on screen is enough: tall grids never reach a share of their own height */
    }, { threshold: 0, rootMargin: '0px 0px -8% 0px' });
    var fold = window.innerHeight;
    items.forEach(function (s) {
      if (s.getBoundingClientRect().top >= fold) s.classList.add('rv-now');
      obs.observe(s);
    });
  } else {
    items.forEach(function (s) { s.classList.add('is-visible'); });
  }

  /* ---- Folds of extra cards (.more-fold): the summary shows how many they hold ---- */
  document.querySelectorAll('.more-fold').forEach(function (d) {
    var n = d.querySelector('.fold-n');
    if (n) n.textContent = d.querySelectorAll('.card').length;
  });

  /* ---- Category filter chips ---- */
  document.querySelectorAll('[data-filter-group]').forEach(function (group) {
    var chips = group.querySelectorAll('.chip');
    var scope = document.querySelector(group.getAttribute('data-filter-group')) || document;
    var ready = false, pending = null;
    var still = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    var rail = group.closest('.filter-rail');
    /* once the strip is stuck under the header, a new filter starts from the top of the work,
       so a short result never leaves the visitor looking at the footer */
    function toTop() {
      var headH = header ? header.offsetHeight : 0;
      if (rail.getBoundingClientRect().top > headH + 1) return;
      var y = scope.getBoundingClientRect().top + window.scrollY - headH - rail.offsetHeight;
      if (y < window.scrollY) window.scrollTo({ top: Math.max(0, y), behavior: 'instant' });
    }
    /* on a narrow screen the strip scrolls sideways: bring the chosen chip to its middle */
    function centre(chip) {
      if (group.scrollWidth <= group.clientWidth) return;
      group.scrollTo({ left: chip.offsetLeft - (group.clientWidth - chip.offsetWidth) / 2, behavior: ready && !still ? 'smooth' : 'auto' });
    }
    function shown() {
      return Array.prototype.filter.call(scope.querySelectorAll('[data-cat]'), function (el) {
        return !el.classList.contains('is-hidden') && el.offsetParent;
      });
    }
    chips.forEach(function (chip) {
      chip.addEventListener('click', function () {
        var want = chip.getAttribute('data-filter');
        /* chips.forEach(function (c) { c.classList.toggle('active', c === chip); });  until December 2026 only the look changed */
        /* the chosen chip is pressed for screen readers too, like the Quick look and Full read buttons */
        chips.forEach(function (c) { c.classList.toggle('active', c === chip); c.setAttribute('aria-pressed', String(c === chip)); });
        if (rail) { if (ready) toTop(); centre(chip); }
        function keep(el) { return want === 'all' || (el.getAttribute('data-cat') || '').split(/\s+/).indexOf(want) !== -1; }
        /* cards that stay slide to their new place; cards that leave fade first; new ones fade in */
        var animate = ready && !still && !!Element.prototype.animate;
        if (pending) { clearTimeout(pending.t); pending.run(); }
        var before = new Map(), leaving = [];
        if (animate) shown().forEach(function (el) {
          before.set(el, el.getBoundingClientRect());
          if (!keep(el)) leaving.push(el);
        });
        function run() {
          pending = null;
          leaving.forEach(function (el) { el.style.opacity = ''; });
          apply();
          if (!animate) return;
          /* measure after the fold has re-counted, in the frame before paint */
          requestAnimationFrame(function () {
            shown().forEach(function (el) {
              var a = before.get(el), b = el.getBoundingClientRect();
              if (a) {
                var dx = a.left - b.left, dy = a.top - b.top;
                if (Math.abs(dx) > 1 || Math.abs(dy) > 1) el.animate([{ transform: 'translate(' + dx + 'px,' + dy + 'px)' }, { transform: 'none' }], { duration: tok(2), easing: curve() });
              } else if (b.bottom > 0 && b.top < innerHeight) {
                el.animate([{ opacity: 0, transform: 'scale(.96)' }, { opacity: 1, transform: 'none' }], { duration: tok(2), delay: tok(1), easing: curve(), fill: 'backwards' });
              }
            });
          });
        }
        if (animate && leaving.length) {
          leaving.forEach(function (el) {
            el.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'scale(.97)' }], { duration: tok(1), easing: curve('--ease-exit') });
            el.style.opacity = '0';
          });
          pending = { run: run, t: setTimeout(run, tok(1) + 20) };
        } else run();
      });
    });
    function apply() {
        var chip = group.querySelector('.chip.active');
        var want = chip ? chip.getAttribute('data-filter') : 'all';
        /* the filter lives in the address, so Back from a project returns to it */
        try {
          var u = new URL(location.href);
          if (want === 'all') u.searchParams.delete('cat'); else u.searchParams.set('cat', want);
          history.replaceState(history.state, '', u.pathname + u.search + u.hash);
        } catch (_) {}
        scope.querySelectorAll('[data-cat]').forEach(function (el) {
          var cats = (el.getAttribute('data-cat') || '').split(/\s+/);
          el.classList.toggle('is-hidden', want !== 'all' && cats.indexOf(want) === -1);
        });
        if (merge) merge(want);
        /* hide groups whose every child is now hidden */
        scope.querySelectorAll('[data-group]').forEach(function (g) {
          var visible = g.querySelectorAll('[data-cat]:not(.is-hidden)').length;
          g.classList.toggle('is-hidden', visible === 0);
        });
    }
    /* Work page (data-merge): All keeps the numbered sections; a filter takes every matching card
       out of its section into one list at the top, and All puts each card back where it was */
    var merge = null;
    if (scope.hasAttribute('data-merge')) {
      var cards = Array.prototype.slice.call(scope.querySelectorAll('.card-grid > .card[data-cat]'));
      var homes = cards.map(function (c) { return c.parentNode; });
      var box = document.createElement('section');
      box.className = 'section merged is-hidden';
      box.setAttribute('data-group', '');
      box.innerHTML = '<div class="wrap"><div class="card-grid card-grid--3"></div></div>';
      scope.insertBefore(box, scope.firstChild);
      var list = box.querySelector('.card-grid');
      merge = function (want) {
        scope.classList.toggle('is-filtered', want !== 'all');
        cards.forEach(function (c, i) {
          /* appending every card in its first order keeps both lists in that order */
          (want !== 'all' && !c.classList.contains('is-hidden') ? list : homes[i]).appendChild(c);
        });
      };
    }
    chips.forEach(function (c) { c.setAttribute('aria-pressed', String(c.classList.contains('active'))); });
    /* open with the filter named in the address, if any */
    var start = null;
    try { start = new URL(location.href).searchParams.get('cat'); } catch (_) {}
    if (start) chips.forEach(function (c) { if (c.getAttribute('data-filter') === start) c.click(); });
    ready = true;
  });

  /* ---- Version switcher (client work preview) ---- */
  var iframe = document.getElementById('cwPreview');
  if (iframe) {
    var label = document.getElementById('cwLabel');
    var vers = document.querySelectorAll('.version[data-src]');
    /* until December 2026 the whole card was a button with the Open link inside it:
    vers.forEach(function (v) {
      v.addEventListener('click', function (e) {
        if (e.target.closest('a')) return;
        vers.forEach(function (b) { b.classList.remove('active'); });
        v.classList.add('active');
        iframe.src = v.getAttribute('data-src');
        if (label) {
          label.setAttribute('data-i18n', v.hasAttribute('data-final') ? 'cw.liveFinal' : 'cw.live');
          label.setAttribute('data-i18n-v', v.getAttribute('data-label'));
          translate(label, dict(currentLang));
        }
      });
    });
    */
    /* each card now has a Preview button and an Open link side by side: the button (or a click on the rest
       of the card) switches the preview and is pressed while its version shows; the link only opens a tab */
    vers.forEach(function (v) {
      v.addEventListener('click', function (e) {
        if (e.target.closest('a')) return;
        vers.forEach(function (b) {
          b.classList.toggle('active', b === v);
          var pick = b.querySelector('.version-pick');
          if (pick) pick.setAttribute('aria-pressed', String(b === v));
        });
        iframe.src = v.getAttribute('data-src');
        if (label) {
          label.setAttribute('data-i18n', v.hasAttribute('data-final') ? 'cw.liveFinal' : 'cw.live');
          label.setAttribute('data-i18n-v', v.getAttribute('data-label'));
          translate(label, dict(currentLang));
        }
      });
    });
  }

  /* ---- Spotify: cover art first, the player loads only when asked ---- */
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-embed]');
    if (!b) return;
    var box = b.closest('.sp-facade');
    if (!box) return;
    var f = document.createElement('iframe');
    f.className = 'spotify' + (box.classList.contains('sp-facade--artist') ? ' artist-embed' : '');
    f.src = b.getAttribute('data-embed');
    f.title = b.getAttribute('data-embed-title') || 'Spotify';
    f.allow = 'autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture';
    box.replaceWith(f);
    f.focus();
  });

  /* ---- i18n ---- */
  var COMMON = {
    en: { 'art.credit': 'Cover art by ', 'art.name': 'TaTa (tataqwq233) ↗', 'sp.play': 'Play here', 'sp.open': 'Open in Spotify ↗', 'sp.artist': 'Load the full catalogue', 'nav.work': 'Work', 'nav.music': 'Beyond design', 'nav.about': 'About', 'nav.contact': 'Contact', 'nav.resume': 'Resume',
          'nav.home': 'Home', 'foot.email': 'Email', 'foot.top': 'Back to top', 'skip': 'Skip to content', 'theme': 'Toggle dark mode' },
    'zh-CN': { 'art.credit': '封面插画：', 'art.name': '塔塔（tataqwq233）↗', 'sp.play': '在此播放', 'sp.open': '在 Spotify 打开 ↗', 'sp.artist': '加载完整目录', 'nav.work': '作品', 'nav.music': '设计之外', 'nav.about': '关于', 'nav.contact': '联系', 'nav.resume': '简历',
          'nav.home': '首页', 'foot.email': '邮箱', 'foot.top': '回到顶部', 'skip': '跳到正文', 'theme': '切换深色模式' },
    'zh-TW': { 'art.credit': '封面插畫：', 'art.name': '塔塔（tataqwq233）↗', 'sp.play': '在此播放', 'sp.open': '在 Spotify 開啟 ↗', 'sp.artist': '載入完整目錄', 'nav.work': '作品', 'nav.music': '設計之外', 'nav.about': '關於', 'nav.contact': '聯絡', 'nav.resume': '履歷',
          'nav.home': '首頁', 'foot.email': '信箱', 'foot.top': '回到頂部', 'skip': '跳到正文', 'theme': '切換深色模式' },
    ja: { 'art.credit': 'ジャケットイラスト：', 'art.name': '塔塔（tataqwq233）↗', 'sp.play': 'ここで再生', 'sp.open': 'Spotify で開く ↗', 'sp.artist': '全カタログを読み込む', 'nav.work': '作品', 'nav.music': 'デザインの外', 'nav.about': '紹介', 'nav.contact': '連絡', 'nav.resume': '履歴書',
          'nav.home': 'ホーム', 'foot.email': 'メール', 'foot.top': 'トップへ', 'skip': '本文へ移動', 'theme': 'ダークモード切替' },
    fr: { 'art.credit': 'Pochettes illustrées par ', 'art.name': 'TaTa (tataqwq233) ↗', 'sp.play': 'Écouter ici', 'sp.open': 'Ouvrir dans Spotify ↗', 'sp.artist': 'Charger le catalogue complet', 'nav.work': 'Travaux', 'nav.music': 'Hors design', 'nav.about': 'À propos', 'nav.contact': 'Contact', 'nav.resume': 'CV',
          'nav.home': 'Accueil', 'foot.email': 'Courriel', 'foot.top': 'Haut de page', 'skip': 'Aller au contenu', 'theme': 'Basculer le mode sombre' },
    de: { 'art.credit': 'Cover-Illustrationen von ', 'art.name': 'TaTa (tataqwq233) ↗', 'sp.play': 'Hier abspielen', 'sp.open': 'In Spotify öffnen ↗', 'sp.artist': 'Gesamten Katalog laden', 'nav.work': 'Arbeiten', 'nav.music': 'Jenseits des Designs', 'nav.about': 'Über mich', 'nav.contact': 'Kontakt', 'nav.resume': 'Lebenslauf',
          'nav.home': 'Start', 'foot.email': 'E-Mail', 'foot.top': 'Nach oben', 'skip': 'Zum Inhalt springen', 'theme': 'Dunkelmodus umschalten' }
  };
  var TAGS = { 'zh-CN': 'zh-Hans', 'zh-TW': 'zh-Hant' };
  var PAGE = window.PAGE_T || {};
  function dict(lang) {
    var d = {};
    var src = [COMMON.en, PAGE.en || {}, COMMON[lang] || {}, PAGE[lang] || {}];
    src.forEach(function (s) { Object.keys(s).forEach(function (k) { d[k] = s[k]; }); });
    return d;
  }
  /* the markup's own (English) text is the fallback for keys a language lacks;
     data-i18n-v fills a {v} slot, e.g. 'Open {v} (final) ↗' with V17 */
  function translate(el, d) {
    var k = el.getAttribute('data-i18n');
    if (!el.hasAttribute('data-i18n-en')) el.setAttribute('data-i18n-en', el.textContent);
    var s = d[k] != null ? d[k] : el.getAttribute('data-i18n-en');
    var v = el.getAttribute('data-i18n-v');
    el.textContent = v == null ? s : s.replace('{v}', v);
  }
  var currentLang = 'en';
  function applyLang(lang) {
    if (!COMMON[lang]) lang = 'en';
    currentLang = lang;
    var d = dict(lang), tag = TAGS[lang] || lang;
    document.querySelectorAll('[data-i18n]').forEach(function (el) { translate(el, d); });
    /* data-i18n-alt: img alt, iframe title, otherwise aria-label */
    document.querySelectorAll('[data-i18n-alt]').forEach(function (el) {
      var a = el.tagName === 'IMG' ? 'alt' : el.tagName === 'IFRAME' ? 'title' : 'aria-label';
      if (!el.hasAttribute('data-i18n-alt-en')) el.setAttribute('data-i18n-alt-en', el.getAttribute(a) || '');
      var k = el.getAttribute('data-i18n-alt');
      el.setAttribute(a, d[k] != null ? d[k] : el.getAttribute('data-i18n-alt-en'));
    });
    /* data-i18n-date="2026-01" → "Jan 2026" / "2026年1月" / "janv. 2026" */
    document.querySelectorAll('[data-i18n-date]').forEach(function (el) {
      var p = el.getAttribute('data-i18n-date').split('-');
      try { el.textContent = new Intl.DateTimeFormat(tag, { year: 'numeric', month: 'short' }).format(new Date(+p[0], p[1] - 1, 1)); } catch (_) {}
    });
    if (!root.hasAttribute('data-title-en')) root.setAttribute('data-title-en', document.title);
    document.title = d['page.title'] != null ? d['page.title'] : root.getAttribute('data-title-en');
    /* in assets/lang.js since December 2026:
    document.querySelectorAll('.lang-sel').forEach(function (s) { s.value = lang; });
    root.setAttribute('lang', tag);
    try { localStorage.setItem('siteLang', lang); } catch (_) {} */
  }
  /* until December 2026 this file kept its own menu, saved choice and first guess:
  document.querySelectorAll('.lang-sel').forEach(function (s) {
    s.addEventListener('change', function () { applyLang(s.value); });
  });
  /* no saved choice yet: follow the visitor's system language * /
  try { var sl = localStorage.getItem('siteLang') || (function(){var L=navigator.languages||[navigator.language||''];for(var i=0;i<L.length;i++){var l=(L[i]||'').toLowerCase();if(/^zh-(tw|hk|mo|hant)/.test(l))return'zh-TW';if(l.indexOf('zh')===0)return'zh-CN';var b=l.slice(0,2);if(b==='en'||b==='ja'||b==='fr'||b==='de')return b;}return'en';})(); if (sl && sl !== 'en' && COMMON[sl]) applyLang(sl); } catch (_) {}
  window.siteI18n = { apply: applyLang, refresh: function () { applyLang(currentLang); }, current: function () { return currentLang; } }; */
  /* assets/lang.js keeps the menu, the saved choice and <html lang>; this file translates. The markup is English,
     so a first view in English has nothing to do */
  SiteLang.on(function (l, first) { if (!(first && l === 'en')) applyLang(l); });
  window.siteI18n = { apply: SiteLang.set, refresh: function () { applyLang(currentLang); }, current: function () { return currentLang; } };
})();
