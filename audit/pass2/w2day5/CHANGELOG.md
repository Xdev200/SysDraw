# W2 Day 5 (W2-5): consolidate components — CHANGELOG

Branch `audit-pass2/week2`. Base `ef94141` (Day 4 tip). Design: `audit/pass2/w2day5/DESIGN.md`.

## Commits

| Commit | What |
|---|---|
| `7936f67` | DESIGN.md: inventory, targets, old-to-new mapping, risks, tests |
| `208eb2c` | tooling: `w2-controls.js` computed-style inventory, gate runner hook |
| `b2ed3b7` | before-gate outputs |
| `76cd19f` | tokens: `--sh-0` (button shadow), `--r-xl` (dialog radius) |
| `d7f728a` | buttons: 3 looks (secondary default, `.pri`, `.ghost`), shared selected state |
| `c628073` | chips: one `.chip` with tone and shape modifiers |
| `d36e5ff` | dialogs: modals and coach card share `--sh-3` and `--r-xl`; menus and toasts `--sh-2` |
| `987c073` | tap targets: 44px minimum on coarse pointers |
| `6a4e2d1` | acceptance tests: `tests/components.test.js`, `tests/e2e/slice47.js`, selector migration in slice12/15/16/45/46, slice26 tap fix |

## What changed

**Buttons.** The bare `button` is the secondary look. `button.pri` is primary. New `button.ghost` is for menu rows, tabs, segmented controls and toggles; its selected state (`.on` / `[aria-selected=true]`) is accent tint with an accent underline and ink text. `button.gold` and `.lcta-sec` are gone. Context rules (pagers, back buttons, related-topic buttons, landing chips, close buttons) now set layout only.

**Chips.** `.badge`, `.chipc`, `.cchip`, `.affd`, `.gwk`, `.rdtag`, `.rdbl`, `#proTag`, `#asv` and `.plan .tag` became `.chip` plus tone modifiers `chip-ok`, `chip-acc`, `chip-hi`, `chip-sunk`, `chip-ink`, `chip-no` and shape modifiers `chip-caps`, `chip-lead`, `chip-float`. Reader category colours stay as fill-only context rules.

**Dialogs.** `.mbox` (all modals) and `#coach` use `--sh-3` and radius `--r-xl` (20px). The File menu and toasts use `--sh-2`.

## Variant counts (computed styles over the 96 states, `w2-controls.js`)

| Kind | Before | After |
|---|---|---|
| Button visual signatures | 22 | 15 |
| Button shapes (border, radius, shadow) | 13 | 7 |
| Button radii | 10, 20, 8, 0, 12, 50, 14, 16 px | 10, 0, 12, 50 px |
| Chip visual signatures | 15 | 11 |
| Chip shapes | 6 | 1 (pill, 999px) |
| Dialog shapes | 3 (radii 18, 22, 0) | 2 (radii 20, 0) |

The remaining button signatures are the three looks plus the selected state, the hover frame caught in a screenshot, and the card-like palette tiles (`.pi`, radius 12) which are not buttons in the design sense. Dialog "0px" is the full-screen reader, which has no box. Chip signatures differ only by tone fill and the caps weight; the shape is one.

CSS-level guard: `tests/components.test.js` (7 tests) fails if a fourth button look, a legacy chip class, a context rule that sets a button look, or a second modal shadow appears. It fails 7/7 on the Day 4 tip and passes 7/7 now.

## Gates

| Gate | Before | After |
|---|---|---|
| Unit (`node --test tests/*.test.js`) | 22/22 | 29/29 (7 new) |
| e2e (`run-all.js`) | 957 PASS, 46 slices, ALL PASS | 979 PASS, 47 slices, ALL PASS |
| Selftest (`day7.js`) | 49/0 | 49/0 |
| axe colour contrast, 96 states | 0 violations, 0 low estimates | 0 violations, 0 low estimates |
| day7 axe | same counts, 0 serious | same counts, 0 serious |
| Screenshots, 72 | 72 ok | 72 ok |
| slice47 (new) | 17 of 22 fail on the Day 4 tip | 22/22 |

Test edits: slice12/15/16/45/46 now select `.chip` instead of the removed chip classes; slice46's gold-button hover probe now checks the secondary hover. slice26 taps parts in the palette drawer; with the coarse-pointer 44px rule the drawer content is taller, so the tap helper now scrolls the part into view first (the assertion is unchanged).

## Pixel diff (before vs after)

Noise floor from Day 4: under 0.03% of pixels. Day 5 differences are 1% to 31%, so noise does not explain any of them.

- 96 states: median 11.9% of pixels differ (9.99% by more than 8/255); range 0.95% to 30.9%. All 96 states change, as expected for a unification.
- 72 states: median 11.6% (9.94% over 8/255).

Visible changes, all deliberate:

1. **Header and toolbar buttons**: same secondary look; hover is now the sunk surface. The track switch (Backend/Frontend) selected item changes from solid accent to tint with an accent underline.
2. **Side tabs (Scenario/Inspect)**: selected tab changes from cream with a 4px accent underline to the shared selected ghost (tint + 3px underline).
3. **Go Pro** and the Pro upsell button: gold fill becomes the primary accent fill.
4. **Delete buttons** on the canvas bar and inspector lose the red tint; they are plain secondary buttons.
5. **File menu rows**: unchanged look (already borderless), now `.ghost`.
6. **Landing**: "Read Hinglish Stories" and "Open canvas" are secondary; the jump-in problem buttons lose the wood fill and 20px radius and become secondary buttons; the demo toggle's selected "Problem"/"Wired Fix" lose their red/green fills and use the shared selected state.
7. **Reader**: tabs use the shared selected state (story tab no longer terracotta); back, pager, related and option buttons take the secondary radius 10px and shadow; the teaser button is secondary instead of a recoloured primary.
8. **Chips**: every chip is a pill with a 1.5px ink border. Tier badges, "Daily", "Coming soon", PRO, autosave status, affiliate labels, guide week/part labels, reader beat labels and story tags all share it. Beat labels gain a border and keep their category colours. Requirement chips ("Uses Client/Browser" etc.) become pills, which rounds their corners more.
9. **Modals**: the 10px hard shadow plus the soft 80px shadow becomes the single 6px hard shadow `--sh-3`; radius 22 becomes 20. The coach card radius 18 becomes 20; its shadow was already 6px.
10. **Profile tier chips**: reached levels are `chip-ok`, others plain `chip`; pill shape.

Layout: with a fine pointer the header heights are unchanged (172 / 98 / 59 px at 375 / 768 / 1440). Under coarse-pointer emulation (day7) the header is 212 px at 375 and 114 px at 768, because header buttons grow to 44px. No horizontal overflow (docScrollW equals the viewport at all widths).

The three pre-existing issues (profile overflow at 375, clipped "Message Queue / Log" label, "Source Sans Pro") were not touched.

## Lighthouse (interleaved before/after, compressed servers, mobile 5 runs, desktop 3, median LCP)

| Page | Before | After | Delta |
|---|---|---|---|
| landing mobile | 2939 ms | 2909 ms | -30 |
| app mobile | 3037 ms | 2971 ms | -66 |
| landing desktop | 1010 ms | 1047 ms | +37 |
| app desktop | 1071 ms | 1064 ms | -7 |

Performance 93-99, accessibility / best practices / SEO 100 throughout. No regression.

## Compare images

- `audit/pass2/w2day5/after/compare/buttons-before-after.png`
- `audit/pass2/w2day5/after/compare/chips-before-after.png`
- `audit/pass2/w2day5/after/compare/modals-before-after.png`

## Decisions for the user

1. **44px tap targets.** Implemented as `@media (pointer:coarse)`, so touch devices get 44px and mouse users keep the compact header. On a touch phone the header grows by 40px at 375 (172 to 212) and the canvas loses that height. Making 44px unconditional at 900px and below would do the same on narrow desktop windows. Say which you want.
2. **Landing demo toggle** no longer colours "Problem" red and "Wired Fix" green when selected.
3. **Delete buttons** lost their red tint.
4. **Selected tabs and segments** changed from solid accent / cream to tint plus underline.
5. **Intermediate and Expert tier chips** share the accent fill (they did before too).
