# Pass 2 · Day 4 changelog

Branch `audit-pass2/week1` (box checkout, no remotes, nothing pushed or deployed), on top of Day 3 `d561df4`. Author `xdev200 <xdev200200@gmail.com>`. Items as defined in `audit/10-roadmap.md`: **W1-4** canvas-first layout ≤768 px, **W1-5** pointer events. Design sketch first: `DESIGN.md`.

## Commits

| Hash | Item | What |
|---|---|---|
| 79c9462 | design | `DESIGN.md`: drawers, gesture model, measurements. |
| cf93317 | baseline | `audit/tools/day4.js` + `before/`. |
| 5096686 | W1-4 | ≤768 px: side panel and palette become drawers (📋 Panel, 🧩 Parts buttons next to Undo/Redo), canvas full width, scrim, ✕ Close, Escape, focus handling. Tap a part to add it. Mobile tour step 1 anchors to Parts. Toasts full width. slice26, slice25 re-check at 375, slice10 updated. |
| c2fe5aa | W1-5 | Mouse, touch and pen share one pointer-event model with pointer capture on `#cv`. Tap a port, then tap a node (or another port) to connect. `touch-action:none`. Bigger touch targets for ports and edges. slice27. |
| 6cd807e | W1-4 | After Check on a phone the result is scrolled into view; tap a toast to dismiss it (they covered the score line). |
| 8d59277 | W1-4 | The scroll happens inside the panel only, so the drawer header and tabs stay put. |

## Acceptance (roadmap)

| Item | Roadmap check | Before | After |
|---|---|---|---|
| W1-4 | 375×812: `#wrap` width ≥343 | **0 px** (page also 417 px wide, horizontal overflow) | **375 px**, viewport 375, no overflow |
| W1-4 | 768: `#wrap` ≥700 | 352 px | **768 px** |
| W1-4 | the mobile tour anchors to a visible canvas | step 1 pointed at an off-screen palette | ring on the 🧩 Parts button, then on the first part once Parts is open (slice26) |
| W1-4 | (Day 4 ask) slice25 empty-state card at 375 | card inside a 0 px canvas | card and Add Client inside the canvas and on screen (slice25 now asserts it at 375 and 768) |
| W1-5 | touch drag creates 1 edge | 0 edges (port off-screen, no touch handlers) | **1 edge** (CDP touch, slice27 and `day4.js`) |
| W1-5 | horizontal swipe does not navigate | pan did nothing | pans the canvas by the swipe distance, 0 navigations, `scrollX` 0, also from the screen edges |
| W1-5 | mouse e2e suite still passes | n/a | yes: all 25 older slices pass; mouse drag, connect, pan, Esc-cancel unchanged |

Also verified by touch at 375: tap-port → tap-node connects, tap-port → tap-another-port connects, repeat does not duplicate, same-port / background / Escape disarm, a 3 px finger wobble is a tap (no move), a finger drag moves the node by the drag distance, `touchcancel` mid-link leaves nothing stuck, an edge is selectable from 8 px away, Check opens the Panel drawer.

## Test counts

| Check | Before | After |
|---|---|---|
| `tests/e2e/run-all.js` | ALL PASS, 447 PASS lines, 25 slices | ALL PASS, **517** PASS lines, **27** slices (slice26 +40, slice27 +30; slice25 count unchanged, assertions strengthened; slice10, slice25 edited) |
| `#selftest` | 37 PASS / 0 FAIL | **40** PASS / 0 FAIL |
| story-lint | PASS (22 cases) | PASS (22 cases) |
| snippets | 15/15 | 15/15 |
| legacy fixture (slice19) | pass | pass (no storage change, no migration) |

### axe (violations / nodes)

Desktop screens, identical before and after: landing 2/20, appFirst 2/2, emptyCanvas 2/2, checkResult 3/3, campaign 4/93, learn 2/3, reader 2/2, profile 4/45, inspect 2/2.
375 canvas: **2/2 → 1/1** (`scrollable-region-focusable` is gone because the closed drawers are `visibility:hidden`; `page-has-heading-one` remains from Pass 1). New 375 screens, after only: Panel drawer open 1/1, Parts drawer open 1/1 (same `page-has-heading-one`).

### Lighthouse (local, headless, single run; mobile is noisy, 58–70 in earlier days)

| Page | Before | After |
|---|---|---|
| landing mobile | 58 / 96 / 100 / 100 | 58 / 96 / 100 / 100 |
| landing desktop | 90 / 96 / 100 / 100 | 91 / 96 / 100 / 100 |
| app mobile | 58 / 100 / 100 / 100 | 67 / 100 / 100 / 100 |
| app desktop | 90 / 100 / 100 / 100 | 91 / 100 / 100 / 100 |

(perf / a11y / best-practices / SEO.) No regression.

## Screenshots (`before/` and `after/`, 1440 / 768 / 375)

`first-load-*`, `empty-canvas-*`, `mid-build-*` (two parts on the canvas), `partial-check-*`; after only: `drawer-panel-375.png`, `drawer-parts-375.png`.

Best pair for the user: **`before/mid-build-375.png`** (no canvas at all: panel and palette fill the phone) and **`after/mid-build-375.png`** (toolbar with Undo / Redo / Panel / Parts, two parts on a full-width canvas). Also good: `after/empty-canvas-375.png` (Add Client card), `after/drawer-parts-375.png`, `after/partial-check-375.png` (result scrolled into view).

Note: `day4.js` was edited after the baseline run (screenshots now open scenarios with `{quiet:true}`, as the app does on page load). Before code ignores that flag, so the before screenshots are unchanged by it.

Raw outputs: `before|after/{checks.json, day4-summary.txt, run-all.txt, lighthouse.txt, unit.txt}`. Tools: `audit/tools/day4.js`, `lh-day1.sh`.

## Judgement calls

1. **Breakpoint stays at 768 px** (as the roadmap says). 769–1024 px keeps the three-column layout; at 769 the canvas is 269 px, at 820 (tablet portrait) about 320 px. See open issues.
2. **Panel and Parts toggles live in the canvas toolbar** next to Undo / Redo (always reachable, no header change). The header still wraps to 3 rows at 375 (157 px); compacting it is not in W1-4.
3. **Palette tap adds the part on phones** (HTML5 drag-and-drop does not exist on touch). On wider screens a tap still opens Inspect and drag still works. Inspect on a phone: tap a node on the canvas, then open Panel → Inspect.
4. **When the Panel drawer opens by itself:** after Check, and when the user opens a scenario (campaign, daily, Next, landing). Not on page load, draft restore or track switch (`openScenario(id,{quiet:true})`), so a visit starts on the canvas.
5. **Tapping a node does not open the drawer**, so tap-port → tap-target is not interrupted.
6. **A plain mouse click on a port also arms it** ("Tap another part to connect"), the same interaction as touch. Escape, a click on empty canvas or the same port disarms.
7. **Port hit area:** r = 14 px with a mouse (was 6), r = 22 px on a coarse pointer; edges 28 px wide on coarse pointers. Touch tap/drag slop is 10 px (mouse stays 3 px).
8. **Toasts are tap-to-dismiss on phones** and span the full width (they were offset by the two panel widths and covered the result).
9. Closed drawers are `visibility:hidden`, so they leave the tab order; opening moves focus to ✕ Close, closing returns it to the toggle.
10. No storage change: no migration, legacy fixture passes.

## Open issues

- **No way to delete a node or edge by touch.** Delete / Backspace is the only route; Undo and File → Clear canvas exist. The Inspect text still says "Press Delete…". Suggest a Delete button in the Inspect panel or on the selection (W5-1 territory).
- **769–1024 px canvas is tight** (269 px at 769). Raising the drawer breakpoint to ~900 px would fix tablets portrait; it changes more than W1-4 asked, so it is left for your call.
- Header is 3 rows tall at 375 (157 px of 812). A compact phone header (icons, overflow menu) would give the canvas ~100 px more.
- The U21 "swipe navigates to about:blank" report is a hypothesis; it did not reproduce in headless emulation before or after, so the swipe tests assert the safe outcome (pan, no navigation, no scroll) rather than a before/after difference.
- Keyboard-only canvas (W5-1) is still open; the pointer model here is the base for it.
- Pinch-zoom of the canvas is not implemented (`touch-action:none` disables the browser's page zoom over the canvas on purpose).
