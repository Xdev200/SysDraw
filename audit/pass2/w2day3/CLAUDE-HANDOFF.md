# Handoff brief: Week 2 Day 3 (W2-2b self-hosted fonts + W2-3 texture removal)

For: Claude Desktop, working in the local checkout `/Volumes/KIOXIA/AI_APPS/SysDraw` on the local branch `audit-pass2/week2`.
Base: the Day 2 tip (box `90463f2`). On this Mac the same tree is the tip of `audit-pass2/week2`; commit ids differ from the box because the history was replayed, the tree is byte-identical.
Reference excerpts (the Pass 1 audit files are untracked and may be missing here): `audit/pass2/w2day3/ref/EXCERPTS.md`.
Day 3 has NOT been started. Day 4 (W2-4, hex cleanup) is a different day and is not part of this brief.

---

## 1. Goal and acceptance

Week 2 Day 3 = two roadmap items (see `ref/EXCERPTS.md`):

| Item | What | Acceptance |
|---|---|---|
| **W2-2b** | Self-host **Bricolage Grotesque** (display), **IBM Plex Sans** (body) and **IBM Plex Mono** (mono) as woff2 in `/fonts/`. Use 2 preloaded subsets (Bricolage 700, Plex Sans 400), `font-display:swap`, the other weights and Plex Mono loaded lazily (not preloaded). | No CSP violation. Mobile LCP within **+200 ms** of the Day 2 numbers (landing 2638 ms, app 2831 ms). |
| **W2-3** | Remove texture from text surfaces and make the scenario brief upright (`01 §1`). | **`--grain` is used only by `#pal`** (the palette background). |

Standing gates for every day: the e2e suite (`tests/e2e/run-all.js`) passes, `#selftest` passes, unit tests pass, axe `color-contrast` stays 0 (slice43), no CSP violation, saved designs stay compatible, no third-party or real-person names in content.
The pixel diff is a **review aid, not a gate** today: a font change is expected to change how text looks. Review the before/after comparisons by eye.

Risks that apply: **R8** (self-hosted fonts hurt mobile LCP, mitigation: 2 preloaded woff2 subsets, `font-display:swap`), **R9** (CSP blocks fonts; keep everything same-origin, `font-src 'self'`, `connect-src 'self'`), **R7** (contrast; text uses the ink variants).

---

## 2. Current state you build on (Day 2 = W2-2a, done)

- `css/tokens.css` is loaded first, then `css/app.css`, then `css/landing.css`. It holds the Blueprint palette (paper #F4ECD8, ink #1F1A17, chai #6B4226, terra #C4562F, terra-ink #A8431F, turmeric #E9A820, pass #2F7D4F, pass-ink #24613D, pass-fill #94CDA5, fail #B3261E, mut #5A5146, rule #D9CDB0) and the textures `--grain`, `--waves`, `--grid`.
- Day 2 results (box, `audit/pass2/w2day2/CHANGELOG.md`): run-all 887 PASS, selftest 49/0, unit 11/11, axe color-contrast 0 on 96 screen/width states.
- Day 2 Lighthouse (mobile, compressed server), one run each:

| Page | Day 1 mobile LCP | Day 2 mobile LCP | Change |
|---|---|---|---|
| landing | 2630 ms | **2638 ms** | +8 ms |
| app | 2690 ms | **2831 ms** | **+141 ms** |

  The app is already +141 ms above Day 1, so the +200 ms budget for Day 3 is tight: only about 60 ms of room if you measure against Day 1. Measure against the Day 2 numbers above, use **3 runs and the median**, and keep the same machine, same server flags and same tool versions for before and after.

### Font stacks and where they are declared (today)
| Where | Declaration |
|---|---|
| `css/tokens.css:53-56` | `--font-display`, `--font-body` = `Inter,"Segoe UI",system-ui,sans-serif`; `--font-mono` = `ui-monospace,SFMono-Regular,Menlo,Consolas,monospace` (additive: nothing reads these yet) |
| `css/app.css:3` | `body{...font-family:Inter,"Segoe UI",system-ui,sans-serif;...}` (the real one) |
| `css/landing.css:43,47` | `.ln-label`, `.lbadge` repeat `Inter,"Segoe UI",system-ui,sans-serif` |
| `css/app.css:74` | `.lic input{font-family:monospace}` |
| `css/app.css:7,262,265,268` | `font:inherit` / `font-family:inherit` |
| `js/landing.js:151-176` | SVG `<text font-family="Inter,sans-serif">` (7 places) |
| `js/story-diagram.js:28,35` | SVG `<text font-family="Source Sans Pro, sans-serif">` |
| `js/app.js:332` | PNG export style: `.node text{...font:700 13px system-ui,sans-serif}` (an SVG exported as an image cannot load page fonts reliably; leave as is unless trivial) |
| `index.html` | no font `<link>`, no `<link rel=preload>`; no `@font-face` anywhere |

Fact from `01 §3`: **Inter is never loaded**; users see their system-ui font. Weights in use: 600 (13 uses), 700 (25), 800 (42), 900 (14), 500 (1). So the body font needs at least 400, 600, 700, 800; display headings are 800-900.
There is no `/fonts` folder today.

### Texture (`--grain`) usage inventory, current line numbers
`--grain` is defined in `css/tokens.css:64` (a data-URI SVG of wood-grain lines, stroke #D9CDB0). Uses of `var(--grain)`:
| File:line | Selector |
|---|---|
| `css/app.css:21` | **`#pal`** (the palette; this is the one allowed to keep it) |
| `css/app.css:44` | `.brief` (the scenario brief; also `font-style:italic` on the same line) |
| `css/app.css:60` | `.mn` (campaign tiles) |
| `css/app.css:63` | `.mn.pro` |
| `css/app.css:69` | `.plan.feat` |
| `css/app.css:76` | `.pstat` (profile stats) |
| `css/app.css:85` | `.toast.ach` |
| `css/app.css:95` | `details.learn` (Learn first) |
| `css/app.css:137` | `.gtile` (study guide tiles) |
| `css/app.css:140` | `.m5 .gtart,.gtart.m5` |
| `css/app.css:146` | `.gmodh` |
| `css/app.css:162` | `#sideBody.paper>div:first-child svg` |
| `css/app.css:165` | `.paper .chead` |
| `css/app.css:195` | `.rdcol .chead` |
| `css/app.css:206` | `.rdhook` |
| `css/landing.css:31` | `.ldemo-top` |
| `css/landing.css:112` | `.lguide-art` |

That is 17 uses, 16 of them to remove. `--waves` and `--grid` (guide tile art, `app.css:140`) are decorative motifs, not wood grain: leave them.
Check with: `rg -n -o "var\(--grain\)" css js index.html` and confirm only `css/app.css:21` (`#pal`) remains.
For surfaces that lose the grain, keep the flat colour that was under it (`var(--wood)`, `var(--salmon-t)`, `var(--wood2)`), so nothing turns white or transparent. The brief: drop `font-style:italic` on `.brief` (`app.css:44`). `01` also suggests a 3 px left rule in `--accent` for the brief; that is optional and a taste call, mention it in the changelog.

---

## 3. Fonts: sources, licence, subsetting

- All three families are **SIL Open Font License 1.1**. Ship each licence file next to the fonts, e.g. `fonts/OFL-BricolageGrotesque.txt`, `fonts/OFL-IBMPlexSans.txt`, `fonts/OFL-IBMPlexMono.txt`. Do not rename the fonts (OFL reserved-name rule) and do not modify them beyond subsetting.
- Official sources (google/fonts on GitHub; verified reachable, HTTP 200):
  - `https://raw.githubusercontent.com/google/fonts/main/ofl/bricolagegrotesque/BricolageGrotesque%5Bopsz%2Cwdth%2Cwght%5D.ttf` (variable: opsz, wdth, wght)
  - `https://raw.githubusercontent.com/google/fonts/main/ofl/ibmplexsans/IBMPlexSans%5Bwdth%2Cwght%5D.ttf` (variable: wdth, wght)
  - `https://raw.githubusercontent.com/google/fonts/main/ofl/ibmplexmono/IBMPlexMono-Regular.ttf` (static; Bold etc. are separate files)
  - licence: `https://raw.githubusercontent.com/google/fonts/main/ofl/<family>/OFL.txt`
- Subsetting tool: `pyftsubset` (fontTools). On this Mac it is at `/Users/madhusudandas/Library/Python/3.9/bin/pyftsubset` (Python 3.9 user install). If missing: `python3 -m pip install --user fonttools brotli` (brotli is needed for woff2 output).
- Suggested subset (Latin plus the punctuation the app uses; check the Hinglish story text, which is romanised, so Latin is enough):
  ```
  pyftsubset FONT.ttf --flavor=woff2 --layout-features='kern,liga' \
    --unicodes='U+0000-00FF,U+0131,U+0152-0153,U+2000-206F,U+2074,U+20AC,U+2122,U+2190-2193,U+2212,U+2215' \
    --output-file=fonts/NAME.woff2
  ```
  Keep variable axes only if you use them; `--no-hinting` and dropping unused axes (`--drop-tables` is not for that; use fontTools `varLib.instancer` to pin an axis) shrink files a lot. Target: the two preloaded files together well under ~60 KB. Report the bytes of every font file added.
- `@font-face`: `font-display:swap`; one `@font-face` per file with a `font-weight` range for variable fonts (`font-weight:400 800`). Use `unicode-range` so unused glyphs are not fetched.
- Preload only the two files: `<link rel="preload" href="fonts/…woff2" as="font" type="font/woff2" crossorigin>` in `<head>` of `index.html`, before the stylesheets. `crossorigin` is required for font preloads even same-origin.
- Fallbacks to limit layout shift: add a metric-adjusted fallback face, e.g.
  ```css
  @font-face{font-family:"Plex Sans Fallback";src:local("Arial");size-adjust:…;ascent-override:…;descent-override:…;line-gap-override:…}
  ```
  and put it in the stack: `--font-body:"IBM Plex Sans","Plex Sans Fallback",system-ui,sans-serif`. Compute `size-adjust` from the ratio of average character widths (fontTools can read the metrics), or measure CLS in Lighthouse (Day 2 CLS was 0; it must stay 0 or near it).
- Wire the stacks through the tokens: set `--font-display`, `--font-body`, `--font-mono` in `css/tokens.css`, and make `body` (and the two `landing.css` rules) use `var(--font-body)`. Headings/logo/buttons that should be display type use `var(--font-display)`; decide in DESIGN.md which elements are display (probably `.logo`, `h1`, big numbers) and keep it small.
- Do not change the PNG export font (`js/app.js:332`) or the icon-internal text; mention them as out of scope.

## 4. Serving, CSP and ignore rules (check all of these)
- CSP in `vercel.json` (applied by `tests/e2e/serve.js` too): `default-src 'self'; … connect-src 'self'; font-src 'self'; …`. Same-origin `/fonts/*.woff2` is allowed. No external font host, no `data:` fonts.
- `tests/e2e/serve.js` has a MIME table `TYPES` that lists html, js, css, json, png, svg, txt, xml. **It has no `.woff2` entry**, so the local server would send the wrong type. Add `'.woff2':'font/woff2'` (and `'.woff':'font/woff'`) in the same commit as the fonts. Vercel itself serves `.woff2` correctly.
- `vercel.json` cache headers exist for `/js/(.*)`, `/css/(.*)`, `/data/(.*)`. Add a `/fonts/(.*)` rule with a long cache (`public, max-age=31536000, immutable`) only if the file names carry a version/hash; otherwise use the same 1-hour rule as css.
- `.vercelignore` excludes `*.png` (with `!og.png`), `tests/`, `scripts/`, `audit/`, `ebook/` and others. It does **not** exclude `fonts/` or `*.woff2`; confirm with `git check-ignore` is not the right test, read `.vercelignore` and run `node -e` against `serve.js`'s `ignored()` (it is exported) or simply `curl -I` the font from the local server.
- Verify with the real headers:
  ```
  curl -sI http://localhost:8797/fonts/<file>.woff2 | grep -i -E "HTTP/|content-type|cache-control|content-security"
  ```

---

## 5. Hard constraints
1. Write `audit/pass2/w2day3/DESIGN.md` **before any code**: which files and weights, preload choice, fallback metrics, which elements use display vs body, the list of grain uses to remove, and the checks.
2. Visual change is expected (fonts). Pixel diff is a review aid: capture before/after with `w2-shots.js` in stable mode, build side-by-side comparisons, look at them, and describe what changed. Watch for: text overflow or wrapping changes, buttons or chips growing, header crowding at 375, the canvas node labels, landing hero, story reader.
3. axe `color-contrast` stays **0** (slice43 and `audit/tools/w2-axe.js`).
4. No CSP violation.
5. Saved-design compatibility: do not change storage keys or formats (`profile.v1`, `design.<id>`).
6. No third-party or real-person names in user-facing content. (Font family names in CSS and licence files are fine.)
7. Small commits, authored `xdev200 <xdev200200@gmail.com>` (already configured in this checkout). Stage with explicit paths.
8. Write `audit/pass2/w2day3/CHANGELOG.md`, save before/after outputs in `audit/pass2/w2day3/before/` and `after/`.
9. **Never push, merge or deploy.** Local branch `audit-pass2/week2` only.
10. Don't touch `onboarding.png` (the e2e run rewrites it, risk R15: check `git status` after runs and restore it with `git checkout -- onboarding.png` only if it was clean before) or the `ebook-preview-*.png` files. Don't touch the untracked Pass 1 audit files.
11. Do not change `package.json`. Install tooling outside the repo (see section 6).

---

## 6. Tooling on this Mac (checked 10 Dec 2026) and setup
| Tool | Status |
|---|---|
| node v24.10.0, npm, git, python3 3.14 | installed |
| Google Chrome | `/Applications/Google Chrome.app/Contents/MacOS/Google Chrome` |
| puppeteer-core 26.1.0, playwright-core 1.65.2, axe-core 4.14.1, lighthouse 13.8.0 | installed **outside the repo** in `/tmp/w2d3-tools/node_modules` (a temp folder: it disappears on reboot) |
| `tests/e2e/node_modules` (puppeteer-core for the e2e slices) | **missing**. Install it (below). |
| numpy 1.26.4, Pillow 10.0.1 (for `w2-pixdiff.py`) | installed for `python3` |
| `pyftsubset` | `/Users/madhusudandas/Library/Python/3.9/bin/pyftsubset` |

Setup if `/tmp/w2d3-tools` is gone, or for the e2e dependency. Note: the default npm cache on this Mac failed with an `EACCES … _cacache` rename error, so use a separate cache directory:
```
mkdir -p /tmp/w2d3-tools && cd /tmp/w2d3-tools && npm init -y
npm i --cache /tmp/w2d3-npmcache --no-audit --no-fund puppeteer-core playwright-core axe-core lighthouse
cd /Volumes/KIOXIA/AI_APPS/SysDraw/tests/e2e && npm i --cache /tmp/w2d3-npmcache --no-audit --no-fund     # installs puppeteer-core from tests/e2e/package.json; node_modules there is gitignored
```
Environment used by all browser tools (Chrome path; axe for slice43):
```
export CHROME="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
export TOOLS=/tmp/w2d3-tools/node_modules
export AXE_CORE=$TOOLS/axe-core/axe.min.js
cd /Volumes/KIOXIA/AI_APPS/SysDraw
```
Local server (imitates the Vercel headers and CSP):
```
node tests/e2e/serve.js 8797 &                 # plain
node tests/e2e/serve.js 8796 --compress &      # compressed, for Lighthouse
# stop only the servers you started:  kill %1 %2
```
Check a port first with `lsof -nP -iTCP:8797 -sTCP:LISTEN`; don't kill processes you didn't start.

## 7. How to run every check (exact commands)
Run each one **before** any change (save to `audit/pass2/w2day3/before/`) and **after** (save to `after/`).
```
O=audit/pass2/w2day3; mkdir -p $O/before $O/after

# unit tests
node --test tests/*.test.js > $O/before/unit-full.txt 2>&1; grep -E "^ℹ (tests|pass|fail)" $O/before/unit-full.txt

# e2e (all slices, includes slice42 tokens and slice43 contrast gate; ~10 min)
(cd tests/e2e && AXE_CORE=$AXE_CORE node run-all.js > ../../$O/before/run-all.txt 2>&1); tail -1 $O/before/run-all.txt; grep -c "^PASS" $O/before/run-all.txt; grep -E "^FAIL|SKIP" $O/before/run-all.txt

# slice43 alone (contrast gate; prints SKIP loudly if axe-core is not found)
(cd tests/e2e && AXE_CORE=$AXE_CORE node slice43.js | grep -vE "^PASS")

# selftest + axe on 9 screens (day7 tool, playwright)
NODE_PATH=$TOOLS node audit/tools/day7.js $O/before/axe before 8796 8797 > $O/before/axe/tool.txt 2>&1

# axe color-contrast on 96 screen/width states (exit code 1 on any violation)
NODE_PATH=$TOOLS node audit/tools/w2-axe.js $O/before/axe-all 8797 > $O/before/axe-all.txt 2>&1; tail -1 $O/before/axe-all.txt

# Lighthouse, 3 runs per page/form factor, mobile + desktop (compressed server on 8796)
for i in 1 2 3; do
 for u in "landing|http://localhost:8796/" "app|http://localhost:8796/?app=1"; do n=${u%%|*}; url=${u#*|}
  for f in mobile desktop; do P=""; [ $f = desktop ] && P="--preset=desktop"
   CHROME_PATH="$CHROME" $TOOLS/.bin/lighthouse "$url" $P --chrome-flags="--headless=new" --output=json --output-path=$O/before/lh-$n-$f-$i.json --quiet
  done; done; done
# then read audits["largest-contentful-paint"].numericValue from each json and take the median of the 3 runs

# screenshots: 18 screens x 4 widths, stable (reduced motion) for deterministic output
mkdir -p /tmp/w2d3-shots
STABLE=1 NODE_PATH=$TOOLS node audit/tools/w2-shots.js /tmp/w2d3-shots/before 8797
STABLE=1 NODE_PATH=$TOOLS node audit/tools/w2-shots.js /tmp/w2d3-shots/after  8797

# pixel diff (before vs after) and side-by-side comparisons
python3 audit/tools/w2-pixdiff.py /tmp/w2d3-shots/before /tmp/w2d3-shots/after --out $O/after/pixdiff-72.json
```
Side-by-side comparison images (before | after) can be made with Pillow:
```
python3 - <<'PY'
from PIL import Image, ImageDraw
import os
A,B,C='/tmp/w2d3-shots/before','/tmp/w2d3-shots/after','/tmp/w2d3-shots/compare'
os.makedirs(C,exist_ok=True)
for f in sorted(x for x in os.listdir(B) if x.endswith('.png')):
    a=Image.open(f'{A}/{f}').convert('RGB'); b=Image.open(f'{B}/{f}').convert('RGB')
    im=Image.new('RGB',(a.width+b.width+30,max(a.height,b.height)+34),(40,40,40)); d=ImageDraw.Draw(im)
    d.text((8,10),'BEFORE',fill='white'); d.text((a.width+38,10),'AFTER',fill='white')
    im.paste(a,(0,34)); im.paste(b,(a.width+30,34)); im.save(f'{C}/{f}')
PY
```
Keep the big PNG sets out of git (put a few representative comparisons in `audit/pass2/w2day3/after/compare/`).

Font and texture checks:
```
ls -l fonts/                                  # bytes per file
rg -n -o "var\(--grain\)" css js index.html    # must show only css/app.css  #pal
rg -n "@font-face|preload" index.html css
curl -sI http://localhost:8797/fonts/<file>.woff2
```

## 8. Suggested order (small commits)
1. `DESIGN.md` (before code).
2. Before-outputs (unit, e2e, selftest, axe, Lighthouse x3, shots).
3. Fonts: add `/fonts/*.woff2` + OFL files, `@font-face`, preload, fallback faces, tokens `--font-*`, `body` uses `var(--font-body)`, `serve.js` MIME for woff2, cache header.
4. Texture: remove `var(--grain)` from all uses except `#pal`; brief upright.
5. New e2e slice (next free number, e.g. `slice44.js`): fonts are served 200 with `font/woff2` and the CSP allows them (no `securitypolicyviolation`), exactly 2 preloads, `--grain` used only by `#pal`, and the OFL files exist. Follow the style of `slice42.js`/`slice43.js`.
6. After-outputs, comparisons, `CHANGELOG.md`.

## 9. Final report format (give this back)
```
Commits: <hash> <subject>   (author xdev200; local branch audit-pass2/week2; nothing pushed/merged/deployed)

Before / after
  run-all:        <PASS>/<FAIL>  ->  <PASS>/<FAIL>
  selftest:       <p>/<f>        ->  <p>/<f>
  unit:           <p>/<f>        ->  <p>/<f>
  axe color-contrast (96 states): <n> -> <n>
  CSP violations: <n> -> <n>
  Lighthouse mobile LCP, median of 3 runs:
     landing  <ms> -> <ms>   (budget: Day 2 2638 ms + 200 ms)
     app      <ms> -> <ms>   (budget: Day 2 2831 ms + 200 ms)
  CLS: <x> -> <x>

Fonts added: <file> <KB>, ... ; total <KB>; preloaded: <2 files, KB>; licence files: <list>
--grain uses: before <17> -> after <1> (only #pal); brief italic removed: yes/no

Visual review: <what changed, anything broken and fixed>
Taste calls for the user: <...>
Comparison images: <paths: landing, app canvas 1440, phone 375>
Not done / open questions: <...>
```
