(function () {
  'use strict';

  function setMeta(selector, attr, value) {
    var el = document.querySelector(selector);
    if (el) el.setAttribute(attr, value);
  }

  function currentId() {
    try {
      return new URLSearchParams(window.location.search).get('id');
    } catch (err) {
      var m = window.location.search.match(/[?&]id=([^&]*)/);
      return m ? decodeURIComponent(m[1].replace(/\+/g, ' ')) : null;
    }
  }

  function notFound(root) {
    root.innerHTML =
      '<div class="detail__missing">' +
        '<h1>That project isn&rsquo;t here</h1>' +
        '<p>The link may be out of date. Every case study is listed on the home page.</p>' +
        '<a class="btn btn--primary" href="index.html#work">Back to work</a>' +
      '</div>';
    document.title = 'Project not found — Akshayaa Kashyap';
  }

  function initCopy(root) {
    root.addEventListener('click', function (e) {
      var btn = e.target.closest && e.target.closest('.code-copy');
      if (!btn) return;
      var fig = btn.closest('.a-code');
      var code = fig && fig.querySelector('code');
      if (!code) return;
      var text = code.textContent;

      function done(ok) {
        var label = ok ? 'Copied' : 'Press Ctrl+C';
        btn.textContent = label;
        btn.setAttribute('aria-label', label);
        btn.classList.add('is-done');
        setTimeout(function () {
          btn.textContent = 'Copy';
          btn.setAttribute('aria-label', 'Copy code');
          btn.classList.remove('is-done');
        }, 1600);
      }

      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(function () { done(true); },
                                                 function () { done(false); });
      } else {
        var ta = document.createElement('textarea');
        ta.value = text;
        ta.setAttribute('readonly', '');
        ta.style.cssText = 'position:absolute;left:-9999px';
        document.body.appendChild(ta);
        ta.select();
        var ok = false;
        try { ok = document.execCommand('copy'); } catch (err) {}
        document.body.removeChild(ta);
        done(ok);
      }
    });
  }

  function link(href, text) {
    return '<a href="' + safeUrl(href) + '" target="_blank" rel="noopener noreferrer">' + esc(text) + ' ↗</a>';
  }
  function facts(p) {
    var links = [];
    if (p.demo) links.push(link(p.demo, 'Live demo'));
    if (p.repo) links.push(link(p.repo, /^https:\/\/github\.com\//.test(String(p.repo)) ? 'Source' : 'Visit the site'));
    var when = p.created
      ? '<time datetime="' + esc(p.created) + '">' + longDate(p.created) + '</time> to <time datetime="' + esc(p.updated) + '">' + longDate(p.updated) + '</time>'
      : esc(p.year);
    var rows = [
      ['Role', esc(p.role)],
      [p.created ? 'First and latest commit' : 'Year', when],
      ['Links', links.join(' ')],
      ['Background', (p.tags || []).map(function (t) { return link(t[1], t[0]); }).join(' ')]
    ].filter(function (r) { return r[1]; }).map(function (r) {
      return '<div><dt>' + r[0] + '</dt><dd>' + r[1] + '</dd></div>';
    }).join('');
    var stack = (p.tech || []).map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('');
    return '<dl class="detail__facts">' + rows + '</dl>' +
      (stack ? '<p class="detail__k" id="stack-h">Stack</p><ul class="detail__stack" aria-labelledby="stack-h">' + stack + '</ul>' : '');
  }

  function glance(p) {
    if (!p.glance) return '';
    var rows = [
      ['Problem', p.glance.problem],
      ['What I built', p.glance.built],
      ['Result', p.glance.result]
    ].filter(function (r) { return r[1]; }).map(function (r) {
      return '<div><dt>' + esc(r[0]) + '</dt><dd>' + esc(r[1]) + '</dd></div>';
    }).join('');
    return rows ? '<h2 class="detail__k">At a glance</h2><dl class="detail__glance">' + rows + '</dl>' : '';
  }

  var DOLL_TOP = 'M50 4C30 4 22 20 24 36C26 46 20 52 17 64L16 72H84L83 64C80 52 74 46 76 36C78 20 70 4 50 4Z';
  var DOLL_BOT = 'M16 72C9 92 8 122 14 140C18 152 30 156 50 156C70 156 82 152 86 140C92 122 91 92 84 72Z';
  var TONES = ['var(--graph-projects)', 'var(--graph-hobbies)', 'var(--graph-name)'];
  function doll(i, solid) {
    var petals = '';
    for (var k = 0; k < 5; k++) {
      var a = k / 5 * 2 * Math.PI - Math.PI / 2;
      petals += '<circle cx="' + (50 + 7 * Math.cos(a)).toFixed(1) + '" cy="' + (108 + 7 * Math.sin(a)).toFixed(1) + '" r="5"/>';
    }
    return '<span class="nest__doll' + (solid ? ' is-solid' : '') + '" data-doll="' + i + '"' +
        ' style="--h:' + Math.round(150 * Math.pow(0.8, i)) + 'px; --doll-a:' + TONES[i % 3] + '; --doll-b:' + TONES[(i + 1) % 3] + '; --doll-c:' + TONES[(i + 2) % 3] + '">' +
      '<svg viewBox="0 -40 100 200" aria-hidden="true" focusable="false">' +
        '<g class="nest__bot"><path class="nest__shell" d="' + DOLL_BOT + '"/>' +
          '<ellipse class="nest__apron" cx="50" cy="110" rx="23" ry="32"/>' +
          '<g class="nest__flower">' + petals + '</g><circle class="nest__heart" cx="50" cy="108" r="3.4"/></g>' +
        '<g class="nest__top"><path class="nest__shell" d="' + DOLL_TOP + '"/>' +
          (solid ? '' : '<rect class="nest__band" x="16" y="68" width="68" height="5" rx="2"/>') +
          '<ellipse class="nest__face" cx="50" cy="37" rx="14" ry="15"/>' +
          '<path class="nest__hair" d="M36 33Q50 18 64 33"/>' +
          '<circle class="nest__eye" cx="45" cy="38" r="1.7"/><circle class="nest__eye" cx="55" cy="38" r="1.7"/>' +
          '<circle class="nest__cheek" cx="41" cy="44" r="3"/><circle class="nest__cheek" cx="59" cy="44" r="3"/>' +
          '<path class="nest__mouth" d="M47 47Q50 49.5 53 47"/></g>' +
      '</svg></span>';
  }
  function nest(p) {
    if (!p.nest || !p.nest.length) return '';
    var n = p.nest.length;
    var items = p.nest.map(function (l, i) {
      var last = i === n - 1;
      return '<li class="nest__item"' + (i ? ' hidden' : '') + '><b>' + esc(l[0]) + '</b> ' + esc(l[1]) +
        (last ? ' <em>This one doesn’t open.</em>' : '') + '</li>';
    }).join('');
    return '<section class="nest" aria-labelledby="nest-h" data-nest>' +
      '<h2 class="nest__h" id="nest-h">All the way down</h2>' +
      '<div class="nest__row" data-nest-row data-cue="Open it">' + doll(0, n === 1) + '</div>' +
      '<ol class="nest__list">' + items + '</ol>' +
      '<button type="button" class="nest__btn" data-nest-btn></button>' +
    '</section>';
  }
  function initNest(root, p) {
    var box = root.querySelector('[data-nest]');
    if (!box) return;
    var row = box.querySelector('[data-nest-row]'), btn = box.querySelector('[data-nest-btn]');
    var items = box.querySelectorAll('.nest__item');
    var n = p.nest.length, at = 0;
    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    function label() {
      btn.textContent = at < n - 1 ? 'Open ' + p.nest[at][0].replace(/^The /, 'the ') : 'Put them back';
    }
    function open() {
      if (at >= n - 1) {
        var last = row.lastElementChild;
        if (!reduce && !last.classList.contains('is-shaking')) {
          last.classList.add('is-shaking');
          setTimeout(function () { last.classList.remove('is-shaking'); }, 500);
        }
        return;
      }
      row.lastElementChild.classList.add('is-open');
      at++;
      row.insertAdjacentHTML('beforeend', doll(at, at === n - 1));
      if (!reduce) row.lastElementChild.classList.add('is-new');
      items[at].hidden = false;
      label();
    }
    function reset() {
      row.innerHTML = doll(0, n === 1);
      for (var i = 1; i < items.length; i++) items[i].hidden = true;
      at = 0;
      label();
    }
    btn.addEventListener('click', function () { if (at >= n - 1) reset(); else open(); });
    row.addEventListener('click', open);
    label();
  }

  var MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July',
                'August', 'September', 'October', 'November', 'December'];
  function longDate(iso) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || '');
    if (!m) return esc(iso || '');
    return Number(m[3]) + ' ' + MONTHS[Number(m[2]) - 1] + ' ' + m[1];
  }

  var ARTICLE_V = '13';

  function loadArticle(id, done) {
    var css = document.createElement('link');
    css.rel = 'stylesheet';
    css.href = 'css/articles/' + encodeURIComponent(id) + '.css?v=' + ARTICLE_V;
    document.head.appendChild(css);

    var js = document.createElement('script');
    js.src = 'js/articles/' + encodeURIComponent(id) + '.js?v=' + ARTICLE_V;
    js.onload = function () { done(window.Article && window.Article.get(id)); };
    js.onerror = function () { done(null); };
    document.body.appendChild(js);
  }

  function render() {
    var root = document.getElementById('detail-root');
    if (!root || typeof projects === 'undefined') return;

    var id = currentId();
    var index = -1;
    for (var i = 0; i < projects.length; i++) {
      if (projects[i].id === id) { index = i; break; }
    }
    if (index === -1) { notFound(root); return; }

    var p = projects[index];
    function workHref(q) { return q.article === false ? safeUrl(q.repo) : 'work/' + encodeURIComponent(q.id) + '.html'; }
    var prev = projects[index - 1];
    var next = projects[index + 1];

    var pageTitle = p.title + ' — Akshayaa Kashyap';
    document.title = pageTitle;
    setMeta('meta[name="description"]', 'content', p.summary);
    setMeta('meta[property="og:title"]', 'content', pageTitle);
    setMeta('meta[property="og:description"]', 'content', p.summary);
    setMeta('meta[name="twitter:title"]', 'content', pageTitle);
    setMeta('meta[name="twitter:description"]', 'content', p.summary);

    var navPrev = prev
      ? '<a href="' + workHref(prev) + '"><span>Previous</span>' + esc(prev.title) + '</a>'
      : '<span></span>';
    var navNext = next
      ? '<a href="' + workHref(next) + '"><span>Next</span>' + esc(next.title) + '</a>'
      : '<span></span>';

    root.innerHTML =
      '<nav class="detail__toc" aria-label="On this page" data-toc hidden></nav>' +
      '<p class="detail__crumb"><a href="projects.html">Projects</a> / <b>' + esc(p.title) + '</b></p>' +
      '<header class="detail__head">' +
        '<h1 class="detail__title">' + esc(p.title) + '</h1>' +
        (p.headline ? '<p class="detail__headline">' + esc(p.headline) + '</p>' : '') +
        '<p class="detail__dek" data-dek>' + esc(p.tagline) + '</p>' +
        facts(p) +
      '</header>' +
      '<div class="detail__body">' + glance(p) + '</div>' +
      '<div class="detail__demo" data-demo hidden></div>' +
      '<div class="detail__body">' + nest(p) + '</div>' +
      '<article class="a" id="article" aria-busy="true"></article>' +
      '<nav class="detail__nav" aria-label="Project navigation">' + navPrev + navNext + '</nav>';

    initCopy(root);
    initNest(root, p);

    loadArticle(p.id, function (spec) {
      var art = document.getElementById('article');
      art.removeAttribute('aria-busy');
      if (!spec) {
        art.innerHTML = '<p class="a-p">' + esc(p.summary) + '</p>';
        return;
      }
      if (spec.dek) root.querySelector('[data-dek]').innerHTML = window.Article.inline(spec.dek);
      var pic = [].concat(p.screen || [])[0], slot = root.querySelector('[data-demo]');
      if (spec.demo) window.Article.demo(slot, spec.demo);
      else if (!spec.hero && pic) {
        slot.innerHTML = '<img class="detail__pic" src="' + safeUrl(pic) + '" alt="' + esc('Screenshot of ' + p.title) + '" decoding="async">';
        slot.hidden = false;
      }
      window.Article.render(art, p, spec);
    });
  }

  window.onReady(render);
})();
