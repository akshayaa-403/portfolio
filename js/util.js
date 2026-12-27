(function (w) {
  'use strict';

  w.esc = function esc(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  };

  w.safeUrl = function safeUrl(value) {
    var s = String(value == null ? '' : value).trim();
    if (/^(?:[a-z][a-z0-9+.-]*:)/i.test(s) && !/^(?:https?|mailto):/i.test(s)) {
      return '#';
    }
    return w.esc(s);
  };

  w.isEditing = function isEditing() {
    return /[?&]edit=1/.test(location.search);
  };

  w.onReady = function onReady(fn) {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', fn);
    } else {
      fn();
    }
  };
})(window);
