# Pass 2 · Week 4 · Day 3 CHANGELOG: W4-3 share card polish

Branch `audit-pass2/week4`, from Day 2 `6ed589f`. Local commit only; nothing pushed, merged or deployed.

## Shipped (`js/share.js`)
- **Long and custom titles**
  - Titles are cleaned first: line breaks and repeated spaces collapse to one space, and zero-width and control characters are dropped. A blank title falls back to "Free build".
  - `fitTitle()` shrinks the title font in 2 px steps before it drops any words: 58 → 36 px in the split layout, 50 → 32 px in the wide layout. Only at the minimum size does it wrap to the line limit (3 lines split, 2 lines wide) and end the last line with an ellipsis. Trailing spaces and punctuation before the ellipsis are removed.
  - Very long unbroken words are split by code point, and every line stays within the text width.
  - In the split layout the title is top-anchored in a fixed band (y 204–424), with line spacing tightened if needed, so it never reaches the status row (centred at 470) or the URL. In the wide layout the title width is computed from the status/URL block on the right, with a 48 px gap.
- **Free build, not checked, empty and star states**
  - The label above the title is now `SCENARIO`, `CUSTOM SCENARIO` (custom scenarios) or `FREE BUILD` (was `SANDBOX`).
  - Before a Check the card says "Not checked yet". After a Check it shows 3 drawn stars and "N of 3 stars", for N from 0 to 3. Stars are clamped to 0..3.
  - An empty canvas still downloads a card. Its panel reads "Empty canvas" with "Add parts to show your design here" underneath.
  - Fixed: in the wide layout the "N of 3 stars" text ran into the third star. The label now starts 24 px after the stars.
- **Diagram framing**
  - New **wide layout** for wide horizontal diagrams (aspect ≥ 2.6, and only when it draws the diagram larger): the label and title sit on the left of a band under the header, with the status and URL on the right, and a full-width panel (1072×274) below. b1's three parts in a row and 5–6 part pipelines use it.
  - The split panel (tall and square diagrams, empty canvas) grows from 588×394 to 588×430.
  - The margin inside the diagram SVG goes from 30 to 14 (edges are straight lines between parts, so nothing is clipped), and panel padding goes from 28 to 16.
  - Diagrams are never drawn above 1.6× their own size, centred, and contained in the panel padding.
  - Scale on the card: b1 row about 1.43×; 6-part pipeline about 0.74× (node labels about 9.6 px, up from about 0.35× in the Day 2 panel); 6-part vertical stack about 0.57× (up from about 0.48×).
- **Native share with download fallback** (`deliverCard()`)
  - If `navigator.share` and `navigator.canShare({files:[file]})` accept a PNG `File`, the card opens the native share sheet. Success toasts "Share card shared".
  - If the user cancels (`AbortError`), nothing happens: no toast and no download.
  - If native share is missing, cannot share files, or throws any other error (for example `NotAllowedError`), the card downloads as before with the "Share card saved" toast.
  - Plain Export PNG is unchanged. No storage change.

## Samples (`audit/pass2/w4day3/`, rendered from the running app in headless Chrome)
- `share-card-wide.png`: 6-part pipeline, wide layout
- `share-card-wide-custom-long-title.png`: wide layout, custom scenario, long title ellipsised on 2 lines
- `share-card-long-title.png`: split layout, long title on 3 lines with ellipsis, 2 stars
- `share-card-long-word.png`: wide layout, very long unbroken word
- `share-card-freebuild.png`, `share-card-freebuild-empty.png`: free build with a design, and free build on an empty canvas
- `share-card-b1-notchecked.png`: b1 before a Check
- `share-card-empty.png`, `share-card-tall.png`, `share-card-zero-stars.png`

## Tests
- `tests/w4-3-share-polish.test.js` (+13): title clean-up, wrapping and ellipsis, `fitTitle` shrinking and truncation, labels and status text, `cardInput` kinds and star clamping, layout choice, `fitDiagram` containment/centring/scale cap, wide-layout gain over the Day 2 panel, and `deliverCard` success, cancel, and fallback cases.
- `tests/e2e/slice61.js` (+46, at 1440×900 and 375×812): long, custom, unbroken-word and multi-line titles stay inside the text area; wide layout choice and label size; free build, empty canvas, not checked and 0–3 star cards; mocked native share success, `AbortError` cancel (no download, no toast), error fallback, `canShare` false fallback, and no-`navigator.share` download; no CSP violations, overflow, or console/page errors.
- `tests/w4-3-share-card.test.js`: the download assertion now points at `deliverCard()`, which holds the download fallback.

## Gates
| Gate | Day 2 (`6ed589f`) | Day 3 |
|---|---|---|
| Unit tests | 326 / 326 | **339 / 339** (+13); snippets 15/15; story-lint 22/22 |
| e2e `run-all.js` with `AXE_CORE` | 1730 PASS, 60 slices | **1776 PASS, 61 slices, ALL PASS** (+46) |
| slice61 | — | **46 / 46** |
| Selftest | 51 pass, 0 fail | **51 pass, 0 fail** |
| Axe color-contrast (96 states) | 0 violations | **0 violations** (0 below threshold, 378 incomplete) |
| Day 7 screens axe | 0 serious | **0 serious** |
| Keyboard flow | 6/6, 3★, 0 mouse | **6/6, 3★, 0 mouse** |
| Layout overflow 375 / 768 / 1440 | 0 | **0** |
| Payload compressed (landing / app) | 28 req / 188.5 KB | **28 req / 190.5 KB** (+2.0 KB for the polish) |
| Controls signatures | — | unchanged |
| 72 audit screenshots | ok | **72 ok** |

Only the `after` pass was run; the Day 2 `after/` folder is the baseline. `onboarding.png` is clean, and the untracked audit and ebook-preview files were not touched.

## Known limits
- Very tall diagrams (6+ parts stacked) are still small on the card (about 0.57×). The split panel is already close to the full card height.
- A truncated title can end mid-word (for example "documen…"), which is normal for ellipsis.
- Native share could not be tried on a real phone or share-capable desktop browser here; it was checked with mocked `navigator.share`/`canShare`.
