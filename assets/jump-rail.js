/* On-page section nav that follows the scroll.
   Wide screens: a fixed vertical timeline beside the content, a dot per section and a line that fills up to the current one.
   Narrow screens: a sticky strip of chips under the header that keeps the current chip in view.
   Sections without their own link (discography, process, sound design) count toward the link above them. */
(function () {
  var rail = document.getElementById('jumpRail');
  if (!rail) return;
  var ol = rail.querySelector('ol');
  var items = Array.prototype.slice.call(rail.querySelectorAll('li'));
  var header = document.getElementById('siteHeader');
  var wide = window.matchMedia('(min-width: 1320px)');
  var root = document.documentElement;

  var byId = {};
  items.forEach(function (li) { byId[li.querySelector('a').getAttribute('href').slice(1)] = li; });
  var sections = [], owner = null;
  Array.prototype.forEach.call(document.querySelectorAll('main section[id]'), function (s) {
    if (byId[s.id]) owner = byId[s.id];
    if (owner) sections.push({ el: s, li: owner });
  });

  var current = null;

  function headH() { return header ? header.offsetHeight : 0; }

  function measure() {
    var h = headH();
    root.style.setProperty('--head-h', h + 'px');
    root.style.scrollPaddingTop = (h + (wide.matches ? 16 : rail.offsetHeight + 8)) + 'px';
    if (wide.matches && items.length) {
      var first = items[0], last = items[items.length - 1];
      var c0 = first.offsetTop + first.offsetHeight / 2;
      ol.style.setProperty('--line-top', c0 + 'px');
      ol.style.setProperty('--line', (last.offsetTop + last.offsetHeight / 2 - c0) + 'px');
    }
  }

  function update() {
    var line = headH() + (wide.matches ? 0 : rail.offsetHeight) + window.innerHeight * 0.3;
    var act = null;
    sections.forEach(function (s) { if (s.el.getBoundingClientRect().top <= line) act = s.li; });
    if (window.scrollY + window.innerHeight >= root.scrollHeight - 2 && sections.length) act = sections[sections.length - 1].li;
    var idx = items.indexOf(act);
    items.forEach(function (li, i) {
      li.classList.toggle('is-active', li === act);
      li.classList.toggle('is-past', idx > -1 && i < idx);
      var a = li.querySelector('a');
      if (li === act) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
    });
    if (wide.matches) {
      var first = items[0];
      var c0 = first.offsetTop + first.offsetHeight / 2;
      var ca = act ? act.offsetTop + act.offsetHeight / 2 : c0;
      ol.style.setProperty('--fill', (ca - c0) + 'px');
    } else if (act && act !== current) {
      ol.scrollTo({ left: act.offsetLeft - (ol.clientWidth - act.offsetWidth) / 2, behavior: current ? 'smooth' : 'auto' });
    }
    current = act;
  }

  var ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () { ticking = false; update(); });
  }
  function refresh() { measure(); current = null; update(); }

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', refresh);
  if (wide.addEventListener) wide.addEventListener('change', refresh);
  window.addEventListener('load', refresh);
  /* labels change length with the language */
  var sel = document.querySelector('.lang-sel');
  if (sel) sel.addEventListener('change', function () { setTimeout(refresh, 0); });
  refresh();
})();
