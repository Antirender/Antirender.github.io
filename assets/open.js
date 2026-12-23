/* Helpers for the openings of the case studies (December 2026); loaded after lang.js and before <page>/open.js.
   Open.lang()    en, zh, tw, ja, fr or de
   Open.words(T)  returns w(key, values): the text in the page language, with {name} filled in
   Open.on(fn)    runs fn now and after every language change
   Open.el(tag, className, parent, text), Open.num(value, decimals), Open.still (reduced motion)
   Open.near(el, fn)  runs fn once, when el comes near the screen
   It also keeps --op-vw at the width of the window without its scrollbar, for .op-full. */
(function () {
  var root = document.documentElement;
  var LOC = { en: 'en-CA', zh: 'zh-CN', tw: 'zh-TW', ja: 'ja-JP', fr: 'fr-FR', de: 'de-DE' };
  function lang() { var l = root.getAttribute('lang') || 'en'; l = l === 'zh-Hans' ? 'zh' : l === 'zh-Hant' ? 'tw' : l.slice(0, 2); return LOC[l] ? l : 'en'; }
  function wide() { root.style.setProperty('--op-vw', root.clientWidth + 'px'); }
  wide(); window.addEventListener('resize', wide); window.addEventListener('load', wide);
  window.Open = {
    still: !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches),
    lang: lang,
    loc: function () { return LOC[lang()]; },
    words: function (T) { return function (k, v) { var s = T[lang()][k]; if (s == null) s = T.en[k]; if (v) for (var n in v) s = s.split('{' + n + '}').join(v[n]); return s; }; },
    on: function (fn) { if (window.SiteLang) SiteLang.on(function () { fn(); }); else fn(); },
    el: function (tag, cls, to, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; if (tag === 'button') e.type = 'button'; if (to) to.appendChild(e); return e; },
    num: function (v, d) { return new Intl.NumberFormat(LOC[lang()], { minimumFractionDigits: d || 0, maximumFractionDigits: d || 0 }).format(v); },
    clamp: function (v, a, b) { return Math.max(a, Math.min(b, v)); },
    near: function (el, fn) {
      if (!('IntersectionObserver' in window)) return fn();
      var io = new IntersectionObserver(function (e) { if (e[0].isIntersecting) { io.disconnect(); fn(); } }, { rootMargin: '200px' }); io.observe(el);
    }
  };
})();
