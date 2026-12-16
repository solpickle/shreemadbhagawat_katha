# Step 09 — CI and regression test optimization

## Modes

- `npm test` runs static-site and Mermaid registry validation, followed by the quick Chromium regression.
- `npm run test:full` runs the same validators and the complete Chromium suite.
- Pull requests run the quick mode. The existing Mermaid workflow's manual dispatch offers quick or full mode.

## Quick coverage

The two quick browser tests render all 32 approved diagrams at 390px and 1280px, checking node labels and counts, edge relationships, semantic tones, visible connectors, actual dotted strokes, centered or start-aligned layout, contained scrolling, page overflow, duplicate SVG IDs, and hidden source. The homepage test covers deferred hidden-tab rendering, both homepage sections, a representative legacy hash, scripture quotation presentation, and the character reference table. Viewer zoom, pan when the diagram exceeds its viewport, fit, close, and focus restoration are covered across five representative diagrams at phone and desktop widths.

## Timing and results

- Previous comparison: GitHub Actions run [49809980803](https://github.com/solpickle/shreemadbhagawat_katha/actions/runs/49809980803) ran 25 comprehensive browser tests in 2.6 minutes.
- New quick run on the local Windows machine: 2 browser tests passed in 26.4 seconds. The complete `npm test` command, including static checks, took 27.9 seconds.
- These timings come from different environments and test scopes. They indicate a faster routine check, not a like-for-like benchmark.
- `node validate_static_site.js`, `node validate_mermaid_diagrams.js`, `node validate_bhagavatam_integration.js`, JavaScript syntax checks, and `git diff --check` passed.
- The full suite was not run for this test-only change. It remains available through `npm run test:full` and manual workflow dispatch.

## Coverage retained in full mode

The comprehensive suite remains available for all seven viewport widths, every approved viewer combination, complete label reachability, the complete legacy-anchor set, resize and navigation regressions, touch panning, SVG ID isolation, and top-level and nested CDN recovery. Only the two network recovery cases use a longer per-test timeout. No additional browsers, dependencies, benchmark tools, or screenshot generation were added.

The quick console smoke check excludes the site's existing missing `/favicon.ico` request. Other browser console errors and uncaught page errors fail the check.
