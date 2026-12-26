(function () {
  'use strict';

  Article.register('anttodo', {
    form: 'map',
    dek: 'Three networks on one map of Mumbai, Bengaluru and Delhi: the rail today, the rail planned, and one designed by ants. The ants join all 40 localities at **1.42 to 1.54 times** the minimum length; today’s rail joins **4% to 33%** of locality pairs.',

    chapters: [
      {
        id: 'problem', title: 'The problem',
        line: 'In 2010 a slime mould drew something close to Tokyo’s rail network.',
        blocks: [
          { p: 'How would you know if a city’s rail is well laid out? Tero and colleagues placed oat flakes like the cities around Tokyo and let a slime mould connect them. Then they scored its network and the real rail the same way.' },
          { p: 'Tokyo’s rail came out at about 1.8 times the length of the shortest network that joins every city, the minimum spanning tree (MST). The slime mould’s networks were close to it.' },
          { p: 'I wanted that scorecard for three Indian cities, and I could not find a slime-mould or ant-colony network-design study of any of them.' },
          { more: 'How the slime mould was scored', blocks: [
            { list: [
              '**Cost.** Total length against the MST.',
              '**Efficiency.** Mean distance between cities.',
              '**Fault tolerance.** How many single-link failures the network survives.'
            ] },
            { p: 'The mould was *Physarum polycephalum*, and the researchers used light to keep it off mountains, sea and lakes.' }
          ] }
        ]
      },
      {
        id: 'built', title: 'What I built',
        line: 'I gave three Indian cities the same test, with ants.',
        blocks: [
          { p: 'Pick a city and three layers draw on one map: the rail and main roads in use, the ones planned, and a network the ants design in your browser.' },
          { diagram: 'public/assets/diagrams/sketches/anttodo.svg', sketch: true,
            alt: 'Seven tiny houses on bare ground. Ants walk between them. The trails they keep walking have become solid coloured lines that join every house, with one extra loop, while trails tried only once are fading dots.',
            caption: 'The trails the ants keep walking become the network.' },
          { p: 'Each city becomes 40 localities. Ants walk between them, mostly between nearby places with a lot of housing, and leave a trail on the links they use. Good links build up trail; the rest fade.' },
          { p: 'Crossing water costs extra unless a bridge is already close. In Mumbai, 57 of the 127 possible links cross water.' },
          { p: 'All three networks are scored on the same localities, or the numbers can’t be compared.' },
          { more: 'What each layer draws', blocks: [
            { table: {
                head: ['Layer', 'What it shows', 'Where it comes from'],
                rows: [
                  ['Current', 'Rail, metro and monorail in service, plus motorway, trunk and primary roads', 'An OpenStreetMap snapshot'],
                  ['Projected future', 'Rail and major roads tagged `construction` (solid) or `proposed` (dashed)', 'The same snapshot'],
                  ['ACO-optimised', 'A network between localities designed by a MAX-MIN Ant System', 'Computed in the browser']
                ] },
              caption: 'Housing (residential land) and live TomTom traffic, with the visitor’s own key, are optional extra layers.' },
            { p: 'It is one static page, a Leaflet map with no build step, and one engine file, `engine.js`, that the page and the Node tests both load. The repo started out as an ant-colony to-do scheduler; in November 2026 I replaced it with this and kept the ants.' },
            { p: 'Each city loads a pre-classified snapshot under 1 MB. Overpass, the free OpenStreetMap query service, is called only when someone clicks *Refresh from OpenStreetMap* or a city has no snapshot, because it is shared and often overloaded.' }
          ] },
          { more: 'How a city becomes 40 localities', blocks: [
            { p: 'OpenStreetMap’s suburb, neighbourhood and quarter points are clustered with k-means into 40 localities (a slider allows 20 to 60). Each is weighted by the residential land nearest to it, and by the commercial, retail and industrial land nearest to it.' },
            { p: 'Each locality is linked to its 5 nearest neighbours, and the MST is added so the candidate graph is always connected.' },
            { p: 'A link costs its length plus λ km for every km over a lake or the sea, plus 0.3·λ km for each river it crosses. A crossing within 0.5 km of an existing road or rail bridge is free. Sea is found from OpenStreetMap coastlines, which are drawn with the land on their left.' }
          ] },
          { more: 'How the ants decide', blocks: [
            { p: 'Each iteration, about a third as many ants as there are localities walk between pairs of localities drawn from a gravity model. At each step an ant weighs a link by its pheromone and by the link’s cost plus the straight-line distance still left to its destination.' },
            { tex: 'T_{od} = \\frac{(1-\\mu) \\, h_o h_d + \\mu \\, (h_o j_d + h_d j_o)/2}{d_{od}^{1.5}}', caption: 'Trip demand between localities o and d. h is housing share, j is job share, μ the share of home-to-work trips (default 0).' },
            { p: 'The links the ants used, topped up to reach every locality, are that iteration’s network. It is scored on cost, on demand-weighted trip length, and on fault tolerance.' },
            { tex: 'J = \\frac{TL}{TL_{MST}} + \\kappa \\, \\frac{MD_w}{MD_{w,MST}} - \\phi \\, FT', caption: 'Lower is better. κ plays the part of Tero’s flow strength: raise it and the colony buys loops and shorter trips at extra cost.' },
            { p: 'The pheromone follows the MAX-MIN Ant System of Stützle and Hoos: the bounds follow the best score so far, every tenth iteration the best-so-far network deposits instead of the current one, and the whole field resets after more than 50 iterations without improvement.' },
            { p: 'From the slime-mould paper I borrowed its flow reinforcement: a link’s deposit grows with how many ants used it, along a sigmoid.' },
            { code: 'const jp = (J) => J + o.phi + 0.01; // keep the deposit denominator positive\nconst tmax = 1 / (o.rho * jp(this.bestJ)), tmin = tmax / (2 * this.n);\nif (this.iter === 1) this.tau.fill(tmax);\nfor (let i = 0; i < this.tau.length; i++) this.tau[i] *= 1 - o.rho;\nconst useBest = this.iter % 10 === 0;\nconst DS = useBest ? this.best : S, U = useBest ? this.bestUsed : used;\nconst dep = 1 / jp(useBest ? this.bestJ : sc.J);\nfor (const e of DS) {\n  const u = ((U.get(e) || 0) / m) ** o.gamma;\n  this.tau[e] += dep * (0.5 + 0.5 * u / (1 + u));\n}\nfor (let i = 0; i < this.tau.length; i++) this.tau[i] = Math.min(tmax, Math.max(tmin, this.tau[i]));\nif (this.stall > 50) { this.tau.fill(tmax); this.stall = 0; }',
              lang: 'javascript', caption: 'The pheromone update in `NetworkACO.step()`. `u / (1 + u)` is the paper’s Q^γ / (1 + Q^γ), with γ = 1.8.' }
          ] },
          { more: 'How real rail is scored on the same places', blocks: [
            { p: 'A link between two localities counts as served when rail runs within 0.75 km of it along at least 80% of its length and both localities have a station within 2 km. Where OpenStreetMap has no station data the row falls back to the line test alone and says so.' },
            { list: [
              '**TL/MST.** Cost: total length against the MST’s.',
              '**MD/MST.** Mean network distance against the MST’s, lower is better.',
              '**FT.** The share of single-link failures that leave the network connected.',
              '**α.** FT ÷ TL/MST.',
              '**RF.** The demand-weighted route factor. Not in the paper.',
              '**FTn.** The share of single-locality outages the rest survives. Not in the paper.'
            ] },
            { p: '43 test assertions, run in CI, check the metrics on graphs with known answers, the water cost, the served-link test and the colony.' }
          ] }
        ]
      },
      {
        id: 'hard', title: 'The hard part',
        line: 'The ants kept building too much, whatever I asked for.',
        blocks: [
          { p: 'Ask the colony for nothing but a short network and it should settle on the shortest one. It didn’t. With one ant per locality, the paths of forty ants together are already a large network, whatever the trail says.' },
          { table: {
              head: ['Ants per iteration', 'Mumbai', 'Bengaluru', 'Delhi'],
              rows: [
                ['40 (one per locality)', '1.78', '2.01', '2.10'],
                ['13 (the default, n/3)', '1.06', '1.08', '1.05']
              ] },
            caption: 'Length of the colony’s best network, as a multiple of the shortest possible (1.00), when length is all it is asked for.' },
          { p: 'So I cut the ants to a third of the localities. Now it lands within 8% of the shortest network, and there is room to pay for something better.' },
          { p: 'The other hard part was being fair to the rail, which doesn’t join every pair of places. I added a Reach column, the share of pairs joined at all, so a network that reaches 4% of pairs can’t pass for efficient.' },
          { more: 'How I tuned it', blocks: [
            { p: 'The table is TL/MST with κ = φ = 0, mean of seeds 1–3, 200 iterations, re-run from engine.js on the committed snapshots. At one ant per locality the cheapest network was about twice the MST, so raising κ had nothing left to buy.' },
            { p: 'I tuned the ant count down, and α up to 2, on a grid-shaped test city, and checked the result on the real ones. The defaults (κ = 2, φ = 1) spend about half an MST more for loops and shorter trips.' },
            { p: 'The tests hold the colony to both ends: near the MST at κ = φ = 0, and no less fault-tolerant as κ rises.' },
            { p: 'A real line curves, and a link between two locality centres is straight. Rail’s mean distance can only be taken over the pairs it does join, so I kept those pairs and put Reach next to it.' }
          ] }
        ]
      },
      {
        id: 'results', title: 'Results',
        line: 'The ants joined every pair. Today’s rail joins a third at best.',
        blocks: [
          { table: {
              head: ['City', 'Rail today', 'Planned rail', 'Ants', 'Ants’ length'],
              rows: [
                ['Mumbai', '22%', '32%', '100%', '1.47 ± 0.08'],
                ['Bengaluru', '4%', '4%', '100%', '1.42 ± 0.06'],
                ['Delhi', '33%', '37%', '100%', '1.54 ± 0.10']
              ] },
            caption: 'Share of locality pairs joined, by my served-link test, and the ants’ total length as a multiple of the MST. The page’s defaults, OpenStreetMap as of 2026-11-25.' },
          { p: 'Tokyo’s rail, in the paper, was about 1.8. That is a comparison of shape, not a verdict: Tokyo was 36 cities across a region, and these are 40 localities inside one city.' },
          { p: 'Bengaluru is the puzzle. Its snapshot has 381 ways of rail planned or under construction, and by my test they add 2 served links to 13. I have not yet worked out whether that is the city or the test.' },
          { more: 'The full score table', blocks: [
            { table: {
                head: ['Network', 'Links', 'TL/MST', 'MD/MST', 'FT', 'Reach'],
                rows: [
                  ['Mumbai · current rail', '43', '1.26', '0.44', '0.91', '22%'],
                  ['Mumbai · future rail', '63', '1.91', '0.43', '0.94', '32%'],
                  ['Mumbai · colony', '49.0 ± 0.8', '1.47 ± 0.08', '0.75 ± 0.04', '0.76 ± 0.04', '100%'],
                  ['Bengaluru · current rail', '13', '0.40', '0.30', '0.23', '4%'],
                  ['Bengaluru · future rail', '15', '0.45', '0.30', '0.33', '4%'],
                  ['Bengaluru · colony', '49.3 ± 1.7', '1.42 ± 0.06', '0.79 ± 0.03', '0.94 ± 0.04', '100%'],
                  ['Delhi · current rail', '37', '1.09', '0.49', '0.73', '33%'],
                  ['Delhi · future rail', '52', '1.51', '0.43', '0.88', '37%'],
                  ['Delhi · colony', '51.7 ± 1.9', '1.54 ± 0.10', '0.68 ± 0.01', '0.96 ± 0.03', '100%'],
                  ['Minimum spanning tree', '39', '1.00', '1.00', '0.00', '100%']
                ] },
              caption: 'The page’s score table on its defaults: 40 localities, κ = 2, φ = 1, λ = 4, μ = 0, 200 iterations; colony rows are mean ± sd over seeds 1–3. Rail MD/MST covers only the pairs rail connects (Reach).' },
            { p: 'The colony’s mean distance is 0.68 to 0.79 of the MST’s; Tokyo’s rail was about 0.85.' },
            { p: 'The rail rows say less than they seem to. Their low MD/MST is taken over 22% to 37% of the pairs in Mumbai and Delhi, and over 4% in Bengaluru.' }
          ] },
          { more: 'Two side experiments', blocks: [
            { p: 'Mixing in home-to-work trips at μ = 0.6 did not shorten the colony’s trips (RF) in any of the three cities, so the default is μ = 0.' },
            { p: 'The water penalty does what it should. In Mumbai, λ = 4 cuts the water crossings in the colony’s best network from between 16 and 18 links to between 11 and 14.' }
          ] }
        ]
      }
    ],

    closing: {
      line: 'Before I blame a city, I would check my own ruler.',
      blocks: [
        { list: [
          '**Trace one line by hand.** Scoring rail along its real path between stations, not against a straight link, would show whether Bengaluru or my rule is responsible.',
          '**Find real demand.** OpenStreetMap localities carry no population or jobs, so demand is weighted by land area, and the commute experiment may have failed because of that.',
          '**Count every lake.** Lakes mapped as multipolygons are not fetched, so some large ones cost nothing to cross.',
          '**Run it longer, and show it.** One Bengaluru seed found its best network at iteration 179 of 200, so the page should draw the best score over time.'
        ] }
      ]
    },

    sources: [
      ['Repo', '[github.com/akshayaa-403/ant-map](https://github.com/akshayaa-403/ant-map) at 9f05dc7: engine.js, index.html, README; live at [akshayaa-403.github.io/ant-map](https://akshayaa-403.github.io/ant-map/).'],
      ['Scores', 'engine.js run in Node 24 on data/*.min.json (OpenStreetMap as of 2026-11-25), page defaults, seeds 1–3, re-run 2026-11-27.'],
      ['Tests', 'test/engine.test.js: 43 assertions, all passing (`node test/run.js`).'],
      ['Tero et al. 2010', 'Rules for biologically inspired adaptive network design. *Science* 327:439. [doi:10.1126/science.1177894](https://doi.org/10.1126/science.1177894)'],
      ['Stützle & Hoos 2000', 'MAX–MIN Ant System. *Future Generation Computer Systems* 16:889. [doi:10.1016/S0167-739X(00)00043-1](https://doi.org/10.1016/S0167-739X%2800%2900043-1)']
    ]
  });
})();
