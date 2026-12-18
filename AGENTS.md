# AGENTS.md — Shreemad Bhagawat Katha

## Project context
This repository contains a Bengali educational website explaining Śrīmad Bhāgavatam, its stories, ślokas, philosophy, and Gauḍīya Vaiṣṇava interpretations.

## Coding guidelines
- Prefer minimal, targeted fixes.
- Inspect only files and code sections relevant to the request.
- Avoid reading the entire content-heavy HTML file unless necessary.
- Reuse existing CSS classes and JavaScript utilities.
- Do not introduce new frameworks or dependencies without a clear reason.
- Preserve the existing visual design unless a redesign is explicitly requested.

## Content safety
- Do not rewrite Bengali religious content during technical fixes.
- Preserve original ślokas, Bengali translations, references, and explanations.
- Do not silently change Sanskrit transliteration or Bengali spelling.
- Maintain UTF-8 encoding.
- Treat user-provided Markdown articles as locked source text unless the user explicitly asks for proofreading or wording changes. Styling, layout, and paragraph-flow edits must not paraphrase, summarize, translate, or omit their sentences.
- Keep private/raw conversation Markdown outside the public repository unless the user explicitly asks to publish or commit it. Check staged files before every commit so source notes are not pushed accidentally.

## Markdown articles and editorial rendering
- Follow [`EDITORIAL_STYLE_GUIDE.md`](EDITORIAL_STYLE_GUIDE.md) for the shared HTML, CSS, typography, color, responsive-layout, and component patterns.
- For standalone blog contents navigation, follow the guide's "Standalone article contents navigation" section. Use the corrected Kapila–Devahuti pair as the reference: desktop sticky left panel, mobile collapsed contents above the article, explicit `.toc-number` and `.toc-title` elements. Never put a bare title text node into a grid's narrow number column.
- New long-form Markdown articles should use the site's existing editorial reading theme: restrained terracotta, warm paper, and muted blue-green accents; avoid dashboard-like cards, decorative emoji, and excessive whitespace.
- Preserve Markdown headings, lists, blockquotes, scripture, references, and tables as distinct structures. Join adjacent short prose paragraphs only when they clearly form one continuous thought; keep the source wording and sentence order exact.
- Apply numbered-heading layouts only when the heading actually has a Bengali section number. For unnumbered headings, use a full-width heading style; never let a bare text node inherit a narrow number column.
- Decorative blockquote marks must not overlap Bengali text or Sanskrit verses. Check quote padding and pseudo-elements at desktop and mobile widths.
- When a renderer adds special classes or CSS for one article, scope them to that article/content pane so other tabs keep their existing design.
- After changing the Markdown renderer, rebuild the committed HTML and inspect representative output: numbered and unnumbered headings, prose paragraph flow, lists, tables, and scripture quotes. Validate mobile and desktop layout when the change affects styling.

## Testing
- Run targeted tests when possible.
- Validate relevant desktop and mobile layouts for UI changes.
- Do not run unrelated tests or extensive repository-wide analysis unless necessary.
- Report what changed and how it was verified.

## Mermaid diagrams
- Follow the shared implementation in `assets/mermaid.css` and `assets/mermaid-diagrams.js`, adapted from `solpickle/gourioboishnabdorshon_site`; do not add a second renderer or framework.
- Whenever `assets/mermaid.css` or `assets/mermaid-diagrams.js` changes, increment `mermaidAssetVersion` in `build_exact_explorer.js` before rebuilding every generated Mermaid-enabled article, so deployed browsers request the changed assets.
- The registry and builder support multiple approved Mermaid diagrams on one destination page, including hidden homepage tabs. Register each stable ID, destination page/section, exact source anchor, graph, labels, captions, notes, and semantic tones. Require each replacement anchor to match and render exactly once, and validate explicit expected counts per destination page and section. Keep one shared Mermaid viewer per HTML document. Do not add a second Mermaid renderer or merge the existing legacy custom-diagram viewer into the Mermaid viewer.
- Use diagrams only when they clarify a relationship or sequence that is already explained in the article. Keep them near the relevant explanation, retain existing custom diagrams, and never use a chart in place of prose, a śloka, translation, or reference.
- Preserve approved Bengali labels, graph relationships, captions, and scriptural citations exactly. Verify theology against the article and its cited source; flag a discrepancy rather than silently changing approved content.
- Distinguish conceptual branches from chronological sequences. Use `TD` for chronology when appropriate; do not imply sequence between concepts that are not sequential.
- Use the renderer's semantic pastel palette: saffron for the principal subject, sage for spiritual guidance or realization, blue for philosophical concepts, rose for bhakti or divine love, and stone for narrative/material conditions. Explicit approved node tones take precedence over automatic categorization.
- Conceptual classifications must not imply a required chronological progression. Advanced rasa-theological terms such as bhāva, mahābhāva, and mādanākhya mahābhāva must retain their specific context and must not be presented as ordinary stages available to every practitioner. Dotted edges may show qualified relationships or a uniquely manifested state without asserting a universal next step.
- Keep scripture and editorial explanation distinct. Captions identify the scriptural or theological source. Supplementary notes identify any educational interpretation and clarify limits that prevent a diagram from overstating its source.
- Keep Mermaid source in generated markup produced by the builder/registry. Validate that each source heading anchor occurs exactly once; fail the build if it does not. Never patch only generated HTML or publish private source Markdown.
- Reuse the shared viewer controls and accessible Bengali failure/retry state. Keep diagram overflow inside its own scroller, center diagrams that fit, and prevent page-level horizontal overflow. Do not shrink Bengali labels to force a wide chart to fit.
- Testing policy: run static validation and `npm test` for ordinary content changes. The default quick Chromium suite checks all approved diagrams at 390px and 1280px, representative viewer interactions, homepage integration, and practical editorial behavior. Run `npm run test:full` only when shared rendering infrastructure changes or when explicitly requested. Do not automatically add viewport combinations when a diagram is added. Prefer existing registry-driven checks and shared helpers. Add focused regression tests for demonstrated defects or genuinely new behavior. Do not rerun successful expensive checks after unrelated minor edits or generate screenshots unless needed for review. Do not add browsers, test frameworks, or CI matrices. Exhaustive testing is not a substitute for useful engineering quality.
- Observe the stable `.diagram-preview` (or another container that survives Mermaid rendering) for width changes; always pass its enclosing `.knowledge-diagram` to alignment logic. Recheck fit-centering versus scroll-start alignment on resize without page reload, and make sure scrolling reaches both chart edges without page overflow or negative hidden content.
- Guard each figure's rendering with an in-flight promise so retries, resize callbacks, and tab activation cannot duplicate Mermaid renders. A retry test must restore the failed network request and demonstrate a successful render; use a fresh URL for the same pinned Mermaid version if the browser cached a rejected module import.
- When cloning an SVG into the viewer, remap its root ID and all descendant IDs and rewrite local URL, href, ARIA, inline-style, and embedded-style references. Verify that the clone's IDs are unique alongside the inline SVG and that references, connectors, arrowheads, semantic tones, and viewer operation remain intact.
- Viewer reachability tests must bring each complete target node and label inside the viewport at a readable zoom. Confirm that the label remains inside its SVG node and is not clipped by the viewer. Partial intersection with the viewer edge is not sufficient.
- Visually verify multiline Bengali Mermaid labels in both inline previews and the expanded viewer, including their final line. A passing label-presence assertion alone does not prove the text is fully visible or readable.
- Routine Playwright screenshots belong in the ignored `test-results/mermaid/` directory, which GitHub Actions uploads as an artifact. Tests must not modify curated images under `docs/mermaid-review/`. To deliberately refresh review images, set `MERMAID_REVIEW_SCREENSHOTS=1` and run the Mermaid rendering, viewer, and Step 04 mobile viewer tests. Use the actual browser viewport in every curated filename, and verify PNG dimensions before committing.
- Keep approved diagram definitions in `mermaid-diagram-registry.cjs`; the registry is extensible and is the source of truth for every phase. Builder and static validator consume this registry, while Playwright independently asserts rendered labels, topology, tone, resize, retry, and viewer behavior. Record the exact reference repository commit used. When a later phase adds diagrams, preserve earlier entries and update expected counts by destination page and section, without imposing a permanent pilot-only limit.
- When replacing multiple custom figures in a homepage tab, register each exact source code-fence anchor and section destination. Validate that each source anchor appears exactly once before transformation and is replaced exactly once in generated markup. Keep the Mermaid stylesheet, module, and viewer to one instance per document. Use the shared visibility-aware renderer so hidden-tab diagrams render only after their tab becomes visible, with per-figure in-flight guards preventing duplicate work. Preserve unrelated legacy figures, viewer controls, and their event handlers. Use homepage-relative asset paths on the homepage and article-relative paths on standalone pages.
- For multi-figure homepage tabs, the quick suite verifies that hidden tabs defer Mermaid loading, that both tabs render their figures, and that representative direct section hashes activate the correct tab. Run `npm run test:full` for rapid tab-switching, every legacy anchor, all seven viewport widths, both scroll endpoints, same-page resize, and exhaustive viewer reachability when shared rendering or responsive architecture changes.
- When building from private Markdown sources, preserve the source wording and order, keep those files outside Git, and verify the committed generated article contains only intended diagram/UI changes.
- For the approved Skandha-wise conversation publication, `content/skandha-conversations.md` is the committed editorial authority supplied for that section. Technical changes must preserve its Bengali wording, paragraph boundaries, verse lines, references, table, and diagram notes. The conversation builder must bypass `editConversations()` for this source. Keep the private raw conversation outside Git.
- The seven Mermaid fences in `content/skandha-conversations.md` use stable `id` attributes. Register their exact source in `mermaid-diagram-registry.cjs`, verify each source/registry pair matches, and render the registry figure in place of the source fence exactly once. Do not expose the raw Mermaid block or create a duplicate figure. After Step 11, the inventory is 34 approved figures total: 12 standalone article figures, 2 Introduction figures, 13 Character and Timeline figures, and 7 Skandha-wise Conversation figures.
- `content/character-genealogy-chronology.md` is the approved, publishable source for the **চরিত্র ও সময়রেখা** tab. Preserve its wording, heading hierarchy, paragraphs, scripture excerpts and references, tables, diagram definitions, captions, notes, and reading links exactly. The builder must render this source directly rather than applying the legacy `editTimeline()` wording transformations. This one approved source is explicitly allowlisted in `.gitignore`; private/raw source material remains outside Git.
- Its thirteen stable Mermaid fence IDs must match the `timeline` registry specifications exactly and each rendered figure must appear once at its approved section. The Step 08 migration replaced eight former timeline specifications with thirteen, bringing the inventory at that time to 32. The current inventory is 34 after Step 11. Keep the old published timeline heading IDs as semantic aliases to their corresponding new sections. Do not describe Puranic chronology as modern scientific history. Distinguish cosmological time units, genealogical relationships, and transmission of Bhagavatam knowledge. Keep the comprehensive character table in its responsive contained scroller.
- Conversation scripture quotes use the scoped `.conversation-scripture` component with preserved line breaks and a directly associated source reference. Do not apply oversized decorative quote marks to this section. Keep paraphrased questions distinct from scriptural quotations and ordinary explanatory paragraphs.
- Keep conversation section IDs semantic and stable. When section numbering/order changes, retain old published IDs as aliases attached to the same topic, never to whichever section happens to inherit its former number. Verify every old alias and each generated Skandha previous/next link.
- For a future article, read it fully, inventory existing figures, identify only concepts that benefit from visualization, verify proposed relationships against cited scripture, seek approval for new theological specifications, then register/build/test the diagram. A valid article may need no diagram. See `EDITORIAL_STYLE_GUIDE.md` for presentation conventions and `README.md` for setup/build commands.

## Response style
- Keep explanations concise.
- Summarize modified files and important changes.
- Mention any remaining issues.
