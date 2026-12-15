# Week 2 Day 5 design: W2-5 consolidate components (buttons 8 -> 3, chips 7 -> 1, one modal shadow)

Written before any code. Roadmap row (audit/10-roadmap.md): *W2-5 Consolidate components: buttons 8 -> 3, chips 7 -> 1, one modal shadow. Acceptance: visual review of 18 screens at 4 widths, with before/after.* Audit 09 target: buttons = primary, secondary, ghost, all on `--bw`, `--r-md`; chips = one component, `--r-pill`, `--fs-xs` bold, tokenised fill; modals = `--sh-3` only.
Visible change is the point of this day. Every one is listed in section 6. Out of scope: icons (Day 6), emoji (Day 7), card components (`.gtile`, `.lguide`, `.mn`, `.pi` are buttons or divs styled as cards, not buttons), removing legacy colour aliases.

## 1. Inventory

Measured, not guessed: `audit/tools/w2-controls.js` reads the computed style of every visible button, chip and dialog in the 96 w2-axe states (32 screens x 1440/768/375) and counts distinct signatures. Baseline at `ef94141` (saved in `before/controls.txt`):

| Kind | Instances | Distinct visual signatures (bg, text, border, radius, shadow, weight) | Distinct shapes (border width/style, radius, shadow) | Radii |
|---|---|---|---|---|
| button | 2241 | 24 | 15 | 8, 10, 12, 14, 16, 18, 20, 50%, 110, 0 |
| chip (legacy classes) | 509 | 15 | 6 | 6, 8, 10, 12, 14 |
| dialog (`#mbox`, `#coach`, `#reader`) | 66 | - | 4 shapes incl. popovers | 18, 22, 0 |
| 375 px buttons shorter than 44 | 43 classes | | | none is 44; header and toolbar buttons are 32 |

CSS rules (selector groups) that style these: buttons 60 in `app.css` + 15 in `landing.css`; chips 31; dialogs, toasts and menus 33. Markup: 10 `<button>` in `index.html`, 52 in `js/*.js` templates, 21 chip spans in JS.

### 1.1 Buttons (what the "8 variants" are)

| Variant today | Selectors | Used by (file) |
|---|---|---|
| default (white, ink 2 px border, 2 px shadow) | `button` | everywhere: header (`#btnMap`, `#btnDaily`, `#btnLearn`, `#hint`, `#sim`, File), `.lskip`, `.gfull`, cancel buttons |
| primary | `button.pri` (11 uses: index.html, app.js, onboarding.js, reader.js), `.lcta .pri` | Check design, Add Client, dialog OK buttons, landing CTA |
| gold | `button.gold` (2: index.html, app.js) | the featured plan's Choose button |
| menu item | `.ddm button` (9 in index.html) | File menu |
| tab | `.tabs button` (2) | Scenario / Inspect |
| segmented | `.seg button`, `.rdtabs button`, `.ldemo-toggle button` (+ data-state colours) | track switch, reader mode, landing demo |
| pager card | `.cpager button`, `.gpager button`, `.rdpager button` (border 2.5, radius 14, shadow 3) | concept, guide, reader prev/next |
| chip button | `button.rel` (radius 16), `.lchip` (radius 20), `.gback` (radius 20), `.gfull`, `#chip` (radius 22) | related concepts, landing suggestions, back, full screen, profile chip |
| toolbar | `#cvbar .tb` (+ `.nar`), `#delSel`, `#insDel` (bad tint) | undo, redo, panel, parts, delete |
| round close | `.mbox .x`, `#coach .x`, `.dclose`, `.rdx`, `.cx` | dialogs, drawers, connections |
| quiz option | `.rdopt` (+ `.right`, `.wrong`) | reader check |

### 1.2 Chips (what the "7 pill styles" are)

| Legacy class | Look | Used by |
|---|---|---|
| `.badge` + `.t-Beginner/Intermediate/Advanced/Expert/Custom`, `.b-inc`, `.b-pro`, `.soon` | radius 8, 11 px 800, 1.5 px border, tier fills | `js/app.js` 181, 361, 362, 366 (scenario header, campaign) |
| `.chipc` + `.no`, `.lv`, `.on` and `.tk` marker | radius 14, 12 px 600, 2 px border | `app.js` 154 (requirement chips), 388 (profile tier chips; slice45) |
| `.cchip` | radius 12, 12 px, 2 px border | `guide.js` 99 (concept category) |
| `.affd` | ink fill, radius 8, 10.5 px | `app.js` 149 (affiliate disclosure, 2) |
| `.gwk` (+ `.rdcrumb .gwk` mint) | ink fill, radius 6, uppercase 11.5 px | `guide.js` 73, 78, 85; `reader.js` 42 |
| `.rdtag` (+ `.rdteaser .rdtag` mint) | accent fill, radius 10, uppercase 12 px 900, absolute on a card | `reader.js` 71, 73, 82 |
| `.rdbl` (+ `.b-measure/cause/analogy/fix/tradeoff` colours) | ink fill, radius 6, uppercase 12 px | `reader.js` 64 |
| `.plan .tag` | highlight fill, radius 10, 11 px | `app.js` 371 |
| `#proTag` | mint fill, radius 6, 11 px | `index.html` logo |
Not chips: `kbd` (a keycap), `.lbadge` (SVG label inside the landing art), `.xpgain`, `.toast .tt`, and `scripts/build-ebook.js` markup (the ebook has its own stylesheet).

### 1.3 Dialogs

| Surface | Shadow | Radius | Border |
|---|---|---|---|
| `.mbox` (every modal and confirm) | `10px 10px 0 ink, 0 30px 80px shade-3` | 22 | 3 |
| `#coach` (tour card) | `6px 6px 0 ink` | 18 | 3 |
| `#reader` (full-screen) | none | 0 | - |
| `.toast`, `.dd>.ddm` (popovers, not modal) | `4px 4px 0 ink` | 12 | 2 |
`role="dialog"`, `aria-modal`, an accessible name, an inert background and focus return already exist (app.js 342-352), so the audit's "role=dialog, focus trap" half is done.

## 2. Target components (CSS in `app.css`, values from `tokens.css`)

New tokens (2): `--sh-0:2px 2px 0 var(--c-ink)` (the small shadow every button and chip already uses, written as 10 literals today), `--r-xl:20px` (modal radius). `--sh-2`/`--sh-3` exist already.

### 2.1 Buttons: 3 variants on the element itself, no new base class
```
button            secondary: --surface-card, 2px --line border, --r-md, --sh-0, 13px 600; :hover --surface-sunk; :active shifts 2px; :disabled .5 + no shadow; :focus-visible 3px --accent outline, 2px offset
button.pri        primary:   --accent fill, --text-on-accent, hover --accent-hover
button.ghost      ghost:     transparent, border-color transparent, no shadow; hover --surface-sunk
selected state    .on / [aria-selected=true] / [aria-pressed=true]  ->  --accent-tint fill, --text colour, inset 0 -3px --accent underline   (ghost buttons; used by tabs and segmented controls)
```
Contexts (`.tabs`, `.seg`, `.cpager`, `.lcta` ...) may set only layout: display, width, flex, padding, font-size, text-align, white-space, margin, min-height, radius for round close buttons. They may not set background, border, colour or shadow on a button. (Tests enforce this, section 7.) Size is not a variant: small toolbar buttons and large landing CTAs differ in padding and font size only.
Containers keep their own look (`.seg`, `.rdtabs`, `.ldemo-toggle` share one grouped rule).

### 2.2 Chip: one component, `.chip`
```
.chip   inline-flex, gap 4px, 12px (--fs-xs) 700, line-height 1.3, padding 2px 9px, 1.5px --line border, --r-pill, --surface-card, --text
tones   .chip-ok (--ok-fill)  .chip-acc (--accent, white text)  .chip-hi (--highlight)  .chip-sunk (--surface-sunk)  .chip-ink (--line fill, white text)  .chip-no (--highlight-tint, --bad text, line-through)
case    .chip-caps (11px, uppercase, .06em tracking), for labels such as PART 2 or SYMPTOM
```
Tones and case are modifiers, not variants: the shape (radius, border, padding, type scale) is declared once. The reader's category colours stay as context rules that only set the fill (`.b-measure .chip` ...). Contexts may position a chip (`.rdhook .chip`, absolute) but not restyle it.

### 2.3 Dialog: one shadow, one radius
`.mbox, #coach { border: var(--bw-strong) solid var(--line); border-radius: var(--r-xl); box-shadow: var(--sh-3) }`. Popovers (`.toast`, `.ddm`) use `--sh-2` (the same 4 px value they have now, now tokenised). The reader overlay stays full-bleed.

### 2.4 Tap targets
Today's guard is slice30: every header, menu, track and toolbar button is at least 32 px tall, and 43 button classes sit at 24-40 px at 375. Nothing is 44. I keep 32 px for fine pointers and add `@media (pointer:coarse){button{min-height:44px}}`, so real phones and tablets get 44 px while a desktop browser resized to 375 keeps today's header (172 px). Making 44 px unconditional at <= 900 px would grow the 375 header by about 48 px (four rows of buttons); that is a decision for the user and is not taken here. slice47 checks 44 px under touch emulation.

## 3. Mapping, old to new

| Old | New |
|---|---|
| `button` | unchanged (secondary) |
| `button.pri`, `.lcta .pri`, `.lcta-pri` | `button.pri` (large size by context) |
| `button.gold` | `button.pri` when featured, plain `button` otherwise |
| `.ddm button`, `.tabs button`, `.seg button`, `.rdtabs button`, `.ldemo-toggle button`, `#coach .x` | `button.ghost` (selected = `.on` or `aria-selected`); markup gets the class |
| `.cpager/.gpager/.rdpager button`, `.rel`, `.lchip`, `.gback`, `.gfull`, `#chip`, `.lskip`, `.lcta-sec`, `.rdopt`, `.tb`, `#delSel`, `#insDel`, `.dclose`, `.cx`, round `.x` | plain `button`; the class stays as a layout hook only (display, width, text-align, size, radius for the round close) |
| `.rdteaser button.pri` (white on the accent card) | plain `button` (class removed in reader.js) |
| `.badge .t-*`, `.b-inc`, `.b-pro`, `.soon` | `.chip` + Beginner `chip-ok`, Intermediate and Expert `chip-acc`, Advanced `chip-hi`, Custom/Pro/Soon `chip-sunk`, Incident `chip-ink` |
| `.chipc`, `.chipc.no`, `.chipc.lv(.on)` | `.chip`, `chip-no`, `.chip` and `chip-ok` when reached |
| `.cchip` | `.chip` |
| `.affd` | `.chip chip-ink` |
| `.gwk` | `.chip chip-caps chip-ink`; in the reader crumb `chip-ok` |
| `.rdtag` | `.chip chip-caps chip-acc`; on the teaser `chip-ok` |
| `.rdbl` | `.chip chip-caps chip-ink` + the existing category fill |
| `.plan .tag` | `.chip chip-hi` |
| `#proTag` | `.chip chip-ok` |
| `.mbox` shadow `10px 10px 0 ink, 0 30px 80px` | `--sh-3` |
| `#coach` shadow `6px 6px 0` | `--sh-3` (same) |

Note: `--cobalt`, `--terra-d` and `--accent` are all #A8431F since Day 2, so Intermediate and Expert were already the same colour; they stay the same.

## 4. Migration of callers

Migrate, then delete the legacy rules; no aliases left behind. Order of work, one commit each: tokens, buttons (CSS + markup in index.html, app.js, guide.js, reader.js, landing.js, onboarding.js), chips (CSS + the 21 JS sites), dialogs, e2e selectors. Tests that name old classes are changed in the same commit as the markup: slice7 (`button.rel`, keeps working), slice12/13/17/26/28/30 (`.cprev`, `.cnext`, `.gback`, `.gfull`, `.rdopt`, `.rdnext`, `.lchip`, `.lcta-pri`, `.dclose`, `.tabs button` stay valid: they are layout hooks and keep their names), slice15/16 (`.rdbl` -> `.rdbeat .chip`), slice45 (`.chipc.lv` -> `.chip` in the profile), slice46 (the `.badge` probe and the reader label colours). Hooks that are only layout keep their class names so JS and tests are untouched.

## 5. Risks

1. **Cascade order.** The old rules are bare element selectors plus many context overrides; removing overrides changes specificity. Each commit is checked by the 96-state diff before the next.
2. **Selected-state contrast.** Ink text on `--accent-tint` is high; I check slice43 and w2-axe, not by estimate.
3. **Header at 375 and 768.** Buttons lose context overrides (padding, radius). The header must keep its row count (172 px at 375, 98 at 768) and no horizontal scroll; day7 reports both.
4. **Chip height.** Pill chips with 1.5 px borders are 20-22 px tall; profile tier chips and requirement chips contain icons (slice45 checks the SVG markers).
5. **Landing demo toggle** loses its problem/fix colours (selected = tint + underline for both). The stage itself shows the state.
6. **`#reader` and `.mbox.guide`** have their own paddings; only the shell shadow/radius change.
7. **Popover shadow token** `--sh-2` replaces literals with the same value; no pixel change expected.
8. **Hover colours** become uniform (`--surface-sunk`); mint and salmon hovers on pager and related buttons disappear.
9. The three pre-existing issues (profile dialog overflow at 375, the clipped "Message Queue / Log" label, "Source Sans Pro") are left alone; if a refactor moves them I will say so.
10. `color-mix`-free: no new browser requirement.

## 6. Visible changes (all deliberate)

Button radii 8-20 -> 10 everywhere (pager cards 14, back/related/chip buttons 16-22); button borders 2.5 -> 2; pager cards lose their 3 px shadow (2 px); hover = sunk surface everywhere; File menu, tabs, segmented controls and landing toggle share the ghost look with the tint + underline selected state; delete buttons lose the red tint; gold plan button becomes primary. Chips become pills with one type scale; tier badges grow from radius 8 to a pill; uppercase labels (PART 1, SYMPTOM, KAHANI SHURU) keep their caps through `chip-caps`. Modal shadow 10 px + soft glow -> 6 px hard; modal radius 22/18 -> 20.

## 7. Acceptance tests

- `tests/components.test.js` (unit, plain Node, parses the three CSS files): (a) every CSS rule that sets background, border colour/width/style, box-shadow or colour on a `button` selector is one of the three variants or a state of one (`:hover/:active/:disabled/:focus-visible/.on/[aria-selected]/.right/.wrong`): exactly **3 variants**; (b) no legacy chip class (`.badge`, `.chipc`, `.cchip`, `.affd`, `.gwk`, `.rdtag`, `.rdbl`, `#proTag`, `.plan .tag`) appears in CSS or in `js/` and `index.html` markup, `.chip` declares its shape once, tone modifiers are exactly the listed set: **1 chip**; (c) `.mbox` and `#coach` declare `box-shadow:var(--sh-3)`, the only shadow on a dialog selector: **1 modal shadow**; (d) no hex colour appears (Day 4 test stays green).
- `tests/e2e/slice47.js`: computed styles of representative buttons (secondary, primary, ghost, selected ghost, round close, pager, disabled, hover) and chips (every tone, caps) and dialogs (profile, learn guide, confirm, coach) over the app, landing, reader and profile; one border width, one radius per component; focus-visible outline on each variant via keyboard (Tab); hover and disabled colours; 44 px minimum on a coarse-pointer context; override of `--accent-hover` follows; modal shadow identical across dialogs.

## 8. Gates and order

Before any code: unit, e2e, selftest + axe 9 screens, w2-axe 96 states, shots (72 and 96), Lighthouse x3, `w2-controls` inventory. After: the same, the 96-state diff with every visible region explained, `w2-controls` counts, interleaved Lighthouse. Before/after compare images for buttons, chips and modals in `after/compare/`.

## 9. Commits (planned)

1. DESIGN.md + tooling (`w2-controls.js`, gate runner additions).
2. `before/`.
3. tokens (`--sh-0`, `--r-xl`).
4. buttons: CSS rewrite + markup in index.html / app.js / guide.js / reader.js / landing.js / onboarding.js, selectors in tests.
5. chips: CSS + JS sites + tests.
6. dialogs: `.mbox`, `#coach`, popovers.
7. coarse-pointer tap targets.
8. acceptance tests (unit + slice47).
9. `after/`, compare images, CHANGELOG.
