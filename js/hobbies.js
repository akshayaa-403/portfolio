(function () {
  'use strict';

  var LINE = 'fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"';
  var ICONS = {
    photography: '<path d="M4 8.5A1.5 1.5 0 0 1 5.5 7h2.3l1.4-2h5.6l1.4 2h2.3A1.5 1.5 0 0 1 20 8.5v9a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 17.5z"/><circle cx="12" cy="12.8" r="3.6"/>',
    artwork: '<path d="M20 4c-3.5 1.6-7.6 5.4-9.4 8.2l1.6 1.6C15 12 18.4 7.9 20 4z"/><path d="M10.6 12.2c-2 0-3.4 1.3-3.6 3.2-.2 1.6-1.1 2.8-3 3.1 2.6 1.4 6.9 1 8.1-1.6.5-1 .4-2.1.1-3.1"/>'
  };
  var LABELS = { photography: 'Photography', artwork: 'Art' };
  var FALLBACK = '<rect x="4" y="5" width="16" height="14" rx="1.5"/><path d="M4 15l4.5-4.5 4 4 2.5-2.5L20 17"/>';

  function thumb(id, i, k, n, caption) {
    var base = 'public/assets/hobbies/' + id + '-' + (i + 1);
    var dim = typeof HOBBY_DIMS !== 'undefined' ? HOBBY_DIMS[id + '-' + (i + 1) + '.webp'] : null;
    var src = base + (dim && dim[0] > 660 ? '-600' : '') + '.webp';
    return '<button class="hob-orb" type="button" style="--a:' + (360 / n * k - 90).toFixed(1) + 'deg"' +
        ' data-g="' + esc(id) + '" data-i="' + (i + 1) + '" data-c="' + esc(caption) + '"' +
        ' aria-label="' + esc(caption) + '">' +
      '<img src="' + src + '" data-full="' + base + '.webp" alt="" loading="lazy" decoding="async">' +
    '</button>';
  }

  function init() {
    var host = document.getElementById('hobby-groups');
    if (!host || typeof hobbies === 'undefined') return;

    host.innerHTML = '<div class="hob-rack">' +
      '<ul class="hob-shelf" role="list">' +
        Object.keys(hobbies).map(function (id) {
          var h = hobbies[id], caps = h.captions || [];
          var pick = h.home || caps.map(function (c, i) { return i + 1; });
          var orbs = pick.map(function (no, k) {
            return thumb(id, no - 1, k, pick.length, caps[no - 1] || h.label + ' ' + no);
          });
          return '<li class="hob-item" style="--r:92px">' +
            '<span class="hob-label" aria-hidden="true">' + esc(LABELS[id] || h.label) + '</span>' +
            '<div class="hob-ring">' + orbs.join('') + '</div>' +
            '<a class="hob-icon" href="hobby.html?id=' + esc(id) + '">' +
              '<svg viewBox="0 0 24 24" width="56" height="56" aria-hidden="true" focusable="false" ' + LINE + '>' +
                (ICONS[id] || FALLBACK) + '</svg>' +
              '<span class="visually-hidden">' + esc(h.label) + ' gallery, ' + h.n + ' pieces</span>' +
            '</a>' +
          '</li>';
        }).join('') +
      '</ul>' +
      '<div class="hob-board" aria-hidden="true"><i></i><i></i></div>' +
    '</div>' +
    '<p class="hob-cap" data-hob-cap></p>';

    host.addEventListener('error', function (e) {
      var img = e.target;
      if (img.tagName === 'IMG' && img.dataset.full) { img.src = img.dataset.full; delete img.dataset.full; }
    }, true);

    var cap = host.querySelector('[data-hob-cap]');
    function say(e) {
      var el = e.target.closest && e.target.closest('[data-c]');
      if (el && host.contains(el)) cap.textContent = el.getAttribute('data-c');
    }
    host.addEventListener('pointerover', say);
    host.addEventListener('focusin', say);

    host.addEventListener('click', function (e) {
      var orb = e.target.closest('.hob-orb');
      if (!orb || !window.portfolioLightbox) return;
      window.portfolioLightbox.open(orb.getAttribute('data-g'), +orb.getAttribute('data-i'));
    });
  }

  window.onReady(init);
})();
