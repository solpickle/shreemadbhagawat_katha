# শ্রীমদ্ভাগবত কথা — বাংলা Study Companion

বাংলায় শ্রীমদ্ভাগবত অধ্যয়নের জন্য একটি clean editorial website। এতে পরিচয়, নির্বাচিত ২৫টি শ্লোক, কথোপকথন ও ১২ স্কন্ধ, চরিত্র ও সময়রেখা, **গল্প ও শিক্ষা** এবং blog-style **বিশদ পাঠ** বিভাগ রয়েছে।

প্রকাশিত website: **https://solpickle.github.io/shreemadbhagawat_katha/**

## মূল website

`srimad_bhagavatam_bengali_explorer.html`

ফাইলটি browser-এ সরাসরি খুললেই website ব্যবহার করা যাবে। কোনো server বা package installation প্রয়োজন নেই।

## প্রধান বৈশিষ্ট্য

- বাংলা editorial reading design
- responsive desktop ও mobile layout
- keyboard-accessible tabs এবং story dialog
- ১২টি স্কন্ধের ১১০টি নির্বাচিত ঘটনা
- ২৩টি curated expanded story card
- গল্প ও অধ্যায় অনুযায়ী browsing
- স্বতন্ত্র **বিশদ পাঠ** tab ও searchable পাঠাগার
- প্রতিটি বিশদ পাঠের clickable responsive detail view
- কৃষ্ণ, বিষ্ণু ও শিবতত্ত্ব নিয়ে আট পর্বের স্বতন্ত্র সচিত্র article
- বাংলা local search
- local Bengali font assets
- source-content fidelity validation

## Repository structure

```text
assets/fonts/                         বাংলা font files
content/skandha-conversations.md       approved কথোপকথন tab source
content/character-genealogy-chronology.md approved চরিত্র ও সময়রেখা source
build_exact_explorer.js               মূল HTML builder
build_vishnu_article.js               সচিত্র article builder ও source fidelity checks
articles/vishnu-cosmology.html        স্বতন্ত্র পূর্ণাঙ্গ পাঠ
assets/article.css                    article-এর editorial styling
assets/mermaid.css                    shared responsive diagram styling ও viewer
assets/mermaid-diagrams.js             shared Mermaid renderer ও accessible viewer
mermaid-diagram-registry.cjs           approved diagrams, source anchors ও semantic labels
assets/images/vishnu/                 article-এর স্থানীয় ছবিগুলো
build_grantha_variant.js              alternative HTML builder
srimad_bhagavatam_bengali_explorer.html
validate_bhagavatam_integration.js     content-fidelity validator
validate_static_site.js                deployment-safe static validator
.github/workflows/deploy-pages.yml     GitHub Pages deployment
```

## Source Markdown

Builder approved Markdown source ব্যবহার করে। সাধারণ story/tab sources বর্তমান local workspace-এ repository-টির parent directory-তে রাখা আছে:

```text
../raw_conversation.md
../BHAGAVATAM_CODEX_INTEGRATION.md
../bhagavat_*.md
```

এই Bengali content locked। ধর্মীয় লেখা, গল্প, শিক্ষা বা উদ্ধৃতি build করার সময় rewrite, summarize অথবা স্বয়ংক্রিয়ভাবে generate করা হয় না।

**স্কন্ধভিত্তিক কথোপকথন** tab-এর approved replacement article repository-র `content/skandha-conversations.md`-এ রাখা আছে। এই publishable source senior-approved; builder এটিকে সরাসরি ব্যবহার করে এবং পুরোনো conversation rewriting rules এড়িয়ে যায়। এতে ১২টি স্কন্ধ, ২৬টি কথোপকথন/প্রার্থনা/উপদেশ, সাতটি স্থিতিশীল ID-যুক্ত Mermaid source fence, সারসংক্ষেপ সারণি ও উপসংহার রয়েছে। Private `raw_conversation.md` আগের মতো repository-র বাইরে থাকে।

**চরিত্র ও সময়রেখা** tab-এর অনুমোদিত ১২-পর্বের article `content/character-genealogy-chronology.md`-এ থাকে। এটিও publishable source এবং generated homepage-এর সঙ্গে version control-এ রাখা হয়। Builder পুরোনো wording transformation এড়িয়ে source-টি সরাসরি render করে, ১৩টি Mermaid fence registry-র সঙ্গে মিলিয়ে নেয় এবং পুরোনো section deep link-গুলোর অর্থপূর্ণ alias ধরে রাখে। এই ধাপে আগের ৮টি timeline specification-এর জায়গায় ১৩টি অনুমোদিত figure এসেছে।

### নতুন বিশদ পাঠ যোগ করা

Repository-টির parent directory-তে `bhagavat_*.md` pattern-এ নতুন Markdown রাখুন। বর্তমান frontmatter structure অনুসরণ করে `title`, `scripture`, `skandha`, `chapter`, `verses`, `category`, `speaker` এবং `listener` দিন। এরপর builder চালালে প্রতিটি file স্বয়ংক্রিয়ভাবে **বিশদ পাঠ** tab-এর পাঠাগারে একটি নতুন clickable entry হবে। Source Markdown repository-তে commit হবে না; শুধু generated HTML commit হবে।

### স্বতন্ত্র সচিত্র article

`../vishnu_raw_conversation/raw_conversation.md` এবং একই directory-তে রাখা ছবিগুলো থেকে `build_vishnu_article.js` আট পর্বের সম্পূর্ণ article তৈরি করে। মূল builder এটি স্বয়ংক্রিয়ভাবে চালায়। প্রতিটি retained source line, সারণির cell ও diagram label output-এর সঙ্গে যাচাই করা হয়। কেবল chat-এর greetings, তিনটি Roman-letter user prompt, image-search/source preview links এবং quiz-এর score/button-এর export text বাদ যায়; বাংলা আলোচনার মূল লেখা ও ক্রম অক্ষত থাকে। Image links স্থানীয় ছবিতে প্রতিস্থাপিত হয়।

**বিশদ পাঠ**-এর নতুন link থেকে `articles/vishnu-cosmology.html` খোলে। উপরে ও শেষে ফেরার link আছে। Generated article, CSS ও ব্যবহৃত ছবিগুলো commit হয়; raw conversation parent directory-তেই থাকে।

## Build

Repository directory থেকে:

```powershell
node build_exact_explorer.js
```

Alternative Digital Grantha version তৈরি করতে:

```powershell
node build_grantha_variant.js
```

Alternative output parent directory-তে `srimad_bhagavatam_digital_grantha.html` নামে তৈরি হয়।

## Validation

```powershell
node validate_bhagavatam_integration.js
node validate_static_site.js
npm ci
npm test
```

`npm test` is the quick browser regression mode for routine work. It validates the static site and approved registry, then checks the 34 diagrams at 390px and 1280px, representative viewer interactions, homepage tab integration, and basic reading/navigation behavior. `npm run test:full` runs the comprehensive Chromium suite on demand. Use the full mode when the shared Mermaid renderer, viewer, dependency, or responsive architecture changes, or when specifically requested. GitHub Actions runs the quick mode on pull requests. Its manual **Run workflow** option offers both quick and full suites.

For ordinary content edits, run static validation and `npm test`. Keep full-suite checks, viewport combinations, and screenshots focused on shared technical changes or a specific review need. Do not add browsers or test frameworks, and do not repeat a successful expensive run after unrelated small edits.

Validator যা পরীক্ষা করে:

- ১২টি স্কন্ধ উপস্থিত
- ১১০টি source row exact match
- ২৩টি expanded card উপস্থিত
- Bengali locked content অপরিবর্তিত
- সাতটি navigation tab উপস্থিত
- generated browser JavaScript-এর syntax valid

`validate_bhagavatam_integration.js` approved source Markdown-এর সঙ্গে পূর্ণ fidelity পরীক্ষা করে এবং তাই local workspace-এ চালানো হয়। GitHub Actions Markdown ছাড়াই `validate_static_site.js` চালিয়ে committed HTML, embedded story data, browser script ও font assets যাচাই করে।

Mermaid diagrams are built from `mermaid-diagram-registry.cjs`; `npm test` validates registry placements and runs the existing Chromium Playwright checks for rendering, alignment, retry recovery, and viewer interactions. The registry contains thirty-four approved diagrams: twelve standalone article figures, two figures in the homepage's **পরিচয়** tab, thirteen in **চরিত্র ও সময়রেখা**, and seven in **স্কন্ধভিত্তিক কথোপকথন**. It supports multiple diagrams per destination page with exact source anchors and one shared viewer per document. Homepage source anchors are checked against the registry and generated HTML during build validation. Curated review captures are kept in `docs/mermaid-review/step-02/`, `step-03/`, `step-04/`, `step-06/`, `step-07/`, and `step-08/`. Mobile captures use a 390 × 844 viewport, and desktop captures use 1280 × 900.

## GitHub Pages deployment

`main` branch-এ কোনো commit বা pull request merge হলে GitHub Actions:

1. committed website যাচাই করে;
2. `srimad_bhagavatam_bengali_explorer.html`-কে deployment artifact-এর `index.html` বানায়;
3. local font assets সংযুক্ত করে;
   standalone article, article styling ও স্থানীয় ছবিগুলোও সংযুক্ত করে;
4. GitHub Pages-এ website প্রকাশ করে।

Private source Markdown repository-তে upload করা হয় না। `content/skandha-conversations.md` এবং `content/character-genealogy-chronology.md` বিশেষভাবে অনুমোদিত publishable sources, তাই এগুলো generated homepage-এর সঙ্গে version control-এ থাকে। অন্যান্য private source-এর content পরিবর্তনের পরে local machine-এ build ও পূর্ণ fidelity validation চালিয়ে generated website commit করতে হবে।

## প্রযুক্তি

Website-টি plain HTML, CSS এবং JavaScript দিয়ে তৈরি। কোনো runtime framework, tracker, sign-in অথবা external API নেই।
