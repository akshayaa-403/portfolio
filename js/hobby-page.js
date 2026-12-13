/* Renders one hobby gallery from ?id= on hobby.html.
   Gallery copy, photo counts and captions come from js/hobby-data.js.

   Every picture is a paper print pinned to the wall, swaying a little on its
   pin (owner's pick, 2026-12-11; numbers from
   .claude/research/urja-project-animation.md). JS writes the markup and each
   print's random sway once per load (--a 1.4-3deg amplitude, --t 3.5-7.5s
   cycle, --d 0-3s start, --dx/--dy a hand-pinned nudge); the paper, the pin,
   the sway and the reduced-motion tilt are CSS (css/style.css section 15). */
(function () {
  'use strict';

  var GROUPS = hobbies;                      // js/hobby-data.js
  var ORDER = Object.keys(GROUPS);

  function currentId() {
    return new URLSearchParams(window.location.search).get('id');
  }

  function render() {
    var root = document.getElementById('hobby-root');
    if (!root) return;

    var id = currentId();
    // Own keys only: ?id=constructor or __proto__ must not pass as a gallery.
    var g = Object.prototype.hasOwnProperty.call(GROUPS, id) ? GROUPS[id] : null;

    if (!g) {
      root.innerHTML =
        '<div class="detail__missing">' +
          '<h1>No such gallery</h1>' +
          '<p>Try photography or artwork.</p>' +
          '<a class="btn btn--primary" href="index.html#hobbies">Back to hobbies</a>' +
        '</div>';
      document.title = 'Not found — Akshayaa Kashyap';
      return;
    }

    var title = g.label + ' — Akshayaa Kashyap';
    document.title = title;
    var d = document.querySelector('meta[name="description"]');
    if (d) d.setAttribute('content', g.blurb);

    function rnd(min, span) { return min + span * Math.random(); }
    var shots = '';
    for (var i = 1; i <= g.n; i++) {
      var cap = (g.captions && g.captions[i - 1]) || '';
      var file = id + '-' + i + '.webp';
      // Intrinsic size from js/hobby-dims.js, so the browser reserves the box
      // before the image arrives.
      var dim = (typeof HOBBY_DIMS !== 'undefined') ? HOBBY_DIMS[file] : null;
      var base = 'public/assets/hobbies/' + encodeURIComponent(file);
      // The 600px variant exists only for sources wider than about 660px
      // (tools/build-image-variants.py); a print is about 300px wide.
      var src = (dim && dim[0] > 660) ? base.replace(/\.webp$/, '-600.webp') : base;
      var style = '--a:' + rnd(1.4, 1.6).toFixed(2) + 'deg;--t:' + rnd(3.5, 4).toFixed(2) +
        's;--d:' + rnd(0, 3).toFixed(2) + 's;--dx:' + Math.floor(rnd(-10, 20)) +
        'px;--dy:' + Math.floor(rnd(-10, 20)) + 'px';

      shots += '<li class="pin-card" style="' + style + '">' +
        /* A real <button>: reachable and operable from the keyboard, and
           announced as something that does a thing (opens the lightbox). */
        '<button class="pin-card__link" type="button" data-cue="View full size" data-shot="' + i + '" ' +
                'aria-label="Open ' + esc(cap || (g.label + ' ' + i)) + ' full size">' +
          '<span class="pin-card__sheet">' +
            '<img src="' + src + '" alt=""' +
              (dim ? ' width="' + dim[0] + '" height="' + dim[1] + '"' : '') +
              ' loading="lazy" decoding="async">' +
          '</span>' +
          (cap ? '<span class="pin-card__cap">' + esc(cap) + '</span>' : '') +
        '</button>' +
      '</li>';
    }

    // prev / next around the three galleries, wrapping at both ends
    var at = ORDER.indexOf(id);
    var prev = ORDER[(at - 1 + ORDER.length) % ORDER.length];
    var next = ORDER[(at + 1) % ORDER.length];

    root.innerHTML =
      '<a class="detail__back" href="index.html#hobbies">&larr; All hobbies</a>' +

      '<header class="detail__head">' +
        '<h1 class="detail__title">' + esc(g.label) + '</h1>' +
        '<p class="detail__tagline">' + esc(g.note) + '</p>' +
      '</header>' +

      '<p class="hobby__blurb">' + esc(g.blurb) + '</p>' +

      '<ul class="pin-row pin-row--gallery" role="list">' + shots + '</ul>' +

      '<nav class="detail__nav" aria-label="Gallery navigation">' +
        '<a href="hobby.html?id=' + esc(prev) + '">&larr; ' + esc(GROUPS[prev].label) + '</a>' +
        '<a href="hobby.html?id=' + esc(next) + '">' + esc(GROUPS[next].label) + ' &rarr;</a>' +
      '</nav>';

    initLightbox(root, id, g);
  }

  /* Tiles open the shared popover (js/lightbox.js), which the home page's
     Hobbies cards and the graph's image nodes use too. ?i=<n> deep-links
     straight to one image, one-based — that is the URL the graph points at. */
  function initLightbox(root, id, g) {
    root.addEventListener('click', function (e) {
      var btn = e.target.closest && e.target.closest('[data-shot]');
      if (btn && window.portfolioLightbox) {
        window.portfolioLightbox.open(id, Number(btn.getAttribute('data-shot')));
      }
    });

    var want = Number(new URLSearchParams(window.location.search).get('i'));
    if (want >= 1 && want <= g.n && window.portfolioLightbox) {
      window.portfolioLightbox.open(id, want);
    }
  }

  window.onReady(render);
})();
