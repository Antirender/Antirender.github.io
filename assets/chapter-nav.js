/* Chapter nav on case study pages: highlight the chapter on screen and keep its link in view.
   A dark pill slides to the current chapter, and a thin line along the bottom shows how far
   down the page the reader is. */
(function () {
  var links = [].slice.call(document.querySelectorAll('.chapter-nav a'));
  if (!links.length) return;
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
  function mark(id) {
    links.forEach(function (a) {
      var on = a === byId[id];
      a.classList.toggle('on', on);
      if (on) {
        a.setAttribute('aria-current', 'true');
        var nav = a.parentNode;
        if (nav.scrollWidth > nav.clientWidth) nav.scrollLeft = a.offsetLeft - (nav.clientWidth - a.offsetWidth) / 2;
        placePill(nav, a, !placed);
        placed = true;
      } else a.removeAttribute('aria-current');
    });
  }
  var spots = Object.keys(byId).map(function (id) { return document.getElementById(id); }).filter(Boolean);
  /* the current chapter is the last one that starts above the middle of the screen. Until 23 December 2026 an
     IntersectionObserver watched a thin band there: a fast scroll could jump over a short chapter, and a chapter
     that is a plain heading with no box around it (Trafalgar Labyrinth) went wrong on the way back up */
  var now = null, waiting = false;
  function find() {
    waiting = false;
    if (!spots.length || !spots[0].offsetParent) return;
    var id = null;
    spots.forEach(function (t) { if (t.getBoundingClientRect().top <= innerHeight * .45) id = t.id; });
    if (id === now) return;
    now = id;
    mark(id);
    if (!id) navs.forEach(function (nav) { placePill(nav, null); });
  }
  function ask() { if (!waiting) { waiting = true; requestAnimationFrame(find); } }
  window.addEventListener('scroll', ask, { passive: true });
  window.addEventListener('resize', ask);
  find();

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
