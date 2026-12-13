#!/usr/bin/env node
/* Generate static share pages so link previews work.
 *
 * Twitter, LinkedIn, Slack and Discord do not run JavaScript, so
 * project.html?id=x — which writes its <title>/description client-side —
 * previews as the generic "Project — Akshayaa Kashyap" everywhere it is
 * shared. One document cannot carry seven different previews.
 *
 * This writes one real HTML file per project and per hobby, each carrying its
 * own title, description and OG tags, and each redirecting a JS-capable
 * visitor straight to the existing renderer. Crawlers read the meta; people
 * land on the real page.
 *
 * The site itself stays buildless — nothing here runs at serve time. Re-run
 * this whenever js/project-data.js or the hobby groups change:
 *
 *     node tools/build-share-pages.js
 */
'use strict';

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const { ROOT, esc, loadProjects, loadHobbies, loadDesk } = require('./data');

const BASE = 'https://akshayaa-403.github.io/portfolio/';
const OG_FALLBACK = BASE + 'public/assets/og-card.png';

/* Assets are referenced one level up, since these live in work/ and hobbies/. */
function page(o) {
  // A project with no case study (article: false) sends readers to its repo.
  const href = /^https?:/.test(o.target) ? o.target : '../' + o.target;
  const target = esc(href);
  // JSON.stringify leaves "</script>" intact; \u003c keeps the string inside its tag.
  const js = 'location.replace(' + JSON.stringify(href).replace(/</g, '\\u003c') + ');';
  // The page's only script, allowed by hash: no 'unsafe-inline', nothing else runs.
  const csp = "default-src 'none'; script-src 'sha256-" +
    crypto.createHash('sha256').update(js).digest('base64') +
    "'; style-src 'unsafe-inline'; img-src 'self'; base-uri 'none'; form-action 'none'";
  return [
    '<!DOCTYPE html>',
    '<html lang="en">',
    '<head>',
    '<meta charset="utf-8">',
    '<meta name="viewport" content="width=device-width, initial-scale=1">',
    '<title>' + esc(o.title) + '</title>',
    '<meta name="description" content="' + esc(o.description) + '">',
    '<meta name="author" content="Akshayaa Kashyap">',
    '<meta http-equiv="Content-Security-Policy" content="' + csp + '">',
    '<meta name="referrer" content="strict-origin-when-cross-origin">',
    '<meta name="theme-color" content="#f4f7fa" media="(prefers-color-scheme: light)">',
    '<meta name="theme-color" content="#0c1620" media="(prefers-color-scheme: dark)">',
    '<link rel="canonical" href="' + esc(o.canonical) + '">',
    '',
    '<meta property="og:type" content="article">',
    '<meta property="og:site_name" content="Akshayaa Kashyap">',
    '<meta property="og:locale" content="en_US">',
    '<meta property="og:title" content="' + esc(o.title) + '">',
    '<meta property="og:description" content="' + esc(o.description) + '">',
    '<meta property="og:url" content="' + esc(o.canonical) + '">',
    '<meta property="og:image" content="' + esc(o.image) + '">',
    '<meta name="twitter:card" content="summary_large_image">',
    '<meta name="twitter:title" content="' + esc(o.title) + '">',
    '<meta name="twitter:description" content="' + esc(o.description) + '">',
    '<meta name="twitter:image" content="' + esc(o.image) + '">',
    '',
    '<link rel="icon" href="../public/assets/favicon.webp" type="image/webp">',
    '<link rel="icon" href="../public/assets/favicon.png" type="image/png">',
    '<link rel="apple-touch-icon" href="../public/assets/favicon.png">',
    '',
    '<!-- A visitor with JS goes straight to the real renderer; a crawler stays',
    '     here and reads the metadata above. replace() keeps this page out of',
    '     the back-button history, so Back returns where they came from. -->',
    '<script>' + js + '</script>',
    '<meta http-equiv="refresh" content="0; url=' + target + '">',
    '<style>',
    '  body { margin:0; padding:48px 24px; background:#f4f7fa; color:#00317a;',
    '         font:16px/1.6 ui-monospace, "IBM Plex Mono", Menlo, monospace; }',
    '  main { max-width:640px; margin:0 auto; }',
    '  a { color:#094e94; }',
    '  @media (prefers-color-scheme: dark) {',
    '    body { background:#0c1620; color:#cfe0f5; } a { color:#8fb8e8; }',
    '  }',
    '</style>',
    '</head>',
    '<body>',
    '<main>',
    '  <h1>' + esc(o.heading) + '</h1>',
    '  <p>' + esc(o.body) + '</p>',
    '  <p><a href="' + target + '">' + (o.linkText || 'Continue to the full page') + '</a> &middot;',
    '     <a href="../index.html">Home</a></p>',
    '</main>',
    '</body>',
    '</html>',
    ''
  ].join('\n');
}

/* ---------- write ---------- */

function writeAll() {
  const written = [];

  const outWork = path.join(ROOT, 'work');
  const outHob = path.join(ROOT, 'hobbies');
  fs.mkdirSync(outWork, { recursive: true });
  fs.mkdirSync(outHob, { recursive: true });

  // The preview cards are JPEG (tools/build-og-images.py): LinkedIn has been
  // unreliable with WebP. A page without one gets the site card.
  const og = (name) => {
    const f = 'public/assets/og/' + name + '.jpg';
    return fs.existsSync(path.join(ROOT, f)) ? BASE + f : OG_FALLBACK;
  };

  for (const p of loadProjects()) {
    const image = og(p.id);
    const file = path.join(outWork, p.id + '.html');
    fs.writeFileSync(file, page({
      title: p.title + ' — Akshayaa Kashyap',
      description: p.summary || p.tagline,
      canonical: BASE + 'work/' + p.id + '.html',
      target: p.article === false ? p.repo : 'project.html?id=' + encodeURIComponent(p.id),
      linkText: p.article === false ? 'Continue to the code on GitHub' : null,
      image: image,
      heading: p.title,
      body: p.tagline || ''
    }));
    // No case study, so no page of its own worth indexing: kept for old links, left out of the sitemap.
    if (p.article !== false) written.push(path.relative(ROOT, file));
  }

  const groups = loadHobbies();
  for (const id of Object.keys(groups)) {
    const g = groups[id];
    const image = og('hobby-' + id);
    const file = path.join(outHob, id + '.html');
    fs.writeFileSync(file, page({
      title: g.label + ' — Akshayaa Kashyap',
      description: g.blurb || g.note,
      canonical: BASE + 'hobbies/' + id + '.html',
      target: 'hobby.html?id=' + encodeURIComponent(id),
      image: image,
      heading: g.label,
      body: g.note || ''
    }));
    written.push(path.relative(ROOT, file));
  }

  return written;
}

/* ---------- static project list ----------
   The project tiles are real markup, written here between two markers, so
   a crawler, a proxy that strips scripts or a reader with JS off sees the
   work. Nothing re-renders them at run time; on the home page they carry
   `reveal`, which js/script.js animates (and only when JS runs).

   Re-run this tool after editing js/project-data.js and the block updates. */
const LIST_BEGIN = '<!-- BEGIN generated:project-list — written by tools/build-share-pages.js, do not hand-edit -->';
const LIST_END = '<!-- END generated:project-list -->';

/* The groups, in render order. A project's `group` picks one. */
const GROUPS = [
  { key: 'research', title: 'Research' },
  { key: 'products', title: 'Products' },
  { key: 'experiments', title: 'Experiments' },
  { key: 'industry', title: 'Industry' }
];

// The first item of `screen` only: one picture per tile.
const media = (src) => {
  const one = [].concat(src || [])[0];
  if (!one) return '';
  return /\.(mp4|webm|ogv)$/i.test(one)
    ? '<video src="' + esc(one) + '" autoplay muted loop playsinline></video>'
    : '<img src="' + esc(one) + '" alt="" loading="lazy" decoding="async">';
};

// Context · years. The real years, not p.year; Arteza has no repo dates.
function metaOf(p) {
  const a = (p.created || '').slice(0, 4);
  const b = (p.updated || '').slice(0, 4);
  const years = a ? (a === b ? a : a + '–' + b) : (p.year || '');
  return [p.context || p.role, years].filter(Boolean).map(esc).join(' · ');
}

function tileHtml(p, g, reveal) {
  const meta = metaOf(p);

  return '            <a class="tile' + (reveal ? ' reveal' : '') + '" data-group="' + esc(g.key) + '" href="work/' + encodeURIComponent(p.id) + '.html">' +
      '<span class="tile__img" aria-hidden="true">' + media(p.screen) + '</span>' +
      '<span class="tile__kicker">' + esc(g.title) + '</span>' +
      '<span class="tile__title">' + esc(p.title) + '</span>' +
      '<span class="tile__desc">' + esc(p.tagline) + '</span>' +
      (meta ? '<span class="tile__meta">' + meta + '</span>' : '') +
    '</a>';
}

/* projects.html: one card in two halves, the picture | group, title (the
   link to the case study) and description, with the live build
   linked when there is one. A whole-card link can't hold a second link, hence
   not a .tile. The live build is `demo`, or `repo` when that is the site
   itself (Arteza has no public repo). */
function cardHtml(p, g) {
  const href = 'work/' + encodeURIComponent(p.id) + '.html';
  const live = p.demo || (/github\.com/.test(p.repo) ? '' : p.repo);
  const meta = metaOf(p);
  return '            <article class="pcard" data-group="' + esc(g.key) + '">' +
      '<a class="pcard__img" href="' + href + '" tabindex="-1" aria-hidden="true">' + media(p.screen) + '</a>' +
      '<div class="pcard__desc">' +
        '<span class="tile__kicker">' + esc(g.title) + '</span>' +
        '<h2 class="pcard__title"><a href="' + href + '">' + esc(p.title) + '</a></h2>' +
        '<p class="tile__desc">' + esc(p.tagline) + '</p>' +
        (meta ? '<p class="tile__meta">' + meta + '</p>' : '') +
        (live ? '<p class="pcard__live"><a href="' + esc(live) + '" target="_blank" rel="noopener noreferrer">Live demo ↗</a></p>' : '') +
      '</div>' +
    '</article>';
}

/* The home row is the shown projects; projects.html is every project, the
   shown ones first, each set in GROUPS order. */
function projectListHtml(projects, all) {
  const out = ['          <div class="tiles' + (all ? ' tiles--all' : '') + '">'];
  for (const archived of all ? [false, true] : [false]) {
    for (const g of GROUPS) {
      for (const p of projects.filter((q) => !!q.archived === archived && q.group === g.key)) out.push(all ? cardHtml(p, g) : tileHtml(p, g, true));
    }
  }
  out.push('          </div>');
  return out.join('\n');
}

function writeProjectList(name, projects, all) {
  const file = path.join(ROOT, name);
  const html = fs.readFileSync(file, 'utf8');
  const i = html.indexOf(LIST_BEGIN);
  const j = html.indexOf(LIST_END);
  if (i === -1 || j === -1) {
    console.warn('  ! ' + name + ' has no generated:project-list markers — skipped');
    return false;
  }
  const block = LIST_BEGIN + '\n' + projectListHtml(projects, all) + '\n        ' + LIST_END;
  fs.writeFileSync(file, html.slice(0, i) + block + html.slice(j + LIST_END.length));
  return true;
}

/* ---------- sitemap ----------
   Points at the static pages rather than ten query-string variants of two
   documents, which is what search engines were previously asked to
   reconcile. */
function writeSitemap(pages) {
  const today = new Date().toISOString().slice(0, 10);
  const urls = [{ loc: BASE, pri: '1.0' }, { loc: BASE + 'projects.html', pri: '0.9' }].concat(
    pages.map(function (f) {
      return {
        loc: BASE + f.split(path.sep).join('/'),
        pri: f.indexOf('work') === 0 ? '0.8' : '0.6'
      };
    })
  );
  const xml = '<?xml version="1.0" encoding="UTF-8"?>\n' +
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    urls.map(function (u) {
      return '  <url>\n' +
        '    <loc>' + u.loc + '</loc>\n' +
        '    <lastmod>' + today + '</lastmod>\n' +
        '    <changefreq>monthly</changefreq>\n' +
        '    <priority>' + u.pri + '</priority>\n' +
        '  </url>\n';
    }).join('') +
    '</urlset>\n';
  fs.writeFileSync(path.join(ROOT, 'sitemap.xml'), xml);
}

/* ---------- gallery image dimensions ----------
   js/hobby-page.js needs each photo's intrinsic ratio before the file has
   decoded, or every tile resizes on arrival and the gallery shifts under the
   reader. Read the WebP headers here and emit them as a small map. */
function webpSize(buf) {
  // RIFF....WEBP then a chunk: VP8 (lossy), VP8L (lossless) or VP8X (extended).
  if (buf.length < 30 || buf.toString('ascii', 0, 4) !== 'RIFF' ||
      buf.toString('ascii', 8, 12) !== 'WEBP') return null;
  const chunk = buf.toString('ascii', 12, 16);

  if (chunk === 'VP8X') {
    return { w: (buf.readUIntLE(24, 3) & 0xffffff) + 1,
             h: (buf.readUIntLE(27, 3) & 0xffffff) + 1 };
  }
  if (chunk === 'VP8 ') {
    // Frame header: 3-byte tag, 3-byte start code, then 16-bit w/h (14 bits).
    const i = 23;
    if (buf[i] !== 0x9d || buf[i + 1] !== 0x01 || buf[i + 2] !== 0x2a) return null;
    return { w: buf.readUInt16LE(i + 3) & 0x3fff,
             h: buf.readUInt16LE(i + 5) & 0x3fff };
  }
  if (chunk === 'VP8L') {
    if (buf[20] !== 0x2f) return null;
    const b = buf.readUInt32LE(21);
    return { w: (b & 0x3fff) + 1, h: ((b >> 14) & 0x3fff) + 1 };
  }
  return null;
}

function writeHobbyDims() {
  const dir = path.join(ROOT, 'public/assets/hobbies');
  if (!fs.existsSync(dir)) return 0;

  const rows = fs.readdirSync(dir)
    // Skip the -600 responsive variants: the map describes source images.
    .filter(function (f) { return /\.webp$/i.test(f) && !/-600\.webp$/i.test(f); })
    .sort()
    .map(function (f) {
      const size = webpSize(fs.readFileSync(path.join(dir, f)));
      if (!size) { console.warn('  ! could not read size: ' + f); return null; }
      return "  '" + f + "': [" + size.w + ', ' + size.h + ']';
    })
    .filter(Boolean);

  const out = [
    '/* Intrinsic pixel dimensions of every gallery image.',
    '   Generated by tools/build-share-pages.js — do not hand-edit.',
    '',
    "   js/hobby-page.js used to compute each tile's row span only after the",
    '   image had decoded, so a 27-photo gallery reflowed 27 times and',
    '   guaranteed layout shift. With the ratio known up front the mosaic is',
    '   laid out correctly on first paint. */',
    'var HOBBY_DIMS = {',
    rows.join(',\n'),
    '};',
    ''
  ].join('\n');

  fs.writeFileSync(path.join(ROOT, 'js/hobby-dims.js'), out);
  return rows.length;
}

const pages = writeAll();
writeSitemap(pages);
const dims = writeHobbyDims();
/* The laptop's icons, for a reader with JS off. Same markup, order and
   colours as initScreen() in js/desk-objects.js, which rebuilds it at run
   time; written here so the two cannot drift. */
function writeScreenList(projects) {
  const D = loadDesk();
  const T = ['var(--graph-projects)', 'var(--graph-hobbies)', 'var(--graph-name)'];
  const lis = projects.filter((p) => !p.archived).map((p, i) =>
    '            <li><a class="shortcut" href="work/' + encodeURIComponent(p.id) + '.html">' +
      '<span class="shortcut__icon" style="--c: ' + T[i % T.length] + '" aria-hidden="true">' +
        '<svg viewBox="0 0 48 48" focusable="false">' + (D.icons[p.id] || D.icons.fallback) + '</svg></span>' +
      '<span class="shortcut__name">' + esc(p.title) + '</span>' +
      '<span class="shortcut__desc">' + esc(p.tagline || p.context || '') + '</span></a></li>').join('\n');
  const file = path.join(ROOT, 'index.html');
  const html = fs.readFileSync(file, 'utf8');
  const re = /(<ul class="screen__list" data-screen-list>\n)[\s\S]*?(\n\s*<\/ul>)/;
  if (!re.test(html)) { console.warn('  ! index.html has no data-screen-list — skipped'); return; }
  fs.writeFileSync(file, html.replace(re, (m, a, b) => a + lis + b));
}

const listed = writeProjectList('index.html', loadProjects(), false) &&
               writeProjectList('projects.html', loadProjects(), true);
writeScreenList(loadProjects());
console.log('Wrote ' + pages.length + ' share pages + sitemap.xml + '
            + dims + ' gallery dimensions'
            + (listed ? ' + the project tiles in index.html and projects.html' : ''));
pages.forEach(function (p) { console.log('  ' + p); });
