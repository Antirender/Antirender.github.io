/* Nightmare Escape: one CG from posed 3D figures to the finished picture (24 December 2026).
   Seven pictures with the same framing lie on top of each other; the slider fades from one to the next.
   Without this script the page shows the finished picture and the seven steps as a list. */
(function () {
  var box = document.querySelector('.cg'); if (!box) return;
  var im = [].slice.call(box.querySelectorAll('.cg-view img')), li = [].slice.call(box.querySelectorAll('.cg-steps li'));
  var bar = box.querySelector('.cg-bar'), r = bar.querySelector('input'), b = bar.querySelector('button');
  var last = im.length - 1, now = -1, raf = 0, calm = matchMedia('(prefers-reduced-motion: reduce)');
  function draw() {
    var v = +r.value, k = Math.floor(v), m = v - k, n = Math.round(v);
    /* each picture holds for a while and then fades into the next */
    m = Math.min(1, Math.max(0, (m - .3) / .4)); if (calm.matches) m = m < .5 ? 0 : 1;
    im.forEach(function (i, x) { i.style.opacity = x <= k ? 1 : x === k + 1 ? m : 0; });
    if (n !== now) { now = n; li.forEach(function (e, x) { e.classList.toggle('now', x === n); }); r.setAttribute('aria-valuetext', (n + 1) + ' / ' + im.length + ', ' + li[n].innerText); }
  }
  function load() { im.forEach(function (i) { i.loading = 'eager'; }); }
  function stop() { cancelAnimationFrame(raf); raf = 0; b.setAttribute('aria-pressed', 'false'); }
  function play() {
    load(); var from = +r.value >= last - .01 ? 0 : +r.value, t0 = 0;
    b.setAttribute('aria-pressed', 'true');
    raf = requestAnimationFrame(function step(t) {
      t0 = t0 || t; var v = from + (t - t0) / 1700; r.value = Math.min(last, v); draw();
      if (v >= last) stop(); else raf = requestAnimationFrame(step);
    });
  }
  im.forEach(function (i) { i.hidden = false; }); bar.hidden = false; box.classList.add('on');
  r.addEventListener('pointerdown', load); r.addEventListener('focus', load);
  r.addEventListener('input', function () { stop(); draw(); });
  /* the arrow keys move one whole step */
  r.addEventListener('keydown', function (e) {
    var d = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key]; if (!d) return;
    e.preventDefault(); stop(); r.value = Math.min(last, Math.max(0, Math.round(+r.value) + d)); draw();
  });
  b.addEventListener('click', function () { if (raf) stop(); else play(); });
  if ('IntersectionObserver' in window) new IntersectionObserver(function (e) { if (!e[0].isIntersecting && raf) stop(); }).observe(box);
  new MutationObserver(function () { now = -1; draw(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  draw();
})();
