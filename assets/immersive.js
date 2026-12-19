/* Immersive top for the product pages (December 2026). Styles and the idea: assets/immersive.css.
   Classes on <html>: imm-away once the first lines have scrolled out of sight, imm-show while the header is called
   back (imm-called from the first call on, so it may slide), imm-nav-on while the links to the parts of the page are called back with it.
   Mouse: any real move shows the header; it leaves after a short rest, or as soon as the page scrolls down. Near the
   top edge it stays, and the links unfold. Touch and pen: scrolling up shows it, scrolling down hides it.
   Keyboard: it shows while the focus is inside it. The previous version of the page keeps the normal header. */
(function () {
  var root = document.documentElement;
  var head = document.querySelector('.site-header'), nav = document.querySelector('.imm-nav');
  var box = document.querySelector('[data-version="latest"]');
  if (!head || !nav || !box) return;
  var REST = 1800, timer = 0, inZone = false, lastX = null, lastY = null, lastTop = window.scrollY, run = 0, H = 60;

  function measure() { H = head.offsetHeight; root.style.setProperty('--imm-head', H + 'px'); }
  function has(c) { return root.classList.contains(c); }
  function set(c, on) { root.classList.toggle(c, on); }
  function focused() { var a = document.activeElement; return !!a && (nav.contains(a) || head.contains(a)) && a.matches(':focus-visible'); }
  function busy() { var a = document.activeElement; return inZone || focused() || nav.classList.contains('is-open') || (a && a.matches('.lang-sel')); }
  function hide() { clearTimeout(timer); set('imm-show', false); set('imm-nav-on', false); }
  function rest() { clearTimeout(timer); timer = setTimeout(function () { if (busy()) rest(); else hide(); }, REST); }
  function show(withNav) { if (!has('imm-away')) return; set('imm-called', true); set('imm-show', true); set('imm-nav-on', !!withNav); rest(); }

  function place() {
    var y = window.scrollY;
    if (box.hidden) { set('imm-away', false); set('imm-called', false); hide(); return; }
    /* a header that is on screen keeps its place until the page is back at the very top */
    var away = y > H + 48 || (has('imm-away') && (has('imm-show') ? y > 0 : y > H));
    if (!away) { set('imm-called', false); hide(); }
    set('imm-away', away);
  }

  window.addEventListener('scroll', function () {
    var y = window.scrollY, d = y - lastTop;
    lastTop = y;
    run = (d > 0) === (run > 0) ? run + d : d;
    place();
    if (run > 6 && !focused() && !nav.classList.contains('is-open')) { inZone = false; hide(); }
    else if (run < -30 && window.matchMedia('(hover: none)').matches) show(false);
  }, { passive: true });

  document.addEventListener('pointermove', function (e) {
    if (e.pointerType !== 'mouse') return;
    /* the browser also reports a move when the page scrolls under a still mouse: leave that out */
    var moved = lastX !== null && Math.abs(e.clientX - lastX) + Math.abs(e.clientY - lastY) > 2;
    lastX = e.clientX; lastY = e.clientY;
    if (!moved || box.hidden) return;
    inZone = e.clientY < H + (has('imm-nav-on') ? nav.offsetHeight : 0);
    show(inZone || focused());
  }, { passive: true });
  document.documentElement.addEventListener('mouseleave', function () { inZone = false; });

  [head, nav].forEach(function (el) {
    el.addEventListener('focusin', function () { if (focused()) show(true); });
  });
  /* a hidden header would be skipped by the Tab key: the key itself calls it back when the focus is at the start */
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Tab' && (document.activeElement === document.body || document.activeElement.matches('.skip-link'))) show(true);
    if (e.key === 'Escape' && has('imm-show') && !nav.classList.contains('is-open')) { inZone = false; hide(); }
  });

  new MutationObserver(place).observe(box, { attributes: true, attributeFilter: ['hidden'] });
  window.addEventListener('resize', function () { measure(); place(); });
  window.addEventListener('load', measure);
  measure(); place();
})();
