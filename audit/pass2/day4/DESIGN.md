# Pass 2 · Day 4 design sketch (written before the code)

Items (definitions: `audit/10-roadmap.md`): **W1-4** canvas-first layout ≤768 px, **W1-5** pointer events for canvas drag / pan / connect + tap port → tap target + `touch-action:none`.
No stored-data shape change (nothing touches `profile.v1`, `design.*`, `draft.*`), so no migration; slice19 (legacy fixture) must still pass.

## W1-4 layout (≤768 px only; ≥769 px is untouched)

```
header (wraps, as today)
main (position:relative)
  #wrap  100% wide — canvas, #cvbar [Undo][Redo][📋 Panel][🧩 Parts] (+ #asv, #armNote), empty-state card, tip, banner
  #side  drawer, left,  width min(340px, 84vw), slides in
  #pal   drawer, right, width min(300px, 84vw), slides in
  #scrim dims the canvas while a drawer is open; tap closes it
```

```ts
type Drawer = 'side' | 'pal' | ''            // body[data-drawer], at most one open
setDrawer(d: Drawer): void                   // sets body.dataset.drawer, aria-expanded on the toggles, re-places the tour
narrow(): boolean                            // matchMedia('(max-width:768px)')
addPart(type): Node                          // first free spot in the visible canvas (grid scan), used by palette tap and nowhere else
```

- Closed drawers are `visibility:hidden` (after the slide), so they are out of the tab order and the accessibility tree.
- Close: scrim tap, ✕ Close button in the drawer head, Escape, and (parts) picking a part.
- Auto-open of the Panel drawer: after **Check design**; when a scenario is opened by the user (campaign, daily, Next). Not on page load or draft restore, so a fresh visit lands on the canvas.
- Palette tap at ≤768 px **adds the part** (HTML5 drag-and-drop does not exist on touch) and closes the drawer. At >768 px a tap still opens Inspect and drag still works.
- Tapping a node updates the Inspect tab but does not open the drawer, so the tap-port → tap-target flow is not interrupted.
- Toasts span the full width (they were offset by the two panel widths). The incident banner moves below the toolbar.
- `body` height uses `100dvh` (fallback `100vh`).
- Tour: step 1 anchors to the 🧩 Parts button (or the first part once Parts is open) with touch wording; step 2 wording mentions tap-tap. Desktop wording and anchors unchanged.

## W1-5 interaction model (one model for mouse, touch and pen)

```ts
type Gesture = { id:number, stop():void }          // one active pointer at a time
gesture(ev:PointerEvent, move, end:(e,cancelled)=>void)
  // pointer capture on #cv (stable element: draw() rebuilds the nodes), listeners on window,
  // matches pointerId, a mouse move with no button counts as release (same as the old mousemove check)
let armed: number | null                           // node id waiting for a second tap
```

| Gesture | Down on | Behaviour |
|---|---|---|
| move node | node body | drag after a 3 px slop; tap (no move) = select + Inspect |
| draw edge (drag) | port | drag, release over a node = connect |
| draw edge (tap, tap) | port, then a node | a tap on a port (moved < 6 px) *arms* it: port glows, `#armNote` says "Tap another part to connect". The next tap on a node connects; a tap on the background, the same port, or Escape disarms |
| pan | background | drag pans, tap deselects and disarms |
| select edge | edge hit-line | pointerdown, as the mouse did |

- Port hit area: an invisible `.porthit` circle, r = 12 px with a mouse and r = 22 px on `(pointer:coarse)`, drawn above the node body.
- `touch-action:none` on `#wrap` and `#cv`. Palette items get `touch-action:manipulation`.
- Escape cancels a pending drag-link or an armed port (same key as today).
- The mouse e2e suite keeps passing unchanged (puppeteer mouse emits pointer events): this is the compatibility check.

## Measurements (`audit/tools/day4.js`, same script before and after)

`#wrap` width at 1440 / 768 / 375; Undo and the empty card inside the viewport; CDP touch drag from a port to another node (edges created); a horizontal swipe on the canvas (navigation / page scroll); selftest; axe on the Day 3 screens plus the 375 canvas and both drawers; screenshots at 1440 / 768 / 375.
