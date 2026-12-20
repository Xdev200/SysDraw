# Pass 2 · Week 5 · Day 1 CHANGELOG: overlap check, Week 5 design and plan, regression guard

Branch `audit-pass2/week5`, from `audit-pass2/week4` at `6500ff5`. Local commits only; nothing pushed, merged or deployed. No product code changed.

## Overlap (details in `OVERLAP.md`)
- **Done in Week 1:** W5-1 keyboard canvas (`3f2feda`), W5-2 dialogs and live regions (`fe28114`), W5-4 targets (`3edfded`, `d07ab15`), W5-3 reduced motion (`92d3c19`), W5-5 lazy stories and `defer` (`1085cec`), W5-7 cache headers (`80e73b1`), W5-8 safe storage (`7f13e61`), W5-9 slice6 screenshot (`a93c5db`).
- **Open:** W5-11 dead Pro code, W5-10 inline handlers + strict `script-src`, W5-6 pre-rendered `/learn/` pages.
- **Inline handlers at HEAD:** 52 attributes = 49 `onclick` + 1 `oninput` + 1 `onkeydown` + 1 `ontoggle` (`js/app.js` 23, `js/reader.js` 14, `js/guide.js` 12, `js/onboarding.js` 3, `index.html` 0). CSP `script-src 'self' 'unsafe-inline'`.
- **Content counts:** 65 backend + 150 frontend = 215 concepts; 200 stories. Every story id is a concept id, so story pages need their own URL (`/learn/<id>/story/`) to reach ≥415 sitemap URLs.
- **Dead Pro footprint:** `js/app.js:410-423` (pricing, checkout, license; ~2.9 KB), `js/app.js:454`, `js/game.js:154-161`, `js/config.js:19-44`, `css/app.css:66-72`, `index.html:4,13` (`#proTag`, `#goPro`).

## Day 1 slice: regression guard for the already-shipped items
- `tests/w5-overlap.test.js` (13 tests): palette `<button>`s and keyboard add; focusable named parts, arrows, Delete, Connections list; dialog role/modal/label/inert/focus return; `role=status` regions; reduced-motion CSS and confetti; 32 px targets and port hit area; all scripts deferred and stories lazy; cache headers; `STORE.getJSON`, quarantine, schema + `MIGRATIONS`; slice6 writes outside the repo; `pro/plan/license` stay in `defProfile`; `PRO_ENABLED:false`.
- Docs: `OVERLAP.md`, `DESIGN.md` (W5-11, W5-10, W5-6 with types and module layout), `WEEK5-PLAN.md` (Days 1–7).

## Gates
Baseline = `audit/pass2/w4day7/after` (`6500ff5`, unchanged product code).

| Gate | Baseline (`6500ff5`) | Day 1 |
|---|---|---|
| Unit tests (`tests/*.test.js`) | 379 / 379 | **392 / 392** (+13) |
| `snippets` | 15 / 15 | **15 / 15** |
| `story-lint` | 22 cases PASS | **22 cases PASS** |
| e2e `run-all.js` with `AXE_CORE` | 1,912 PASS, 64 slices | **1,912 PASS, 64 slices, ALL PASS** |
| Selftest | 51 pass, 0 fail | **51 pass, 0 fail** |
| Axe color-contrast (96 states) | 0 violations | **0 violations** (0 below threshold, 290 incomplete) |
| Day 7 screens axe (9 screens) | 0 serious | **0 serious, 0 errors** |
| Keyboard flow | 6/6, 3★, 0 mouse | **6/6, 3★, 0 mouse** |
| Layout overflow 375 / 768 / 1440 | 0 | **0** |
| Payload compressed (landing / app) | 28 req / 192.3 KB | **28 req / 192.3 KB** |
| Controls signatures | — | **identical to baseline** |
| 72 audit screenshots | 72 ok | **72 ok** |

`onboarding.png` clean; untracked audit and ebook-preview files untouched. No storage schema change.

## Decisions needed from the user (Days 2–7)
1. W5-6 story URLs: `/learn/<id>/story/` (proposed, 417 sitemap URLs) or story text only inside the concept page (~217 URLs, misses ≥415).
2. W5-6 third-party names still in the read-only JSON: map to generic wording at render time (proposed) or publish as written.
