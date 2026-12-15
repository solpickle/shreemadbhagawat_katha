# Final Mermaid Quality Audit

## Executive summary

- Audit branch starts at latest `main`, `629827095a66e6b0bff9c60f961f0d631fd20e15` (`6298270`, Step 04 merge).
- Base audit implementation: `dcf788d`; senior review corrections are recorded on this same PR branch.
- The registry contains exactly twelve approved diagrams, three from each of Steps 01–04. The only approved specification edit in this correction is the three-puruṣa citation caption.
- All twelve browser-rendered diagrams pass the existing Chromium responsive and viewer checks. Existing custom figures are retained. A targeted test now verifies the Uddhava and Radha dotted edges in both inline and expanded views.
- The senior reviewer confirmed the three-puruṣa citation mismatch. The registry caption was corrected and its article regenerated. Graph and labels remain unchanged.
- The senior reviewer independently confirmed the main Radha-prema sequence against CC Madhya 19.178 and 23.42. Deeper verification of mādanākhya-mahābhāva remains an optional scholarly follow-up.
- Firefox, WebKit, physical devices, formal accessibility certification, and advanced performance benchmarking are outside the approved scope.

## Editorial and scriptural inventory

Each entry was checked against its registry specification, article context, and the cited source. The browser suite independently checks the rendered labels, graph counts, approved relations, semantic tones, and viewer behavior.

| Registry ID and article | Cited basis | Assessment |
| --- | --- | --- |
| `chotushloki-four-teachings` — `articles/chotushloki-bhagavat.html` | [ŚB 2.9.33–36](https://vedabase.io/en/library/sb/2/9/33/) | Verified with qualification. The four teachings are explicitly identified as a conceptual grouping, not a sequence. |
| `kapila-mind-orientations` — `articles/kapila-devohuti-mind-bhakti.html` | [ŚB 3.25.15](https://vedabase.io/en/library/sb/3/25/15/) | Verified. The article also retains its earlier custom mind map. The custom and Mermaid figures overlap on bondage/liberation outcomes, while the custom figure additionally shows the devotional path and other citations. Keep both for now and review redundancy editorially later. |
| `bharata-three-births` — `articles/shikha-porbo-5-bharata-maharaj.html` | [ŚB 5.7–13](https://vedabase.io/en/library/sb/5/8/), especially [5.12.14](https://vedabase.io/en/library/sb/5/12/14/) | Verified with qualification. Narrative order is preserved. The note distinguishes compassion from attachment. |
| `three-purusha-functions` — `articles/krishna-vishnu-tattva.html` | [CC Madhya 20.251](https://vedabase.io/en/library/cc/madhya/20/251/), [ŚB 1.3.1–3](https://vedabase.io/en/library/sb/1/3/1/) | Verified with approved correction. CC Madhya 20.251 directly lists the three puruṣa forms and their functions. The senior reviewer confirmed that 20.252 describes Kṛṣṇa’s three śaktis and does not support this diagram. The corrected caption now cites 20.251 and ŚB 1.3.1–3. |
| `shiva-tattva-milk-curd-analogy` — `articles/brahma-shiva-shakti-tattva.html` | [Brahma-saṁhitā 5.45](https://vedabase.io/en/library/bs/5/45/), [CC Madhya 20.310](https://vedabase.io/en/library/cc/madhya/20/310/) | Verified with qualification. The supplementary note prevents the milk/curd analogy from implying a material change in Bhagavān. Expanded-view tests check both Bengali edge labels. |
| `jiva-bondage-and-bhakti` — `articles/krishna-shakti-tattva.html` | [CC Madhya 20.108–117](https://vedabase.io/en/library/cc/madhya/20/), [20.120–122](https://vedabase.io/en/library/cc/madhya/20/), [BG 7.14](https://vedabase.io/en/library/bg/7/14/) | Verified with qualification. The note rejects an invented historical fall from the eternal abode and a mechanically guaranteed process. |
| `puranjana-sense-attachment-bondage` — `articles/puranjan-upakhyan.html` | [ŚB 4.25–29](https://vedabase.io/en/library/sb/4/29/) | Verified with qualification. The note distinguishes ordinary senses/body from false identification and binding attachment. |
| `dhruva-desire-to-devotion` — `articles/dhruva-bhakti-journey.html` | [ŚB 4.8–9](https://vedabase.io/en/library/sb/4/9/), especially [4.9.29](https://vedabase.io/en/library/sb/4/9/29/), [CC Madhya 22.42](https://vedabase.io/en/library/cc/madhya/22/) | Verified with qualification. The diagram describes transformation of desire and does not claim an automatic or instantaneous result. |
| `ambarisha-durvasa-two-responses` — `articles/shikha-porbo-8-ambarisha-durvasa.html` | [ŚB 9.4–5](https://vedabase.io/en/library/sb/9/5/), [BG 2.62–63](https://vedabase.io/en/library/bg/2/62/) | Verified with qualification. It preserves the protection/resolution narrative and explicitly avoids equating forgiveness with tolerating injustice or compulsory reconciliation. |
| `uddhava-jnana-vairagya-bhakti` — `articles/uddhava-gita-path.html` | [ŚB 11.20.31](https://vedabase.io/en/library/sb/11/20/31/), [ŚB 1.2.7](https://vedabase.io/en/library/sb/1/2/7/) | Verified with qualification. The note states that pure bhakti does not depend on separately acquiring jñāna and vairāgya as prerequisites. Dotted relationships remain visibly distinct in the regression tests. |
| `radha-prema-mahabhava` — `articles/radha-mahaprabhu-prema-tattva.html` | [CC Madhya 19.178](https://vedabase.io/en/library/cc/madhya/19/178/), [23.42](https://vedabase.io/en/library/cc/madhya/23/42/), [Ujjvala-nīlamaṇi context](https://www.bvmlu.org/SBNM/books/venugita.pdf#page=72) | Main sequence independently supported. The senior reviewer confirmed that CC Madhya 19.178 and 23.42 support prema through sneha, māna, praṇaya, rāga, anurāga, bhāva, and mahābhāva. The approved dotted Madanakhya relationship and supplementary qualification remain unchanged. Exact source verification of the specialized mādanākhya terminology against Ujjvala-nīlamaṇi and authoritative commentaries is an optional scholarly follow-up. |
| `krishna-five-principal-rasas` — `articles/vrindavan-rasa-gopigita.html` | [CC Madhya 19.185](https://vedabase.io/en/library/cc/madhya/19/185/), [19.228](https://vedabase.io/en/library/cc/madhya/19/228/) | Verified with qualification. The five relationships are shown as a classification, with a note against treating them as a required ladder or flattening Vraja-specific relationships. |

## Visual and responsive review

The full article inventory and generated article markup were inspected for Mermaid/custom-figure coexistence and shared CSS usage. The current browser suite provides complete inline checks for all twelve Mermaid articles at 320, 360, 390, 430, 768, 1280, and 1440px. It checks page overflow, diagram alignment/contained scroll, labels, font size, nodes, edges, and tones. All twelve viewer diagrams are exercised at 390 × 844 and 1280 × 900, including expand, SVG presence, labels, connectors, tone, zoom, fit, pan when needed, close, and focus restoration. The existing tests also cover resize without reload, touch pan, keyboard, Escape, focus, SVG ID isolation, retry after network recovery, and return-link browser history.

Existing custom maps and figures remain in place. Kapila’s custom map was checked alongside the Mermaid figure in the browser. Other custom visual families are retained without conversion. Their complete article-by-article manual visual review was not repeated as a separate screenshot audit, so this report does not claim pixel-level manual inspection of every custom figure.

The regular test run writes screenshots to ignored `test-results/mermaid/`. Curated review images remain behind the existing `MERMAID_REVIEW_SCREENSHOTS=1` opt-in. The test run did not update curated images.

## Technical findings and fixes

### Corrected — Approved citation mismatch in three-puruṣa caption

- Affected source: `mermaid-diagram-registry.cjs`, rendered in `articles/krishna-vishnu-tattva.html`.
- Expected: cited verses support the three forms and their displayed functions.
- Actual: CC Madhya 20.252 is about three principal śaktis. CC Madhya 20.251 directly supports the three puruṣa forms and functions.
- Fix: remove 20.252 from the caption after senior approval. The registry is authoritative and the article was regenerated through the existing builder.
- Verification: [CC Madhya 20.251](https://vedabase.io/en/library/cc/madhya/20/251/) versus [20.252](https://vedabase.io/en/library/cc/madhya/20/252/).
- Disposition: corrected as explicitly approved. No graph, label, tone, title, note, or article prose changed.

No verified rendering, viewer, registry-topology, or content-generation defect was found in the approved diagrams. No Mermaid runtime, palette, CSS, or approved graph was changed.

## Validation evidence

| Check | Result |
| --- | --- |
| `npm ci` | Passed from the committed lockfile. Three existing packages installed; npm reported zero vulnerabilities. |
| `node build_exact_explorer.js` twice | Passed after the approved caption correction. SHA-256 hashes were identical across both builds for all 26 generated HTML files. |
| `node validate_static_site.js` | Passed. Seven tabs, twelve skandhas, 110 stories, 23 expanded cards, and embedded-script syntax validated. |
| `node validate_bhagavatam_integration.js` | Passed. All 110 source rows matched; seven tabs and generated content checks passed. |
| `node validate_mermaid_diagrams.js` | Passed. Exactly twelve IDs, phase order, placements, source labels, relationships, tones, single figure/viewer/assets per article, pinned Mermaid 12.4.1, and retained Kapila custom map validated. |
| `npm test` | Passed after the approved caption correction and dotted/solid assertions. Twelve existing Chromium Playwright tests passed. Mermaid CDN import required network-enabled execution. |
| Dotted-edge regression | The existing all-viewport and mobile/desktop viewer checks assert that Uddhava `D_B`/`D_C` and Radha `H_I` retain Mermaid's dotted-edge class and repeated short dash-gap pattern. Their ordinary solid counterparts retain the solid-edge class and do not use a repeated short pattern. Zero-length dash-array entries are ignored when classifying the computed pattern. This accounts for Mermaid's solid-path animation arrays, which can contain non-zero path-length values without forming a dotted pattern. |
| `git diff --check` | Passed after the final approved changes. |
| Content preservation | The regenerated Krishna–Vishnu article differs only in the approved scripture caption. Source prose, all graph nodes/edges/tones, other registry entries, and existing custom figures remain unchanged. |

The `npm test` Chromium suite checks button labels, keyboard actions, focus restoration, diagram reachability, and overflow. A basic contrast calculation for the shared prose, muted, accent, and control text colors against their light backgrounds measured 6.52:1 to 14.14:1. This is a practical check, not formal accessibility certification. Cross-browser, device, advanced performance, and formal WCAG checks were intentionally excluded by the approved scope clarification. Performance was reviewed structurally: the shared renderer uses a single Mermaid import promise, only renders visible figures, and guards in-flight renders. No benchmark or layout-shift metric was collected.

## Documentation updates

- `AGENTS.md` now states that routine audits should reuse the Chromium suite and avoid extra browser engines, frameworks, CI matrices, or benchmark tooling. It also records a restrained future-article diagram workflow.
- `EDITORIAL_STYLE_GUIDE.md` clarifies the division between mandatory engineering rules, visual/editorial guidance, and setup instructions.
- `README.md` corrects the navigation-tab count from six to seven and names Chromium in its Mermaid test description.

## Deferred review items

1. Optional scholarly follow-up: verify the specialized mādanākhya-mahābhāva terminology against Ujjvala-nīlamaṇi and authoritative commentaries. The approved Radha diagram remains unchanged.
2. Review the Kapila custom and Mermaid figure overlap for editorial redundancy. Both are retained pending approval.
3. Legacy custom figures received structural inventory and sampled inspection only, not a complete per-figure screenshot audit. Consider broader manual sampling in a future maintenance pass. No conversion to Mermaid is recommended solely for uniformity.
