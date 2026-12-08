/* Chapter nav on case study pages: highlight the chapter on screen and keep its link in view.
   A dark pill slides to the current chapter, and a thin line along the bottom shows how far
   down the page the reader is. */
(function () {
  var links = [].slice.call(document.querySelectorAll('.chapter-nav a'));
  if (!links.length || !('IntersectionObserver' in window)) return;
  var navs = [].slice.call(document.querySelectorAll('.chapter-nav'));

  /* the bar sticks right under the header, whose height changes with the screen and the language,
     and a jump to a chapter stops below both bars */
  var root = document.documentElement, head = document.querySelector('.site-header');
  function measure() {
    if (head) root.style.setProperty('--head-h', head.offsetHeight + 'px');
    var shown = navs.filter(function (n) { return n.offsetParent; })[0];
    if (shown) root.style.setProperty('--cn-h', shown.offsetHeight + 'px');
  }
  measure();
  if ('ResizeObserver' in window) new ResizeObserver(measure).observe(head || root);
  else addEventListener('resize', measure);

  /* one pill per nav, moved under the current link */
  var pills = navs.map(function (nav) {
    var p = document.createElement('span');
    p.className = 'cn-pill still';
    p.setAttribute('aria-hidden', 'true');
    nav.insertBefore(p, nav.firstChild);
    nav.classList.add('has-pill');
    return p;
  });
  function placePill(nav, a, still) {
    var p = pills[navs.indexOf(nav)];
    if (!p) return;
    if (!a || !a.offsetWidth) { p.classList.remove('on'); return; }
    if (still) p.classList.add('still');
    p.style.width = a.offsetWidth + 'px';
    p.style.height = a.offsetHeight + 'px';
    p.style.transform = 'translate(' + a.offsetLeft + 'px,' + a.offsetTop + 'px)';
    p.classList.add('on');
    if (still) { void p.offsetWidth; p.classList.remove('still'); }
  }
  function current(nav) { return nav.querySelector('a.on'); }
  var placed = false;

  var byId = {};
  links.forEach(function (a) { byId[a.getAttribute('href').slice(1)] = a; });
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      links.forEach(function (a) {
        var on = a === byId[e.target.id];
        a.classList.toggle('on', on);
        if (on) {
          a.setAttribute('aria-current', 'true');
          var nav = a.parentNode;
          if (nav.scrollWidth > nav.clientWidth) nav.scrollLeft = a.offsetLeft - (nav.clientWidth - a.offsetWidth) / 2;
          placePill(nav, a, !placed);
          placed = true;
        } else a.removeAttribute('aria-current');
      });
    });
  }, { rootMargin: '-40% 0px -55% 0px' });
  Object.keys(byId).forEach(function (id) { var s = document.getElementById(id); if (s) io.observe(s); });

  /* link widths change with the language and the web font */
  function refit() { navs.forEach(function (nav) { var a = current(nav); if (a) placePill(nav, a, true); }); }
  window.addEventListener('resize', refit);
  new MutationObserver(refit).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(refit);

  /* reading progress */
  var queued = false;
  function progress() {
    queued = false;
    var max = document.documentElement.scrollHeight - innerHeight;
    var k = max > 0 ? Math.min(1, Math.max(0, scrollY / max)) : 0;
    navs.forEach(function (nav) { nav.style.setProperty('--cn-p', k.toFixed(4)); });
  }
  window.addEventListener('scroll', function () { if (!queued) { queued = true; requestAnimationFrame(progress); } }, { passive: true });
  window.addEventListener('resize', progress);
  progress();
})();
