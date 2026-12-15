# Week 2 Day 4 design: W2-4 hard-coded hex to tokens

Written before any code. Roadmap row (audit/10-roadmap.md): *W2-4 Replace hard-coded hex in CSS and JS with tokens. Acceptance: hex literals in `app.css` <= 10. Depends on W2-1.*
Goal: **no visual change**. Pixel diff about 0 on the 96 states; the few intentional snaps are listed in section 3 and kept small.
Out of scope: removing the legacy aliases in tokens.css section 3 (a rename of ~900 uses, not a hex change), new icons (Day 6), emoji (Day 7), component consolidation (Day 5).

## 1. Inventory (tree at `2d9a75c`; case-insensitive count of `#rgb`, `#rrggbb` and the 4/8-digit alpha forms)

There is no `rgb()`, `rgba()`, `hsl()` or named colour in `app.css` or `landing.css`.

| File | Hex literals | What they are | Plan |
|---|---|---|---|
| `css/app.css` | **124** (33 distinct) | 76 x `#fff` (23 as text colour, 52 as background, 1 as SVG fill), the palette colours the Blueprint pass already defined as tokens, 8 translucent shades, 3 dark-on-light helpers, 3 reader label colours | all to tokens (target 0, gate <= 10) |
| `css/landing.css` | 21 | 17 x `#fff`, `#F6DAD6`, `#A8431F`, `#111`, `#11111f2e` | all to tokens (target 0; the same test covers it) |
| `css/tokens.css` | (values) | the one place raw values live | gains 12 tokens (section 2) |
| `js/guide.js` | 41 | tile art SVG strings (page DOM only) | to `var(--c-*)` in attributes |
| `js/landing.js` | 30 | landing demo SVG strings (page DOM only) | same |
| `js/reader.js` | 6 | the "soon" placeholder SVG | same |
| `js/game.js` | 6 | confetti colour array (canvas 2D, cannot use `var()`) | read from the tokens once at start |
| `js/app.js` | 6 | the PNG export: a standalone SVG serialised to an image, no page CSS or custom properties available | **stays literal** |
| `index.html` | 1 | `#111` arrow-head marker in `#gdefs`, copied into the PNG export | **stays literal** |
| `js/icons.js`, `js/frontend-icons.js` | 29 + 34 | node and component icon art (some also copied into the export) | **out: W2-6 redraws all 49 icons** |
| `js/story-diagram.js` | 22 | also run by `scripts/build-ebook.js` and `build-stories.js` in plain Node, no CSS | **stays literal** (shared with the ebook) |

### app.css by value (count -> token)

| Hex | Count | Token | Same value? |
|---|---|---|---|
| `#fff` as `color` | 23 | `--text-on-accent` | exact |
| `#fff` as `background` / `fill` | 53 | `--surface-card` | exact |
| `#A8431F` | 5 | `--accent` | exact |
| `#24613D` | 3 | `--ok` | exact |
| `#F6DAD6` | 2 | `--bad-tint` | exact |
| `#FBEFD0`, `#F6E0D5`, `#D9CDB0` | 1 each | `--highlight-tint`, `--accent-tint`, `--rule` | exact |
| `#A8431F40` / `33` / `26` | 1 each | `color-mix(in srgb,var(--accent) 25% / 20% / 15%,transparent)` | alpha .251 / .2 / .149 vs .25 / .2 / .15 |
| `#3A2F2459`, `#3A2F24B3` | 3, 1 | new `--scrim`, `--scrim-strong` | exact |
| `#11111F2E` | 1 | new `--dot` (also landing.css) | exact |
| `#0002`, `#0004`, `#0006` | 2, 1, 1 | new `--shade-1`, `--shade-2`, `--shade-3` | exact |
| `#0000` | 1 | `transparent` | identical computed value |
| `#8F3818`, `#F2C14F` | 1 each | new `--accent-hover`, `--highlight-hover` | exact |
| `#3E5C63`, `#7A3B52`, `#8A6A12` | 1 each | new `--cat-measure`, `--cat-cause`, `--cat-analogy` | exact |
| `#FBF3E0` | 3 | new `--text-on-header` = `var(--c-paper)` | **snap** (section 3) |
| `#1114` | 2 | `--shade-2` | **snap** |
| `#111` | 2 | `var(--c-ink)` | **snap** |
| `#F4F1EA` | 1 | `var(--c-paper)` | **snap** |
| `#DDCDA6`, `#CFC5B0`, `#ddd`, `#ccc` | 3, 2, 1, 1 | `--rule` | **snap** |
| `#8A2A0C` | 2 | `--bad` | **snap** |

## 2. New tokens (12), all in the semantic layer of `css/tokens.css`

```
--text-on-header:var(--c-paper);
--accent-hover:#8F3818;  --highlight-hover:#F2C14F;
--scrim:#3A2F2459;       --scrim-strong:#3A2F24B3;
--shade-1:#0002;         --shade-2:#0004;  --shade-3:#0006;      /* hairlines, soft shadows, modal shadow */
--dot:#11111F2E;                                                 /* canvas and landing demo dot grid */
--cat-measure:#3E5C63;   --cat-cause:#7A3B52;  --cat-analogy:#8A6A12;   /* reader block labels; "fix" = --ok, "trade-off" = --accent */
```

Nothing else is new: every other value already has a token. No legacy alias is touched.
**Size guard:** `slice42` asserts `tokens.css` is under 8000 bytes (Day 1: "a plain file, no @import"). It is at 7962. The twelve tokens add about 700 bytes, so the limit moves to **12000**. The assertion's purpose (no `@import`, one small plain request) is unchanged; I keep it and note the new number in the test message.

## 3. Intentional differences (the snaps), each small

| Was | Becomes | Where | Difference |
|---|---|---|---|
| `#FBF3E0` | `#F4ECD8` (`--c-paper`) | secondary text on the chai header: scenario title, guide hero lead, reader position | 7-8 levels per channel, lighter text on dark: contrast stays above 7:1 |
| `#DDCDA6`, `#CFC5B0` | `#D9CDB0` (`--rule`) | level-ring track, "soon" badge, guide row divider, dashed pager rules | 4 to 10 levels, hairlines |
| `#ddd`, `#ccc` | `#D9CDB0` | score table rule, mini-soon dashed rule | grey to the warm rule colour, hairlines |
| `#111` | `#1F1A17` | node drop shadow (3 px offset), code block background, landing node shadow, guide and landing SVG strokes | 14 levels darker-to-warmer, no layout change |
| `#F4F1EA` | `#F4ECD8` | code block text | 5 levels in blue |
| `#1114` | `#0004` | drawer shadow when open at <= 768 px | alpha ink 27%: about 4 levels |
| `#8A2A0C` | `#B3261E` (`--bad`) | struck-through "wrong" chip text, import error list | a brown-red becomes the palette red; the one change a user could notice; slice43 and axe check contrast on `--highlight-tint` |

Anything outside this table must diff at 0.

## 4. What stays hex in app.css, and why

**None.** Target is 0 literals in `app.css` and `landing.css`; the roadmap gate is <= 10. The test asserts <= 10 against an explicit allowlist (empty). If a literal has to come back it goes on the allowlist with a reason. The only hex that remain in the repo are the ones in the "stays literal" and "out" rows of section 1, plus tokens.css.

## 5. JS approach

- SVG strings in `guide.js`, `landing.js`, `reader.js`: `fill="#E9A820"` becomes `fill="var(--c-turmeric)"` (raw palette token of the same value; `#fff` -> `--surface-card`; `#111`/`INK` -> `--c-ink`; `#94CDA5` -> `--c-pass-fill`; `#EADFC4` -> `--c-wood`; `#DCEBDD` -> `--ok-tint`; `#F4ECD8` -> `--c-paper`). SVG presentation attributes are parsed as CSS, so `var()` resolves; CSP is unaffected (attributes, not `style`). These nodes live in the page DOM and are never exported.
- `game.js` confetti draws on a canvas, which needs a resolved colour: read `getComputedStyle(documentElement).getPropertyValue('--c-...')` once per burst.
- Every change keeps the exact original value unless it is in section 3.

## 6. Risks

1. **`var()` inside SVG attributes** renders black if a browser did not honour it. Chrome is checked by computed style plus screenshots (e2e slice46). Firefox and Safari are not available on this box; the technique is standard (SVG2 presentation attributes are CSS-parsed), and I will say so in the report as unverified there.
2. **Property context for `#fff`**: text colour and surface are different tokens even though both are white today. A wrong guess is invisible now and breaks a later palette change. The script classifies by property; `color` and `fill` on text go to `--text-on-accent`, `background`, `fill` on shapes to `--surface-card`. I read the 76 sites' diff before committing.
3. **Alpha via `color-mix`** (Chrome 111, Safari 16.2, Firefox 113): used for three coach-ring glows only. If unsupported, the glow disappears (the 3 px solid ring stays).
4. **`#0000` -> `transparent`** on `.porthit{fill}`: identical computed value, but hit-testing is by `fill` != none, so I keep a `fill` value and check the port still arms an edge (slice with ports runs in the e2e).
5. **Dynamic variables** (`--p` on the level ring, `--side-w`, `--pal-w`) are set outside tokens.css. The "every var() resolves" test must accept variables declared in CSS or set from JS, and var() with a fallback.
6. **Contrast** moves only through the snaps in section 3. Gate: slice43 + w2-axe at 0.
7. **Size guard** moves 8000 -> 12000 (section 2).

## 7. Acceptance tests (new)

- `tests/hex-literals.test.js` (unit, plain Node): counts hex literals in `css/app.css` (asserts <= 10 and every one on the allowlist), `css/landing.css` (allowlist), and in the in-scope JS files (`guide.js`, `landing.js`, `reader.js`, `game.js`); lists the "stays literal" files and asserts their counts do not grow. Second test: every `var(--x)` in `css/*.css`, `js/*.js`, `index.html` is defined in `tokens.css`, or declared in the CSS or JS (`--x:`, `setProperty('--x'`), or has a fallback.
- `tests/e2e/slice46.js`: in the real browser, the same two checks over the served files and the CSSOM; the computed colours of a spread of elements equal their Day 3 values (header, Check button and its hover, button.gold hover, `.node rect` fill and shadow, a `.t-*` tier chip, modal scrim, the three reader label colours, the landing demo card); an overridden token (`--accent-hover`, `--scrim`) is followed by the element; guide tile and landing SVG fills compute to the expected colours (proves `var()` in attributes); confetti colours come from tokens; ports still arm a connection; no CSP violation.

## 8. Gates and order

Before any code: unit, e2e (45 slices), selftest and axe 9 screens (`day7.js`), w2-axe 96 states, Lighthouse x3 (mobile + desktop, landing + app), w2-shots (72) stable. Same set after, same box state, Lighthouse before/after interleaved. Pixel diff 72 screens as a review aid; the 24 extra states of w2-axe are screenshotted too so the 96 states are all diffed. Outputs in `before/` and `after/`.

## 9. Commits (planned, small, by area)

1. DESIGN.md.
2. `before/` gate outputs.
3. tokens.css: 12 tokens; slice42 size guard 12000.
4. app.css: header, buttons, chips, forms, modal (`#fff` and palette colours).
5. app.css: canvas, nodes, drawers, shadows, scrims, coach ring.
6. app.css: guide, reader, score table, code block.
7. landing.css.
8. JS: game.js, reader.js, guide.js.
9. JS: landing.js.
10. Acceptance tests (unit + slice46).
11. `after/` gate outputs, compare images, CHANGELOG.

## 10. Addendum after the first after-run (sections 1-9 are the plan as written before code)

- **`--shade-2` is `#1114`, not `#0004`.** The first after-run showed the 6 px open-drawer shadow (`#1114`) as a full-height strip on every 375 and 768 state (1.4% of pixels), only because I had snapped it to `#0004`. The other user of this shade is the 40 px icon drop shadow (`.ic`, `#0004`, blurred), where the 4-level difference is invisible. So the snap moves from the drawer to the icon shadow: `#0004` -> `#1114`. Section 3's row "`#1114` -> `#0004`" becomes "`#0004` -> `#1114`, icon drop shadow in the palette and learn cards".
- Guide and landing art use semantic tokens (`--accent`, `--accent-fill`, `--highlight`, `--ok-fill`, `--surface-sunk`, `--surface`, `--ok-tint`, `--line`, `--text`, `--surface-card`) instead of the raw `--c-*` names listed in section 5. Same values; semantic names are what tokens.css section 2 asks components to use.
- In CSS the `#111` and `#F4F1EA` snaps use `--line` and `--surface` (same values as `--c-ink` and `--c-paper`) for the same reason.
- Noise floor: the same tree screenshotted twice (`before` vs a second `before` run on the pre-change tree) differs in 5 of 72 states, all under 0.03% of pixels (07-simulate is time-driven, maxchan 227 on a moving packet). Differences above that are the snaps.
