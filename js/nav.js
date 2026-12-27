(function () {
  'use strict';

  function init() {
    var btn = document.querySelector('[data-nav-toggle]');
    var nav = document.getElementById('primary-nav');
    if (!btn || !nav) return;

    var mq = window.matchMedia('(max-width: 899.98px)');

    function close() {
      nav.hidden = true;
      btn.setAttribute('aria-expanded', 'false');
    }
    function open() {
      nav.hidden = false;
      btn.setAttribute('aria-expanded', 'true');
      var first = nav.querySelector('a');
      if (first) first.focus();
    }
    function sync() {
      if (mq.matches) {
        close();
      } else {
        nav.hidden = false;
        btn.removeAttribute('aria-expanded');
      }
    }

    btn.addEventListener('click', function () {
      if (btn.getAttribute('aria-expanded') === 'true') { close(); } else { open(); }
    });

    nav.addEventListener('click', function (e) {
      if (mq.matches && e.target.closest && e.target.closest('a')) close();
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && mq.matches && btn.getAttribute('aria-expanded') === 'true') {
        close();
        btn.focus();
      }
    });

    mq.addEventListener('change', sync);
    sync();
  }

  function initReveal() {
    var header = document.getElementById('site-header');
    if (!header) return;

    var last = window.scrollY, ticking = false;

    function update() {
      ticking = false;
      var y = window.scrollY;
      var open = header.querySelector('[data-nav-toggle][aria-expanded="true"]');

      if (y <= 8) header.setAttribute('data-nav-state', 'top');
      else if (open) header.setAttribute('data-nav-state', 'revealed');
      else if (y > last + 6 && y > header.offsetHeight) {
        header.setAttribute('data-nav-state', 'hidden');
        var menu = document.getElementById('timepick-menu');
        if (menu && menu.hidePopover && menu.matches(':popover-open')) menu.hidePopover();
      } else if (y < last - 6) {
        header.setAttribute('data-nav-state', 'revealed');
      }
      last = y;
    }

    window.addEventListener('scroll', function () {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(update);
    }, { passive: true });
    update();
  }

  function initClock() {
    var t = document.querySelector('[data-clock-time]');
    var g = document.querySelector('[data-clock-greeting]');
    if (!t && !g) return;

    var GREETING = { morning: 'Good morning', day: 'Good afternoon',
                     evening: 'Good evening', night: 'Good night' };
    function greet() {
      if (g) g.textContent = GREETING[document.documentElement.getAttribute('data-time')] || '';
    }
    window.addEventListener('themechange', greet);

    function tick() {
      var d = new Date();
      var h = d.getHours();
      var h12 = h % 12 || 12;
      if (t) {
        t.textContent = (h12 < 10 ? '0' : '') + h12 + ':' +
          (d.getMinutes() < 10 ? '0' : '') + d.getMinutes() +
          (h < 12 ? ' AM' : ' PM');
      }
      greet();
      window.setTimeout(tick, 60000 - (d.getSeconds() * 1000 + d.getMilliseconds()));
    }
    tick();
  }

  function initPlane() {
    document.addEventListener('click', function (e) {
      var a = e.target.closest('.site-footer__up');
      if (!a) return;
      e.preventDefault();
      var calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      var plane = a.querySelector('.plane');
      if (plane && !calm) {
        var r = plane.getBoundingClientRect(), fly = plane.cloneNode(true);
        fly.classList.add('plane--fly');
        fly.style.left = r.left + 'px';
        fly.style.top = r.top + 'px';
        var rx = Math.max(120, (r.left + r.width / 2 - 48) / 2), ry = Math.max(80, Math.min(window.innerHeight * 0.6, r.top - 48));
        fly.style.offsetPath = 'path("M 0 0 A ' + rx.toFixed(0) + ' ' + ry.toFixed(0) + ' 0 0 0 ' + (-2 * rx).toFixed(0) + ' 0")';
        document.body.appendChild(fly);
        plane.style.visibility = 'hidden';
        fly.addEventListener('animationend', function () {
          fly.remove();
          plane.style.visibility = '';
        });
      }
      window.scrollTo({ top: 0, behavior: calm ? 'auto' : 'smooth' });
      var main = document.getElementById('main');
      if (main) main.focus({ preventScroll: true });
    });
  }

  function initKeys() {
    var armed = 0;
    document.addEventListener('keydown', function (e) {
      if (e.ctrlKey || e.metaKey || e.altKey || e.repeat || e.isComposing) return;
      if (e.target.closest && e.target.closest('input, textarea, select, [contenteditable]')) return;
      if (document.querySelector('dialog[open]')) return;
      var k = e.key.toLowerCase(), was = armed;
      armed = k === 'g' ? Date.now() : 0;
      if (k === 'g' || Date.now() - was > 1500 || !/^[a-z]$/.test(k)) return;
      var a = document.querySelector('a[data-key="' + k + '"]');
      if (a) { e.preventDefault(); a.click(); }
    });
  }

  window.onReady(function () {
    init();
    initReveal();
    initClock();
    initPlane();
    initKeys();
  });
})();
