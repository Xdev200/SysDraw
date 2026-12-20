# Week 5 plan · technical, SEO and accessibility (Days 1–7)

Overlap first (see `OVERLAP.md`): W5-1, W5-2, W5-3, W5-4, W5-5, W5-7, W5-8 and W5-9 shipped in Week 1. Open: W5-11, W5-10, W5-6.

| Day | Item | Deliverable | Gate |
|---|---|---|---|
| 1 | Overlap check, design, plan, regression guard for the shipped W5-1..W5-5, W5-7..W5-9 | `OVERLAP.md`, `DESIGN.md`, `WEEK5-PLAN.md`, `CHANGELOG.md`, `tests/w5-overlap.test.js` | Unit all pass; full e2e ALL PASS; selftest 51/0; axe 0; overflow 0; payload unchanged |
| 2 | **W5-11** dead Pro cleanup: delete pricing modal body, checkout, license UI, Pro config blocks and pricing CSS; keep `showPricing` stub, `PRO_ENABLED:false`, `isPro`/`proLocked`, and `pro/plan/license` profile fields | Smaller bundle, no pricing code; `tests/w5-11-pro-cleanup.test.js` | Selftest updated and 0 fail; `slice2`, `slice19`, `slice43/47/49` pass; payload same or smaller; saved profile with `pro/license` round-trips |
| 3 | **W5-10** 52 inline handlers → `data-act` delegated listeners; `script-src 'self'` | `js/actions.js` or dispatcher in `app.js`; `vercel.json` CSP; `slice65` | 0 inline `on*` attributes; 0 CSP violations across the walk at 1440 and 375; full e2e; selectors in slice32/41 and the share-card unit test updated |
| 4 | **W5-6** generator: `scripts/build-pages.js` → `learn/index.html`, 215 `learn/<id>/index.html`, `learn/learn.css`; brand-name mapping; committed output | Concept pages + index | Pages render without JS; canonical, OG; links to `/?app=1`; C7 name test 0 hits; no emoji; SPA payload unchanged |
| 5 | **W5-6** story pages `learn/<id>/story/index.html` ×200, `sitemap.xml` (417 URLs), `slice66` | Story pages + sitemap | `/sitemap.xml` 200 with ≥415 URLs; raw story page >300 words; all sitemap URLs 200; axe 0 serious; overflow 0 at 375 |
| 6 | Follow-ups and polish from Days 2–5 (e.g. 404 links between pages, duplicate-topic pages, learn page contrast, optional `?topic=` deep link) | Small slices | Existing gates |
| 7 | Week 5 verification and `WEEK5-SUMMARY.md`; optional live mobile LCP check for W5-5 only if a deploy is approved | Summary, gate outputs | Full gates; `slice19` saved-design compatibility |

Order reason: W5-11 first removes 3 inline handlers inside the pricing modal and shrinks Day 3. W5-10 before W5-6 so the new pages are written against the strict CSP (they ship with no JavaScript).

Per day: sketch first, small commits as xdev200, before/after outputs, no push, merge or deploy without the user's go-ahead.

## Decisions for the user (Days 2–7)
1. **W5-6 story URLs:** every story id equals a concept id, so a story cannot share `/learn/<id>/` with its concept. Proposed: story pages at `/learn/<id>/story/` (417 sitemap URLs). Alternative: stories only as a section on the concept page, which gives ~217 URLs and misses the "≥415 URLs" acceptance test.
2. **W5-6 third-party names in source content:** 11 backend concepts, 7 frontend concepts (titles such as "Design Twitter/X") and 9 stories still name products or brands, and the JSON is read-only. Proposed: the generator maps them to generic wording at render time. Alternative: publish the text as written.
