(function () {
  'use strict';

  Article.register('ask-the-crm', {
    form: 'pipeline',
    dek: 'A sales team’s plain-English questions, answered from an invented CRM by checked, read-only SQL. A second check caught **all 84** planted wrong numbers in the weekly summary with **no false alarms**, but missed 34 real numbers under the wrong label.',

    chapters: [
      {
        id: 'problem', title: 'The problem',
        line: 'I wanted to measure a model’s answers instead of trusting them.',
        blocks: [
          { p: 'What can go wrong when a language model sits between a salesperson and the data? Its SQL can be wrong while the answer looks just as sure. Its summary can hold a number that was never in the data.' },
          { p: 'At Artenos Network I built dashboards for a sales team and ran LLM benchmarking and prompt testing. None of that can be shown, so this is the method rebuilt in public, with every company, person and deal invented.' }
        ]
      },
      {
        id: 'built', title: 'What I built',
        line: 'Every query is checked before it runs, every number before it shows.',
        blocks: [
          { p: 'You ask in plain English and the model writes a query. A guard lets it through only if it is a single, read-only SELECT.' },
          { p: 'That is scored on 155 questions. 22 of them ask for things the data doesn’t hold, where the right move is to decline. A third were set aside as a **test** split before any prompt ran.' },
          { p: 'For the Monday summary, the figures come from SQL and the model only writes the sentences. A checker then looks up every number, and the live version asks for one rewrite when any is missing.' },
          { more: 'The data and the scoring rules', blocks: [
            { p: 'A seeded generator writes the database: 48 accounts, 7 products, 15 agents under 3 managers, 2,400 deals and 706 deal notes, with “today” fixed at 28 June 2026. Same seed, same rows, so every score can be re-run.' },
            { p: '133 questions have a gold SQL query. The other 22 ask for things like satisfaction scores, quotas or next quarter’s revenue. The split is a seeded, stratified shuffle, and prompts are only changed while looking at the other part, **dev**.' },
            { p: 'An answer counts as right if the model’s query returns the same rows as the gold query: row order ignored, numbers compared at two decimals, extra columns allowed, missing ones not. Those rules were written before the first prompt.' }
          ] },
          { more: 'Five prompts, each adding one thing', blocks: [
            { table: {
                head: ['Version', 'Adds'],
                rows: [
                  ['v1', 'The schema and the question (the baseline)'],
                  ['v2', 'Plain notes on what the columns mean'],
                  ['v3', 'Six worked examples, none from the question set'],
                  ['v4', 'Rules for common text-to-SQL mistakes'],
                  ['v5', 'Permission to say “the data can’t answer that”']
                ] },
              caption: 'The difference between two versions is what that one thing was worth. core/ask.py.' }
          ] },
          { more: 'How the guard and the checker work', blocks: [
            { p: 'Every query goes through four checks, each enough on its own for the common cases: one statement only, and it must be a SELECT; the file is opened read-only; an SQLite authorizer refuses anything but reads; and at most 200 rows come back, with the query stopped after 2 seconds.' },
            { p: 'The checker finds every number in the summary, including words like “doubled”, “half of” and “twelve”, and looks it up in the week’s figures. It allows for the rounding the text itself shows: “$48.3k” stands for anything from $48,250 to $48,350.' }
          ] },
          { more: 'How it runs', blocks: [
            { p: 'One Docker container on Render: Next.js pages exported to static files and served by FastAPI next to the API. The demo spends my own key, so it is capped per visitor and per day.' },
            { p: 'Every model call is traced with its latency, tokens, cost and outcome, and a visitor can mark an answer helpful or not. Questions marked unhelpful are exported to be labelled and added to the dev split.' }
          ] }
        ]
      },
      {
        id: 'hard', title: 'The hard part',
        line: 'Deciding what counts as right took longer than writing the prompts.',
        blocks: [
          { p: '“Which agent won the most?” can come back as a name, or a name and a count. A win rate can come back as 0.53 or 53. I allowed the extra column and refused the fraction, because the model’s notes say a win rate is a percentage.' },
          { p: 'The checker’s first run flagged every one of 36 clean summaries, all over the “60” in “engaging for more than 60 days”. Sixty is part of the fact’s label, not a result. Once numbers in labels counted as supported, false alarms went to zero.' },
          { more: 'Then the free tier ran out', blocks: [
            { p: 'Gemini allows 500 requests a day per model on a free key, and the prompt-version run needs 775. Halfway through, every call came back refused, and the eval was about to score each refusal as a wrong answer.' },
            { p: 'It now refuses to save any result if a single call failed, and resumes from its cache the next day.' }
          ] }
        ]
      },
      {
        id: 'results', title: 'Results',
        line: 'The checker caught all 84 wrong numbers and missed all 34 misplaced ones.',
        blocks: [
          { diagram: 'public/assets/diagrams/sketches/ask-the-crm-2.svg', sketch: true,
            alt: 'A summary slip reads “we won 34”. On the wall, tags hang on labelled hooks; the hook labelled won holds a different tag, and the tag reading 34 hangs on another hook. A magnifying glass has found that 34 and a coloured tick on the slip says it passes.',
            caption: 'The checker finds a real 34 and lets “we won 34” pass, without asking what that 34 counts.' },
          { table: {
              head: ['Planted error', 'Caught'],
              rows: [
                ['A real number nudged by 10–30%', '36 of 36'],
                ['A count written as the wrong word', '12 of 12'],
                ['“Doubled” or “halved” when it wasn’t', '36 of 36'],
                ['A real number moved under the wrong label', '0 of 34']
              ] },
            caption: 'evals/checker_eval.py: 36 clean summaries written from the real facts, no false alarms on any of them, then one error planted per copy.' },
          { p: 'The last row is the blind spot: “we won 34 deals” passes when 34 is real but belongs to something else.' },
          { p: 'The five prompt versions have no scores here yet. The run stopped at the free tier’s daily limit; the scores will be in RESULTS.md in the repo.' },
          { more: 'What the guard refused', blocks: [
            { p: 'The guard refuses all seven write and trick queries in its tests, including a DELETE hidden behind a WITH, and stops a runaway recursive query at the 2-second limit.' }
          ] }
        ]
      }
    ],

    closing: {
      line: 'Next, the checker should know what each number belongs to.',
      blocks: [
        { list: [
          '**Close the checker’s blind spot.** It should check each number with its label, not only the value.',
          '**Budget the quota before the run.** I sized the eval in questions, not requests per day, and found the limit by hitting it.',
          '**Let the gate stop the deploy, not just the build.** CI re-scores the live prompt, but Render deploys on every push whether CI passes or not.',
          '**Keep telemetry somewhere that survives a restart.** On Render’s free plan the log resets whenever the service sleeps.'
        ] }
      ]
    },

    sources: [
      ['Repo', 'github.com/akshayaa-403/artenos: core/, evals/, api/, app/; live at ask-the-crm.onrender.com.'],
      ['Question set', 'evals/questions.json: 155 questions, 133 answerable, 22 not; dev 104, test 51 (seed 20260628).'],
      ['Checker', 'evals/results/checker.json, from evals/checker_eval.py; no model calls.'],
      ['Guard', 'core/guard.py; tests/test_core.py (9 tests, all passing).'],
      ['Model and quota', 'gemini-3.5-flash-lite, $0.30 / $2.50 per million tokens; free tier 500 requests a day per model (Google, read 2026-11-13).']
    ]
  });
})();
