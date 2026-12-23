/* Surfacing in Redshift, the opening: the plank set from the page (plank-maps.webp, a Poly Haven set, public domain) on a flat floor in
   WebGL. The pointer holds the lamp. The four switches take one map away at a time. */
(function () {
  var stage = document.querySelector('.sf-stage'); if (!stage || !window.Open) return;
  var w = Open.words({
    en: { k: ['Colour', 'Dents', 'Shine', 'Shape'], ask: 'Move the light over the floor, then switch a map off to see what it was doing.', off: ['Without colour it is one grey board.', 'Without the dents the planks turn to paper.', 'Without the shine map every plank reflects the lamp the same way.', 'Without the shape map the gaps between the planks stop casting shade.'] },
    zh: { k: ['颜色', '凹痕', '光泽', '形状'], ask: '在地板上移动光，再关掉一张贴图，看看它原来在做什么。', off: ['没有颜色，就是一块灰板。', '没有凹痕，木板像纸一样平。', '没有光泽贴图，每块木板的反光都一样。', '没有形状贴图，木板之间的缝不再有阴影。'] },
    tw: { k: ['顏色', '凹痕', '光澤', '形狀'], ask: '在地板上移動光，再關掉一張貼圖，看看它原來在做什麼。', off: ['沒有顏色，就是一塊灰板。', '沒有凹痕，木板像紙一樣平。', '沒有光澤貼圖，每塊木板的反光都一樣。', '沒有形狀貼圖，木板之間的縫不再有陰影。'] },
    ja: { k: ['色', 'へこみ', 'つや', '形'], ask: '床の上で光を動かし、マップを 1 枚ずつ切って、それぞれの役目を確かめてください。', off: ['色がないと、ただの灰色の板です。', 'へこみがないと、板が紙のように平らになります。', 'つやのマップがないと、どの板も同じように光ります。', '形のマップがないと、板のすき間に影が落ちません。'] },
    fr: { k: ['Couleur', 'Creux', 'Brillance', 'Relief'], ask: 'Promenez la lumière sur le sol, puis coupez une texture pour voir ce qu’elle faisait.', off: ['Sans la couleur, une simple planche grise.', 'Sans les creux, le bois devient du papier.', 'Sans la brillance, toutes les planches renvoient la lampe de la même façon.', 'Sans le relief, les joints entre les planches n’ont plus d’ombre.'] },
    de: { k: ['Farbe', 'Dellen', 'Glanz', 'Form'], ask: 'Das Licht über den Boden bewegen, dann eine Textur ausschalten und sehen, was sie getan hat.', off: ['Ohne Farbe ist es ein graues Brett.', 'Ohne Dellen wirken die Dielen wie Papier.', 'Ohne Glanz spiegeln alle Dielen die Lampe gleich.', 'Ohne Form werfen die Fugen keinen Schatten mehr.'] }
  });
  var cv = stage.querySelector('canvas'), box = Open.el('div', 'op-in', Open.el('div', 'sf-bar', stage)), keys = Open.el('div', 'sf-keys', box), say = Open.el('p', 'sf-say', box), on = [1, 1, 1, 1], last = -1;
  say.setAttribute('role', 'status');
  var B = on.map(function (_, i) { var b = Open.el('button', '', keys), s = Open.el('i', '', b); s.style.setProperty('--i', i); s.setAttribute('aria-hidden', 'true'); Open.el('span', '', b); b.addEventListener('click', function () { on[i] = on[i] ? 0 : 1; last = on[i] ? on.indexOf(0) : i; words(); paint(); }); return b; });
  function words() { B.forEach(function (b, i) { b.lastChild.textContent = w('k')[i]; b.setAttribute('aria-pressed', on[i] ? 'true' : 'false'); }); say.textContent = last < 0 ? w('ask') : w('off')[last]; }
  Open.on(words);
  var gl = cv.getContext('webgl', { antialias: false }), u = {}, L = [.62, .4], ready = false, raf = 0;
  if (!gl) { cv.replaceWith(Object.assign(new Image(), { src: 'maya-surfacing/wood-room.webp', alt: '' })); keys.hidden = true; return; }
  var VS = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
  var FS = 'precision highp float;uniform sampler2D t;uniform vec2 s,l;uniform vec4 on;uniform float z;' +
    'vec3 m(vec2 q,float i){vec2 f=fract(q);f=clamp(f,.004,.996);return texture2D(t,vec2((i*402.33+f.x*393.)/1600.,f.y)).rgb;}' +
    'void main(){vec2 px=vec2(gl_FragCoord.x,s.y-gl_FragCoord.y);vec2 q=px/z;vec3 P=vec3(px,0.);vec3 lamp=vec3(l*s,z*.42);vec3 V=vec3(0.,0.,1.);' +
    'float h=m(q,3.).r;vec3 n=vec3(0.,0.,1.);if(on.y>.5){n=m(q,1.)*2.-1.;n.y=-n.y;n.xy*=1.9;n=normalize(n);}' +
    'vec3 D=lamp-P;float d=length(D);vec3 Li=D/d;float fall=1./(1.+pow(d/(z*.95),2.));' +
    'vec3 c=on.x>.5?pow(m(q,0.),vec3(2.2)):vec3(.32);float rough=on.z>.5?clamp((m(q,2.).r-.55)*2.4,.12,.9):.55;' +
    'float sh=1.;if(on.w>.5){vec2 st=normalize(l*s-px+.001)*.0075;for(int i=1;i<9;i++){float k=float(i);sh-=.16*smoothstep(.0,.35,m(q+st*k*.55,3.).r-h-k*.018);}sh=clamp(sh,.12,1.);c*=mix(.25,1.,smoothstep(.1,.75,h));}' +
    'float df=max(dot(n,Li),0.);vec3 H=normalize(Li+V);float g=mix(140.,7.,rough);float sp=pow(max(dot(n,H),0.),g)*mix(1.5,.12,rough);' +
    'vec3 o=c*(.075+3.1*df*fall*sh*vec3(1.,.93,.8))+vec3(1.,.9,.74)*sp*fall*sh*1.2;o=o/(1.+o*.55);gl_FragColor=vec4(pow(o,vec3(1./2.2)),1.);}';
  function sh(t, src) { var x = gl.createShader(t); gl.shaderSource(x, src); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) console.warn(gl.getShaderInfoLog(x)); return x; }
  var pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr); gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.bindAttribLocation(pr, 0, 'p'); gl.vertexAttribPointer(gl.getAttribLocation(pr, 'p'), 2, gl.FLOAT, false, 0, 0);
  ['s', 'l', 'on', 'z', 't'].forEach(function (k) { u[k] = gl.getUniformLocation(pr, k); });
  var im = new Image(); im.onload = function () { gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, im); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); ready = true; paint(); }; im.src = 'maya-surfacing/plank-maps.webp';
  function paint() { if (!raf) raf = requestAnimationFrame(function () { raf = 0; if (!ready) return;
    var d = Math.min(window.devicePixelRatio || 1, 1.5), W = Math.round(cv.clientWidth * d), H = Math.round(cv.clientHeight * d); if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
    gl.viewport(0, 0, W, H); gl.uniform2f(u.s, W, H); gl.uniform2f(u.l, L[0], L[1]); gl.uniform4f(u.on, on[0], on[1], on[2], on[3]); gl.uniform1f(u.z, Math.max(460, Math.min(720, cv.clientWidth * .5)) * d); gl.uniform1i(u.t, 0); gl.drawArrays(gl.TRIANGLES, 0, 3); }); }
  function lamp(e) { var r = cv.getBoundingClientRect(); L = [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height]; paint(); }
  cv.addEventListener('pointermove', lamp); cv.addEventListener('pointerdown', lamp); window.addEventListener('resize', paint);
})();
