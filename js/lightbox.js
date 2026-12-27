(function (w) {
  'use strict';

  var dlg = null, img = null, cap = null;
  var gid = null, at = 1;

  function groups() { return (typeof hobbies !== 'undefined') ? hobbies : null; }

  function build() {
    if (dlg) return;
    dlg = document.createElement('dialog');
    dlg.className = 'lightbox';
    dlg.innerHTML =
      '<div class="lightbox__frame">' +
        '<figure class="lightbox__fig">' +
          '<img data-lb-img alt="">' +
          '<figcaption data-lb-cap></figcaption>' +
        '</figure>' +
        '<button class="lightbox__close" type="button" data-lb-close aria-label="Close">&times;</button>' +
      '</div>';
    document.body.appendChild(dlg);

    img = dlg.querySelector('[data-lb-img]');
    cap = dlg.querySelector('[data-lb-cap]');

    dlg.addEventListener('click', function (e) {
      if (e.target.closest('[data-lb-close]')) { dlg.close(); return; }
      if (!e.target.closest('.lightbox__fig')) dlg.close();
    });

    dlg.addEventListener('close', function () { mark(0); });
  }

  function mark(i) {
    if (!gid || !/hobby(\.html)?$/i.test(location.pathname)) return;
    try {
      history.replaceState(null, '',
        'hobby.html?id=' + encodeURIComponent(gid) + (i ? '&i=' + i : ''));
    } catch (err) { }
  }

  function show(i) {
    var G = groups();
    if (!G || !G[gid]) return;
    var g = G[gid];

    at = Math.max(1, Math.min(g.n, i));

    var file = gid + '-' + at + '.webp';
    var text = (g.captions && g.captions[at - 1]) || (g.label + ' ' + at);

    img.src = 'public/assets/hobbies/' + encodeURIComponent(file);
    img.alt = text;
    cap.textContent = text;

    if (!dlg.open) dlg.showModal();
    mark(at);
  }

  w.portfolioLightbox = {
    open: function (galleryId, index) {
      var G = groups();
      if (!G || !Object.prototype.hasOwnProperty.call(G, galleryId)) return false;
      build();
      gid = galleryId;
      show(Number(index) || 1);
      return true;
    }
  };
})(window);
