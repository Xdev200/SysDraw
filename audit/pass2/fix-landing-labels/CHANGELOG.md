# Fix: landing demo node label cropped

Starting tip `1db33cb` (Week 2 summary). Reported by Madhusudan: on the home page demo, the "Message Queue / Log" node text is cut off at the node's right edge.

## Root cause

- The landing demo draws every node label on one line, starting at x=58 inside a fixed 158x58 node.
- W3-1 (`665ade0`) renamed the queue label from "Message Queue" to "Message Queue / Log". At 12.5px/700 IBM Plex Sans that label is about 124px wide, so it ends near x=182, about 24px past the node's right edge.
- The queue node sits in the right-hand column (x=594, right edge 752) of a 770-wide SVG, so the overflow runs past the SVG edge and gets clipped. That is why it looks cropped rather than spilling onto the canvas.
- Not caused by the Week 2 Day 6/7 icon work: the label start x=58 has not changed since the landing page was added, and the icon box ends at x=47.
- The app canvas is not affected. It already wraps long names onto two lines (`nodeText`). All 49 types were measured at 1440 and 375, and the smallest right margin is 11px (Web/App Server).

## Fix

`js/landing.js`: `fitLabels()` measures each demo label against its node box (8px padding). A label that is too wide wraps onto two lines at the space nearest its middle, the same split the app canvas uses, so the queue reads "Message" / "Queue / Log". The full name stays in `textContent`. It runs when the landing is shown, again on `document.fonts.ready`, and on `loadingdone`, so it follows the real font. Labels that fit are left as they were. No CSS, token, or saved-design change.

## Commits

| Commit | What |
|---|---|
| `01fd13b` | Landing demo: wrap a node label that is wider than its node onto two lines |
| `ec0490e` | e2e slice50: landing demo (both states, 1440 and 375) and app canvas (all 49 types) labels stay inside their node box |
| this commit | CHANGELOG and gate outputs |

slice50 fails on the old code with 4 failures (queue overflow at 1440 and 375, in both demo states) and passes with the fix.

## Gates (after)

| Gate | Result |
|---|---|
| unit | 43/43 |
| e2e | 1097 PASS, ALL PASS (1083 before + 14 new in slice50; needs AXE_CORE set) |
| selftest | 51 pass / 0 fail |
| axe, 96 states | 0 colour-contrast violations |
| controls | same signatures as the W2-7 after run |
| pixel diff vs W2-7 after | 72 shots: 61 identical. 96 shots: 84 identical. The landing shots change where the queue label wraps. The other diffs are small and sit outside the demo nodes (focus ring, toast, cursor, learn motif) |
