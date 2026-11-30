/* Chu-Ling idle: every sprite breathes, and the uniform sprites blink now and then.
   A blink frame is the open-eyed sprite with only the eyes taken from cl_u_eyesclosed.
   Used on the promo pages and on the case study (work/nightmare-escape.html). */
(function () {
  if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var SEL = '.vn-fig, #clientFig, .cover-fig, .cl-idle';
  var css = document.createElement('style');
  css.textContent = '.vn-fig,#clientFig,.cover-fig,.cl-idle{animation:clBreathe 4.6s ease-in-out infinite;transform-origin:50% 100%}' +
    '@keyframes clBreathe{0%,100%{scale:1 1}50%{scale:1.004 1.008}}';
  document.head.appendChild(css);

  /* open-eyed sprite -> blink frame */
  var BLINK = { 'cl_u_idle.webp': 'cl_u_blink.webp', 'cl_u_sad.webp': 'cl_u_sad_blink.webp' };
  function shutOf(src) {
    for (var k in BLINK) if (src.slice(-k.length) === k) return src.slice(0, -k.length) + BLINK[k];
    return null;
  }
  /* load the blink frames up front, so the first blink has no gap */
  document.querySelectorAll(SEL).forEach(function (img) {
    var s = shutOf(img.getAttribute('src') || '');
    if (s) { var p = new Image(); p.src = s; }
    for (var k in BLINK) { var q = new Image(); q.src = (img.getAttribute('src') || '').replace(/[^\/]*$/, BLINK[k]); }
  });

  function onScreen(el) {
    var r = el.getBoundingClientRect();
    return r.width && r.bottom > 0 && r.top < innerHeight && !el.classList.contains('out');
  }
  function blinkOnce(img, done) {
    var src = img.getAttribute('src'), shut = shutOf(src);
    if (!shut) return;
    img.setAttribute('src', shut);
    setTimeout(function () {
      /* only reopen if nothing else changed the sprite meanwhile */
      if (img.getAttribute('src') === shut) img.setAttribute('src', src);
      if (done) done();
    }, 120);
  }
  function tick() {
    if (!document.hidden) document.querySelectorAll(SEL).forEach(function (img) {
      if (!shutOf(img.getAttribute('src') || '') || !onScreen(img)) return;
      /* now and then a double blink */
      blinkOnce(img, Math.random() < 0.25 ? function () { setTimeout(function () { blinkOnce(img); }, 160); } : null);
    });
    setTimeout(tick, 2600 + Math.random() * 3200);
  }
  setTimeout(tick, 1800);
})();
