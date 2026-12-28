(function () {
  'use strict';

  Article.register('pulse-map', {
    form: 'pipeline',
    dek: 'A tool that measures, from video, how hard and how fast heart cells in a dish beat. Mavacamten cut the squeeze by **65%**, in **all 20** tissues, as I had predicted. Isoproterenol’s predicted faster beat was **not detected**, and is reported as a miss.',

    chapters: [
      {
        id: 'problem', title: 'The problem',
        line: 'It is easy to find the drug effect you hoped for.',
        blocks: [
          { diagram: 'public/assets/diagrams/sketches/pulse-map-2.svg', sketch: true,
            alt: 'A dish of heart tissue sits above a felt pen resting on a strip of paper. The paper runs to the left under the pen. Each time the tissue squeezes, the pen rises, so the coloured line on the paper has one peak for every beat.',
            caption: 'Each squeeze of the tissue writes one peak.' },
          { p: 'Can you see a drug weaken a human heartbeat before any animal or person takes it? Heart muscle grown from stem cells beats in a dish. Give it the drug, film it, and the squeeze should get smaller.' },
          { p: 'But with a few dozen tissues and a dozen settings, you can tune until a drug shows whatever you wanted. I wanted the settings and the predictions fixed before I saw a single drug movie, and a record that proves it.' }
        ]
      },
      {
        id: 'built', title: 'What I built',
        line: 'So I locked my predictions before downloading a single drug movie.',
        blocks: [
          { p: 'The tool turns a video into one line that rises each time the tissue squeezes. Each peak is a beat: its height is the size of the squeeze, and its timing gives the rate.' },
          { diagram: 'public/assets/diagrams/sketches/pulse-map.svg', sketch: true,
            alt: 'A dish of beating heart tissue on a lab bench. A dropper hangs over the dish with one coloured drop on its tip, not yet fallen. When the drop lands, the tissue squeezes less.',
            caption: 'When the drop lands, the tissue squeezes less.' },
          { p: 'Then I wrote down what should happen. Isoproterenol should raise the beat rate. Mavacamten should shrink the squeeze.' },
          { p: 'The predictions, every setting and the statistics plan went into one file with a SHA-256 fingerprint. It is stamped 11:55:17 UTC. The first drug archive arrived at 11:59:35.' },
          { more: 'How a video becomes a trace', blocks: [
            { p: 'Heart cells beat, then rest. The frames that change least over a 0.2-second window are the resting ones, and every frame is compared with the most recent of them by dense optical flow, which says how far each pixel moved.' },
            { p: 'Stage drift moves the whole picture together while a contraction is local, so each frame’s median motion is subtracted. The mean of what remains, minus a slow rolling-minimum baseline, is the contraction trace.' },
            { p: 'The timing of the peaks gives rate and rhythm. Their shape gives amplitude, contraction duration, time to peak, time to 90% relaxed, and peak contraction and relaxation velocity.' },
            { p: 'The flow is Farnebäck’s method through OpenCV, or RAFT-small, a learned method, through torchvision.' }
          ] },
          { more: 'How the freeze is enforced', blocks: [
            { p: 'The study ran in a Colab notebook, and the frozen file is `preregistration.json`. Tuning was allowed only on synthetic videos, one public brightfield recording and one baseline movie. Endothelin-1 was exploratory, with no prediction.' },
            { p: 'Every download went into a log with its time. A test reads the log and fails if any drug file came before the freeze, and the drug step refuses to run if the settings differ from the frozen ones.' }
          ] },
          { more: 'How the drugs are compared', blocks: [
            { p: 'The 130 movies come from the public SarcGraph-2DMB dataset: 65 baseline, 20 isoproterenol, 20 mavacamten, 25 endothelin-1.' },
            { p: 'The unit is the tissue, not the movie. Each drug is compared with the same tissue’s own baseline as a log ratio, averaged over tissues, with a 95% bootstrap interval from 10,000 resamples.' },
            { p: 'A prediction counts as confirmed only if the whole interval lies on the predicted side.' }
          ] },
          { more: 'How the package stays true to the notebook', blocks: [
            { p: 'The notebook is the record of what ran. The `pulsemap` package is the same code split into modules, with a command line.' },
            { p: 'A test runs the notebook’s own function cells and checks they give the package’s numbers, another rebuilds the drug table from the per-movie rows, and CI runs them on every push without any dataset or GPU. A static page on GitHub Pages shows the results.' }
          ] }
        ]
      },
      {
        id: 'hard', title: 'The hard part',
        line: 'My sealed test said no. A kinder test would say yes.',
        blocks: [
          { diagram: 'public/assets/diagrams/sketches/pulse-map-3.svg', sketch: true,
            alt: 'A microscope slide covered in a grid of dots has slid to the right, every dot together, and a dotted outline shows where it was. Inside it one small patch of dots, coloured, has pulled in toward its centre on its own. Only that patch counts as the beat.',
            caption: 'Drift moves everything, but the beat moves only one place.' },
          { p: 'These tissues beat slowly, about 5 times in 20 seconds, so one miscounted beat moves the rate a lot. In a few baseline movies, irregular beating or a peak counted twice inflates it: one reads 82 beats a minute, against 26 after isoproterenol.' },
          { p: 'The rate went up in 15 of 20 tissues. A few pairs like that one pull the mean change to almost nothing.' },
          { p: 'A median would show the rise. Choosing it after seeing the data is exactly what the freeze exists to stop, so the verdict stays “not detected”, with the cause written up next to it.' },
          { more: 'The one correction after the freeze', blocks: [
            { p: 'The dataset’s pair numbers restart in each experiment, so “pair 1” named several different tissues. Pairs are now identified by experiment and pair number, and each drug is compared only with its own experiment’s baseline.' },
            { p: 'The correction is disclosed. No setting or prediction changed.' }
          ] }
        ]
      },
      {
        id: 'results', title: 'Results',
        line: 'One drug weakened all 20 tissues, as predicted. One was a miss.',
        blocks: [
          { diagram: 'public/assets/diagrams/sketches/pulse-map-4.svg', sketch: true,
            alt: 'A slow trace with five beats in twenty seconds lies above a ruler. A reading line has swept along it, leaving a tally mark over each peak. The fourth beat has a double top, so it got two marks, and the extra one is coloured.',
            caption: 'One beat with a double top gets counted twice.' },
          { table: {
              head: ['Drug', 'Prediction', 'Change (95% CI)', 'Verdict'],
              rows: [
                ['Mavacamten', 'Amplitude down', '−65% (−71% to −59%)', 'Confirmed, down in 20 of 20'],
                ['Mavacamten', 'Contraction velocity down', '−64% (−67% to −60%)', 'Confirmed'],
                ['Isoproterenol', 'Beat rate up', '+3% (−14% to +19%)', 'Not detected']
              ] },
            caption: '20 tissues per drug, each against its own baseline.' },
          { p: 'Mavacamten keeps the heart’s myosin from pulling on actin, so the tissue squeezes less hard. It did in every one of the 20.' },
          { p: 'This is an open analysis tool. It does not predict drug safety in people.' },
          { more: 'The changes I did not predict', blocks: [
            { table: {
                head: ['Drug', 'Tissues', 'Change (95% CI)', 'Verdict'],
                rows: [
                  ['Endothelin-1', '24', 'Rate +66% (+37% to +100%)', 'Exploratory'],
                  ['Endothelin-1', '25', 'Amplitude −8% (−14% to −1%)', 'Exploratory']
                ] },
              caption: 'results/drug_effects.csv, which holds the table above too: paired log ratios over tissues, shown here as percentage changes. tests/test_stats.py rebuilds it from results/drug_movies.csv.' },
            { p: 'Mavacamten’s beat rate was not a prediction either. It rose a little (median 23 to 28 bpm) and is left untested.' }
          ] },
          { more: 'Why the older flow method stayed', blocks: [
            { table: {
                head: ['Measure (median of 108 videos)', 'Farnebäck', 'RAFT-small'],
                rows: [
                  ['Beat detection (F1)', '1.0', '1.0'],
                  ['Amplitude error', '5.0%', '45.2%'],
                  ['Contraction duration error', '3.9 ms', '49.4 ms'],
                  ['Time-to-peak error', '13.9 ms', '9.2 ms']
                ] },
              caption: 'results/synthetic_overall.csv: synthetic videos with known truth, 3 noise levels × 3 drift speeds × 3 frame rates × 4 rhythms, each measured by both methods.' },
            { p: 'Both found the beats in the median video, though 15 of the 108 had at least one beat missed by each. RAFT-small was closer on time to peak but got the size of the squeeze badly wrong, so Farnebäck stayed the primary method.' }
          ] },
          { more: 'What I don’t report as a result', blocks: [
            { p: 'The irregular-rhythm flag wrongly fired on about 1 in 4 regular synthetic videos.' },
            { p: 'No public videos of arrhythmia-causing drugs were available, so arrhythmia detection is tested only on synthetic rhythms.' }
          ] }
        ]
      }
    ],

    closing: {
      line: 'Next time I would seal a sturdier test.',
      blocks: [
        { list: [
          '**Freeze a statistic that can take an outlier.** Tissues with a handful of beats were always going to throw some, and a median chosen before the data would have been allowed to see isoproterenol’s rise.',
          '**Give beats a minimum size.** A still video still yields tiny “beats”; a test records it, but the next version should refuse them outright.',
          '**Keep the frames larger.** The drug movies were shrunk from 450×1900 to 121×512 pixels for speed, which may blur sarcomere detail.',
          '**Test on the kind of video it will meet.** The drug movies are fluorescence and the only brightfield evidence is one recording, so a second brightfield set would say more than any synthetic sweep.'
        ] }
      ]
    },

    sources: [
      ['Repo', 'github.com/akshayaa-403/pulse-map: pulsemap/, notebooks/pulse-map.ipynb, tests/; results page at akshayaa-403.github.io/pulse-map.'],
      ['Freeze', 'results/prereg/preregistration.json and download_log.jsonl; SHA-256 9c1ca7b1…, checked by tests/test_config.py.'],
      ['Drug study', 'results/drug_effects.csv and drug_movies.csv (130 movies); SarcGraph-2DMB, Harvard Dataverse, doi:10.7910/DVN/GHMKWJ, CC BY 4.0.'],
      ['Synthetic sweep', 'results/synthetic_sweep.csv (108 videos per method) and synthetic_overall.csv.'],
      ['Limits', 'README.md, “Limits”, and results/summary.md, “Known gaps”.']
    ]
  });
})();
