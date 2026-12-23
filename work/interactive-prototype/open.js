/* Interactive Prototype, the opening: five pads on the photo of the finished box. The drums are made here with Web Audio; the kit itself
   played p5.js sounds. With the ground wire off about half of the taps get lost, which is what the tests ran into. */
(function () {
  var box = document.querySelector('.dk-box'), foot = document.querySelector('.dk-foot'); if (!box || !window.Open) return;
  var w = Open.words({
    en: { p: ['Orange pad, kick', 'Yellow pad, snare', 'Blue pad, hi-hat', 'Green pad, tom', 'Red pad, clap'], g: 'Ground wire', ok: 'Play it: tap the copper, or press 1 to 5. Then unplug the ground wire and try the same beat.', off: 'Without a steady ground the sensor loses about every second tap.', miss: 'That tap was lost. {n} of {m} got through.' },
    zh: { p: ['橙色，底鼓', '黄色，军鼓', '蓝色，踩镲', '绿色，嗵鼓', '红色，拍手'], g: '接地线', ok: '打一段试试：点铜箔，或按键盘 1 到 5。然后拔掉接地线，再打同样的节奏。', off: '接地不稳，传感器大约每两次就漏掉一次。', miss: '这一下丢了。{m} 次里只收到 {n} 次。' },
    tw: { p: ['橙色，大鼓', '黃色，小鼓', '藍色，腳踏鈸', '綠色，中鼓', '紅色，拍手'], g: '接地線', ok: '打一段試試：點銅箔，或按鍵盤 1 到 5。然後拔掉接地線，再打同樣的節奏。', off: '接地不穩，感測器大約每兩次就漏掉一次。', miss: '這一下丟了。{m} 次裡只收到 {n} 次。' },
    ja: { p: ['オレンジ、バスドラム', '黄色、スネア', '青、ハイハット', '緑、タム', '赤、クラップ'], g: 'アース線', ok: '叩いてみてください。銅箔をタップするか、キーボードの 1〜5 です。次にアース線を外して、同じリズムを試してください。', off: 'アースが不安定だと、センサーは 2 回に 1 回ほどタップを取りこぼします。', miss: '今のタップは届きませんでした。{m} 回中 {n} 回が反応しています。' },
    fr: { p: ['Orange, grosse caisse', 'Jaune, caisse claire', 'Bleu, charleston', 'Vert, tom', 'Rouge, clap'], g: 'Fil de terre', ok: 'Jouez : touchez le cuivre ou les touches 1 à 5. Débranchez ensuite le fil de terre et refaites le même rythme.', off: 'Sans terre stable, le capteur perd environ un appui sur deux.', miss: 'Appui perdu. {n} sur {m} sont passés.' },
    de: { p: ['Orange, Bassdrum', 'Gelb, Snare', 'Blau, Hi-Hat', 'Grün, Tom', 'Rot, Klatschen'], g: 'Erdungskabel', ok: 'Spielen: auf das Kupfer tippen oder 1 bis 5 drücken. Dann das Erdungskabel ziehen und denselben Takt versuchen.', off: 'Ohne feste Erdung verliert der Sensor etwa jeden zweiten Tipp.', miss: 'Dieser Tipp ging verloren. {n} von {m} kamen an.' }
  });
  var POS = [[16.2, 10.6], [27, 17.6], [45, 12.8], [58.6, 13.2], [72.3, 13.6]], ac = null, ground = true, m = 0, n = 0, lost = false, key = 'ok';
  function noise(len, type, f, g) { var t = ac.currentTime, b = ac.createBuffer(1, ac.sampleRate * len, ac.sampleRate), d = b.getChannelData(0); for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; var s = ac.createBufferSource(), q = ac.createBiquadFilter(), a = ac.createGain(); s.buffer = b; q.type = type; q.frequency.value = f; a.gain.setValueAtTime(g, t); a.gain.exponentialRampToValueAtTime(.001, t + len); s.connect(q); q.connect(a); a.connect(ac.destination); s.start(); }
  function tone(f0, f1, len, g) { var t = ac.currentTime, o = ac.createOscillator(), a = ac.createGain(); o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + len * .6); a.gain.setValueAtTime(g, t); a.gain.exponentialRampToValueAtTime(.001, t + len); o.connect(a); a.connect(ac.destination); o.start(); o.stop(t + len); }
  var DRUM = [function () { tone(150, 45, .38, .9); }, function () { noise(.2, 'highpass', 1400, .5); tone(220, 150, .12, .3); }, function () { noise(.07, 'highpass', 7500, .35); }, function () { tone(210, 95, .32, .7); }, function () { noise(.16, 'bandpass', 1500, .8); }];
  var pads = POS.map(function (p, i) {
    var b = Open.el('button', 'dk-pad', box); b.style.left = p[0] + '%'; b.style.width = p[1] + '%'; Open.el('kbd', '', b, String(i + 1)).setAttribute('aria-hidden', 'true');
    b.addEventListener('pointerdown', function (e) { if (e.button) return; hit(i); }); b.addEventListener('click', function (e) { if (e.detail === 0) hit(i); }); return b;
  });
  var wire = Open.el('button', 'dk-wire', foot), say = Open.el('p', 'dk-say', foot); wire.setAttribute('role', 'switch'); say.setAttribute('role', 'status');
  wire.innerHTML = '<svg viewBox="0 0 92 34" aria-hidden="true"><g class="dk-on"><path d="M2 17h28M62 17h28M30 6v22h10a11 11 0 0 0 0-22zM62 6v22H50M40 12h12M40 22h12"/></g><g class="dk-off"><path d="M2 17h16M74 17h16M18 6v22h10a11 11 0 0 0 0-22zM74 6v22H64V6zM39 12h7M39 22h7"/></g></svg><span></span>';
  function hit(i) {
    if (!ac) { var A = window.AudioContext || window.webkitAudioContext; if (A) ac = new A(); } if (ac && ac.state === 'suspended') ac.resume();
    m++; var ok = ground || lost || Math.random() < .3; lost = !ok; var b = pads[i], c = ok ? 'is-hit' : 'is-miss'; if (ok) { n++; if (ac) DRUM[i](); }
    b.classList.remove('is-hit', 'is-miss'); void b.offsetWidth; b.classList.add(c); setTimeout(function () { b.classList.remove(c); }, ok ? 110 : 420);
    if (!ground) { key = ok ? key : 'miss'; draw(); }
  }
  function draw() { wire.lastChild.textContent = w('g'); wire.setAttribute('aria-checked', String(ground)); say.textContent = w(key, { n: n, m: m }); pads.forEach(function (b, i) { b.setAttribute('aria-label', w('p')[i]); }); }
  wire.addEventListener('click', function () { ground = !ground; m = n = 0; key = ground ? 'ok' : 'off'; draw(); });
  document.addEventListener('keydown', function (e) { if (e.repeat || e.metaKey || e.ctrlKey || e.altKey || /^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName)) return; var i = '12345'.indexOf(e.key); if (i < 0 || !e.key) return; var r = box.getBoundingClientRect(); if (r.bottom > 0 && r.top < innerHeight) hit(i); });
  Open.on(draw);
})();
