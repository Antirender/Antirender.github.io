/* Click a photo to see it large.
   Every [data-lightbox] block is one gallery: the side buttons, the arrow keys or a swipe step
   through its photos. Esc, the close button or a click on the dark area closes the viewer.
   Images inside links are left alone, since those open a page instead.
   24 December 2026: case pages need no mark. There, every picture with a larger file opens here, and
   the whole project is one gallery, so the arrow keys go through all of its pictures that are on show.
   A link to the picture's own file opens here too; with a modifier key it still opens in a new tab.
   A second click on the picture shows it at its real size, for the small print in documents. */
(function () {
  var groups = document.querySelectorAll('[data-lightbox]');
  /* the version on show; an older version of a page keeps the viewer it came with */
  var page = document.querySelector('[data-version="latest"]') || document.querySelector('.content');
  if ((!groups.length && !page) || typeof HTMLDialogElement !== 'function') return;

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
    /* innerText leaves out the five languages that are not on show (textContent held all six) */
    return (fc && (fc.innerText || '').trim()) || im.alt;
  }
  function show(i) {
    at = (i + list.length) % list.length;
    var im = list[at];
    big.src = im._file || im.currentSrc || im.src;
    dlg.classList.remove('is-full');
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

  /* ---- case pages ---- */
  var FILE = /\.(webp|avif|jpe?g|png|svg)(\?|#|$)/i;
  /* the largest file a picture has: the one it links to, or the widest in its srcset */
  function largest(im) {
    var a = im.closest('a');
    if (a) return FILE.test(a.getAttribute('href') || '') ? { url: a.href, w: Infinity } : null;
    var best = { url: im.src, w: +im.getAttribute('width') || 0 };
    (im.getAttribute('srcset') || '').split(',').forEach(function (part) {
      var m = part.trim().match(/^(\S+)\s+(\d+)w$/);
      if (m && +m[2] > best.w) best = { url: new URL(m[1], document.baseURI).href, w: +m[2] };
    });
    return best;
  }
  if (page && !groups.length) {
    var pics = Array.prototype.filter.call(page.querySelectorAll('figure img'), function (im) {
      if (!im.alt || im.hasAttribute('onclick') || im.closest('button, label, summary, [role="button"], [data-slot], [data-nozoom]')) return false;
      var f = largest(im);
      if (!f) return false;
      im._file = f.url;
      im._w = f.w;
      return true;
    });
    var onShow = function (im) {
      var w = im.getBoundingClientRect().width;
      return im.offsetParent !== null && w > 40 && im._w > w * 1.1;
    };
    pics.forEach(function (im) {
      var a = im.closest('a');
      var target = a || im;
      if (!a) {
        im.tabIndex = 0;
        im.setAttribute('role', 'button');
        thumbs.push(im);
      }
      im.classList.add('lb-thumb');
      target.setAttribute('aria-haspopup', 'dialog');
      function start(e) {
        if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || !onShow(im)) return;
        e.preventDefault();
        var now = pics.filter(onShow);
        open(now, now.indexOf(im));
      }
      target.addEventListener('click', start);
      if (!a) im.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') start(e); });
    });
  }
  /* real size: only offered when the file is clearly larger than what the screen shows */
  big.addEventListener('click', function (e) {
    if (dlg.classList.contains('is-full')) { dlg.classList.remove('is-full'); return; }
    var r = big.getBoundingClientRect(), box = big.parentNode;
    if (big.naturalWidth <= r.width * 1.15) return;
    dlg.classList.add('is-full');
    /* the point that was clicked stays under the pointer's half of the screen */
    box.scrollLeft = (e.clientX - r.left) / r.width * box.scrollWidth - box.clientWidth / 2;
    box.scrollTop = (e.clientY - r.top) / r.height * box.scrollHeight - box.clientHeight / 2;
  });
  big.addEventListener('load', function () {
    dlg.classList.toggle('can-full', big.naturalWidth > big.getBoundingClientRect().width * 1.15);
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
    if (startX === null || list.length < 2 || dlg.classList.contains('is-full')) return;
    var dx = e.clientX - startX;
    startX = null;
    if (Math.abs(dx) > 50) show(at + (dx < 0 ? 1 : -1));
  });

  if (select) select.addEventListener('change', label);
  label();
})();
