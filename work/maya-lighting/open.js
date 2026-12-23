/* Lighting in Redshift, the opening: the sphere exercise as a small puzzle. The dashed line is the shadow measured on the render below it
   (direction in degrees, length in sphere radii); dragging the sun turns and stretches the shadow, and a low sun warms the floor. */
(function () {
  var stage = document.querySelector('.su-stage'), foot = document.querySelector('.su-foot'); if (!stage || !window.Open) return;
  var GOAL = [[-13.9, 4], [-14.5, 6.6], [-16, 3.45]];
  var w = Open.words({
    en: { n: ['Hard midday sun', 'Low orange sun', 'Softer light'], ask: 'Drag the sun until its shadow fills the dashed line.', off: 'The shadow is {a}° off and {l}.', long: 'too long', short: 'too short', len: 'the right length', yes: 'Matched. That is where the sun stood in this render.', aria: 'Sun' },
    zh: { n: ['正午硬光', '低角度橙光', '较柔的光'], ask: '拖动太阳，让影子刚好填满虚线。', off: '影子偏了 {a}°，{l}。', long: '太长', short: '太短', len: '长度对了', yes: '对上了，这张渲染里的太阳就在这个位置。', aria: '太阳' },
    tw: { n: ['正午硬光', '低角度橙光', '較柔的光'], ask: '拖動太陽，讓影子剛好填滿虛線。', off: '影子偏了 {a}°，{l}。', long: '太長', short: '太短', len: '長度對了', yes: '對上了，這張算圖裡的太陽就在這個位置。', aria: '太陽' },
    ja: { n: ['真昼の硬い光', '低いオレンジの光', 'やわらかい光'], ask: '影が点線にぴったり重なるまで、太陽を動かしてください。', off: '影の向きは {a}° ずれ、{l}。', long: '長すぎます', short: '短すぎます', len: '長さは合っています', yes: '一致しました。このレンダリングの太陽は、この位置にあります。', aria: '太陽' },
    fr: { n: ['Soleil dur de midi', 'Soleil bas et orange', 'Lumière plus douce'], ask: 'Déplacez le soleil jusqu’à ce que l’ombre remplisse les pointillés.', off: 'L’ombre dévie de {a}° et elle est {l}.', long: 'trop longue', short: 'trop courte', len: 'de la bonne longueur', yes: 'C’est ça : dans ce rendu, le soleil se trouvait ici.', aria: 'Soleil' },
    de: { n: ['Harte Mittagssonne', 'Tiefe, orange Sonne', 'Weicheres Licht'], ask: 'Die Sonne verschieben, bis der Schatten die gestrichelte Linie füllt.', off: 'Der Schatten liegt {a}° daneben und ist {l}.', long: 'zu lang', short: 'zu kurz', len: 'richtig lang', yes: 'Passt. Genau hier stand die Sonne in diesem Rendering.', aria: 'Sonne' }
  });
  var cv = stage.querySelector('canvas'), x = cv.getContext('2d'), sun = Open.el('button', 'su-sun', stage), pick = Open.el('div', 'su-pick', foot), say = Open.el('p', 'su-say', foot), at = 0, A = 34, L = 5.2, moved = false; say.setAttribute('role', 'status');
  var B = GOAL.map(function (_, i) { var b = Open.el('button', '', pick), p = Open.el('i', '', b); p.style.setProperty('--i', i); Open.el('span', '', b); b.addEventListener('click', function () { at = i; moved = false; A = 34; L = i === 1 ? 3.4 : 5.4; draw(); }); return b; });
  function geo() { var W = stage.clientWidth, H = cv.clientHeight, r = Math.min(H * .125, W * .062); return { W: W, H: H, r: r, x: W / 2, y: H * .56 }; }
  function dist(l) { return l * .85 + 1.3; }
  function mix(a, b, k) { return 'rgb(' + a.map(function (v, i) { return Math.round(v + (b[i] - v) * k); }).join(',') + ')'; }
  function shade(g, a, l, path) { var t = a * Math.PI / 180, m = (l / 2 + .28) * g.r; x.beginPath(); x.ellipse(g.x + Math.cos(t) * m, g.y + Math.sin(t) * m, m, g.r * .94, t, 0, Math.PI * 2); if (path) x.stroke(); else x.fill(); }
  function off() { var d = Math.abs(((A - GOAL[at][0]) % 360 + 540) % 360 - 180); return [d, L - GOAL[at][1]]; }
  function draw() {
    var g = geo(), d = Math.min(window.devicePixelRatio || 1, 2); cv.width = g.W * d; cv.height = g.H * d; x.setTransform(d, 0, 0, d, 0, 0);
    var k = Open.clamp((L - 4.2) / 2.4, 0, 1), t = A * Math.PI / 180, soft = at === 2 ? .16 : .03;
    var fl = x.createLinearGradient(0, 0, g.W, g.H); fl.addColorStop(0, mix([192, 175, 156], [132, 88, 62], k)); fl.addColorStop(1, mix([180, 163, 142], [118, 75, 52], k)); x.fillStyle = fl; x.fillRect(0, 0, g.W, g.H);
    x.save(); x.filter = 'blur(' + (g.r * soft).toFixed(1) + 'px)'; x.fillStyle = mix([34, 44, 50], [30, 34, 40], k); shade(g, A, L); x.restore();
    var o = off(), ok = o[0] < 3.5 && Math.abs(o[1]) < .3;
    x.setLineDash([9, 7]); x.lineWidth = 2.5; x.strokeStyle = ok ? '#fff' : 'rgba(255,255,255,.95)'; shade(g, GOAL[at][0], GOAL[at][1], true); x.setLineDash([]);
    var fx = g.x - Math.cos(t) * g.r * .5, fy = g.y - Math.sin(t) * g.r * .5, s = x.createRadialGradient(fx, fy, g.r * .08, g.x - Math.cos(t) * g.r * .18, g.y - Math.sin(t) * g.r * .18, g.r * 1.2);
    s.addColorStop(0, mix([255, 251, 243], [246, 168, 96], k)); s.addColorStop(.5, mix([226, 216, 203], [205, 122, 62], k)); s.addColorStop(.78, mix([142, 134, 126], [104, 62, 38], k)); s.addColorStop(1, mix([62, 64, 68], [44, 36, 34], k));
    x.fillStyle = s; x.beginPath(); x.arc(g.x, g.y, g.r, 0, Math.PI * 2); x.fill();
    var D = dist(L) * g.r; sun.style.transform = 'translate(' + (g.x - Math.cos(t) * D) + 'px,' + (g.y - Math.sin(t) * D) + 'px)'; sun.style.background = mix([255, 211, 92], [255, 130, 44], k);
    B.forEach(function (b, i) { b.setAttribute('aria-pressed', String(i === at)); b.lastChild.textContent = w('n')[i]; });
    say.textContent = !moved ? w('ask') : ok ? w('yes') : w('off', { a: Math.round(o[0]), l: w(o[1] > .3 ? 'long' : o[1] < -.3 ? 'short' : 'len') }); sun.setAttribute('aria-label', w('aria'));
  }
  function to(e) { var r = stage.getBoundingClientRect(), g = geo(), dx = g.x - (e.clientX - r.left), dy = g.y - (e.clientY - r.top); A = Math.atan2(dy, dx) * 180 / Math.PI; L = Open.clamp((Math.hypot(dx, dy) / g.r - 1.3) / .85, 1, 8); moved = true; draw(); }
  var hold = false;
  sun.addEventListener('pointerdown', function (e) { hold = true; try { sun.setPointerCapture(e.pointerId); } catch (_) {} e.preventDefault(); sun.focus({ preventScroll: true }); });
  sun.addEventListener('pointermove', function (e) { if (hold) to(e); }); ['pointerup', 'pointercancel'].forEach(function (n) { sun.addEventListener(n, function () { hold = false; }); });
  sun.addEventListener('keydown', function (e) { var k = { ArrowLeft: [-2, 0], ArrowRight: [2, 0], ArrowUp: [0, .15], ArrowDown: [0, -.15] }[e.key]; if (!k) return; e.preventDefault(); A += k[0]; L = Open.clamp(L + k[1], 1, 8); moved = true; draw(); });
  window.addEventListener('resize', draw); Open.on(draw);
})();
