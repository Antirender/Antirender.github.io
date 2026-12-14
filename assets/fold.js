/* The background, research and process chapters on case pages open as a list of conclusions,
   so a reader can skim the headlines (December 2026: background and research joined after user testing
   said the pages were a lot of text). Each h3 directly inside one of them is a headline that states the result; everything after
   it, up to the next h3, folds into a body that opens when the headline is clicked.
   A button above the first headline opens or closes all of them.
   Folded bodies use hidden="until-found", so find in page still reaches the text and opens it.
   Links to anything inside a fold (#id) open that fold first.
   Without JavaScript nothing folds. */
(function () {
  /* var sections = document.querySelectorAll('section#process'); */
  var sections = document.querySelectorAll('section#brief, section#background, section#research, section#process');
  if (!sections.length) return;
  var reduced = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var untilFound = 'onbeforematch' in document.body;

  var L = ['en', 'zh', 'tw', 'ja', 'fr', 'de'];
  var TEXT = {
    open: ['Open all details', '展开全部细节', '展開全部細節', 'すべての詳細を開く', 'Tout déplier', 'Alle Details öffnen'],
    close: ['Close all details', '收起全部细节', '收合全部細節', 'すべての詳細を閉じる', 'Tout replier', 'Alle Details schließen']
  };
  function spans(key) {
    return TEXT[key].map(function (t, i) { return '<span data-lang="' + L[i] + '">' + t + '</span>'; }).join('');
  }

  var folds = [];
  var n = 0;

  function isOpen(f) { return f.btn.getAttribute('aria-expanded') === 'true'; }
  function setOpen(f, open, animate) {
    f.btn.setAttribute('aria-expanded', String(open));
    f.h.classList.toggle('is-open', open);
    if (open) {
      f.body.removeAttribute('hidden');
      if (animate && !reduced) {
        f.body.classList.remove('fold-anim');
        void f.body.offsetWidth;
        f.body.classList.add('fold-anim');
      }
    } else if (untilFound) {
      f.body.setAttribute('hidden', 'until-found');
    } else {
      f.body.hidden = true;
    }
  }
  /* charts and calculators inside a body measure themselves on resize */
  function refit() { try { window.dispatchEvent(new Event('resize')); } catch (_) {} }

  /* keep an element at the same place on screen while content around it changes */
  function hold(el, change) {
    var before = el.getBoundingClientRect().top;
    change();
    var root = document.documentElement, sb = root.style.scrollBehavior;
    root.style.scrollBehavior = 'auto';
    window.scrollBy(0, el.getBoundingClientRect().top - before);
    root.style.scrollBehavior = sb;
  }

  function sync() { folds.forEach(function (f) { if (f.sync) f.sync(); }); }

  sections.forEach(function (sec) {
    var heads = Array.prototype.filter.call(sec.children, function (c) { return c.tagName === 'H3'; });
    if (heads.length < 2) return;
    var mine = [];

    heads.forEach(function (h) {
      var body = document.createElement('div');
      body.className = 'fold-body';
      body.id = 'fold-' + (++n);
      var next = h.nextElementSibling;
      while (next && next.tagName !== 'H3' && next.tagName !== 'H2') {
        var move = next;
        next = next.nextElementSibling;
        body.appendChild(move);
      }
      if (!body.children.length) return;
      h.parentNode.insertBefore(body, h.nextSibling);

      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'fold-h';
      btn.setAttribute('aria-controls', body.id);
      while (h.firstChild) btn.appendChild(h.firstChild);
      var ic = document.createElement('span');
      ic.className = 'fold-ic';
      ic.setAttribute('aria-hidden', 'true');
      btn.appendChild(ic);
      h.appendChild(btn);
      h.classList.add('fold-head');

      var f = { h: h, btn: btn, body: body };
      setOpen(f, false, false);
      btn.addEventListener('click', function () {
        var open = !isOpen(f);
        setOpen(f, open, true);
        if (open) refit();
        sync();
      });
      /* find in page opened it */
      body.addEventListener('beforematch', function () { setOpen(f, true, false); refit(); sync(); });
      mine.push(f);
      folds.push(f);
    });
    if (mine.length) mine[mine.length - 1].body.classList.add('fold-end');
    if (mine.length < 2) {
      mine.forEach(function (f) { setOpen(f, true, false); });
      return;
    }

    var bar = document.createElement('div');
    bar.className = 'fold-all';
    var all = document.createElement('button');
    all.type = 'button';
    all.className = 'fold-all-btn';
    all.setAttribute('aria-expanded', 'false');
    all.innerHTML = '<span class="fold-all-open">' + spans('open') + '</span><span class="fold-all-close">' + spans('close') + '</span>';
    bar.appendChild(all);
    sec.insertBefore(bar, mine[0].h);
    all.addEventListener('click', function () {
      var open = all.getAttribute('aria-expanded') !== 'true';
      hold(all, function () { mine.forEach(function (f) { setOpen(f, open, false); }); });
      if (open) refit();
      sync();
    });
    function syncAll() { all.setAttribute('aria-expanded', String(mine.every(isOpen))); }
    mine.forEach(function (f) { f.sync = syncAll; });
  });

  /* open the fold that holds a linked target */
  function reveal(id) {
    if (!id) return null;
    var el;
    try { el = document.getElementById(decodeURIComponent(id)); } catch (_) { el = null; }
    if (!el) return null;
    var hit = false;
    folds.forEach(function (f) {
      if (f.body.contains(el) && !isOpen(f)) { setOpen(f, true, false); hit = true; }
    });
    if (hit) { refit(); sync(); }
    return hit ? el : null;
  }
  var target = reveal(location.hash.slice(1));
  if (target) setTimeout(function () { target.scrollIntoView(); }, 0);
  window.addEventListener('hashchange', function () { reveal(location.hash.slice(1)); });
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href^="#"]');
    if (a) reveal(a.getAttribute('href').slice(1));
  }, true);
  /* printing shows everything */
  window.addEventListener('beforeprint', function () { folds.forEach(function (f) { f.body.removeAttribute('hidden'); }); });
  window.addEventListener('afterprint', function () {
    folds.forEach(function (f) { if (!isOpen(f)) setOpen(f, false, false); });
  });
})();
