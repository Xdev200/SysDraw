# Pass 2 · Week 4 · Day 2 CHANGELOG: W4-3 share card

Branch `audit-pass2/week4`, from Day 1 `8715c60`. Local commit only; nothing pushed, merged or deployed.

## Shipped
- **`js/share.js`** (new, 8.2 KB raw, about 3.6 KB gzip), loaded by `index.html` before `app.js`, exposed as `window.SysDrawShare`.
  - `renderShareCard(input?)` draws a **1200×630** PNG on a canvas:
    - Blueprint paper background with an ink rounded border.
    - Header: the SysDraw hexagon mark, the "SysDraw" wordmark, and the tagline "Learn system design by building".
    - Left column: a SCENARIO (or SANDBOX) label, the scenario title in Bricolage Grotesque (up to 3 lines, shrinks from 58 to 40 px, ellipsis after that), a row of 3 drawn stars with "N of 3 stars" (or "Not checked yet" before a Check), then "Built with SysDraw" and the site host.
    - Right column: a raised panel with the current diagram, fitted with contain.
  - The diagram comes from the same standalone SVG that Export PNG builds: pan removed, ports and hit areas hidden, category icon colours inlined. Selection and keyboard-arm styling are also dropped, so the card looks the same whatever is selected (checked: identical pixels with and without a selected part).
  - Colours and fonts are read from the `css/tokens.css` custom properties at draw time, so there are no hex literals. The card waits for `document.fonts` before drawing.
  - Helpers: `wrapLines(measure, text, maxWidth, maxLines)` (also splits a single overlong word) and `cardFileName(id)` → `sysdraw-card-<id>.png`, sanitised to `[a-z0-9-]`, or `sysdraw-card.png` for free build.
  - `shareCard()` renders the card, downloads it through the existing `download()`, and toasts "Share card saved". If rendering fails it toasts "Could not make the share card" and does not crash.
  - The URL shows `location.host`, falling back to `sysdraw-pink.vercel.app` on localhost or `file://`.
  - An empty canvas still downloads a card; its diagram panel reads "Empty canvas".
- **Entry points**
  - File menu: **Share card**, right after Export PNG (`#share`). It is not a Pro item.
  - Result panel, only after a Check: **Share card** (`#shareRes`). It sits beside "Read the story" when that link shows, and on its own row otherwise. This covers scenarios, custom scenarios and free build.
  - Plain **Export PNG** (`exportPNG()`) is unchanged and still downloads `sysdraw-design.png`.
- `css/app.css`: `.storylink` becomes a wrapping flex row so the two buttons sit side by side at 1440 and wrap at 375.
- Sample card from the running app (b1, 3 stars, headless Chrome): `audit/pass2/w4day2/share-card-sample.png`.

## Tests
- `tests/w4-3-share-card.test.js` (+10): API and 1200×630 size, wrapping, ellipsis and long-word split, file-name sanitising, script order and File menu placement, result-panel wiring, Export PNG unchanged, tokens with no hex, no third-party names or emoji, download and toast paths.
- `tests/e2e/slice60.js` (+48, at 1440×900 and 375×812): both entry points download `sysdraw-card-b1.png` as a 1200×630 PNG that is not blank and has diagram ink in the panel. Also checks:
  - no result button before a Check;
  - keyboard: Tab reaches the menu item, it has a focus ring, Enter activates both buttons, and focus stays on the result button;
  - Export PNG still plain;
  - free build gives `sysdraw-card.png` with the title "Free build";
  - an empty canvas still downloads;
  - no CSP violations, no overflow, no console or page errors.
- `tests/e2e/slice39.js`: the File menu item count goes from 10 to **11** because of the new Share card item. The fit and tappability checks are unchanged.

## Gates
| Gate | Day 1 (`8715c60`) | Day 2 |
|---|---|---|
| Unit tests | 316 / 316 | **326 / 326** (+10); snippets 15/15; story-lint 22/22 |
| e2e `run-all.js` with `AXE_CORE` | 1682 PASS, 59 slices | **1730 PASS, 60 slices, ALL PASS** (+48) |
| slice60 | — | **48 / 48** |
| Selftest | 51 pass, 0 fail | **51 pass, 0 fail** |
| Axe color-contrast (96 states) | 0 violations | **0 violations** (0 below threshold, 378 incomplete) |
| Day 7 screens axe | 0 serious | **0 serious** |
| Keyboard flow | 6/6, 3★, 0 mouse | **6/6, 3★, 0 mouse** |
| Layout overflow 375 / 768 / 1440 | 0 | **0** |
| Payload compressed (landing / app) | 27 req / 185.2 KB | **28 req / 188.5 KB** (+1 req, +3.3 KB for `js/share.js`) |
| Controls signatures | — | unchanged apart from the two new Share card buttons |
| 72 audit screenshots | ok | **72 ok** |

The gate runner's `after` pass was run once more after the slice39 count fix. The Day 1 `after/` folder is the baseline, so no separate `before` run was made. `onboarding.png` is clean, and the untracked audit and ebook-preview files were not touched. No storage schema change.

## Defaults chosen
- The card downloads only. Native share (`navigator.canShare` with files) is left for Day 3, as planned.
- The result-panel button appears only after a Check, as the design says ("result panel button after Check"). The File menu item works at any time.
- Free build shows the label SANDBOX above "Free build".

## Left for Day 3 (W4-3 polish)
- Long and custom titles: check Hinglish and custom-scenario titles, and tune wrapping.
- Free build and not-checked states: confirm the copy.
- Optional native share with a download fallback.
- Wide, short diagrams (such as b1's three parts in a row) sit small in the tall diagram panel. Consider a tighter panel or a larger minimum scale.
- Payload is +1 request. Lazy-loading `js/share.js` on first use is an option if the budget matters.
