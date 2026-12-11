/* Homepage behaviour: the reading shelf, scroll reveals and active-nav
   tracking. The project tiles are static markup (tools/build-share-pages.js).
   No dependencies. All motion is gated on prefers-reduced-motion. */
(function () {
  'use strict';

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- reading list ----------
     A shelf of spines rather than a list of titles. Each spine is its own
     cover's colour (`spine`, sampled by tools/spine-colours.py, so it costs
     no image fetch), and so is the back of the book; the cover image in
     public/assets/readings/ is only fetched when a book turns to show it. A
     book with no cover yet is black all round, its title on the front.

     Computed here rather than authored: every book's size, from the
     edition's real trim and page count; the spine's type size, solved until
     the title fits; and the spine's ink, from the colour's measured relative
     luminance — the same reason js/field.js measures rather than eyeballs: a
     mid-yellow and a mid-navy have similar HSL lightness and opposite
     contrast. */
  function spineInk(c) {
    // The same measurement js/palette.js already does, so it is borrowed
    // rather than written again: whichever of white or near-black contrasts
    // harder against the spine wins, so every spine clears 4.5:1 by
    // construction.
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
  // Where a book has no cover yet, its front is the spine's colour with the
  // title set on it, on the shelf and off it. On the shelf (`lazy`) the cover
  // is fetched only when its book is first pointed at or focused (say()):
  // loading="lazy" fetched all of them, ~900 KB, the moment the shelf
  // scrolled into view, for covers that are hidden until a book turns.
  function front(b, lazy) {
    return b.cover
      ? '<img ' + (lazy ? 'data-src' : 'src') + '="' + safeUrl(b.cover) + '" alt="" draggable="false" decoding="async">'
      : '<span class="cover-blank">' + esc(b.title) + '</span>';
  }

  function renderReadings() {
    if (typeof readings === 'undefined') return;

    var host = document.getElementById('readings-list');
    if (!host) return;

    // The book being read now (`current`) stands last, face out.
    var books = [], now = [];
    readings.groups.forEach(function (g) {
      g.books.forEach(function (b) { (b.current ? now : books).push(b); });
    });
    books = books.concat(now);
    if (!books.length) return;

    /* Every book is drawn at its real size. PX_PER_MM is the one scale on the
       shelf, so a taller book is taller here because it is taller in life, and
       the spine's thickness comes from the page count rather than from a
       number picked to look nice. A leaf of book paper is about 0.115mm, so a
       page is half that, plus a few mm for the boards. */
    // One cover faces out at a time, so the board needs room for one. At 1.0
    // it is 584px for the 16 books (2026-12-11), which fits even the old
    // 645px half column; re-measure when books are added or removed.
    var PX_PER_MM = 1.0;
    var mm = function (v) { return Math.round(v * PX_PER_MM); };
    // The board's length: every spine and the gaps between them, plus room
    // for the widest cover to open, so a turning book never pushes past the
    // end of the shelf. GAP and PAD (the inline padding that keeps the end
    // books' focus rings from being clipped) match the CSS.
    var spineSum = 0, grow = 0, GAP = 2, PAD = 6;
    // The current book is open at rest; it stands last.
    var openAt = now.length ? books.length - now.length : 0;

    var spines = books.map(function (b, i) {
      var thickMm = (b.pages || 300) * 0.0575 + (b.hardback ? 5 : 2.5);
      // 24px floor: a spine is a button, and 24px is the smallest target
      // WCAG 2.5.8 allows. Only the thinnest books are drawn thicker for it.
      var t = Math.max(24, mm(thickMm));
      var w = mm(b.widthMm || 135);
      var h = mm(b.heightMm || 200);

      // The spine has to hold its own type. The body face is monospaced, so a
      // character is 0.68em of advance and the pixels the title and author
      // need are known; the size is solved down until both fit rather than
      // being clipped, because a spine reading "The Art of Creative Think…"
      // has failed at the only job a spine has.
      // Below 9px a spine is unreadable, so when the title cannot reach 9px
      // beside its author, the author comes off the spine: the caption names
      // them anyway, and a spine has failed if its title is cut short.
      var CHAR = 0.68, title = b.title, author = b.author || '';
      var room = h - 34 - author.length * 9 * CHAR;
      if (author && room / (title.length * CHAR) < 9) { author = ''; room = h - 34; }
      var fs = Math.max(9, Math.min(12, room / (title.length * CHAR)));
      spineSum += t;
      grow = Math.max(grow, w - t);
      var isOpen = i === openAt;

      return '<li class="book-slot' + (b.current ? ' book-slot--current' : '') + (isOpen ? ' is-open' : '') +
          '" style="--bt:' + t + 'px;--bw:' + w + 'px;--bh:' + h + 'px">' +
        (b.current ? '<span class="book-slot__label">Now reading</span>' : '') +
        // Roving tabindex: the open book is the shelf's one tab stop.
        '<button class="book" type="button" data-book="' + i + '"' +
          ' aria-pressed="' + isOpen + '" tabindex="' + (isOpen ? 0 : -1) + '"' +
          (isOpen ? ' aria-haspopup="dialog" data-cue="Take it off the shelf"' : ' data-cue="Show the cover"') +
          ' style="' + spineStyle(b) +
            ';--spine-fs:' + (Math.round(fs * 10) / 10) + 'px">' +
          /* The button fills the slot and never turns; the box inside it does.
             Rotating the button itself made its own box edge-on, so the
             pointer fell off the thing it was hovering, the book snapped back,
             and the click landed on nothing. */
          '<span class="book__turn">' +
            '<span class="book__spine">' +
              '<span class="spine__title">' + esc(title) + '</span>' +
              (author ? '<span class="spine__author">' + esc(author) + '</span>'
                // Off the spine for room, but still part of the button's name.
                : b.author ? '<span class="visually-hidden">' + esc(b.author) + '</span>' : '') +
            '</span>' +
            // alt="": the button already announces the title and author, and
            // the caption below announces the rest. The cover is a picture of
            // information the page has already given.
            // The open book is face out from the start, so its cover loads now.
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

    /* One book faces out at a time (after cali.so's shelf). Hover only lifts
       a spine (CSS); a click turns it to face out while the open one turns
       back, both on the slot's and the turn's CSS transitions. The caption
       names the open book. Clicking the open book takes it off the shelf. */
    function fetchCover(i) {
      var img = buttons[i].querySelector('img[data-src]');
      if (img) { img.src = img.getAttribute('data-src'); img.removeAttribute('data-src'); }
      return buttons[i].querySelector('.book__cover img');
    }

    function say(i) {
      var b = books[i];
      var title = esc(b.title);
      caption.innerHTML = (b.url
          ? '<a href="' + safeUrl(b.url) + '" target="_blank" rel="noopener">' + title +
            ' <span aria-hidden="true">↗</span><span class="visually-hidden"> (opens in a new tab)</span></a>'
          : '<b>' + title + '</b>') +
        (b.author ? ' · ' + esc(b.author) : '') +
        (b.note ? ' — ' + esc(b.note) : '');
    }

    // On a phone the shelf scrolls inside itself: bring the open book in.
    function reveal(i, smooth) {
      var slot = buttons[i].parentNode;
      var x = shelf.scrollLeft, l = slot.offsetLeft, r = l + slot.offsetWidth;
      if (l < x) x = l - PAD;
      else if (r > x + shelf.clientWidth) x = r + PAD - shelf.clientWidth;
      else return;
      shelf.scrollTo({ left: x, behavior: smooth ? 'smooth' : 'auto' });
    }

    // A later pick supersedes one still waiting on its cover.
    var req = 0;
    function show(i) {
      var mine = ++req;
      if (i === openAt) return;
      var img = fetchCover(i);
      // Never turn a cover in blank: wait for it to load and decode.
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
        // After the 650ms turn, when the slots have their final widths.
        setTimeout(function () { if (mine === req) reveal(i, !reduceMotion); }, reduceMotion ? 0 : 680);
      });
    }

    // Roving tabindex: focus moves at once, the book opens when its cover is in.
    function focusBook(i) {
      for (var k = 0; k < buttons.length; k++) buttons[k].tabIndex = k === i ? 0 : -1;
      buttons[i].focus();
      show(i);
    }

    /* ---------- taking one off the shelf ----------
       A native <dialog> via showModal(), for the reason js/lightbox.js uses
       one: focus trapping, page inertness, Escape and ::backdrop come free.
       The dialog itself has no panel — the site is vignetted behind it and
       the only thing on screen is the book.

       The book is a real box, six faces on one 3-D transform, and it can be
       tumbled on both axes by dragging, or with Shift+←/→ and ↑/↓. The back
       is plain, in the spine's colour.

       Plain ←/→, and the two arrows at the sides, step along the shelf
       without putting the book back first. They wrap at either end. */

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

    /* --- the book, as a box --- */
    function box(b, i) {
      var W = mm(b.widthMm || 135);
      var H = mm(b.heightMm || 200);
      var T = Math.max(18, mm((b.pages || 300) * 0.0575 + (b.hardback ? 5 : 2.5)));
      // Bigger than on the shelf: this is the thing being looked at.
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
      // Each arrow names the book it leads to, for a screen reader and the cue.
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

    /* --- tumbling it ---
       Free on both axes, as a thing you are holding rather than a thing on a
       shelf. The angles live on the element as custom properties so the CSS
       owns the transform and this only ever writes two numbers. */
    function turn(el) {
      if (!el) return;
      var rx = 8, ry = -32, down = null;

      function set() {
        el.style.setProperty('--rx', rx.toFixed(1) + 'deg');
        el.style.setProperty('--ry', ry.toFixed(1) + 'deg');
      }
      set();

      /* Belt and braces with draggable="false" on the cover: Chrome will still
         start a native image drag from a pointerdown that began on the <img>,
         and a book that tears off into a drag ghost cannot be turned. */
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

      // The keyboard gets the same two axes. Plain ←/→ belong to the
      // dialog (next/previous book), so turning sideways needs Shift.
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
      // The dialog IS the vignette: a click that lands off the book is a click
      // outside.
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
      // Fetch a cover as soon as its book is pointed at or pressed, so the
      // turn rarely waits for it. pointerenter rather than mouseover: it does
      // not re-fire for every child the pointer crosses inside the book.
      buttons[i].addEventListener('pointerenter', function (e) {
        fetchCover(+e.currentTarget.getAttribute('data-book'));
      });
      buttons[i].addEventListener('click', function (e) {
        var n = +e.currentTarget.getAttribute('data-book');
        // The open book, clicked again, comes off the shelf.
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

  /* ---------- scroll reveal ----------
     Reveals are a progressive enhancement: content must never be left hidden.
     A safety timer reveals anything the observer hasn't reached, which also
     covers full-page screenshot tools and jumps straight to a deep anchor. */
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

    // Failsafe: nothing stays invisible for more than a few seconds. The
    // observer is left connected — disconnecting it here also cancelled the
    // staggered reveal for anything still below the fold.
    window.setTimeout(showAll, 4000);
  }

  /* ---------- active nav link ---------- */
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
        if (!hit) return;   // unmapped section: leave the current link lit
        for (i = 0; i < links.length; i++) {
          links[i].classList.toggle('is-active', links[i].getAttribute('href') === href);
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });

    for (var k = 0; k < sections.length; k++) io.observe(sections[k]);
  }

  /* ---------- experience badges ----------
     Pressing a badge opens its description beside it; one at a time. CSS
     rescales the tape and slides the cards (css/experience.css): this
     flips the state on the badge and on its stretch of tape. Sliding moves
     a card without swinging it (owner's request); pointing at a card gives
     it a small nudge, and it swings back as a damped pendulum. */
  function initExperience() {
    var list = document.querySelector('.xp__roles');
    if (!list) return;
    var items = [].slice.call(list.querySelectorAll('.xp__item'));
    var segs = [].slice.call(document.querySelectorAll('.xp__seg'));
    var buttons = items.map(function (it) { return it.querySelector('.xp__open'); });
    var badges = items.map(function (it) { return it.querySelector('.xp__badge'); });
    var open = -1;

    // One pendulum per card: angle th (rad) and speed om.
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

    // Runs while anything moves or swings, then stops.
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

  /* ---------- boot ---------- */
  function init() {
    // The phone home screen's widget: today's date, like a lock screen.
    var today = document.querySelector('[data-today]');
    if (today) today.textContent = new Date().toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' });
    renderReadings();
    initExperience();
    initReveal();
    initActiveNav();
  }

  window.onReady(init);
})();
