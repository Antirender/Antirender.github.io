/* Long grids show their first few items; a button underneath reveals the rest.
   Put data-collapse="N" on the grid, and data-collapse-sm="M" for a smaller count on phones
   (one column, 680px and under). Items hidden by a filter (.is-hidden) are not counted,
   so a year filter and the fold work together. Videos in folded items are paused. */
(function () {
  var boxes = document.querySelectorAll('[data-collapse]');
  if (!boxes.length) return;

  /* Own styles, so the fold works even with an older cached stylesheet. */
  var css = document.createElement('style');
  css.textContent = '.is-folded{display:none!important}.fold-bar{display:flex;justify-content:center;margin-top:1.2rem}.fold-bar[hidden]{display:none}' +
    '.fold-in{animation:foldIn var(--dur-3,.6s) var(--ease,cubic-bezier(.2,.7,.2,1)) both}.fold-out{animation:foldOut var(--dur-1,.15s) var(--ease-exit,ease-in) both;pointer-events:none}' +
    '@keyframes foldIn{from{opacity:0;transform:translateY(18px) scale(.985)}to{opacity:1;transform:none}}' +
    '@keyframes foldOut{to{opacity:0;transform:translateY(10px)}}' +
    '@media(prefers-reduced-motion:reduce){.fold-in,.fold-out{animation:none}}';
  document.head.appendChild(css);
  var reduced = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  var TEXT = {
    en: { more: 'Show {n} more', less: 'Show less' },
    zh: { more: '展开其余 {n} 项', less: '收起' },
    tw: { more: '展開其餘 {n} 項', less: '收起' },
    ja: { more: '残り {n} 件を表示', less: '閉じる' },
    fr: { more: 'Afficher {n} de plus', less: 'Réduire' },
    de: { more: '{n} weitere zeigen', less: 'Weniger zeigen' }
  };
  function lang() {
    var l = document.documentElement.getAttribute('lang') || 'en';
    if (l === 'zh-Hant' || l === 'zh-TW') return 'tw';
    if (l.indexOf('zh') === 0) return 'zh';
    l = l.slice(0, 2);
    return TEXT[l] ? l : 'en';
  }

  /* an opened list stays open when the visitor comes back to the page */
  function saved(key) { try { return sessionStorage.getItem(key) === '1'; } catch (_) { return false; } }
  function save(key, v) { try { sessionStorage.setItem(key, v ? '1' : '0'); } catch (_) {} }

  function setup(box, idx) {
    var wide = parseInt(box.getAttribute('data-collapse'), 10) || 4;
    var small = parseInt(box.getAttribute('data-collapse-sm'), 10) || wide;
    var phone = window.matchMedia ? matchMedia('(max-width: 680px)') : null;
    var limit = phone && phone.matches ? small : wide;
    var key = 'fold:' + location.pathname + ':' + idx;
    var bar = document.createElement('div');
    bar.className = 'fold-bar';
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'btn btn-sm fold-toggle';
    bar.appendChild(btn);
    box.parentNode.insertBefore(bar, box.nextSibling);
    var open = saved(key);

    function apply() {
      var kids = Array.prototype.slice.call(box.children);
      var shown = kids.filter(function (c) { return !c.classList.contains('is-hidden'); });
      var extra = Math.max(0, shown.length - limit);
      var n = 0;
      kids.forEach(function (c) {
        var fold = !open && shown.indexOf(c) >= limit;
        if (c.classList.contains('is-folded') !== fold) {
          c.classList.toggle('is-folded', fold);
          /* items that just appeared rise in one after another */
          if (!fold && open && !reduced) {
            var d = Math.min(n++ * 55, 500);
            c.style.animationDelay = d + 'ms';
            c.classList.add('fold-in');
            /* clear the class afterwards so hover effects on the card work again */
            setTimeout(function () { c.classList.remove('fold-in'); c.style.animationDelay = ''; }, d + 650);
          }
        }
        if (fold) c.querySelectorAll('video').forEach(function (v) { if (!v.paused) v.pause(); });
      });
      var t = TEXT[lang()];
      bar.hidden = extra === 0;
      btn.textContent = open ? t.less : t.more.replace('{n}', extra);
      btn.setAttribute('aria-expanded', String(open));
    }

    var busy = false;
    btn.addEventListener('click', function () {
      if (busy) return;
      if (!open) { open = true; save(key, true); apply(); return; }
      /* closing: the extra items fade out first, then fold away */
      var kids = Array.prototype.slice.call(box.children).filter(function (c) { return !c.classList.contains('is-hidden'); });
      var going = kids.slice(limit);
      function close() {
        going.forEach(function (c) { c.classList.remove('fold-out', 'fold-in'); });
        open = false; busy = false; save(key, false);
        apply();
        var sec = box.closest('section') || box;
        if (sec.getBoundingClientRect().top < 0) sec.scrollIntoView({ block: 'start', behavior: reduced ? 'auto' : 'smooth' });
      }
      if (reduced || !going.length) { close(); return; }
      busy = true;
      going.forEach(function (c) { c.style.animationDelay = ''; c.classList.remove('fold-in'); c.classList.add('fold-out'); });
      /* wait for the fade out (--dur-1) before folding */
      var out = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--dur-1')) * 1000 || 150;
      setTimeout(close, out + 30);
    });
    /* Re-count when a filter hides items or the grid is rebuilt. */
    new MutationObserver(apply).observe(box, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
    if (phone && small !== wide) {
      var onSize = function () { limit = phone.matches ? small : wide; apply(); };
      if (phone.addEventListener) phone.addEventListener('change', onSize); else if (phone.addListener) phone.addListener(onSize);
    }
    apply();
    return apply;
  }

  var refresh = Array.prototype.map.call(boxes, setup);
  new MutationObserver(function () { refresh.forEach(function (f) { f(); }); })
    .observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
})();
