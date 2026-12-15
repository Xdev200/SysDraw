# Week 2 Day 3: W2-2b self-hosted fonts + W2-3 texture removal

Local branch `audit-pass2/week2`, on top of the Day 2 tip `3c9164c`. Nothing pushed, merged or deployed. Plan: `DESIGN.md` (written before code; section 7 there records where the build departed from it).

## What changed

**W2-2b fonts**
- `fonts/` (new): `bricolage-grotesque-700.v1.woff2` 12,788 B (static instance: opsz 24, wdth 100, wght 700), `ibm-plex-sans-400-700.v1.woff2` 15,212 B (variable, wght 400–700, wdth pinned 100), `ibm-plex-mono-400.v1.woff2` 5,628 B. Total 33,628 B; preloaded 28,000 B. Licences: `OFL-BricolageGrotesque.txt`, `OFL-IBMPlexSans.txt`, `OFL-IBMPlexMono.txt` (SIL OFL 1.1, copied unchanged from google/fonts). Family names in the fonts are unchanged; the style names were updated to match the pinned instance (e.g. "Bricolage Grotesque 24pt Bold").
- Subsets: ASCII plus the punctuation the content actually uses (scanned `index.html`, `js/`, `data/`, `css/`): nbsp § © ± · × – — ‘ ’ “ ” • … ₹ ← ↑ → ↓ − ≤ ≥. `unicode-range` matches, so any other character (e.g. an accented letter typed into a custom scenario) is drawn by the fallback face, not as a missing glyph.
- `css/tokens.css`: section 0 with 3 `@font-face` rules (`font-display:swap`, `unicode-range`, weight ranges so every requested weight maps to a real file: Plex 400–900 → axis 400–700, Bricolage 700–900 → 700, no synthetic bold), 3 metric-adjusted fallback faces on Arial/Arial Bold (`size-adjust`, `ascent/descent/line-gap-override`), and the stacks `--font-display`, `--font-body`, `--font-mono`.
- Used by: `body` (body stack), `h1, h2, .logo, .pstat b` (display stack), `.lic input` (mono), `.ln-label`, `.lbadge`, the 7 landing SVG labels (`js/landing.js`) and the reader's story diagram text via `.rddiag text` (CSS override; `js/story-diagram.js` is shared with the ebook build and was not edited).
- `index.html`: 2 preloads (Bricolage 700, Plex Sans 400–700) before the stylesheets, `crossorigin`, `type=font/woff2`.
- `vercel.json`: `/fonts/(.*)` → `public, max-age=31536000, immutable` (names carry `.v1`). CSP unchanged (`font-src 'self'` already allows it). `.vercelignore` does not exclude `fonts/`.
- `tests/e2e/serve.js`: `.woff2`/`.woff` MIME types. `tests/e2e/lib.js`: `--allow-file-access-from-files`. Most slices open `index.html` over `file://`, where a crossorigin font preload logs a CORS console error (origin `null`); this never happens over http. Measured in isolation before the change.
- `tests/vercel-config.test.js`: the "nothing else gets a long cache" guard now allows `/fonts`, and a new test checks its exact value and that every woff2 name carries a version.
- Out of scope, unchanged: PNG export font (`js/app.js:332`), text inside the icon SVGs, the ebook.

**W2-3 texture**
- `var(--grain)` removed from 16 rules (14 in `app.css`, 2 in `landing.css`); each keeps the flat colour that was under it. Only `#pal` keeps it. `--waves` and `--grid` (guide tile motifs) unchanged.
- `.brief`: `font-style:italic` removed (upright). The optional 3 px `--accent` left rule was **not** added (taste call, below).

**Tooling**
- `audit/tools/day7.js`, `w2-axe.js`, `w2-shots.js`: take the Chrome path from `$CHROME` (default unchanged). They hard-coded the box's `/usr/bin/google-chrome` and could not run on this Mac.
- New e2e `tests/e2e/slice44.js` (31 checks): fonts served 200 as `font/woff2` with the CSP and immutable cache, not recompressed; the preloads total < 60 KB; OFL files exist and are served; exactly 2 preloads before the CSS, both used by an `@font-face` and fetched once; every `@font-face` is `swap` with a `unicode-range`, no `data:`/off-site URL, fallbacks are `local()` only; no failed font request; the faces load; body/h1/logo/licence input resolve to the right stacks; no `securitypolicyviolation` on landing or app; `var(--grain)` appears only in `#pal` (CSSOM scan); brief upright and flat; `#pal` keeps the grain.

## Results (this Mac, same machine/flags/tools before and after)

| Check | Before | After |
|---|---|---|
| e2e `run-all.js` | ALL PASS, 887 PASS | ALL PASS, **918 PASS** (+31 slice44) |
| `#selftest` (day7) | 49 / 0 | 49 / 0 |
| unit | 11 / 11 | 12 / 12 (+1 fonts cache test) |
| slice43 (contrast gate) | 51 PASS | 51 PASS |
| axe color-contrast, 96 states (`w2-axe.js`) | 0 (incomplete 1014) | **0** (incomplete 707: fewer text nodes on an image background) |
| axe 9 screens (day7) | 0 serious | 0 serious (identical per screen) |
| CSP violations | 0 | 0 (slice42, slice44, day7 errors 0) |
| Payload, compressed (day7) | 24 req / 147.1 KB | 26 req / 175.2 KB |

Lighthouse 13.8.0, compressed server, 3 runs, median (`before/lh/summary.txt`, `after/lh/summary.txt`):

| Page | Before | After | Δ same machine | Brief gate (Day 2 box + 200 ms) |
|---|---|---|---|---|
| landing mobile LCP | 2526 ms | **2731 ms** | +205 ms | ≤ 2838 ✔ |
| app mobile LCP | 2550 ms | **2839 ms** | +289 ms | ≤ 3031 ✔ |
| landing desktop LCP | 788 ms | 838 ms | +50 | |
| app desktop LCP | 790 ms | 865 ms | +75 | |
| mobile CLS | 0.0005 | 0.0003 | | stays ~0 ✔ |
| mobile perf score | 97 | 96 | | |

**Read this honestly.** Against the brief's gate (the Day 2 box numbers + 200 ms) both pages pass. Against this Mac's own before-run, landing is at the budget (+205) and the app is over it (+289 median). The app's simulated LCP is **bimodal**: across 9 runs of the final build it lands at either ~2765 ms (+215) or ~2845 ms (+295), with nothing in between (`after/lh-experiments.txt`). The real (unthrottled, observed) LCP did not get worse: landing 508 → 467 ms in the trace. The cost comes from how Lighthouse simulates slow 4G: every non-image request that starts before the observed LCP is on the simulated critical path, and the deferred JS draws the LCP text, so the font bytes and requests add directly.

**How the build got there** (mobile, median of 3, same machine; `after/lh-experiments.txt`):

| Variant | Landing | App |
|---|---|---|
| First cut (commit `f137824`): Latin-1 subsets, Plex 400 + 700 static, 2 preloads, 3 requests, 47.6 KB | 2958 (+432) | 2990 (+440) |
| A: tight subsets, Plex 400 + 700 static, 3 requests | 2823 | 2849 |
| **B: tight subsets, Plex 400–700 variable, 2 preloads, 2 requests (shipped)** | **2734** | **2767** |
| C: as B, no preloads | 2822 | 2851 |
| D: as B, only Plex preloaded | 2777 | 2768 |

Request count mattered more than bytes. Plex 700 is never really "lazy": the static header text is bold, so it is fetched at ~90 ms either way. Preloads help (C is worse than B).

## Visual review (by eye, `after/compare/`; pixel diff `after/pixdiff-72.json`: all 72 screens changed, as expected)
- Landing: the h1 and section titles are Bricolage; body text is Plex. At 1440 the hero lead paragraph wraps to 3 lines ("green." alone on the last line); chips and buttons keep their size. Stats band unchanged in layout.
- App header at 375: same height (174 px, day7). "File" now fits beside Simulate on row 3. At 1440 the scenario title no longer truncates ("Hello, Production · Beginner").
- Brief: upright, flat wood colour, no lines through the glyphs. Campaign tiles, profile stats, Learn first, guide tiles, reader hook/chapter heads, landing demo bar: flat colour, no grain. The palette keeps the grain.
- Canvas node labels: same positions; "Web/App Server" is as tight to the port as before (it was already tight).
- Story reader: "352 words" now fits on the meta line at 375; hook card flat.
- One small regression: the tier chips in the profile use "○" (U+25CB, not in the subset), which now comes from a different fallback font and looks smaller than before. Cosmetic; it could be added to the subset (Plex has it) or replaced in the markup.
- Nothing overflowed or broke at 375/768/1024/1440.

## Taste calls for the user
1. The brief has no 3 px `--accent` left rule. It already has a 2 px ink border and the rounded top; a coloured rule would fight that shape. Easy to add if wanted.
2. Display type = `h1, h2, .logo, .pstat b`. `h3` and buttons stay Plex.
3. Bricolage opsz pinned at 24 (open counters at 18–28 px). At the 50 px landing h1 a higher opsz would be a bit tighter and sharper.
4. Weights 800/900 now render at the font's max (Plex 700, Bricolage 700). Text that asked for 900 is a touch lighter than the system font's 900 was.

## Open questions
- **App mobile LCP vs. the same-machine budget** (+289 median / bimodal +215 or +295). Options: accept on the brief's Day 2 gate (passes), or cut further. The levers left are outside this item: fewer or smaller deferred scripts, or drawing the first screen's text without waiting for JS.
- **OFL Reserved Font Name.** The IBM Plex OFL text reserves the name "Plex"; OFL treats subsetting as a modification, and a modified version may not use a reserved name. The brief chose "subset, don't rename". If that matters for release, IBM's own published woff2 subsets (the `@ibm/plex` package) are an alternative that avoids the question. Bricolage reserves no name.
- The `.v1` files were rebuilt once during the day (the first cut's bytes differ). Nothing was ever deployed, so no cache holds the old ones; from now on, any change to a font file must bump the name.

## Not touched
`onboarding.png` (clean after both e2e runs), `ebook-preview-*.png`, untracked Pass 1 audit files, `package.json`. Tooling installed outside the repo: `tests/e2e/node_modules` (gitignored) and Python `brotli` (user site, for woff2 output).

## Outputs
`before/` and `after/`: `unit-full.txt`, `run-all.txt`, `slice43.txt`, `axe/` (day7 selftest + 9-screen axe), `axe-all.txt` + `axe-all/` (96 states), `lh/` (12 JSON + `summary.txt`), `shots.txt`. `after/` also has `lh-experiments.txt`, `pixdiff-72.json`, `fonts-ls.txt`, `font-texture-checks.txt` and 7 comparisons in `compare/` (landing 1440 + 375, empty canvas 375, mid-build 1440, story reader 375, profile 1024, campaign 375). Full screenshot sets stay out of git in `/tmp/w2d3-shots/{before,after,compare}`.

## Fix-ups after the box verification (plan in DESIGN.md section 8)
Three fixes the user approved. Commits: `30a57b0` design addendum, `c4c561b` font names, `db40ec2` tier-chip glyphs, `a789068` tokens.css comment length.

### 8.1 Plex licence fix
- `fonts/ibm-plex-sans-400-700.v1.woff2` (15212 B) became `fonts/ibm-plex-sans-400-700.v2.woff2` (15104 B); `fonts/ibm-plex-mono-400.v1.woff2` (5628 B) became `fonts/ibm-plex-mono-400.v2.woff2` (5656 B). Internal names are now "SysDraw Sans" / "SysDraw Mono" (nameID 1, 3, 4, 6, 25 and the fvar postscript names 264–272).
- Only the name table changed: every other table is byte-identical, except `head` (font checksum). Copyright (0), trademark notice (7, a legal notice naming IBM's trademark, left as shipped), licence (13) and licence URL (14) are intact. The three OFL files are unchanged.
- Bricolage was not touched (stays `.v1`; its OFL declares no Reserved Font Name).
- `@font-face src`, the Plex Sans preload `href` and `slice44` follow the new file names. The CSS family names ("IBM Plex Sans", "IBM Plex Mono") are page-level names and did not change.
- New unit test `tests/font-names.test.js` (plain Node: parses the WOFF2 container and its Brotli stream): no shipped woff2 name record that names the font contains "Plex" (records 0, 7, 13, 14 excepted); the Plex files are named SysDraw; copyright and licence records exist; every font file name is versioned; the OFL texts are present. Checked against the old `.v1` file, where it fails as it should.
- Apply patches with `git am --keep-cr`: the OFL texts have CRLF line endings.

### 8.2 Glyphs
- The profile tier chips (`js/app.js`, `showProfile`) typed ○ (U+25CB) and ✔ (U+2714); neither is in any of the three fonts or their source files, so both came from a system font and looked smaller. Both are now small inline SVGs (14 px, `aria-hidden`): an ink ring for a tier not reached, an ink disc with a mint check for a reached tier. The state is also text: a visually hidden `.sr` "Reached:" / "Not reached yet:" before each tier name. No glyph was added to any subset.
- ✔ is used nowhere else in the UI; the other check mark is ✓ (U+2713), which the fonts do have.
- New e2e `slice45.js` (14 checks, 375 and 1440): 5 chips, no ○ / ✔ left, one 14 px aria-hidden SVG per chip, the `.sr` state text, and the chips stay inside the dialog.
- Noticed while testing: at 375 the profile stat grid below the chips makes `#mbox` wider than its box (`scrollWidth` 470 vs 347), the same on `331c8a3`, so it is not from this change. Not fixed here.

### 8.3 Lighter preload experiment: reverted
Lighthouse mobile, 6 interleaved runs per variant and page (data in `after/lh-experiments.txt`):

| Variant | Landing median (range) | App median (range) |
|---|---|---|
| Day 2 rerun `90463f2` | 2632.5 (2572–2721) | 2705.5 (2696–2726) |
| Day 3 `331c8a3` | 2859 (2811–3025) | 2878 (2854–2934) |
| Fix-ups, both preloads | 2854.5 (2825–2921) | 2896 (2875–3001) |
| E: Plex Sans preload only | 2898.5 (2853–2913) | 2959.5 (2888–2965) |

Removing the Bricolage preload made LCP worse (+44 ms landing, +63.5 ms app against the fix-ups), so it was not kept. It was tried only in a temporary copy and never committed. CLS was 0 in all 48 runs.
The fix-ups are +222 ms landing / +190.5 ms app against the Day 2 rerun. Against the recorded Day 2 box figures (2638 / 2831) the limits are 2838 / 3031: landing is over by about 17 ms, app is under. So the landing LCP stays outside the budget; it is a known cost of the fonts unless fewer or smaller preloads or other levers are tried.

### Gates after the fix-ups (box)
- run-all 932 PASS / 0 FAIL (918 before the fix-ups; +14 from slice45; slice43 and slice44 unchanged at 51 and 31), unit 16/0 (12 before, +4 font-name tests), selftest 49/0, axe color-contrast 0 on 96 states, no CSP violations, `--grain` outside `#pal`: 0.
- `w2-pixdiff`, 72 screens against `331c8a3`: 64 identical. Only the 4 profile screens differ (the chips, up to 2.3% of pixels) plus a few simulate pixels (≤0.03%, animation noise). No size mismatch, no overflow.
- Before/after compare PNGs: `after/compare/fixup-tier-chips-before-after.png`, `fixup-headings-landing-1440-before-after.png`, `fixup-headings-landing-375-before-after.png`, `fixup-headings-story-reader-375-before-after.png` (headings: pixel-identical).
