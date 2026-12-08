/* Motion shared by the home page, the work page and the case studies.
   1. Page transitions: the photo on a work card grows into the first picture of its case study,
      and shrinks back on the way out. Browsers without cross page view transitions just load the page.
   2. Key results count up from zero the first time they come on screen.
   3. Cards in a grid rise in one after another, only in a grid that is on screen when the page opens.
   4. A photo opened large grows out of its thumbnail and shrinks back into it when closed.
   5. Hero details: LED strip (AI in Motion), sun arc (Solar), flow lines (FluxMap).
   Everything stays still when the visitor asks for reduced motion.
   Load this file in <head> without defer, so the page transition hooks exist before the first frame. */
(function () {
  var reduced = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var NAME = 'cs-media';
  /* motion tokens from the stylesheet (--dur-1/2/3, --ease), with the same values as fallback */
  function tok(n) {
    var v = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--dur-' + n));
    return isNaN(v) ? [0, 150, 300, 600][n] : v * 1000;
  }
  function curve(name) {
    return getComputedStyle(document.documentElement).getPropertyValue(name || '--ease').trim() || 'cubic-bezier(.2,.7,.2,1)';
  }
  /* set before the body draws, so cards and key results wait hidden for their entrance */
  if (!reduced && 'IntersectionObserver' in window) document.documentElement.classList.add('mo');
  /* the theme too, so a dark page never draws light first: a saved choice, else the system setting */
  try {
    var theme = localStorage.getItem('siteTheme');
    if (!theme && window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches) theme = 'dark';
    if (theme) document.documentElement.setAttribute('data-theme', theme);
  } catch (_) {}

  function path(u) { try { return new URL(u, location.href).pathname.replace(/index\.html$/, ''); } catch (_) { return ''; } }
  function onScreen(el) {
    if (!el) return false;
    var r = el.getBoundingClientRect();
    return r.width > 40 && r.height > 40 && r.bottom > 0 && r.top < innerHeight;
  }
  function isCase() { return /\/work\/[^/]+\.html$/.test(location.pathname); }

  /* the first large picture after the visible hero of a case study */
  function heroMedia() {
    var heroes = [].filter.call(document.querySelectorAll('.project-hero'), function (h) { return h.offsetParent; });
    var hero = heroes[0];
    if (!hero) return null;
    var all = document.querySelectorAll('.wrap img, .wrap video');
    for (var i = 0; i < all.length; i++) {
      var m = all[i];
      if (!(hero.compareDocumentPosition(m) & Node.DOCUMENT_POSITION_FOLLOWING)) continue;
      if (!m.offsetParent || m.closest('a.card')) continue;
      if (m.getBoundingClientRect().width < 240) continue;
      return m;
    }
    return null;
  }
  function cardMedia(url) {
    var want = path(url);
    var cards = document.querySelectorAll('a.card');
    for (var i = 0; i < cards.length; i++) {
      if (path(cards[i].href) === want) return cards[i].querySelector('.card-media img, img');
    }
    return null;
  }
  var named = [];
  function name(el) { if (el) { el.style.viewTransitionName = NAME; named.push(el); } }
  function unname() { named.forEach(function (el) { el.style.viewTransitionName = ''; }); named = []; }

  if (!reduced) {
    /* leaving a page */
    window.addEventListener('pageswap', function (e) {
      if (!e.viewTransition || !e.activation || !e.activation.entry) return;
      var to = e.activation.entry.url;
      var el = isCase() ? (/\/work\/[^/]+\.html$/.test(path(to)) ? null : heroMedia()) : cardMedia(to);
      if (onScreen(el)) name(el);
    });
    /* arriving on a page */
    window.addEventListener('pagereveal', function (e) {
      if (!e.viewTransition) return;
      var from = window.navigation && navigation.activation && navigation.activation.from;
      if (!from || !from.url) return;
      var el = isCase() ? (/\/work\/[^/]+\.html$/.test(path(from.url)) ? null : heroMedia()) : cardMedia(from.url);
      if (onScreen(el)) name(el);
      e.viewTransition.finished.then(unname, unname);
    });
    window.addEventListener('pageshow', unname);
  }

  document.addEventListener('DOMContentLoaded', function () {
    countUp();
    stagger();
    lightboxZoom();
    led();
    sun();
    flow();
    /* uncover(); removed in December 2026: a fast scroll reached pictures before they were uncovered
       and showed empty space. Pictures further down are now simply there. */
  });

  /* ---- Not called since December 2026 (see above): pictures below the first screen were uncovered
     from the bottom up as they scrolled in. Kept for reference. ---- */
  function uncover() {
    if (reduced || !('IntersectionObserver' in window)) return;
    var skip = '.card-media, .row-thumb, .project-hero, .hero, header, footer, .lightbox, .music-player, .sp-facade, .track-card, .pano, .alt-link';
    var imgs = [].filter.call(document.querySelectorAll('figure img, picture img'), function (im) {
      return !im.closest(skip) && im.getBoundingClientRect().top > innerHeight;
    });
    if (!imgs.length) return;
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        io.unobserve(e.target);
        var im = e.target._im;
        im.classList.add('im-in');
        im.addEventListener('transitionend', function done() {
          im.removeEventListener('transitionend', done);
          im.classList.remove('im-wait', 'im-in');
        });
      });
    }, { threshold: 0.12 });
    /* watch the picture's box, not the image: a fully clipped image never counts as visible */
    imgs.forEach(function (im) {
      var box = im.closest('picture') || im.parentElement;
      box._im = im;
      im.classList.add('im-wait');
      io.observe(box);
    });
  }

  /* ---- 2. Key results count up ---- */
  function countUp() {
    var boxes = document.querySelectorAll('.cs-keys');
    if (!boxes.length || reduced || !('IntersectionObserver' in window)) return;
    var NUM = /\d{1,3}(?:[,.   ]\d{3})+|\d+(?:\.\d+)?/g;
    function prep(span) {
      var t = span.textContent, parts = [], last = 0, m;
      NUM.lastIndex = 0;
      while ((m = NUM.exec(t))) {
        var raw = m[0];
        if (/^\d+\.\d+$/.test(raw)) continue; /* a decimal like 2.0 stays as it is */
        parts.push(t.slice(last, m.index));
        var sep = (raw.match(/[,.   ]/) || [''])[0];
        parts.push({ n: parseInt(raw.replace(/\D/g, ''), 10), sep: sep });
        last = m.index + raw.length;
      }
      parts.push(t.slice(last));
      return { span: span, text: t, parts: parts };
    }
    function fmt(n, sep) {
      var s = String(n);
      return sep ? s.replace(/\B(?=(\d{3})+(?!\d))/g, sep) : s;
    }
    function render(it, k) {
      it.span.textContent = it.parts.map(function (p) {
        return typeof p === 'string' ? p : fmt(Math.round(p.n * k), p.sep);
      }).join('');
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        io.unobserve(e.target);
        var items = e.target._count;
        var t0 = performance.now(), D = tok(3) * 1.5;
        (function step(now) {
          var x = Math.min(1, Math.max(0, now - t0) / D), k = 1 - Math.pow(1 - x, 3);
          items.forEach(function (it) { if (x < 1) render(it, k); else it.span.textContent = it.text; });
          if (x < 1) requestAnimationFrame(step);
        })(t0);
      });
    }, { threshold: 0.35 });
    [].forEach.call(boxes, function (box) {
      var items = [];
      box.querySelectorAll('.k').forEach(function (k) {
        var spans = k.querySelectorAll('[data-lang]');
        (spans.length ? [].slice.call(spans) : [k]).forEach(function (s) {
          var it = prep(s);
          if (it.parts.length > 1) { items.push(it); render(it, 0); }
        });
      });
      box.classList.add('kc');
      if (!items.length) return;
      box._count = items;
      io.observe(box);
    });
  }

  /* ---- 3. Cards rise in one after another ---- */
  function stagger() {
    var grids = document.querySelectorAll('.card-grid.reveal');
    if (!grids.length || reduced || !('IntersectionObserver' in window)) return;
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        io.unobserve(e.target);
        var g = e.target;
        var kids = [].filter.call(g.children, function (c) { return c.offsetParent; });
        kids.forEach(function (c, i) { setTimeout(function () { c.classList.add('stg-in'); }, Math.min(i * 80, 640)); });
        setTimeout(function () { g.classList.add('stg-done'); }, Math.min(kids.length * 80, 640) + tok(3) + 100);
      });
    }, { threshold: 0, rootMargin: '0px 0px -8% 0px' });
    [].forEach.call(grids, function (g) {
      /* a grid further down is already in place, so a fast scroll never lands on empty cards */
      if (g.getBoundingClientRect().top >= innerHeight) g.classList.add('stg-done');
      else io.observe(g);
    });
  }

  /* ---- 4. Photos grow out of their thumbnail ----
     Works with every viewer on the site: the shared dialog.lightbox and the page's own .lb boxes. */
  function lightboxZoom() {
    if (reduced || !Element.prototype.animate) return;
    var BOX = 'dialog.lightbox, .lb';
    var lastThumb = null, lastAt = 0, bigRect = null, bigSrc = '', bigEl = null;
    function bigOf(box) {
      var m = box.querySelectorAll('img, video');
      for (var i = 0; i < m.length; i++) if (!m[i].hidden && m[i].getAttribute('src')) return m[i];
      return null;
    }
    function isOpen(box) {
      if (box.tagName === 'DIALOG') return box.open;
      return !box.hidden && getComputedStyle(box).display !== 'none';
    }
    function rectOf(el) { var r = el.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height }; }
    function from(a, b) {
      /* one scale keeps the photo's proportions; it lines up with the thumbnail's centre */
      var s = Math.max(a.w / b.w, a.h / b.h);
      var dx = a.x + a.w / 2 - (b.x + b.w / 2), dy = a.y + a.h / 2 - (b.y + b.h / 2);
      return 'translate(' + dx + 'px,' + dy + 'px) scale(' + s + ')';
    }
    document.addEventListener('click', function (e) {
      var t = e.target.closest && e.target.closest('img, video, a, button');
      if (!t || t.closest(BOX)) return;
      var im = /^(IMG|VIDEO)$/.test(t.tagName) ? t : t.querySelector('img, video');
      if (im) { lastThumb = im; lastAt = Date.now(); }
    }, true);
    function remember() {
      document.querySelectorAll(BOX).forEach(function (box) {
        if (!isOpen(box)) return;
        var b = bigOf(box);
        if (b) { bigEl = b; bigRect = rectOf(b); bigSrc = b.currentSrc || b.src; }
      });
    }
    /* the big photo's place is noted just before anything can close it */
    document.addEventListener('pointerdown', remember, true);
    document.addEventListener('keydown', remember, true);

    function opened(box) {
      if (!lastThumb || Date.now() - lastAt > 900) return;
      var thumb = lastThumb, a = rectOf(thumb);
      var b0 = bigOf(box);
      if (!b0 || !a.w) return;
      function go() {
        var b = rectOf(b0);
        if (!b.w) return;
        bigEl = b0; bigRect = b; bigSrc = b0.currentSrc || b0.src;
        b0.animate([{ transform: from(a, b), opacity: .6 }, { transform: 'none', opacity: 1 }],
          { duration: tok(2), easing: curve() });
        box.animate([{ opacity: 0 }, { opacity: 1 }], { duration: tok(1), easing: curve() });
      }
      if (b0.tagName === 'IMG' && !b0.complete) {
        b0.style.opacity = '0';
        var done = function () { b0.style.opacity = ''; go(); };
        b0.addEventListener('load', done, { once: true });
        b0.addEventListener('error', function () { b0.style.opacity = ''; }, { once: true });
      } else go();
    }
    function closed() {
      if (!bigRect || !bigEl) return;
      /* back to the thumbnail of the photo on show now, if it is on screen */
      var target = null;
      document.querySelectorAll('img').forEach(function (im) {
        if (!target && !im.closest(BOX) && (im.currentSrc || im.src) === bigSrc && onScreen(im)) target = im;
      });
      if (!target && onScreen(lastThumb)) target = lastThumb;
      if (!target || bigEl.tagName !== 'IMG') return;
      var a = rectOf(target), b = bigRect;
      var ghost = new Image();
      ghost.src = bigSrc;
      ghost.alt = '';
      ghost.setAttribute('aria-hidden', 'true');
      ghost.style.cssText = 'position:fixed;z-index:2147483000;pointer-events:none;margin:0;object-fit:contain;border-radius:8px;' +
        'left:' + b.x + 'px;top:' + b.y + 'px;width:' + b.w + 'px;height:' + b.h + 'px';
      document.body.appendChild(ghost);
      var anim = ghost.animate([{ transform: 'none', opacity: 1 }, { transform: from(a, b), opacity: 0.2 }],
        { duration: tok(2), easing: curve(), fill: 'forwards' });
      anim.onfinish = anim.oncancel = function () { ghost.remove(); };
      bigRect = null;
    }
    var state = new WeakMap();
    function check(box) {
      var now = isOpen(box), was = state.get(box) || false;
      if (now === was) return;
      state.set(box, now);
      if (now) requestAnimationFrame(function () { opened(box); });
      else closed();
    }
    new MutationObserver(function (list) {
      list.forEach(function (m) {
        var t = m.target;
        if (t.nodeType === 1 && t.matches && t.matches(BOX)) check(t);
      });
    }).observe(document.body, { subtree: true, attributes: true, attributeFilter: ['open', 'hidden', 'class'] });
    /* the shared viewer is added by its script; start tracking boxes present now */
    document.querySelectorAll(BOX).forEach(function (b) { state.set(b, isOpen(b)); });
    setTimeout(function () { document.querySelectorAll(BOX).forEach(function (b) { if (!state.has(b)) state.set(b, isOpen(b)); }); }, 0);
  }

  /* ---- 5a. AI in Motion: an LED strip lights up from end to end ---- */
  function led() {
    var strip = document.querySelector('.fx-led');
    if (!strip) return;
    var n = 32, html = '';
    for (var i = 0; i < n; i++) html += '<i style="--i:' + i + '"></i>';
    strip.innerHTML = html;
    if (reduced) { strip.classList.add('is-lit'); return; }
    function run() {
      strip.classList.remove('is-run');
      void strip.offsetWidth;
      strip.classList.add('is-run');
    }
    requestAnimationFrame(run);
    /* pointing at the title lights it again */
    var hero = strip.closest('.project-hero');
    var busy = 0;
    if (hero) hero.addEventListener('mouseenter', function () {
      if (Date.now() - busy < 2600) return;
      busy = Date.now(); run();
    });
  }

  /* ---- 5b. Solar: the sun crosses the sky as the page scrolls ---- */
  function sun() {
    var svg = document.querySelector('.fx-sun');
    if (!svg) return;
    var dot = svg.querySelector('.fx-sun-dot'), arc = svg.querySelector('.fx-sun-arc'), trail = svg.querySelector('.fx-sun-trail');
    if (!dot || !arc) return;
    var len = arc.getTotalLength();
    if (trail) { trail.style.strokeDasharray = len; }
    var shown = reduced ? 0.5 : 0;
    function place(k) {
      k = Math.max(0, Math.min(1, k));
      var p = arc.getPointAtLength(len * k);
      dot.setAttribute('cx', p.x.toFixed(1));
      dot.setAttribute('cy', p.y.toFixed(1));
      if (trail) trail.style.strokeDashoffset = (len * (1 - k)).toFixed(1);
      /* low sun is warmer */
      svg.style.setProperty('--sun-h', (Math.sin(Math.PI * k)).toFixed(3));
    }
    if (reduced) { place(0.5); return; }
    /* at the top of the page the sun has already risen a little (MORNING), so arriving shows a
       visible sunrise; the rest of the arc follows the reading position down to sunset */
    var MORNING = 0.22;
    function target() {
      var max = document.documentElement.scrollHeight - innerHeight;
      return MORNING + (1 - MORNING) * (max > 0 ? Math.min(1, scrollY / max) : 0);
    }
    /* sunrise on arrival, then the sun follows the reading position from morning to evening */
    /* the clock starts on the first drawn frame: on a heavy page that frame can come a second
       after this runs, and counting from here made the sunrise finish before anyone saw it */
    var t0 = -1, start = 0;
    function tick(now) {
      if (t0 < 0) t0 = now;
      var want = target();
      var x = Math.min(1, (now - t0) / 1800);
      var ease = 1 - Math.pow(1 - x, 3);
      shown = x < 1 ? start + (want - start) * ease : shown + (want - shown) * 0.18;
      place(shown);
      if (x < 1 || Math.abs(want - shown) > 0.001) requestAnimationFrame(tick);
      else ticking = false;
    }
    var ticking = true;
    requestAnimationFrame(tick);
    window.addEventListener('scroll', function () {
      if (ticking) return;
      ticking = true; t0 = 0; requestAnimationFrame(tick);
    }, { passive: true });
  }

  /* ---- 5c. FluxMap: lines of data drift across the hero for a few seconds, then rest ---- */
  function flow() {
    var svg = document.querySelector('.fx-flow');
    if (!svg) return;
    if (reduced) return;
    svg.classList.add('is-run');
  }
})();
