# Pass 2 · Week 2 · Day 1 design sketch (written before the code)

Item: **W2-1** add `css/tokens.css` (semantic tokens plus aliases for the old variable names), link it in `index.html`, **no visual change**. Definitions: `audit/10-roadmap.md` (Week 2), `audit/09-design-tokens.md`, risk R6 in `audit/11-risk-register.md`. Not in scope: the new palette, the new fonts (W2-2), texture removal (W2-3), replacing hex literals (W2-4).

Branch `audit-pass2/week2` from box HEAD `3c9931d`. Its tree hash (`git ls-tree -r HEAD | shasum` = `61f2f18c…`) equals `origin/main` `45c8b60` (checked on the Mac on Day 8 and again here).

## The one decision: audit/09 lists the target values, but step 1 must keep today's values
`09` writes the aliases against the Blueprint palette (e.g. `--cobalt → --accent-fill → terracotta`, `--cream → #F4ECD8`). Applied literally that is the palette swap, i.e. W2-2, and R6 says step 1 is aliases only. So in `tokens.css` the **names and structure follow `09`, the values are today's values**:
- Raw palette `--c-*`: same names as `09` where one exists (`--c-paper`, `--c-paper-2`, `--c-ink`, `--c-chai`, `--c-terra`, `--c-terra-ink`, `--c-turmeric`, `--c-pass`, `--c-pass-ink`, `--c-fail`, `--c-mut`, `--c-rule`), each holding the value the app uses today. A few extra legacy raws (`--c-cobalt`, `--c-text`, `--c-wood`, `--c-wood-2`, `--c-hint`) cover colours `09` drops. W2-2 changes values in this one block (and re-points `--accent*`); nothing else.
- Semantic layer (`--surface`, `--surface-raised`, `--surface-sunk`, `--text`, `--text-mut`, `--accent`, `--accent-fill`, `--highlight`, `--header-bg`, `--ok`, `--ok-fill`, `--ok-tint`, `--bad`, …) references the raws.
- Aliases: every old name in `app.css:2-6` (`--cream --paper --wood --wood2 --salmon --salmon-t --terra --terra-d --cobalt --cobalt-t --mint --mint-t --ink --brown --txt --mut --rule --bg --panel --card --line --acc --gold --hint --bw --sh`, plus the textures `--grain --waves --grid`) is defined once in `tokens.css` as an alias of a semantic token (or a verbatim move for the textures and `--bw`).

Deviations from the `09` text, so nothing shifts:
| `09` says | Today | Step 1 does |
|---|---|---|
| `--mint → --ok` | `--mint` `#44D98A` (29 fills) and `--ok` `#1b8a4f` (2 text uses) are different greens | new `--ok-fill` (`#44D98A`) with `--mint → --ok-fill`; `--ok` keeps `#1b8a4f`. W2-2 collapses them. |
| `--wood`, `--wood2` → one `--surface-sunk` | two different tans (`#F1DBB5`, `#E8CC9C`) | `--surface-sunk` and `--surface-sunk-2` |
| `--sh-1: 2px 2px 0` | `--sh` is `3px 3px 0` | `--sh-1` is `3px 3px 0`; `--sh-2`, `--sh-3` added but unused |
| `--font-*` Bricolage/Plex | body uses `Inter,"Segoe UI",system-ui` | `--font-*` hold today's stack (the fonts are not loaded yet). Not wired into any rule in step 1. |
| `--r-*`, `--s-*`, `--fs-*`, `--lh-*`, `--dur-*` | no equivalents in use | added as-is, unused (no rule reads them yet) |
Layout variables `--side-w` and `--pal-w` stay in `app.css` (they are layout, not tokens, and the media queries override them).

## Single source of truth
The old `:root{…}` colour block in `app.css` is **removed** (replaced by a short `:root{--side-w;--pal-w}` and a pointer comment). If it stayed, it would shadow the aliases and the aliases would never be exercised. With it gone, every `var(--cobalt)` etc. in `app.css` and `landing.css` resolves through `tokens.css`, and the pixel diff is the real test of the aliasing. No other CSS rule changes. No JS changes.

## Load order and delivery
`index.html`: `<link rel="stylesheet" href="css/tokens.css">` goes first, before `app.css` and `landing.css`. One extra small same-origin request (≈3 KB, covered by the existing `/css/*` cache rule and `style-src 'self'`). `tokens.css` is a plain file, no `@import` (an import would serialise the requests).

## Acceptance (what proves it)
1. **Pixel diff.** `audit/tools/w2-shots.js` is the Pass 1 `shots.js` with the output folder and port as arguments (it must not overwrite the untracked `audit/screens`). It captures the same 72 screens (18 screens × 375/768/1024/1440). Capture **before** (this branch's HEAD, twice, to measure run-to-run noise), then **after**. `audit/tools/w2-pixdiff.py` compares same-named PNGs: share of pixels that differ at all, and share that differ by more than 8/255 in any channel. Gate: every screen **< 1 %** (after vs before). The noise floor (before vs before) is reported next to it.
2. **Tokens load and aliases resolve.** New e2e slice `tests/e2e/slice42.js`, served through `serve.js` (real headers): `tokens.css` is a 200 with the cache rule; it is the first stylesheet; no CSP violation; every old name resolves to the exact value from the Pass 1 theme block (a frozen table in the test); every semantic token is defined; `app.css` no longer declares any of the old colour names (single source); spot-check computed styles (header background, primary button, mint check fill) equal today's rgb values.
3. **Regression set, before and after:** `run-all.js`, `#selftest`, `node --test tests/*.test.js`, axe on the nine screens (`audit/tools/day7.js`), Lighthouse (`lh-day6.sh`, compressed server). Outputs in `before/` and `after/`.

## Commits (small, author xdev200)
1. This sketch and the Week 2 plan.
2. Capture and diff tools + baseline outputs (before).
3. `css/tokens.css`, `index.html` link, the `app.css` root block removal, slice42.
4. Changelog, after outputs, comparison images.

## Risks
- Alias chains hide a typo (a name that resolves to nothing makes a property invalid silently). Covered by the frozen-value test and the pixel diff.
- Nondeterministic screens (confetti on check-pass, clock text). Covered by the before/before noise floor.
- The extra stylesheet request nudges Lighthouse LCP by tens of ms at most. Measured, reported.
