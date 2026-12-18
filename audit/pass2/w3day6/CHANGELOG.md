# Pass 2 · Week 3 · Day 6 CHANGELOG: W3-5 tips before hints, W3-6 Hinglish lang and brief switch

Branch `audit-pass2/week3`, from `7de6425` (Day 5). Local commits only; nothing pushed or deployed.

## W3-5: tips as the first Hint steps
- The Hint button now shows the scenario's `tips[]` in data order, one per click, before any failing check's hint. All 39 scenarios have 3 tips, so the order is **Tip 1 of 3 → Tip 2 of 3 → Tip 3 of 3 → Hint** (the failing check's hint), then the next failing check as before.
- Each tip shows as a toast titled "Tip k of 3", and the shown tips stay listed under a **Tips** heading in the Scenario panel, before and after Check.
- Tips are free: they do not call `spendHint()` and do not raise `attemptHints`, so the no-hint bonus stays. Check hints cost what they did before.
- The per-row "Reveal hint" button still reveals that row's hint directly.
- If every check already passes, Hint still says "All checks pass". Free build and custom scenarios have no tips, so Hint goes straight to check hints.
- Reset: `openScenario` resets `tipsShown`. `resetDesign` (Reset scenario) now also clears `revealed`, `attemptHints` and `tipsShown`; before, it kept revealed hints. `freeBuild` resets them too.
- Tip rows use their own `.tip` class, not `.rule`, so checklist row counts are unchanged.
- Migrated tests that assumed the first Hint shows a check hint: `slice1` and `slice24` now walk past the scenario's tips first. `slice24` also checks that the tips appear and no check hint shows before them. W3-4 microcopy is unchanged.

## W3-6: `lang="hi-Latn"` and Hinglish briefs
- Reader: the story article (`article.rdcol.story`: full story, mini story, "coming soon") has `lang="hi-Latn"`. In Standard mode the Hinglish nudge ("Is topic ki ek … Hinglish kahani bhi hai") and the snippet box ("Code mein dekho") are marked too. Standard text and the pager stay unmarked, and `<html lang="en">` is unchanged.
- `brief_hi`: added to all 39 built-in scenarios, placed after `brief`. Each is a Hinglish rendering of the English brief, with no C7 third-party name and no emoji. Scenario ids and component ids are unchanged, and the field is additive, so saved designs and progress load as before (slice19 passes).
- Switch: a "Standard | Hinglish" group (`role=group`, `aria-label="Brief language"`, `aria-pressed` buttons) sits just above the brief and reuses the reader's `.rdtabs` look. The chosen button uses the existing `ghost.on` style.
- The Hinglish brief renders with `lang="hi-Latn"`; the Standard brief has no `lang`.
- The choice is stored in `ui.briefLang` (additive key) and survives reloads and scenario switches, including across tracks. Default is Standard.
- A scenario without `brief_hi` (custom scenarios) shows no switch and the Standard brief, whatever is stored.
- Focus stays on the chosen switch button after switching.
- Requirements heading top at 1440×900, all 39 scenarios: max 512 px in Standard and 528 px in Hinglish (limit 600). At 375 the max is 713 px (fi3); the gate only covers 1440×900, and the panel scrolls.

## Tests
| Test | Old (`7de6425`) | New |
|---|---|---|
| `tests/w3-5-w3-6-tips-hinglish.test.js` | 40/82 | 82/82 |
| `tests/e2e/slice57.js` | 12/66 | 66/66 |

Outputs: `unit-w3-5-w3-6-{old,new}-code.txt`, `slice57-{old,new}-code.txt`.

## Gates
| Gate | Before (`7de6425`, Day 5 after) | After |
|---|---|---|
| unit | 218/218 | 300/300 (+82) |
| e2e | 1543 PASS, ALL PASS | 1610 PASS, ALL PASS (+66 slice57, +1 slice24) |
| selftest | 51 pass / 0 fail | 51 pass / 0 fail |
| axe colour-contrast, 96 states | 0 (378 incomplete) | 0 (378 incomplete) |
| slice19 saved-design compatibility | pass | pass (22 PASS) |
| slice32 lazy stories | pass | pass (20 PASS) |
| slice56 story bridge | pass | pass (78 PASS) |
| 72-screen shots | 72 ok | 72 ok |
| controls inventory | 15 button signatures | 15 button signatures (+110 button instances from the switch) |

The first full gate run had one failure, "Export PNG downloads a file" in slice1. It ran at the same time as the after-screenshot capture, and both use `/tmp/sd-dl`. slice1 alone then passed, and a full e2e rerun on its own gave 1610 PASS, ALL PASS (`after/run-all-rerun.txt`).

## Images (`images/`, `shots.js`)
Before (`7de6425`), after and side-by-side compares at 1440 and 375: brief panel, Hint 1–4 toasts and panels, reader story and Standard, for b3 and fi3. After only: the Hinglish brief for b3 and fi3.

## Commits
| Commit | What |
|---|---|
| `c2bdc0a` | Design sketch |
| `f496c81` | Before screenshots at `7de6425` |
| `de660ae` | W3-5 tips, W3-6 hi-Latn, `brief_hi` and switch |
| `dc02e25` | Tip rows off the `.rule` class; slice1 and slice24 migrated; switch style fix |
| `750cc9f` | Unit test, slice57, old/new runs |
| `6c6390f` | After screenshots and compares |
| this commit | CHANGELOG and gate outputs |

## Decisions for the user
- All 3 tips show before the first check hint. The roadmap wording is "tip 1, then tip 2, then the check hint". Say if you want it to stop after tip 2.
- Tips are free (no hint spent, no-hint bonus kept).
- Reset scenario now also clears revealed hints, where before it kept them.
- The Hinglish briefs are new copy and have not been reviewed by a Hinglish reader.
