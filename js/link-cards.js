/* Hover cards on GitHub and LinkedIn links, after cali.so.

   One card element (a manual popover, so it sits in the top layer, above
   the business-card dialog too), shared by every link whose href is the
   profile itself: About, Contact, the footer and the desk's business card
   (found by delegation, so desk-objects.js needs no hook). Data is
   window.LINK_CARDS (js/link-card-data.js), copied by a tool, never fetched.

   Rest the mouse on a link 300ms (or Tab to it) and the card grows out of
   the link; leave and it goes 120ms later. Once one has opened, the next
   link opens at once and the card just moves (until 300ms after the last
   close). Escape closes it. Touch never opens it, and the phone dock is
   skipped. The card is role="tooltip" and described-by from its link while
   open; it can be hovered, and holds no focusable element. */
(function () {
  'use strict';
  var D = window.LINK_CARDS;
  if (!D || !HTMLElement.prototype.showPopover) return;

  var KIND = {
    'https://github.com/akshayaa-403': 'github',
    'https://linkedin.com/in/akshayaa-kashyap': 'linkedin'
  };
  var fine = matchMedia('(hover: hover) and (pointer: fine)');
  var still = matchMedia('(prefers-reduced-motion: reduce)');
  var MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  var card = document.createElement('div');
  card.className = 'lcard';
  card.id = 'lcard';
  card.setAttribute('popover', 'manual');
  card.setAttribute('role', 'tooltip');
  document.body.appendChild(card);

  var link = null, shown = '', openT = 0, closeT = 0, hideT = 0, lastClose = -1e9;

  function kindOf(a) {
    if (!a || a.closest('.dock')) return '';
    return KIND[(a.getAttribute('href') || '').replace(/\/$/, '')] || '';
  }

  function head(d, kind) {
    return '<div class="lcard__head">' +
      '<img class="lcard__avatar" src="' + safeUrl(D.github.avatar) + '" alt="" width="36" height="36">' +
      '<p class="lcard__who"><span class="lcard__name">' + esc(d.name || 'Akshayaa Kashyap') + '</span>' +
      '<span class="lcard__handle">' + esc(d.handle || d.user) + '</span></p>' +
      '<svg class="lcard__glyph" viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" focusable="false"><use href="#i-' + kind + '"></use></svg>' +
      '</div>';
  }

  function fill(kind) {
    if (kind === 'github') {
      var g = D.github, to = g.to.split('-');
      card.innerHTML = head(g, kind) +
        '<div class="lcard__grid" aria-hidden="true"></div>' +
        '<p class="lcard__stats"><span>' + esc(g.total.toLocaleString('en')) + ' contributions in the last year' +
        (g.followers ? ' · ' + esc(g.followers) + ' followers' : '') + '</span>' +
        '<span>' + esc(MONTHS[+to[1] - 1] + ' ' + to[0]) + '</span></p>';
      var grid = card.querySelector('.lcard__grid');
      for (var i = 0; i < g.levels.length; i++) {
        var c = document.createElement('i');
        c.dataset.l = g.levels[i];
        c.style.setProperty('--ci', i);
        grid.appendChild(c);
      }
    } else {
      var l = D.linkedin;
      card.innerHTML = head(l, kind) +
        '<p class="lcard__headline">' + esc(l.headline) + '</p>' +
        '<p class="lcard__bio">' + esc(l.bio) + '</p>';
    }
    shown = kind;
  }

  function place(a, x, y) {
    var rects = a.getClientRects(), r = rects[0];
    for (var i = 0; i < rects.length; i++) {
      var q = rects[i];
      if (y != null && y >= q.top && y <= q.bottom && x >= q.left && x <= q.right) r = q;
    }
    var w = card.offsetWidth, h = card.offsetHeight, cx = r.left + r.width / 2;
    var top = r.top - 8 - h, below = top < 16;
    if (below) top = r.bottom + 8;
    var left = Math.max(16, Math.min(innerWidth - 16 - w, cx - w / 2));
    card.style.left = left + 'px';
    card.style.top = top + 'px';
    card.style.transformOrigin = (cx - left) + 'px ' + (below ? -8 : h + 8) + 'px';
  }

  function open(a, x, y, instant) {
    clearTimeout(closeT); clearTimeout(hideT);
    var kind = kindOf(a), moving = card.matches(':popover-open');
    if (link && link !== a) link.removeAttribute('aria-describedby');
    link = a;
    a.setAttribute('aria-describedby', 'lcard');
    if (kind !== shown) fill(kind);
    if (!moving) card.showPopover();
    card.classList.toggle('is-instant', instant || still.matches);
    place(a, x, y);
    if (moving && card.dataset.state === 'open') {
      // Already open: jump without re-entering; only the grid sweeps again.
      var gr = card.querySelector('.lcard__grid');
      if (gr) { gr.classList.remove('is-in'); void gr.offsetWidth; gr.classList.add('is-in'); }
      return;
    }
    void card.offsetWidth;
    card.dataset.state = 'open';
    var grid = card.querySelector('.lcard__grid');
    if (grid) grid.classList.add('is-in');
  }

  function close(now) {
    clearTimeout(openT); clearTimeout(closeT);
    if (!card.matches(':popover-open')) return;
    if (link) link.removeAttribute('aria-describedby');
    link = null;
    lastClose = Date.now();
    var gone = function () {
      if (card.dataset.state !== 'closing') return;
      card.hidePopover();
      card.dataset.state = '';
      var g = card.querySelector('.lcard__grid');
      if (g) g.classList.remove('is-in');
    };
    card.dataset.state = 'closing';
    if (now || still.matches || card.classList.contains('is-instant')) gone();
    else hideT = setTimeout(gone, 140);
  }

  function warm() { return card.dataset.state === 'open' || Date.now() - lastClose < 300; }

  function want(a, x, y, instant) {
    clearTimeout(openT); clearTimeout(closeT);
    if (a === link && card.dataset.state === 'open') return;
    if (warm()) open(a, x, y, instant);
    else openT = setTimeout(function () { open(a, x, y, instant); }, 300);
  }

  function leave() {
    clearTimeout(openT); clearTimeout(closeT);
    closeT = setTimeout(close, 120);
  }

  document.addEventListener('pointerover', function (e) {
    if (e.pointerType !== 'mouse' || !fine.matches) return;
    var a = e.target.closest && e.target.closest('a');
    if (a && kindOf(a) && !a.contains(e.relatedTarget)) want(a, e.clientX, e.clientY, false);
  });
  document.addEventListener('pointerout', function (e) {
    var a = e.target.closest && e.target.closest('a');
    if (a && kindOf(a) && !a.contains(e.relatedTarget)) leave();
  });
  // The card can be hovered (WCAG 1.4.13): crossing the 8px gap keeps it.
  card.addEventListener('pointerenter', function () { clearTimeout(closeT); });
  card.addEventListener('pointerleave', leave);

  document.addEventListener('focusin', function (e) {
    var a = e.target;
    if (kindOf(a) && a.matches(':focus-visible')) want(a, null, null, true);
  });
  document.addEventListener('focusout', function (e) {
    if (e.target === link) close(true);
  });
  // Escape dismisses the card only, so an open business card stays open.
  window.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && card.matches(':popover-open')) {
      e.preventDefault(); e.stopPropagation();
      close(true);
    }
  }, true);
  // The card is fixed to the viewport, so it goes when the page moves or a
  // dialog holding its link closes.
  addEventListener('scroll', function () { close(true); }, { passive: true });
  document.addEventListener('close', function () { close(true); }, true);
})();
