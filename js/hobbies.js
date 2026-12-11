/* Hobbies — every picture as a paper print pinned to the wall, swaying a
   little on its pin (owner's pick, 2026-12-11; the mechanics and numbers are
   from .claude/research/urja-project-animation.md). Replaced the Orbit.

   One group per gallery: a small label that links to the gallery page, then
   its prints, each with its caption under it. A print is a real link to its
   deep link (hobby.html?id=…&i=…), so middle-click, keyboard and no-JS keep
   working; a plain left click opens the shared lightbox instead.

   JS only writes the markup and draws each print's random sway once per load
   (--a amplitude 1.4–3°, --t cycle 3.5–7.5s, --d start delay 0–3s, --dx/--dy
   a hand-pinned nudge of -10..9px). The paper, the pin, the sway and the
   reduced-motion tilt are CSS (css/style.css §15).

   Labels, counts and captions come from js/hobby-data.js and sizes from
   js/hobby-dims.js, which must load first. */
(function () {
  'use strict';

  // The word over each gallery (owner's wording, 2026-11-13).
  var LABELS = { photography: 'Photography', artwork: 'Art' };

  function rnd(min, span) { return min + span * Math.random(); }

  function card(id, i, caption) {
    var n = i + 1, base = 'public/assets/hobbies/' + id + '-' + n;
    var dim = typeof HOBBY_DIMS !== 'undefined' ? HOBBY_DIMS[id + '-' + n + '.webp'] : null;
    // The 600px variant exists only for sources wider than 660px
    // (tools/build-image-variants.py, the same rule as js/hobby-page.js).
    var src = base + (dim && dim[0] > 660 ? '-600' : '') + '.webp';
    var style = '--a:' + rnd(1.4, 1.6).toFixed(2) + 'deg;--t:' + rnd(3.5, 4).toFixed(2) +
      's;--d:' + rnd(0, 3).toFixed(2) + 's;--dx:' + Math.floor(rnd(-10, 20)) +
      'px;--dy:' + Math.floor(rnd(-10, 20)) + 'px';
    return '<li class="pin-card" style="' + style + '">' +
      '<a class="pin-card__link" href="hobby.html?id=' + esc(id) + '&amp;i=' + n + '"' +
        ' data-g="' + esc(id) + '" data-i="' + n + '" data-cue="View full size">' +
        '<span class="pin-card__sheet">' +
          '<img src="' + src + '" data-full="' + base + '.webp" alt=""' +
            (dim ? ' width="' + dim[0] + '" height="' + dim[1] + '"' : '') +
            ' loading="lazy" decoding="async">' +
        '</span>' +
        '<span class="pin-card__cap">' + esc(caption) + '</span>' +
      '</a>' +
    '</li>';
  }

  function init() {
    var host = document.getElementById('hobby-groups');
    if (!host || typeof hobbies === 'undefined') return;

    host.innerHTML = Object.keys(hobbies).map(function (id) {
      var h = hobbies[id], caps = h.captions || [], cards = [];
      for (var i = 0; i < h.n; i++) cards.push(card(id, i, caps[i] || h.label + ' ' + (i + 1)));
      return '<div class="pin-group">' +
        '<h4 class="pin-group__h"><a href="hobby.html?id=' + esc(id) + '">' +
          esc(LABELS[id] || h.label) + ' · ' + h.n +
          '<span class="visually-hidden">, open the gallery</span></a></h4>' +
        '<ul class="pin-row" role="list">' + cards.join('') + '</ul>' +
      '</div>';
    }).join('');

    // A missing -600 variant falls back to the full file, once.
    host.addEventListener('error', function (e) {
      var img = e.target;
      if (img.tagName === 'IMG' && img.dataset.full) { img.src = img.dataset.full; delete img.dataset.full; }
    }, true);

    // A plain left click opens the lightbox; anything else follows the link.
    host.addEventListener('click', function (e) {
      var a = e.target.closest('.pin-card__link');
      if (!a || !window.portfolioLightbox || e.button !== 0 ||
          e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      window.portfolioLightbox.open(a.getAttribute('data-g'), +a.getAttribute('data-i'));
    });
  }

  window.onReady(init);
})();
