/* Desk mode's wall: real leaf shadows from a video, coloured per time of
   day, and nothing else: no blur, no grain, no distortion, no cursor. The
   shadows are the video's own, frame for frame.

   public/assets/desk/leaves.mp4 is Pixabay 316726, "Tree shadows, leaf
   shadows" by Solarselle77 (Pixabay Content License, no attribution
   required), cut with ffmpeg: the real branch in its right half cropped
   away, the left half mirrored so the light enters from the left, two copies
   laid side by side with a 150px cross-fade (the second from 398px higher and
   running backwards) to spread the leaves across the wall, levelled so white
   is shadow (lum 245 -> 0, 100 -> 255), greyscale, silent, and played forward
   then backward so the 5s clip loops without a seam. Re-encoded on
   2026-10-30 at 854px wide, CRF 33, 180 KB (it was 1280px and 551 KB): the
   wall only uses it as a soft mix factor, and the frames compare equal.

   Each pixel is a straight mix from the period's lit wall to its shadow by
   how deep the video's shadow is there. The day colours are what
   emilycampbell.co renders at each time of day; night is the owner's pair,
   slate #5d6a90 lit (lightened from #485374 on 2026-12-28 so the leaves
   show) and #1a1e2c in shadow.
   css/style.css ("Time of day, desk mode") keeps --bg in step.

   Drawing the window's curtains (js/desk-objects.js, `is-shut` on .desk)
   takes the leaf shadows away entirely, and opening them fades the shadows
   back in. By day the wall goes to its lit colour, dimmed a little: no sun,
   no leaves. At night it goes to its shadow colour, since the window was
   the only light reaching it. The theme is not touched.

   Still under reduced motion (the first frame). Without WebGL there is no
   canvas and the wall is plain --bg. Plays only while the desk is on screen. */
(function () {
  'use strict';

  var desk = document.querySelector('.desk');
  if (!desk) return;
  var canvas = document.createElement('canvas');
  canvas.className = 'desk__wall';
  canvas.setAttribute('aria-hidden', 'true');
  var gl = canvas.getContext('webgl', { antialias: false, alpha: false });
  function plain() {
    var box = document.createElement('div');
    box.className = 'desk__wall desk__wall--css';
    box.setAttribute('aria-hidden', 'true');
    var v = document.createElement('video');
    v.muted = true;
    v.loop = true;
    v.playsInline = true;
    v.setAttribute('muted', '');
    v.preload = 'auto';
    v.poster = 'public/assets/desk/leaves.webp';
    v.src = v.canPlayType('video/webm; codecs="vp9"') ? 'public/assets/desk/leaves.webm' : 'public/assets/desk/leaves.mp4?v=7';
    box.appendChild(v);
    desk.insertBefore(box, desk.firstChild);
    var calm = window.matchMedia('(prefers-reduced-motion: reduce)');
    function go() {
      if (calm.matches || document.hidden) { v.pause(); return; }
      var pr = v.play();
      if (pr && pr.catch) pr.catch(function () { box.classList.add('is-still'); });
    }
    ['pointerdown', 'keydown', 'touchstart', 'wheel'].forEach(function (ev) {
      window.addEventListener(ev, function () { if (v.paused) { box.classList.remove('is-still'); go(); } }, { passive: true });
    });
    document.addEventListener('visibilitychange', go);
    go();
  }
  if (!gl) { plain(); return; }
  desk.insertBefore(canvas, desk.firstChild);

  var MODES = {
    morning: ['#f9f7f6', '#f0ebea'],
    day:     ['#f9d4b8', '#d6bda7'],
    evening: ['#8e5068', '#4a2a4c'],
    night:   ['#5d6a90', '#1a1e2c']
  };
  var VIDEO_ASPECT = 1280 / 728;

  var VERT =
    'attribute vec2 aPos; varying vec2 vUv;' +
    'void main() { vUv = aPos * 0.5 + 0.5; gl_Position = vec4(aPos, 0.0, 1.0); }';
  var FRAG =
    'precision mediump float;' +
    'varying vec2 vUv;' +
    'uniform sampler2D tLeaves;' +
    'uniform vec2 uScale, uOff;' +
    'uniform vec3 uLit, uShadow;' +
    'uniform float uShut;' +
    'uniform float uFlat;' +
    'uniform float uTime, uSway;' +
    'void main() {' +
    '  vec2 uv = vUv * uScale + uOff;' +
    '  uv += uSway * vec2(sin(uTime * 0.7 + uv.y * 5.0) + 0.5 * sin(uTime * 1.3 + uv.x * 9.0), cos(uTime * 0.55 + uv.x * 4.0)) * 0.006;' +
    '  float a = mix(texture2D(tLeaves, uv).r, uFlat, uShut);' +
    '  gl_FragColor = vec4(mix(uLit, uShadow, a) * (1.0 - 0.07 * uShut * (1.0 - uFlat)), 1.0);' +
    '}';

  function shader(type, src) {
    var s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    return s;
  }
  var prog = gl.createProgram();
  gl.attachShader(prog, shader(gl.VERTEX_SHADER, VERT));
  gl.attachShader(prog, shader(gl.FRAGMENT_SHADER, FRAG));
  gl.bindAttribLocation(prog, 0, 'aPos');
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { canvas.remove(); plain(); return; }
  gl.useProgram(prog);

  var u = {};
  ['tLeaves', 'uScale', 'uOff', 'uLit', 'uShadow', 'uShut', 'uFlat', 'uTime', 'uSway']
    .forEach(function (n) { u[n] = gl.getUniformLocation(prog, n); });

  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

  var tex = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
  [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
   [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]
    .forEach(function (p) { gl.texParameteri(gl.TEXTURE_2D, p[0], p[1]); });
  gl.uniform1i(u.tLeaves, 0);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);

  var video = null, still0 = null;
  function stillFrame() {
    if (still0) return;
    still0 = new Image();
    still0.onload = function () {
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, still0);
      draw();
    };
    still0.src = 'public/assets/desk/leaves.webp';
  }
  function film() {
    if (video) return;
    video = document.createElement('video');
    video.muted = true;
    video.loop = true;
    video.playsInline = true;
    video.preload = 'auto';
    video.setAttribute('muted', '');
    video.addEventListener('loadeddata', function () { upload(); draw(); });
    video.addEventListener('error', function () { video = null; stillFrame(); });
    video.src = video.canPlayType('video/webm; codecs="vp9"')
      ? 'public/assets/desk/leaves.webm'
      : 'public/assets/desk/leaves.mp4?v=7';
    stillFrame();
  }
  var stuck = false, lastT = -1, lastCheck = 0;
  function nudge() {
    if (!video) return;
    var pr = video.play();
    if (pr && pr.then) pr.then(function () { stuck = false; lastCheck = 0; }, function () { stuck = true; });
  }
  ['pointerdown', 'keydown', 'touchstart', 'wheel'].forEach(function (ev) {
    window.addEventListener(ev, function () { if (stuck && running()) nudge(); }, { passive: true });
  });
  function upload() {
    if (!video || video.readyState < 2 || stuck) return;
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, video);
  }

  function rgb(hex) {
    return [1, 3, 5].map(function (i) { return parseInt(hex.slice(i, i + 2), 16) / 255; });
  }
  function target() {
    var r = document.documentElement;
    var m = MODES[r.getAttribute('data-time')] || MODES.day;
    return [rgb(m[0]), rgb(m[1])];
  }
  var col = target();
  function shutTarget() { return desk.classList.contains('is-shut') ? 1 : 0; }
  function isNight() { return document.documentElement.getAttribute('data-time') === 'night'; }
  var shut = shutTarget();

  var W = 0, H = 0;
  function resize() {
    W = desk.clientWidth; H = desk.clientHeight;
    if (!W || !H) return;
    canvas.width = W; canvas.height = H;
    gl.viewport(0, 0, W, H);
    var ca = W / H;
    if (ca >= VIDEO_ASPECT) {
      gl.uniform2f(u.uScale, 1, VIDEO_ASPECT / ca);
      gl.uniform2f(u.uOff, 0, (1 - VIDEO_ASPECT / ca) / 2);
    } else {
      gl.uniform2f(u.uScale, ca / VIDEO_ASPECT, 1);
      gl.uniform2f(u.uOff, (1 - ca / VIDEO_ASPECT) / 2, 0);
    }
  }

  function draw() {
    if (!W) return;
    gl.uniform3fv(u.uLit, col[0]);
    gl.uniform3fv(u.uShadow, col[1]);
    gl.uniform1f(u.uShut, shut);
    gl.uniform1f(u.uFlat, isNight() ? 1 : 0);
    gl.uniform1f(u.uSway, stuck || !video ? 1 : 0);
    gl.uniform1f(u.uTime, performance.now() / 1000);
    gl.drawArrays(gl.TRIANGLES, 0, 6);
  }

  function ease(a, b) { for (var i = 0; i < 3; i++) a[i] += (b[i] - a[i]) * 0.03; }
  var still = window.matchMedia('(prefers-reduced-motion: reduce)');
  var raf = 0, onScreen = true;
  function running() {
    return !still.matches && onScreen && !document.hidden && desk.offsetWidth > 0;
  }
  function frame() {
    raf = 0;
    if (!running()) { if (video) video.pause(); return; }
    var t = target();
    ease(col[0], t[0]); ease(col[1], t[1]);
    var to = shutTarget();
    shut += (to - shut) * (to > shut ? 0.06 : 0.025);
    var now = performance.now();
    if (video && !stuck && now - lastCheck > 1500) {
      if (lastCheck && video.readyState >= 2 && video.currentTime === lastT) stuck = true;
      lastT = video.currentTime;
      lastCheck = now;
    }
    upload();
    draw();
    raf = requestAnimationFrame(frame);
  }
  function wake() {
    resize();
    if (desk.offsetWidth > 0) film();
    if (still.matches) { if (video) video.pause(); col = target(); shut = shutTarget(); upload(); draw(); return; }
    if (!raf && running()) {
      nudge();
      raf = requestAnimationFrame(frame);
    }
  }

  new IntersectionObserver(function (es) { onScreen = es[0].isIntersecting; wake(); }).observe(desk);
  new ResizeObserver(wake).observe(desk);
  document.addEventListener('visibilitychange', wake);
  window.addEventListener('themechange', wake);
  window.addEventListener('curtainchange', wake);
  if (still.addEventListener) still.addEventListener('change', wake);
  wake();
})();
