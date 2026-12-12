/* Harmonic Mandala — case study. Every figure here comes from the music-player
   repo (github.com/akshayaa-403/music-player): README.md, src/ and src/__tests__/. */
(function () {
  'use strict';

  Article.register('harmonic-mandala', {
    form: 'pipeline',
    dek: 'A Spotify track drawn as **seven rings**, Root to Crown, that turn and pulse in step with playback, from a browser app with **no backend** and a silent demo that needs no account. Unit tests check, across whole songs, that **no ring swings past a neighbour’s centre line**.',

    chapters: [
      {
        id: 'problem', title: 'The problem',
        blocks: [
          { p: 'A song’s notes, frequencies and sounds have no shape you can look at. I wanted one picture per song that moves with it: seven rings, one per chakra, each growing when its part of the music is present.' },
          { p: 'The obvious data source was closed. Spotify locked `audio-features` and `audio-analysis` for apps created after November 2024, so a new app gets a 403 where the tempo, key and sections used to be. Whatever I built had to work without them, and say where each number came from instead.' },
          { p: 'The chakra side needs saying plainly. Root to Crown, the notes C to B, the frequencies from 396 to 963 Hz and the petal counts are traditional associations, not scientific findings. The app uses them as a drawing scheme, not as a claim about what music does to anyone.' }
        ]
      },
      {
        id: 'built', title: 'What I built',
        blocks: [
          { h: 'Login by PKCE, with no backend' },
          { p: 'A React and TypeScript app built with Vite and published to GitHub Pages. Spotify login uses Authorization Code with PKCE: a fresh verifier for each login, kept in session storage, and its SHA-256 challenge sent to Spotify. No client secret ships to the browser and no server exchanges tokens. Pages has no routing, so the login returns to the root URL and the workflow copies `index.html` to `404.html` so any deep link still boots the app.' },
          { h: 'A chain of feature providers' },
          { p: 'Tempo, key, time signature and sections come from three providers in turn, and the first valid value for each field wins. Spotify’s own endpoints go first, for apps that still have access; a 403 is ignored. The public ReccoBeats API goes second, looked up by Spotify track ID. Last, a deterministic derivation fills every missing field from the track’s ID, ISRC, title, artists and duration, so the same song always gives the same mandala. The inspector shows which source supplied each value.' },
          { p: 'How much of each chakra a song holds comes from a separate chain: your own audio file, analysed second by second and never uploaded; else the official 30-second preview from Apple’s iTunes Search API, matched on title, artist and duration; else an estimate from the key and Spotify-style traits. Each chakra’s strength is `0.5·note + 0.25·frequency + 0.25·sound type`: the share of the music on its note (sharps split between neighbours), a peak within ±1.5% of its frequency, and rough spectral cues such as bass hits for drums.' },
          { h: 'Seven ring functions, two views' },
          { p: 'Ring *i* is one polar curve, `rᵢ(θ,t) = Rᵢ + Aᵢ(t)·wᵢ(kᵢθ + φᵢ(t))`. The base radii are evenly spaced from 0.15 to 0.86 of the outer radius. The lobe count *k* is the chakra’s traditional petal count (Crown’s 1000 drawn as 24), the wave shape *w* is one of seven, the amplitude follows the chakra’s strength, and the phase turns the ring once every 8 to 32 bars at the song’s tempo, neighbours turning opposite ways. Each ring stays grey until its chakra is present, then fades into colour.' },
          { p: 'The Mandala view wraps each function round a circle, Root in the centre. The Waves view unrolls the same functions onto a horizontal axis, one lane per chakra, with the live equation and a θ / y readout. Both export as PNG or SVG, and the address bar holds the track, view, time and selected ring, so a moment can be shared as a link.' },
          { h: 'Keeping the picture in step with the song' },
          { p: 'The Web Playback SDK reports position only on state events and when polled, once a second here. Between reports a playback clock extrapolates with `performance.now()`. Drift under 250 ms is closed by running slightly fast or slow for about a second; anything larger, such as a seek, snaps.' }
        ]
      },
      {
        id: 'hard', title: 'The hard part',
        blocks: [
          { p: 'The hard part was being honest about what each layer measures. Only an audio file gives a real moment-by-moment reading. The 30-second preview gives the song’s overall chakra balance, but nobody says where in the song it starts, so its timing follows the tempo instead: drum-like pulses on the beat for Root, a bell every eight bars for Third Eye. That motion is an artistic guess, and the code says so.' },
          { p: 'The estimate is weaker still. Without any audio, the frequency signal is left at zero rather than invented, and when no provider answers, even the key and tempo come from a hash of the track’s metadata. They are stable, not measured. So the inspector names the source of every value, and an estimated frequency reads “needs audio” instead of a percentage.' },
          { p: 'The geometry needed one fixed rule. With seven rings swinging at once, a loud passage could push one ring through the next. Each amplitude is clamped to 56% of the gap between rings, so neighbours can touch but never cross a centre line, and the outermost ring stays on the canvas.' }
        ]
      },
      {
        id: 'results', title: 'Results',
        blocks: [
          { p: 'The app is live on GitHub Pages. `?demo` runs every feature except audio on a silent clock, with no Spotify account.' },
          { p: 'The Vitest suite, three files, runs in the deploy workflow before every build. Its tests sample every ring across a whole song and check it never leaves its band, check that each Waves curve stays inside its own lane, that the Waves view is the mandala ring minus its base radius, that pure tones at C4 to A4 are heard as the right chakra, that a 528 Hz tone registers and a 600 Hz one does not, that the derived features are the same for the same track, that the clock corrects small drift without a jump, and that share links round-trip.' },
          { p: 'The limits are real. In-browser audio needs Spotify Premium, a Web Playback SDK requirement; free accounts get the mandala in sync with a silent clock. While the Spotify app is in Development Mode, each tester has to be added by hand. And the chakra mappings remain traditional associations, not scientific findings.' }
        ]
      }
    ],

    closing: {
      blocks: [
        { p: '**Show the source on the picture, not only in the inspector.** A mandala from a whole audio file and one from a hashed estimate look equally sure. The difference should be visible without a click.' },
        { p: '**Test the B note too.** The pure-tone tests cover C4 to A4 and stop short of Crown. One more case would close the set.' },
        { p: '**Find where the preview starts.** Matching the 30-second clip against the full song would give real timing for the preview path, instead of motion set by the tempo.' },
        { p: '**Ask for Spotify’s extended access early.** Development Mode means adding every tester by hand, which keeps the full app to a short list of people; the demo carries the rest.' }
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
