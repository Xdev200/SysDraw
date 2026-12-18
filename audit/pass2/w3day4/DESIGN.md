# Pass 2 · Week 3 · Day 4 design sketch (W3-4, written before the code)

Branch `audit-pass2/week3` from `f2173f3`. Source: `audit/08-microcopy-rewrites.md` (20 items). Gate from `WEEK3-PLAN.md` Day 4: each After string present, each Before string gone; existing e2e strings migrated.

## Rules
- Display strings only. No ids, storage keys or schema change, so no migration.
- No emoji in UI (W2-7 `tests/emoji.test.js`). The audit's After strings carry none; the emoji in its Before column (💡 👍 🔒 📅 📚 ↺ 🗑) were already replaced by SVG icons in W2-7.
- No C7 third-party names (Days 2–3 tests) and no unlabelled numbers in landing demo checks (slice52).
- slice50 (label fit) and slice51 (arrows) must still pass.

## Reconciliation of all 20 items at `f2173f3`

| # | Item | Status at f2173f3 | Current text | Planned |
|---|---|---|---|---|
| 1 | Instruction pill | Done W1-10 (`1604132`) | "Drag a part onto the canvas…" | none |
| 2 | Score line, solved | Done W1-7 (`c83160e`) | "All {n} checks pass." / "{ok} of {n} checks pass…" | none |
| 3 | Score line, no star | Done W1-7 | "Pass {need} more checks to earn your first star." | none |
| 4 | Success toast 1★ | Done W1-7 | "1★ earned. {fail} checks still failing." | none |
| 5 | No new XP | Done W1-7 | "No new XP. Beat your best score to earn more." | none |
| 6 | Hint toast, all pass | Open | title "Looks good", body "All checks pass. Hit Check to claim your stars!" | change |
| 7 | Hint toast, all revealed | Open | "Every failing check already has its hint shown in the Scenario panel." | change |
| 8 | Hint button | Partial: emoji gone (W2-7), "∞" still shown when unlimited | "Hint ∞" | change |
| 9 | Save toast | Open | "Design saved in this browser." | change |
| 10 | Reset scenario | Partial: confirm added W1-9 (`be37b93`), menu label unchanged | menu "Reset scenario" | label only |
| 11 | Clear canvas | Partial: confirm added W1-9, menu label unchanged | menu "Clear canvas" | label only |
| 12 | Locked toast | Open | "Solve the previous scenario to unlock this one." | change |
| 13 | Campaign subtitle | Open | "Solve scenarios to unlock the next. Orange outline = today's daily challenge." | change |
| 14 | Daily badge | Open | "Daily +75 XP" | change |
| 15 | Coach step 2 | Open (colour word changed to "orange port" in W2-2a) | "Drag from the orange port on the right edge of a node…" | change |
| 16 | Learn first | Open | "Learn first 3 concepts" | change |
| 17 | Affiliate block | Done W1-1 (`6347d4f`) | `AFFILIATES:[]` | none |
| 18 | Profile reset | Open | confirm "Reset all progress?" | change |
| 19 | Landing demo checks | Partial: "Scale: 100K RPS" fixed in W3-7 Day 1 | problem "SPOF on one server", fix "No SPOF" | change |
| 20 | Free-build panel | Open | "Sandbox mode: … press Check for a quick sanity review (no XP)." | change |

Count: 7 done, 10 open, 3 partial (#8, #10, #11) plus #19 partial. Today: 11 open/partial items, #6–#16 and #18–#20.

## Before → after for the open and partial items

| # | File | Before (current) | After |
|---|---|---|---|
| 6 | js/app.js `hintBtn` | "Looks good" / "All checks pass. Hit Check to claim your stars!" | title "All checks pass", body "Press Check design to collect your stars." (read together: the audit's After sentence) |
| 7 | js/app.js `hintBtn` | "Every failing check already has its hint shown in the Scenario panel." | "Every failing check already shows its hint in the Scenario tab." |
| 8 | js/app.js `updateHeader`, index.html | `#hintLeft` = "∞" when unlimited | empty when unlimited; the remaining count still shows when hints are limited. `aria-label` stays "Hint, unlimited" (slice49). |
| 9 | js/app.js `saveDesign` | "Design saved in this browser." | "Saved in this browser only. Use Export JSON to keep a copy." |
| 10 | index.html File menu | "Reset scenario" | "Reset to starting design…" |
| 10 | js/app.js reset confirm | "Reset this scenario?" / "The canvas goes back to … You can undo the canvas change with ⌘Z." | **kept**. The audit's confirm ("Discard your design and saved copy for {title}?") predates W1-9: Reset now keeps a backup of the saved copy and the canvas change can be undone, so the current text is more accurate. |
| 11 | index.html File menu | "Clear canvas" | "Clear canvas…" |
| 11 | js/app.js clear confirm | "Clear the canvas?" / "This removes {n} components and {m} connections. You can undo it with ⌘Z. …" | **kept**. The audit's "This can't be undone." is false since W1-9 added undo. |
| 12 | js/app.js `openScenario` | "Solve the previous scenario to unlock this one." | same tier as previous: "Solve “{prev.title}” first." Across a tier boundary the lock is "60% of the previous tier solved", so: "Solve 60% of the {prev.tier} scenarios first." |
| 13 | js/app.js `showCampaign` | "Solve scenarios to unlock the next. Orange outline = today's daily challenge." | "Solve a scenario to unlock the next one. Today's daily challenge (+75 XP) has an orange outline." |
| 14 | js/app.js scenario panel | "Daily +75 XP" | "Today's daily · +75 XP bonus" |
| 15 | js/onboarding.js step 2 | "Drag from the **orange port** on the right edge of a node and drop it on another node to draw an arrow. (Add a second component first if you need one.)" | "Drag from the **orange dot** on a part's right edge and drop it on another part. Need two parts? Add one more first." |
| 15 | js/onboarding.js step 2, narrow | "Tap the **orange port** on a node, then tap another node to draw an arrow. Dragging from the port works too. (Add a second component first if you need one.)" | "Tap the **orange dot** on a part, then tap another part. Dragging from the dot works too. Need two parts? Add one more first." |
| 16 | js/app.js Learn first summary | "Learn first {n} concepts" | "Read first (optional) · {n} concepts" |
| 18 | js/app.js profile | confirm "Reset all progress?" | "Delete all XP, stars, streak and badges on this browser? Saved designs stay. This can't be undone." (verified: it deletes only `profile.v1`) |
| 19 | js/landing.js problem | "SPOF on one server" | "One server: one crash takes the site down" |
| 19 | js/landing.js fix | "No SPOF" | "No single point of failure" (same jargon, so it goes too) |
| 20 | js/app.js free-build panel | "Sandbox mode: drag components, wire them up, then press **Check** for a quick sanity review (no XP)." | "Free build: no scenario and no XP. Check design runs 4 basic checks (entry, database, monitoring, everything wired)." |

Coach step 2 keeps "orange" rather than the audit's "blue": the port was recoloured in W2-2a and the word is styled to match it. The audit's "dot" replaces "port".

## Existing tests that assert old strings
- `tests/e2e/slice17.js`: `/SPOF/i` and `/No SPOF/i` on `#lChecks` → match the new wording.
- `tests/e2e/slice35.js`: `/Daily +75 XP/` badge → match "Today's daily · +75 XP bonus".
- slice49 checks the hint button's `aria-label`, which is unchanged.

## Not in scope
- The "SPOF" badge drawn on the landing demo canvas node and the landing copy "SPOFs, bottlenecks, latency…" are not in item #19 (demo checks). Listed for the user.
- The campaign button "Free build sandbox" keeps its name.
