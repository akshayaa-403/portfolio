(function () {
  'use strict';

  if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;

  var eased = window.matchMedia('(prefers-reduced-motion: no-preference)').matches;
  var el, header, x = 0, y = 0, shown = false, frame = 0;

  function overHeader(e) {
    if (!header) return false;
    var r = header.getBoundingClientRect();
    return e.clientY >= r.top && e.clientY < r.bottom;
  }

  function place() {
    frame = 0;
    el.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0)';
  }

  function onMove(e) {
    var host = e.target.closest && !overHeader(e) ? e.target.closest('[data-cue]') : null;
    var cue = host && host.getAttribute('data-cue');

    if (!cue) {
      if (shown) { shown = false; el.classList.remove('is-on'); }
      return;
    }

    if (el.textContent !== cue) el.textContent = cue;
    if (!shown) {
      shown = true;
      at(e);
      place();
      el.classList.add('is-on');
    }
    at(e);
    if (!frame) frame = requestAnimationFrame(place);
  }

  function at(e) {
    var w = el.offsetWidth, h = el.offsetHeight;
    x = e.clientX + 16 + w > window.innerWidth - 8 ? e.clientX - 16 - w : e.clientX + 16;
    y = e.clientY + 18 + h > window.innerHeight - 8 ? e.clientY - 18 - h : e.clientY + 18;
  }

  function init() {
    header = document.querySelector('.site-header');
    el = document.createElement('div');
    el.className = 'cue' + (eased ? ' cue--eased' : '');
    el.setAttribute('aria-hidden', 'true');
    document.body.appendChild(el);

    document.addEventListener('mousemove', onMove, { passive: true });
    document.addEventListener('mouseleave', function () {
      shown = false;
      el.classList.remove('is-on');
    });
  }

  window.onReady(init);
})();
