'use strict';

const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const PAGES = ['index.html', 'project.html', 'hobby.html', 'projects.html', '404.html', 'resume.html', 'writing.html'];
const PLAIN = 'resume.html';

let failures = 0;
let checked = 0;

function fail(page, msg) {
  console.log('  FAIL  [' + page + '] ' + msg);
  failures++;
}

function read(p) {
  return fs.readFileSync(path.join(ROOT, p), 'utf8');
}

function readLive(p) {
  return read(p).replace(/<!--[\s\S]*?-->/g, '');
}

const idsByPage = {};
for (const page of PAGES) {
  const html = readLive(page);
  idsByPage[page] = new Set(
    Array.from(html.matchAll(/\sid="([^"]+)"/g), (m) => m[1])
  );
}

console.log('\n1. internal anchors');
for (const page of PAGES) {
  const html = readLive(page);
  for (const m of html.matchAll(/href="([^"]*#[^"]+)"/g)) {
    const href = m[1];
    if (href.startsWith('http')) continue;
    const [file, hash] = href.split('#');
    const target = file === '' ? page : file;
    checked++;
    if (!PAGES.includes(target)) {
      fail(page, 'link to unknown page: ' + href);
    } else if (!idsByPage[target].has(hash)) {
      fail(page, 'anchor does not exist: ' + href +
                 '  (no id="' + hash + '" in ' + target + ')');
    }
  }
}

console.log('2. asset references');
for (const page of PAGES) {
  const html = readLive(page);
  const re = /(?:src|href)="((?!https?:|mailto:|#|data:)[^"]+)"/g;
  for (const m of html.matchAll(re)) {
    const ref = m[1].split('?')[0].split('#')[0];
    if (!ref) continue;
    checked++;
    if (!fs.existsSync(path.join(ROOT, ref))) {
      fail(page, 'missing file: ' + ref);
    }
  }
}

console.log('3. target=_blank safety');
for (const page of PAGES) {
  const html = readLive(page);
  for (const m of html.matchAll(/<a\s[^>]*target="_blank"[^>]*>/g)) {
    const tag = m[0];
    checked++;
    const rel = (tag.match(/rel="([^"]*)"/) || [, ''])[1];
    if (!rel.includes('noopener') || !rel.includes('noreferrer')) {
      fail(page, 'target=_blank without rel="noopener noreferrer": ' +
                 tag.slice(0, 90));
    }
  }
}

console.log('4. per-page requirements');
for (const page of PAGES) {
  const html = read(page);
  const need = [
    ['skip link', /class="skip-link"/],
    ['focusable main', /<main id="main" tabindex="-1">/],
    ['viewport meta', /name="viewport"/],
    ['CSP meta', /Content-Security-Policy/],
    ['referrer meta', /name="referrer"/],
    ['dark theme-color', /theme-color[^>]*prefers-color-scheme: dark/],
    ['util.js first', /js\/util\.js/],
    ['boot.js in head', /<script src="js\/boot\.js"><\/script>/],
    ['nav toggle', /data-nav-toggle/]
  ];
  for (const [label, re] of need) {
    if (page === PLAIN && label === 'nav toggle') continue;
    checked++;
    if (!re.test(html)) fail(page, 'missing ' + label);
  }

  checked++;
  if (/script-src[^;"]*'unsafe-inline'/.test(html)) fail(page, "CSP script-src allows 'unsafe-inline'");
  const inline = html.replace(/<!--[\s\S]*?-->/g, '')
    .match(/<script(?![^>]*\ssrc=)(?![^>]*application\/ld\+json)[^>]*>/g);
  if (inline) fail(page, 'inline <script> (move it to a js/ file): ' + inline[0]);
  if (/<[a-z][^>]*\son[a-z]+=/i.test(html)) fail(page, 'inline event handler attribute');

  const body = html.slice(html.indexOf('<body'));
  const firstFocusable = body.search(/<(?:a|button)\s/);
  const skip = body.indexOf('class="skip-link"');
  checked++;
  if (skip === -1 || firstFocusable < skip - 20) {
    fail(page, 'skip link is not the first focusable element');
  }
}

console.log('5. nav consistency');
function navLinks(html) {
  const m = html.match(/<nav class="nav"[^>]*>([\s\S]*?)<\/nav>/);
  if (!m) return null;
  return Array.from(m[1].matchAll(/>([^<>]+)<\/a>/g), (x) => x[1].trim())
    .join(' | ');
}
const navs = PAGES.filter((p) => p !== PLAIN).map((p) => [p, navLinks(readLive(p))]);
const reference = navs[0][1];
for (const [page, nav] of navs) {
  checked++;
  if (nav === null) fail(page, 'no primary nav found');
  else if (nav !== reference) {
    fail(page, 'nav differs from index.html\n          ' + page +
               ': ' + nav + '\n          index.html: ' + reference);
  }
}

{
  const flat = (s) => s.replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
  const cv = flat(readLive(PLAIN));
  const lines = Array.from(readLive('index.html').matchAll(/<ul class="xp__lines">([\s\S]*?)<\/ul>/g), (m) => m[1])
    .join('').match(/<li>[\s\S]*?<\/li>/g) || [];
  const src = read('js/info.js');
  const skills = Array.from(src.slice(src.indexOf('var SKILLS'), src.indexOf('\n  ];', src.indexOf('var SKILLS'))).matchAll(/\['([^']+)', '/g), (m) => m[1]);
  for (const x of lines.map(flat).concat(skills)) {
    checked++;
    if (!cv.includes(x)) fail(PLAIN, 'does not say: ' + x.slice(0, 80));
  }
}

console.log('6. project data');
const PROJECTS = require('./data').loadProjects();

for (const p of PROJECTS) {
  for (const field of ['id', 'title', 'tagline', 'year', 'role', 'summary', 'repo']) {
    checked++;
    if (!p[field]) fail('project-data', p.id + ' missing ' + field);
    else if (/^TODO/i.test(String(p[field]))) {
      fail('project-data', p.id + '.' + field + ' is a placeholder: ' + p[field]);
    }
  }
  checked++;
  if (!Array.isArray(p.tech) || !p.tech.length) fail('project-data', p.id + '.tech is empty');
  checked++;
  if (!['research', 'products', 'experiments', 'industry'].includes(p.group)) {
    fail('project-data', p.id + ' has no valid group');
  }
  checked++;
  if (p.screen && ![].concat(p.screen).every((s) => fs.existsSync(path.join(ROOT, s)))) {
    fail('project-data', p.id + '.screen points at a missing file');
  }
  checked++;
  if (!Array.isArray(p.nest) || p.nest.length < 3) fail('project-data', p.id + ' has no matryoshka (nest)');
  checked++;
  if (!p.glance || !p.glance.problem || !p.glance.built || !p.glance.result) {
    fail('project-data', p.id + '.glance needs problem, built and result');
  }
}

console.log('7. generated pages');
for (const p of PROJECTS) {
  checked++;
  const f = path.join(ROOT, 'work', p.id + '.html');
  if (!fs.existsSync(f)) {
    fail('generated', 'work/' + p.id + '.html missing — run node tools/build-share-pages.js');
  } else if (!fs.readFileSync(f, 'utf8').includes('<title>' + p.title + ' —')) {
    fail('generated', 'work/' + p.id + '.html is stale — re-run tools/build-share-pages.js');
  }
}

console.log('8. header facts');
const ISO = /^\d{4}-\d{2}-\d{2}$/;
for (const p of PROJECTS) {
  checked++;
  if ((p.created && !p.updated) || (p.updated && !p.created)) {
    fail('facts', p.id + ' has one of created/updated but not the other');
  }
  for (const key of ['created', 'updated']) {
    if (!p[key]) continue;
    checked++;
    if (!ISO.test(p[key])) fail('facts', p.id + '.' + key + ' is not YYYY-MM-DD: ' + p[key]);
  }
  if (p.created && p.updated && ISO.test(p.created) && ISO.test(p.updated)) {
    checked++;
    if (p.created > p.updated) {
      fail('facts', p.id + ' was created after it was last updated');
    }
  }
  for (const t of p.tags || []) {
    checked++;
    if (!Array.isArray(t) || t.length !== 2 || !t[0] || !t[1]) {
      fail('facts', p.id + ' has a malformed tag: ' + JSON.stringify(t));
    } else if (!/^https:\/\//.test(t[1])) {
      fail('facts', p.id + ' tag "' + t[0] + '" must point somewhere over https: ' + t[1]);
    }
  }
}

console.log('9. articles');
const vm = require('vm');
const KINDS = ['p', 'h', 'quote', 'callout', 'list', 'figure', 'code', 'tex',
               'table', 'widget', 'scrolly', 'flows', 'more'];
KINDS.push('diagram');

function checkDiagram(where, d) {
  checked += 2;
  if (!fs.existsSync(path.join(ROOT, d.diagram))) fail(where, 'diagram file missing: ' + d.diagram);
  if (!d.alt) fail(where, 'diagram without alt text: ' + d.diagram);
}

function loadArticle(id) {
  const file = path.join(ROOT, 'js', 'articles', id + '.js');
  if (!fs.existsSync(file)) return null;
  const reg = {};
  const sandbox = { Article: { register: (k, spec) => { reg[k] = spec; } } };
  sandbox.window = sandbox;
  vm.createContext(sandbox);
  new vm.Script(fs.readFileSync(file, 'utf8'), { filename: file }).runInContext(sandbox);
  return reg[id] || null;
}

for (const p of PROJECTS) {
  if (p.article === false) continue;
  const where = 'articles/' + p.id;
  checked += 2;
  if (!fs.existsSync(path.join(ROOT, 'css', 'articles', p.id + '.css'))) {
    fail(where, 'css/articles/' + p.id + '.css is missing');
  }
  let spec;
  try { spec = loadArticle(p.id); } catch (e) { fail(where, 'does not evaluate: ' + e.message); continue; }
  if (!spec) { fail(where, 'js/articles/' + p.id + '.js is missing or never registers "' + p.id + '"'); continue; }

  const widgets = spec.widgets || {};
  const chapters = (spec.chapters || []).slice();
  checked += 3;
  if (!chapters.length) fail(where, 'has no chapters');
  if (!spec.closing || !(spec.closing.blocks || []).length) fail(where, 'has no closing ("What I would do differently")');
  if (!(spec.sources || []).length) fail(where, 'lists no sources for its numbers');
  if (spec.rail) {
    checked++;
    if (typeof widgets[spec.rail] !== 'function') fail(where, 'rail "' + spec.rail + '" has no widget');
  }
  if (spec.demo) {
    for (const k of ['src', 'poster']) {
      checked++;
      if (!spec.demo[k] || !fs.existsSync(path.join(ROOT, spec.demo[k].split('?')[0]))) fail(where, 'demo.' + k + ' missing: ' + spec.demo[k]);
    }
    checked++;
    if (!spec.demo.alt) fail(where, 'demo without alt text');
  }
  if (spec.hero) checkDiagram(where, spec.hero);
  if (spec.closing) chapters.push(spec.closing);

  const ids = new Set();
  for (const c of chapters) {
    if (c !== spec.closing) {
      checked++;
      if (!/^[a-z0-9_-]+$/.test(c.id || '')) fail(where, 'chapter id must be [a-z0-9_-]: ' + c.id);
      else if (ids.has(c.id)) fail(where, 'duplicate chapter id ' + c.id);
      ids.add(c.id);
    }
    const flatten = (bs, inFold) => (bs || []).flatMap((b) => {
      if (inFold && b.scrolly) fail(where, 'scrolly inside a fold: ' + b.scrolly);
      return b.more ? [b].concat(flatten(b.blocks, true)) : [b];
    });
    for (const b of flatten(c.blocks)) {
      checked++;
      const kinds = KINDS.filter((k) => b[k] != null);
      if (kinds.length !== 1) {
        fail(where, (c.id || 'closing') + ' has a block of ' +
          (kinds.length ? 'several kinds (' + kinds + ')' : 'no known kind') +
          ': ' + JSON.stringify(b).slice(0, 80));
        continue;
      }
      const k = kinds[0];
      if ((k === 'widget' || k === 'scrolly') && typeof widgets[b[k]] !== 'function') {
        fail(where, k + ' "' + b[k] + '" has no widget function');
      }
      if (k === 'scrolly' && !((b.steps || []).length >= 2)) {
        fail(where, 'scrolly "' + b.scrolly + '" needs at least two steps');
      }
      if (k === 'figure') {
        if (!fs.existsSync(path.join(ROOT, b.figure.split('?')[0]))) fail(where, 'figure file missing: ' + b.figure);
        if (!b.alt) fail(where, 'figure without alt text: ' + b.figure);
      }
      if (k === 'diagram') checkDiagram(where, b);
      if (k === 'flows') {
        for (const f of b.flows) {
          for (const x of ['src', 'poster']) {
            if (!f[x] || !fs.existsSync(path.join(ROOT, f[x]))) fail(where, 'flow ' + x + ' missing: ' + f[x]);
          }
          if (!f.alt) fail(where, 'flow without alt text: ' + f.src);
        }
      }
    }
  }
}

console.log('\n' + (failures
  ? failures + ' problem(s) across ' + checked + ' checks'
  : 'all ' + checked + ' checks passed'));
process.exit(failures ? 1 : 0);
