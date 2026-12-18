# Pass 2 · Week 3 · Day 4

Branch `audit-pass2/week3` from `f2173f3`. Local commits only.

## What shipped

**W3-4** (`033dd42`, apostrophe fix in `b870bc2`): the open and partial microcopy items from `audit/08-microcopy-rewrites.md`. The reconciliation of all 20 items is in `DESIGN.md`.

| # | Where | Before (`f2173f3`) | After |
|---|---|---|---|
| 6 | Hint toast, all checks pass | "Looks good" / "All checks pass. Hit Check to claim your stars!" | "All checks pass" / "Press Check design to collect your stars." |
| 7 | Hint toast, all revealed | "Every failing check already has its hint shown in the Scenario panel." | "Every failing check already shows its hint in the Scenario tab." |
| 8 | Hint button | "Hint ∞" | "Hint" (the count still shows when hints are limited; `aria-label` stays "Hint, unlimited") |
| 9 | Save toast | "Design saved in this browser." | "Saved in this browser only. Use Export JSON to keep a copy." |
| 10 | File menu | "Reset scenario" | "Reset to starting design…" (confirm from W1-9 kept) |
| 11 | File menu | "Clear canvas" | "Clear canvas…" (confirm from W1-9 kept) |
| 12 | Locked toast | "Solve the previous scenario to unlock this one." | "Solve “{prev.title}” first." At a tier boundary: "Solve 60% of the {prev.tier} scenarios first." |
| 13 | Campaign subtitle | "Solve scenarios to unlock the next. Orange outline = today's daily challenge." | "Solve a scenario to unlock the next one. Today's daily challenge (+75 XP) has an orange outline." |
| 14 | Daily badge | "Daily +75 XP" | "Today's daily · +75 XP bonus" |
| 15 | Coach step 2 | "Drag from the orange port on the right edge of a node and drop it on another node to draw an arrow. (Add a second component first if you need one.)" | "Drag from the orange dot on a part's right edge and drop it on another part. Need two parts? Add one more first." (narrow layout rewritten the same way) |
| 16 | Learn first summary | "Learn first 3 concepts" | "Read first (optional) · 3 concepts" |
| 18 | Profile reset confirm | "Reset all progress?" | "Delete all XP, stars, streak and badges on this browser? Saved designs stay. This can't be undone." |
| 19 | Landing demo checks | "SPOF on one server" / "No SPOF" | "One server: one crash takes the site down" / "No single point of failure" |
| 20 | Free-build panel | "Sandbox mode: drag components, wire them up, then press Check for a quick sanity review (no XP)." | "Free build: no scenario and no XP. Check design runs 4 basic checks (entry, database, monitoring, everything wired)." |

Already done before today: #1–#5 and #17 (Week 1). No ids, storage keys or schema changed.

Decisions:
- #10/#11: only the menu labels changed. The audit's confirm texts predate W1-9 undo; "This can't be undone" would be false for Clear, so the W1-9 confirms stay.
- #12: across a tier boundary the lock is the 60% rule, not the previous scenario, so the toast says that instead of naming one scenario.
- #15: keeps "orange" (the port colour since W2-2a) instead of the audit's "blue".
- #19: "No SPOF" in the fix state is the same jargon, so it changed too.

Bug found and fixed during testing: the #18 text contains "can't", and the apostrophe closed the inline `onclick` string, so Reset progress threw "missing ) after argument list". slice55 caught it; the apostrophe is now escaped (`b870bc2`).

## Tests migrated
- `tests/e2e/slice17.js`: `/SPOF/i` and `/No SPOF/i` → the new check wording.
- `tests/e2e/slice35.js`: `/Daily +75 XP/` → `/Today's daily · +75 XP bonus/`.

## New tests
- Unit `tests/w3-4-microcopy.test.js`: 22 tests, one per item #1–#20 plus the kept W1-9 undo wording and the tier-boundary lock text. On `f2173f3`: 7 pass, 15 fail. On HEAD: 22/22.
- e2e `tests/e2e/slice55.js`: 80 checks at 1440 and 375. On `f2173f3`: 26 pass, 54 fail. On HEAD: 80/80. Checks rendered After strings, absence of Before strings, no clipping, and no page errors.

## Images (`images/`, `shots.js`)
Before (`f2173f3`), after and side-by-side compare at 1440 and 375: landing demo problem and fix, campaign, daily badge + Learn first, hint toast, save toast, locked toast, File menu, Clear and Reset confirms, profile, free build, coach step 2.

## Commits

| Commit | What |
|---|---|
| `4fc7c86` | Design sketch |
| `a645bb9` | Before screenshots at `f2173f3` |
| `033dd42` | W3-4 rewrites; slice17 and slice35 migrated |
| `b870bc2` | Unit test, slice55, old/new runs; profile confirm apostrophe fix |
| `186d242` | After screenshots and compares |
| this commit | CHANGELOG and after-gate outputs |

## Gates

| Gate | Before (`f2173f3`, Day 3 after) | After |
|---|---|---|
| unit | 116/116 | 138/138 (+22 W3-4) |
| e2e | 1385 PASS, ALL PASS | 1465 PASS, ALL PASS (+80 slice55) |
| selftest | 51 pass / 0 fail | 51 pass / 0 fail |
| axe colour-contrast, 96 states | 0 (407 incomplete) | 0 (355 incomplete) |
| slice19 saved-design compatibility | pass | pass (22 PASS) |
| slice50 / slice51 / slice52 | pass | pass (14 / 58 / 36 PASS) |
| slice53 / slice54 names | pass | pass (96 / 98 PASS) |
| reference solutions | all 39 grade 3★ | all 39 grade 3★ |
| 72-screen shots | 72 ok | 72 ok |
| controls inventory | — | same counts as Day 3 |

## Left for the user
- At 375 the shorter "Hint" button lets the File button move up onto the same header row. Cosmetic; visible in `compare-file-menu-375.png`.
- The "SPOF" badge on the landing demo canvas node and the landing copy "SPOFs, bottlenecks, latency…" still use the jargon. Not part of #19 (demo checks).
- The campaign button "Free build sandbox" keeps its name.
