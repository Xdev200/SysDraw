# Pass 2 · Week 2 summary (Days 1–7): design system, tokens, fonts, palette, controls, icons, emoji

Branch `audit-pass2/week2`. Every number below comes from that day's CHANGELOG (`audit/pass2/w2dayN/CHANGELOG.md`) and its `after/` outputs. Nothing was pushed, merged or deployed.

## Day by day

| Day | Roadmap | Goal | What shipped |
|---|---|---|---|
| 1 | W2-1 | One place for design values, no visual change | `css/tokens.css` (5.1 KB, loaded first): raw palette, semantic layer, aliases for the 26 old colour names; slice42 |
| 2 | W2-2a | Blueprint palette, ink text, contrast | New palette values; hard-coded palette hex remapped in CSS and JS; contrast fixes; slice43 |
| 3 | W2-2b, W2-3 | Self-hosted fonts, no texture through text | 3 `@font-face` rules (font-display swap, metric-adjusted fallbacks), flat colour where the wood grain crossed glyphs; slice44, then fix-ups (Plex subset rename to `.v2`, tier-chip SVG markers, tokens.css comment) with slice45 |
| 4 | W2-4 | No hard-coded hex in app code | Hex literals moved to tokens, 12 new tokens; `tests/hex-literals.test.js`; slice46 |
| 5 | W2-5 | Fewer control looks | Buttons, chips and dialogs collapsed to shared looks; 44 px tap targets on coarse pointers; slice47 |
| 6 | W2-6 | One icon system for components | 24-unit grid, one stroke, 47 icon keys for 49 types, legacy 3D helpers removed; slice48 |
| 7 | W2-7 | Emoji out of the UI | 61 SVG UI icons in a sprite, labelled by visible text or an accessible name; slice49, emoji unit test |

## Metrics, before → after each day

| Day | Metric | Before → after |
|---|---|---|
| 1 | e2e / unit / selftest | 820 → 836 PASS (+16 slice42) / 11 of 11 / 49 pass, 0 fail |
| 1 | axe serious nodes (9 screens) | landing 5, campaign 13, profile 36 → identical (target of Day 2) |
| 2 | axe color-contrast violations / incomplete nodes | 165 → 0 / 78 → 0 |
| 2 | e2e | 836 → 887 (+51 slice43) |
| 3 | e2e / unit | 887 → 918 (+31 slice44), 932 with fix-ups (+14 slice45) / 11 → 12 → 16 |
| 3 | payload | 147.1 → 175.2 KB (fonts) |
| 4 | hex literals | app.css 124 → 0, landing.css 21 → 0; guide.js 41 → 0, landing.js 30 → 0, reader.js 6 → 0, game.js 6 → 0; 12 new tokens |
| 4 | e2e / unit | 932 → 957 (+25 slice46) / 16 → 22 |
| 5 | button looks (visual signatures / shapes) | 22 / 13 → 15 / 7 |
| 5 | chip looks | 15 signatures / 6 shapes → 11 / 1 |
| 5 | dialog shapes | 3 → 2 |
| 5 | e2e / unit | 957 → 979 (+22 slice47) / 22 → 29 |
| 6 | icons | 47 keys for 49 types, 39 drawings; hex in icons.js 29 → 0, frontend-icons.js 34 → 0 |
| 6 | e2e / unit / selftest | 979 → 995 (+16 slice48) / 29 → 35 / 49 → 50 |
| 7 | emoji in UI source (code only) | 201 (94 distinct glyphs) → 0; 6 🚨 in scenario briefs kept as content |
| 7 | e2e / unit / selftest | 995 → 1083 (+88 slice49) / 35 → 43 / 50 → 51 |
| 7 | axe incomplete nodes (96 states) | 689 → 395 |

Axe color-contrast violations over the 96 states were 0 from Day 2 on, and 0 at Day 7.

## Gates and the LCP trend (mobile LCP median, interleaved before/after on the same box, ms)

| Day | Landing | App | Gate and result |
|---|---|---|---|
| 1 | 2.6 s → 2.7 s | 2.7 s → 2.7 s | within run-to-run variation |
| 2 | 2630 → 2638 | 2690 → 2831 (+141) | limit +200: passed |
| 3 (Mac) | 2526 → 2731 | 2550 → 2839 | gates 2838 / 3031: passed |
| 3 (fix-ups, box) | 2854.5 | 2896 | landing **over its gate by about 17 ms** (open item 1) |
| 4 | 2926 → 2960 | 2973 → 2989 | passed |
| 5 | 2939 → 2909 | 3037 → 2971 | passed |
| 6 | 3061 → 2876 | 3013 → 3032 | passed |
| 7 | 2973 → 2940 | 2947 → 2982 (+35) | limit +200: passed |

Each pair was measured on its own day against that day's before tree, so the rows are not a running total and the box drifted between days. Do not read 2526 on Day 3 against 2973 on Day 7 as a regression; compare within a row.

Pixel diff: Day 1 max 0.0155 % (stable screens); Day 6 median 0.14 % / 0.54 %; Day 7 median 5.64 % (96 states) and 6.44 % (72 stable), max 23.1 %. Day 7 is large on purpose: every header, tab, row and badge now draws an icon in place of an emoji. Layout metrics did not move (375 px header 212 px, no overflow).

## Decisions and defaults taken

- Day 1: aliases keep every old colour name working; no visual change.
- Day 2: terracotta-ink accent so white text passes contrast; story-beat labels stay six distinct colours without blue.
- Day 3: Plex subsets get neutral internal names (SysDraw Sans / SysDraw Mono) and `.v2` files; tier chips draw their markers as inline SVG with the state also as screen-reader text; tokens.css kept under slice42's 8000-character plain-file guard (raised to 12000 on Day 4 for the new tokens).
- Day 4: values snapped to palette where the difference was invisible; the dot-grid and overlay colours got their own tokens (12 in all); `--shade-2` is `#1114` so the open-drawer shadow stays exact.
- Day 5: secondary is the default button, `.pri` and `.ghost` are the other two; one chip with modifiers; dialogs share `--sh-3` and `--r-xl`, menus and toasts share `--sh-2`.
- Day 6: icons are drawn here, no third-party sets; frontend keys alias a backend drawing where the shape is the same; `.node>rect` picks the node box in e2e.
- Day 7: 🚨 in six scenario briefs stays as authored content; earned stars are solid chai-brown, unearned outline; → ← ↑ ↓ ★ ⌘ stay as typographic text; ❤ dropped from "Support an indie developer"; achievement ids unchanged; component-tuple emoji slot emptied, not removed.

## Open items

1. **Day 3 landing mobile LCP is about 17 ms over its gate** (2854.5 ms after the fix-ups against 2838). Numbers taken on the box since then do not compare with that measurement (box drift). Not re-litigated.
2. **Day 3 fix-ups through Day 7 exist only on the box.** The Mac's `audit-pass2/week2` is at `f863c15`, which is Days 1–3 without the Day 3 fix-ups. The box repo does not have the object `f863c15`; its replayed commit `331c8a3` has the identical tree (`21a18694e66f3cdd2423b7c3dcf6ce5791d4c2b0`), so the patch set starts after `331c8a3`.
3. **The 3 pre-existing issues** are untouched all week.
4. **Old Pass 1 tools** that still use `.node rect` and need the `.node>rect` change: `audit/tools/day4.js`, `day7-smoke.js`, `day8-smoke.js`.
5. `onboarding.png` shows as modified in the working tree on the box; it is not part of any commit's net change and is excluded from the patch set.

## Replay onto the Mac

The Mac branch is at `f863c15`. The patches in `/workspace/sysdraw-handoff-w2/patches/` (one tarball, `patches.tgz`) are every box commit after `331c8a3`, in order: the Day 3 fix-ups, then Days 4 to 7 with this summary. Commit hashes will differ; trees will match.

    git switch audit-pass2/week2          # at f863c15, clean tree
    git am --keep-cr patches/*.patch      # --keep-cr: the OFL font licence files have CRLF line endings
    git rev-parse HEAD^{tree}             # must equal the expected tree hash in the handoff README

Replay only on a clean `f863c15` checkout. Do not push until the user says so.
