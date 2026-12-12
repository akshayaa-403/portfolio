/* Notes — case study. Every figure here comes from the notes repo
   (github.com/akshayaa-403/notes). It describes the software only, never
   what is written on the boards. */
(function () {
  'use strict';

  Article.register('notes', {
    form: 'pipeline',
    dek: 'Boards of cards, a picture calendar, a pomodoro timer and a PDF reader in one page of **plain HTML, CSS and JavaScript** with **no build step**. It installs as an app, **works offline**, and keeps its data in the browser; the one outside request is for link icons.',

    chapters: [
      {
        id: 'problem', title: 'The problem',
        blocks: [
          { p: 'I kept notes on boards, a month of pictures on a calendar, a timer for focused work and a few PDFs I was reading. That was four apps, and each one kept my data on its own server.' },
          { p: 'I wanted one page that does all four, opens without a network, and keeps everything on my own machine. I also wanted to see how far plain JavaScript goes before a framework or a build step earns its place.' }
        ]
      },
      {
        id: 'built', title: 'What I built',
        blocks: [
          { h: 'Cards, and three ways to lay them out' },
          { p: 'A board holds typed cards. There are 15 types: text, Markdown, checklists, bulleted, numbered and step lists, a link and a link list, images, tables, quotes, stats, bar charts, spider charts, and a bookshelf. Adding a type is one entry in `TYPES` in app.js: a label, a glyph, its empty data and a render function. The board, saving and layout come with it.' },
          { p: 'Each board is laid out as **Canvas** (free placement), **Grid** or **Columns**. Every card keeps its position for all three at once, so switching layout never loses an arrangement made in another. On Canvas, cards can wear a pin, and threads tied between pins arch upwards so they pass behind a card but never across its words.' },
          { h: 'A picture calendar' },
          { p: 'The calendar is a view, not a card: a month where each day can hold a short note (75 characters at most) and a picture. Pictures are scaled to 320 pixels on the long side and saved as JPEG before they are stored, because a few dozen full-size photos would fill the browser’s storage.' },
          { h: 'A pomodoro you can move' },
          { p: 'A floating timer with 25-minute focus, 5-minute short and 15-minute long breaks, dragged by its header to anywhere on the screen. It counts finished focus sessions, plays a short tone through the Web Audio API, and shows the time left in the tab title. A timer that was running when the tab closed comes back paused rather than guess how much time passed.' },
          { h: 'A bookshelf of PDFs' },
          { p: 'The reader uses a pinned copy of pdf.js kept in the repo. Two pages face each other like an open book, or one shows at a time, and a page turns as a leaf on its spine: drag its edge, click it, use the arrow keys or swipe. Books keep bookmarks and highlights, and open at the furthest bookmark.' },
          { p: 'Where the PDFs live depends on the browser. With the **File System Access API**, the PDFs stay in a folder on the computer that you hand to the app once; only the folder’s handle and small things like title, cover and bookmarks are saved. Without it (Firefox, Safari, phones), the files go into **IndexedDB** on that device. Either way a file must start with `%PDF-` and be at most 10 MB.' },
          { h: 'Installable and offline' },
          { p: 'A service worker precaches the whole shell, including pdf.js, its fonts and the app’s own font, so books open with the network off. The cache is versioned and dropped whole when it changes. A new version never swaps in under a tab that is mid-edit: the page offers a “Reload” instead. A Content-Security-Policy refuses inline scripts and every image source except the app itself and Google’s favicon service.' },
          { h: 'Storage, and moving between copies' },
          { p: 'Boards, the calendar and settings are one JSON object in `localStorage`. Export writes it to a file, and Import merges a file in without deleting or overwriting anything: a board that differs arrives beside the existing one.' },
        ]
      },
      {
        id: 'hard', title: 'The hard part',
        blocks: [
          { p: 'Making storage forgiving. With no server, the browser’s storage is the only copy, so every way of moving data had to be safe to repeat. Import only adds: a board that differs from one already there arrives beside it, marked “(imported)”, and nothing is deleted or overwritten.' },
          { p: 'Keeping layouts independent took a decision early on. A card stores its Canvas position, its Grid order and its column all the time. That costs a few fields per card and saves anyone from losing a careful Canvas arrangement because they tried Columns for a minute.' },
          { p: 'Updates were the last trap. A plain static server sends no cache headers, so the browser can keep last version’s app.js beside this version’s index.html. The service worker fetches its precache past the HTTP cache, and the local server sends `no-cache` on every file.' }
        ]
      },
      {
        id: 'results', title: 'Results',
        blocks: [
          { p: 'The app is live on GitHub Pages and installs as a PWA. It is about 2,300 lines of app.js, 1,300 of books.js and 1,100 of CSS, with nothing to install and nothing to build.' },
          { p: 'The limits are real. Everything except the books sits in `localStorage`, which browsers cap at a few megabytes per site, and images on image cards are stored at full size. When a save fails, the app only writes a warning to the console, so a full store can lose edits without telling you.' },
          { p: 'Link cards load their icons from `google.com/s2/favicons`, so Google sees the domain of each saved link. That is the one request to another site.' },
        ]
      }
    ],

    closing: {
      blocks: [
        { p: '**Tell the user when a save fails.** A console warning is invisible. A full store should stop and say so, before an edit is lost.' },
        { p: '**Keep pictures out of localStorage.** Image cards save the whole file as text. They belong in IndexedDB beside the books, scaled the way calendar pictures already are.' },
        { p: '**Time the pomodoro from a clock, not from ticks.** It counts down one `setInterval` tick at a time, and browsers slow timers in hidden tabs. Storing the end time and comparing against it would stay right.' }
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
