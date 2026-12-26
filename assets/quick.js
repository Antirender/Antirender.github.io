/* Quick look and full story, for the case studies (December 2026).
   User testing: visitors said the pages hold too much text and that they did not want to read.
   Quick look keeps each chapter's title, its one sentence summary, and the pictures, videos, charts,
   diagrams, live demos and links, with the heading above each. Full story shows every word.
   The switch sits where the reading time used to be and shows both times. The choice is remembered.
   In quick look, a button under each chapter summary opens that chapter alone, in place.
   A link to a part that quick look hides opens its chapter first, so every link still lands.
   Printing shows every word. This replaces assets/fold.js, which folded the chapters into headlines. */
(function () {
  var root = document.documentElement;
  if (!document.querySelector('.content')) return;
  var KEY = 'csMode';
  var LANGS = ['en', 'zh', 'tw', 'ja', 'fr', 'de'];
  var TXT = {
    quick: { en: 'Quick look', zh: '快速浏览', tw: '快速瀏覽', ja: 'ざっと見る', fr: 'Coup d’œil', de: 'Überblick' },
    full: { en: 'Full story', zh: '完整阅读', tw: '完整閱讀', ja: '全文を読む', fr: 'Tout lire', de: 'Alles lesen' },
    min: { en: 'min', zh: '分钟', tw: '分鐘', ja: '分', fr: 'min', de: 'Min.' },
    more: { en: 'Read this chapter', zh: '展开这一章', tw: '展開這一章', ja: 'この章を読む', fr: 'Lire ce chapitre', de: 'Kapitel lesen' },
    less: { en: 'Show less', zh: '收起', tw: '收起', ja: '閉じる', fr: 'Réduire', de: 'Weniger zeigen' },
    group: { en: 'Reading mode', zh: '阅读方式', tw: '閱讀方式', ja: '読み方', fr: 'Mode de lecture', de: 'Lesemodus' }
  };
  function spans(o) {
    return LANGS.map(function (l) { return '<span data-lang="' + l + '">' + o[l] + '</span>'; }).join('');
  }
  function lang() {
    var l = root.getAttribute('lang') || 'en';
    return l === 'zh-Hans' ? 'zh' : l === 'zh-Hant' ? 'tw' : TXT.full[l] ? l : 'en';
  }

  /* ---- what quick look keeps ---- */
  var MEDIA = 'img, video, iframe, canvas, picture';
  /* blocks that stay whole: pictures with captions, demos, diagrams, quotes, and links to try the work */
  var WHOLE = 'figure, img, video, iframe, canvas, picture, svg, [data-slot], .preview, .version-bar, .shots, .cs-figs, .ux-figs, ' +
    '.cs-flow, .ux-paths, .ux-flow, .ip-flow, .aflow, .ne-route, .flow, .sc-flow, .sc-path, .sc-steps, .sys, .share, .tiers, .ip-keys, ' +
    '.cs-quote, .links, .app-links, .mk-steps';
  /* plain wrappers: look inside them */
  var WRAP = 'div, section, article, ol, ul, dl, aside';
  function hasMedia(el) {
    if (el.matches(MEDIA) || el.querySelector(MEDIA)) return true;
    /* an svg counts when it is a chart or a drawing; an icon inside a line of text is left out */
    var svgs = el.matches('svg') ? [el] : el.querySelectorAll('svg');
    for (var i = 0; i < svgs.length; i++) {
      if (!svgs[i].closest('p, li, a, button, span, h3, h4, b, strong, label, summary')) return true;
    }
    return false;
  }

  var groups = [];
  function hide(el, g) { el.classList.add('q-hide'); el._qg = g; g.items.push(el); }
  function keep(el, g) {
    var i = g.items.indexOf(el);
    if (i < 0) return;
    g.items.splice(i, 1);
    el.classList.remove('q-hide');
  }
  function walk(list, g) {
    var head = null;
    list.forEach(function (el) {
      if (el.matches('h2, .chapter-lede, script, style, template')) { head = null; return; }
      if (el.matches('h3, h4')) { head = el; hide(el, g); return; }
      /* December 2026: a block marked data-quick="no" is for the full story only */
      if (el.matches('[data-quick="no"]')) { hide(el, g); return; }
      var whole = el.matches(WHOLE);
      if (whole || hasMedia(el)) {
        if (head) keep(head, g);
        if (!whole && el.matches(WRAP)) walk([].slice.call(el.children), g);
        return;
      }
      hide(el, g);
    });
  }
  function group(anchor, els) {
    var g = { anchor: anchor, items: [], open: false, btn: null };
    walk(els, g);
    /* the same mark inside a block that otherwise stays whole */
    els.forEach(function (el) {
      [].forEach.call(el.querySelectorAll('[data-quick="no"]'), function (k) { if (!k.closest('.q-hide')) { hide(k, g); g.redraw = true; } });
    });
    if (g.items.length) groups.push(g);
  }

  var chapters = document.querySelectorAll('.content section.chapter');
  if (chapters.length) {
    [].forEach.call(chapters, function (ch) {
      var kids = [].slice.call(ch.children);
      var ledes = kids.filter(function (k) { return k.matches('.chapter-lede'); });
      group(ledes.length ? ledes[ledes.length - 1] : kids.filter(function (k) { return k.matches('h2'); })[0], kids);
    });
  } else {
    /* the longer older pages: every h2 starts a chapter, and so does a box that holds its own h2 */
    document.querySelectorAll('.content').forEach(function (box) {
      var seg = null, segs = [];
      [].forEach.call(box.children, function (el) {
        var h = el.matches('h2') ? el : el.matches(WRAP) && el.querySelector(':scope > h2');
        if (h === el) { seg = { anchor: h, els: [] }; segs.push(seg); return; }
        if (h) { segs.push({ anchor: h, els: [].slice.call(el.children) }); seg = null; return; }
        if (seg) seg.els.push(el);
      });
      segs.forEach(function (s) { group(s.anchor, s.els); });
    });
  }
  if (!groups.length) return;

  function openGroup(g, on) {
    g.open = on;
    g.items.forEach(function (el) { el.classList.toggle('q-hide', !on); });
    if (g.btn) g.btn.setAttribute('aria-expanded', String(on));
    if (g.redraw) window.dispatchEvent(new Event('resize')); /* charts that were hidden fit themselves again */
  }
  groups.forEach(function (g) {
    if (!g.anchor) return;
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'q-more';
    b.setAttribute('aria-expanded', 'false');
    b.innerHTML = '<span class="q-o">' + spans(TXT.more) + ' <span aria-hidden="true">↓</span></span>' +
      '<span class="q-c">' + spans(TXT.less) + ' <span aria-hidden="true">↑</span></span>';
    b.addEventListener('click', function () { openGroup(g, !g.open); });
    g.anchor.parentNode.insertBefore(b, g.anchor.nextSibling);
    g.btn = b;
  });

  /* ---- the switch ---- */
  var reads = document.querySelectorAll('.cs-read');
  var fullMin = 0;
  [].forEach.call(reads, function (r) {
    var m = (r.textContent || '').match(/\d+/);
    if (m && !fullMin) fullMin = +m[0];
  });
  var bars = [];
  /* December 2026: each version reads its own minutes from the line it sits next to */
  // function makeBar() {
  function makeBar(own) {
    var bar = document.createElement('div');
    bar.className = 'cs-mode';
    bar.setAttribute('role', 'group');
    bar.innerHTML =
      '<button type="button" data-mode="quick">' + spans(TXT.quick) + '<span class="m-t"> · <span class="q-min"></span> ' + spans(TXT.min) + '</span></button>' +
      // '<button type="button" data-mode="full">' + spans(TXT.full) + (fullMin ? '<span class="m-t"> · ' + fullMin + ' ' + spans(TXT.min) + '</span>' : '') + '</button>';
      '<button type="button" data-mode="full">' + spans(TXT.full) + ((own || fullMin) ? '<span class="m-t"> · ' + (own || fullMin) + ' ' + spans(TXT.min) + '</span>' : '') + '</button>';
    bar.addEventListener('click', function (e) {
      var b = e.target.closest('button[data-mode]');
      if (b) set(b.getAttribute('data-mode'), true);
    });
    bars.push(bar);
    return bar;
  }
  if (reads.length) {
    // [].forEach.call(reads, function (r) { r.classList.add('q-off'); r.parentNode.insertBefore(makeBar(), r.nextSibling); });
    [].forEach.call(reads, function (r) { var m = (r.textContent || '').match(/\d+/); r.classList.add('q-off'); r.parentNode.insertBefore(makeBar(m ? +m[0] : 0), r.nextSibling); });
  } else {
    var first = document.querySelector('.content');
    first.parentNode.insertBefore(makeBar(), first);
  }

  function set(mode, save) {
    var quick = mode !== 'full';
    groups.forEach(function (g) { if (g.open) openGroup(g, false); });
    root.classList.toggle('cs-quick', quick);
    if (save && groups.some(function (g) { return g.redraw; })) window.dispatchEvent(new Event('resize'));
    bars.forEach(function (bar) {
      bar.querySelectorAll('button').forEach(function (b) {
        b.setAttribute('aria-pressed', String(b.getAttribute('data-mode') === (quick ? 'quick' : 'full')));
      });
    });
    if (save) try { localStorage.setItem(KEY, quick ? 'quick' : 'full'); } catch (_) {}
  }

  /* minutes for the quick look: the words left on screen, plus a few seconds per picture */
  function quickMin() {
    var was = root.classList.contains('cs-quick');
    var opened = groups.filter(function (g) { return g.open; });
    root.classList.add('cs-quick');
    opened.forEach(function (g) { g.items.forEach(function (el) { el.classList.add('q-hide'); }); });
    var words = 0, pics = 0, cjk = /^(zh|ja)/.test(root.getAttribute('lang') || '');
    /* December 2026: a product page version marks its own box with .q-count, so its words count too */
    document.querySelectorAll('.content, .q-count').forEach(function (c) {
      if (!c.offsetParent) return;
      var t = c.innerText || '';
      words += cjk ? t.replace(/\s+/g, '').length / 2 : t.split(/\s+/).filter(Boolean).length;
      c.querySelectorAll('img, video, iframe, canvas').forEach(function (m) { if (m.offsetParent) pics++; });
    });
    opened.forEach(function (g) { g.items.forEach(function (el) { el.classList.remove('q-hide'); }); });
    if (!was) root.classList.remove('cs-quick');
    return Math.max(1, Math.round(words / 220 + pics * 4 / 60));
  }
  function label() {
    var n = quickMin(), l = lang();
    if (fullMin && n >= fullMin) n = Math.max(1, fullMin - 1);
    document.querySelectorAll('.q-min').forEach(function (s) { s.textContent = n; });
    bars.forEach(function (b) { b.setAttribute('aria-label', TXT.group[l]); });
  }

  /* a link to a hidden part opens its chapter before the browser scrolls */
  function target(hash) {
    if (!hash || hash.length < 2) return null;
    try { return document.getElementById(decodeURIComponent(hash.slice(1))); } catch (_) { return null; }
  }
  function groupOf(el) {
    var h = el && el.closest('.q-hide');
    return h ? h._qg : null;
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href^="#"]');
    if (!a || !root.classList.contains('cs-quick')) return;
    var g = groupOf(target(a.getAttribute('href')));
    if (g) openGroup(g, true);
  }, true);

  var saved = null;
  try { saved = localStorage.getItem(KEY); } catch (_) {}
  set(saved === 'full' ? 'full' : 'quick');
  var t0 = target(location.hash);
  if (t0) {
    var g0 = root.classList.contains('cs-quick') && groupOf(t0);
    if (g0) openGroup(g0, true);
    // until December 2026: setTimeout(function () { t0.scrollIntoView(); }, 0);
    /* December 2026: the scripts after this one build the objects on a page, then fonts and pictures arrive, and the page grows by up to
       a thousand pixels. So stay with the chapter until a second and a half after loading, and stop as soon as the reader moves */
    var moved = false, ro = null, again = function () { if (!moved) t0.scrollIntoView({ behavior: 'instant', block: 'start' }); };
    setTimeout(again, 0);
    ['wheel', 'touchstart', 'pointerdown', 'keydown'].forEach(function (n) { addEventListener(n, function () { moved = true; }, { once: true, passive: true }); });
    document.addEventListener('DOMContentLoaded', function () {
      setTimeout(again, 0);
      if ('ResizeObserver' in window) { ro = new ResizeObserver(again); ro.observe(document.body); }
    });
    addEventListener('load', function () { setTimeout(again, 0); setTimeout(function () { again(); if (ro) ro.disconnect(); }, 1500); });
  }
  label();
  document.querySelectorAll('.lang-sel').forEach(function (s) { s.addEventListener('change', function () { setTimeout(label, 0); }); });
  /* December 2026: versions differ in length, so the minutes follow the version on screen */
  document.querySelectorAll('.ver-toggle button[data-v]').forEach(function (b) { b.addEventListener('click', function () { setTimeout(label, 0); }); });
})();
