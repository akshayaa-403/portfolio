(function () {
  'use strict';

  Article.register('wikipedia-summarizer', {
    form: 'pipeline',
    dek: 'Four classic summarisers run on any Wikipedia article in your browser, each scored against the summary its editors wrote. On Penguin the best, MMR, reaches ROUGE-1 **0.400** against a human ceiling of **0.709**, or **56%**. Across three articles the winner changes.',

    chapters: [
      {
        id: 'problem', title: 'The problem',
        line: 'Most summariser demos look fine. Are they any good?',
        blocks: [
          { p: 'You read the summary, it looks fine, and you have no idea whether it is good. Putting a second algorithm beside it only tells you which of the two is less bad.' },
          { p: 'Wikipedia already has what those demos are missing. Every article opens with a lead section: a summary of the rest, written and argued over by people. If the algorithms only see the body, the lead becomes an answer key.' }
        ]
      },
      {
        id: 'built', title: 'What I built',
        line: 'I let Wikipedia’s editors hold the answer key.',
        blocks: [
          { diagram: 'public/assets/diagrams/sketches/wikipedia-summarizer-4.svg', sketch: true,
            alt: 'Sentence strips drop one by one into a tray that holds 150 words. The third strip carries the same coloured mark as the first one already inside, so it bounces off and lies outside the tray, while different sentences fill the tray instead.',
            caption: 'A sentence that repeats one already in bounces out.' },
          { p: 'Type an article’s name. The page sets the lead aside, and four algorithms each pick whole sentences from the body until they reach **150 words**.' },
          { p: 'Then it counts how much each summary overlaps with the lead, a score called ROUGE. A score of 0.4 means little on its own, so the lead, cut to the same 150 words, is scored too. That is the human ceiling: what a person achieves writing to the same brief.' },
          { p: 'All of it runs in the browser tab, from static files on GitHub Pages.' },
          { more: 'How each algorithm chooses', blocks: [
            { list: [
                '**TextRank** runs PageRank on a graph of sentence similarities. A sentence ranks high when it resembles other high-ranking sentences: what the article keeps coming back to.',
                '**LSA** breaks the term-sentence matrix into a few latent topics with a truncated SVD (four, by power iteration) and favours sentences that load strongly on the main ones.',
                '**Luhn**, from 1958, marks the most frequent content words as significant and scores each sentence by its densest cluster of them, so key words close together count for more than key words scattered.',
                '**MMR** (Maximal Marginal Relevance) picks one sentence at a time, trading relevance to the whole article against similarity to what it has already picked.'
              ] },
            { p: 'I chose them because they fail in different ways. The first three score every sentence on its own, so all three can return several sentences that say the same thing. MMR pays a penalty for that at every step.' },
            { p: 'All four share the same sentence split, stopword list and TF-IDF weights, computed once per article. So when one beats another, it is because it chose differently, not because it tokenised differently. The picks go back in the article’s order so the summary reads as prose.' }
          ] },
          { more: 'How ROUGE counts', blocks: [
            { p: 'ROUGE-1 asks how many of the words in the summary also appear in the reference, and how many of the reference’s words the summary found; the F-measure balances the two. ROUGE-2 does the same with pairs of words, and ROUGE-L with the longest run of words the two share in order.' },
            { tex: '\\text{ROUGE-N}_{F} = \\frac{2PR}{P + R}' },
            { tex: 'P = \\frac{\\text{matching n-grams}}{\\text{n-grams in summary}}, \\quad R = \\frac{\\text{matching n-grams}}{\\text{n-grams in reference}}', caption: 'Each matching n-gram counts at most as often as it appears in the reference. The reference is the article’s lead section.' },
            { p: 'Words are lowercased and roughly stemmed first, so “penguins” matches “penguin”.' }
          ] },
          { more: 'What the page fetches and draws', blocks: [
            { p: 'There is no build step, no bundler and no runtime dependency. The page fetches an article’s plain text from the MediaWiki API, splits off the lead, drops link-list sections such as References and See also, and keeps the rest as the body to summarise.' },
            { p: 'Every search redraws six hand-written SVG charts: the ROUGE scores with the ceiling as a dashed rule, rank by metric, coverage against self-repetition, sentence overlap between methods, how many of the article’s top 20 TF-IDF terms each summary keeps, and where in the article each method picks from. Each answers something ROUGE alone can’t.' }
          ] }
        ]
      },
      {
        id: 'hard', title: 'The hard part',
        line: 'Different algorithms kept handing me the same summary.',
        blocks: [
          { diagram: 'public/assets/diagrams/sketches/wikipedia-summarizer-3.svg', sketch: true,
            alt: 'An article page lies under two stencil cards, one tabbed TextRank and one tabbed centroid. Each card has windows cut where its method picked a sentence. Laid one on the other, every window lines up, so the same four coloured sentences show through: the two methods chose the same summary.',
            caption: 'TextRank and the centroid cut identical windows, so they picked the same summary.' },
          { p: 'My first third method was a TF-IDF centroid: closeness to the article’s average sentence. On Penguin it returned the very same summary as TextRank. I replaced it with LSA, which asks which sentences stand for the article’s separate topics.' },
          { p: 'MMR did it too. With its main setting at 0.7 or 0.9, on Roman Empire it picked exactly TextRank’s sentences. At **0.5** it starts to choose for itself.' },
          { p: 'Then the summaries had to read as summaries. India’s opened with “The sultanate was to control much of North India”, a sultanate it had never introduced. 11 of 20 opened by pointing back at something missing, so now a sentence like that can sit anywhere but first.' },
          { more: 'How close the twins were', blocks: [
            { p: 'Across three articles the centroid’s scores correlated with TextRank’s at r = 0.993 to 0.999. Both were really asking the same question.' },
            { p: 'MMR’s setting is λ, its weight between relevance and redundancy. At 0.5 the overlap with TextRank drops to 0.33 and the penalty starts to change what it picks. Even then, TF-IDF similarity missed sentences a reader would call near-identical, so MMR also checks plain word overlap and takes the harsher of the two.' }
          ] },
          { more: 'Cleaning up the text first', blocks: [
            { p: 'Section headings fused onto the next sentence once whitespace collapsed (“Etymology and definition The origin of the word jazz…”), 60 times in Jazz alone. Formulas arrived as `{\\displaystyle …}`, which made “displaystyle” a key term on any maths article. Both are stripped before anything is counted.' },
            { p: 'The openings that pointed back began with a word like “The”, “It” or “However”. When one would come first, the next-ranked sentence takes the slot.' }
          ] }
        ]
      },
      {
        id: 'results', title: 'Results',
        line: 'No algorithm wins every time, and none comes close to the editors.',
        blocks: [
          { diagram: 'public/assets/diagrams/sketches/wikipedia-summarizer.svg', sketch: true,
            alt: 'Five paper strips hang from a line, each as long as a summary’s score. Four are summaries made by algorithms, and the longest of those four is coloured. The fifth, the editors’ own summary, is solid and longer than all of them. When the article beside them changes, the strips change length and a different algorithm wins, but the editors’ strip stays the longest.',
            caption: 'Change the article and the winner changes; the editors stay ahead.' },
          { table: {
              head: ['Article', 'Human ceiling', 'TextRank', 'LSA', 'Luhn', 'MMR'],
              rows: [
                ['Penguin', '0.709', '0.393', '0.305', '0.263', '**0.400**'],
                ['Black hole', '0.474', '0.314', '0.269', '0.204', '**0.317**'],
                ['Roman Empire', '0.380', '**0.255**', '0.222', '0.181', '0.188']
              ] },
            caption: 'ROUGE-1 F-measure against each article’s lead, all summaries cut to 150 words. From the repo’s README.' },
          { p: 'MMR goes from first on Penguin to second-last on Roman Empire. One headline number on one article would have crowned the wrong method.' },
          { p: 'The best algorithm reaches 56% to 67% of the human ceiling. The ceiling moves too, because a long lead cut to 150 words leaves more of the reference unmatched.' },
          { p: 'ROUGE measures overlap, not truth. A summary that borrows the lead’s words scores well even if it says something wrong, which is why the page shows more than the score.' },
          { more: 'How fast it is, and how it is tested', blocks: [
            { p: 'Everything after the fetch, four summaries, their scores and six charts, takes about 60 ms on a 4,300-word article.' },
            { p: 'A Playwright suite of 33 checks drives the real page against the live Wikipedia API on every push to main: four distinct summaries, scores that change with the article, every chart drawn, no summary opening on a dangling sentence, both themes.' }
          ] }
        ]
      }
    ],

    closing: {
      line: 'Three articles show the winner changes. They can’t show how often.',
      blocks: [
        { list: [
          '**Score more articles.** A few dozen across subjects would turn “it depends” into a pattern.',
          '**Keep the benchmark in the repo.** The results table lives in the README with no script behind it, so a small one that reruns the articles would let anyone check the numbers and catch them going stale.',
          '**Freeze the articles I score on.** The page and the tests fetch Wikipedia live, so only a dated copy of each article would make the numbers repeatable.',
          '**Use a reference stemmer.** The browser ROUGE approximates the Porter stemmer, so its figures are close to the standard package’s but not identical.'
        ] }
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
