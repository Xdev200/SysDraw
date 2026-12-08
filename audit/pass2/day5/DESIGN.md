# Pass 2 · Day 5 design sketch (written before the code)

Items (definitions: `audit/10-roadmap.md`, rows W5-1, W5-2, W5-4, W5-3; background `audit/05-accessibility.md` A1, A2, A4, A5, A8, A9 and the "Non-drag alternative for connecting" proposal). Commit order: W5-1, W5-2, W5-4, W5-3.
No stored-data change (no new keys, nothing in `profile.v1`, `design.*`, `draft.*`), so no migration; slice19 must still pass.

## W5-1 keyboard-operable canvas (builds on the Day 4 `armed` state and `gesture()` model)

```ts
nodeLabel(n): string          // "Web/App Server" or "Web/App Server 2" when the type appears more than once
announce(msg): void           // writes to #sr, a visually hidden role=status region (shared with W5-2)
neighbor(fromId, dir): number | null   // nearest node in an arrow direction (score = along + 2·across)
freeSpot(x, y): {x, y}        // first non-overlapping cell, spiral from (x, y), grid W+24 × H+24
addPartKb(type): Node         // next to the focused / last node, else canvas centre; then focuses the new node
arm(id, by: 'ptr' | 'key')    // armed + who armed it (decides the prompt text)
```

| Where | Key | Result |
|---|---|---|
| Palette (`<button class=pi>`, one tab stop, roving) | ↑ ↓ Home End | move between parts |
| | Enter / Space (keyboard click, `detail===0`) | add the part at the canvas centre, or beside the focused node, then focus it. A mouse click still opens Inspect (desktop); a tap still adds (≤768 px) |
| Canvas node (`g`, `tabindex` roving, `role=button`, `aria-label="Web/App Server, 1 outgoing, 0 incoming connections"`) | ← ↑ ↓ → | move focus to the nearest node in that direction |
| | Shift + arrows | nudge the node 10 px (one undo step per press) |
| | Enter / Space | Inspect that node (does not open the phone drawer). In connect mode: connect to it |
| | C | connect mode from this node: prompt in `#armNote` and `#sr`: "Connecting from X. Arrow keys choose a part, Enter connects, Escape cancels." |
| | Delete / Backspace | remove the node and its arrows; focus goes to the nearest remaining node |
| | Escape | cancel connect mode (focus stays) |
| Anywhere | Ctrl/⌘ + Enter | Check design (so a keyboard user does not have to tab back to the header) |

- `draw()` rebuilds the SVG, so it remembers which node had focus and restores it after rebuilding. The focus handler only records the roving id (no redraw).
- Focus ring: `.node:focus-visible rect` gets a cobalt 4 px outline plus a glow, not colour alone.
- **Inspect → Connections** (same model for touch and keyboard): when a node is inspected, the Inspect tab lists its outgoing and incoming arrows, each with a labelled ✕ remove button, plus "Add connection" (select of other parts + button). New state `inspectId` (node id, cleared when the node goes). This is the proposal's item 4; it also gives touch users a way to remove an arrow. A "remove part" button for touch is **not** added (not in the roadmap row).
- Help: File → ⌨ Keyboard help (a dialog listing the keys above) and a visually hidden description on `#cv`.
- Edges are not focusable; they are managed through the Connections list.

## W5-2 dialog semantics and live regions

- `modal()` sets `role=dialog`, `aria-modal=true`, `aria-labelledby` (first heading in the content, else `aria-label`), the ✕ gets `aria-label="Close dialog"`, focus moves into the dialog (the labelled heading, `tabindex=-1`), the app behind (`header`, `main`) gets `inert` (this is the focus trap), and `closeModal()` removes it and returns focus to the opener. `askConfirm` keeps `alertdialog`.
- `#toasts` is `role=status aria-live=polite`. Check results are announced through `#sr`: "{score line} Failing: A; B; C" (first three).
- Acceptance reading: the roadmap's "axe has 0 serious on the 8 screens" cannot be met by this row alone (the serious ones are `color-contrast`, W2-2). W5-2 is checked by focus-inside-modal, dialog name, focus return, and "axe: no dialog/ARIA rule fires; serious count reported before and after".

## W5-4 targets

Track switch buttons ≥32 px tall, header buttons ≥32 px (all breakpoints), canvas toolbar buttons, drawer ✕ and File-menu rows ≥32 px, port hit area ≥24 px (already 28 px mouse / 44 px coarse since Day 4: asserted). Measured by a size table over every visible control at 1440 / 768 / 375 (`day5.js`): none under 24 px, header controls ≥32 px.

## W5-3 reduced motion

`@media (prefers-reduced-motion: reduce)`: no animations or transitions anywhere in the app (coach ring pulse, toast slide, XP pop, drawers, hover lifts, panel fades), `scroll-behavior:auto`. `confetti()` returns immediately when the preference is on. Acceptance: with emulated reduced motion `#confetti` never displays on a 3★ solve; `document.getAnimations()` is empty while the tour and toasts run.

## Measurements (`audit/tools/day5.js`, same script before and after)

`#selftest`; axe on the Day 4 screens with impact breakdown; keyboard-only build of b1 to 3★ with a mouse-event counter (expected before: cannot start); focusable palette / node counts; live regions; modal semantics and focus return; size table; reduced-motion probes; screenshots.
