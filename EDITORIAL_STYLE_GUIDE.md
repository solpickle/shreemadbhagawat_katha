# Editorial Style Guide

This guide keeps new Bengali articles and reading experiences consistent with the Śrīmad Bhāgavatam site's calm, literary editorial design. It complements [`AGENTS.md`](AGENTS.md); content-preservation rules there still apply.

## Design intent

- Make the page feel like a carefully typeset Bengali literary journal, not a dashboard or an admin panel.
- Let the writing lead. Use hierarchy, whitespace, and a few restrained accents to help readers follow the argument and narrative.
- Use cards only when they express a real unit, such as a selected lesson, a story, or a key takeaway. Keep ordinary prose as prose.
- Keep the visual language quiet and consistent across tabs, standalone articles, and future Markdown blogs.

## Shared visual tokens

Use the existing stylesheet and local assets before adding new values or fonts.

| Purpose | Existing value / pattern |
| --- | --- |
| Page background | `#f8f6f1` |
| Reading surface | `#fff` |
| Soft paper surface | `#fcfaf5` or `#fbfaf7` |
| Main text | `#282828` / `#171717` |
| Muted text | `#74695e` / `#555` |
| Terracotta accent | `#a8320c` / `#9c2d09` |
| Blue-green accent | `#315e63` / `#17556f` |
| Fine separators | `#dedbd4` / `#e2ded6` |
| Bengali reading font | Local `Noto Serif Bengali`, with `Nirmala UI` and `serif` fallbacks |

Use terracotta for section emphasis and links, and muted blue-green for a secondary voice, quoted material, or a distinct concept. Use pale backgrounds and thin borders. Avoid saturated colors, gradients that compete with text, large shadows, and introducing a new accent color for every section.

## Type and reading rhythm

- Use semantic heading levels: article title, major section, then subsection. Do not choose heading tags only for their default size.
- Keep Bengali text in the local Bengali serif family where available. Avoid unnecessarily bold or oversized paragraph text.
- At desktop sizes, keep long-form reading width around the existing `860–960px` content measure. Retain comfortable side padding on smaller screens.
- Body copy should have a relaxed but connected line height, generally around `1.85–1.95`, with balanced paragraph spacing. Avoid making every sentence its own visual card or adding large blank gaps between consecutive ideas.
- Preserve paragraph boundaries from the source unless adjacent short paragraphs clearly form one continuous thought. When joining, add only whitespace between the original sentences; do not edit their wording or order.
- Use bold sparingly to guide scanning. A short emphasized phrase should not turn into a second heading.

## Article structure and components

### Headings

- Numbered Bengali section headings may use a number rail plus a title column. Render the number and title as explicit elements, such as `.porichoy-section-number` and `.porichoy-section-title`.
- Only use the number-rail/grid layout when the heading contains a real section number. Unnumbered headings must occupy the full content width and must not inherit the narrow number column.
- Use smaller, quieter subsection headings to distinguish them from major section headings. Reserve a terracotta variation for a meaningful reflection or conclusion.

### Standalone article contents navigation

Use `articles/kapila-devohuti-mind-bhakti.html`, `articles/kapila-devohuti-dhyana-yoga.html`, and their scoped rules in `assets/article.css` as the approved reference. Reuse the pattern for future standalone blogs without copying their article-specific body class.

- Above `1000px`, use a two-column article grid: a roughly `240–260px` sticky left contents panel and a `minmax(0,1fr)` reading column. Keep the contents links in one column. The panel scrolls vertically within the viewport and stays below the top bar (`top:64px`, `max-height:calc(100vh - 80px)` in the current template).
- At `1000px` and below, place the contents above the article in normal document flow. Initially collapse the native `<details>` panel; readers can open it using the Bengali summary. Give the article the available width with comfortable side padding. Use the same breakpoint in CSS and initialization JavaScript.
- Keep `<details>` closed in the HTML, then initialize it open on desktop. Do not repeatedly reset its state while the reader is using it. Preserve working section anchors and keyboard access.
- Each numbered link must contain two explicit elements. The title must occupy the flexible second column. A bare text node is an anonymous grid item: if it is the only child, the whole title can fall into the narrow number column and wrap one word per line. Changing breakpoints or sidebar width does not fix this markup error.

```html
<a href="#section-1">
  <span class="toc-number">১.</span>
  <span class="toc-title">ভূমিকা — পাঠের সূচনা</span>
</a>
<!-- An unnumbered entry spans the full link width. -->
<a href="#sources"><span class="toc-title">শাস্ত্রীয় সূত্র</span></a>
```

```css
/* Scope these rules to the intended article/template. */
.article-toc a { display:grid; grid-template-columns:28px minmax(0,1fr); gap:8px; }
.article-toc .toc-number { grid-column:1; }
.article-toc .toc-title { grid-column:2; min-width:0; color:inherit; }
.article-toc .toc-title:only-child { grid-column:1/-1; }
```

Before publishing a navigation change, inspect both numbered and unnumbered entries in the rendered browser. Check desktop sticky/open behavior and mobile static/collapsed behavior, expand and follow a link, and check for page-level horizontal overflow. Target phone widths of `360px` and `390px` plus a desktop viewport. Report the actual viewport if a preview tool clamps its size; do not call a requested size a verified size. Review CSS specificity and article-local overrides. When shared CSS changes, update the affected pages' stylesheet version query so cached styles do not conceal the fix. A successful build/deploy alone does not verify layout.

### Paragraphs, callouts, and quotations

- Keep explanatory narrative in `<p>` elements. Use `<blockquote>` for actual quotations, including Sanskrit ślokas, and preserve line breaks that belong to verse form.
- Decorative quote marks must never overlap text. Check pseudo-elements, top padding, and mobile overrides together; hide the decoration if it cannot be positioned safely for the content.
- Use a subdued callout only for a genuine question, definition, key teaching, or concise thesis. Do not add a colored panel to every paragraph.
- In the Skandha-wise conversation panel, render Bengali scripture quotations with `.conversation-scripture` and pair each quotation with its supplied source reference. Preserve verse line breaks and remove the oversized decorative quote mark in that panel only. Keep a paraphrased question summary visually distinct from verbatim scripture.

### Lists, tables, diagrams, and images

- Use `<ol>` and `<ul>` for actual lists; preserve Bengali numbering where the source uses it. Do not simulate lists with repeated paragraphs or manual spacing.
- Give tables a clear header and use a contained horizontal scroller on mobile when columns cannot fit. Prevent the whole page from acquiring horizontal overflow.
- Use `<figure>` and `<figcaption>` for diagrams and meaningful illustrations. Diagram labels and connector relationships must remain clear on desktop and mobile. If a diagram needs zoom, keep zoom/pan inside its viewer and leave normal page scrolling intact.
- Images should scale within their column and include useful Bengali alternative text when they convey information.
- Use cards for distinct, scannable items such as takeaways; keep them subtle, aligned to the palette, and one column on narrow screens.

## HTML and CSS implementation

- Prefer semantic HTML (`<article>`, `<section>`, `<header>`, `<figure>`, `<figcaption>`, `<blockquote>`, `<ol>`, `<table>`) and native controls.
- Scope article-specific styles to that article or content pane. Do not alter other tabs through broad selectors when adding a new blog style.
- Reuse existing classes, CSS variables, fonts, and layout utilities before creating new ones. Avoid dependencies for presentation-only changes.
- Ensure interactive controls have visible focus states, accessible names, and comfortable touch targets. Do not rely on color alone to indicate selection or meaning.
- Avoid emoji in headings and navigation unless the user asks for them.

### Mermaid diagrams

`AGENTS.md` defines mandatory preservation, approval, and validation rules. This guide records the detailed editorial and visual conventions. `README.md` remains the source for setup and build commands.

Use the shared `assets/mermaid.css` and `assets/mermaid-diagrams.js` implementation, following the visual and interaction source of truth in `solpickle/gourioboishnabdorshon_site`. Keep Mermaid assets local to this repository and preserve its pinned Mermaid version, initialization, typography, rounded nodes, curved connectors, spacing, semantic pastel colors, captions, expand control, and full-screen viewer. Do not introduce a frontend framework or a competing theme.

Add a diagram only when an existing explanation contains relationships or chronology that benefit from a visual model. Place it beside that discussion, preserve all existing custom diagrams, and keep prose, ślokas, translations, and references as the authoritative content. Retain approved Bengali labels, links, titles, notes, and scripture citations. Check conceptual accuracy against the article and its cited scripture; report any discrepancy rather than silently revising the approved diagram. Use branches for related concepts and a flow sequence only for a real progression. Explicit semantic tone assignments override keyword-based defaults: saffron for the principal subject, sage for spiritual guidance or realization, blue for philosophical concepts, rose for bhakti or divine love, and stone for events or material conditions.

Keep each diagram's educational purpose distinct: narrative diagrams explain what happened, conceptual diagrams clarify the underlying philosophical relationships, and life-lesson diagrams make the teaching or practical implication visible. When multiple articles discuss the same Bhagavatam story, select different relationships or lessons instead of repeating the same chronology.

Conceptual classifications must not read as mandatory chronological progressions. In advanced Gauḍīya Vaiṣṇava rasa discussions, retain the context-specific meaning of terms such as bhāva, mahābhāva, and mādanākhya mahābhāva. Use dotted edges for qualified relationships or uniquely manifested states when that distinction matters. Captions should name the scriptural or theological basis, while supplementary notes should identify educational interpretation and its limits. Do not make scriptural claims broader than the cited passage.

Generate diagrams through `mermaid-diagram-registry.cjs`, never as manual-only edits to generated HTML. The registry is the single source for stable IDs, article destinations, source prefixes, exact insertion headings, Mermaid source, figure titles, scripture captions, supplementary notes, explicit node tones, and expected labels/relationships. It may grow across approved phases; preserve earlier entries and test the exact additions for the current phase rather than keeping a permanent pilot-only count. The builder and static validator consume it; Playwright must still assert actual rendered behavior independently. Require each insertion heading to match exactly once and fail the build if it does not. Keep raw Mermaid source hidden from readers throughout loading, retry, and failure states; on rendering failure provide an accessible Bengali message and retry action. Recovery tests should cover both a failed top-level import and, where the browser allows, a failed nested CDN dependency, restore network access, and prove rendering succeeds after retry; append a retry query parameter while retaining the exact pinned Mermaid version if the browser caches a rejected module import. Guard each figure with an in-flight render promise to prevent retry, resize, and tab-activation events from rendering it twice.

One HTML document may host multiple registry figures across an article or homepage tab. For each destination page and section, define and validate an explicit expected count. Homepage replacements use exact source-code-fence anchors that must match once in the pre-build content and be replaced once in the generated output. Reuse one shared Mermaid stylesheet, renderer module, and Mermaid viewer per document. The renderer must defer figures in hidden tabs until activation, then render each figure once and re-align it when its stable preview resizes. A page may also retain its separate legacy custom-diagram viewer. Keep the two viewer IDs, open controls, and event handlers distinct, and preserve unrelated custom figures.

Observe a stable `.diagram-preview` container that survives replacement of the original `<pre>`. On resize, resolve the enclosing figure before recalculating SVG alignment. Center charts that fit; align oversized charts with the scrollable starting edge; ensure both edges are reachable without negative hidden overflow or page-level horizontal overflow. Test resize transitions without reloading. When cloning an SVG into the viewer, remap the root SVG ID and all descendant IDs, then rewrite local `url(#...)`, `href`, ARIA, inline-style, and embedded-style references so the clone remains isolated and fully styled. Verify connectors, arrowheads, semantic tones, and reference integrity. Never shrink Bengali labels until unreadable. The viewer must support accessible expand/close, focus restoration, zoom, fit, mouse/touch pan, keyboard navigation, and Escape.

The initial reference implementation used commit `3893dcf45f0069581bd8ea5dc94b3cdebdb57c88` from `solpickle/gourioboishnabdorshon_site`; record any later reference implementation update with its exact commit.

Validate source and generated HTML consistency, approved labels/relationships/tone mappings, and repeated-build idempotency. Run browser checks at 320, 360, 390, 430, 768, 1280, and 1440px for centering, scrolling, overflow, viewer controls, error/retry, navigation, and regressions to existing custom diagrams. Viewer reachability checks must show a complete target node and label inside the viewer at a readable zoom, with the label contained by its SVG node. Routine screenshots go to ignored `test-results/mermaid/`; GitHub Actions uploads them as test artifacts. Tests must not write into curated `docs/mermaid-review/` screenshots unless an explicit review-capture run sets `MERMAID_REVIEW_SCREENSHOTS=1`. Curated filenames must use the real browser viewport, and PNG dimensions should be checked before committing. Private Markdown stays outside the public repository.

## Review checklist for each new article

1. Compare rendered headings, paragraphs, lists, references, tables, and quotations against the supplied Markdown; preserve wording and order.
2. Check at least one numbered heading and every unnumbered heading style. Confirm bare heading text cannot fall into a narrow grid column.
3. Check verse and quotation marks at desktop and mobile widths for collisions or clipping.
4. Check that diagrams and tables do not cause page-level horizontal overflow on a phone-sized viewport.
5. Confirm the article still matches the site's editorial palette and that ordinary prose has not become a wall of identical cards or a series of disconnected fragments.
6. Rebuild generated HTML when the site uses its builder, then run the repository's targeted validation and inspect the generated output.

### Approved Skandha-wise conversation source

`content/skandha-conversations.md` is the approved, publishable source for the homepage's **স্কন্ধভিত্তিক কথোপকথন** tab. Preserve its prose and paragraph boundaries, headings, Bengali numbers, verse text and line breaks, references, diagram captions and notes, table, synthesis, conclusion, and reading sources. The old `editConversations()` transformations do not apply to it. Technical rendering can add semantic wrappers and layout classes while retaining all source words and order.

Its seven Mermaid fences have stable source IDs, matched one-to-one with the shared registry. The builder verifies source equivalence and replaces each fence in place with one shared-renderer figure. The registry now contains 34 approved figures in total: 12 standalone article figures, 2 in **পরিচয়**, 13 in **চরিত্র ও সময়রেখা**, and 7 in **স্কন্ধভিত্তিক কথোপকথন**. Keep both shared and legacy viewer shells intact. Use semantic conversation heading IDs and preserve prior published topic anchors through aliases that point to the same subject even when section order changes.

### Approved character, genealogy, and chronology source

`content/character-genealogy-chronology.md` is the publishable, authoritative source for **চরিত্র ও সময়রেখা**. Preserve its prose, headings, references, Sanskrit excerpts, calculations, tables, diagram fences, titles, captions, notes, conclusion, and reading links in source order. The builder renders it directly, with scoped `assets/timeline.css` presentation, and bypasses legacy wording edits. Validate the source against the generated article in order and compare every Mermaid fence against the shared registry. The thirteen source IDs map one-to-one to thirteen figures, replacing the former eight timeline specifications. Preserve previous heading IDs as semantic aliases. Present traditional Puranic time, genealogy, character relationships, and knowledge transmission as related but distinct models. Keep the character-reference table horizontally scrollable inside its own wrapper on narrow screens.
