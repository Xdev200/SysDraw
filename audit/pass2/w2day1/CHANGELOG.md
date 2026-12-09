# Pass 2 · Week 2 · Day 1 changelog (W2-1: `css/tokens.css`, no visual change)

Branch `audit-pass2/week2` from `3c9931d` (tree = `origin/main` `45c8b60`, `ls-tree` hash `61f2f18c…`). Design sketch: `DESIGN.md`. Proposed Days 2–7: `WEEK2-PLAN.md`.

## Commits (author xdev200 <xdev200200@gmail.com>)
| Commit | What |
|---|---|
| `05bf4af` | Design sketch and Week 2 plan |
| `1a95cd0` | Baseline (before) outputs, `audit/tools/w2-shots.js`, `w2-pixdiff.py`, run-to-run noise floor |
| `84077b9` | `css/tokens.css`, `index.html` link, `app.css` root block removed, `slice42` |
| (last) | After outputs, comparison images, this changelog |

## What changed
- **`css/tokens.css`** (5.1 KB, loaded first): (1) raw palette `--c-*` with `audit/09` names and today's values, (2) semantic layer (`--surface`, `--text`, `--accent`, `--header-bg`, `--ok`, shape, space, type, motion), (3) aliases for every old name (`--cream --paper --wood --wood2 --salmon --salmon-t --terra --terra-d --cobalt --cobalt-t --mint --mint-t --ink --brown --txt --mut --bg --panel --card --acc --gold --hint --sh`; `--rule --line --ok --bad --bw --grain --waves --grid` keep their names). W2-2 changes values in block 1 and re-points `--accent*`; no component rule needs to change.
- **`index.html`**: `<link rel="stylesheet" href="css/tokens.css">` before `app.css` and `landing.css`.
- **`css/app.css`**: the old colour `:root{…}` block (and the three textures) moved to `tokens.css`; `:root{--side-w;--pal-w}` stays. No other rule touched. No JS changed.
- Deviations from the `09` text, all to keep today's pixels (details in `DESIGN.md`): `--mint` maps to a new `--ok-fill` (not `--ok`, which is a different green today); `--surface-sunk-2` keeps the second tan; `--sh-1` is 3 px; `--font-*` hold today's stack.

## Acceptance: pixel diff of the 72 `audit/screens` (18 screens × 375/768/1024/1440)
`audit/tools/w2-shots.js` re-captures the Pass 1 set into a folder that is not `audit/screens` (untouched). Full PNG sets are outside git in `/workspace/sysdraw-w2day1-shots/` (`before/…`, `after/…`, red-pixel diff images in `after/diff-*`). Reports: `after/pixdiff-stable.json`, `after/pixdiff-default.json`, noise floors in `before/`.

| Capture | Max difference, after vs before | Screens ≥ 1 % | Noise floor (before vs before, same tool) |
|---|---|---|---|
| **Stable** (`STABLE=1`: reduced-motion emulation, so no confetti or animation; the gate) | **0.0155 %** of pixels differ by more than 8/255 (0.0201 % differ at all), on **`07-simulate-768`** | **0 of 72**; 67 screens are pixel-identical | 0.0155 % (0.0225 % any), same screen |
| Default (as Pass 1: motion on) | 5.2 % on `06-check-pass-375`, 89.7 % "any" on `03-empty-canvas-768` | 5 screens (`06-check-pass` ×4, `03-empty-canvas-768`) | **the same 5 screens, same size** (5.1 % and 2.8 %): `06` is random confetti, `03-768` is a timing difference between runs. Against the second before-run, `03-empty-canvas-768` is 0.0 %. |

So every screen is under 1 % when the capture is deterministic, and the default capture's over-1 % screens are run-to-run noise (the before set differs from itself by the same amount). Largest stable difference: `07-simulate-768`, 0.0155 %, about 120 of 786,432 pixels, in the simulation screen (also the largest in the before-vs-before pair, so it is run-to-run jitter).

Representative comparison (before | after | diff, diff panel is clean): `after/compare-06-check-pass-1440.png`. Others: `compare-03-empty-canvas-768`, `-10-campaign-1440`, `-01-first-load-landing-375`, `-17-file-menu-375`, `-13-profile-1024`.

## Acceptance: tokens load and aliases resolve (`tests/e2e/slice42.js`, 16 checks)
`tokens.css` is served 200 text/css with the `/css` cache rule and no `@import`; it is the first stylesheet; no CSP violation (real headers); 26 legacy colour names resolve to their exact Pass 1 values; `--bw`, `--sh` unchanged; the three textures are byte-identical (sha1); all 57 semantic and 12 raw tokens exist; `app.css` and `landing.css` declare none of the legacy names; header, page and Check button computed colours are today's; overriding `--c-chai` recolours the header and `--accent-fill` recolours `button.pri` (the chain is live); the landing page resolves the same tokens.

## Before / after (same machine, same tools, files in `before/` and `after/`)
| Check | Before (`3c9931d`) | After |
|---|---|---|
| `run-all.js` | 820 PASS / 0 FAIL, 41 slices | **836 PASS / 0 FAIL, 42 slices** (+16 = slice42) |
| `#selftest` | 49 / 0 | 49 / 0 |
| `node --test tests/*.test.js` | 11 / 11 | 11 / 11 |
| axe serious nodes (9 screens) | landing 5, campaign 13, profile 36, others 0 (all `color-contrast`) | identical (W2-2 target is 0) |
| Lighthouse mobile, compressed | landing perf 97, LCP 2.6 s; app perf 96, LCP 2.7 s; a11y 96/100, SEO 100 | landing perf 96, LCP 2.7 s, TBT 80 ms; app perf 96, LCP 2.7 s; a11y 96/100, SEO 100 |
| Lighthouse desktop | 99 / 99 | 99 / 99 |
| Requests / bytes (compressed, landing) | 23 / 145.6 KB | 24 / 147.0 KB (+1 request, +1.4 KB) |

The landing mobile LCP moving 2.6 → 2.7 s and TBT 10 → 80 ms is within Lighthouse run-to-run variation (the app screen is unchanged at 2.7 s) and the budget for W2-2 is +200 ms; the extra stylesheet adds one small cached request. W2-2 can inline-preload or merge it if it ever matters.

## Not met / caveats
- Nothing failed acceptance. The over-1 % screens in the default capture are noise (shown above), so the gate is evaluated on the deterministic capture; say so if you prefer a different gate.
- Untouched: `onboarding.png` (backed up before each run), the untracked Pass 1 audit files, `audit/screens`. No push, deploy or merge.
