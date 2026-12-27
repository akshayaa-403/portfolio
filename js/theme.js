(function () {
  'use strict';

  var KEY = 'themeOverride';
  var PERIODS = ['morning', 'day', 'evening', 'night'];
  var root = document.documentElement;

  function natural() { return window.periodOf(new Date().getHours()); }

  function override() {
    try {
      var v = sessionStorage.getItem(KEY);
      return PERIODS.indexOf(v) >= 0 ? v : null;
    } catch (e) { return null; }
  }

  function isDark(period) {
    var v = root.getAttribute('data-vibe');
    if (v && window.vibeDark) return window.vibeDark(v);
    return period === 'night' ||
      (period === 'evening' && root.getAttribute('data-mode') !== 'desk');
  }

  function current() {
    return root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
  }

  function apply(period) {
    var was = current();
    var changed = root.getAttribute('data-time') !== period;
    root.setAttribute('data-time', period);
    if (isDark(period)) root.setAttribute('data-theme', 'dark');
    else root.removeAttribute('data-theme');
    if (changed || current() !== was) {
      window.dispatchEvent(new CustomEvent('themechange', {
        detail: { theme: current(), time: period }
      }));
    }
  }

  function settle() { apply(override() || natural()); }

  function choose(period) {
    try {
      if (PERIODS.indexOf(period) >= 0) sessionStorage.setItem(KEY, period);
      else sessionStorage.removeItem(KEY);
    } catch (e) {
      apply(PERIODS.indexOf(period) >= 0 ? period : natural());
      return;
    }
    settle();
  }

  window.portfolioTheme = {
    get: current,
    time: function () { return root.getAttribute('data-time'); },
    natural: natural,
    choice: override,
    set: choose,
    toggle: function () {
      var target = current() === 'dark' ? 'day' : 'night';
      choose(isDark(natural()) === (target === 'night') ? null : target);
    }
  };

  function initHeaderHeight() {
    var header = document.querySelector('.site-header');
    if (!header) return;
    function set() {
      document.documentElement.style.setProperty(
        '--header-h', header.offsetHeight + 'px');
    }
    set();
    new ResizeObserver(set).observe(header);
  }

  function initToggle() {
    var btn = document.querySelector('[data-theme-toggle]');
    if (!btn) return;

    function sync() {
      var dark = current() === 'dark';
      btn.setAttribute('aria-pressed', dark ? 'true' : 'false');
      btn.setAttribute('aria-label',
        dark ? 'Switch to light theme' : 'Switch to dark theme');
    }

    btn.addEventListener('click', function () {
      window.portfolioTheme.toggle();
    });
    window.addEventListener('themechange', sync);
    sync();
  }

  var NAMES = { morning: 'Morning', day: 'Afternoon', evening: 'Evening', night: 'Night' };
  function initPicker() {
    var btn = document.querySelector('[data-time-btn]');
    var menu = document.getElementById('timepick-menu');
    if (!btn || !menu) return;
    var picks = menu.querySelectorAll('[data-time-pick]');
    var now = menu.querySelector('[data-time-auto]');

    function sync() {
      var chosen = override();
      for (var i = 0; i < picks.length; i++) {
        var v = picks[i].getAttribute('data-time-pick');
        picks[i].setAttribute('aria-pressed', String(v === 'auto' ? !chosen : v === chosen));
      }
      if (now) now.textContent = '(' + NAMES[natural()] + ')';
      btn.setAttribute('aria-label', 'Time of day: ' + NAMES[root.getAttribute('data-time')] +
        (chosen ? '' : ', following your clock') + '. Change');
    }

    menu.addEventListener('click', function (e) {
      var pick = e.target.closest('[data-time-pick]');
      if (!pick) return;
      choose(pick.getAttribute('data-time-pick'));
      sync();
      if (menu.hidePopover) menu.hidePopover();
      btn.focus();
    });
    menu.addEventListener('beforetoggle', function (e) {
      if (e.newState !== 'open') return;
      sync();
      var r = btn.getBoundingClientRect();
      menu.style.top = (r.bottom + 6) + 'px';
      menu.style.right = Math.max(8, window.innerWidth - r.right) + 'px';
    });
    window.addEventListener('themechange', sync);
    sync();
  }

  function initYear() {
    var slots = document.querySelectorAll('[data-year]');
    var year = String(new Date().getFullYear());
    for (var i = 0; i < slots.length; i++) slots[i].textContent = year;
  }

  function init() {
    settle();
    window.addEventListener('vibechange', settle);
    setInterval(function () { if (!override()) settle(); }, 60000);
    initHeaderHeight();
    initToggle();
    initPicker();
    initYear();
  }

  window.onReady(init);
})();
