const projects = [
  {
    "id": "quantamental-screener",
    "title": "Quantamental Screener",
    "headline": "My stock picker beat the market. Then I checked whether it was luck.",
    "tagline": "Ranks 50 large US stocks on four factors, including the news, then checks the backtest against luck.",
    "summary": "A Python and Streamlit screener that ranks the 50 largest liquid S&P 500 stocks each day on a weighted sum of four cross-sectional z-scores (12-minus-1 momentum, signed volume, volatility and VADER/TextBlob headline sentiment), then backtests the price-only ranking against SPY with a one-day signal lag, 10 bps costs and a 2,000-portfolio random-selection test. A five-page Streamlit dashboard (overview, rankings, backtest, risk, stock detail) shows every factor, a Monte Carlo Value at Risk and Expected Shortfall for today's top picks, and links each headline to its outlet.",
    "context": "Solo project",
    "role": "Solo project",
    "year": "2026",
    "group": "research",
    "tech": [
      "Python",
      "pandas",
      "NumPy",
      "yfinance",
      "NewsAPI",
      "VADER",
      "TextBlob",
      "Streamlit",
      "Plotly",
      "Redis",
      "Docker",
      "pydantic-settings",
      "pytest",
      "GitHub Actions",
      "Selenium"
    ],
    "repo": "https://github.com/akshayaa-403/quantamental-screener",
    "demo": "https://quantamental-screener.streamlit.app",
    "created": "2025-09-22",
    "updated": "2026-12-06",
    "tags": [
      ["Factor investing", "https://en.wikipedia.org/wiki/Factor_investing"],
      ["Momentum (12-1)", "https://doi.org/10.1111/j.1540-6261.1993.tb04702.x"],
      ["VADER", "https://ojs.aaai.org/index.php/ICWSM/article/view/14550"],
      ["Survivorship bias", "https://en.wikipedia.org/wiki/Survivorship_bias"]
    ],
    "glance": {
      "problem": "I wanted one ranking that weighs price signals and the news together, and a backtest honest enough to tell me when that ranking is luck.",
      "built": "A daily cross-sectional model: four factors z-scored per date, clipped to ±3 and summed with weights; a weekly backtest that trades yesterday's signal and resets to equal weight at each rebalance, at 10 bps; a 2,000-portfolio significance test; a 30% holdout; a five-page Streamlit dashboard with Monte Carlo VaR and Expected Shortfall; 104 tests.",
      "result": "Re-run on 2026-11-14 at commit 6929fef, Nov 2025 to Nov 2026: +49.4% against SPY's +13.2% and the same 50 stocks' +32.9% at equal weight, but p = 0.07 against 2,000 random portfolios. On the last 30%, held out, it lost: −8.1% against +4.4%. Most of the beat is survivorship in the universe."
    },
    "nest": [
      ["The dashboard", "A Streamlit page that ranks the 50 largest liquid S&P 500 stocks, every day."],
      ["The backtest", "Trades yesterday's ranking once a week at equal weight and 10 bps, against SPY, the whole universe and 2,000 random portfolios."],
      ["The ranking", "A weighted sum of four factors, each z-scored across the 50 stocks on every date."],
      ["The factors", "12-minus-1 momentum, signed volume, volatility, and VADER/TextBlob headline sentiment."],
      ["One z-score", "One stock, one factor, one date, clipped so it never sits more than 3 from the mean."]
    ],
    "metric": "Beat the S&P 500, not luck (+49% vs +13%, p = 0.07)",
    "screen": "public/assets/projects/quant-rankings.webp"
  },
  {
    "id": "anttodo",
    "title": "Ant Colony City Networks",
    "headline": "If ants planned a city’s rail, would it look like ours?",
    "tagline": "Three cities' rail, today and planned, against a network an ant colony designs.",
    "summary": "A static Leaflet page that draws three networks for Mumbai, Bengaluru and Delhi (current rail from OpenStreetMap, projected rail from its construction and proposed tags, and a network designed in the browser by a MAX-MIN Ant System) and scores all three on the same localities with the Tero et al. 2010 metrics: TL/MST for cost, MD/MST for efficiency, and fault tolerance. Paste a TomTom key and it adds live traffic and an India-view base map.",
    "context": "Solo project",
    "role": "Solo project",
    "year": "2026",
    "group": "research",
    "screen": "public/assets/projects/antmap-mumbai.webp",
    "tech": [
      "JavaScript",
      "Leaflet",
      "OpenStreetMap / Overpass API",
      "MAX-MIN Ant System",
      "Node.js (tests)",
      "GitHub Actions"
    ],
    "repo": "https://github.com/akshayaa-403/ant-map",
    "demo": "https://akshayaa-403.github.io/ant-map/",
    "created": "2026-04-12",
    "updated": "2026-11-30",
    "tags": [
      ["Tero et al. 2010", "https://doi.org/10.1126/science.1177894"],
      ["Max-Min Ant System", "https://doi.org/10.1016/S0167-739X(00)00043-1"],
      ["Ant colony optimization", "https://en.wikipedia.org/wiki/Ant_colony_optimization_algorithms"],
      ["Minimum spanning tree", "https://en.wikipedia.org/wiki/Minimum_spanning_tree"],
      ["Overpass API", "https://wiki.openstreetmap.org/wiki/Overpass_API"]
    ],
    "glance": {
      "problem": "Tero et al. scored a slime mould's network against Tokyo's rail on cost, efficiency and fault tolerance. I wanted that scorecard for three Indian cities, with today's rail, planned rail and a designed network all scored on the same places.",
      "built": "A static Leaflet map with three layers per city: current rail and roads and projected rail and roads from compact OpenStreetMap snapshots, and a network a MAX-MIN Ant System designs in the browser between 40 k-means localities. Trips come from a gravity model, water costs extra, links near existing bridges cross free, and 43 test assertions run in CI.",
      "result": "On the page's defaults the colony joins every locality for 1.42 to 1.54 times the minimum spanning tree's length, with mean distance 0.68 to 0.79 of the tree's (Tokyo rail: about 1.8 and 0.85). By the same served-link test, today's rail joins 22% of locality pairs in Mumbai, 4% in Bengaluru and 33% in Delhi."
    },
    "nest": [
      ["The page", "A static Leaflet map of three cities, with no build step and no backend."],
      ["One city", "Three networks on one map: current rail, projected rail and the colony's design, scored side by side."],
      ["The colony's network", "The links its ants used between 40 localities, topped up to reach them all, scored J = TL/MST + κ·MDw/MST − φ·FT."],
      ["One ant", "Walks one trip between two localities drawn from a gravity model, weighing pheromone against cost."],
      ["One pheromone value", "One number on one candidate link, held between bounds that follow the best score so far."]
    ],
    "metric": "Links every locality for about half again the minimum length (1.42–1.54× MST)"
  },
  {
    "id": "pulse-map",
    "title": "Pulse Map",
    "headline": "I wrote down what each drug would do to a heartbeat, sealed it, then measured.",
    "tagline": "Measures how fast and how hard heart cells in a dish beat, from video, and tests drugs against predictions fixed in advance.",
    "summary": "A Python package and results page that measure contraction of human stem-cell-derived heart tissue from video: dense optical flow against the latest resting frame, a drift-corrected displacement trace, and per-beat rate, amplitude, timing and velocity. Predictions and settings were frozen by SHA-256 before 130 public drug movies were downloaded; mavacamten cut contraction amplitude by 65% in all 20 tissues tested.",
    "context": "Solo project",
    "role": "Solo project",
    "year": "2026",
    "group": "research",
    "archived": true,
    "tech": ["Python", "OpenCV", "NumPy", "SciPy", "pandas", "PyTorch (RAFT)", "pytest", "GitHub Actions", "JavaScript", "Google Colab"],
    "repo": "https://github.com/akshayaa-403/pulse-map",
    "demo": "https://akshayaa-403.github.io/pulse-map/",
    "created": "2026-07-23",
    "updated": "2026-12-04",
    "tags": [
      ["Farnebäck optical flow", "https://doi.org/10.1007/3-540-45103-X_50"],
      ["RAFT", "https://arxiv.org/abs/2003.12039"],
      ["Preregistration", "https://en.wikipedia.org/wiki/Preregistration_(science)"],
      ["Mavacamten", "https://en.wikipedia.org/wiki/Mavacamten"],
      ["SarcGraph-2DMB", "https://doi.org/10.7910/DVN/GHMKWJ"]
    ],
    "glance": {
      "problem": "A drug that weakens or speeds the heartbeat should show up in human heart cells in a dish before animal or human testing. That needs a per-beat measure from ordinary video, fixed before anyone sees the drug data.",
      "built": "A Python package and CLI: dense optical flow (Farnebäck, or RAFT-small) against the most recent resting frame, median drift removed, a baseline-corrected trace, and beats with rate, amplitude, contraction and relaxation times and velocities. Paired tissue-level statistics with bootstrap CIs; a Colab notebook that froze predictions and settings by SHA-256 before downloading the drug movies; tests that check the package against the notebook; and a static results page.",
      "result": "On 130 public movies, mavacamten cut contraction amplitude by 65% (95% CI −71% to −59%) in all 20 tissues and velocity by 64%, both as predicted. Isoproterenol's predicted rise in beat rate was not detected (+3%, CI −14% to +19%) and is reported as a miss. On 108 synthetic videos the classical flow found every beat with a 5% median amplitude error; RAFT-small's was 45%."
    },
    "nest": [
      ["The study", "130 public drug movies, with predictions and settings frozen before any was downloaded."],
      ["One tissue", "Human heart cells grown in a dish, each compared with its own baseline."],
      ["One movie", "Turned into a single trace that rises each time the tissue squeezes."],
      ["One beat", "A peak in the trace: its height is the squeeze, its timing gives the rate."],
      ["One pixel", "How far it moved since the last resting frame, with stage drift taken out."]
    ],
    "metric": "Predicted drug effect confirmed in every tissue (amplitude −65%, 20 of 20)",
    "screen": "public/assets/projects/pulse-map.webp"
  },
  {
    "id": "arteza",
    "title": "Arteza",
    "headline": "The sales were already happening on WhatsApp. The paintings needed a wall.",
    "tagline": "An online gallery and shop for an original-art studio, with checkout on WhatsApp.",
    "summary": "A React storefront and portfolio for the artist Upasna: 107 original paintings across five collections, a 2027 desk calendar, online class booking, a five-question quiz that points a buyer to a collection, a journal, and a cart that ends in a WhatsApp conversation instead of a card form.",
    "context": "Client work",
    "role": "Design & build",
    "year": "2026",
    "group": "products",
    "tech": [
      "React",
      "Vite",
      "TypeScript",
      "Tailwind CSS",
      "shadcn/ui",
      "TanStack Query",
      "Supabase",
      "Cloudflare Pages"
    ],
    "repo": "https://arteza.site",
    "tags": [
      ["Conversational commerce", "https://en.wikipedia.org/wiki/Conversational_commerce"],
      ["Supabase", "https://supabase.com/docs"],
      ["shadcn/ui", "https://ui.shadcn.com"],
      ["UPI", "https://en.wikipedia.org/wiki/Unified_Payments_Interface"]
    ],
    "glance": {
      "problem": "A working painter with a catalogue spread across Instagram posts and WhatsApp threads, and no single place a buyer could see the work.",
      "built": "A React and Supabase storefront for 107 originals across five collections, with online class booking, and a cart that records the order and hands the buyer to WhatsApp, where the sales were already happening.",
      "result": "A live site the studio sells from. Commercial figures belong to the client and are not mine to publish."
    },
    "nest": [
      ["The shop", "A live React and Supabase storefront the studio sells from."],
      ["The catalogue", "107 original paintings across five collections."],
      ["The cart", "Records the order, then hands the buyer to WhatsApp, where the sales were already happening."],
      ["The order", "One row in Supabase, its paintings priced on the server, never by the browser."],
      ["One painting", "An original. There is only one of it, so it can only be sold once."]
    ],
    "metric": "Big images download once, not four times (4 → 1 per load)",
    "screen": "public/assets/projects/arteza-home-nov.webp"
  },
  {
    "id": "habita",
    "title": "Habita",
    "headline": "Time you set aside should show up where you already look.",
    "tagline": "Eisenhower matrix that writes to your real calendar.",
    "summary": "An Android task manager built on the Eisenhower Matrix. Sort tasks into four urgency-importance quadrants, then drag them onto a day timeline that writes real events into the phone’s own calendar, so time you set aside shows up wherever you already look, not only inside the app.",
    "context": "Solo project",
    "role": "Solo project",
    "year": "2026",
    "group": "products",
    "tech": [
      "JavaScript (ES6)",
      "CSS Grid",
      "SVG",
      "Capacitor",
      "Java",
      "Android CalendarContract",
      "localStorage"
    ],
    "repo": "https://github.com/akshayaa-403/Habita",
    "demo": "https://akshayaa-403.github.io/Habita/src/",
    "created": "2026-04-19",
    "updated": "2026-11-05",
    "tags": [
      ["Eisenhower Matrix", "https://en.wikipedia.org/wiki/Time_management"],
      ["Capacitor", "https://capacitorjs.com/docs"],
      [
        "Calendar Provider",
        "https://developer.android.com/guide/topics/providers/calendar-provider"
      ]
    ],
    "glance": {
      "problem": "Every task app invents its own idea of priority, and the time you set aside inside one is invisible everywhere you actually look.",
      "built": "An Android task manager on the Eisenhower matrix (four urgency/importance quadrants), with a drag-to-schedule day timeline that writes real events into the phone's own calendar.",
      "result": "Working Android app, no published APK. The browser preview runs the matrix and the day view on GitHub Pages, without calendar sync. All 18 UI checks pass; no test covers the calendar write itself."
    },
    "nest": [
      ["The app", "An Android task manager built on the Eisenhower matrix."],
      ["The matrix", "Four quadrants of urgency and importance."],
      ["The day", "A timeline you drag tasks onto."],
      ["The block", "One stretch of time, written into the phone's own calendar as a real event."],
      ["One calendar row", "A single entry in Android's CalendarContract, which every other app on the phone can already read."]
    ],
    "screen": [
      "public/assets/projects/habita-phone-matrix.webp",
      "public/assets/projects/habita-phone-tilt.webp"
    ],
    "metric": "18/18 UI checks pass"
  },
  {
    "id": "outbound-pipeline",
    "title": "Outbound Sales Pipeline",
    "headline": "Find the business, find the number, let an agent make the call.",
    "tagline": "From a Google Maps search to a salesperson’s phone: find the business, find a number, let an AI agent make the call.",
    "summary": "The outbound pipeline I built at Sygnius Digital in 2025 for a web-design studio selling to vacation-rental agencies around Miami: Google Places search for any query, a website scrape for the contacts listings leave out, Bland AI and Retell AI voice agents that hang up on voicemail and phone menus and transfer interested owners to sales, and a domain check for the email follow-up.",
    "context": "Sygnius Digital",
    "role": "AI Specialist, Sygnius Digital",
    "year": "2025",
    "group": "industry",
    "archived": true,
    "tech": [
      "Python",
      "Bland AI",
      "Retell AI",
      "Google Places API",
      "BeautifulSoup",
      "Selenium",
      "requests",
      "dnspython",
      "Hugging Face Transformers",
      "FLAN-T5",
      "DistilGPT2"
    ],
    "repo": "https://github.com/akshayaa-403/outbound-pipeline",
    "created": "2026-11-03",
    "updated": "2026-11-03",
    "tags": [
      ["Places API Text Search", "https://developers.google.com/maps/documentation/places/web-service/text-search"],
      ["Bland AI", "https://docs.bland.ai"],
      ["Retell AI", "https://docs.retellai.com"],
      ["E.164", "https://en.wikipedia.org/wiki/E.164"],
      ["SPF", "https://datatracker.ietf.org/doc/html/rfc7208"],
      ["DKIM", "https://datatracker.ietf.org/doc/html/rfc6376"],
      ["DMARC", "https://datatracker.ietf.org/doc/html/rfc7489"],
      ["FLAN-T5", "https://arxiv.org/abs/2210.11416"]
    ],
    "glance": {
      "problem": "A web-design studio wanted to sell booking websites to vacation-rental agencies, and needed someone to find the agencies and get an interested owner on the phone with a salesperson.",
      "built": "A Python pipeline: Google Places search for any query, a website scrape (BeautifulSoup, with Selenium for JavaScript-only sites) for the contacts listings leave out, Bland AI and Retell AI agents that hang up on voicemail and phone menus and transfer interested owners to sales, and a report of answer and transfer rate per prompt.",
      "result": "600+ leads from the 2025 campaign. The campaign reported a 65% answer rate, and a 12% lift in successful transfers after the agent’s tone was re-tuned; the lead lists and call records aren’t in the repo. Written as Colab notebooks in 2025, rebuilt as a tested package in 2026."
    },
    "nest": [
      ["The campaign", "Outbound calls for a web-design studio selling to vacation-rental agencies around Miami."],
      ["The pipeline", "A Places search, a website scrape, an AI voice agent and a transfer to a salesperson."],
      ["The lead list", "600+ leads in 2025; the rebuild keeps one row per business, deduplicated by Places ID."],
      ["The call", "A Bland AI or Retell AI agent that hangs up on machines and transfers anyone interested."],
      ["One phone number", "Found on the listing or the business’s own site, normalised to E.164 before anyone dials it."]
    ],
    "metric": "Filled a sales team's call list (600+ leads)",
    "screen": "public/assets/projects/outbound-readme.webp"
  },
  {
    "id": "ivy-slack-agent",
    "title": "Project IVY",
    "headline": "The ticket was one line and a screenshot. Something had to read both.",
    "tagline": "A Slack support agent that reads screenshots and files its own tickets.",
    "summary": "An AI IT-support agent living in Slack DMs: AWS Lex V2 for intent, then a local knowledge base and an LLM (Claude on Bedrock by default) for what Lex cannot answer, Textract OCR over pasted screenshots, and a capacity-aware dispatcher that assigns the Jira ticket to whichever human is actually on shift and has room.",
    "context": "InnovyQ",
    "role": "DevOps Engineer, InnovyQ Solutions",
    "year": "2026",
    "group": "industry",
    "archived": true,
    "screen": "public/assets/projects/ivy-timesheet-card.webp",
    "tech": [
      "Python",
      "AWS Lambda",
      "SQS",
      "DynamoDB",
      "Lex V2",
      "Bedrock (Claude)",
      "Gemini",
      "Textract",
      "PaddleOCR",
      "Docker",
      "EventBridge Scheduler",
      "Jira API"
    ],
    "repo": "https://github.com/akshayaa-403/o3_slack_bot/tree/update",
    "created": "2026-07-16",
    "updated": "2026-08-10",
    "tags": [
      ["AWS Lex V2", "https://docs.aws.amazon.com/lexv2/latest/dg/what-is.html"],
      [
        "Amazon Bedrock",
        "https://docs.aws.amazon.com/bedrock/latest/userguide/what-is-bedrock.html"
      ],
      [
        "DynamoDB conditional writes",
        "https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/WorkingWithItems.html#WorkingWithItems.ConditionalUpdate"
      ],
      ["Slack Events API", "https://api.slack.com/apis/events-api"]
    ],
    "glance": {
      "problem": "An internal IT helpdesk where many tickets arrive as a Slack message and a screenshot, and a human has to read both before anything happens.",
      "built": "The escalation ladder of a Slack support agent on AWS: Lex V2 first, then a local knowledge base, then an LLM, then a person, each a button the user presses. Also the OCR benchmark for pasted screenshots, and a loop that turns resolved Jira tickets into new Lex intents.",
      "result": "Four OCR engines benchmarked on five synthetic screenshots against hand-typed ground truth: Mistral OCR 100%, Textract 99.9%, PaddleOCR 98.9%, EasyOCR 97.4% character accuracy. PaddleOCR was packaged for Lambda; IVY reads screenshots with Textract."
    },
    "nest": [
      ["The Slack DM", "Where an IT ticket arrives, often as a message and a screenshot."],
      ["The pipeline", "API Gateway to Lambda to SQS to Lex V2, with session state per issue in DynamoDB."],
      ["The fallback", "A local knowledge base, then an LLM (Claude on Bedrock by default), for whatever Lex cannot answer."],
      ["The screenshot", "Read by OCR. Four engines were benchmarked; IVY uses Textract."],
      ["One ticket", "One Jira ticket, assigned to whichever human is on shift and has room."]
    ],
    "metric": "Screenshot readers tested head to head (4 OCR engines)"
  },
  {
    "id": "ask-the-crm",
    "title": "Ask the CRM",
    "headline": "A model can sound sure of a number and still be wrong.",
    "tagline": "Plain-English sales questions, answered from a CRM by checked, read-only SQL.",
    "summary": "A public rebuild, on invented data, of the methods behind my Artenos work: a sales team's questions become SQL over a synthetic CRM, five prompt versions are scored on a fixed question set, a Monday summary has every number checked against the data, and the whole thing runs live with telemetry.",
    "context": "Public rebuild of Artenos work",
    "role": "Solo project",
    "year": "2026",
    "group": "industry",
    "archived": true,
    "tech": ["Python", "SQLite", "Gemini API", "FastAPI", "Next.js", "TypeScript", "Docker", "Render", "GitHub Actions"],
    "repo": "https://github.com/akshayaa-403/artenos",
    "demo": "https://ask-the-crm.onrender.com",
    "created": "2026-11-13",
    "updated": "2026-11-13",
    "tags": [
      ["Text-to-SQL", "https://en.wikipedia.org/wiki/Natural-language_user_interface"],
      ["McNemar's test", "https://en.wikipedia.org/wiki/McNemar%27s_test"],
      ["Prompt injection", "https://en.wikipedia.org/wiki/Prompt_injection"]
    ],
    "glance": {
      "problem": "Sales questions come in plain English and the answers sit in SQL. A model that writes the SQL can be confidently wrong, and a model that writes the summary can invent numbers.",
      "built": "A seeded synthetic CRM; 155 questions with a test split frozen before the first prompt; five prompt versions, each adding one thing; a read-only SQL guard; a Monday summary whose numbers are checked against the data; and a live app on Render that traces every request.",
      "result": "The number checker raised no false alarms on 36 clean summaries and caught all 84 planted wrong numbers; the 34 real numbers moved under the wrong label got through, which is its known blind spot."
    },
    "nest": [
      ["The app", "Next.js over FastAPI in one Docker container, live on Render."],
      ["The answer", "The query, the rows it returned and one plain sentence, or \"the data can't answer that\"."],
      ["The query", "One read-only SELECT, at most 200 rows, stopped after 2 seconds."],
      ["The prompt", "Five versions, each scored on the same 155 questions."],
      ["One number", "Every number in the summary, looked up in the week's figures before it is shown."]
    ],
    "metric": "Caught all 84 planted wrong numbers, no false alarms",
    "screen": "public/assets/projects/crm-ask.webp"
  },
  {
    "id": "wikipedia-summarizer",
    "title": "Wikipedia Summarizer",
    "headline": "Four algorithms sum up an article. Its editors already had.",
    "tagline": "Four algorithms, one article, scored against the humans who wrote it.",
    "summary": "A static, dependency-free browser app that summarises any Wikipedia article four ways at once and scores each result with ROUGE against the article's own lead section, the summary Wikipedia's editors wrote, so the algorithms are measured against a human ceiling rather than each other.",
    "context": "NLP",
    "role": "Solo project",
    "year": "2026",
    "group": "research",
    "archived": true,
    "screen": "public/assets/projects/wikipedia-metrics.webp",
    "tech": ["JavaScript (ES modules)", "MediaWiki API", "ROUGE", "SVG", "Playwright"],
    "repo": "https://github.com/akshayaa-403/Wikipedia-Summarizer",
    "demo": "https://akshayaa-403.github.io/Wikipedia-Summarizer/",
    "created": "2025-01-30",
    "updated": "2026-09-28",
    "tags": [
      ["ROUGE", "https://aclanthology.org/W04-1013/"],
      ["TextRank", "https://aclanthology.org/W04-3252/"],
      ["Extractive summarization", "https://en.wikipedia.org/wiki/Automatic_summarization"],
      ["MediaWiki API", "https://www.mediawiki.org/wiki/API:Main_page"]
    ],
    "glance": {
      "problem": "Summarisation demos show one algorithm's output and leave you to guess whether it is any good.",
      "built": "A static, dependency-free browser app that runs four extractive summarisers over any Wikipedia article at once and scores each with ROUGE against the article's own lead section. The lead cut to the same 150-word budget sets a human ceiling.",
      "result": "MMR reaches ROUGE-1 0.400 on Penguin against a human ceiling of 0.709, which is 56% of it. The winner changes with the article, which is the finding. The whole run (four summaries, ROUGE and six charts) takes about 60 ms on a 4,300-word article, entirely in the tab."
    },
    "nest": [
      ["The app", "Static and dependency-free: everything runs in the tab."],
      ["The article", "Any Wikipedia article, fetched through the MediaWiki API."],
      ["The summarisers", "Four extractive algorithms, run side by side on the same 150-word budget."],
      ["The score", "ROUGE against the article's own lead section, the summary its editors wrote."],
      ["One word", "One overlapping word: the unit ROUGE-1 counts."]
    ],
    "metric": "Reaches 56% of the human summary's score (ROUGE-1 0.400 vs 0.709)"
  },
  {
    "id": "harmonic-mandala",
    "title": "Harmonic Mandala",
    "headline": "You can’t see a song. I gave it seven rings.",
    "tagline": "A Spotify track drawn as seven rings that turn and pulse with the song.",
    "summary": "A React and TypeScript web app that maps a Spotify track onto seven polar-wave rings, Root to Crown, each weighted by the music's notes, a frequency peak and rough sound-type cues, and redraws them at 60 fps in step with playback. A silent demo runs without a Spotify account.",
    "context": "Solo project",
    "role": "Solo project",
    "year": "2026",
    "group": "experiments",
    "archived": true,
    "screen": "public/assets/projects/mandala-demo.webp",
    "tech": ["TypeScript", "React", "Vite", "Tailwind CSS", "Canvas", "Spotify Web API", "Web Playback SDK", "Vitest"],
    "repo": "https://github.com/akshayaa-403/music-player",
    "demo": "https://akshayaa-403.github.io/music-player/",
    "created": "2026-11-22",
    "updated": "2026-11-23",
    "tags": [
      ["Polar coordinates", "https://en.wikipedia.org/wiki/Polar_coordinate_system"],
      ["PKCE", "https://datatracker.ietf.org/doc/html/rfc7636"]
    ],
    "glance": {
      "problem": "A song's notes and sounds have no shape you can see, and Spotify no longer gives apps created after November 2024 its audio features or analysis.",
      "built": "A React and TypeScript app with Spotify login by PKCE and no backend; features from a provider chain (Spotify, then ReccoBeats, then a deterministic derivation from the track's metadata), or from your own audio file or the 30-second iTunes preview; and two views of the same seven ring functions, a mandala and unrolled waves.",
      "result": "Live on GitHub Pages with a silent demo. Unit tests check across whole songs that no ring swings past a neighbour's centre line. In-browser audio needs Spotify Premium; free accounts get a visual-only mandala. The chakra mappings are traditional associations, not scientific findings."
    },
    "nest": [
      ["The app", "A React and TypeScript page with no backend, and a silent demo that needs no login."],
      ["The track", "One Spotify song, read from your own audio file, a 30-second preview, or an estimate."],
      ["The mandala", "Seven rings, Root to Crown, that turn and pulse in step with playback."],
      ["One ring", "A wave wrapped round a circle, grey until its part of the music is present."],
      ["One swing", "How far a ring moves, held to 56% of the gap so it never crosses its neighbour's centre line."]
    ]
  },
  {
    "id": "notes",
    "title": "Notes",
    "headline": "One page for my boards, my calendar and my books, and it works offline.",
    "tagline": "Boards of cards, a picture calendar and a PDF shelf, offline in the browser.",
    "summary": "A local dashboard of card boards in plain HTML, CSS and vanilla JavaScript, with no dependencies and no build step: typed cards in three layouts, a picture calendar that also counts job applications, a floating pomodoro timer and a PDF bookshelf. It installs as a PWA, works offline and saves in the browser, with an optional encrypted sync.",
    "context": "Solo project",
    "role": "Solo project",
    "year": "2026",
    "group": "experiments",
    "archived": true,
    "screen": "public/assets/projects/notes-calendar.webp",
    "tech": ["JavaScript", "HTML", "CSS", "Service Worker", "pdf.js", "IndexedDB", "File System Access API"],
    "repo": "https://github.com/akshayaa-403/notes",
    "demo": "https://akshayaa-403.github.io/notes/",
    "created": "2026-09-09",
    "updated": "2026-11-30",
    "tags": [
      ["Progressive web app", "https://en.wikipedia.org/wiki/Progressive_web_app"],
      ["File System Access API", "https://developer.mozilla.org/en-US/docs/Web/API/File_System_API"]
    ],
    "glance": {
      "problem": "Boards of notes, a calendar and a reading shelf usually mean several apps, each keeping your data on its own server.",
      "built": "Typed cards (text, Markdown, checklists, links, images, tables, quotes, stats, bar and spider charts) on boards laid out as Canvas, Grid or Columns; a month calendar with a note and a picture per day; a draggable pomodoro; and a bookshelf on a bundled pdf.js that opens a local folder, or keeps PDFs in IndexedDB where the File System Access API is missing.",
      "result": "Live on GitHub Pages, installable and offline through a service worker. Boards and settings live in localStorage and books in IndexedDB. An optional sync carries an encrypted copy of the boards and calendar through GitHub. The one request to another site is Google's favicon service for link cards."
    },
    "nest": [
      ["The app", "One page of plain HTML, CSS and JavaScript that installs and works offline."],
      ["The board", "A set of cards, saved in the browser."],
      ["The layout", "Canvas, Grid or Columns. Every card keeps its place in all three."],
      ["The card", "One of 15 types, from text and checklists to spider charts."],
      ["One line", "A single checklist item: its words, and whether it is done."]
    ]
  }
];

if (typeof module !== 'undefined' && module.exports) { module.exports = projects; }
