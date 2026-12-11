# Week 2 Day 3 design: W2-2b self-hosted fonts + W2-3 texture removal

Written before any code change. Base: the Day 2 tip of `audit-pass2/week2` (`3c9164c`).

## 1. Font files (W2-2b)

Sources: google/fonts `main` (OFL 1.1), downloaded 10 Dec 2026. Built with fontTools 4.59.2 (`varLib.instancer`, then `subset`, woff2 via brotli).
Subset for every file: `U+0000-00FF, U+0131, U+0152-0153, U+2000-206F, U+2074, U+20AC, U+20B9, U+2122, U+2190-2193, U+2212, U+2215, U+2264-2265`, layout features `kern, liga`, no hinting, name table kept whole (family names unchanged).
The brief's range plus three additions found by scanning `index.html`, `js/`, `data/`: **U+20B9 ₹** (48 uses, pricing), **U+2264/2265 ≤ ≥**. Other non-Latin characters in the content are symbols/emoji (⌨ ↶ ↷ ▶ ⏱ ∞ …) and keep coming from the system fonts, as today.

| File (`fonts/`) | Source + instance | Bytes (measured) | Loading | `@font-face` weight |
|---|---|---|---|---|
| `bricolage-grotesque-700.v1.woff2` | Bricolage Grotesque variable, pinned `opsz=24 wdth=100 wght=700` (static) | 18,936 | **preload** | `700 900` |
| `ibm-plex-sans-400.v1.woff2` | IBM Plex Sans variable, pinned `wdth=100 wght=400` (static) | 13,552 | **preload** | `400` |
| `ibm-plex-sans-700.v1.woff2` | IBM Plex Sans variable, pinned `wdth=100 wght=700` (static) | 13,872 | lazy (fetched when bold text is laid out) | `600 900` |
| `ibm-plex-mono-400.v1.woff2` | IBM Plex Mono Regular (static) | 8,672 | lazy (only the licence-key input uses it) | `400` |

Preloaded total ≈ 32.5 KB (target: well under 60 KB). All four ≈ 55 KB.

Why static instances and not variable files:
- Measured: Bricolage 700–800 variable = 30.3 KB vs static 700 = 18.9 KB; Plex Sans 400–700 variable = 24.3 KB vs static 400 = 13.6 KB. The LCP element on both pages is text that appears after the deferred JS (Day 2 Lighthouse: landing `div.ldemo-top`, app `#coach .cbody`), so preloaded font bytes compete with the JS for the throttled mobile bandwidth. The smallest preload wins.
- Weight mapping, stated honestly: the app asks for 500, 600, 700, 800 and 900. With these files, 400/500 render as Plex 400; 600–900 render as Plex 700 (Plex Sans tops out at 700 anyway, so 800/900 could never be heavier); display text (declared 700–900) renders as Bricolage 700. 600 text (13 uses: labels, kbd) becomes a bit heavier. No synthetic bold: every requested weight is inside a declared range.
- `opsz=24`: the display font is used from 18 px (`.logo`, app `h2`) to 50 px (landing `h1`); 24 is the low end of that, which keeps the counters open at small heading sizes. `wdth=100` (normal).
- File names carry `.v1`, so `/fonts/(.*)` gets `Cache-Control: public, max-age=31536000, immutable`. A future change to a font must bump the version in the name.

Licences: `fonts/OFL-BricolageGrotesque.txt`, `fonts/OFL-IBMPlexSans.txt`, `fonts/OFL-IBMPlexMono.txt`, copied unchanged from google/fonts. Fonts are not renamed (family names in the `name` table are kept).

## 2. CSS wiring

`css/tokens.css` gets the `@font-face` rules (it is loaded first, so the faces are known before `app.css` uses them) and the stacks:

```
--font-display:"Bricolage Grotesque","Bricolage Fallback",system-ui,sans-serif;
--font-body:"IBM Plex Sans","Plex Sans Fallback",system-ui,sans-serif;
--font-mono:"IBM Plex Mono",ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;
```

Every face: `font-display:swap`, `font-style:normal`, `unicode-range` = the subset above.

Metric-adjusted fallbacks (to keep CLS at 0 when the swap happens). Values computed with fontTools from the subset files against macOS Arial / Arial Bold, using the average advance over a UI sample sentence; `ascent/descent-override` = hhea metrics / size-adjust:

| Fallback face | `src` | weight | size-adjust | ascent | descent | line-gap |
|---|---|---|---|---|---|---|
| Plex Sans Fallback | `local("Arial"),local("Arimo"),local("Liberation Sans"),local("Helvetica")` | 400 | 99.44% | 103.08% | 27.66% | 0% |
| Plex Sans Fallback | `local("Arial Bold"),local("Arial-BoldMT"),local("Arimo Bold"),local("Liberation Sans Bold"),local("Helvetica Bold")` | 600 900 | 97.90% | 104.70% | 28.09% | 0% |
| Bricolage Fallback | same bold locals | 700 900 | 99.75% | 93.23% | 27.07% | 0% |

Mono gets no adjusted fallback: one input, loaded lazily, not on any first screen.

Where the stacks are used:
- **Body** (`var(--font-body)`): `body` in `app.css:3` (replaces the hard-coded `Inter,...`), `.ln-label` and `.lbadge` in `landing.css:43,47`. Everything else inherits (`font:inherit` / `font-family:inherit` stay as they are).
- **Display** (`var(--font-display)`), kept small: `h1, h2, .logo, .pstat b` (page and modal titles, the logo, the big profile numbers). One rule in `app.css`. `h3` and buttons stay body type.
- **Mono** (`var(--font-mono)`): `.lic input` (`app.css:74`, today `monospace`).
- **SVG text**: the 7 `font-family="Inter,sans-serif"` attributes in `js/landing.js:151-176` change to the Plex stack (inline SVG, so page fonts apply). `js/story-diagram.js` is **not** edited because `scripts/build-ebook.js` shares it with the ebook (which has its own fonts); the web reader gets a CSS override `.rddiag text{font-family:var(--font-body)}` (CSS beats SVG presentation attributes).
- **Out of scope** (unchanged): PNG export style `js/app.js:332` (an exported SVG image cannot load page fonts), text inside the icon SVGs (`js/icons.js`, `js/frontend-icons.js`), the ebook.

`index.html` `<head>`, before the stylesheets:
```
<link rel="preload" href="fonts/bricolage-grotesque-700.v1.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="fonts/ibm-plex-sans-400.v1.woff2" as="font" type="font/woff2" crossorigin>
```
`@font-face` `src` uses the same relative URL form resolved from `css/` (`url(../fonts/…)`), which resolves to the same absolute URL as the preload, so the preloaded response is reused (no double fetch; checked in the new slice).

## 3. Serving, CSP, ignore rules

- CSP (`vercel.json`) already has `font-src 'self'`; same-origin `/fonts/*.woff2` needs no change. No external host, no `data:` font.
- `tests/e2e/serve.js` `TYPES` gains `'.woff2':'font/woff2','.woff':'font/woff'` in the fonts commit. `font/*` is not compressed by `--compress` (its regex is `text|application`), which is right for woff2.
- `vercel.json` gains a `/fonts/(.*)` rule: `public, max-age=31536000, immutable` (names are versioned).
- `.vercelignore` does not match `fonts/` or `*.woff2` (`*.txt` licence files are not ignored either). Checked with `serve.js`'s exported `ignored()` and a real `curl -I`.

## 4. Texture (W2-3)

`--grain` stays defined in `tokens.css`. Remove `var(--grain),` from these 16 uses, keeping the flat colour underneath so nothing turns white:

| File:line | Selector | Becomes |
|---|---|---|
| `app.css:44` | `.brief` | `var(--wood)`, and **`font-style:italic` removed** (upright) |
| `app.css:60` | `.mn` | `var(--wood)` |
| `app.css:63` | `.mn.pro` | `var(--salmon-t)` |
| `app.css:69` | `.plan.feat` | `var(--wood)` |
| `app.css:76` | `.pstat` | `var(--wood)` |
| `app.css:85` | `.toast.ach` | `var(--wood)` |
| `app.css:95` | `details.learn` | `var(--wood)` |
| `app.css:137` | `.gtile` | `var(--wood)` |
| `app.css:140` | `.m5 .gtart,.gtart.m5` | its flat colour |
| `app.css:146` | `.gmodh` | `var(--wood)` |
| `app.css:162` | `#sideBody.paper>div:first-child svg` | `var(--wood)` |
| `app.css:165` | `.paper .chead` | `var(--wood)` |
| `app.css:195` | `.rdcol .chead` | `var(--wood)` |
| `app.css:206` | `.rdhook` | `var(--wood)` |
| `landing.css:31` | `.ldemo-top` | `var(--wood)` |
| `landing.css:112` | `.lguide-art` | `var(--wood)` |

Kept: `#pal` (`app.css:21`). `--waves` and `--grid` are guide-tile motifs, not wood grain: unchanged.
The optional 3 px `--accent` left rule on the brief is **not** added: the brief already has a 2 px ink border and the rounded "awning" top; a coloured left rule would fight that shape. Listed as a taste call in the changelog.

## 5. Checks

Before (saved in `before/`) and after (saved in `after/`), same machine, same server flags, same tool versions:
- unit (`node --test tests/*.test.js`), e2e `run-all.js` (with `AXE_CORE`), slice43 alone, `day7.js` (selftest + axe 9 screens), `w2-axe.js` (color-contrast, 96 states).
- Lighthouse 13.8.0, mobile + desktop, landing + app, compressed server 8796, **3 runs, median** LCP and CLS. Gate: mobile LCP ≤ 2838 ms (landing) / ≤ 3031 ms (app), i.e. Day 2 + 200 ms. CLS stays 0 or near it.
- Screenshots (`w2-shots.js`, `STABLE=1`), pixel diff as a review aid, side-by-side comparisons reviewed by eye: text overflow/wrap, buttons/chips growing, header at 375, canvas node labels, landing hero, story reader.
- Font/texture checks: `ls -l fonts/`, `rg -n -o "var\(--grain\)" css js index.html` (only `#pal`), `curl -sI` on each font (200, `font/woff2`, cache header, CSP present).
- New e2e slice `slice44.js`: each font in `fonts/` is served 200 as `font/woff2`; exactly 2 `<link rel=preload as=font>` and both files are used by an `@font-face`; no `securitypolicyviolation` on landing and app, and no failed font request; after load `document.fonts` has the two preloaded faces `loaded`, and `body`'s computed font-family starts with "IBM Plex Sans"; `--grain` is used only by `#pal` (scanning the stylesheets' CSSOM); `.brief` is not italic; the three OFL files exist and are served.

## 6. Commits (planned)
1. this DESIGN.md; 2. before-outputs; 3. fonts + `@font-face` + preloads + stacks + serve.js MIME + cache rule; 4. SVG/reader text uses the body stack; 5. texture removal + upright brief; 6. slice44; 7. after-outputs, comparisons, CHANGELOG.md.

## 7. Addendum after measuring (written after the build; sections 1–6 are the plan as written before code)
The first cut followed sections 1–2 exactly and cost +432/+440 ms of simulated mobile LCP on this Mac. Changes made, with the data, in `CHANGELOG.md`:
- Subsets narrowed to ASCII plus the punctuation the content uses (`unicode-range` matches).
- Plex Sans ships as **one variable file, wght 400–700** (preloaded), instead of static 400 (preloaded) + static 700 (lazy). Plex 700 is pulled in by the static header text at ~90 ms anyway, so it was never really lazy, and the extra request cost more than the bytes saved. This departs from the plan's "Plex Sans 400 preloaded, other weights lazy"; Plex Mono is still lazy. Side effect: 500/600 now render at their true weights.
- The Plex `@font-face` is a single rule, `font-weight:400 900`; the 600–900 bold fallback face is unchanged.

## 8. Fix-ups after box verification (written before any code; plan only)
Box verification of the Day 3 tip (`331c8a3`) found three things the user approved fixing. Everything is on the box branch `audit-pass2/week2`; commits are small and authored `xdev200 <xdev200200@gmail.com>`.

### 8.1 Plex licence fix (Fix A)
Problem: IBM's OFL text reserves the name "Plex". The two Plex files are subsets, i.e. modified versions, and still carry "IBM Plex Sans" / "IBM Plex Mono" in their name tables.
Change:
- With fontTools, rewrite the name records in the two Plex woff2 files, and nothing else (no glyph or layout change): family (1), unique id (3), full name (4), PostScript name (6), typographic family/subfamily (16/17) and variable PostScript prefix (25), where present. New names: `SysDraw Sans` and `SysDraw Mono`. Every record, including variation-instance and STAT names, is checked for "Plex" afterwards.
- Left intact on purpose: copyright (0), trademark notice (7, it names the IBM trademark and is a legal notice, not the font's name), licence text and URL (13, 14), and the three `OFL-*.txt` files.
- Files become `ibm-plex-sans-400-700.v2.woff2` and `ibm-plex-mono-400.v2.woff2` (immutable cache: a changed file needs a new name). Bricolage is not changed and stays `.v1` (its OFL declares no Reserved Font Name).
- The CSS `font-family` names ("IBM Plex Sans" / "IBM Plex Mono") are page-level names, not the font files' names, and stay. `@font-face src`, the preload `href`, `slice44` and the docs follow the new file names.
Acceptance: a unit test (`tests/font-names.test.js`) parses every `fonts/*.woff2` name table in plain Node (woff2 container + Brotli, no extra dependency) and asserts: no record except 0, 7, 13, 14 contains "Plex"; the Plex files are named `SysDraw …`; copyright and licence records are present; every file name ends in `.vN.woff2`. `slice44` follows the new names.

### 8.2 Glyphs: ○ (U+25CB) and ✔ (U+2714)
Neither glyph exists in Plex Sans, Plex Mono or Bricolage, so adding them to a subset costs nothing and fixes nothing: the browser falls back to a system font and the glyph varies from machine to machine. The only use of both is the profile tier chips (`js/app.js`, `showProfile`).
Change: replace the glyph with a small inline SVG (14 px, `aria-hidden`, `currentColor`): a ring for a tier not reached, a ring with a check mark for a reached tier. The meaning stays in text: a visually hidden `.sr` prefix ("Reached:" / "Not reached yet:") before the tier name, so a screen reader still hears the state. Colours come from the Blueprint tokens (ink on mint for reached, ink ring on white for not reached). No font subset changes.
Acceptance: `slice44` (or a new slice) opens the profile at a level that has both states and asserts: no ○ or ✔ in the chip text, one `svg` per chip, reached chips carry "Reached:" and the others "Not reached yet:" in `.sr`, the chip rows do not wrap differently at 375. axe `color-contrast` stays 0 on all 96 states.

### 8.3 Lighter preload experiment
Today both Bricolage 700 (12.5 KB) and Plex Sans (14.9 KB) are preloaded. Experiment E: preload only Plex Sans; Bricolage is found through CSS and swaps in after first paint (`font-display:swap`, metric-adjusted fallback unchanged).
Measurement (box, compressed server, Lighthouse mobile, **at least 6 interleaved runs per variant and page**): D2 = Day 2 tip `90463f2`; BASE = `331c8a3`; F = fix-ups 8.1 and 8.2 (both preloads); E = F without the Bricolage preload. Medians and ranges for each. Keep E only if it lowers median LCP against F and BASE, CLS does not rise, and the headings at 375 and 1440 show no visible shift (screenshots at first paint vs after the swap, `h1` position identical). Otherwise revert and record the data. Results go to `after/lh-experiments.txt` and `CHANGELOG.md` either way.

### 8.4 Gates after the fix-ups
run-all, selftest, unit, `w2-axe` (96 states, contrast 0), CSP 0, `--grain` only on `#pal`, `w2-pixdiff` plus screenshots (overflow); comparison PNGs for the tier chips and the headings in `after/compare/`; a `git format-patch --keep-cr`-safe set in `/workspace/sysdraw-handoff-w2d3/fixups/` (apply with `git am --keep-cr`: the OFL texts have CRLF).
