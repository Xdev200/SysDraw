# W2 Day 6 (W2-6): flat outlined icon set — CHANGELOG

Branch `audit-pass2/week2`. Base `87486ca` (Day 5 tip). Design: `audit/pass2/w2day6/DESIGN.md`.

## Commits

| Commit | What |
|---|---|
| `c4a80b1` | DESIGN.md: inventory, grammar, category tokens, API, a11y, risks, tests |
| `a1aceb7` | foundation: `ICON_VB`, `iconSVG(t,size,label)`, `ICON_CAT`, `iconDef`/`iconAlias`; `--ic-*` tokens; `.node>rect`; PNG export inlines icon colour; legacy drawings scaled onto the 24 grid until redrawn; `w2-icons.js` |
| `8a324ed` | fix: an icons.js comment named a `var()` the token-resolution test could not find |
| `617632a` | client icons |
| `595168c` | edge icons |
| `5b4ccf9` | compute icons |
| `458450b` | data icons |
| `1c49975` | realtime icons |
| `063e98c` | security icons |
| `e8d3da3` | observability icons |
| `bb03c8d` | cleanup: legacy 3D helpers and the transitional scaler removed; icon files 0 hex |
| `d7a1e67` | acceptance tests: `tests/icons.test.js`, `tests/e2e/slice48.js`, selftest check |
| `8372e01` | tooling: `w2-iconshots.js` |
| `9e56e59` | before-gate outputs |
| `00b39e0` | e2e selector migration: slice27 and slice46 pick the node box with `.node>rect` |
| `e34423e` | after-gate outputs, compare images, this changelog |
| `32f4e1b` | restores `onboarding.png` to its Day 5 version: `8a324ed` used `commit -a` and swept in the pre-existing working-tree change. The net diff from 87486ca for that file is now zero, and the working-tree modification is back as it was |

Every intermediate commit renders: until a category was redrawn, its legacy 64-unit drawing was scaled by .375 onto the 24 grid, so the before/after of each commit is that category only.

## What changed

**Icons.** 47 icon keys cover the 49 types (19 backend + 30 frontend; `dns` and `cdn` are shared). 39 drawings; 8 frontend keys alias the backend drawing of the same concept. All are drawn for this project on a 24-unit grid with one stroke width (1.75), round caps and joins, `stroke="currentColor"`, and one tinted key shape (`fill="currentColor" fill-opacity=".14"`) as the second tone. No gradients, blur, `<text>`, hex or transforms.

**Colour.** Seven category tokens in `tokens.css`: `--ic-client` (chai), `--ic-edge` (slate), `--ic-compute` (ink), `--ic-data` (new raw `--c-indigo` #2E4F94), `--ic-realtime` (plum), `--ic-security` (terra ink), `--ic-observe` (ochre). `app.css` maps `.ico.k-<cat>` to them. All are at least 3.8:1 on every surface icons sit on.

**Sizes.** Palette 40 (drop-shadow filter removed), canvas node 56 → 40 (vertically centred, label unmoved), inspector 96 → 64, chips 22, campaign cards 34, landing demo 48 → 36.

**API.** `ICON[t]()` and `iconSVG(t,size)` keep their signatures. `iconSVG` adds `aria-hidden="true" focusable="false"`, or `role="img"` + `<title>` when the new optional `label` is passed. The two hard-coded `viewBox="0 0 64 64"` callers (canvas node, landing demo) use the 24 grid and `aria-hidden`.

**Fixes found on the way.** `.node rect` (and its `.sel`, `.armed`, `:focus-visible` variants, plus the PNG export's copy) also painted every `<rect>` inside an icon with the node box's white fill, 2.5px ink stroke and drop shadow. Now `.node>rect`.

**PNG export.** The export is a standalone SVG with no page CSS, so each cloned `.ico` gets a `color` attribute resolved from the live cascade. slice48 checks this: the export's icon colours equal the category tokens, and the canvas pixels contain every category colour.

**Ebook.** `js/story-diagram.js` does not use `ICON` (it draws its own boxes), so nothing changes there.

**Saved designs.** No type id changed. Saved designs, imports and URLs are unaffected, so no migration.

**Size.** `icons.js` + `frontend-icons.js` went from 14,081 to 8,602 bytes. Plain payload 552.6 → 548.6 KB, compressed 175.3 → 175.2 KB.

## Hex literals

| File | Before | After |
|---|---|---|
| `js/icons.js` | 29 | 0 |
| `js/frontend-icons.js` | 34 | 0 |

`tests/hex-literals.test.js` moves both files from the ceiling list to the clean list.

## Gates

| Gate | Before (87486ca) | After |
|---|---|---|
| Unit (`node --test tests/*.test.js`) | 29/29 | 35/35 (6 new in `icons.test.js`) |
| e2e (`run-all.js`) | 979 PASS, 47 slices, ALL PASS (see note) | 995 PASS, 48 slices, ALL PASS |
| Selftest | 49/0 | 50/0 (new: every component type renders a flat icon) |
| axe colour contrast, 96 states | 0 violations, 0 low estimates | 0 violations, 0 low estimates |
| day7 axe | same counts, 0 serious | same counts, 0 serious |
| Screenshots, 72 | 72 ok | 72 ok |
| Controls inventory | (baseline) | identical summary (buttons, chips, dialogs unchanged) |
| slice48 (new) | 6 FAIL on the Day 5 tip | 16/16 |
| icons.test.js (new) | fails (no flat icons) | 6/6 |

Note on the before e2e: the before run was done from a `git archive` of 87486ca without `AXE_CORE` in the environment. slice43 skipped its axe half there (27 PASS), so it was rerun alone with `AXE_CORE`: 51 PASS, 0 FAIL (`before/run-slice43-with-axe.txt`). 955 − 27 + 51 = 979, which matches Day 5's after run.

Test edits: slice27's tap helper and slice46's node-style probe selected `.node rect`, which now also matches icon rects. Both now use `.node>rect`. Their assertions are unchanged.

## Pixel diff (before vs after, `after/pixdiff-96.json`, `after/pixdiff-72.json`)

- **96 states:** 44 are identical. The median is 0.14% of pixels, and the maximum is 8.8% (`16-inspect-1440`).
- **72 states:** 24 are identical. The median is 0.54%, and the maximum is 10.8% (`16-inspect-1024`).

Every difference is an icon:

1. **Inspector** (8.8–10.8%): the 96px glossy icon became a 64px outline.
2. **Canvas screens** (mid build, check pass/fail, simulate, results; 1.7–2.3%): the node icons changed, and the 40px icons replaced 56px glossy ones.
3. **Screens with the palette visible** (empty canvas, tour, daily, file menu, toasts, pro screen, learn first-open, modals over the app; 1.2–1.9%): the palette icons changed.
4. **Campaign map** (1.9%): the card icons changed.
5. **Landing** (1.3%): the hero demo nodes changed.
6. **Identical:** the story reader and other screens without icons.

## Lighthouse (interleaved before/after, compressed servers, mobile 3 runs, desktop 2, median LCP)

| Page | Before | After | Delta |
|---|---|---|---|
| landing mobile | 3061 ms | 2876 ms | −185 |
| app mobile | 3013 ms | 3032 ms | +19 |
| landing desktop | 1051 ms | 1025 ms | −26 |
| app desktop | 1155 ms | 1152 ms | −3 |

Performance 92–99, and accessibility, best practices and SEO 100 throughout. Most of the landing mobile gain comes from one slow before run (3269 ms); the other runs overlap. Treat it as no change, with no regression. TBT median 36 → 6 ms on landing mobile and 55 → 43 ms on app mobile, consistent with no gradient injection.

## Distinctness

`audit/tools/w2-icons.js` rasterises every icon at 16px and compares the alpha maps pairwise within each track palette (`after/icons-distinct-16px.json`, where 0 means identical). The closest pairs are all ones that share a frame on purpose:

| Track | Pair | Score | Shared frame |
|---|---|---|---|
| frontend | browser-client / client-cache | 0.092 | browser window; client-cache adds a bolt inside |
| frontend | image-cdn / video-streaming | 0.104 | screen frame; mountains vs play triangle |
| frontend | image-cdn / identity-provider | 0.112 | landscape frame |
| backend | sql / s3 | 0.111 | cylinder vs tapered bucket |

The first draft of service-worker scored 0.057 against client-cache (both were window frames), so it was redrawn as a sync loop. The first origin-cache scored 0.087 against bff, so it became a two-unit rack with a bolt.

## Compare images (`after/compare/`)

- `icons-contact-before-after.png`: all 49 at 24 and 16px, 2x device scale.
- `icons-contact-1x-before-after.png`: the same at true pixels.
- `icons-contact-after-grey.png`: after, in greyscale, to check that shape alone identifies each icon.
- `palette-canvas-backend-before-after.png`
- `palette-canvas-frontend-before-after.png`

## Decisions for the user

1. **Debatable metaphors:**
   - DNS is a signpost, not a globe; the globe is now the CDN.
   - Rate limiter is a speed gauge; it was a traffic light.
   - Reverse proxy is a wall with arrows; it is the weakest at 16px.
   - BFF is a phone wired to one server unit.
   - Service worker is a sync loop.
   - Origin cache is a rack with a bolt.
   - GraphQL is a query tree.
   - REST is curly braces.

   Say which to redraw.
2. **Colour by role, not by palette group.** web-worker sits in the frontend Client group but renders as the compute gear, because it aliases the backend worker. API gateway and load balancer are edge-coloured. If you'd rather icons follow the frontend palette groups, aliases would need their own drawings.
3. **New raw colour `--c-indigo` #2E4F94** for data icons. Nothing in the palette was a blue, and green would read as "pass".
4. **Canvas icon is 40px** (was 56) and the inspector icon 64px (was 96), so outline strokes stay near the 2.5px node border weight.
5. **The `#blur` filter** in `index.html` `#gdefs` is now unused and was left in place so this day doesn't touch index.html. It can go on Day 7 with the emoji work, which edits index.html anyway.

The three pre-existing issues (profile overflow at 375, clipped "Message Queue / Log" label, "Source Sans Pro") were not touched. Pass 1 tools `audit/tools/day4.js`, `day7-smoke.js` and `day8-smoke.js` still select `.node rect`. They are historical and not part of the gates, so they were left as they are.
