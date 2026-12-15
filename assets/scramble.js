/* Scramble text: words dissolve into random glyphs and settle into the new words in a loose wave,
   left to right. Used where text changes in front of the visitor:
   1. Home page: the switch between Yiyang and Antirender (this replaced a fade in December 2026).
   2. Music page: the headline settles out of noise when the page opens ([data-scramble-in]).
   Chinese gets Han radicals and Japanese gets katakana as noise, so a line keeps its rhythm.
   Visitors who ask for reduced motion get the words at once.
   Load after site.js, so the words are already in the visitor's language. */
(function () {
  var reduced = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var LATIN = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789#%&*+=?<>/';
  var HAN = '丨丿乀乙亅二亠人儿入八冂冖冫几凵刀力勹匕匚十卜卩厂厶又口囗土士夂夕大女子宀寸小尢尸屮山巛工己巾干幺广廴廾弋弓彐彡彳';
  var KANA = 'アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワヲン';
  var CJK = /[⺀-鿿豈-﫿＀-￯]/;
  var running = [];

  function pick(s) { return s.charAt(Math.floor(Math.random() * s.length)); }
  function glyph(c) {
    if (!CJK.test(c)) return pick(LATIN);
    return /^ja/.test(document.documentElement.getAttribute('lang') || '') ? pick(KANA) : pick(HAN);
  }
  function esc(c) { return c === '<' ? '&lt;' : c === '>' ? '&gt;' : c === '&' ? '&amp;' : c; }
  /* finish: also run each stopped scramble's done callback (used when the language changes mid way) */
  function stop(el, finish) {
    running = running.filter(function (r) {
      if (el && r.el !== el) return true;
      cancelAnimationFrame(r.id);
      if (finish && r.done) r.done();
      return false;
    });
  }

  /* el holds plain text only. to: the words it ends on.
     opts.from: the words it starts from (default: what it shows now)
     opts.noise: every letter starts as a glyph (an entrance)
     opts.duration: about how long the wave takes, in ms
     opts.done: called once the words are in place */
  function scramble(el, to, opts) {
    opts = opts || {};
    stop(el);
    var from = opts.from != null ? opts.from : el.textContent;
    if (reduced || (from === to && !opts.noise)) {
      el.textContent = to;
      if (opts.done) opts.done();
      return;
    }
    var n = Math.max(from.length, to.length, 1);
    var dur = opts.duration || Math.min(900, 420 + n * 4);
    var q = [];
    for (var i = 0; i < n; i++) {
      var s = (i / n) * dur * 0.55 + Math.random() * dur * 0.15;
      q.push({ a: from.charAt(i), b: to.charAt(i), s: s, e: s + dur * 0.18 + Math.random() * dur * 0.27, g: '' });
    }
    var rec = { el: el, id: 0, done: opts.done }, t0 = performance.now();
    running.push(rec);
    function frame(now) {
      var t = now - t0, out = '', left = 0;
      for (var i = 0; i < q.length; i++) {
        var c = q[i], ref = c.b || c.a;
        if (t >= c.e) { out += esc(c.b); continue; }
        left++;
        if (/\s/.test(ref)) { out += esc(t >= c.s ? c.b : c.a); continue; }
        if (t >= c.s || opts.noise) {
          if (!c.g || Math.random() < 0.3) c.g = glyph(ref);
          out += '<span class="sc-g" aria-hidden="true">' + esc(c.g) + '</span>';
        } else {
          out += esc(c.a);
        }
      }
      if (!left) {
        el.textContent = to;
        stop(el);
        if (opts.done) opts.done();
        return;
      }
      el.innerHTML = out;
      rec.id = requestAnimationFrame(frame);
    }
    frame(t0);
  }

  window.scrambleText = scramble;

  /* entrance: the music page headline settles out of noise, one line after the other */
  [].forEach.call(document.querySelectorAll('[data-scramble-in]'), function (el, k) {
    /* scramble(el, el.textContent, { noise: true, duration: 750 + k * 250 });  until December 2026: 0.75 s and 1 s */
    scramble(el, el.textContent, { noise: true, duration: 450 + k * 150 });
  });

  /* a language change rewrites the words; stop every scramble so none writes the old words back */
  [].forEach.call(document.querySelectorAll('.lang-sel'), function (s) {
    s.addEventListener('change', function () { stop(null, true); });
  });
})();
