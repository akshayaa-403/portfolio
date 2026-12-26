(function () {
  'use strict';

  Article.register('notes', {
    form: 'pipeline',
    dek: 'Boards of cards, a picture calendar, a pomodoro timer and a PDF reader in one page of **plain HTML, CSS and JavaScript**. It **works offline** and keeps its data in the browser, with an optional encrypted sync.',

    chapters: [
      {
        id: 'problem', title: 'The problem',
        line: 'Four apps, and each one kept my data on its own server.',
        blocks: [
          { p: 'I kept notes on boards, a month of pictures on a calendar, a timer for focused work and a few PDFs I was reading. Did that really need four apps?' },
          { diagram: 'public/assets/diagrams/sketches/notes.svg', sketch: true,
            alt: 'A table holds a note card on a stand, a tear-off calendar, a kitchen timer and an open book. A fresh line has just been written on the card. The table’s cable runs across the floor to a plug lying loose, short of the wall socket.',
            caption: 'It still works with nothing plugged in.' },
          { p: 'I wanted one page that does all four, opens without a network and keeps everything on my own machine.' },
          { p: 'I also wanted to see how far plain JavaScript goes before a framework or a build step earns its place.' }
        ]
      },
      {
        id: 'built', title: 'What I built',
        line: 'I put all four on one page that opens without a network.',
        blocks: [
          { p: 'A board holds cards of 15 types, from text and checklists to spider charts. Lay it out as **Canvas** (free placement), **Grid** or **Columns**; switching never loses an arrangement made in another.' },
          { p: 'On the calendar, each day can hold a short note, a picture and a count of job applications. The timer floats, and you can drag it anywhere.' },
          { p: 'The bookshelf opens a PDF as two facing pages, and each page turns as a leaf on its spine.' },
          { more: 'The 15 card types and the three layouts', blocks: [
            { p: 'Text, Markdown, checklists, bulleted, numbered and step lists, a link and a link list, images, tables, quotes, stats, bar charts, spider charts, and a bookshelf. Adding a type is one entry in `TYPES` in app.js: a label, a glyph, its empty data and a render function. The board, saving and layout come with it.' },
            { p: 'On Canvas, cards can wear a pin, and threads tied between pins arch upwards so they pass behind a card but never across its words.' }
          ] },
          { more: 'The calendar and the timer', blocks: [
            { p: 'The calendar is a view, not a card. A day’s note is 75 characters at most, and the job applications are drawn as a faint line across the month. Pictures are scaled to 320 pixels on the long side and saved as JPEG before they are stored, because a few dozen full-size photos would fill the browser’s storage.' },
            { p: 'The timer runs 25-minute focus, 5-minute short and 15-minute long breaks. It counts finished focus sessions, plays a short tone through the Web Audio API, and shows the time left in the tab title. A timer that was running when the tab closed comes back paused rather than guess how much time passed.' }
          ] },
          { more: 'Where the PDFs live', blocks: [
            { p: 'The reader uses a pinned copy of pdf.js kept in the repo. It shows two pages or one at a time; turn a page by dragging its edge, clicking it, using the arrow keys or swiping. Books keep bookmarks and highlights, and open at the furthest bookmark.' },
            { p: 'With the **File System Access API**, the PDFs stay in a folder on the computer that you hand to the app once; only the folder’s handle and small things like title, cover and bookmarks are saved. Without it (Firefox, Safari, phones), the files go into **IndexedDB** on that device. Either way a file must start with `%PDF-` and be at most 10 MB.' }
          ] },
          { more: 'How it works offline', blocks: [
            { p: 'A service worker precaches the whole shell, including pdf.js, its fonts and the app’s own font, so books open with the network off. The cache is versioned and dropped whole when it changes.' },
            { p: 'A Content-Security-Policy refuses inline scripts and every image source except the app itself and Google’s favicon service.' }
          ] }
        ]
      },
      {
        id: 'hard', title: 'The hard part',
        line: 'With no server, the browser holds the main copy.',
        blocks: [
          { p: 'So every way of moving data had to be safe to repeat. Import only adds: a board that differs from one already there arrives beside it, marked “(imported)”, and nothing is deleted or overwritten.' },
          { p: 'Layouts needed the same care. A card stores its place in all three at once, so nobody loses a careful Canvas arrangement because they tried Columns for a minute.' },
          { p: 'Updates were the last trap: the browser can keep last version’s code beside this version’s page.' },
          { more: 'How boards move between copies', blocks: [
            { p: 'Boards, the calendar and settings are one JSON object in `localStorage`. Export writes it to a file, and Import merges a file in. An optional sync reuses that merge: the local copy encrypts its state with a passphrase (AES-GCM), a nightly job pushes the file to GitHub, and the live site decrypts it and merges it in.' }
          ] },
          { more: 'How an update stays in one piece', blocks: [
            { p: 'A plain static server sends no cache headers, so an old app.js can sit beside a new index.html. The service worker fetches its precache past the HTTP cache, and the local server sends `no-cache` on every file.' },
            { p: 'A new version never swaps in under a tab that is mid-edit: the page offers a “Reload” instead.' }
          ] }
        ]
      },
      {
        id: 'results', title: 'Results',
        line: 'It is live, it installs, and a full store can still lose edits.',
        blocks: [
          { p: 'The app is on GitHub Pages and installs as a PWA: about 2,300 lines of app.js, 1,300 of books.js and 1,100 of CSS, with nothing to build.' },
          { p: 'Everything except the books sits in `localStorage`, which browsers cap at a few megabytes per site. When a save fails, the app only writes a warning to the console, so you can lose edits without being told.' },
          { p: 'One request goes to another site. Link cards load their icons from `google.com/s2/favicons`, so Google sees the domain of each saved link.' }
        ]
      }
    ],

    closing: {
      line: 'A save that fails should say so.',
      blocks: [
        { list: [
          '**Tell the user when a save fails.** A full store should stop and say so, before an edit is lost.',
          '**Keep pictures out of localStorage.** Image cards save the whole file as text, at full size; they belong in IndexedDB beside the books, scaled the way calendar pictures already are.',
          '**Time the pomodoro from a clock, not from ticks.** It counts one `setInterval` tick at a time and browsers slow timers in hidden tabs, so I’d store the end time and compare against it.'
        ] }
      ]
    },

    sources: [
      ['Repo', 'github.com/akshayaa-403/notes; live at akshayaa-403.github.io/notes.'],
      ['Cards, calendar, pomodoro', 'app.js: TYPES, mergeImport, calReadImage, POMO_LENGTHS.'],
      ['Bookshelf', 'books.js: folder mode, IndexedDB fallback, 10 MB limit; vendor/pdfjs (pinned).'],
      ['Offline', 'sw.js (versioned cache-first precache), pwa.js (update prompt), manifest.webmanifest.'],
      ['Privacy', 'README.md; index.html (Content-Security-Policy).']
    ]
  });
})();
