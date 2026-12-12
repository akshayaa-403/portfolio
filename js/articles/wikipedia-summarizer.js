/* Wikipedia Summarizer — case study. Every figure here comes from the repo
   (github.com/akshayaa-403/Wikipedia-Summarizer) at 554d7e2: its README,
   docs/js/summarizers.js, docs/js/wiki.js and tests/e2e/browser_check.mjs. */
(function () {
  'use strict';

  Article.register('wikipedia-summarizer', {
    form: 'pipeline',
    dek: 'Four classic summarisers run on any Wikipedia article in the browser, each scored against the summary the article’s own editors wrote. On Penguin the best of them, MMR, reaches ROUGE-1 **0.400** against a human ceiling of **0.709**: **56%** of what a person gets on the same 150-word budget. Across three articles the winner changes.',

    chapters: [
      {
        id: 'problem', title: 'The problem',
        blocks: [
          { p: 'Most summarisation demos show one algorithm’s output and stop. You read it, it looks fine, and you have no idea whether it is good. Putting two algorithms side by side only tells you which of the two is less bad.' },
          { p: 'Wikipedia already has the thing those demos are missing. Every article opens with a lead section: a summary of the rest, written and argued over by people. If the algorithms only see the body, the lead becomes an answer key, and every article becomes a test.' }
        ]
      },
      {
        id: 'built', title: 'What I built',
        blocks: [
          { h: 'A page with nothing behind it' },
          { p: 'The app is static files on GitHub Pages: no build step, no bundler, no runtime dependencies. You type an article’s name, the page fetches its plain text from the MediaWiki API, splits off the lead, drops link-list sections such as References and See also, and keeps the rest as the body to summarise.' },
          { h: 'One preprocessing pass, four ways to choose' },
          { p: 'All four algorithms share the same sentence split, stopword list and TF-IDF weights, computed once per article. So when one beats another, it is because it chose differently, not because it tokenised differently. Each picks whole sentences from the body until it reaches **150 words**, then puts them back in the article’s order so the summary reads as prose.' },
          { list: [
              '**TextRank** runs PageRank on a graph of sentence similarities. A sentence ranks high when it resembles other high-ranking sentences: what the article keeps coming back to.',
              '**LSA** breaks the term-sentence matrix into a few latent topics with a truncated SVD (four, by power iteration) and favours sentences that load strongly on the main ones.',
              '**Luhn**, from 1958, marks the most frequent content words as significant and scores each sentence by its densest cluster of them, so key words close together count for more than key words scattered.',
              '**MMR** (Maximal Marginal Relevance) picks one sentence at a time, trading relevance to the whole article against similarity to what it has already picked. It is the only one of the four that looks back at its own choices.'
            ] },
          { p: 'I chose them because they fail in different ways. The first three score every sentence on its own, so all three can return several sentences that say the same thing. MMR pays a penalty for that at every step.' },
          { h: 'ROUGE, and a ceiling to read it against' },
          { p: 'ROUGE counts overlap. ROUGE-1 asks how many of the words in the summary also appear in the reference, and how many of the reference’s words the summary found; the F-measure balances the two. ROUGE-2 does the same with pairs of words, and ROUGE-L with the longest run of words the two share in order. Words are lowercased and roughly stemmed first, so “penguins” matches “penguin”.' },
          { tex: '\\text{ROUGE-N}_{F} = \\frac{2PR}{P + R}' },
          { tex: 'P = \\frac{\\text{matching n-grams}}{\\text{n-grams in summary}}, \\quad R = \\frac{\\text{matching n-grams}}{\\text{n-grams in reference}}', caption: 'Each matching n-gram counts at most as often as it appears in the reference. The reference is the article’s lead section.' },
          { p: 'A score of 0.4 means little on its own. So the page also scores the lead itself, cut to the same 150-word budget: what a person achieves writing to the same brief. That is the human ceiling, and every algorithm’s score is shown as a share of it.' },
          { h: 'Six charts, all drawn fresh' },
          { p: 'Every search redraws six hand-written SVG charts, no charting library: the ROUGE scores with the ceiling as a dashed rule, rank by metric, coverage against self-repetition, sentence overlap between methods, how many of the article’s top 20 TF-IDF terms each summary keeps, and where in the article each method picks from. Each answers something ROUGE alone can’t.' }
        ]
      },
      {
        id: 'hard', title: 'The hard part',
        blocks: [
          { p: 'Getting four algorithms to disagree. My first third method was a TF-IDF centroid: closeness to the article’s average sentence. Across three articles its scores correlated with TextRank’s at r = 0.993 to 0.999, and on Penguin the two returned the very same summary. Both were really asking the same question. I replaced it with LSA, which asks which sentences stand for the article’s separate topics.' },
          { p: 'MMR had the same problem from the other side. Its weight between relevance and redundancy is λ, and at 0.7 or 0.9 on Roman Empire it picked exactly TextRank’s sentences: two identical summaries under different names. At **0.5** the overlap with TextRank drops to 0.33 and the penalty starts to change what it picks. Even then, TF-IDF similarity missed sentences a reader would call near-identical, so MMR also checks plain word overlap and takes the harsher of the two.' },
          { p: 'Then the summaries had to read as summaries. Ranking alone opened the India summary with “The sultanate was to control much of North India”, fine in the article, where the sultanate was named earlier, and meaningless as a first line. 11 of 20 summaries opened on a word like “The”, “It” or “However” pointing back at something they never introduced. Now a sentence like that can sit anywhere but first, and the next-ranked sentence takes the opening slot.' },
          { p: 'The rest was cleaning Wikipedia’s plain text. Section headings fused onto the next sentence once whitespace collapsed (“Etymology and definition The origin of the word jazz…”), 60 times in Jazz alone, and formulas arrived as `{\\displaystyle …}`, which made “displaystyle” a key term on any maths article. Both are stripped before anything is counted.' }
        ]
      },
      {
        id: 'results', title: 'Results',
        blocks: [
          { table: {
              head: ['Article', 'Human ceiling', 'TextRank', 'LSA', 'Luhn', 'MMR'],
              rows: [
                ['Penguin', '0.709', '0.393', '0.305', '0.263', '**0.400**'],
                ['Black hole', '0.474', '0.314', '0.269', '0.204', '**0.317**'],
                ['Roman Empire', '0.380', '**0.255**', '0.222', '0.181', '0.188']
              ] },
            caption: 'ROUGE-1 F-measure against each article’s lead, all summaries cut to 150 words. From the repo’s README.' },
          { p: 'No single algorithm wins. MMR takes two articles and TextRank one, and MMR goes from first on Penguin to second-last on Roman Empire. That instability is the finding: one headline number on one article would have crowned the wrong method.' },
          { p: 'The best algorithm reaches 56% to 67% of the human ceiling. The ceiling itself moves too, from 0.709 on Penguin to 0.380 on Roman Empire, because a long lead cut to 150 words leaves more of the reference unmatched.' },
          { p: 'Everything after the fetch, four summaries, their scores and six charts, takes about 60 ms on a 4,300-word article, in the tab. A Playwright suite of 33 checks drives the real page against the live Wikipedia API on every push to main: four distinct summaries, scores that change with the article, every chart drawn, no summary opening on a dangling sentence, both themes.' },
          { p: 'ROUGE measures overlap, not truth. A summary that borrows the lead’s words scores well even if it says something wrong, which is why the page also shows key-term coverage, self-repetition and where each method looks.' }
        ]
      }
    ],

    closing: {
      blocks: [
        { p: '**Keep the benchmark in the repo.** The results table lives in the README, but no script or results file in the repo regenerates it. A small script that runs the three articles and writes the numbers would let anyone check them, and catch them going stale.' },
        { p: '**Freeze the articles I score on.** The page and the tests fetch Wikipedia live, so the lead and the body change whenever an editor does. Saving a dated copy of each benchmark article would make the numbers repeatable.' },
        { p: '**Score on more than three articles.** Three is enough to show the winner changes, not enough to say how often. A few dozen across subjects would turn “it depends” into a pattern.' },
        { p: '**Use a reference stemmer.** The browser ROUGE uses a light approximation of the Porter stemmer, so its figures are close to the standard package’s but not identical.' }
      ]
    },

    sources: [
      ['Repo', 'github.com/akshayaa-403/Wikipedia-Summarizer: docs/ is the site; live at akshayaa-403.github.io/Wikipedia-Summarizer.'],
      ['Results', 'README.md: ROUGE-1 for Penguin, Black hole and Roman Empire, and the 60 ms timing.'],
      ['Summarisers', 'docs/js/summarizers.js: shared TF-IDF, the four methods, the 150-word budget, the human ceiling.'],
      ['ROUGE', 'docs/js/wiki.js: MediaWiki fetch, lead/body split, ROUGE-1, -2 and -L.'],
      ['Tests', 'tests/e2e/browser_check.mjs: 33 Playwright checks, run on every push to main by .github/workflows/tests.yml.']
    ]
  });
})();
