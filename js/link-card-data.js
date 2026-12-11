/* The hover cards on GitHub and LinkedIn links (js/link-cards.js). A bare
   global, like the other data files.

   `github` is written by `node tools/fetch-github-card.js` (run by hand,
   output committed, never fetched live); do not edit between its markers.
   `levels` is one digit 0-4 per day, the last 182 days ending on `to`.

   `linkedin` is written by hand: LinkedIn has no public API. Its words come
   only from the site itself (the hero line and the About prose); no counts,
   no current role (the last listed role ended Sep 2026). The avatar is the
   GitHub one. */
var LINK_CARDS = {
  /* generated:github */
  github: {
    "user": "akshayaa-403",
    "avatar": "public/assets/avatar.png",
    "followers": 0,
    "total": 614,
    "from": "2026-06-13",
    "to": "2026-12-11",
    "levels": "11111121000311111111212110111111211100001000000000011120101231112010021011001000100000111111111111111112141111114111111111111211112111111111111114111211121111141141111221411121111111",
    "asOf": "2026-12-11"
  },
  /* /generated:github */
  linkedin: {
    handle: 'in/akshayaa-kashyap',
    name: 'Akshayaa Kashyap',
    headline: 'AI engineer',
    bio: 'I build LLM agents and the data pipelines that feed them.'
  }
};
