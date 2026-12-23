/* Green Sheridan Garden Club, the opening: point at a version, tap it or reach it with the keyboard, and it opens. */
(function () {
  var row = document.querySelector('.gg-row'), say = document.querySelector('.gg-say'); if (!row || !window.Open) return;
  var b = [].slice.call(row.children), at = 3;
  var w = Open.words({
    en: { s: ['V1: a dark purple header and plain white panels.', 'V2: greyscale, with every section in its box.', 'V4: still grey, with sketch style type and room for pictures.', 'V7: the finished home page, in mint and butter yellow.'] },
    zh: { s: ['V1：深紫色页头和朴素的白色区块。', 'V2：灰度，每个部分都放进方框。', 'V4：还是灰度，换上手写风格的字，给图片留好位置。', 'V7：完成的首页，薄荷绿配奶油黄。'] },
    tw: { s: ['V1：深紫色頁首和樸素的白色區塊。', 'V2：灰階，每個部分都放進方框。', 'V4：還是灰階，換上手寫風格的字，給圖片留好位置。', 'V7：完成的首頁，薄荷綠配奶油黃。'] },
    ja: { s: ['V1：濃い紫のヘッダーと、飾りのない白いパネル。', 'V2：グレースケールで、各セクションを枠に収めた版。', 'V4：まだグレーのまま、手描き風の文字と画像の場所を用意。', 'V7：完成したホームページ。ミントとバターイエロー。'] },
    fr: { s: ['V1 : un en-tête violet foncé et des panneaux blancs tout simples.', 'V2 : en niveaux de gris, chaque section dans son cadre.', 'V4 : toujours en gris, avec une écriture façon croquis et la place des images.', 'V7 : la page d’accueil terminée, menthe et jaune beurre.'] },
    de: { s: ['V1: ein dunkelvioletter Kopf und schlichte weiße Flächen.', 'V2: Graustufen, jeder Abschnitt in seinem Rahmen.', 'V4: noch grau, mit Schrift wie von Hand und Platz für Bilder.', 'V7: die fertige Startseite in Mint und Buttergelb.'] }
  });
  function open(i) { at = i; b.forEach(function (x, k) { x.setAttribute('aria-pressed', String(k === i)); }); say.textContent = w('s')[i]; }
  b.forEach(function (x, i) {
    x.addEventListener('click', function () { open(i); }); x.addEventListener('focus', function () { if (x.matches(':focus-visible')) open(i); });
    x.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') open(i); });
  });
  Open.on(function () { open(at); });
})();
