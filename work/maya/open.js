/* Opening of Seven Weeks in Maya (23 December 2026): the arcade room on six dates, wiped by hand.
   f runs from 0 (10 July) to 5 (16 August); between two whole numbers the line stands inside the picture. */
(function () {
  var st = document.querySelector('.ro-stage'), foot = document.querySelector('.ro-foot'); if (!st || !foot || !window.Open) return;
  var PIC = ['maya-modeling/room-0710.webp', 'maya-modeling/room-0804.webp', 'maya-modeling/room-0809.webp', '../image/alter/arcade-room-2.webp', 'maya-modeling/room-0810.webp', 'maya-surfacing/cover.webp'];
  var w = Open.words({
    en: { d: ['10 July', '4 August', '9 August, 12:48', '9 August, 16:33', '10 August', '16 August'], s: ['10 Jul', '4 Aug', '9 Aug', '9 Aug', '10 Aug', '16 Aug'], aria: 'Date of the picture', hint: 'Drag the line across the picture, or pick a date.',
      t: ['Grey boxes stand in for the walls, the cabinets and a shelf.', 'A table and stools arrive, and the cabinets get their shape.', 'Nine test renders in one day. The cabinets have their pictures.', 'The same afternoon: a wooden floor and plaster walls.', 'Brick walls, and the first neon sign.', 'Finished. Every cabinet has its colours.'] },
    zh: { d: ['7 月 10 日', '8 月 4 日', '8 月 9 日 12:48', '8 月 9 日 16:33', '8 月 10 日', '8 月 16 日'], s: ['7/10', '8/4', '8/9', '8/9', '8/10', '8/16'], aria: '画面的日期', hint: '在画面上拖动这条线，或者选一个日期。',
      t: ['灰盒子先占好墙、机台和货架的位置。', '多了桌子和凳子，机台有了形状。', '一天九张测试渲染，机台贴上了画面。', '同一天下午，试了木地板和灰泥墙。', '换成砖墙，挂上第一块霓虹灯牌。', '完成，每台机器都有了自己的颜色。'] },
    tw: { d: ['7 月 10 日', '8 月 4 日', '8 月 9 日 12:48', '8 月 9 日 16:33', '8 月 10 日', '8 月 16 日'], s: ['7/10', '8/4', '8/9', '8/9', '8/10', '8/16'], aria: '畫面的日期', hint: '在畫面上拖動這條線，或者選一個日期。',
      t: ['灰盒子先占好牆、機台和貨架的位置。', '多了桌子和凳子，機台有了形狀。', '一天九張測試算繪，機台貼上了畫面。', '同一天下午，試了木地板和灰泥牆。', '換成磚牆，掛上第一塊霓虹燈牌。', '完成，每台機器都有了自己的顏色。'] },
    ja: { d: ['7 月 10 日', '8 月 4 日', '8 月 9 日 12:48', '8 月 9 日 16:33', '8 月 10 日', '8 月 16 日'], s: ['7/10', '8/4', '8/9', '8/9', '8/10', '8/16'], aria: '画像の日付', hint: '画像の線をドラッグするか、日付を選んでください。',
      t: ['灰色の箱で、壁と筐体と棚の場所を決める。', 'テーブルと椅子が入り、筐体に形がつく。', '1 日に 9 枚のテスト。筐体に絵が入る。', '同じ日の午後、木の床としっくいの壁を試す。', 'れんがの壁と、最初のネオンサイン。', '完成。どの筐体にも色がついた。'] },
    fr: { d: ['10 juillet', '4 août', '9 août, 12 h 48', '9 août, 16 h 33', '10 août', '16 août'], s: ['10/7', '4/8', '9/8', '9/8', '10/8', '16/8'], aria: 'Date de l’image', hint: 'Faites glisser la ligne sur l’image, ou choisissez une date.',
      t: ['Des cubes gris marquent les murs, les bornes et une étagère.', 'Une table et des tabourets arrivent, les bornes prennent forme.', 'Neuf rendus d’essai en un jour. Les bornes ont leurs images.', 'Le même après-midi : un sol en bois et des murs de plâtre.', 'Des murs de brique, et le premier néon.', 'Terminé. Chaque borne a ses couleurs.'] },
    de: { d: ['10. Juli', '4. August', '9. August, 12:48', '9. August, 16:33', '10. August', '16. August'], s: ['10.7.', '4.8.', '9.8.', '9.8.', '10.8.', '16.8.'], aria: 'Datum des Bildes', hint: 'Die Linie über das Bild ziehen oder ein Datum wählen.',
      t: ['Graue Kisten stehen für Wände, Automaten und ein Regal.', 'Tisch und Hocker kommen dazu, die Automaten bekommen Form.', 'Neun Testrenderings an einem Tag. Die Automaten haben ihre Bilder.', 'Am selben Nachmittag: Holzboden und verputzte Wände.', 'Ziegelwände und das erste Neonschild.', 'Fertig. Jeder Automat hat seine Farben.'] }
  });
  var a = st.querySelector('.ro-a'), b = st.querySelector('.ro-b'), f = 4.27, pair = 4, drag = false, run = 0;
  Open.el('span', 'ro-line', st); var tn = Open.el('span', 'ro-tag new', st), to = Open.el('span', 'ro-tag old', st);
  var r = Open.el('input', 'op-range', foot); r.type = 'range'; r.min = 0; r.max = 5; r.step = .01; r.value = f;
  var days = Open.el('div', 'ro-days', foot), bs = PIC.map(function (_, i) { var x = Open.el('button', '', days); x.style.setProperty('--i', i); x.addEventListener('click', function () { go(i); }); return x; });
  var say = Open.el('p', 'ro-say', foot), hint = Open.el('p', 'op-hint', foot);
  function load() { if (load.done) return; load.done = 1; PIC.forEach(function (p) { new Image().src = p; }); }
  function set(v, k) {
    f = Open.clamp(v, 0, 5); var n = k == null ? Math.min(Math.floor(f), 4) : k, x = f - n;
    if (n !== pair) { pair = n; a.src = PIC[n]; b.src = PIC[n + 1]; a.alt = b.alt = ''; }
    st.style.setProperty('--x', (x * 100).toFixed(2) + '%'); st.classList.toggle('whole', !drag && (x < .004 || x > .996));
    tn.textContent = w('d')[n + 1]; to.textContent = w('d')[n]; tn.hidden = x < .16; to.hidden = x > .84;
    var c = x > .12 ? n + 1 : n; say.textContent = w('t')[c]; r.value = f; r.setAttribute('aria-valuetext', w('d')[c] + ': ' + w('t')[c]);
    bs.forEach(function (e, i) { if (i === c) e.setAttribute('aria-current', 'true'); else e.removeAttribute('aria-current'); });
  }
  function go(v) { load(); cancelAnimationFrame(run); if (Open.still) return set(v); var s = f, t0 = performance.now(), T = 350 + 260 * Math.abs(v - s); (function step(t) { var p = Open.clamp((t - t0) / T, 0, 1); p = p < .5 ? 2 * p * p : 1 - Math.pow(2 - 2 * p, 2) / 2; set(s + (v - s) * p); if (p < 1) run = requestAnimationFrame(step); })(t0); }
  /* on the picture the line follows the pointer between two dates; let go at the right edge and the next pair begins */
  function at(e) { var q = st.getBoundingClientRect(), x = (e.clientX - q.left) / q.width; set(pair + Open.clamp(x, 0, 1), pair); }
  st.addEventListener('pointerenter', load);
  st.addEventListener('pointerdown', function (e) { if (e.button) return; load(); cancelAnimationFrame(run); drag = true; try { st.setPointerCapture(e.pointerId); } catch (_) {} at(e); });
  st.addEventListener('pointermove', function (e) { if (drag) at(e); });
  ['pointerup', 'pointercancel'].forEach(function (n) { st.addEventListener(n, function () { if (drag) { drag = false; if (f - pair > .99) set(pair + 1); else set(f, pair); } }); });
  r.addEventListener('input', function () { load(); cancelAnimationFrame(run); set(+r.value); });
  Open.on(function () { bs.forEach(function (e, i) { e.textContent = innerWidth > 640 ? w('d')[i].replace(/[, ]+(12|16)( h |:)\d\d$/, '') : w('s')[i]; e.setAttribute('aria-label', w('d')[i]); }); r.setAttribute('aria-label', w('aria')); hint.textContent = w('hint'); set(f, pair); });
})();
