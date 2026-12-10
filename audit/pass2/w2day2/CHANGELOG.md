# Pass 2 · Week 2 · Day 2 changelog (W2-2a: Blueprint palette values, ink text)

Branch `audit-pass2/week2`, on top of `a1b21d7` (end of Day 1). Design sketch, written before any code: `DESIGN.md` (`1601182`).

## Commits (author xdev200 <xdev200200@gmail.com>)
| Commit | What |
|---|---|
| `1601182` | DESIGN.md: token table old to new with contrast ratios, deviations D1–D6 |
| `d63fd4f` | `audit/tools/w2-axe.js` (axe color-contrast on 96 screen/width states), `w2-shots.js` made importable; first before axe results |
| `e763a68` | Blueprint palette values in `css/tokens.css` (terra-ink accent, pass-fill, tints, textures) |
| `21123ed` | Hard-coded palette hex in `css/app.css` and `css/landing.css` remapped; contrast fixes (terra-ink under white text, locked/off opacity, mint chip text) |
| `10e2c7f` | Palette hex in JS drawings remapped (guide motifs, confetti, story diagram, landing, reader, PNG export background) |
| `1e13bd3` | Copy follows the colour: "blue dot/port" is now "orange dot/port"; slice25 asserts the new wording |
| `4a6a583` | Story beat labels stay six distinct colours without blue; guide lattice stroke off blue |
| `a4e0ce4` | slice42 asserts the Blueprint values; **new slice43** = contrast regression gate |
| `04e8bd9` | w2-axe waits for entrance animations, estimates the nodes axe leaves "incomplete", exits 1 on any failure; before results |
| `09d2887` | Confetti dark piece uses the Blueprint ink #1F1A17 instead of #111 |
| (this commit) | After outputs, comparison images, this changelog |

## What changed
- **`css/tokens.css`, raw palette:** paper #EEEBE3 to #F4ECD8, paper-2 #F7F4EE to #FFFDF7, ink #111 to #1F1A17, chai #7A6650 to #6B4226, terra #D9663E to #C4562F, turmeric (salmon) #E9A08A to #E9A820, pass (mint) #44D98A to #2F7D4F, pass-ink #1b8a4f to #24613D, fail #C2410C to #B3261E, rule #d9d3c4 to #D9CDB0, text #1d1a16 to #1F1A17, wood #F1DBB5 to #EADFC4, wood-2 #E8CC9C to #E2D4AE, hint #7a4a00 to #6B4226. New `--c-pass-fill` #94CDA5. The legacy raw `--c-cobalt` is gone.
- **Accent:** `--accent` and the `--cobalt` alias (40 uses: links, small text, `button.pri` fill, focus ring) resolve to **terra-ink #A8431F**; `--accent-fill` is terra #C4562F (decorative only). Tints: accent-tint #DDE3FB to #F6E0D5, highlight-tint #FBE3DA to #FBEFD0, ok-tint #D9F6E6 to #DCEBDD, new bad-tint #F6DAD6. Textures `--waves` and `--grid` lose their blue (ink #1F1A17), `--grain` moves to the rule tan.
- **Deviations from audit/09** (all in DESIGN.md): D1 `--cobalt` goes to the ink variant, not the fill token (white on terra is 4.45); D2 `--mint` fills go to the light `--c-pass-fill` #94CDA5 because they carry ink text (ink on #2F7D4F is 3.2, on #94CDA5 9.47); D3 accent-tint #F6E0D5 instead of 09's #F3D9CE (terra-ink text on it 4.74 vs 4.48).
- **Contrast fixes beyond token values:** rules that put ink or white text on terra #C4562F moved to terra-ink with white text (`.rdtag`, story-mode tab, `.t-Expert`, landing problem toggle, `.lcheck.off i`, landing badge); locked achievement cards (`.ach.off`) no longer fade the whole card with `opacity` (that was the 2.2–3.0 failure): the card gets a sunk background and only the icon is faded; the landing `.lcheck.off` rows had the same generic `.off{opacity:.25}` inherited, now cancelled; the profile level chip `.chipc.lv.on .mut` uses ink. `.mn.lock` opacity .55 to .78.
- **Hard-coded hex that was palette-coloured** was remapped by value in CSS and JS (a value map, no refactor; the general clean-up is Day 4): #2343D8 to #A8431F, #D9663E to #C4562F, #44D98A to #94CDA5, #E9A08A to #E9A820, #F1DBB5 to #EADFC4, #EEEBE3 to #F4ECD8, #FBE3DA to #FBEFD0, #D9F6E6 to #DCEBDD, #DDE3FB to #F6E0D5, #D9D3C4 to #D9CDB0, #185E38 to #24613D, `button.pri:hover` #1a35b8 to #8F3818. The story beat labels: Measure #2343D8 to slate #3E5C63, Cause #6B3FA0 to plum #7A3B52, Analogy #7a4b1e to #8A6A12 (six distinct, all with white text at 5.0 or more).
- **Copy:** the canvas tip and the tour step said "blue dot" / "blue port". The port is now orange, so the text says "orange dot" / "orange port".
- **Fonts:** untouched (Day 3). SVG icon artwork (glossy 3D) untouched (W2-6).

## axe: color-contrast per screen (audit/tools/w2-axe.js, 32 screens × 3 widths = 96 states)
Before = `before/axe-all/` and `before/axe-final/` (the final tool waits for entrance animations and adds the estimate); after = `after/axe-all/`.

| screen (1440 / 768 / 375) | before | after |
|---|---|---|
| 01 landing | 1 / 1 / 1 | **0 / 0 / 0** |
| x-landing-problem | 5 / 1 / 1 | **0 / 0 / 0** |
| 10 campaign | 13 / 13 / 3 | **0 / 0 / 0** |
| x-campaign-seeded | 8 / 8 / 0 | **0 / 0 / 0** |
| 13 profile | 36 / 24 / 1 | **0 / 0 / 0** |
| x-profile-seeded | 29 / 19 / 1 | **0 / 0 / 0** |
| the other 26 screens (app, tour, canvas, check fail/pass, simulate, learn ×3, daily, pricing, story reader, inspect, file menu, frontend, incident, modals, toast …) | 0 | **0** |
| **total** | **165** | **0** |
| nodes axe leaves "incomplete" (text over images), estimated below 4.5 by the second pass | 78 (before/axe-final) | **0** |

`day7.js` (9 screens): serious nodes before landing 5, campaign 13, profile 36, others 0; after **0 on all nine**. What remains there is moderate and not contrast: `region` 15 on landing, `heading-order` 1 on campaign and profile, `page-has-heading-one` 1 on app first load (unchanged from before).

## Before / after (same machine, same tools)
| Check | Before (`a1b21d7`) | After |
|---|---|---|
| `run-all.js` | 836 PASS, ALL PASS | **887 PASS, ALL PASS** (+51 = slice43) |
| `#selftest` | 49 / 0 | 49 / 0 |
| unit (`node --test tests/*.test.js`) | 11 / 11 | 11 / 11 |
| axe color-contrast, 96 states (w2-axe) | 165 violations | **0** |
| CSP violations | 0 | 0 |
| Lighthouse mobile, compressed: landing | perf 97, a11y 96, LCP 2630 ms | perf 96, **a11y 100**, LCP 2638 ms (+8 ms) |
| Lighthouse mobile, compressed: app | perf 97, a11y 100, LCP 2690 ms | perf 95, a11y 100, LCP 2831 ms (+141 ms, limit +200) |
| Lighthouse desktop: landing / app | LCP 838 / 855 ms | 845 / 972 ms |

One Lighthouse run each; the mobile app LCP went up 141 ms, inside the 200 ms limit, but the margin is small and nothing in this day adds bytes to the critical path (no font or script change), so I read it as run-to-run variation. If Day 3 (fonts) adds more, watch this number.

## Regression check
- `tests/e2e/slice43.js` (auto-discovered by run-all): 12 screens × 1440/375 = 24 states. Runs axe `color-contrast` when axe-core is found (`AXE_CORE`, or `/workspace/audit-tools/node_modules`; otherwise a loud `SKIP` line, not a PASS) and always runs a built-in estimate needing no dependency (text colour vs stacked background colours, opacity applied; skips icons/emoji, disabled controls, off-screen and covered text). Fails on any node below 4.5:1 (3:1 large text). Also checks CSP. Against the Day 1 tree (`a1b21d7`) it reports 18 FAIL lines; on today's tree it is all PASS.
- `audit/tools/w2-axe.js`: the wide version (96 states), exit code 1 on any violation or low estimate.

## Tests changed because they asserted old colour values (listed)
1. `tests/e2e/slice42.js`: `LEGACY` table (26 old names) now holds the Blueprint values; computed header/page/Check colours `rgb(122, 102, 80)`, `rgb(238, 235, 227)`, `rgb(35, 67, 216)` to `rgb(107, 66, 38)`, `rgb(244, 236, 216)`, `rgb(168, 67, 31)`; the three texture sha1 hashes (textures recoloured); `--c-ink` landing check `#111` to `#1F1A17`; the `--sh` regex accepts `#1F1A17`; the live-override test overrides `--accent` instead of `--accent-fill` (D1); `c-pass-fill` added to the raw list.
2. `tests/e2e/slice25.js`: two checks match the tip text `/blue dot/` and now match `/orange dot/` (copy changed with the colour).
No other slice needed a change.

## Visual review (72 screens, before/after side by side in /workspace/sysdraw-w2day2-shots/compare, stable capture)
Looked at every screen at 1440 and 375 plus the extras (landing problem/fix, incident, confirm dialog, keyboard help, frontend check, node selected/focus, confetti mid-flight).
- Palette: warm paper, chai header, terracotta buttons and links, turmeric highlights, sage-green pass fills. No blue remains in the UI chrome.
- Contrast: the faded locked achievements and locked campaign cards are now readable; the landing problem toggle and problem rows are readable.
- States: pass rows (green left border, ✓), fail rows (red left border, ✕), selection (terracotta outline + tint), focus ring (terracotta), tour/coach ring and dots. All still distinguishable by colour and by icon/shape.
- Found and fixed while reviewing: the story beat "Measure" label had gone terracotta like "Trade-off" (now slate, six distinct colours); a lavender lattice stroke in a guide drawing (#B9C6F5, now paper); the confetti's dark piece (#111, now #1F1A17); the "blue dot/port" wording.
- Untouched on purpose: the glossy 3D SVG component icons keep their own colours (W2-6); the blue 👤 emoji on the profile title is an emoji glyph, not CSS.

## Matters of taste for the user
- The primary buttons, links, selected tab and XP bar are terracotta-brown instead of cobalt. It is a warm look everywhere; if the user liked the blue as a "cool" accent it is gone.
- Pass green fills (badges, chips, answer rows) are a muted sage #94CDA5, much lighter than the old bright mint, so pass states are calmer.
- Highlight chips (salmon) are now turmeric yellow #E9A820 with ink text.
- Header went from a grey-brown to a richer chai brown; white text there is 8.63:1.
- Locked achievement cards now use a grey-beige background plus a greyed icon instead of fading the whole card.

## Comparison images (before | after)
- Landing 1440: `after/compare/01-first-load-landing-1440.png`; 375: `after/compare/01-first-load-landing-375.png`
- Checked canvas (3 stars) 1440: `after/compare/06-check-pass-1440.png`
- Phone 375, checked canvas: `after/compare/06-check-pass-375.png`
- Also: `after/compare/13-profile-1440.png` (locked achievements), `after/compare/15-story-reader-1440.png` (beat labels). Full 72-image set: `/workspace/sysdraw-w2day2-shots/compare/`; PNG sets are outside git.

## Untouched
`onboarding.png` (modified in the working tree by the app, backed up), the untracked Pass 1 audit files, `audit/screens`. No push, deploy or merge.
