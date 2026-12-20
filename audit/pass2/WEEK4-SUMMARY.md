# Pass 2 · Week 4 summary (Days 1–7): retention and growth (share card, trust block, streak activity)

Branch `audit-pass2/week4`, base `640dd0b` (Week 3 tip, `audit-pass2/week3`). Every number below comes from each day's CHANGELOG (`audit/pass2/w4dayN/CHANGELOG.md`) and the gate outputs in `audit/pass2/w4dayN/after/`, with the Week 4 start taken from the Day 1 `before/` run on `640dd0b`. Local commits only: nothing pushed, merged, or deployed.

## Executive summary
Week 4 opened with an overlap check. Two roadmap items (W4-1 local dates, W4-2 funnel analytics) and the meta half of W4-3 had already shipped in Week 1, and W4-6 (Pro off) was already satisfied, so Day 1 added regression guards instead of rebuilding them. The week then built the three open items:
- **W4-3 share card** (Days 2–3, polished Day 6): `js/share.js` draws a 1200×630 PNG with the scenario title, the last Check's stars, SysDraw branding, the URL and the current diagram. It is reachable from the File menu and from a "Share card" button in the result panel after a Check. Day 3 added title fitting for long and custom titles, free build / custom / not checked / empty states, a wide layout for wide diagrams, and native file share with a download fallback. Day 6 made truncated titles end on a whole word.
- **W4-4 trust block** (Day 4): the landing footer now shows "Built by xdev200", a "Send feedback" `mailto:xdev200200@gmail.com` link, a "Changelog" button that opens a "What's new" dialog (4 dated entries), and a local-first privacy note. No ebook link, per the user's decision. The landing is made inert while a modal is open.
- **W4-5 streak activity** (Day 5, stale display fixed Day 6): solves, Check runs (including free build and 0-star Checks) and story reads all count toward the daily streak through `touchStreak(src)`. A day counts once, and the existing `profile.v1` fields are reused, so there is no storage schema change. Day 6 made a missed day display 0 while keeping the best streak, and fixed the profile stats grid clipping at 375 px.

## Requirement dispositions (W4-1 to W4-7)

| ID | Roadmap item | Disposition | Evidence |
|---|---|---|---|
| W4-1 | Local date for daily and streak; daily pool = unlocked, unsolved, ≠ current | **Already shipped** in Week 1 Day 6 (`203668a`); **regression-guarded** in Week 4 Day 1 | `tests/w4-overlap.test.js`, e2e `slice59` (30/30 on Day 7), `slice35` (23/23) |
| W4-2 | Funnel analytics, 6 events, same-origin handler, CSP unchanged | **Already shipped** in Week 1 Day 6 (`a4838b2`); **regression-guarded** in Week 4 Day 1 | `tests/w4-overlap.test.js`, `slice59`, `slice36` (29/29) |
| W4-3 | Share card PNG (title, stars, URL) + OG/Twitter meta + static `og.png` | Meta, `og.png`, `robots.txt`, `sitemap.xml` **already shipped** in Week 1 Day 6 (`33a516b`), guarded in Day 1. **Card built and tested** in Week 4 Days 2–3, polished Day 6 | `js/share.js`; unit `w4-3-share-card`, `w4-3-share-polish`, `w4-day6-polish`; e2e `slice60` (48/48), `slice61` (46/46), `slice64` |
| W4-4 | Trust block on the landing: attribution (xdev200), feedback link, changelog, ebook CTA | **Built and tested** in Week 4 Day 4. User decisions: feedback goes to `mailto:xdev200200@gmail.com?subject=SysDraw%20feedback`; **ebook link skipped** (the PDF is excluded from the deploy by `.vercelignore`) | `js/landing.js` `trustHTML()`, `css/landing.css`; unit `w4-4-trust-block`; e2e `slice62` (52/52) |
| W4-5 | Count a story read or Check as streak activity | **Built and tested** in Week 4 Day 5. User decision: streak = **solves + story reads + Check runs**. A story read counts when a topic is opened in the reader, in Hinglish Story or Standard mode. Stale display after a missed day fixed Day 6 | `js/game.js` `touchStreak`, `currentStreak`; `js/app.js`, `js/reader.js`; unit `w4-5-streak-activity`, `w4-day6-polish`; e2e `slice63` (36/36), `slice64` (48/48) |
| W4-6 | Keep Pro off; re-enable only with server-side license verification | **Confirmed off**: `CONFIG.PRO_ENABLED:false`, no code change in Week 4 | `js/config.js`; `tests/w4-overlap.test.js`; `slice59` (no Pro UI) |
| W4-7 | Optional account sync | **Out of scope** (later): no backend | `OVERLAP.md` |

## Day by day

| Day | Commit | Item | What shipped | Unit | e2e |
|---|---|---|---|---|---|
| 1 | `8715c60` | Overlap check, design, plan, regression guard | `OVERLAP.md`, `DESIGN.md`, `WEEK4-PLAN.md`; `tests/w4-overlap.test.js` (+8), `slice59` (+30). No product code changed | 316 / 316 | 1,682 PASS, 59 slices |
| 2 | `6ed589f` | W4-3 share card | New `js/share.js` (1200×630 PNG), `index.html` loads it before `app.js`, File menu and result-panel "Share card" buttons; `slice39` File menu count 10 → 11 | 326 / 326 | 1,730 PASS, 60 slices |
| 3 | `d91d538` | W4-3 polish | Long/custom title fitting, free build / custom / not checked / empty states, wide layout for wide diagrams, native file share with download fallback | 339 / 339 | 1,776 PASS, 61 slices |
| 4 | `99091bc` | W4-4 trust block | Landing footer: Built by xdev200, Send feedback mailto, Changelog dialog, privacy note, no ebook link; `#landing` inert while a modal is open | 348 / 348 | 1,828 PASS, 62 slices |
| 5 | `e549938` | W4-5 streak activity | `touchStreak(src)` for solves, Check runs and story reads; profile note and header streak title | 364 / 364 | 1,864 PASS, 63 slices |
| 6 | `f7e0e45` | Follow-ups and polish | Stale streak shows 0 after a missed day (best kept, nothing written on load, header redraws on return to the tab); share card ellipsis on a word boundary; profile stats 2 columns at ≤480 px; changelog streak line | 379 / 379 | 1,912 PASS, 64 slices |
| 7 | this commit | Verification and summary | Branch and hygiene audit, fresh full gate pass in `audit/pass2/w4day7/after/`, this summary and the Day 7 CHANGELOG. No product code changed | 379 / 379 | 1,912 PASS, 64 slices |

Product and test files changed in Week 4 (`git diff --stat 640dd0b..HEAD`): `js/share.js` (new, 156 lines), `js/landing.js`, `js/app.js`, `js/game.js`, `js/reader.js`, `css/app.css`, `css/landing.css`, `index.html`; tests `tests/w4-*.test.js` (6 files), `tests/e2e/slice59.js`–`slice64.js`, and a 2-line count change in `tests/e2e/slice39.js`. The rest is audit docs, gate outputs and screenshots under `audit/pass2/w4dayN/`.

## Commit count
- **7 commits** on `audit-pass2/week4` since `640dd0b` (including this summary commit), one per day. All 7 are authored and committed as `xdev200 <xdev200200@gmail.com>`.

## Metrics, Week 3 tip (`640dd0b`) → Week 4 end (Day 7)

| Metric | Week 3 tip (`640dd0b`, `w4day1/before`) | Day 6 (`f7e0e45`) | Week 4 end (Day 7) |
|---|---|---|---|
| Unit tests (`tests/*.test.js`) | 308 / 308 | 379 / 379 | **379 / 379** (+71 new tests across 6 suites) |
| `snippets` | 15 / 15 | 15 / 15 | **15 / 15** |
| `story-lint` | 22 cases PASS | 22 cases PASS | **22 cases PASS** |
| e2e (`tests/e2e/run-all.js` + `AXE_CORE`) | 1,652 PASS, 58 slices | 1,912 PASS, 64 slices | **1,912 PASS, 64 slices, ALL PASS, 0 FAIL** |
| Selftest | 51 pass, 0 fail | 51 pass, 0 fail | **51 pass, 0 fail** |
| Axe color-contrast (96 states) | 0 violations | 0 violations | **0 violations** (0 estimated below threshold; 290 incomplete, was 378) |
| Day 7 screens axe (9 screens) | 0 serious | 0 serious | **0 serious, 0 errors** |
| Keyboard flow | 6/6, 3★, 0 mouse | 6/6, 3★, 0 mouse | **6/6, 3★, 0 mouse** |
| Layout overflow at 375 / 768 / 1440 | 0 | 0 | **0** (`docScrollW === vw` on all 3) |
| Compressed payload (landing / app) | 27 req / 185.2 KB | 28 req / 192.3 KB | **28 req / 192.3 KB** (+1 req, +7.1 KB; `js/share.js` loads eagerly) |
| Compressed LCP (landing / app, ms) | 784 / 784 | 756 / 752 | **756 / 768** (timing noise; no regression) |
| Saved-design compatibility (`slice19`) | PASS | PASS | **PASS** (22/22; legacy profile and designs unchanged) |
| Controls signatures | 15 button signatures | 16 button signatures | **16 button signatures**, identical to Day 6 (`controls.txt` and `controls.json` byte-identical). The extra signature is the new result-panel "Share card" button (35 px tall at 375) |
| 72 audit screenshots | 72 ok | 72 ok | **72 ok** |

Day 7 re-ran the whole gate suite on the unchanged Day 6 code (`f7e0e45`): `node --test tests/*.test.js`, `node tests/snippets.test.js`, `node tests/story-lint.test.js`, and `audit/tools/w2-gates.sh after audit/pass2/w4day7`. Results match Day 6; the only differences are run timestamps, a random test-server port and LCP timing noise.

## Branch and hygiene audit (`640dd0b..HEAD`)
- **Authors:** all Week 4 commits are `xdev200 <xdev200200@gmail.com>` (author and committer). `audit-pass2/week4` descends from `640dd0b`, which is still the `audit-pass2/week3` tip.
- **Debug leftovers:** none. No added `console.log`, `debugger`, TODO or FIXME in `js/`, `css/` or `index.html`; no stray `.log`, `.tmp`, `.bak` or `.orig` files added. No files deleted.
- **Names:** no third-party or real-person names in the added code or docs; the only names in new UI copy are "SysDraw" and "xdev200". No emoji added.
- **Storage:** no new or renamed `localStorage` keys. The streak still uses `profile.v1` `streak`, `lastDay` and `bestStreak`; `currentStreak()` is display only and writes nothing. Saved designs and legacy profiles load unchanged (`slice19` 22/22).
- **Protected files:** `data/concepts.json`, `onboarding.png`, `vercel.json` and `.vercelignore` are unchanged in Week 4. `index.html` only adds the Share card menu item and the `js/share.js` script tag.
- **Static deploy:** `js/share.js` draws with canvas and tokens, uses no inline remote resources, and the share-card e2e slices report no CSP violations. `.vercelignore` still excludes `audit/`, `tests/` and `ebook/`.
- **Result:** no hygiene bug found, so Day 7 changed no product code.

## Known limits and deferred items
1. **Very tall share cards:** diagrams with 6 or more parts stacked vertically are still small on the card (about 0.57×). The split panel is already close to the full card height, so this needs a layout change.
2. **Native Web Share** was checked with mocked `navigator.share` / `navigator.canShare` in e2e, not on a physical phone or a share-capable desktop browser. Browsers without file sharing fall back to the download.
3. **Share card payload:** `js/share.js` is loaded on every visit (+1 request, about 7 KB compressed across Days 2–6). Lazy-loading it on first use is an option if the budget matters.
4. **Story read scope:** opening a topic in the reader counts in both Hinglish Story and Standard mode. Easy to limit to Story mode if wanted.
5. **W4-4 ebook CTA:** skipped by user decision. `ebook/` stays excluded from the Vercel deploy (`.vercelignore`), and live `/ebook/SysDraw-Learning-Guide.pdf` is 404.
6. **W4-7 account sync:** out of scope this week (no backend).
7. **W4-6 Pro:** stays off. Dead Pro code cleanup is W5-11 (Week 5).
8. **Week 3 open items** carried forward unchanged (Monitoring/State Store component names, story pairings, Hinglish brief tone pass, ebook PDF rebuild). See `WEEK3-SUMMARY.md`.
9. **Untracked files untouched:** `onboarding.png` clean; untracked `audit/0*.md`, `audit/10-roadmap.md`, `audit/11-risk-register.md`, `audit/data/`, `audit/screens/` and `ebook-preview-*.png` are excluded from all commits.

## Mac replay, push and Vercel deploy checklist
Nothing has been pushed, merged or deployed. This waits for the user's go-ahead.
1. **Export patches from the box** (no remote needed): `git -C /workspace/sysdraw format-patch --binary 640dd0b..HEAD -o /workspace/sysdraw-week4/patches`. That is the 7 Week 4 commits. If Weeks 1–3 are not on the Mac yet, export from the earlier base instead, so the series includes them.
2. **Copy the patches** to the Mac checkout `/Volumes/KIOXIA/AI_APPS/SysDraw`.
3. **On the Mac:** `git status` must be clean. Start from the commit whose tree matches the box `640dd0b` (the Week 3 tip after it was replayed). Make a safety branch, then `git switch -c audit-pass2/week4` (or reuse it if it exists) and apply with `git am --keep-cr patches/*.patch`. Commit hashes will differ; trees must match.
4. **Verify:** `git rev-parse HEAD^{tree}` on the Mac must equal the box `audit-pass2/week4` `HEAD^{tree}`. Optionally re-run `node --test tests/*.test.js` (expect 379/379).
5. **Push** only after the user says so: fast-forward push of `audit-pass2/week4` (never force-push). Merging to `main` also waits for the user.
6. **Deploy to Vercel** only if the user explicitly asks. After a deploy, smoke-check the landing footer (Built by xdev200, Send feedback, Changelog), the File menu "Share card" download, and that `/js/share.js` returns 200.
