/* Videos marked data-autoplay play muted and looped while at least half of them is on screen,
   like a moving picture. The controls stay, so a viewer can turn the sound on.
   A video the viewer paused stays paused. No autoplay with reduced motion or data saver. */
(function () {
  var vids = Array.prototype.slice.call(document.querySelectorAll('video[data-autoplay]'));
  if (!vids.length || !('IntersectionObserver' in window)) return;
  if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (navigator.connection && navigator.connection.saveData) return;

  vids.forEach(function (v) {
    v.muted = true; v.defaultMuted = true; v.loop = true; v.playsInline = true;
    v.addEventListener('pause', function () {
      /* a pause this script did not make came from the viewer */
      if (Date.now() - (v._autoPause || 0) > 400 && !v.ended) v._held = true;
    });
    v.addEventListener('play', function () { v._held = false; });
  });

  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      var v = e.target;
      if (e.isIntersecting) {
        if (v._held || !v.paused) return;
        if (v.preload === 'none') v.preload = 'auto';
        var p = v.play();
        if (p && p.catch) p.catch(function () {});
      } else if (!v.paused) {
        v._autoPause = Date.now();
        v.pause();
      }
    });
  }, { threshold: 0.5 });
  vids.forEach(function (v) { io.observe(v); });
})();
