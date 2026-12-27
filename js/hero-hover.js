(function () {
  'use strict';

  var DRAG_PX = 4;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var root = document.documentElement;

  var heard = { drop: [], tidy: [] };
  function emit(type, a, b) {
    for (var i = 0; i < heard[type].length; i++) {
      try { heard[type][i](a, b); } catch (err) { }
    }
  }
  window.portfolioDesk = {
    on: function (type, fn) { if (heard[type]) heard[type].push(fn); },
    moved: function () {}
  };

  function initLampSwitch() {
    var lamp = document.querySelector('.prop--lamp-btn');
    if (!lamp || !window.portfolioTheme) return;

    function sync() {
      var dark = window.portfolioTheme.get() === 'dark';
      lamp.setAttribute('aria-pressed', dark ? 'true' : 'false');
      lamp.setAttribute('aria-label', dark
        ? 'Turn off the lamp (light theme)'
        : 'Turn on the lamp (dark theme)');
      lamp.setAttribute('data-cue', dark ? 'Turn the lights on!' : 'Turn the lights off!');
    }

    lamp.addEventListener('click', function () { window.portfolioTheme.toggle(); });
    window.addEventListener('themechange', sync);
    sync();
  }

  function initDrag() {
    var desk = document.querySelector('.desk');
    if (!desk) return;
    var tidy = desk.querySelector('.desk__tidy');
    var lamp = desk.querySelector('.prop--lamp-btn');
    var fig = lamp && lamp.querySelector('.lamp__fig');
    var top = 10;
    var resets = [];

    desk.addEventListener('dragstart', function (e) { e.preventDefault(); });

    function lampLight() {
      if (!fig) return;
      var d = desk.getBoundingClientRect(), r = fig.getBoundingClientRect();
      if (!d.width || !r.width) return;
      root.style.setProperty('--lamp-x', ((r.left + r.width / 2 - d.left) / d.width * 100).toFixed(1) + '%');
      root.style.setProperty('--lamp-y', ((r.top + r.height * 0.42 - d.top) / d.height * 100).toFixed(1) + '%');
    }
    new ResizeObserver(lampLight).observe(desk);

    function swallow(e) { e.preventDefault(); e.stopPropagation(); }

    function moved() { tidy.hidden = false; }

    Array.prototype.forEach.call(desk.querySelectorAll('[data-drag]'), function (el) {
      var st = el.__desk = { tx: 0, ty: 0 };

      el.addEventListener('pointerdown', function (e) {
        if (e.button !== 0) return;
        var x0 = e.clientX, y0 = e.clientY;
        var nx = st.tx, ny = st.ty, box = null, from = null;

        function move(ev) {
          var dx = ev.clientX - x0, dy = ev.clientY - y0;
          if (!box) {
            if (Math.hypot(dx, dy) < DRAG_PX) return;
            var d = desk.getBoundingClientRect(), r = el.getBoundingClientRect();
            var pad = 0.04 * Math.max(r.width, r.height);
            box = [Math.min(0, d.left - r.left + pad), Math.max(0, d.right - r.right - pad),
                   Math.min(0, d.top - r.top + pad), Math.max(0, d.bottom - r.bottom - pad)];
            from = r;
            el.setPointerCapture(ev.pointerId);
            el.classList.add('is-held');
            el.style.zIndex = ++top;
            moved();
          }
          nx = st.tx + Math.max(box[0], Math.min(box[1], dx));
          ny = st.ty + Math.max(box[2], Math.min(box[3], dy));
          el.style.translate = nx + 'px ' + ny + 'px';
          if (!reduce) el.style.rotate = Math.max(-6, Math.min(6, ev.movementX * 0.5)) + 'deg';
          if (el === lamp) lampLight();
        }

        function end() {
          window.removeEventListener('pointermove', move);
          window.removeEventListener('pointerup', end);
          window.removeEventListener('pointercancel', end);
          if (!box) return;
          st.tx = nx; st.ty = ny;
          el.classList.remove('is-held');
          el.style.rotate = '';
          if (el === lamp) window.setTimeout(lampLight, reduce ? 0 : 340);
          window.addEventListener('click', swallow, true);
          window.setTimeout(function () { window.removeEventListener('click', swallow, true); }, 0);
          emit('drop', el, from);
        }

        window.addEventListener('pointermove', move);
        window.addEventListener('pointerup', end);
        window.addEventListener('pointercancel', end);
      });

      resets.push(function () {
        st.tx = st.ty = 0;
        el.style.translate = '';
        el.style.rotate = '';
        el.style.zIndex = '';
      });
    });

    window.portfolioDesk.moved = moved;

    tidy.addEventListener('click', function () {
      for (var i = 0; i < resets.length; i++) resets[i]();
      top = 10;
      tidy.hidden = true;
      emit('tidy');
      window.setTimeout(lampLight, reduce ? 0 : 600);
    });
    lampLight();
  }

  function initAudio() {
    var tt = document.querySelector('[data-turntable]');
    var audio = document.getElementById('hero-audio');
    if (!tt || !audio) return;
    var fade = null, on = false;

    function ramp(to, done) {
      window.clearInterval(fade);
      fade = window.setInterval(function () {
        var d = to - audio.volume;
        if (Math.abs(d) < 0.04) {
          audio.volume = to;
          window.clearInterval(fade);
          if (done) done();
          return;
        }
        audio.volume = Math.max(0, Math.min(1, audio.volume + d * 0.25));
      }, 40);
    }
    function sync() {
      var playing = !audio.paused;
      tt.classList.toggle('is-playing', playing);
      tt.setAttribute('aria-pressed', playing ? 'true' : 'false');
      tt.setAttribute('data-cue', playing ? 'Stop the record' : 'Play the record');
    }
    audio.addEventListener('play', sync);
    audio.addEventListener('pause', sync);

    var label = tt.querySelector('.tt__label');
    var home = { src: audio.getAttribute('src'), html: label ? label.innerHTML : '', aria: tt.getAttribute('aria-label') };
    function record() {
      var R = (window.deskData && deskData.records) || {};
      var v = document.documentElement.getAttribute('data-vibe');
      var r = R.hasOwnProperty(v) ? R[v] : null;
      var src = r ? r.src : home.src;
      if (audio.getAttribute('src') === src) return;
      on = false;
      audio.pause();
      audio.setAttribute('src', src);
      if (r && label) {
        label.innerHTML = '<span>' + esc(r.title) + '</span> ' + esc(r.by);
        tt.setAttribute('aria-label', 'Record player: ' + r.title + ', ' + r.by);
      } else if (label) {
        label.innerHTML = home.html;
        tt.setAttribute('aria-label', home.aria);
      }
    }
    if (document.readyState === 'loading' || !window.deskData) document.addEventListener('DOMContentLoaded', record);
    else record();
    window.addEventListener('vibechange', record);

    tt.addEventListener('click', function () {
      on = !on;
      if (on) {
        if (audio.paused) audio.volume = 0;
        var pr = audio.play();
        if (pr && pr.catch) pr.catch(function () { on = false; });
        ramp(0.7);
      } else {
        ramp(0, function () { audio.pause(); });
      }
    });
  }

  window.onReady(function () {
    initLampSwitch();
    if (window.isEditing()) return;
    initDrag();
    initAudio();
  });
})();
