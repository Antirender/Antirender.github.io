/* Version switch on case study pages (Latest / Previous, or Original / Latest / Previous).
   Markup: .ver-toggle with button[data-v], and containers with [data-version].
   The container without the hidden attribute is the default; #<version> in the URL opens another one.
   Interactive blocks that need unique ids (live charts, calculators, a hero video) exist once:
   each sits in a [data-piece] element, and the versions hold a [data-slot] of the same name.
   Switching moves every piece into the visible version, then fires a resize so charts and
   embedded pages fit again.
   Loading: a hidden version downloads nothing. Its images are loading="lazy" (the browser fetches
   them only once they are shown and near the screen) and its videos wait with preload="none".
   When someone points at, focuses or touches a version button, the first few images of that
   version start downloading, so they are ready by the time the click lands; the rest arrive
   while scrolling. Data Saver and 2G connections skip that head start. */
(function () {
  var toggles = document.querySelectorAll('.ver-toggle');
  if (!toggles.length) return;
  var buttons = document.querySelectorAll('.ver-toggle button[data-v]');
  var first = [].filter.call(document.querySelectorAll('[data-version]'), function (el) { return !el.hidden; })[0];
  var defaultV = first ? first.getAttribute('data-version') : 'latest';

  function has(v) { return !!document.querySelector('[data-version="' + v + '"]'); }

  function place(v) {
    document.querySelectorAll('[data-version="' + v + '"] [data-slot]').forEach(function (slot) {
      var piece = document.querySelector('[data-piece="' + slot.getAttribute('data-slot') + '"]');
      if (piece && piece.parentNode !== slot) slot.appendChild(piece);
    });
  }

  var warmed = {};
  function lowData() {
    var c = navigator.connection;
    return !!(c && (c.saveData || /(^|-)2g$/.test(c.effectiveType || '')));
  }
  function warm(v) {
    if (warmed[v] || lowData()) return;
    var box = document.querySelector('[data-version="' + v + '"]');
    if (!box || !box.hidden) return;
    warmed[v] = true;
    var imgs = box.querySelectorAll('img[src]');
    for (var i = 0, n = 0; i < imgs.length && n < 6; i++) {
      var im = new Image();
      if (imgs[i].srcset) { im.sizes = imgs[i].sizes; im.srcset = imgs[i].srcset; }
      im.src = imgs[i].getAttribute('src');
      n++;
    }
  }
  function wake(v) {
    document.querySelectorAll('[data-version="' + v + '"] video[data-preload]').forEach(function (vid) {
      vid.preload = vid.getAttribute('data-preload');
      vid.removeAttribute('data-preload');
    });
    /* an embedded page in a hidden version loads only once its version is shown */
    document.querySelectorAll('[data-version="' + v + '"] iframe[data-src]').forEach(function (f) {
      f.src = f.getAttribute('data-src');
      f.removeAttribute('data-src');
    });
  }

  function show(v, remember) {
    document.querySelectorAll('[data-version]').forEach(function (el) {
      el.hidden = el.getAttribute('data-version') !== v;
    });
    place(v);
    wake(v);
    buttons.forEach(function (b) {
      b.setAttribute('aria-pressed', b.getAttribute('data-v') === v ? 'true' : 'false');
    });
    try { window.dispatchEvent(new Event('resize')); } catch (_) {}
    if (remember) {
      try { history.replaceState(null, '', v === defaultV ? location.pathname + location.search : '#' + v); } catch (_) {}
    }
  }

  buttons.forEach(function (b) {
    var v = b.getAttribute('data-v');
    b.addEventListener('click', function () { show(v, true); });
    ['pointerenter', 'focus', 'touchstart'].forEach(function (type) {
      b.addEventListener(type, function () { warm(v); }, { passive: true });
    });
  });
  wake(defaultV);
  var h = location.hash.slice(1);
  if (h && h !== defaultV && has(h)) show(h, false);
  /* #original was the first name of the previous version on pages that have no original */
  else if (h === 'original' && !has('original') && has('previous')) show('previous', false);
})();
