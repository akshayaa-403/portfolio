(function () {
  'use strict';

  var WADA = window.__WADA__ || [];

  var root = document.documentElement;

  function toHsl(css) {
    var m = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(String(css || '').trim());
    if (!m) return null;
    var r = parseInt(m[1], 16) / 255,
        g = parseInt(m[2], 16) / 255,
        b = parseInt(m[3], 16) / 255;
    var mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn;
    var l = (mx + mn) / 2, h = 0, s = 0;
    if (d) {
      s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn);
      if (mx === r) h = ((g - b) / d + (g < b ? 6 : 0));
      else if (mx === g) h = (b - r) / d + 2;
      else h = (r - g) / d + 4;
      h *= 60;
    }
    return { h: h, s: s * 100, l: l * 100 };
  }

  function hslRgb(h, sa, l) {
    h /= 360; sa /= 100; l /= 100;
    var c = function (t) {
      t = (t % 1 + 1) % 1;
      var q = l < 0.5 ? l * (1 + sa) : l + sa - l * sa, p = 2 * l - q;
      if (t < 1 / 6) return p + (q - p) * 6 * t;
      if (t < 1 / 2) return q;
      if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
      return p;
    };
    return [c(h + 1 / 3), c(h), c(h - 1 / 3)];
  }

  function lum(rgb) {
    var a = rgb.map(function (v) {
      return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * a[0] + 0.7152 * a[1] + 0.0722 * a[2];
  }

  function ratio(a, b) {
    return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
  }

  function css(hsl) {
    return 'hsl(' + hsl.h.toFixed(0) + ',' + hsl.s.toFixed(0) + '%,' + hsl.l.toFixed(0) + '%)';
  }

  function meet(base, need, dark, gl, startLo, startHi) {
    if (!base) return null;
    var s = Math.min(92, base.s);
    var l = Math.max(startLo, Math.min(startHi, base.l));
    var step = dark ? 2 : -2;
    for (var k = 0; k < 48 && l > 2 && l < 98; k++) {
      if (ratio(lum(hslRgb(base.h, s, l)), gl) >= need) break;
      l += step;
    }
    return { h: base.h, s: s, l: l };
  }

  function soften(base, cap, dark, gl) {
    if (!base) return null;
    var s = Math.min(70, base.s);
    var l = dark ? 30 : 78;
    var step = dark ? -2 : 2;
    for (var k = 0; k < 40 && l > 2 && l < 98; k++) {
      if (ratio(lum(hslRgb(base.h, s, l)), gl) <= cap) break;
      l += step;
    }
    return { h: base.h, s: s, l: l };
  }

  function rgbaOf(hsl, alpha) {
    var c = hslRgb(hsl.h, hsl.s, hsl.l).map(function (v) {
      return Math.round(v * 255);
    });
    return 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + alpha + ')';
  }

  function pick() {
    if (!WADA.length) return 0;
    var d = new Date();
    var day = Math.floor((d.getTime() - d.getTimezoneOffset() * 60000) / 864e5);
    return day % WADA.length;
  }

  var INDEX = pick();
  var TRIO = WADA[INDEX] || ['#094e94', '#00317a', '#80b1d7'];

  var written = [];

  var BASE = TRIO;
  var SLOT = { outage: 0, terminal: 1, synth: 2 };
  var LEVELS = {
    outage: { dark: false, sat: 70, l: [93, 96, 89, 97, 85], ink: [15, 11, 8, 5.2], inkSat: 45 },
    terminal: { dark: true, sat: 30, l: [5, 9, 3, 10, 16], ink: [14, 10, 7, 5.2], inkSat: 80 },
    synth: { dark: true, sat: 55, l: [11, 16, 8, 18, 26], ink: [14, 11, 8, 5.2], inkSat: 30 }
  };
  var GROUND = ['bg', 'bg-raised', 'bg-sunken', 'surface', 'surface-muted'];
  var INK = ['ink', 'ink-body', 'ink-soft', 'ink-muted'];
  function hex(hsl) {
    return '#' + hslRgb(hsl.h, hsl.s, hsl.l).map(function (v) {
      return ('0' + Math.round(v * 255).toString(16)).slice(-2);
    }).join('');
  }
  function vibeTrio(v) {
    if (v === 'gold') return ['#b8860b', '#7a5a0a', '#e3c565'];
    if (!SLOT.hasOwnProperty(v)) return BASE;
    var i = SLOT[v];
    return [BASE[i], BASE[(i + 1) % 3], BASE[(i + 2) % 3]];
  }
  function vibeGround(v) {
    var L = LEVELS.hasOwnProperty(v) ? LEVELS[v] : null;
    var names = GROUND.concat(INK, ['header-bg']);
    if (!L) {
      names.forEach(function (t) { root.style.removeProperty('--v-' + t); });
      return;
    }
    var c = toHsl(TRIO[0]) || { h: 210, s: 60, l: 50 };
    var s = Math.min(L.sat, c.s);
    GROUND.forEach(function (t, k) { root.style.setProperty('--v-' + t, hex({ h: c.h, s: s, l: L.l[k] })); });
    var bg = { h: c.h, s: s, l: L.l[0] }, gl = lum(hslRgb(bg.h, bg.s, bg.l));
    INK.forEach(function (t, k) {
      var start = L.dark ? 70 : 30;
      root.style.setProperty('--v-' + t, hex(meet({ h: c.h, s: L.inkSat, l: start }, L.ink[k], L.dark, gl, start, start)));
    });
    root.style.setProperty('--v-header-bg', rgbaOf(bg, 0.94));
  }

  var state = { index: INDEX, trio: TRIO, on: false, colours: {} };

  function ground() {
    var cs = getComputedStyle(root);
    var bg = (cs.getPropertyValue('--bg') || '').trim() || '#f4f7fa';
    var g = toHsl(bg);
    var dark = !!g && g.l < 50;
    var gl = g ? lum(hslRgb(g.h, g.s, g.l)) : (dark ? 0.01 : 0.9);
    var worst = gl, page = gl;
    function harder(a, b) { return dark ? Math.max(a, b) : Math.min(a, b); }
    function read(style, names) {
      names.forEach(function (t) {
        var c = toHsl((style.getPropertyValue(t) || '').trim());
        if (!c) return;
        var l = lum(hslRgb(c.h, c.s, c.l));
        worst = harder(worst, l);
        if (t === '--bg') page = harder(page, l);
      });
    }
    read(cs, ['--bg-raised', '--surface', '--bg-sunken']);
    if (root.getAttribute('data-mode') === 'desk') {
      var probe = document.createElement('div');
      probe.className = 'hero';
      probe.style.display = 'none';
      root.appendChild(probe);
      read(getComputedStyle(probe), ['--bg', '--bg-raised', '--surface', '--bg-sunken']);
      probe.remove();
    }
    return { dark: dark, gl: gl, worst: worst, page: page };
  }

  function apply() {
    var v = root.getAttribute('data-vibe');
    TRIO = vibeTrio(v);
    state.trio = TRIO;
    vibeGround(v);
    var g = ground();
    var a = toHsl(TRIO[0]), b = toHsl(TRIO[1]), c = toHsl(TRIO[2]);

    var accent = meet(a, 4.5, g.dark, g.worst, g.dark ? 50 : 26, g.dark ? 70 : 46);
    var deep = meet(b, 7, g.dark, g.worst, g.dark ? 56 : 16, g.dark ? 76 : 36);
    var mid = meet(c, 3, g.dark, g.worst, g.dark ? 44 : 34, g.dark ? 64 : 54);
    var pale = soften(c, 1.9, g.dark, g.gl);
    var hover = meet(a, 7, g.dark, g.worst, g.dark ? 58 : 20, g.dark ? 78 : 40);

    var dl = lum(hslRgb(deep.h, deep.s, deep.l));
    var onDeep = ratio(dl, lum([1, 1, 1])) >= ratio(dl, lum([0.04, 0.06, 0.09]))
      ? '#fbfcfd' : '#0a1420';

    var onPhoto = meet(a, 4.5, true, lum([0.05, 0.07, 0.1]), 56, 76);

    var out = {
      '--accent': css(accent),
      '--accent-ink': css(accent),
      '--link': css(accent),
      '--accent-hover': css(hover),
      '--accent-deep': css(deep),
      '--accent-mid': css(mid),
      '--accent-pale': css(pale),
      '--accent-tint': rgbaOf(accent, 0.09),
      '--accent-tint-strong': rgbaOf(accent, 0.18),
      '--on-accent-deep': onDeep,
      '--on-photo-accent': css(onPhoto),
      '--graph-projects': css(meet(a, 4.5, g.dark, g.page, g.dark ? 26 : 46, g.dark ? 46 : 66)),
      '--graph-hobbies': css(meet(b, 4.5, g.dark, g.page, g.dark ? 26 : 46, g.dark ? 46 : 66)),
      '--graph-name': css(meet(c, 4.5, g.dark, g.page, g.dark ? 26 : 46, g.dark ? 46 : 66))
    };

    written = Object.keys(out);
    written.forEach(function (t) { root.style.setProperty(t, out[t]); });

    state.on = true;
    state.colours = out;
    state.dark = g.dark;
    state.groundLum = g.gl;
    emit();
  }

  var listeners = [];
  function emit() {
    for (var i = 0; i < listeners.length; i++) {
      try { listeners[i](state); } catch (err) { }
    }
  }

  window.portfolioPalette = {
    trio: function () { return TRIO.slice(); },
    base: function () { return BASE.slice(); },
    index: function () { return INDEX; },
    toHsl: toHsl,
    hslRgb: hslRgb,
    lum: lum,
    ratio: ratio,
    css: css,
    meet: meet,

    shade: function (i, need, t) {
      var g = ground();
      var base = toHsl(TRIO[i % TRIO.length]);
      if (!base) return '#094e94';
      var lift = (t || 0) * 22;
      var start = g.dark
        ? { lo: 46 + lift, hi: 66 + lift }
        : { lo: 26 + lift, hi: 46 + lift };
      return css(meet(base, need == null ? 3 : need, g.dark, g.gl, start.lo, start.hi));
    },

    against: function (i, need, groundHex) {
      var g = toHsl(groundHex);
      if (!g) return '#ffffff';
      var gl = lum(hslRgb(g.h, g.s, g.l));
      var dark = g.l < 50;
      var base = toHsl(TRIO[i % TRIO.length]);
      if (!base) return dark ? '#ffffff' : '#000000';
      return css(meet(base, need == null ? 3 : need, dark, gl,
                      dark ? 46 : 26, dark ? 78 : 46));
    },

    on: function (fn) {
      listeners.push(fn);
      try { fn(state); } catch (err) {}
    }
  };

  apply();

  new MutationObserver(apply).observe(root, {
    attributes: true, attributeFilter: ['data-theme', 'data-time', 'data-vibe']
  });
})();
