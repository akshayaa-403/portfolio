/* Desk mode's small data: what the objects on the desk say (js/desk-objects.js).
   A bare global, like the other data files. */
var deskData = {
  /* The drink on the desk, Sunday first (Date#getDay order), so Monday is
     the hazelnut mocha and Sunday the ginger chai. The owner's to edit:
     [id, name, hot, cm, ingredients, place, card place]. id is the photograph,
     public/assets/drinks/<id>.webp (the owner's own cut-outs). `hot` drinks
     steam in the morning and go cold at night; the rest gather
     condensation. cm is how tall the photograph is in life, so the drinks
     keep their real sizes against each other: the desk's --w on the drink
     is the width of the old 9 cm mug, and everything is scaled from that.
     ingredients are names; pressing the drink floats them out of the cup,
     each with its picture, public/assets/drinks/ingredients/<name with
     dashes>.webp (cut out from the owner's photos). The owner's list,
     2026-11-26. The last two are that day's places on the desk, as style=""
     text: the drink's, then its ingredient card's. Set them by hand at
     ?edit=1&day=mon (tue, wed...) and paste what D copies. */
  drinks: [
    ['ginger-chai', 'ginger chai', true, 9.5, ['black tea', 'ginger', 'sugar'],
      '--x:15.625%; --y:65.055%; --w:4.2%; --z:7;', 'inset: -13.24% auto auto 118.44%;'],
    ['hazelnut-mocha', 'iced hazelnut mocha', false, 14, ['coffee', 'hazelnut syrup', 'cocoa', 'ice'],
      '--x:18.034%; --y:64.318%; --w:4.2%; --z:7;', 'inset: -0.38% auto auto 118.4%;'],
    ['ube-matcha-latte', 'ube matcha latte', false, 11, ['ube', 'matcha', 'ice'],
      '--x:18.048%; --y:65.327%; --w:4.2%; --z:7;', 'inset: 3.37% auto auto 120.35%;'],
    ['zen-garden', 'Zen Garden', false, 12, ['lemon', 'basil', 'ice'],
      '--x:16.720%; --y:65.159%; --w:4.2%; --z:7;', 'inset: 12.22% auto auto 139.29%;'],
    ['diet-coke', 'Diet Coke', false, 20, ['ice', 'lemon', 'diet coke'],
      '--x:16.758%; --y:67.168%; --w:4.2%; --z:7;', 'inset: 32.27% auto auto 118.95%;'],
    ['citron-tea', 'citron tea', true, 15, ['lemon marmalade', 'honey', 'hot water'],
      '--x:14.103%; --y:67.948%; --w:4.2%; --z:7;', 'inset: 7.26% auto auto 104.44%;'],
    ['lemon-tea', 'lemon tea', true, 7.5, ['black tea', 'lemon', 'honey'],
      '--x:16.723%; --y:65.137%; --w:4.2%; --z:7;', 'inset: -43.21% auto auto 114.86%;']
  ],

  /* Desk shortcuts: the glyph inside each case study's icon, a 48-unit
     SVG drawn with stroke currentColor (js/desk-objects.js wraps it). */
  icons: {
    'quantamental-screener': '<path d="M9 38h30"/><path d="M14 34V24M22 34V16M30 34V21M38 34V10"/><path d="M12 19l8-5 8 3 9-7"/>',
    'anttodo': '<circle cx="12" cy="13" r="3"/><circle cx="35" cy="10" r="3"/><circle cx="24" cy="25" r="3"/><circle cx="11" cy="37" r="3"/><circle cx="37" cy="36" r="3"/><path d="M15 12.4l17-1.8M14 15.3l8 7.4M33.6 12.7l-8.2 9.6M21.8 27.2l-8.6 7.6M26.6 26.6l8.2 7.4M14 37.1l20 -.9"/>',
    'arteza': '<rect x="9" y="9" width="30" height="30" rx="2"/><path d="M9 32l9-9 7 7 5-5 9 9"/><circle cx="31" cy="18" r="3"/>',
    'habita': '<rect x="9" y="9" width="13" height="13" rx="2"/><rect x="26" y="9" width="13" height="13" rx="2"/><rect x="9" y="26" width="13" height="13" rx="2"/><path d="M32 29v10M27 34h10"/>',
    fallback: '<rect x="8" y="11" width="32" height="24" rx="3"/><path d="M18 41h12"/>'
  },

  /* Projects with a demo loop in public/assets/demos/<id>.mp4 (+ .webp
     poster), played in the laptop's project window; the rest show their
     screenshot. Add an id here when its video is added. */
  demos: ['quantamental-screener', 'arteza', 'habita', 'phase-contrast-denoising'],

  /* The business card, shown on the page when taken. Every field is
     already on the page. Each url's icon is the index.html sprite symbol
     named after its site (#i-github, #i-linkedin, #i-substack). */
  card: {
    name: 'Akshayaa Kashyap',
    role: 'AI engineer',
    email: 'akshayaakashyap5@gmail.com',
    urls: ['https://github.com/akshayaa-403', 'https://linkedin.com/in/akshayaa-kashyap', 'https://akshayaakashyap.substack.com'],
    resume: 'public/assets/resume.pdf'
  },

  /* The résumé QR's modules (1 = dark): the PDF on the live site, at error
     level L. Written by segno with public/assets/resume-qr.svg. The card's
     tree grows its leaves on the dark ones, so change this with that file. */
  qr: [
    '111111100100010010111001101111111', '100000101101101111101010101000001', '101110100111001110101101101011101',
    '101110101101011111001010101011101', '101110100010100011111001001011101', '100000101010001110000100001000001',
    '111111101010101010101010101111111', '000000000000101000100110000000000', '111110111110110111001010010101010',
    '111001001100010011111001001000111', '100111101101111110101010100001010', '110011011111000110011110110100100',
    '011001110101011101010001100111000', '111111011110101010110001001000011', '001001101010000101101010111000010',
    '111000001110100000011110010110100', '110100110100111111110010000010010', '000011001100000011111111011001011',
    '110010110011101111001100010001010', '010011001001000010000100100100100', '001000110011011001010011100110010',
    '111000010100100000111001011001011', '100011101110011110100010000101010', '101100000110100000001111000111100',
    '101011110110100111010010111110001', '000000001010000010011110100010101', '111111101111100101101001101011110',
    '100000100011000110011101100011110', '101110101001000111010010111110000', '101110101110110010011110000110000',
    '101110101000011111100111011001010', '100000101010110110011100000011100', '111111101000101101000010111101010'
  ]
};
