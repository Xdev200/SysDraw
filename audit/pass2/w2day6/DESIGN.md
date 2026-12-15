# Week 2 Day 6 design: W2-6 flat outlined icon set (49 types)

Written before any code. Roadmap row (`audit/10-roadmap.md`): *W2-6 Flat outlined icon set (49 types) replacing the glossy 3D icons. Files `js/icons.js`, `js/frontend-icons.js`. Acceptance: no `Gradient` or `filter="url(#blur)"` in the icon output. Every type renders (selftest).* Audit 09 target (palette item, canvas node rows): flat outlined two-tone icon, no blur, same node box.

Out of scope: emoji in nav, tabs and the File menu (W2-7, Day 7); the emoji in the component tuples (`C[k][0]`), which are content; `js/story-diagram.js` (the ebook diagrams do not use `ICON`, see 5.3); the three pre-existing issues (profile overflow at 375, clipped "Message Queue / Log" label, "Source Sans Pro").

## 1. Inventory

### 1.1 Types

"49 types" is 19 backend types (`BACKEND_C`) plus 30 frontend types (`FRONTEND_C`). `dns` and `cdn` appear in both tracks under the same id, so there are **47 distinct `ICON` keys**. 8 frontend keys are aliases that reuse a backend drawing because they are the same concept (`browser-client`=client, `load-balancer`=lb, `api-gateway`=gw, `auth-service`=auth, `object-storage`=s3, `search-service`=search, `web-worker`=worker, `analytics`=mon). Aliases never share a palette with their original (one is backend-only, the other frontend-only), so **39 drawings** cover the 47 keys. Every drawing must be distinct from every other drawing in the same track palette.

Today every icon is a glossy isometric 3D drawing on a 64-unit grid: per-hue linear and radial gradients injected into `#gdefs` at first use (`hg()`), a blurred drop-shadow ellipse (`SH()`, `filter="url(#blur)"`), white highlight strokes, and `<text>` labels in three icons (DNS, BFF, GET, plus "!"). Hex literals: `js/icons.js` 29, `js/frontend-icons.js` 34 (hex-literals test ceiling).

| Type id | Track · palette group | Current drawing (3D) | New metaphor (flat) | Icon category |
|---|---|---|---|---|
| `client` | backend | isometric laptop with glossy screen | browser window: frame, title bar, two dots | client |
| `browser-client` | frontend · Client | alias of client | alias of client (same concept) | client |
| `mobile` | backend | glossy phone slab | phone outline with home bar | client |
| `service-worker` | frontend · Client | isometric box with a dark screen and three LEDs | browser window with a circular "intercept" arrow inside | client |
| `design-system` | frontend · Client | three stacked isometric boxes | 2x2 shape swatches: square, circle, triangle, rounded square | client |
| `dns` | both · Edge & delivery | glossy globe with a "DNS" text badge | signpost: pole with two direction boards (name → where to go) | edge |
| `cdn` | both · Edge & delivery | glossy globe | globe: circle, meridian, equator | edge |
| `lb` / `load-balancer` | backend / frontend · Edge | isometric box with split arrows | one input forking to three outputs (horizontal fork) | edge |
| `gw` / `api-gateway` | backend / frontend · API | isometric box with a doorway | archway with an arrow passing through | edge |
| `reverse-proxy` | frontend · Edge & delivery | isometric box with arrows | wall with requests in on the left, forwarded out on the right | edge |
| `edge-functions` | frontend · Edge & delivery | glossy lightning polygon | code brackets < > with a bolt between them | edge |
| `rl` | backend | traffic light (three glossy spheres) | speed gauge: half-dial, ticks, needle | edge |
| `image-cdn` | frontend · Media | isometric box with a picture | picture frame: mountains and a sun | edge |
| `video-streaming` | frontend · Media | isometric box with a play triangle | rounded screen with a solid play triangle | edge |
| `server` | backend | isometric box with LEDs | rack server: two stacked units, LED dot and slot line each | compute |
| `micro` | backend | small isometric box | isometric cube (one small deployable unit) | compute |
| `worker` / `web-worker` | backend / frontend · Client | box with gears | gear: eight teeth, centre hole | compute |
| `bff` | frontend · API | isometric box with "BFF" text | phone on top wired to one server unit below (a backend for one front end) | compute |
| `rest-api` | frontend · API | isometric box with "GET" text | curly braces { } (JSON resource) | compute |
| `graphql-layer` | frontend · API | graph polygon with nodes | query tree: one square root wired to three child nodes | compute |
| `upload-service` | frontend · Media | isometric box with an up arrow | tray with an up arrow | compute |
| `cache` | backend | isometric box with a bolt | lightning bolt | data |
| `client-cache` | frontend · State & data | isometric box with a bolt and a dark slot | browser window with a small bolt inside | data |
| `origin-cache` | frontend · State & data | isometric box with bars | one server unit with a bolt above it | data |
| `sql` | backend | glossy cylinder | cylinder with one band | data |
| `nosql` | backend | cylinder with a leaf | document with folded corner and key/value rows | data |
| `replica` | backend | cylinder with a copy arrow | two cylinders, offset: primary (tinted) and copy (outline) | data |
| `s3` / `object-storage` | backend / frontend · Media | glossy bucket | bucket | data |
| `search` / `search-service` | backend / frontend · API | magnifier on a dark card | magnifier | data |
| `state-store` | frontend · State & data | isometric box with text lines | drawer cabinet: three drawers with handles | data |
| `queue` | backend | rounded tube with message blocks | pill-shaped pipe with three items in a row | realtime |
| `websocket-server` | frontend · Realtime | isometric box with two-way arrows | two opposite arrows (two-way channel) | realtime |
| `sse-endpoint` | frontend · Realtime | isometric box with waves | feed: source dot and three arcs (one-way stream) | realtime |
| `presence-service` | frontend · Realtime | glossy head with status dot | person with a solid status dot | realtime |
| `notification-service` | frontend · Realtime | glossy bell with red badge | bell with clapper | realtime |
| `auth` / `auth-service` | backend / frontend · Security | shield with a padlock | padlock with keyhole | security |
| `identity-provider` | frontend · Security | ID card with photo | ID card: portrait and two text lines | security |
| `mon` / `analytics` | backend / frontend · Observability | isometric monitor with a chart | line chart on two axes | observe |
| `error-tracking` | frontend · Observability | isometric box with "!" text | warning triangle with "!" (line and dot) | observe |
| `feature-flags` | frontend · Platform | glossy flag on a pole | flag on a pole | observe |

### 1.2 Where icons render

| Surface | Call | Size today | Size after | Notes |
|---|---|---|---|---|
| Palette item (`.pi .ic`) | `iconSVG(k,40)` (`app.js` paletteItem) | 40 px, CSS `filter:drop-shadow` on `.ic` | 40 px, no filter | next to the part name: decorative |
| Canvas node (`g.node`) | `ICON[n.t]()` inside an inner `<svg viewBox="0 0 64 64">` at x8 y6, 56 px | 56 px in a 180x68 node | 40 px at x14 y14 (vertically centred), label stays at x68 | the node `<g>` carries `role=button` and an aria-label: decorative |
| Requirement chips (`.chip`) | `iconSVG(t,22)` | 22 | 22 | next to the name |
| Inspector header | `iconSVG(inspectT,96)` | 96 | 64 | a 96 px outline icon would draw 7 px strokes; 64 keeps them under 5 px. Next to the h2 name |
| Campaign map cards (`.mn .ic`) | `campaignIcon()` → `iconSVG(t,34)` | 34 | 34 | next to the card title |
| Landing hero demo (`landing.js` nodeSVG) | `ICON[n.t]()` inside `<svg viewBox="0 0 64 64">` 48 px in a 158x58 node | 48 | 36 at x11 y11, label stays at x58 | demo is decorative; labels are text |
| PNG export | clones the canvas `<svg>` and inlines its own `<style>` (no page CSS) | 3D gradients copied via `#gdefs` | flat icons with resolved colour (5.1) | Pro feature |
| Guide, reader, ebook | none | - | - | `guide.js` and `reader.js` do not call `ICON`; `story-diagram.js` draws its own boxes |

## 2. Icon grammar

- **Grid**: `viewBox="0 0 24 24"`. Live area 2 to 22; keylines: circle r 8.5, square 16, portrait rect 10x19, landscape rect 18x14.
- **Stroke**: one width, `stroke-width="1.75"` set once on the icon's wrapper `<g>`. Rendered stroke is 1.17 px at 16, 1.75 at 24, 2.9 at 40 (close to the 2.5 px node border), 4.7 at 64. No child sets a stroke width.
- **Caps and joins**: `stroke-linecap="round" stroke-linejoin="round"` on the wrapper.
- **Colour**: `stroke="currentColor"`. The wrapper is `<g class="ico k-<category>">`; CSS sets `color:var(--ic-<category>)`. No hex, no `hsl()`, no gradients, no filters, no `<text>`.
- **Two tones from one colour**: the key shape of each icon (window, cylinder body, bucket, bell...) carries `fill="currentColor" fill-opacity=".14"`, a tint of the same category colour. Small solid marks (LED dots, status dot, play triangle, "!" dot) are `fill="currentColor" stroke="none"`. Everything else is `fill="none"`. So the only fills are `none` and `currentColor`.
- **Metaphor per category** (section 1.1): client = a device or browser frame; edge = routing and delivery shapes (globe, fork, arch, gauge, frame); compute = units of work (rack, cube, gear, braces, tree); data = storage shapes (cylinder, bucket, document, cabinet, bolt for caches); realtime = streams and signals (arrows, arcs, bell, pipe); security = lock and ID; observe = chart, warning, flag.
- **Category colours** (new tokens in `css/tokens.css`, all reuse palette raws except one new raw):

| Token | Value | Contrast on white / paper-2 / paper / wood (needs 3:1, WCAG 1.4.11) |
|---|---|---|
| `--ic-client` | `var(--c-chai)` #6B4226 | 8.63 / 8.49 / 7.33 / 6.52 |
| `--ic-edge` | `var(--cat-measure)` #3E5C63 | 7.20 / 7.08 / 6.12 / 5.44 |
| `--ic-compute` | `var(--c-ink)` #1F1A17 | 17.2 / 16.9 / 14.6 / 13.0 |
| `--ic-data` | `var(--c-indigo)` #2E4F94 (new raw) | 7.89 / 7.75 / 6.70 / 5.95 |
| `--ic-realtime` | `var(--cat-cause)` #7A3B52 | 8.16 / 8.02 / 6.93 / 6.16 |
| `--ic-security` | `var(--c-terra-ink)` #A8431F | 6.02 / 5.92 / 5.11 / 4.54 |
| `--ic-observe` | `var(--cat-analogy)` #8A6A12 | 5.06 / 4.97 / 4.30 / 3.82 |

  The icon category is the part's role, not its frontend palette group: `web-worker` sits in the Client group but is the worker gear (compute), because an alias must render the same everywhere. Colour is a secondary cue; shape alone identifies every icon (the contact sheet is checked in greyscale too).
- **Distinctness**: checked on a contact sheet at 16 and 24 px, and by `audit/tools/w2-icons.js`, which rasterises every icon at 16 px and reports the closest pairs within each track palette.

## 3. API

Callers do not change their calls:

- `ICON[t]()` still returns the icon's inner SVG markup, now a single `<g class="ico k-…">…</g>` in 24-unit coordinates.
- `iconSVG(t, size)` keeps its signature and returns `<svg viewBox="0 0 24 24" width height aria-hidden="true" focusable="false">`. New optional third argument `label`: when given, the svg gets `role="img"` and a `<title>` instead of `aria-hidden`. No caller needs it today.
- New `ICON_VB` constant (`'0 0 24 24'`) replaces the two hard-coded `viewBox:'0 0 64 64'` literals (`app.js` canvas node, `landing.js` nodeSVG). Both inner svgs also get `aria-hidden`.
- `ICON_CAT[t]` (new) maps every key to its category; tests read it.
- Transitional, removed in the last drawing commit: while categories are redrawn one commit at a time, `ICON_VB` is a function of the type (flat icons 24, legacy 64) so every intermediate commit renders. Legacy helpers (`hg`, `SH`, `box`, `cyl`, `sphere`, `GL`, the `#gdefs` gradient injection) are deleted at the end. The `#blur` filter and markers in `index.html` stay (markers are used by edges; the filter becomes unused and is left so this day does not touch index.html).

## 4. Accessibility

- Every icon today sits next to a visible text name (palette, chip, inspector h2, campaign title, node label), so all are decorative: the outer svg gets `aria-hidden="true" focusable="false"`. Canvas nodes keep their `role=button` + aria-label on the `<g>`.
- Meaningful icons (none today) use `iconSVG(t,size,label)`, which emits `role="img"` and `<title>`.
- Non-text contrast: every category colour is at least 3.8:1 on the surfaces icons sit on (table above).
- axe over the 96 states must stay at 0 contrast violations; icons have no text, so the change is in non-text contrast only, covered by the table.

## 5. Risks

### 5.1 PNG export (standalone SVG, no page CSS)
`exportPNG` clones the canvas svg into a data URL image, so neither `app.css` nor `tokens.css` applies: `currentColor` would resolve to black and `var(--ic-*)` would not resolve. Fix: before serialising, set a `color` presentation attribute on every cloned `.ico` to the resolved value of its category token (`getComputedStyle(document.documentElement).getPropertyValue('--ic-'+cat)`). The stroke/fill/width live as attributes on the wrapper `<g>`, not CSS, so they survive without a stylesheet. slice48 decodes the export SVG and checks every node has an icon whose `color` is a real colour, not `currentColor` and not empty.

### 5.2 `.node rect` and `.node text` selectors
`app.css` styles `.node rect` (fill, ink stroke 2.5, drop-shadow) plus `.node.sel rect`, `.node.armed rect`, `.node:focus-visible rect`; the export `<style>` repeats `.node rect`. These descendant selectors also hit every `<rect>` inside an icon (CSS beats presentation attributes), which would paint icon rects white with a 2.5 px ink stroke and a shadow. Fix: scope them to the node box, `.node>rect`. This also corrects today's 3D icons, whose rects were being repainted.

### 5.3 Ebook build
`js/story-diagram.js` runs in plain Node for the ebook; it defines its own `KINDS` and draws labelled boxes. It does not reference `ICON`, `iconSVG` or `icons.js`. Verified by grep; the ebook build is not affected. `js/icons.js` stays browser-only (it no longer touches `document` at load, which also makes it loadable in Node for the unit test).

### 5.4 Visual change
Every icon on every screen changes: the pixel diff will be non-zero on all states that show the palette, canvas, chips, inspector, campaign map or landing demo. The diff is explained per surface in the changelog. Node icon size changes from 56 to 40 px; label position does not move, so label clipping (including the pre-existing "Message Queue / Log") is unchanged.

### 5.5 Performance
The 3D icons inject up to 5 gradients per hue into the live DOM and blur a shadow per icon; flat icons have neither. Expected: equal or slightly better paint. icons.js + frontend-icons.js shrink. Lighthouse interleaved before/after confirms.

## 6. Saved-design compatibility

Type ids are not renamed, added or removed; `ICON` keeps all 47 keys and the `ICON[n.t]||ICON.client` fallback. Saved designs, imports, exports and URLs store only ids and positions, so nothing to migrate. No storage schema change.

## 7. Tests

- **Unit** `tests/icons.test.js` (runs `components.js`, `frontend-components.js`, `icons.js`, `frontend-icons.js` in a Node vm): every type in both tracks has an icon and a category; each icon output is one `<g class="ico k-…">` wrapper with the grammar attributes; every `iconSVG` has `viewBox="0 0 24 24"`; the only `stroke-width` is the wrapper's 1.75; every `fill` is `none` or `currentColor`; every `stroke` is `currentColor` or `none`; no hex, `hsl(`, `rgb(`, `Gradient`, `url(#`, `filter` or `<text`; no two drawings in one track produce the same markup. `tests/hex-literals.test.js` ceilings for the two icon files go from 29 and 34 to 0.
- **e2e** `tests/e2e/slice48.js`: renders both palettes and checks each part's icon svg (viewBox, computed stroke colour equals the resolved `--ic-<cat>` token, non-empty bbox, `aria-hidden`); drops all types on the canvas and checks each node icon the same way plus that the node box rect keeps its own stroke and icon rects do not get it; exports PNG (Pro test mode) and checks the serialised SVG has one `.ico` per node with a real colour, and the PNG decodes with non-background pixels where icons sit.
- **Selftest**: one new check, "every component type renders a flat icon" (all keys, no `Gradient`/`url(#blur)` in output). 49 → 50 PASS.
- **Gates** before and after, as Days 4 and 5: unit, e2e, selftest + day7 axe, w2-axe on 96 states, 72 stable screenshots, pixel diff 96 and 72, controls inventory, interleaved Lighthouse (mobile 3, desktop 2).
- **Compare images**: all-49 contact sheet before/after at 24 and 16 px; palette and canvas before/after.
