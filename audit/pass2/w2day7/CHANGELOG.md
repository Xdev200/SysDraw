# Pass 2 · Week 2 · Day 7 changelog (W2-7: emoji in the UI become SVG icons plus text)

Starting tip `a9c413c` (Day 6). Spec (roadmap W2-7 / A7): emoji in nav, tabs and the File menu are replaced by SVG icons plus text, icons `aria-hidden`; acceptance: accessible names contain no emoji. Done for every UI surface, not only those three.

## Commits

| Commit | What |
|---|---|
| `be62441` | DESIGN.md: emoji inventory (201 in UI code, 94 distinct glyphs; 6 in content), replacement map, `ui()` API, labelling rules, scope |
| `0cc74a3` | `js/ui-icons.js` (61 outlined icons, hidden sprite, `ui(name,size?,label?)`), static header, File menu, tabs, toolbar and logo markup, `.ui` CSS, unused blur filter removed from index.html |
| `3a3d33d` | app.js: toolbar, inspector, check rows, toasts, campaign, pricing, profile, custom-scenario modal |
| `aae0f99` | game.js (achievement badges, toasts), guide, landing, coach, reader, config copy; component tuples' emoji slot emptied |
| `644757f` | Unit acceptance: `tests/emoji.test.js` (8 tests) and star/badge CSS |
| `e552cb3` | e2e acceptance: `tests/e2e/slice49.js` |
| `dff354a` | e2e migration: slice20, slice23, slice26, slice32 (strings and selectors that were emoji) |
| `50f824f` | Before-gate outputs (taken at a9c413c) and the new selftest check |
| `33fdba1` | Fix found in review: icon-beside-text spacing (see below) |
| this commit | After outputs, compare images, pixel diff, Lighthouse, CHANGELOG |

## What changed

- **Icons.** 61 UI icons drawn here (24-unit grid, 1.75 stroke, `currentColor`, `fill-opacity .14` tint, same grammar as the Day 6 component icons). Stored once as `<symbol id="ui-NAME">`s in a hidden `<svg id="uisym" aria-hidden>`; every use is `<svg class="ui" aria-hidden="true" focusable="false"><use href="#ui-NAME"/></svg>` beside visible text. An icon that stands alone gets `role="img"` plus `<title>` (`ui(name,size,label)`), or its control gets an `aria-label`. `ui()` throws on an unknown name.
- **Surfaces.** Header, logo, File menu, tabs, toolbar, panel/inspector tabs, check-result rows (checkcircle / xcircle / box), star rating (solid vs outline star), toasts, incident and daily chips, campaign, pricing table, profile (tier chips, stat tiles, 23 achievement badges at 28 px), custom-scenario modal, learn, coach, reader tabs, landing.
- **Achievements.** `ACH[].icon` now holds an icon name (rocket, star, brain, extinguisher, cap, wrench, crane, crown, lock, search, image, layout, signal, clapper, flame, volcano, calendar, brick, plug, wave, medal, sparkle, gem, pencil). Ids are unchanged, so saved profiles need no migration.
- **Component tuples.** Slot 0 of every palette tuple was an emoji that nothing read; now `''`. Indexes do not shift; saved designs are untouched.
- **A11y.** `#hint` gets `aria-label` "Hint, unlimited" / "Hint, N left" (the visible text was "Hint ∞"). Inline `onclick="toast('🚧 …')"` became `soonToast()`. The "tap 🗑" tip reads "tap the Delete button". The ❤ in "Support an indie developer" is dropped.
- **Removed:** the unused `<filter id="blur">` from index.html.

## Emoji counts

| | Before (a9c413c) | After |
|---|---|---|
| UI source, code only (what `tests/emoji.test.js` enforces) | 201 hits, 94 distinct glyphs | **0** |
| Content (scenario briefs) | 6 (🚨 in js/scenarios.js) | 6, kept on purpose |
| `node audit/tools/w2-emoji.js` (comments included) | 218 | 16: 9 in UI-file comments that name a glyph, 6 🚨 briefs, 1 ☕ in a data-file comment |
| Typographic glyphs left as text | → ← ↑ ↓ ★ ⌘ | same (exempt in scanner) |

## Gates (before = a9c413c, after = tip)

| Gate | Before | After |
|---|---|---|
| Unit tests | 35 / 35 | 43 / 43 (+8 emoji.test.js) |
| e2e (run-all) | 995 PASS | 1083 PASS (+88 slice49), ALL PASS |
| Selftest | 50 / 0 | 51 / 0 (+ "no component tuple carries an emoji and every achievement icon resolves") |
| axe color-contrast, 96 states | 0 | 0 (incomplete nodes 689 → 395) |
| 72 stable screenshots | 72 ok | 72 ok |
| Controls inventory | buttons 15 signatures / 7 shapes; chips 11 / 1; dialogs 3 / 2 | identical; 375 px tap-target list identical (39 classes under 44 px, pre-existing) |
| Payload (compressed) | 26 req, 175.2 KB | 27 req, 178.3 KB (+1 request, js/ui-icons.js, +3.1 KB) |
| 375 px header height, doc scroll width | 212 px, 375 | 212 px, 375 (no overflow) |

New tests fail on the a9c413c tree as they should: slice49 on the before tree is 6 FAIL then a crash on the missing `ui()` (`before/slice49-on-before.txt`).

## Pixel diff (96 and 72 screenshots, threshold 8/255)

Every screenshot differs: the header, tabs, rows and badges now draw icons, and text shifts by the icon width. This is the intended change, not a regression. 96 states: median 5.64 % of pixels, p90 12.99 %, max 23.1 % (`x-incident-375`); 83 of 96 at or above 1 %. 72 stable: median 6.44 %, max 19.06 % (`04-mid-build-375`). The largest are 375 px screens, where the header wraps and a few px of icon width move every row below. Layout metrics are unchanged (header 212 px at 375, no horizontal overflow). Reports: `after/pixdiff-96.json`, `after/pixdiff-72.json`. Compare images (1440 px, before and after): `after/compare/` (landing, header, file-menu, check-results, toast, campaign, profile, learn, reader-tabs, coach).

## Lighthouse (interleaved before/after, mobile 3 runs, desktop 2)

| | Before LCP median | After LCP median | CLS after |
|---|---|---|---|
| landing mobile | 2973 ms | 2940 ms | 0.0000 |
| app mobile | 2947 ms | 2982 ms (+35, gate +200) | 0.0005 |
| landing desktop | 1014 ms | 966 ms | 0.0001 |
| app desktop | 1112 ms | 1048 ms | 0.0001 |

Perf 94-95 mobile / 98-99 desktop, a11y, best practices and SEO 100 on both trees. TBT 0 after. Raw runs in `after/lh/`.

## Found in review, fixed

`.ui:only-child{margin:0}` matched every icon beside a text node (CSS counts elements, not text), so header and menu icons touched their labels, and the Day 3 rule `.chip>svg:first-child:not(.tk)` pulled chip icons 6 px left with no gap. Fix: the margin-0 rule is now `.x .ui` (close buttons) and the logo hex; the chip rule excludes `.ui`. slice49 now fails when an icon next to text has no gap or a lone icon in a button is offset. The first full gate run was taken before this fix and was discarded; the numbers above are from the rerun.

## e2e migrated (strings and selectors that were emoji)

slice20 (Draft saved / Not saved plus icon href), slice23 (`/^\s*Perfect design!/`), slice26 (coach wording, `#ui-puzzle`), slice32 (`use[href="#ui-cup"]`).

## Decisions for the user

1. **🚨 in six scenario briefs stays** (js/scenarios.js). It is authored content, the ebook prints it, and the incident chip and banner already carry the state. Say if you want it removed; the unit test allowance would drop from 6 to 0.
2. **Earned stars are solid chai-brown, unearned are outline**, instead of gold emoji stars. One token to change if you want gold back.
3. **Typographic glyphs stay as text:** → ← ↑ ↓ ★ ⌘ (arrows in prose, key caps, the ★ rating in running copy).
4. **❤ dropped** from "Support an indie developer".
5. **Learner-authored text, story text and concept data** are never rewritten.

## Known and left alone

The 3 pre-existing issues. `onboarding.png` (modified in the working tree, not mine). Old Pass 1 tools that still use `.node rect`.
