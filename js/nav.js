/* The header, shared by every page. Three jobs, all of them the bar's own,
   and a fourth for the footer (4, the paper plane):

   1. the narrow-screen panel. The links leave the bar below 899.98px, which is
      the same breakpoint the CSS moves them at. Without this the panel has
      nothing to set [hidden] and floats permanently over the page on phones.
   2. hide on the way down, show on the way up. After emilycampbell.co: the bar
      is fixed and transparent, so it would otherwise sit on top of the reading
      for the whole page. It leaves on a downward scroll and comes back the
      moment the reader turns round, which is when a nav is wanted.
   3. the clock and the greeting on the right, from the reader's own clock. */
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
      // Move focus into the panel so keyboard and screen-reader users land
      // where the menu opened rather than being left behind on the button.
      var first = nav.querySelector('a');
      if (first) first.focus();
    }
    function sync() {
      if (mq.matches) {
        close();
      } else {
        // Wide layout: the nav is a plain visible row, not a disclosure, so
        // the button's expanded state is meaningless — drop it entirely
        // rather than claiming "collapsed" about something on screen.
        nav.hidden = false;
        btn.removeAttribute('aria-expanded');
      }
    }

    btn.addEventListener('click', function () {
      if (btn.getAttribute('aria-expanded') === 'true') { close(); } else { open(); }
    });

    nav.addEventListener('click', function (e) {
      // closest(), not tagName: a click can land on a child <span> or <svg>.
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

  /* ---------- hide on the way down, show on the way up ----------
     Three states, the reference's own: `top` while the page is at the top,
     `hidden` once the reader has gone down past the bar's own height, and
     `revealed` the moment they come back up. The panel being open pins it
     open — a menu that slides away under the reader's finger is a bug. */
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
      // The 6px of slop is what stops a trackpad's jitter flickering the bar.
      else if (y > last + 6 && y > header.offsetHeight) {
        header.setAttribute('data-nav-state', 'hidden');
        // The time-of-day menu is in the top layer, so it does not travel
        // with the bar: left open, it stayed stranded over the page.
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

  /* ---------- the clock ----------
     The reader's own local time and the greeting that goes with it, in the
     right-hand slot. Ticks on the minute rather than the second: nothing here
     needs a second hand, and a repaint every second for decoration is rude to
     a battery. */
  function initClock() {
    var t = document.querySelector('[data-clock-time]');
    var g = document.querySelector('[data-clock-greeting]');
    if (!t && !g) return;

    // Named from the period the page is SHOWING (data-time), not the clock,
    // so a chosen "Night" at noon says "Good night" and the page never says
    // "Good evening" in daylight colours. It is also the time-of-day menu's
    // button (js/theme.js).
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
      // Line up with the wall clock rather than drifting a second per minute.
      window.setTimeout(tick, 60000 - (d.getSeconds() * 1000 + d.getMilliseconds()));
    }
    tick();
  }

  /* 4. Back to top: the footer's paper plane flies up the page ahead of the
     scroll (owner's pick, 2026-12-10). A copy flies; the one in the footer
     hides until it lands. Under reduced motion it is a plain jump. */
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

  window.onReady(function () {
    init();
    initReveal();
    initClock();
    initPlane();
  });
})();
