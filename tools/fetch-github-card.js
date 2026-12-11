#!/usr/bin/env node
/* Copy the GitHub hover card's numbers into js/link-card-data.js.

   Run by hand now and then; the output is committed and never fetched live:

       node tools/fetch-github-card.js

   Reads two public pages, no token:
     - https://api.github.com/users/<user>                 followers, avatar
     - https://github.com/users/<user>/contributions       the calendar
   The calendar's cells are written row by row (all Sundays, then all
   Mondays ...), so they are sorted by date before the last 182 days (26
   weeks, 7 consecutive days a column) are kept as a string of levels 0-4.
   `total` is the page's own "N contributions in the last year".

   Only the block between the generated:github markers is replaced; the
   hand-written LinkedIn card in the same file is left alone. The avatar is
   saved to public/assets/avatar.<ext> (never hot-linked). */
'use strict';
const fs = require('fs');
const path = require('path');

const USER = 'akshayaa-403';
const DAYS = 182;
const ROOT = path.join(__dirname, '..');
const DATA = path.join(ROOT, 'js', 'link-card-data.js');
const UA = { 'User-Agent': 'portfolio-build-tool' };

async function get(url, as) {
  const res = await fetch(url, { headers: UA });
  if (!res.ok) throw new Error(url + ' -> ' + res.status);
  return as === 'buf' ? Buffer.from(await res.arrayBuffer()) : as === 'json' ? res.json() : res.text();
}

(async () => {
  const user = await get('https://api.github.com/users/' + USER, 'json');
  const html = await get('https://github.com/users/' + USER + '/contributions');

  // Every day cell is a <td> with both data-date and data-level (the legend's
  // squares carry data-level but no date, so they never match).
  const days = [];
  for (const m of html.matchAll(/<td\b[^>]*>/g)) {
    const date = /data-date="(\d{4}-\d\d-\d\d)"/.exec(m[0]);
    const level = /data-level="([0-4])"/.exec(m[0]);
    if (date && level) days.push([date[1], level[1]]);
  }
  if (days.length < DAYS) throw new Error('only ' + days.length + ' days found; the page layout may have changed');
  days.sort((a, b) => (a[0] < b[0] ? -1 : 1));
  const last = days.slice(-DAYS);

  const t = /([\d,]+)\s+contributions?\s+in the last year/.exec(html);
  if (!t) throw new Error('contribution total not found');

  const avatar = await fetch(user.avatar_url + (user.avatar_url.includes('?') ? '&' : '?') + 's=96', { headers: UA });
  if (!avatar.ok) throw new Error('avatar -> ' + avatar.status);
  const ext = /png/.test(avatar.headers.get('content-type')) ? 'png' : 'jpg';
  const avatarPath = 'public/assets/avatar.' + ext;
  fs.writeFileSync(path.join(ROOT, avatarPath), Buffer.from(await avatar.arrayBuffer()));

  const github = {
    user: USER,
    avatar: avatarPath,
    followers: user.followers,
    total: Number(t[1].replace(/,/g, '')),
    from: last[0][0],
    to: last[last.length - 1][0],
    levels: last.map((d) => d[1]).join(''),
    asOf: new Date().toISOString().slice(0, 10)
  };

  const src = fs.readFileSync(DATA, 'utf8');
  const re = /(\/\* generated:github \*\/)[\s\S]*?(\/\* \/generated:github \*\/)/;
  if (!re.test(src)) throw new Error('generated:github markers missing in ' + DATA);
  fs.writeFileSync(DATA, src.replace(re, (_, a, b) => a + '\n  github: ' + JSON.stringify(github, null, 2).replace(/\n/g, '\n  ') + ',\n  ' + b));
  console.log('github: ' + github.total + ' contributions, ' + github.followers + ' followers, ' + github.from + ' to ' + github.to);
})().catch((e) => { console.error(e.message); process.exit(1); });
