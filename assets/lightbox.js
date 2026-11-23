/* Click a photo to see it large.
   Every [data-lightbox] block is one gallery: the side buttons, the arrow keys or a swipe step
   through its photos. Esc, the close button or a click on the dark area closes the viewer.
   Images inside links are left alone, since those open a page instead. */
(function () {
  var groups = document.querySelectorAll('[data-lightbox]');
  if (!groups.length || typeof HTMLDialogElement !== 'function') return;

  var TEXT = {
    en: { open: 'View larger: ', close: 'Close', prev: 'Previous photo', next: 'Next photo' },
    'zh-CN': { open: '查看大图：', close: '关闭', prev: '上一张', next: '下一张' },
    'zh-TW': { open: '查看大圖：', close: '關閉', prev: '上一張', next: '下一張' },
    ja: { open: '拡大表示：', close: '閉じる', prev: '前の写真', next: '次の写真' },
    fr: { open: 'Agrandir : ', close: 'Fermer', prev: 'Photo précédente', next: 'Photo suivante' },
    de: { open: 'Vergrößern: ', close: 'Schließen', prev: 'Vorheriges Foto', next: 'Nächstes Foto' }
  };
  var select = document.querySelector('.lang-sel');
  function text() { return TEXT[select && select.value] || TEXT.en; }

  var dlg = document.createElement('dialog');
  dlg.className = 'lightbox';
  dlg.innerHTML =
    '<figure><img alt="" decoding="async"><figcaption></figcaption></figure>' +
    '<span class="lb-count" aria-live="polite"></span>' +
    '<button class="lb-btn lb-close" type="button">&times;</button>' +
    '<button class="lb-btn lb-prev" type="button">&lsaquo;</button>' +
    '<button class="lb-btn lb-next" type="button">&rsaquo;</button>';
  document.body.appendChild(dlg);
  var big = dlg.querySelector('img');
  var cap = dlg.querySelector('figcaption');
  var count = dlg.querySelector('.lb-count');
  var closeBtn = dlg.querySelector('.lb-close');
  var prevBtn = dlg.querySelector('.lb-prev');
  var nextBtn = dlg.querySelector('.lb-next');

  var list = [], at = 0, thumbs = [];

  function captionFor(im) {
    var fig = im.closest('figure');
    var fc = fig && fig.querySelector('figcaption');
    return fc ? fc.textContent.trim() : im.alt;
  }
  function show(i) {
    at = (i + list.length) % list.length;
    var im = list[at];
    big.src = im.currentSrc || im.src;
    big.alt = im.alt;
    cap.textContent = captionFor(im);
    count.textContent = list.length > 1 ? (at + 1) + ' / ' + list.length : '';
    dlg.classList.toggle('is-single', list.length < 2);
  }
  function label() {
    var t = text();
    closeBtn.setAttribute('aria-label', t.close);
    prevBtn.setAttribute('aria-label', t.prev);
    nextBtn.setAttribute('aria-label', t.next);
    thumbs.forEach(function (im) { im.setAttribute('aria-label', t.open + im.alt); });
  }
  function open(imgs, i) {
    list = imgs;
    show(i);
    dlg.showModal();
  }

  Array.prototype.forEach.call(groups, function (g) {
    var imgs = Array.prototype.filter.call(g.querySelectorAll('img'), function (im) { return !im.closest('a'); });
    imgs.forEach(function (im, i) {
      thumbs.push(im);
      im.classList.add('lb-thumb');
      im.tabIndex = 0;
      im.setAttribute('role', 'button');
      im.setAttribute('aria-haspopup', 'dialog');
      im.addEventListener('click', function () { open(imgs, i); });
      im.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(imgs, i); }
      });
    });
  });

  closeBtn.addEventListener('click', function () { dlg.close(); });
  prevBtn.addEventListener('click', function () { show(at - 1); });
  nextBtn.addEventListener('click', function () { show(at + 1); });
  dlg.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowLeft') { e.preventDefault(); show(at - 1); }
    if (e.key === 'ArrowRight') { e.preventDefault(); show(at + 1); }
  });
  /* The figure fills the screen, so a click anywhere but the photo, caption or buttons closes. */
  dlg.addEventListener('click', function (e) {
    if (e.target === dlg || e.target.tagName === 'FIGURE') dlg.close();
  });
  var startX = null;
  dlg.addEventListener('pointerdown', function (e) { startX = e.clientX; });
  dlg.addEventListener('pointerup', function (e) {
    if (startX === null || list.length < 2) return;
    var dx = e.clientX - startX;
    startX = null;
    if (Math.abs(dx) > 50) show(at + (dx < 0 ? 1 : -1));
  });

  if (select) select.addEventListener('change', label);
  label();
})();
