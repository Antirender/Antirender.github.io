/* Chu-Ling idle: the sprite breathes, and the uniform sprite blinks now and then.
   The blink frame (cl_u_blink.webp) is the idle sprite with only the eyes taken from cl_u_eyesclosed. */
(function () {
  if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var css = document.createElement('style');
  css.textContent = '.vn-fig,#clientFig{animation:clBreathe 4.6s ease-in-out infinite;transform-origin:50% 100%}' +
    '@keyframes clBreathe{0%,100%{scale:1 1}50%{scale:1.004 1.008}}';
  document.head.appendChild(css);

  var OPEN = 'cl_u_idle.webp', SHUT = 'cl_u_blink.webp';
  var pre = new Image(); pre.src = 'img/fig/' + SHUT;

  function onScreen(el) {
    var r = el.getBoundingClientRect();
    return r.bottom > 0 && r.top < innerHeight && !el.classList.contains('out');
  }
  function blinkOnce(img, done) {
    var src = img.getAttribute('src'), shut = src.replace(OPEN, SHUT);
    img.setAttribute('src', shut);
    setTimeout(function () {
      /* only reopen if nothing else changed the sprite meanwhile */
      if (img.getAttribute('src') === shut) img.setAttribute('src', src);
      if (done) done();
    }, 120);
  }
  function tick() {
    if (!document.hidden) document.querySelectorAll('.vn-fig, #clientFig').forEach(function (img) {
      var src = img.getAttribute('src') || '';
      if (src.slice(-OPEN.length) !== OPEN || !onScreen(img)) return;
      /* now and then a double blink */
      blinkOnce(img, Math.random() < 0.25 ? function () { setTimeout(function () { blinkOnce(img); }, 160); } : null);
    });
    setTimeout(tick, 2600 + Math.random() * 3200);
  }
  setTimeout(tick, 1800);
})();
