/* Long grids show their first few items; a button underneath reveals the rest.
   Put data-collapse="N" on the grid. Items hidden by a filter (.is-hidden) are not counted,
   so a year filter and the fold work together. Videos in folded items are paused. */
(function () {
  var boxes = document.querySelectorAll('[data-collapse]');
  if (!boxes.length) return;

  /* Own styles, so the fold works even with an older cached stylesheet. */
  var css = document.createElement('style');
  css.textContent = '.is-folded{display:none!important}.fold-bar{display:flex;justify-content:center;margin-top:1.2rem}.fold-bar[hidden]{display:none}';
  document.head.appendChild(css);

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

  function setup(box) {
    var limit = parseInt(box.getAttribute('data-collapse'), 10) || 4;
    var bar = document.createElement('div');
    bar.className = 'fold-bar';
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'btn btn-sm fold-toggle';
    bar.appendChild(btn);
    box.parentNode.insertBefore(bar, box.nextSibling);
    var open = false;

    function apply() {
      var kids = Array.prototype.slice.call(box.children);
      var shown = kids.filter(function (c) { return !c.classList.contains('is-hidden'); });
      var extra = Math.max(0, shown.length - limit);
      kids.forEach(function (c) {
        var fold = !open && shown.indexOf(c) >= limit;
        if (c.classList.contains('is-folded') !== fold) c.classList.toggle('is-folded', fold);
        if (fold) c.querySelectorAll('video').forEach(function (v) { if (!v.paused) v.pause(); });
      });
      var t = TEXT[lang()];
      bar.hidden = extra === 0;
      btn.textContent = open ? t.less : t.more.replace('{n}', extra);
      btn.setAttribute('aria-expanded', String(open));
    }

    btn.addEventListener('click', function () {
      open = !open;
      apply();
      if (!open) {
        var sec = box.closest('section') || box;
        if (sec.getBoundingClientRect().top < 0) sec.scrollIntoView({ block: 'start' });
      }
    });
    /* Re-count when a filter hides items or the grid is rebuilt. */
    new MutationObserver(apply).observe(box, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
    apply();
    return apply;
  }

  var refresh = Array.prototype.map.call(boxes, setup);
  new MutationObserver(function () { refresh.forEach(function (f) { f(); }); })
    .observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
})();
