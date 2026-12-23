/* Animation in Maya, the opening: the rendered lamp hop (image/alter/lamp-jump.mp4, 30 frames a second; the clip holds the hop twice,
   so the ruler covers the first 212 frames). The file is fetched whole, so every frame can be reached at once. */
(function () {
  var stage = document.querySelector('.an-stage'); if (!stage || !window.Open) return;
  var N = 212, FPS = 30, STEP = [[0, 'empty'], [6, 'in'], [21, 'look'], [67, 'low'], [83, 'air'], [106, 'miss'], [136, 'pull'], [170, 'up'], [184, 'out'], [200, 'gone']];
  var w = Open.words({
    en: { empty: 'An empty desk.', in: 'The lamp drops in.', look: 'It looks at the gap and thinks about it.', low: 'It sinks low before the jump.', air: 'In the air for less than a second.', miss: 'Too short. It hangs on by its head.', pull: 'The base swings up onto the desk.', up: 'Back on its foot.', out: 'And off again.', gone: 'Gone.', aria: 'Frame', play: 'Play', stop: 'Pause' },
    zh: { empty: '空的桌子。', in: '台灯落下来。', look: '它看看对面的缺口，想了想。', low: '起跳之前先往下蹲。', air: '在空中不到一秒。', miss: '跳短了，用灯头挂住桌边。', pull: '底座甩上桌面。', up: '重新站稳。', out: '又跳走了。', gone: '没影了。', aria: '帧', play: '播放', stop: '暂停' },
    tw: { empty: '空的桌子。', in: '檯燈落下來。', look: '它看看對面的缺口，想了想。', low: '起跳之前先往下蹲。', air: '在空中不到一秒。', miss: '跳短了，用燈頭掛住桌邊。', pull: '底座甩上桌面。', up: '重新站穩。', out: '又跳走了。', gone: '沒影了。', aria: '影格', play: '播放', stop: '暫停' },
    ja: { empty: '誰もいない机。', in: 'ランプが降ってきます。', look: '向こうのすき間を見て、少し考えます。', low: '跳ぶ前に低く沈みます。', air: '空中にいるのは 1 秒足らず。', miss: '届かず、頭で机の端にぶら下がります。', pull: '台座を机の上へ振り上げます。', up: 'また立ち直ります。', out: 'そしてまた跳んでいきます。', gone: 'いなくなりました。', aria: 'フレーム', play: '再生', stop: '停止' },
    fr: { empty: 'Un bureau vide.', in: 'La lampe tombe dans le champ.', look: 'Elle regarde le vide et réfléchit.', low: 'Elle se tasse avant le saut.', air: 'Moins d’une seconde en l’air.', miss: 'Trop court. Elle se retient par la tête.', pull: 'Le socle remonte sur le bureau.', up: 'De nouveau debout.', out: 'Et la voilà repartie.', gone: 'Disparue.', aria: 'Image', play: 'Lecture', stop: 'Pause' },
    de: { empty: 'Ein leerer Tisch.', in: 'Die Lampe fällt ins Bild.', look: 'Sie schaut auf die Lücke und überlegt.', low: 'Vor dem Sprung geht sie tief in die Knie.', air: 'Weniger als eine Sekunde in der Luft.', miss: 'Zu kurz. Sie hält sich mit dem Kopf fest.', pull: 'Der Fuß schwingt auf den Tisch.', up: 'Sie steht wieder.', out: 'Und weg ist sie.', gone: 'Fort.', aria: 'Bild', play: 'Abspielen', stop: 'Anhalten' }
  });
  var v = stage.querySelector('video'), row = Open.el('div', 'op-in', Open.el('div', 'an-bar', stage)), key = Open.el('button', 'an-play', row), ruler = Open.el('div', 'an-ruler', row), out = Open.el('output', '', row), say = Open.el('p', 'an-say', row);
  var s = '<svg viewBox="0 0 212 48" preserveAspectRatio="none" aria-hidden="true">'; for (var i = 0; i <= N; i += 2) s += '<path d="M' + i + ' ' + (i % 10 ? 38 : 28) + 'V48" stroke="#9a9a9a" stroke-width=".35"/>'; ruler.innerHTML = s + '</svg><i></i>';
  var r = Open.el('input', '', ruler); r.type = 'range'; r.min = 0; r.max = N - 1; r.value = 192; var at = 192, run = false, want = null, t0 = 0;
  function frame(f) {
    at = f; r.value = f; ruler.style.setProperty('--k', f / (N - 1)); out.textContent = f + 1 + ' / ' + N;
    var k = STEP.filter(function (x) { return x[0] <= f; }).pop()[1]; say.textContent = w(k); r.setAttribute('aria-valuetext', f + 1 + ', ' + w(k));
  }
  /* one seek at a time; the newest wish wins */
  function seek(f) { want = f; if (!v.seeking && v.readyState > 0) { v.currentTime = (want + .5) / FPS; want = null; } }
  v.addEventListener('seeked', function () { if (want !== null) seek(want); });
  function icon() { key.innerHTML = run ? '<svg width="20" height="20" aria-hidden="true"><path d="M3 2h5v16H3zM12 2h5v16h-5z"/></svg>' : '<svg width="20" height="20" aria-hidden="true"><path d="M4 1l14 9-14 9z"/></svg>'; key.setAttribute('aria-label', w(run ? 'stop' : 'play')); }
  function tick() { if (!run) return; var f = Math.floor(v.currentTime * FPS); if (f >= N - 1) { v.currentTime = 0; f = 0; } frame(f); requestAnimationFrame(tick); }
  function play(on) { run = on; if (on) { var p = v.play(); if (p && p.catch) p.catch(function () { run = false; icon(); }); requestAnimationFrame(tick); } else v.pause(); icon(); }
  key.addEventListener('click', function () { play(!run); });
  r.addEventListener('input', function () { if (run) play(false); frame(+r.value); seek(+r.value); });
  Open.near(stage, function () {
    fetch(v.dataset.src).then(function (x) { return x.blob(); }).then(function (b) { v.src = URL.createObjectURL(b); }).catch(function () { v.src = v.dataset.src; });
    v.addEventListener('loadeddata', function () { if (Open.still) { frame(30); seek(30); } else play(true); }, { once: true });
  });
  Open.on(function () { r.setAttribute('aria-label', w('aria')); icon(); frame(at); });
})();
