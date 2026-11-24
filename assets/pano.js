/* 360° panorama viewer for equirectangular photos, plus drag-to-scroll for wide strips.
   Viewer markup: <div class="pano" data-pano><img class="pano-fallback" src="...">...</div>
   Scene buttons with data-pano-src (inside the same .pano-block) switch the photo;
   caption spans with a matching data-pano-cap are shown for the active scene.
   Drag to look around, arrow keys to turn, pinch (touch or trackpad) or +/- to zoom.
   Without WebGL the flat image stays in place. */
(function () {
  'use strict';
  var RAD = Math.PI / 180;

  var VS = 'attribute vec2 p;varying vec2 v;void main(){v=p;gl_Position=vec4(p,0.,1.);}';
  var FS = 'precision highp float;varying vec2 v;uniform sampler2D t;uniform float yaw,pitch,tanH,aspect;' +
    'void main(){vec3 d=normalize(vec3(v.x*tanH*aspect,v.y*tanH,-1.));' +
    'float c=cos(pitch),s=sin(pitch);d=vec3(d.x,d.y*c-d.z*s,d.y*s+d.z*c);' +
    'c=cos(yaw);s=sin(yaw);d=vec3(d.x*c+d.z*s,d.y,-d.x*s+d.z*c);' +
    'float lon=atan(d.x,-d.z),lat=asin(clamp(d.y,-1.,1.));' +
    'gl_FragColor=texture2D(t,vec2(lon/6.2831853+.5,.5-lat/3.1415927));}';

  function compile(gl, type, src) {
    var s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : null;
  }

  function Viewer(root) {
    var block = root.closest('.pano-block') || root.parentNode;
    var fallback = root.querySelector('.pano-fallback');
    var buttons = block.querySelectorAll('[data-pano-src]');
    var canvas = document.createElement('canvas');
    var gl = canvas.getContext('webgl', { antialias: false }) || canvas.getContext('experimental-webgl');
    if (!gl) return;
    var vs = compile(gl, gl.VERTEX_SHADER, VS), fs = compile(gl, gl.FRAGMENT_SHADER, FS);
    if (!vs || !fs) return;
    var prog = gl.createProgram();
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
    gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    var loc = gl.getAttribLocation(prog, 'p');
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    var u = {};
    ['yaw', 'pitch', 'tanH', 'aspect'].forEach(function (n) { u[n] = gl.getUniformLocation(prog, n); });
    var tex = gl.createTexture();

    var yaw = 0, pitch = -0.12, fov = 75 * RAD, spin = true, ready = false, visible = false, raf = 0;
    var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    canvas.tabIndex = 0;
    canvas.setAttribute('role', 'img');
    var cap = block.querySelector('.pano-cap');
    if (cap) { cap.id = cap.id || 'pano-cap-' + Math.random().toString(36).slice(2, 8); canvas.setAttribute('aria-labelledby', cap.id); }
    root.insertBefore(canvas, root.firstChild);

    function size() {
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      var w = Math.round(canvas.clientWidth * dpr), h = Math.round(canvas.clientHeight * dpr);
      if (w && h && (canvas.width !== w || canvas.height !== h)) { canvas.width = w; canvas.height = h; }
    }
    function draw() {
      raf = 0;
      if (!ready) return;
      size();
      if (spin && !reduced && visible) { yaw += 0.0011; request(); }
      var lim = Math.PI / 2 - fov / 2;
      /* the drone never shoots above about 36°, the sky up there is filled in: keep the view below 55° */
      pitch = Math.max(-lim, Math.min(Math.max(0, Math.min(lim, 0.96 - fov / 2)), pitch));
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform1f(u.yaw, yaw);
      gl.uniform1f(u.pitch, pitch);
      gl.uniform1f(u.tanH, Math.tan(fov / 2));
      gl.uniform1f(u.aspect, canvas.width / canvas.height);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }
    function request() { if (!raf) raf = requestAnimationFrame(draw); }
    function touched() { spin = false; root.classList.add('is-touched'); }
    function zoom(f) { fov = Math.max(30 * RAD, Math.min(100 * RAD, fov * f)); request(); }

    function load(src) {
      var img = new Image();
      img.onload = function () {
        gl.bindTexture(gl.TEXTURE_2D, tex);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img);
        /* The images are 2048 x 1024, so REPEAT works across the seam in WebGL 1. */
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        ready = true;
        root.classList.add('pano--live');
        request();
      };
      img.src = src;
    }

    /* Pointer drag to look; two pointers pinch to zoom. */
    var pts = {};
    function count() { return Object.keys(pts).length; }
    function dist() { var k = Object.keys(pts); return Math.hypot(pts[k[0]].x - pts[k[1]].x, pts[k[0]].y - pts[k[1]].y); }
    var pinch = 0;
    canvas.addEventListener('pointerdown', function (e) {
      pts[e.pointerId] = { x: e.clientX, y: e.clientY };
      if (count() === 2) pinch = dist();
      canvas.setPointerCapture(e.pointerId);
      touched();
    });
    canvas.addEventListener('pointermove', function (e) {
      var p = pts[e.pointerId];
      if (!p) return;
      if (count() === 2) {
        p.x = e.clientX; p.y = e.clientY;
        var d = dist();
        if (pinch) zoom(pinch / d);
        pinch = d;
        return;
      }
      var k = fov / canvas.clientHeight;
      yaw += (e.clientX - p.x) * k;
      pitch += (e.clientY - p.y) * k;
      p.x = e.clientX; p.y = e.clientY;
      request();
    });
    function up(e) { delete pts[e.pointerId]; pinch = 0; }
    canvas.addEventListener('pointerup', up);
    canvas.addEventListener('pointercancel', up);
    /* Trackpad pinch arrives as a wheel event with ctrlKey; a plain wheel keeps scrolling the page. */
    canvas.addEventListener('wheel', function (e) {
      if (!e.ctrlKey) return;
      e.preventDefault();
      touched();
      zoom(Math.exp(e.deltaY * 0.01));
    }, { passive: false });
    canvas.addEventListener('keydown', function (e) {
      var step = 5 * RAD, used = true;
      if (e.key === 'ArrowLeft') yaw -= step;
      else if (e.key === 'ArrowRight') yaw += step;
      else if (e.key === 'ArrowUp') pitch += step;
      else if (e.key === 'ArrowDown') pitch -= step;
      else if (e.key === '+' || e.key === '=') zoom(0.9);
      else if (e.key === '-' || e.key === '_') zoom(1.1);
      else used = false;
      if (used) { e.preventDefault(); touched(); request(); }
    });
    window.addEventListener('resize', request);

    Array.prototype.forEach.call(buttons, function (b) {
      b.addEventListener('click', function () {
        Array.prototype.forEach.call(buttons, function (x) {
          var on = x === b;
          x.classList.toggle('active', on);
          x.setAttribute('aria-pressed', String(on));
        });
        var key = b.getAttribute('data-pano-cap');
        block.querySelectorAll('.pano-cap [data-pano-cap]').forEach(function (s) { s.hidden = s.getAttribute('data-pano-cap') !== key; });
        if (fallback) fallback.src = b.getAttribute('data-pano-src');
        yaw = 0; pitch = -0.12; fov = 75 * RAD;
        load(b.getAttribute('data-pano-src'));
      });
    });

    /* Load the texture only when the viewer comes near the screen, and spin only while it is visible. */
    var first = buttons.length ? buttons[0].getAttribute('data-pano-src') : (fallback && fallback.getAttribute('src'));
    var started = false;
    var io = new IntersectionObserver(function (entries) {
      visible = entries[0].isIntersecting;
      if (visible && !started) { started = true; load(first); }
      request();
    }, { rootMargin: '200px 0px' });
    io.observe(root);
  }

  /* Wide strips: drag sideways to scroll, starting from the middle. */
  function Strip(el) {
    var startX = 0, startLeft = 0, down = false;
    function centre() { el.scrollLeft = (el.scrollWidth - el.clientWidth) / 2; }
    var img = el.querySelector('img');
    if (img && !img.complete) img.addEventListener('load', centre); else centre();
    el.addEventListener('pointerdown', function (e) {
      if (e.pointerType !== 'mouse') return; /* touch already scrolls natively */
      down = true; startX = e.clientX; startLeft = el.scrollLeft;
      el.classList.add('is-dragging');
      el.setPointerCapture(e.pointerId);
    });
    el.addEventListener('pointermove', function (e) { if (down) el.scrollLeft = startLeft - (e.clientX - startX); });
    function stop() { down = false; el.classList.remove('is-dragging'); }
    el.addEventListener('pointerup', stop);
    el.addEventListener('pointercancel', stop);
    el.addEventListener('dragstart', function (e) { e.preventDefault(); });
  }

  document.querySelectorAll('[data-pano]').forEach(Viewer);
  document.querySelectorAll('.pano-strip').forEach(Strip);
})();
