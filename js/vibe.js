(function () {
  'use strict';

  var root = document.documentElement;
  var MODES = {
    outage: { name: 'Prod Outage', note: 'Incident open: everything is fine.' },
    terminal: { name: 'Terminal', note: 'tty1: this session ends when you leave.' },
    synth: { name: 'Synthwave', note: 'Synthwave until you leave.' },
    gold: { name: 'Gold hour', note: 'Gold hour. One ball in ten does this.' }
  };
  var ORDER = ['outage', 'terminal', 'synth'];
  var GOLD = '#d4a017';
  var still = window.matchMedia('(prefers-reduced-motion: reduce)');

  function store(kind, k, v) {
    try {
      if (v === undefined) return window[kind].getItem(k);
      if (v === null) window[kind].removeItem(k);
      else window[kind].setItem(k, v);
    } catch (e) { }
    return null;
  }
  function current() {
    var v = root.getAttribute('data-vibe');
    return MODES.hasOwnProperty(v) ? v : null;
  }
  function readList() {
    try {
      var a = JSON.parse(store('localStorage', 'casesRead') || '[]');
      return Array.isArray(a) ? a : [];
    } catch (e) { return []; }
  }
  function base() {
    var P = window.portfolioPalette;
    return P && P.base ? P.base() : ['#094e94', '#00317a', '#80b1d7'];
  }

  var note = null;
  function showNote(v) {
    if (note) { note.remove(); note = null; }
    if (!v) return;
    note = document.createElement('div');
    note.className = 'vibe-note';
    note.innerHTML = '<i aria-hidden="true"></i><span></span><button type="button">Back to normal</button>';
    note.querySelector('span').textContent = MODES[v].note;
    note.querySelector('button').addEventListener('click', function () { apply(null); });
    document.body.appendChild(note);
  }

  function apply(v) {
    store('sessionStorage', 'vibe', v);
    if (v) {
      root.setAttribute('data-vibe', v);
      if (window.vibeFont) window.vibeFont(v);
    } else {
      root.removeAttribute('data-vibe');
    }
    window.dispatchEvent(new CustomEvent('vibechange', { detail: { vibe: v } }));
    showNote(v);
    paint();
  }

  var gum = document.querySelector('[data-gum]');
  var SLOTS = (function () {
    var s = [], r = 6.4, cx = 60, cy = 56, R = 40, row = 0;
    for (var y = cy + R - r - 2; y > cy - R + r + 4; y -= r * 1.72, row++) {
      var half = Math.sqrt(R * R - (y - cy) * (y - cy)) - r - 1;
      var n = Math.max(1, Math.floor((half * 2) / (r * 2.06)) + 1);
      var w = (n - 1) * r * 2.06;
      for (var k = 0; k < n; k++) s.push([cx - w / 2 + k * r * 2.06 + (row % 2 ? 1.4 : -1.4), y]);
    }
    return s;
  })();

  function paint() {
    if (!gum) return;
    var t = base(), read = readList().length, balls = [];
    for (var i = 0; i < read; i++) balls.push({ c: t[i % 3], ring: true });
    for (var j = 0; j < 9; j++) balls.push({ c: t[j % 3] });
    balls.splice(Math.min(balls.length, read + 4), 0, { c: GOLD });
    gum.querySelector('.gum__balls').innerHTML = balls.slice(0, SLOTS.length).map(function (b, k) {
      var p = SLOTS[k];
      return '<circle cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="6.4" fill="' + b.c + '"' +
        (b.ring ? ' stroke="#fff" stroke-width="1.6"' : '') + '/>';
    }).join('');
    gum.querySelector('[data-gum-read]').textContent = read
      ? read + (read === 1 ? ' case study' : ' case studies') + ' read to the end. Each one adds a ringed ball.'
      : 'Read a case study to the end and it adds a ball to the jar.';
    gum.querySelector('.gum__reset').hidden = !current();
  }

  var busy = false, turns = 0;
  function turn() {
    if (busy) return;
    busy = true;
    var now = current();
    var pool = ORDER.filter(function (m) { return m !== now; });
    var pick = Math.random() < 0.1 && now !== 'gold' ? 'gold' : pool[Math.floor(Math.random() * pool.length)];
    var colour = pick === 'gold' ? GOLD : base()[ORDER.indexOf(pick)];
    turns++;
    gum.querySelector('.gum__knob').style.transform = 'rotate(' + turns * 180 + 'deg)';
    var out = gum.querySelector('.gum__out');
    out.setAttribute('fill', colour);
    out.classList.remove('is-out');
    void out.getBoundingClientRect();
    out.classList.add('is-out');
    window.setTimeout(function () {
      apply(pick);
      var rec = window.deskData && deskData.records && deskData.records.hasOwnProperty(pick);
      gum.querySelector('.gum__msg').textContent = 'You got ' + MODES[pick].name + '. It lasts until you leave.' +
        (rec ? ' The record on the desk changed too.' : '');
      busy = false;
    }, still.matches ? 0 : 750);
  }

  function watchReading() {
    if (!/project\.html$/.test(location.pathname)) return;
    var id = new URLSearchParams(location.search).get('id') || '';
    if (!/^[a-z0-9-]+$/.test(id)) return;
    var seen = false;
    function hook() {
      var end = document.querySelector('.a-sources') || document.querySelector('.a-ch:last-of-type');
      if (!end || seen) return !!end;
      seen = true;
      var io = new IntersectionObserver(function (es) {
        if (!es[0].isIntersecting) return;
        io.disconnect();
        var a = readList();
        if (a.indexOf(id) < 0) { a.push(id); store('localStorage', 'casesRead', JSON.stringify(a)); }
        paint();
      });
      io.observe(end);
      return true;
    }
    if (hook()) return;
    var mo = new MutationObserver(function () { if (hook()) mo.disconnect(); });
    mo.observe(document.body, { childList: true, subtree: true });
  }

  window.onReady(function () {
    showNote(current());
    if (gum) {
      gum.querySelector('.gum__turn').addEventListener('click', turn);
      gum.querySelector('.gum__reset').addEventListener('click', function () {
        apply(null);
        gum.querySelector('.gum__msg').textContent = 'Back to normal.';
      });
      paint();
    }
    watchReading();
  });
})();
