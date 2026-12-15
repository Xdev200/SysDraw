# W2-2a design: Blueprint palette values + ink text (Week 2, Day 2)

Written before any code. Scope: change VALUES in `css/tokens.css` (and re-point `--accent*`). No fonts (Day 3), no general hex cleanup (Day 4), no icon redraw (W2-6).
Contrast ratios are WCAG 2.x (relative luminance), computed from the hex values below (`/tmp/cr.py` method; the same formula axe uses).
Gate: axe `color-contrast` = 0 on every audited screen (the 8 `measure.js` screens, the 9 `day7.js` screens, all 18 Pass 1 screens at 1440/768/375, and 14 extra states), plus a second estimate for the nodes axe cannot evaluate (text over background images, reported by axe as "incomplete").

## 1. Raw palette: old to new

| token | old | new | note |
|---|---|---|---|
| `--c-paper` | #EEEBE3 | **#F4ECD8** | page and panel surface |
| `--c-paper-2` | #F7F4EE | **#FFFDF7** | raised surface |
| `--c-ink` | #111 | **#1F1A17** | borders, shadows, text |
| `--c-chai` | #7A6650 | **#6B4226** | header |
| `--c-terra` | #D9663E | **#C4562F** | decorative fills and strokes only (white on it 4.45, so never small text) |
| `--c-terra-ink` | #A8431F | #A8431F (unchanged) | links, small text, primary button fill |
| `--c-turmeric` | #E9A08A | **#E9A820** | highlight fills with INK text only (white on it 2.08) |
| `--c-pass` | #44D98A | **#2F7D4F** | pass strokes and large fills with white text |
| `--c-pass-ink` | #1b8a4f | **#24613D** | pass text |
| `--c-fail` | #C2410C | **#B3261E** | fail text and strokes |
| `--c-mut` | #5a5146 | #5A5146 (unchanged) | muted text |
| `--c-rule` | #d9d3c4 | **#D9CDB0** | |
| `--c-text` | #1d1a16 | **#1F1A17** | same as ink |
| `--c-wood` | #F1DBB5 | **#EADFC4** | sunk surface / hover (09 `surface-sunk`) |
| `--c-wood-2` | #E8CC9C | **#E2D4AE** | deeper sunk |
| `--c-hint` | #7a4a00 | **#6B4226** | stale-note text (chai) |
| `--c-cobalt` | #2343D8 | **removed** | the blue goes away |
| `--c-pass-fill` (new) | n/a | **#94CDA5** | see deviation D2 |

Semantic layer, old to new: `--accent` cobalt to **terra-ink** `#A8431F`; `--accent-fill` cobalt to **terra** `#C4562F`; `--accent-tint` #DDE3FB to **#F6E0D5**; `--highlight-tint` #FBE3DA to **#FBEFD0**; `--ok-fill` mint to **pass-fill #94CDA5**; `--ok-tint` #D9F6E6 to **#DCEBDD**; new `--bad-tint` **#F6DAD6**; `--text` to ink.
Textures: `--waves` and `--grid` stroke #2343D8 to **#1F1A17** (same opacity); `--grain` colour #D9BC8A to **#D9CDB0**-family so the paper grain is still warm.

## 2. Deviations from audit/09 (and why)

- **D1: `--cobalt` alias resolves to `--accent` (terra-ink #A8431F), not `--accent-fill`.** 09 maps `--cobalt` to the fill token. `--cobalt` has 40 uses: link colour (`a`), stat numbers, the `button.pri` fill under white text, the focus ring, step badges. Terra #C4562F under white is 4.45 and on paper 3.78, so it fails; terra-ink is 6.02 under white and 5.11 on paper. `--accent-fill` (terra) stays available for decorative fills (selection stroke on nodes, ports).
- **D2: `--mint` (29 uses) resolves to a new light `--ok-fill` #94CDA5, not to #2F7D4F.** Almost every mint use is a badge, chip, hover or answer row carrying INK text (`.ldemo-live`, `.gwk`, `.rdopt.right`, `.chipc.lv.on` …). Ink on #2F7D4F is only 3.2; ink on #94CDA5 is 9.47. White-on-green buttons use `--ok` (pass-ink) which gives 7.36.
- **D3: `--accent-tint` #F6E0D5, not 09's #F3D9CE.** Link and small terra-ink text sits on it (4.48 on 09's value, 4.74 on mine).
- **D4: rules that put ink or white text on terra #C4562F are moved to terra-ink** (ink on terra 3.87, white 4.45). Known: `.t-Expert`, `.lcheck.off i`, landing problem toggle. Others are found by axe.
- **D5: opacity-faded text (`.ach.off`, locked scenario titles `.ti`) fails today (2.2 to 4.38).** Fix by colouring, not by dropping opacity on the whole card where that is the cause.
- **D6: hard-coded hex that is palette-coloured is remapped by value** (JS drawings, `button.pri:hover`, story-diagram, confetti, PNG export) so nothing stays blue. A pure value map, no refactor: #2343D8 to #A8431F, #D9663E to #C4562F, #44D98A to #94CDA5, #E9A08A to #E9A820, #F1DBB5 to #EADFC4, #EEEBE3 to #F4ECD8, #FBE3DA to #FBEFD0, #D9F6E6 to #DCEBDD, #DDE3FB to #F6E0D5, #D9D3C4 to #D9CDB0, #185E38 to #24613D, #1a35b8 to #8F3818. The general clean-up is Day 4.

## 3. Contrast ratios: text on background, old to new

| pair (text on background) | old | new | needs |
|---|---|---|---|
| body text on page (text on paper) | 14.55 | 14.64 | 4.5 |
| ink on raised surface (paper-2) | n/a | 16.94 | 4.5 |
| ink on sunk (wood) | n/a | 13.01 | 4.5 |
| muted text on paper | 6.53 | 6.61 | 4.5 |
| muted on white | n/a | 7.78 | 4.5 |
| muted on sunk (wood) | n/a | 5.87 | 4.5 |
| muted on accent-tint | n/a | 6.13 | 4.5 |
| muted on ok-tint | n/a | 6.29 | 4.5 |
| muted on highlight-tint | n/a | 6.80 | 4.5 |
| white on header (chai) | 5.46 | 8.63 | 4.5 |
| paper on header | n/a | 7.33 | 4.5 |
| link / small text: terra-ink on paper | (cobalt) 6.15 | 5.11 | 4.5 |
| terra-ink on raised (paper-2) | n/a | 5.92 | 4.5 |
| terra-ink on sunk (wood) | n/a | 4.54 | 4.5 |
| terra-ink on accent-tint | n/a | 4.74 | 4.5 |
| terra-ink on highlight-tint | n/a | 5.26 | 4.5 |
| white on primary button (terra-ink) | (cobalt) 7.33 | 6.02 | 4.5 |
| white on terra #C4562F | 3.55 (old terra) | 4.45 | fails small: not used for text |
| ink on terra #C4562F | 5.32 (old terra) | 3.87 | fails: not used for text |
| white on pass #2F7D4F | n/a | 5.04 | 4.5 |
| white on pass-ink (`--ok` buttons) | 4.38 | 7.36 | 4.5 |
| pass text: pass-ink on paper | (ok) 3.68 | 6.25 | 4.5 |
| pass-ink on ok-tint | n/a | 5.95 | 4.5 |
| ink on ok-fill #94CDA5 | 10.37 (old mint) | 9.47 | 4.5 |
| pass-ink on ok-fill | n/a | 4.04 | large text only |
| fail text: fail on paper | 4.35 | 5.55 | 4.5 |
| white on fail | 5.18 | 6.54 | 4.5 |
| fail on bad-tint | n/a | 4.95 | 4.5 |
| ink on turmeric fill | n/a | 8.28 | 4.5 |
| ink on highlight-tint | n/a | 15.07 | 4.5 |
| ink on accent-tint | 12.8 (old tint) | 13.58 | 4.5 |
| hint text (chai) on paper | 6.28 | 7.33 | 4.5 |
| hint on sunk | 5.54 | 6.52 | 4.5 |

Known failures today (axe, before): landing 5 (white on #D9663E toggle 3.54, white on #1b8a4f toggle 4.37), campaign 13 (muted text on mint 4.27, faded locked card titles 4.38), profile 36 (locked achievements 2.2 to 3.0). The new values clear the toggles and the mint chip by themselves; the faded text needs D5.

## 4. States that must stay distinguishable (checked by eye, see CHANGELOG)

- Selected node: terra-ink stroke 3.5px + accent-tint fill; fail node: fail stroke #B3261E; pass: pass #2F7D4F. Selection (orange-brown) and fail (red) are close in hue, so selection keeps the thick stroke + tint and fail keeps the cross/✕ marks and text. Review on the check result screen.
- Focus ring: 3px terra-ink outline (was cobalt) on paper 5.11.
- Dark surfaces: header chai with white text; reader teaser panel (was cobalt, now terra-ink with white text); guide hero.

## 5. Regression check

- `audit/tools/w2-axe.js`: axe `color-contrast` on 96 screen/width combinations; exit code 1 if any violation, and a second pass over "incomplete" nodes estimating contrast from computed colours.
- `tests/e2e/slice43.js`: runs axe on the key screens when axe-core is resolvable (`AXE_CORE` env or `/workspace/audit-tools`); prints a loud SKIP (not PASS) when it is not.
- Tests changed because they assert old colour values: slice42 only (listed in the CHANGELOG), plus any run-all reveals.
