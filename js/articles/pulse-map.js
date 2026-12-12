/* Pulse Map — case study. Every figure here comes from the pulse-map repo
   (github.com/akshayaa-403/pulse-map): README.md and results/. */
(function () {
  'use strict';

  Article.register('pulse-map', {
    form: 'pipeline',
    dek: 'A tool that measures how hard and how fast heart cells in a dish beat, from video, tested against predictions written down before the drug movies were downloaded. Mavacamten cut contraction amplitude by **65%**, in **all 20** tissues, as predicted; isoproterenol’s predicted rise in beat rate was **not detected**, and is reported as a miss.',

    chapters: [
      {
        id: 'problem', title: 'The problem',
        blocks: [
          { p: 'Heart muscle grown from human stem cells beats in a dish. Film it, and a drug that weakens the heartbeat should show up as a smaller squeeze, in human cells, before any animal or human testing. That needs a measure of each beat from ordinary video: how often, how far, how fast.' },
          { p: 'It also needs honesty about when the measure was chosen. With a few dozen tissues and a dozen settings, it is easy to tune until a drug shows the effect you hoped for. I wanted the settings and the predictions fixed before I saw a single drug movie, and a record that proves it.' }
        ]
      },
      {
        id: 'built', title: 'What I built',
        blocks: [
          { h: 'A trace from every video' },
          { p: 'Heart cells beat, then rest. The frames that change least over a 0.2-second window are the resting ones. Every frame is compared with the most recent resting frame by dense optical flow, which says how far each pixel moved. Stage drift moves the whole picture together while a contraction is local, so each frame’s median motion is subtracted. The mean of what remains, minus a slow rolling-minimum baseline, is the contraction trace.' },
          { p: 'Peaks of the trace are beats. Their timing gives the rate and rhythm; their shape gives amplitude, contraction duration, time to peak, time to 90% relaxed, and peak contraction and relaxation velocity. The flow is Farnebäck’s method through OpenCV, or RAFT-small, a learned method, through torchvision.' },
          { h: 'A freeze before the data' },
          { p: 'The study ran in a Colab notebook. Before any drug movie was downloaded, it wrote every analysis setting, the predictions and the statistics plan to `preregistration.json`, with a SHA-256 fingerprint and a timestamp. Isoproterenol should raise the beat rate. Mavacamten should lower contraction amplitude. Endothelin-1 was exploratory, with no prediction. Tuning was allowed only on synthetic videos, one public brightfield recording and one baseline movie.' },
          { p: 'Every download went into a log with its time. The freeze is stamped 11:55:17 UTC; the first drug archive arrived at 11:59:35. A test reads the log and fails if any drug file came before the freeze, and the drug step refuses to run if the settings differ from the frozen ones.' },
          { h: 'Statistics on tissues, not movies' },
          { p: 'The 130 movies come from the public SarcGraph-2DMB dataset: 65 baseline, 20 isoproterenol, 20 mavacamten, 25 endothelin-1. The unit is the tissue. Each drug is compared with the same tissue’s own baseline as a log ratio, averaged over tissues, with a 95% bootstrap interval from 10,000 resamples. A prediction counts as confirmed only if the whole interval lies on the predicted side.' },
          { h: 'A package that cannot drift from the notebook' },
          { p: 'The notebook is the record of what ran. The `pulsemap` package is the same code split into modules, with a command line. A test runs the notebook’s own function cells and checks they give the package’s numbers, another rebuilds the drug table from the per-movie rows, and CI runs them on every push without any dataset or GPU. A static page on GitHub Pages shows the results.' }
        ]
      },
      {
        id: 'hard', title: 'The hard part',
        blocks: [
          { p: 'Living with a frozen verdict. These tissues beat slowly, about 5 times in 20 seconds, so one miscounted beat moves the rate a lot. In a few baseline movies, irregular beating or a peak counted twice inflates it: one baseline reads 82 bpm against 26 bpm after isoproterenol. Rate went up in 15 of 20 tissues, but those few pairs pull the mean change to almost nothing.' },
          { p: 'A median-based analysis would show the rise. Choosing it after seeing the data is exactly what the freeze exists to stop, so the verdict stays “not detected”. The cause is written up next to it instead.' },
          { p: 'The data needed one correction after the freeze, and it is disclosed. The dataset’s pair numbers restart in each experiment, so “pair 1” named several different tissues. Pairs are now identified by experiment and pair number, and each drug is compared only with its own experiment’s baseline. No setting or prediction changed.' }
        ]
      },
      {
        id: 'results', title: 'Results',
        blocks: [
          { table: {
              head: ['Drug', 'Prediction', 'Tissues', 'Change (95% CI)', 'Verdict'],
              rows: [
                ['Mavacamten', 'Amplitude down', '20', '−65% (−71% to −59%)', 'Confirmed, down in 20 of 20'],
                ['Mavacamten', 'Contraction velocity down', '20', '−64% (−67% to −60%)', 'Confirmed'],
                ['Isoproterenol', 'Beat rate up', '20', '+3% (−14% to +19%)', 'Not detected'],
                ['Endothelin-1', 'None', '24', 'Rate +66% (+37% to +100%)', 'Exploratory'],
                ['Endothelin-1', 'None', '25', 'Amplitude −8% (−14% to −1%)', 'Exploratory']
              ] },
            caption: 'results/drug_effects.csv: paired log ratios over tissues, shown here as percentage changes. tests/test_stats.py rebuilds the table from results/drug_movies.csv.' },
          { p: 'Mavacamten keeps the heart’s myosin from pulling on actin, so the tissue squeezes less hard, and it did in every one of the 20 tissues. Its beat rate was not a prediction; it rose a little (median 23 to 28 bpm) and is left untested.' },
          { table: {
              head: ['Measure (median of 108 videos)', 'Farnebäck', 'RAFT-small'],
              rows: [
                ['Beat detection (F1)', '1.0', '1.0'],
                ['Amplitude error', '5.0%', '45.2%'],
                ['Contraction duration error', '3.9 ms', '49.4 ms'],
                ['Time-to-peak error', '13.9 ms', '9.2 ms']
              ] },
            caption: 'results/synthetic_overall.csv: synthetic videos with known truth, 3 noise levels × 3 drift speeds × 3 frame rates × 4 rhythms, each measured by both methods.' },
          { p: 'The classical method won where it counts for a drug study. Both found the beats in the median video, though 15 of the 108 had at least one beat missed by each. RAFT-small was closer on time to peak but got the size of the squeeze badly wrong, so Farnebäck stayed the primary method.' },
          { p: 'Two parts are not reported as results. The irregular-rhythm flag wrongly fired on about 1 in 4 regular synthetic videos. And no public videos of arrhythmia-causing drugs were available, so arrhythmia detection is tested only on synthetic rhythms. This is an open analysis tool; it does not predict drug safety in people.' }
        ]
      }
    ],

    closing: {
      blocks: [
        { p: '**Freeze a robust statistic, not only the obvious one.** Slow tissues with a handful of beats each were always going to throw outliers. A median-based rate, chosen before the data, would have been allowed to see isoproterenol’s rise.' },
        { p: '**Give beats an absolute floor.** A beat is a peak large relative to its own recording, so a still video still yields tiny “beats”. Their size gives them away, and a test records it, but the next version should refuse them outright.' },
        { p: '**Keep the frames larger.** The drug movies were shrunk from 450×1900 to 121×512 pixels for speed, which may blur sarcomere detail.' },
        { p: '**Test on the kind of video it will meet.** The drug movies are fluorescence, and the only brightfield evidence is a single recording. A second brightfield set would say more than any synthetic sweep.' }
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
