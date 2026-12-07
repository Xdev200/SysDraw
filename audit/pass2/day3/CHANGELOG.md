# Pass 2 · Day 3 changelog

Branch `audit-pass2/week1` (box checkout, no remotes, nothing pushed or deployed), on top of Day 2 `57aae39`. Author `xdev200 <xdev200200@gmail.com>`. Items are the ones defined in `audit/10-roadmap.md`. Design sketch written first: `DESIGN.md`.

## Commits

| Hash | Item | What |
|---|---|---|
| 68a9435 | design | `DESIGN.md`: types, panel order, copy, storage keys. |
| f5c028c | baseline | `audit/tools/day3.js` + `before/` (run-all, selftest, axe, Lighthouse, screenshots). |
| 665ade0 | W3-1 | A1 a1 model credits the atomic stock decrement, not the queue. A2 `replica` rule needs DB → Replica (Server → Replica alone fails). A3 hint names the sync / semi-sync failover trade-off. A4 label "Message Queue / Log" (palette, Inspect, landing diagram, README, rule hints). Long node names wrap to two lines. slice22. |
| c83160e | W1-7 | Score line says what the number means. Partial-credit toast: "2★ earned · 2 checks still failing. +172 XP". Toasts capped at 2. Achievements merged into one toast. Confetti at 3★ only. slice23. |
| 9bd56ef | W1-6 | Requirements = the graded checks, as a checklist right under the brief (☐ before Check, ✅/❌ after). Learn first collapsed by default, state remembered. Stale note after an edit. selftest +6. slice24. |
| 1604132 | W1-10 | Empty-canvas card with one instruction and "Add Client" / "Add Browser". Tip pill shows step 1, then the pan / Delete tips for 8 s after the first arrow, then never again. selftest +2. slice25. |

## Acceptance (roadmap)

| Item | Roadmap check | Result |
|---|---|---|
| W1-6 | 1440×900 Requirements heading top <600 px | **815 → 351 px** (768×900: 471 px). |
| W1-6 | checklist lists the checks before the first Check | **0 → 11 rows** (roadmap says 9; b1 has 11 graded rules since W1-2, the list is the graded list). |
| W1-7 | 1★ toast contains "still failing" | "1★ earned \| 3 checks still failing. …" (slice23, three loose nodes on b1). |
| W1-7 | ≤2 `.toast` at any time | max seen **4 → 2** (MutationObserver on `#toasts`, slice23 and `day3.js`). |
| W3-1 | Server → Replica alone fails "Database has a replica" | Fails (slice22, real mouse). DB → Replica passes. All e2e solutions still pass. |
| W1-10 | empty canvas shows `.empty-state`, gone after first node | Yes, also gone after a palette drop, back after undo / Clear. |

## Test counts

| Check | Before | After |
|---|---|---|
| `tests/e2e/run-all.js` | ALL PASS, 368 PASS lines, 21 slices | ALL PASS, **447** PASS lines, **25** slices (slice22 +13, slice23 +19, slice24 +22, slice25 +22, slice18 unchanged count) |
| `#selftest` | 29 PASS / 0 FAIL | **37** PASS / 0 FAIL |
| story-lint | PASS (22 cases) | PASS (22 cases) |
| snippets | 15/15 | 15/15 |
| legacy fixture (slice19) | pass | pass (no schema change) |

Existing tests edited: slice1 (hint persists: the hint now sits inside its checklist row), slice7 (Learn first starts collapsed: the test opens it before clicking a card), slice18 (label "Message Queue / Log").

### axe (violations / nodes), same 9 screens as `before/checks.json`

Identical before and after on every screen: landing 2/20, appFirst 2/2, emptyCanvas 2/2, checkResult 3/3, campaign 4/93, learn 2/3, reader 2/2, profile 4/45, inspect 2/2. Nothing new from the checklist, the card or the `.sr` state words. (Day 2 listed checkResult as 2/2 because it used a different Check state; this run's before is 3/3 for the same b1 partial design.)

### Lighthouse (local, headless, single run; mobile numbers are noisy ±10)

| Page | Before | After |
|---|---|---|
| landing mobile | 58 / 96 / 100 / 100 | 58 / 96 / 100 / 100 |
| landing desktop | 89 / 96 / 100 / 100 | 91 / 96 / 100 / 100 |
| app mobile | 67 / 100 / 100 / 100 | 70 / 100 / 100 / 100 |
| app desktop | 89 / 100 / 100 / 100 | 89 / 100 / 100 / 100 |

(perf / a11y / best-practices / SEO.) No regression.

## Screenshots (`before/` and `after/`, 1440 / 768 / 375)

- `panel-first-load-{1440,768,375}.png`: first view of b1.
- `partial-check-{1440,768,375}.png`: 2★ Check with the toasts up.
- `empty-canvas-{1440,768,375}.png`: empty b1 canvas.
- `after/queue-label-1440.png`: the wrapped "Message Queue / Log" node.

Best two for showing the user: `after/panel-first-load-1440.png` (checklist visible above the fold, empty-canvas card) and `after/partial-check-1440.png` (stars, honest score line, ✅/❌ rows, two toasts).

Raw outputs: `before|after/{checks.json, day3-summary.txt, run-all.txt, lighthouse.txt, unit.txt}`. Tools: `audit/tools/day3.js` (selftest, axe, measurements, screenshots), `lh-day1.sh` (Lighthouse, kept in `/workspace/audit-tools`).

## Judgement calls

1. **11 checks, not 9.** The roadmap's "9 for b1" predates W1-2, which added the allow-list and arrows rules. The checklist is the graded list, so it shows 11. The two sanity rules come last.
2. **No toast at 0★.** Microcopy #4 only covers solved states. A toast on every failing Check while iterating is noise, and the panel already shows the line and the ❌ rows. Revisit if first-time users miss it.
3. **"Review" block removed from scenario view.** Stars, score line and XP now sit under the Requirements heading, and the rows are the same ones as before the Check, so there is one list instead of two. Free build keeps its Review block (it has no checklist).
4. **Old `reqs` bullets kept**, collapsed as "What the client asked for (n)". Nothing deleted from the data; they overlap with the graded labels but carry the story wording.
5. **Label is "Message Queue / Log"**, without "(Kafka)" (the roadmap wording). The Kafka-style trade-off text in the component card is untouched. `cname()` already stripped the parenthesis on nodes, so only the palette and Inspect panel changed visibly.
6. **Tip pill hides by itself.** Roadmap says "hides after the first connection". It shows the pan / Delete tips for 8 s after the first arrow, then `ui.tipDone=1` hides it for good. A saved design that already has arrows never shows it.
7. **No schema change.** New keys `ui.learnOpen`, `ui.tipDone` are additive UI preferences, absent means default. No migration needed; the legacy fixture slice passes.
8. **3★ replay wording.** "No new XP. Beat your best score to earn more." is wrong at 3★ (nothing to beat), so 3★ replays say "No new XP. You already hold the top score here."
9. The tour's "You're ready" toast is skipped when another toast is already visible, so the first Check in the tutorial shows the result, not three stacked messages.

## Open issues

- **375 px:** the canvas is off-screen (side panel + palette fill the width), so the empty-state card is not visible there. That is W1-4's job (canvas-first layout ≤768 px); slice25 asserts the card logic at 375 and the geometry at 768. Re-check the card after W1-4.
- The "Learn first" card sits at ~950 px at 1440×900 now (collapsed, below Requirements and Targets), as the roadmap asks.
- Box note: `/workspace/audit-tools/node_modules` and `tests/e2e/node_modules` were missing at the start of Day 3 (box refresh). Reinstalled outside git (`npm install` in both, `--no-package-lock` for the e2e one). `package.json` untouched.
- W1-8 (canvas outlines for failing rules) builds on the row structure here: rows keep `.rule` / `.rule.f` and the `lastRes.rs[i]` index.
