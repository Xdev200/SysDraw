# Pass 2 · Week 4 · Day 1 CHANGELOG: overlap check, Week 4 design and plan, regression guard

Branch `audit-pass2/week4`, from `audit-pass2/week3` at `640dd0b`. Local commits only; nothing pushed, merged or deployed. No product code changed.

## Overlap (details in `OVERLAP.md`)
- **W4-1** local date for daily and streak: already shipped in Week 1 Day 6 (`203668a`).
- **W4-2** funnel analytics: already shipped in Week 1 Day 6 (`a4838b2`).
- **W4-3** OG/Twitter meta, `og.png`, `robots.txt`, `sitemap.xml`: shipped in Week 1 Day 6 (`33a516b`). The share card PNG itself is **not built**.
- **W4-4** trust block: not done. `ebook/` is in `.vercelignore`, and live `/ebook/SysDraw-Learning-Guide.pdf` returns 404. No feedback channel is named in the repo.
- **W4-5** streak activity from story reads or Checks: not done, product decision.
- **W4-6** Pro off: satisfied (`PRO_ENABLED:false`). **W4-7** account sync: later.

## Day 1 slice: regression guard for the already-shipped items
- `tests/w4-overlap.test.js` (8 tests): `today()` uses local date parts and no UTC; streak keeps a negative gap; daily pool is playable, unsolved, not open, stored per day; profile keeps `streak`, `bestStreak`, `lastDay`, `dailyDone`; the funnel events are wired; analytics is local by default and refuses absolute endpoints; OG/Twitter tags and 1200×630 `og.png`; Pro off.
- `tests/e2e/slice59.js` (30 checks, 1440×900 and 375×812): OG tags and `og.png` 200; 01:00 IST rollover and 23:59 IST same day; streak 1 → 2 across local midnight; daily ≠ b1 once b2 unlocks; funnel `first_node > first_connection > first_check > first_pass` once each (mouse at 1440, `addNode`/`connect` at 375 where the Parts drawer hides the palette); analytics local; no Pro UI; no overflow; no console/page errors. Picked up automatically by `run-all.js`.
- Docs: `OVERLAP.md`, `DESIGN.md` (types, data model, module layout, edge cases for the share card, trust block and streak activity), `WEEK4-PLAN.md` (Days 1–7).

## Gates
| Gate | Before (`640dd0b`) | Day 1 |
|---|---|---|
| Unit tests | 308 / 308 | **316 / 316** (+8) |
| e2e `run-all.js` with `AXE_CORE` | 1652 PASS, 58 slices, ALL PASS | **1682 PASS, 59 slices, ALL PASS** (+30) |
| Selftest | 51 pass, 0 fail | **51 pass, 0 fail** |
| Axe color-contrast (96 states) | 0 violations | **0 violations** (0 below threshold, 378 incomplete) |
| Day 7 screens axe | 0 serious | **0 serious** |
| Keyboard flow | 6/6, 3★, 0 mouse | **6/6, 3★, 0 mouse** |
| Layout overflow 375 / 768 / 1440 | 0 | **0** |
| Payload compressed (landing / app) | 27 req / 185.2 KB | **27 req / 185.2 KB** |
| Controls signatures | unchanged | **unchanged** |
| 72 audit screenshots | ok | **72 ok** |

`onboarding.png` restored clean; untracked audit and ebook-preview files untouched. No storage schema change.

## Decisions needed from the user (Days 2–7)
1. W4-4 feedback link destination (GitHub issues, email, or form).
2. W4-4 ebook CTA target (publish the PDF on the site, or a store page).
3. W4-5 whether a story read, a Check, both or neither counts toward the streak (default: solves only).
