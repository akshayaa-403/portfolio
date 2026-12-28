(function () {
  'use strict';

  if (!/[?&]edit=2(&|$)/.test(location.search)) return;

  var KEY = 'plainEdit:v1';
  var root = document.documentElement;
  var main = document.getElementById('main');
  if (!main) return;

  function load() {
    try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; }
  }
  var state = load();
  state.text = state.text || {};
  state.move = state.move || {};
  state.notes = state.notes || [];
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { }
  }

  root.classList.add('pe-on');

  var editables = Array.prototype.slice.call(main.querySelectorAll('h1, h2, h3, p, li, dt, dd'));
  var original = {};
  editables.forEach(function (el, i) {
    var id = 't' + i;
    el.setAttribute('data-pt', id);
    original[id] = el.innerHTML;
    if (Object.prototype.hasOwnProperty.call(state.text, id)) el.innerHTML = state.text[id];
    el.setAttribute('contenteditable', 'true');
    el.setAttribute('spellcheck', 'true');
  });
  var timer = 0;
  main.addEventListener('input', function (e) {
    var el = e.target.closest && e.target.closest('[data-pt]');
    if (!el) return;
    state.text[el.getAttribute('data-pt')] = el.innerHTML;
    clearTimeout(timer);
    timer = setTimeout(save, 300);
  });
  main.addEventListener('click', function (e) {
    if (e.target.closest('a')) e.preventDefault();
  });

  var blocks = Array.prototype.slice.call(main.querySelectorAll('.viewswitch, .cv__note, .cv__head, section, .cv__row, .cv__skills > div'));
  blocks.forEach(function (el, i) {
    var id = 'b' + i;
    el.setAttribute('data-pb', id);
    el.classList.add('pe-block');
    var m = state.move[id];
    if (m) el.style.translate = m[0] + 'px ' + m[1] + 'px';
    var grip = document.createElement('button');
    grip.type = 'button';
    grip.className = 'pe-grip';
    grip.setAttribute('aria-label', 'Drag this block');
    grip.textContent = '⠿';
    el.insertBefore(grip, el.firstChild);
    grip.addEventListener('pointerdown', function (e) {
      e.preventDefault();
      grip.setPointerCapture(e.pointerId);
      var start = state.move[id] || [0, 0], x0 = e.clientX, y0 = e.clientY;
      el.classList.add('pe-dragging');
      function move(ev) {
        var nx = start[0] + ev.clientX - x0, ny = start[1] + ev.clientY - y0;
        el.style.translate = nx + 'px ' + ny + 'px';
        state.move[id] = [Math.round(nx), Math.round(ny)];
      }
      function up() {
        grip.removeEventListener('pointermove', move);
        grip.removeEventListener('pointerup', up);
        el.classList.remove('pe-dragging');
        save();
      }
      grip.addEventListener('pointermove', move);
      grip.addEventListener('pointerup', up);
    });
  });

  var layer = document.createElement('div');
  layer.className = 'pe-layer';
  document.body.appendChild(layer);

  function drawNote(n) {
    var el = document.createElement('div');
    el.className = 'pe-note';
    el.style.left = n.x + 'px';
    el.style.top = n.y + 'px';
    el.innerHTML = '<div class="pe-note__bar"><span>Comment</span><button type="button" aria-label="Delete comment">×</button></div><textarea rows="3" placeholder="Write a comment"></textarea>';
    var ta = el.querySelector('textarea');
    ta.value = n.t || '';
    ta.addEventListener('input', function () { n.t = ta.value; save(); });
    el.querySelector('button').addEventListener('click', function () {
      state.notes.splice(state.notes.indexOf(n), 1);
      el.remove();
      save();
    });
    var bar = el.querySelector('.pe-note__bar');
    bar.addEventListener('pointerdown', function (e) {
      if (e.target.closest('button')) return;
      e.preventDefault();
      bar.setPointerCapture(e.pointerId);
      var x0 = e.clientX - n.x, y0 = e.clientY - n.y;
      function move(ev) {
        n.x = Math.round(ev.clientX - x0);
        n.y = Math.round(ev.clientY - y0);
        el.style.left = n.x + 'px';
        el.style.top = n.y + 'px';
      }
      function up() {
        bar.removeEventListener('pointermove', move);
        bar.removeEventListener('pointerup', up);
        save();
      }
      bar.addEventListener('pointermove', move);
      bar.addEventListener('pointerup', up);
    });
    layer.appendChild(el);
    return ta;
  }
  state.notes.forEach(drawNote);

  var commenting = false;
  function addNoteAt(cx, cy) {
    var under = document.elementFromPoint(cx, cy);
    var near = under && under.closest('[data-pt]');
    var n = { x: Math.round(cx + window.scrollX), y: Math.round(cy + window.scrollY), t: '', on: near ? near.textContent.trim().slice(0, 60) : '' };
    state.notes.push(n);
    save();
    drawNote(n).focus();
  }
  document.addEventListener('click', function (e) {
    if (e.target.closest('.pe-bar, .pe-note')) return;
    if (commenting || e.altKey) {
      e.preventDefault();
      addNoteAt(e.clientX, e.clientY);
      setCommenting(false);
    }
  }, true);

  var bar = document.createElement('div');
  bar.className = 'pe-bar';
  bar.innerHTML = '<span>Editing the plain version: type anywhere, drag ⠿, Alt-click or “Comment” to leave a note.</span>' +
    '<button type="button" data-a="comment" aria-pressed="false">Comment</button>' +
    '<button type="button" data-a="copy">Copy all</button>' +
    '<button type="button" data-a="reset">Reset</button>' +
    '<span class="pe-bar__msg" role="status"></span>';
  document.body.appendChild(bar);
  var msg = bar.querySelector('.pe-bar__msg');
  function setCommenting(on) {
    commenting = on;
    bar.querySelector('[data-a="comment"]').setAttribute('aria-pressed', String(on));
    root.classList.toggle('pe-commenting', on);
  }

  function report() {
    var out = ['Plain version edits (' + location.pathname + ')', ''];
    var changed = Object.keys(state.text).filter(function (id) { return state.text[id] !== original[id]; });
    if (changed.length) out.push('Text changes:');
    changed.forEach(function (id) {
      var el = main.querySelector('[data-pt="' + id + '"]');
      var tmp = document.createElement('div');
      tmp.innerHTML = original[id];
      out.push('- ' + (el ? el.tagName.toLowerCase() : id) + ': "' + tmp.textContent.trim() + '" -> "' + (el ? el.textContent.trim() : '') + '"');
    });
    var moved = Object.keys(state.move).filter(function (id) { var m = state.move[id]; return m[0] || m[1]; });
    if (moved.length) out.push('', 'Moved blocks:');
    moved.forEach(function (id) {
      var el = main.querySelector('[data-pb="' + id + '"]');
      var label = el ? el.textContent.replace('⠿', '').trim().replace(/\s+/g, ' ').slice(0, 50) : id;
      out.push('- "' + label + '" by ' + state.move[id][0] + 'px, ' + state.move[id][1] + 'px');
    });
    if (state.notes.length) out.push('', 'Comments:');
    state.notes.forEach(function (n, i) {
      out.push((i + 1) + '. ' + (n.t || '(empty)') + (n.on ? ' [near: "' + n.on + '"]' : ''));
    });
    if (out.length === 2) out.push('No changes yet.');
    return out.join('\n');
  }

  bar.addEventListener('click', function (e) {
    var b = e.target.closest('button');
    if (!b) return;
    var a = b.getAttribute('data-a');
    if (a === 'comment') setCommenting(!commenting);
    if (a === 'copy') {
      var text = report();
      var done = function () { msg.textContent = 'Copied. Paste it to Claude.'; };
      if (navigator.clipboard) navigator.clipboard.writeText(text).then(done, function () { window.prompt('Copy this:', text); });
      else window.prompt('Copy this:', text);
    }
    if (a === 'reset' && window.confirm('Undo every edit, move and comment on this page?')) {
      try { localStorage.removeItem(KEY); } catch (err) { }
      location.reload();
    }
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && commenting) setCommenting(false);
  });
})();
