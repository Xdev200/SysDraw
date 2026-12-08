# Pass 2 · Day 5 changelog (W5-1, W5-2, W5-4, W5-3)

Branch `audit-pass2/week1`, on top of Day 4 (`0fecc6c`). Author xdev200. Nothing pushed or deployed, no remotes. No stored-data change, so no migration; the slice19 legacy fixture still passes.

## Commits
| Hash | Item |
|---|---|
| `99ceacc` | Design sketch (`DESIGN.md`) |
| `4a0ede4` | Baseline: `before/` outputs, `audit/tools/day5.js` |
| `3f2feda` | **W5-1** keyboard-operable canvas |
| `fe28114` | **W5-2** dialog semantics and live regions |
| `3edfded` | **W5-4** 32 px targets (+ profile chip is a keyboard button) |
| `d07ab15` | W5-4 fix: chip keeps its visible text as its name (axe `label-content-name-mismatch`) |
| `92d3c19` | **W5-3** prefers-reduced-motion |
| (this commit) | Day 5 docs: CHANGELOG, `after/` outputs and screenshots |

## What changed
**W5-1.** Palette parts are real `<button>`s (one tab stop, ↑ ↓ Home End, Enter adds beside the focused part or in the middle, then focuses it; a mouse click still opens Inspect on desktop and a tap still adds on a phone). Canvas parts are focusable `role=button` with a name that includes connection counts ("Web/App Server, 1 outgoing, 1 incoming connections"). Arrows move focus to the nearest part, Shift+arrows nudge 10 px (one undo step each), Enter opens Inspect, `C` starts connect mode (arrows or Tab pick the target, Enter connects, Escape cancels, prompt in `#armNote` and `#sr`), Delete/Backspace removes the part and moves focus to the nearest one, Ctrl/⌘+Enter runs Check. `draw()` restores focus after every rebuild. Visible focus ring (thick cobalt stroke plus glow). Inspect → **Connections** list: "Sends to / Receives from" rows, a labelled ✕ per arrow, and "Add connection to ▾ + button" (this also gives touch users a way to add and remove arrows). File → ⌨ Keyboard help, and a screen-reader description on the canvas.
**W5-2.** `modal()` sets `role=dialog`, `aria-modal`, a name (first heading), labelled ✕ ("Close dialog"), moves focus into the dialog, makes `header` and `main` `inert` (the focus trap) and returns focus to the opener on close (File-menu items return to the File button). The Reader gets the same trap and focus return. `#toasts` is `role=status`; Check results are announced through `#sr` ("Check result: 2 of 3 stars. … Not yet: …").
**W5-4.** Header buttons, File-menu rows, track switch, canvas toolbar, drawer ✕, Connections ✕ and tour buttons are ≥32 px tall; brand link no longer 21 px. Port hit area was already 28 px (mouse) / 44 px (touch).
**W5-3.** One `@media (prefers-reduced-motion: reduce)` block removes every animation and transition in the app (coach ring, toast slide, XP pop, drawer slide, hover lifts); `confetti()` returns early; the Reader's smooth scroll becomes instant.

## Measurements (same scripts before and after)
| | Before | After |
|---|---|---|
| `run-all` | ALL PASS, 517 PASS, 27 slices | ALL PASS, 632 PASS, 31 slices (new slice28 W5-1: 55, slice29 W5-2: 24, slice30 W5-4: 25, slice31 W5-3: 11) |
| `#selftest` | 40 PASS | 46 PASS |
| Unit tests (story-lint, snippets) | 2/2 | 2/2 |
| Keyboard-only b1 build (day5.js) | cannot reach the palette | 3★, 0 mouse events |
| Controls under 24 px (1440 / 768 / 375) | 6 / 12 / 12 | 0 / 0 / 0 (smallest 28 / 32 / 32) |
| Header controls under 32 px | 29 / 49 / 49 | 0 / 0 / 0 |
| Modal: role / aria-modal / name / focus inside | none / none / none / no | dialog / true / yes / yes (focus returns to opener) |
| Lighthouse landing mobile · desktop (perf/a11y/bp/seo) | 68/96/100/100 · 91/96/100/100 | 58/96/100/100 · 91/96/100/100 |
| Lighthouse app mobile · desktop | 58/100/100/100 · 90/100/100/100 | 58/100/100/100 · 90/100/100/100 |

Lighthouse mobile performance is noisy on this box (the same code scores 58–70). No performance change is attributed to Day 5.

axe (violations / nodes / serious+critical nodes), `day5.js`:
| Screen | Before | After |
|---|---|---|
| landing | 2/20/5 | 2/20/5 (color-contrast) |
| app first | 2/2/1 | 1/1/0 |
| empty canvas | 2/2/1 | 1/1/0 |
| check result | 3/3/1 | 1/1/0 |
| campaign | 4/93/14 | 2/14/13 (color-contrast) |
| learn | 2/3/1 | 0/0/0 |
| reader | 2/2/1 | 0/0/0 |
| profile | 4/45/37 | 2/37/36 (color-contrast) |
| inspect | 2/2/1 | 1/1/0 |

The serious `scrollable-region-focusable` hit on every screen is gone (the palette and panels now have focusable content).

**Reading of the W5-2 acceptance ("axe 0 serious on the 8 screens").** Not fully met by this row: the remaining serious findings are all `color-contrast` (landing 5, campaign 13, profile 36), which is W2-2 in the roadmap. No dialog, ARIA, label, keyboard or target-size violation remains on any screen; the only other finding is a moderate `page-has-heading-one` / `heading-order` / `region`. The other acceptance, "focus is inside the modal on open (measure.js)", is met (`focusInside: true`).

Reduced motion (emulated): `#confetti` never displays on a 3★ solve (control without the preference: it does); no infinite animation during the tour (control: 1); toasts and buttons have no animation or transition.

## Raw outputs and screenshots
`before/` and `after/`: `run-all.txt`, `unit.txt`, `lighthouse.txt` plus the four `lh-*.json`, `checks.json` (every number above), `day5-summary.txt`, screenshots `header-1440.png`, `header-375.png`, `inspect-node-1440.png`, `keyboard-focus-1440.png`, `modal-1440.png`, `connect-mode-1440.png`. Best ones: `after/connect-mode-1440.png` (focus ring plus connect prompt) and `after/inspect-node-1440.png` (Connections list).

## Judgement calls
- **Delete.** A keyboard Delete falls inside W5-1 (roadmap row lists "Delete"), so Delete/Backspace on a focused part and the ✕ on each connection in Inspect are in. A touch "remove part" button is **not** added; the two Day 4 open questions (touch Delete button, 900 px drawer breakpoint) are still open and untouched.
- **Keyboard vs mouse click on a palette part** is told apart with `click.detail === 0`. A script calling `.click()` on a part therefore adds it instead of opening Inspect.
- **Focus trap by `inert`** on `header` and `main` rather than a Tab-key handler; Tab leaves the dialog only to the browser's own chrome.
- **Announcements** all go through one `#sr` region; `#armNote` lost its `role=status` so the connect prompt is not read twice. A Check with stars is announced by both the toast and `#sr` (some repetition).
- **Profile chip** (`#chip`) was click-only; made `role=button tabindex=0` with Enter/Space, because W5-4 lists it as a header control and W5-1 is "keyboard-only". Its name is its visible text (an `aria-label` caused an axe name mismatch).
- **Simulate** dots still animate under reduced motion (user-started, small, and a part of what the feature shows).
- `onboarding.png` (tracked) is rewritten by an existing e2e test run; it was already modified before Day 5 and is left uncommitted. A copy is in `/workspace/sysdraw-untracked-backup/`.

## Open issues
- `color-contrast` (W2-2) is the only serious axe finding left (landing 5, campaign 13, profile 36 nodes).
- The Connections list sits at the bottom of a long concept card; a keyboard or phone user has to scroll or Tab to it. Moving it above the card is a possible follow-up.
- Edges are not focusable; they are managed only from the Connections list.
- Learn-first concept cards and some other click-only `div`s outside the canvas are not keyboard buttons yet (not in this roadmap row).
- Pointer drag of a part still ignores `prefers-reduced-motion` (direct manipulation, by design).
