(function () {
  'use strict';

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function spineInk(c) {
    var P = window.portfolioPalette;
    if (!P || !c) return '#10161d';
    var L = P.lum(P.hslRgb(c.h, c.s, c.l));
    return P.ratio(L, 1) >= P.ratio(L, 0) ? '#fbfcfd' : '#10161d';
  }

  var NO_COVER = '#111111';
  function spineStyle(b) {
    var bg = b.spine || NO_COVER;
    var P = window.portfolioPalette;
    return '--spine-bg:' + bg + ';--spine-ink:' + spineInk(P && P.toHsl(bg));
  }
  function front(b, lazy) {
    return b.cover
      ? '<img ' + (lazy ? 'data-src' : 'src') + '="' + safeUrl(b.cover) + '" alt="" draggable="false" decoding="async">'
      : '<span class="cover-blank">' + esc(b.title) + '</span>';
  }

  function renderReadings() {
    if (typeof readings === 'undefined') return;

    var host = document.getElementById('readings-list');
    if (!host) return;

    var books = [], now = [];
    readings.groups.forEach(function (g) {
      g.books.forEach(function (b) { (b.current ? now : books).push(b); });
    });
    books = books.concat(now);
    if (!books.length) return;

    var PX_PER_MM = 1.0;
    var mm = function (v) { return Math.round(v * PX_PER_MM); };
    var spineSum = 0, grow = 0, GAP = 2, PAD = 6;
    var openAt = now.length ? books.length - now.length : 0;

    var spines = books.map(function (b, i) {
      var thickMm = (b.pages || 300) * 0.0575 + (b.hardback ? 5 : 2.5);
      var t = Math.max(24, mm(thickMm));
      var w = mm(b.widthMm || 135);
      var h = mm(b.heightMm || 200);

      var CHAR = 0.68, title = b.title, author = b.author || '';
      var room = h - 34 - author.length * 9 * CHAR;
      if (author && room / (title.length * CHAR) < 9) { author = ''; room = h - 34; }
      var fs = Math.max(9, Math.min(12, room / (title.length * CHAR)));
      spineSum += t;
      grow = Math.max(grow, w - t);
      var isOpen = i === openAt;

      return '<li class="book-slot' + (b.current ? ' book-slot--current' : '') + (isOpen ? ' is-open' : '') +
          '" style="--bt:' + t + 'px;--bw:' + w + 'px;--bh:' + h + 'px">' +
        (b.current ? '<span class="book-slot__label">Now reading ↓</span>' : '') +
        '<button class="book" type="button" data-book="' + i + '"' +
          ' aria-pressed="' + isOpen + '" tabindex="' + (isOpen ? 0 : -1) + '"' +
          (isOpen ? ' aria-haspopup="dialog" data-cue="Take it off the shelf"' : ' data-cue="Show the cover"') +
          ' style="' + spineStyle(b) +
            ';--spine-fs:' + (Math.round(fs * 10) / 10) + 'px">' +
          '<span class="book__turn">' +
            '<span class="book__spine">' +
              '<span class="spine__title">' + esc(title) + '</span>' +
              (author ? '<span class="spine__author">' + esc(author) + '</span>'
                : b.author ? '<span class="visually-hidden">' + esc(b.author) + '</span>' : '') +
            '</span>' +
            '<span class="book__cover">' + front(b, !isOpen) + '</span>' +
          '</span>' +
        '</button>' +
      '</li>';
    }).join('');

    host.insertAdjacentHTML('afterbegin',
      '<ul class="shelf__books' + (now.length ? ' has-current' : '') + '" role="list" aria-label="Bookshelf" style="--shelf-w:' +
        (spineSum + GAP * (books.length - 1) + grow + 2 * PAD) + 'px">' + spines + '</ul>' +
      '<p class="shelf__caption" data-shelf-caption aria-live="polite"></p>');

    var caption = host.querySelector('[data-shelf-caption]');
    var shelf = host.querySelector('.shelf__books');
    var buttons = host.querySelectorAll('.book');

    function fetchCover(i) {
      var img = buttons[i].querySelector('img[data-src]');
      if (img) { img.src = img.getAttribute('data-src'); img.removeAttribute('data-src'); }
      return buttons[i].querySelector('.book__cover img');
    }

    function say(i) {
      var b = books[i];
      var title = esc(b.title);
      caption.innerHTML = '<b>' + title + '</b>' +
        (b.author ? ' · ' + esc(b.author) : '') +
        (b.note ? ' — ' + esc(b.note) : '');
    }

    function reveal(i, smooth) {
      var slot = buttons[i].parentNode;
      var x = shelf.scrollLeft, l = slot.offsetLeft, r = l + slot.offsetWidth;
      if (l < x) x = l - PAD;
      else if (r > x + shelf.clientWidth) x = r + PAD - shelf.clientWidth;
      else return;
      shelf.scrollTo({ left: x, behavior: smooth ? 'smooth' : 'auto' });
    }

    var req = 0;
    function show(i) {
      var mine = ++req;
      if (i === openAt) return;
      var img = fetchCover(i);
      (img && img.decode ? img.decode() : Promise.resolve()).catch(function () {}).then(function () {
        if (mine !== req) return;
        var was = buttons[openAt], to = buttons[i];
        was.setAttribute('aria-pressed', 'false');
        was.removeAttribute('aria-haspopup');
        was.setAttribute('data-cue', 'Show the cover');
        was.parentNode.classList.remove('is-open');
        to.setAttribute('aria-pressed', 'true');
        to.setAttribute('aria-haspopup', 'dialog');
        to.setAttribute('data-cue', 'Take it off the shelf');
        to.parentNode.classList.add('is-open');
        openAt = i;
        say(i);
        setTimeout(function () { if (mine === req) reveal(i, !reduceMotion); }, reduceMotion ? 0 : 680);
      });
    }

    function focusBook(i) {
      for (var k = 0; k < buttons.length; k++) buttons[k].tabIndex = k === i ? 0 : -1;
      buttons[i].focus();
      show(i);
    }

    var dlg = document.createElement('dialog');
    dlg.className = 'bookview';
    dlg.innerHTML =
      '<button class="bookview__close" type="button" aria-label="Put it back">×</button>' +
      '<button class="bookview__step bookview__step--prev" type="button" data-step="-1">‹</button>' +
      '<button class="bookview__step bookview__step--next" type="button" data-step="1">›</button>' +
      '<div class="bookview__inner"></div>';
    document.body.appendChild(dlg);
    var inner = dlg.querySelector('.bookview__inner');
    var steps = dlg.querySelectorAll('[data-step]');
    var cur = -1;

    function box(b, i) {
      var W = mm(b.widthMm || 135);
      var H = mm(b.heightMm || 200);
      var T = Math.max(18, mm((b.pages || 300) * 0.0575 + (b.hardback ? 5 : 2.5)));
      var k = 1.7;
      W *= k; H *= k; T *= k;

      return '<div class="book3d" data-book3d tabindex="0" role="application"' +
          ' aria-label="' + esc(b.title) + ' — drag, or use Shift and the arrow keys, to turn it"' +
          ' data-cue="Drag to turn it"' +
          ' style="--w:' + W + 'px;--h:' + H + 'px;--t:' + T + 'px">' +
        '<div class="book3d__box" data-book3d-box style="' + spineStyle(b) + '">' +
          '<span class="book3d__face book3d__face--front">' + front(b) + '</span>' +
          '<span class="book3d__face book3d__face--back"></span>' +
          '<span class="book3d__face book3d__face--spine">' +
            '<span class="spine__title">' + esc(b.title) + '</span>' +
            '<span class="spine__author">' + esc(b.author || '') + '</span>' +
          '</span>' +
          '<span class="book3d__face book3d__face--fore"></span>' +
          '<span class="book3d__face book3d__face--head"></span>' +
          '<span class="book3d__face book3d__face--tail"></span>' +
        '</div>' +
      '</div>';
    }

    function open(i) {
      var b = books[i];
      if (!b || !dlg.showModal) return;

      cur = i;
      inner.innerHTML = box(b, i);
      for (var s = 0; s < steps.length; s++) {
        var to = books[wrap(i + +steps[s].getAttribute('data-step'))];
        var name = (+steps[s].getAttribute('data-step') < 0 ? 'Previous: ' : 'Next: ') + to.title;
        steps[s].setAttribute('aria-label', name);
        steps[s].setAttribute('data-cue', name);
      }

      turn(inner.querySelector('[data-book3d-box]'));
      if (!dlg.open) dlg.showModal();
      var focusable = inner.querySelector('[data-book3d]');
      if (focusable) focusable.focus();
    }

    function wrap(i) { return (i + books.length) % books.length; }
    function step(d) { if (dlg.open) open(wrap(cur + d)); }

    function turn(el) {
      if (!el) return;
      var rx = 8, ry = -32, down = null;

      function set() {
        el.style.setProperty('--rx', rx.toFixed(1) + 'deg');
        el.style.setProperty('--ry', ry.toFixed(1) + 'deg');
      }
      set();

      el.parentNode.addEventListener('dragstart', function (e) { e.preventDefault(); });

      el.parentNode.addEventListener('pointerdown', function (e) {
        e.preventDefault();
        down = { x: e.clientX, y: e.clientY };
        el.parentNode.setPointerCapture(e.pointerId);
        el.parentNode.classList.add('is-turning');
      });
      el.parentNode.addEventListener('pointermove', function (e) {
        if (!down) return;
        ry += (e.clientX - down.x) * 0.5;
        rx -= (e.clientY - down.y) * 0.5;
        down = { x: e.clientX, y: e.clientY };
        set();
      });
      function drop(e) {
        if (!down) return;
        down = null;
        try { el.parentNode.releasePointerCapture(e.pointerId); } catch (err) {}
        el.parentNode.classList.remove('is-turning');
      }
      el.parentNode.addEventListener('pointerup', drop);
      el.parentNode.addEventListener('pointercancel', drop);

      el.parentNode.addEventListener('keydown', function (e) {
        var k = e.key, by = 15;
        if (k === 'ArrowLeft' && e.shiftKey) ry -= by;
        else if (k === 'ArrowRight' && e.shiftKey) ry += by;
        else if (k === 'ArrowUp') rx -= by;
        else if (k === 'ArrowDown') rx += by;
        else return;
        e.preventDefault();
        e.stopPropagation();
        set();
      });
    }

    dlg.addEventListener('click', function (e) {
      var st = e.target.closest('[data-step]');
      if (st) step(+st.getAttribute('data-step'));
      else if (e.target === dlg || e.target.closest('.bookview__close')) dlg.close();
    });
    dlg.addEventListener('keydown', function (e) {
      if (e.shiftKey || e.altKey || e.ctrlKey || e.metaKey) return;
      if (e.key === 'ArrowLeft') step(-1);
      else if (e.key === 'ArrowRight') step(1);
      else return;
      e.preventDefault();
    });
    dlg.addEventListener('close', function () { inner.innerHTML = ''; });

    for (var i = 0; i < buttons.length; i++) {
      buttons[i].addEventListener('pointerenter', function (e) {
        fetchCover(+e.currentTarget.getAttribute('data-book'));
      });
      buttons[i].addEventListener('click', function (e) {
        var n = +e.currentTarget.getAttribute('data-book');
        if (n === openAt) open(n);
        else focusBook(n);
      });
    }

    shelf.addEventListener('keydown', function (e) {
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      var n = books.length, at = +(document.activeElement.getAttribute('data-book') || openAt), to;
      if (e.key === 'ArrowLeft') to = (at - 1 + n) % n;
      else if (e.key === 'ArrowRight') to = (at + 1) % n;
      else if (e.key === 'Home') to = 0;
      else if (e.key === 'End') to = n - 1;
      else return;
      e.preventDefault();
      focusBook(to);
    });

    say(openAt);
    reveal(openAt, false);
  }

  function initReveal() {
    var items = document.querySelectorAll('.reveal');
    if (!items.length) return;

    function showAll() {
      for (var i = 0; i < items.length; i++) items[i].classList.add('is-visible');
    }

    if (reduceMotion) {
      showAll();
      return;
    }

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        io.unobserve(entry.target);
      });
    }, { rootMargin: '0px 0px -12% 0px', threshold: 0.15 });

    for (var j = 0; j < items.length; j++) io.observe(items[j]);

    window.setTimeout(showAll, 4000);
  }

  function initActiveNav() {
    var sections = document.querySelectorAll('main section[id]');
    var links = document.querySelectorAll('.nav a[href^="#"]');
    if (!sections.length || !links.length) return;

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var id = entry.target.getAttribute('id');
        var href = '#' + id;
        var i, hit = false;
        for (i = 0; i < links.length; i++) {
          if (links[i].getAttribute('href') === href) hit = true;
        }
        if (!hit) return;
        for (i = 0; i < links.length; i++) {
          links[i].classList.toggle('is-active', links[i].getAttribute('href') === href);
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });

    for (var k = 0; k < sections.length; k++) io.observe(sections[k]);
  }

  function initExperience() {
    var list = document.querySelector('.xp__roles');
    if (!list) return;
    var items = [].slice.call(list.querySelectorAll('.xp__item'));
    var segs = [].slice.call(document.querySelectorAll('.xp__seg'));
    var buttons = items.map(function (it) { return it.querySelector('.xp__open'); });
    var badges = items.map(function (it) { return it.querySelector('.xp__badge'); });
    var open = -1;

    var pend = badges.map(function () { return { th: 0, om: 0 }; });
    var W2 = 42, DAMP = 5, MAX = 0.06;

    function step(dt) {
      var busy = false;
      badges.forEach(function (b, i) {
        var p = pend[i];
        if (!dt || (!p.th && !p.om)) return;
        p.om += (-W2 * p.th - DAMP * p.om) * dt;
        p.th = Math.max(-MAX, Math.min(MAX, p.th + p.om * dt));
        if (Math.abs(p.th) < 0.0008 && Math.abs(p.om) < 0.002) p.th = p.om = 0;
        else busy = true;
        b.style.rotate = p.th.toFixed(4) + 'rad';
      });
      return busy;
    }

    var raf = 0, last = 0;
    function run() {
      if (raf) return;
      last = 0;
      raf = requestAnimationFrame(function tick(now) {
        var dt = last ? Math.min(0.05, (now - last) / 1000) : 0;
        last = now;
        if (step(dt) || !dt) raf = requestAnimationFrame(tick);
        else raf = 0;
      });
    }

    function set(n) {
      open = n;
      items.forEach(function (it, i) {
        it.classList.toggle('is-open', i === n);
        if (segs[i]) segs[i].classList.toggle('is-open', i === n);
        buttons[i].setAttribute('aria-expanded', String(i === n));
        buttons[i].setAttribute('data-cue', i === n ? 'Close' : 'Read more');
      });
    }

    buttons.forEach(function (b, i) {
      b.addEventListener('click', function () { set(open === i ? -1 : i); });
    });
    badges.forEach(function (b, i) {
      b.addEventListener('pointerenter', function () {
        if (reduceMotion) return;
        pend[i].om += 0.25;
        run();
      });
    });
    document.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape' || open < 0) return;
      var b = buttons[open];
      set(-1);
      b.focus();
    });
    document.addEventListener('click', function (e) {
      if (open >= 0 && !list.contains(e.target)) set(-1);
    });
  }

  function init() {
    var today = document.querySelector('[data-today]');
    if (today) today.textContent = new Date().toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' });
    renderReadings();
    initExperience();
    initReveal();
    initActiveNav();
  }

  window.onReady(init);
})();
