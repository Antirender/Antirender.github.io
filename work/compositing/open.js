/* Compositing in Nuke, the opening: frame 120 of the street plate and the same frame after tracking, grading and cleanup. */
(function () {
  var shot = document.querySelector('.cp-shot'), said = document.querySelector('.cp-said'); if (!shot || !window.Open) return;
  var w = Open.words({
    en: { raw: 'Camera plate', fin: 'Composite', ask: 'Three things differ between the two frames. Pull the line across the street to find them.', tell: 'Show the three', told: 'The stamp is painted out of the sign, the last letter is gone, and the frame by the door holds a tracked photo.', aria: 'How much of the camera plate shows' },
    zh: { raw: '原始素材', fin: '合成后', ask: '两张画面有三处不同。左右拖动中间的线，把它们找出来。', tell: '直接看答案', told: '招牌上的圆章被抹掉了，最后一个字母没了，门边的相框里贴进了一张跟踪好的照片。', aria: '原始素材露出多少' },
    tw: { raw: '原始素材', fin: '合成後', ask: '兩張畫面有三處不同。左右拖動中間的線，把它們找出來。', tell: '直接看答案', told: '招牌上的圓章被抹掉了，最後一個字母沒了，門邊的相框裡貼進了一張追蹤好的照片。', aria: '原始素材露出多少' },
    ja: { raw: '撮影素材', fin: '合成後', ask: '2 枚の画には違いが 3 か所あります。線を左右に動かして探してください。', tell: '答えを見る', told: '看板の丸いスタンプが消え、最後の 1 文字がなくなり、ドア横の額にはトラッキングした写真が入っています。', aria: '撮影素材を見せる幅' },
    fr: { raw: 'Plan tourné', fin: 'Après compositing', ask: 'Trois choses changent entre les deux images. Tirez la ligne pour les trouver.', tell: 'Montrer les trois', told: 'Le tampon de l’enseigne est effacé, la dernière lettre a disparu, et le cadre près de la porte contient une photo suivie.', aria: 'Part visible du plan tourné' },
    de: { raw: 'Rohmaterial', fin: 'Nach dem Compositing', ask: 'Die beiden Bilder unterscheiden sich an drei Stellen. Ziehen Sie die Linie, um sie zu finden.', tell: 'Alle drei zeigen', told: 'Der Stempel auf dem Schild ist wegretuschiert, der letzte Buchstabe fehlt, und im Rahmen an der Tür steckt ein getracktes Foto.', aria: 'Sichtbarer Anteil des Rohmaterials' }
  });
  var a = Open.el('span', 'cp-tag', shot), b = Open.el('span', 'cp-tag', shot); Open.el('div', 'cp-line', shot);
  /* rings, in parts of the 1280 by 720 frame, moved with the crop */
  var R = [[776, 74, 160], [457, 90, 78], [1042, 414, 130]].map(function (r) { var e = Open.el('div', 'cp-ring', shot); e.r = r; return e; });
  var r = Open.el('input', '', shot); r.type = 'range'; r.min = 0; r.max = 100; r.step = .5; r.value = 62;
  var txt = Open.el('span', '', said), key = Open.el('button', '', said), told = false;
  function set() { shot.style.setProperty('--k', r.value + '%'); }
  function rings() { var W = shot.clientWidth, H = shot.clientHeight, s = Math.max(W / 1280, H / 720), ox = (W - 1280 * s) * .5, oy = (H - 720 * s) * .2; R.forEach(function (e) { var q = e.r[2] * s; e.style.cssText = 'left:' + (ox + e.r[0] * s - q / 2) + 'px;top:' + (oy + e.r[1] * s - q / 2) + 'px;width:' + q + 'px;height:' + q + 'px'; }); }
  function draw() { a.textContent = w('raw'); b.textContent = w('fin'); txt.textContent = w(told ? 'told' : 'ask'); key.textContent = w('tell'); key.hidden = told; r.setAttribute('aria-label', w('aria')); shot.classList.toggle('is-told', told); }
  r.addEventListener('input', set); key.addEventListener('click', function () { told = true; draw(); r.focus({ preventScroll: true }); }); window.addEventListener('resize', rings);
  set(); rings(); Open.on(draw);
})();
