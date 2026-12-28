(function () {
  'use strict';

  function initShelf() {
    var shelf = document.querySelector('[data-oshelf]');
    var list = document.getElementById('writing-list');
    if (!shelf || !list || typeof writing === 'undefined') return;
    list.innerHTML = writing.map(function (w) {
      return '<li><a href="writing.html?id=' + encodeURIComponent(w[0]) + '">' + esc(w[1]) + '</a></li>';
    }).join('');
    var pen = shelf.querySelector('.oshelf__pen');
    var book = shelf.querySelector('.oshelf__book');
    var tree = document.getElementById('writing-tree');
    var books = document.getElementById('readings-list');
    var state = '';
    function set(next, keyboard) {
      var from = state;
      state = next;
      shelf.classList.toggle('is-writing', state === 'writing');
      shelf.classList.toggle('is-reading', state === 'reading');
      pen.setAttribute('aria-expanded', String(state === 'writing'));
      book.setAttribute('aria-expanded', String(state === 'reading'));
      tree.hidden = state !== 'writing';
      books.hidden = state !== 'reading';
      if (!keyboard) return;
      if (state === 'writing') tree.querySelector('a').focus({ preventScroll: true });
      else if (state === 'reading') { var b = books.querySelector('.book[tabindex="0"]'); if (b) b.focus({ preventScroll: true }); }
      else (from === 'reading' ? book : pen).focus({ preventScroll: true });
    }
    pen.addEventListener('click', function (e) { set(state === 'writing' ? '' : 'writing', e.detail === 0); });
    book.addEventListener('click', function (e) { set(state === 'reading' ? '' : 'reading', e.detail === 0); });
    shelf.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && state && !document.querySelector('dialog[open]')) set('', true);
    });
    set('');
  }

  function initPage() {
    var host = document.querySelector('[data-writing-page]');
    if (!host || typeof writing === 'undefined') return;
    var id = new URLSearchParams(location.search).get('id') || '';
    var map = {};
    writing.forEach(function (w) { map[w[0]] = w[1]; });
    var title = Object.prototype.hasOwnProperty.call(map, id) ? map[id] : null;
    if (!title) return;
    var cut = title.indexOf(':');
    var head = cut < 0 ? title : title.slice(0, cut).trim();
    var sub = cut < 0 ? '' : title.slice(cut + 1).trim();
    host.querySelector('h1').textContent = head;
    var p = host.querySelector('.draft__sub');
    p.textContent = sub;
    p.hidden = !sub;
    document.title = title + ' — Akshayaa Kashyap';
  }

  window.onReady(function () { initShelf(); initPage(); });
})();
