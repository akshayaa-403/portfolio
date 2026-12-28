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
    function set(open, keyboard) {
      shelf.classList.toggle('is-writing', open);
      pen.setAttribute('aria-expanded', String(open));
      tree.hidden = !open;
      book.hidden = !open;
      if (keyboard) (open ? tree.querySelector('a') : pen).focus({ preventScroll: true });
    }
    pen.addEventListener('click', function (e) { set(pen.getAttribute('aria-expanded') !== 'true', e.detail === 0); });
    book.addEventListener('click', function (e) { set(false, e.detail === 0); });
    shelf.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && shelf.classList.contains('is-writing')) set(false, true);
    });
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
