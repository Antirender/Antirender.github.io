/* Site language, one copy for every page (December 2026). Until then site.js, case.js, about.html and intro.html
   each carried the same steps: read the saved choice, else guess from the system language, set <html lang>, keep
   the language menus in step and save the choice. Each page still translates its own words; only this part is shared.
   1. First language: the small script at the top of each page's <head> works it out before the first paint and
      writes it into <html lang>. This file reads it back from there, so the guess lives in one place.
   2. SiteLang.on(fn): a page hands over its translation step. fn(code, first) runs at once with the current
      language (first is true), then again after every change.
   3. SiteLang.set(code): what the language menu calls. It sets <html lang>, every menu and the saved choice, then
      runs each fn in the order they were handed over. SiteLang.refresh() runs them again, for content added later.
   Codes: en, zh-CN, zh-TW, ja, fr, de. In <html lang> the two Chinese are written zh-Hans and zh-Hant. */
(function () {
  var TAG = { 'zh-CN': 'zh-Hans', 'zh-TW': 'zh-Hant' };
  var CODE = { en: 'en', 'zh-Hans': 'zh-CN', 'zh-Hant': 'zh-TW', ja: 'ja', fr: 'fr', de: 'de' };
  var root = document.documentElement, fns = [];
  var current = CODE[root.getAttribute('lang')] || 'en';

  function menus(fn) { [].forEach.call(document.querySelectorAll('.lang-sel'), fn); }
  function run(first) { fns.forEach(function (fn) { fn(current, first); }); }

  function set(code) {
    if (!CODE[TAG[code] || code]) code = 'en';
    current = code;
    root.setAttribute('lang', TAG[code] || code);
    menus(function (s) { s.value = code; });
    try { localStorage.setItem('siteLang', code); } catch (_) {}
    run(false);
  }

  window.SiteLang = {
    get: function () { return current; },
    tag: function () { return TAG[current] || current; },
    set: set,
    on: function (fn) { fns.push(fn); fn(current, true); },
    refresh: function () { run(false); }
  };

  menus(function (s) {
    s.value = current;
    s.addEventListener('change', function () { set(s.value); });
  });
})();
