# Day 8: the five follow-ups

Authorised by the owner after Day 7 ("Yes for all"). Five small commits on top of `32c51b4`, each with its own acceptance e2e slice. Box hashes are shown; the GitHub replay creates new hashes for the same commits.

| # | Commit | What changed | Acceptance test |
|---|---|---|---|
| 1 | `a1b63dd`, `f697c11` | **Touch-reachable Delete.** A `🗑 Delete` button in the canvas toolbar appears whenever a part or an arrow is selected (aria-label "Delete Web/App Server" or "Delete the selected arrow"). Inspect also has a "🗑 Delete this part" button, high in the panel. Both call the same `deleteSelection()` as the Delete key, so they are undoable and announced. The old copy "Press Delete to remove the selected node." is replaced. 1b: below 480 px Undo and Redo show icons only (aria-labels unchanged) so the toolbar stays on one row with Delete showing; found by slice27 (the wrapped toolbar covered a part). | `slice37` (17 checks, real touch taps at 375) |
| 2 | `962150f` | **Drawer / canvas-first layout at ≤900 px** (was 768). `NARROW` in `js/app.js` and the drawer media query in `css/app.css` now switch at 900 px, matching the landing page. iPad portrait (820, 834) gets a full-width canvas with Panel and Parts drawers. The Learn and reader media queries stay at 768. 901–1024 keeps three columns (canvas ≈ 401 px at 901, 524 px at 1024). | `slice38` (15 checks at 820, 900, 901, 1024); `slice10` and `slice26` geometry updated |
| 3 | `4b5315b` | **File menu opens fully on screen.** The header wraps below 1024 px, which pushed the right-aligned menu off the left edge (also at 1024, not only on phones). `placeMenu()` nudges it into the viewport and caps its height. Opening one menu closes the other. | `slice39` (23 checks: tap File, Save, Load, Clear + confirm at 375, 768, 820, plus 812×375 landscape) |
| 4 | `4a58d5d` | **Reload returns to the app.** `ui.view` (`app` or `home`) is remembered. A returning user who was last in the app skips the landing on reload and gets the autosaved design back. First-time visitors, the brand click (Home) and `#learn=` deep links still show the landing; going Home is remembered too. `app_open` now has `from: "return"` for these. | `slice40` (16 checks); `slice32` now starts its landing check from empty storage |
| 5 | `56b585e` | **Re-entering reopens the last scenario**, with its draft, instead of the next unsolved one. `ui.lastScenario` is an additive key written by `openScenario`. Boot uses it only if it is still playable in the current track, otherwise (and for legacy profiles without the key) the old next-unsolved rule. No schema change, so no migration. | `slice41` (10 checks incl. locked, unknown and missing key) |

## Verification on the final tree
| Check | Result |
|---|---|
| `tests/e2e/run-all.js` | **820 PASS / 0 FAIL**, 41 slices (`verify/run-all.txt`). Day 7 was 727 / 36. The five new slices add 81 (17 + 15 + 23 + 16 + 10); slice10 gained three widths (+12). |
| `#selftest` | 49 PASS / 0 FAIL |
| `node --test tests/*.test.js` | 11 / 11 |
| slice19 legacy storage fixture | 22 PASS (an old profile with no `ui.view` or `ui.lastScenario` loads unchanged) |
| axe (9 screens) | Identical to Day 7: `color-contrast` serious on landing 5, campaign 13, profile 36; nothing else serious (`axe/head8-checks.json`) |
| Lighthouse, compressed, mobile | landing perf 96 / a11y 96 / SEO 100, LCP 2.7 s; app perf 96 / a11y 100 / SEO 100, LCP 2.7 s (`verify/lh/summary.txt`). Desktop 99. Same as Day 7. |
| Day 8 smoke, Puppeteer, 1440 / 820 / 768 / 375 | **79 PASS / 0 FAIL** (`verify/smoke.txt`, 9 screenshots per width in `smoke/`). Now taps 🗑 Delete on touch widths, taps File → Clear (no keyboard fallback), and expects the reload to land on b1 with the design. |
| Payload | +0.9 KB compressed on the landing (145.6 vs 144.7 KB) |

## Before / after screenshots (left = `32c51b4`, right = after)
- Tablet portrait 820: `compare-app-820.png`. Before: 320 px canvas between two panels. After: 820 px canvas, Panel and Parts drawers.
- 1024 (three columns kept): `compare-app-1024.png`.
- Phone File menu: `compare-file-menu-375.png`, `compare-file-menu-768.png`, `compare-file-menu-820.png`, `compare-file-menu-1024.png`. Before: the menu is off the left edge with nothing tappable. After: all ten items on screen.
- Delete button on a phone: `after/delete-button-375.png`.
- Raw shots: `before/` and `after/` with `shots.json` (items on screen per width); tool `audit/tools/day8-shots.js`.

## Judgement calls
- The Delete button is in the toolbar (not floating on the part) so it is always on screen and never covers the canvas; Inspect repeats it for people already reading about the part.
- 900 px, not 1024: 901–1024 keeps three columns because desktop-sized small windows still work there; the landing page already used 900.
- "Home" is remembered, so a user who clicked the brand sees the landing again on reload. `?app=1` counts as having entered the app.
- `ui.lastScenario` ignores custom scenarios and anything locked or in another track.
- The smoke tool now fails if the reload shows the landing or opens something other than b1.

## Still open
Contrast (W2-2), LCP 2.7 s mobile, 1 h stale JS after deploys, beacon receiver, Day 2 and 5 carry-overs (see `WEEK1-SUMMARY.md`). The 901–1023 px range has a ≈400 px canvas.
