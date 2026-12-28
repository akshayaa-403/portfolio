(function () {
  'use strict';

  Article.register('harmonic-mandala', {
    form: 'pipeline',
    dek: 'A Spotify track drawn as **seven rings** that turn and pulse in step with playback, in a browser app with **no backend** and a silent demo that needs no account. Tests check, across whole songs, that no ring swings past a neighbour’s centre line.',

    chapters: [
      {
        id: 'problem', title: 'The problem',
        line: 'I wanted to look at a song, but Spotify had closed the data.',
        blocks: [
          { p: 'What does a song look like? Its notes, frequencies and sounds have no shape. I wanted one picture per song that moves with it: seven rings, one per chakra.' },
          { p: 'The obvious source was closed. Spotify locked `audio-features` and `audio-analysis` for apps created after November 2024, so a new app gets a 403 where the tempo, key and sections used to be.' },
          { p: 'The chakra mappings are traditional associations, not scientific findings. I use them as a drawing scheme, not as a claim about what music does to anyone.' }
        ]
      },
      {
        id: 'built', title: 'What I built',
        line: 'Each ring grows when its part of the music is present.',
        blocks: [
          { diagram: 'public/assets/diagrams/sketches/harmonic-mandala-2.svg', sketch: true,
            alt: 'On the left, seven thin wavy rings sit one inside another, and the fourth is only a dotted circle. On the right, seven lanes run across, and on the middle lane lies a coloured wave: the missing ring, cut open and straightened, with the same number of peaks.',
            caption: 'The Waves view is the same ring, cut open and laid flat.' },
          { p: 'A ring is one wave wrapped round a circle, turning the opposite way to its neighbours. It stays grey until its chakra is present, then fades into colour.' },
          { p: 'For tempo and key the app asks Spotify, then the public ReccoBeats API, then falls back to a fixed calculation from the track’s own details, so there is always an answer and the inspector says where it came from.' },
          { p: 'A second view, Waves, unrolls the same seven rings into lanes. Either one exports as PNG or SVG, and a link can share the exact moment.' },
          { more: 'Login with no backend', blocks: [
            { p: 'A React and TypeScript app built with Vite and published to GitHub Pages. Spotify login uses Authorization Code with PKCE: a fresh verifier for each login, kept in session storage, and its SHA-256 challenge sent to Spotify. No client secret ships to the browser and no server exchanges tokens.' },
            { p: 'Pages has no routing, so the login returns to the root URL and the workflow copies `index.html` to `404.html` so any deep link still boots the app.' }
          ] },
          { more: 'Where each number comes from', blocks: [
            { p: 'Tempo, key, time signature and sections come from three providers in turn, and the first valid value for each field wins. Spotify’s own endpoints go first, for apps that still have access; a 403 is ignored. ReccoBeats goes second, looked up by Spotify track ID. Last, a deterministic derivation fills every missing field from the track’s ID, ISRC, title, artists and duration, so the same song always gives the same mandala.' },
            { p: 'How much of each chakra a song holds comes from a separate chain: your own audio file, analysed second by second and never uploaded; else the official 30-second preview from Apple’s iTunes Search API, matched on title, artist and duration; else an estimate from the key and Spotify-style traits.' }
          ] },
          { more: 'How strong each ring is', blocks: [
            { p: 'Root to Crown, each chakra has a note from C to B, a frequency from 396 to 963 Hz and a petal count.' },
            { p: 'Its strength is `0.5·note + 0.25·frequency + 0.25·sound type`: the share of the music on its note (sharps split between neighbours), a peak within ±1.5% of its frequency, and rough spectral cues such as bass hits for drums.' }
          ] },
          { more: 'The ring formula and the two views', blocks: [
            { p: 'Ring *i* is one polar curve, `rᵢ(θ,t) = Rᵢ + Aᵢ(t)·wᵢ(kᵢθ + φᵢ(t))`. The base radii are evenly spaced from 0.15 to 0.86 of the outer radius. The lobe count *k* is the chakra’s traditional petal count (Crown’s 1000 drawn as 24), the wave shape *w* is one of seven, the amplitude follows the chakra’s strength, and the phase turns the ring once every 8 to 32 bars at the song’s tempo.' },
            { p: 'The Mandala view wraps each function round a circle, Root in the centre. The Waves view unrolls the same functions onto a horizontal axis, one lane per chakra, with the live equation and a θ / y readout. The address bar holds the track, view, time and selected ring.' }
          ] },
          { more: 'Keeping the picture in step with the song', blocks: [
            { p: 'The Web Playback SDK reports position only on state events and when polled, once a second here. Between reports a playback clock extrapolates with `performance.now()`. Drift under 250 ms is closed by running slightly fast or slow for about a second; anything larger, such as a seek, snaps.' }
          ] }
        ]
      },
      {
        id: 'hard', title: 'The hard part',
        line: 'The picture had to admit when it was guessing.',
        blocks: [
          { p: 'Only an audio file gives a real moment-by-moment reading. A 30-second preview gives the song’s overall balance, but nobody says where in the song it starts, so the motion follows the tempo instead. That is an artistic guess, and the code says so.' },
          { p: 'With no audio at all, that balance is only an estimate. The frequency signal is left at zero rather than invented, and the inspector reads “needs audio” instead of a percentage.' },
          { p: 'The rings needed one fixed rule as well. However loud the passage, neighbours can touch but never cross a centre line.' },
          { more: 'What the estimates rest on', blocks: [
            { p: 'With only a preview, the rings move in time with the tempo: drum-like pulses on the beat for Root, a bell every eight bars for Third Eye. None of that is read from the song.' },
            { p: 'When no provider answers, even the key and tempo come from a hash of the track’s metadata. They are stable, not measured. The inspector names the source of every value.' }
          ] },
          { more: 'How the rings stay apart', blocks: [
            { p: 'With seven rings swinging at once, a loud passage could push one ring through the next. Each amplitude is clamped to 56% of the gap between rings, which also keeps the outermost ring on the canvas.' }
          ] }
        ]
      },
      {
        id: 'results', title: 'Results',
        line: 'Anyone can run the silent demo; sound needs Spotify Premium.',
        blocks: [
          { diagram: 'public/assets/diagrams/sketches/harmonic-mandala-4.svg', sketch: true,
            alt: 'Two tuning forks stand on small blocks, both humming. Beside the left one, labelled 528 hz, a ring has swelled into a coloured wave. Beside the right one, labelled 600 hz, the same kind of ring stays thin and grey.',
            caption: 'A ring answers a 528 Hz tone and stays quiet at 600 Hz.' },
          { p: 'The app is live on GitHub Pages. `?demo` runs every feature except audio on a silent clock, with no Spotify account.' },
          { p: 'In-browser audio needs Premium, a Web Playback SDK requirement; free accounts get the mandala in sync with a silent clock. While the Spotify app is in Development Mode, each tester has to be added by hand.' },
          { p: 'Three files of tests run before every build. They sample every ring across a whole song and check it never leaves its band.' },
          { more: 'What else the tests check', blocks: [
            { p: 'The Vitest suite runs in the deploy workflow.' },
            { list: [
              'Each Waves curve stays inside its own lane, and is the mandala ring minus its base radius.',
              'Pure tones at C4 to A4 are heard as the right chakra.',
              'A 528 Hz tone registers and a 600 Hz one does not.',
              'The derived features are the same for the same track.',
              'The clock corrects small drift without a jump.',
              'Share links round-trip.'
            ] }
          ] }
        ]
      }
    ],

    closing: {
      line: 'A guess and a measurement should not look the same.',
      blocks: [
        { list: [
          '**Show the source on the picture, not only in the inspector.** A mandala from a whole audio file and one from a hashed estimate look equally sure.',
          '**Find where the preview starts.** Matching the 30-second clip against the full song would give real timing instead of motion set by the tempo.',
          '**Test the B note too.** The pure-tone tests cover C4 to A4 and stop short of Crown.',
          '**Ask for Spotify’s extended access early.** Adding every tester by hand keeps the full app to a short list of people; the demo carries the rest.'
        ] }
      ]
    },

    sources: [
      ['Repo', 'github.com/akshayaa-403/music-player: README.md, src/; live at akshayaa-403.github.io/music-player (?demo for the silent demo).'],
      ['Ring maths', 'src/mandala/rings.ts: R from 0.15 to 0.86, amplitude clamped to 56% of the ring gap; src/mandala/waveforms.ts.'],
      ['Feature providers', 'src/features/: spotifyProvider.ts, reccoBeatsProvider.ts, derivedProvider.ts, resolve.ts.'],
      ['Chakra analysis', 'src/chakra/: analyze.ts, preview.ts, estimate.ts, strength.ts; weights 0.5 / 0.25 / 0.25.'],
      ['Tests', 'src/__tests__/: chakra, core and waves tests, run by .github/workflows/deploy.yml before every build.']
    ]
  });
})();
