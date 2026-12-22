# Pass 2 · Week 5 summary (Days 1–7): technical, SEO and accessibility (dead Pro cleanup, strict CSP, static /learn/ pages)

Branch `audit-pass2/week5`, base `6500ff5` (Week 4 tip, `audit-pass2/week4`). Every number below comes from each day's CHANGELOG (`audit/pass2/w5dayN/CHANGELOG.md`) and the gate outputs in `audit/pass2/w5dayN/after/` (Day 6 final: `audit/pass2/w5day6/day6-final/after/`; Day 7: `audit/pass2/w5day7/after/`), with the Week 5 start taken from the Week 4 Day 7 run on `6500ff5`. **Local commits only: nothing pushed, merged or deployed.**

## Executive summary
Week 5 opened with an overlap check. Eight roadmap items (W5-1, W5-2, W5-3, W5-4, W5-5, W5-7, W5-8, W5-9) had already shipped in Week 1, so Day 1 added regression guards instead of rebuilding them. The week then closed the three open items:
- **W5-11 dead Pro cleanup** (Day 2): the pricing modal body, checkout, license code and UI, Pro config blocks, pricing CSS, and the hidden Go Pro button and tag are gone (6,589 raw bytes). `showPricing` and `activateLicense` stay as stubs, `PRO_ENABLED:false` stays, and the `pro/plan/license` profile fields stay, so saved profiles load unchanged. Compressed payload went from 192.3 KB to 190.4 KB.
- **W5-10 delegated listeners and strict CSP** (Day 3): all 49 remaining inline `on*="…"` attributes became `data-act` / `data-input` / `data-keys` / `data-toggle` attributes handled by one delegated listener per event type, and the CSP moved to `script-src 'self'`.
- **W5-6 static /learn/ pages** (Days 4–6): `scripts/build-pages.js` generates `learn/index.html` (all 215 topics), 215 concept pages at `/learn/<id>/`, 200 story pages at `/learn/<id>/story/`, `learn/learn.css` and `sitemap.xml` with 417 URLs. The pages are plain HTML with no JavaScript. Brand names in the read-only JSON are mapped to generic wording at render time. Day 6 fixed the "Open in SysDraw" link so it opens the study guide, kept the index topic counts on one line at 375 px, and set `trailingSlash: true` in `vercel.json` so the slash-terminated `/learn/…/` URLs are not redirected on Vercel.

## Requirement dispositions (W5-1 to W5-11)

| ID | Roadmap item | Disposition | Evidence |
|---|---|---|---|
| W5-1 | Keyboard-operable canvas | **Already shipped** in Week 1 (`3f2feda`); **regression-guarded** in Day 1 | `tests/w5-overlap.test.js`; keyboard flow 6/6, 3★, 0 mouse on Day 7 |
| W5-2 | Dialog semantics, `role=status` | **Already shipped** in Week 1 (`fe28114`); guarded in Day 1 | `tests/w5-overlap.test.js`; Day 7 screens axe 0 serious |
| W5-3 | `prefers-reduced-motion` | **Already shipped** in Week 1 (`92d3c19`); guarded in Day 1 | `tests/w5-overlap.test.js` |
| W5-4 | Target sizes | **Already shipped** in Week 1 (`3edfded`, `d07ab15`); guarded in Day 1 | `tests/w5-overlap.test.js` |
| W5-5 | Lazy-load stories and snippets, `defer` scripts; live mobile LCP < 2.5 s | **Already shipped** in Week 1 (`1085cec`); guarded in Day 1. The **live mobile LCP clause is still unmeasured**: it needs a deploy, and none was approved | `tests/w5-overlap.test.js`; local compressed LCP on Day 7 is 796 / 792 ms (landing / app), which is not the live mobile measurement |
| W5-6 | Pre-render `/learn/<id>/` for 215 concepts and 200 stories, `sitemap.xml`, `robots.txt` | **Built and tested** in Days 4–5, follow-ups fixed in Day 6 | `scripts/build-pages.js`, `learn/`; unit `w5-6-learn-pages` 24/24; e2e `slice66` 125/125, `slice67` 126/126; sitemap 417 URLs |
| W5-7 | Cache headers | **Already shipped** in Week 1 (`80e73b1`); guarded in Day 1 | `tests/w5-overlap.test.js` |
| W5-8 | Safe storage, migration hook | **Already shipped** in Week 1 (`7f13e61`); guarded in Day 1 | `tests/w5-overlap.test.js`; `slice19` 22/22 |
| W5-9 | `slice6` must not write `onboarding.png` | **Already shipped** in Week 1 (`a93c5db`); guarded in Day 1 | `git status` clean for `onboarding.png` after Day 7 e2e |
| W5-10 | Inline handlers → delegated listeners, drop `'unsafe-inline'` from `script-src` | **Built and tested** in Day 3 | `vercel.json` CSP `script-src 'self'`; 0 inline `on*` attributes; unit `w5-10-csp-delegation` 6/6; e2e `slice65` 202/202 |
| W5-11 | Remove or isolate dead Pro code | **Built and tested** in Day 2 | unit `w5-11-pro-cleanup` 8/8; selftest 51/0; payload −1.9 KB compressed |

## Day by day

| Day | Commit | Item | What shipped | Unit | e2e |
|---|---|---|---|---|---|
| 1 | `1f72701` | Overlap check, design, plan, regression guard | `OVERLAP.md`, `DESIGN.md`, `WEEK5-PLAN.md`; `tests/w5-overlap.test.js` (+13). No product code changed | 392 / 392 | 1,912 PASS, 64 slices |
| 2 | `fd56267` | W5-11 dead Pro cleanup | Pricing modal, checkout, license code/UI, Pro config, pricing CSS, hidden Go Pro button/tag removed; stubs and profile fields kept; `tests/w5-11-pro-cleanup.test.js` | 400 / 400 | 1,912 PASS, 64 slices |
| 3 | `d3c875a` | W5-10 delegated listeners, CSP | 49 inline handlers → `data-*` delegated listeners; `script-src 'self'`; `slice65` (+202) | 406 / 406 | 2,114 PASS, 65 slices |
| 4 | `dbc618a` | W5-6 part 1 | `/learn/` index and 215 concept pages, brand-name mapping, `slice67` (+107); axe audit tools load axe via `page.evaluate` under the strict CSP | 424 / 424 | 2,221 PASS, 66 slices |
| 5 | `6ec52d1` | W5-6 part 2 | 200 story pages `/learn/<id>/story/`, `sitemap.xml` with 417 URLs, concept ↔ story links, story brand mappings, `slice66` (+125) | 428 / 428 | 2,346 PASS, 67 slices |
| 6 | `92373e5` | Day 4/5 follow-ups | "Open in SysDraw" → `/#learn=<track>` (opens the right study guide, also for returning users); index track counts `nowrap` at 375; `slice67` 107 → 126 | 430 / 430 | 2,365 PASS, 67 slices |
| 6 | `bb55552` | Day 6 polish | `vercel.json` `trailingSlash` false → true; `vercel-config` test; `DAY6-POLISH.md` (links 424/424 return 200, duplicates 15/15 ok, learn contrast 0, no overflow) | 431 / 431 | 2,365 PASS, 67 slices |
| 7 | this commit | Verification and summary | Fresh full gate pass in `audit/pass2/w5day7/after/`, generated-output check, brand scan, this summary and the Day 7 CHANGELOG. No product code changed | 431 / 431 | 2,365 PASS, 67 slices |

Product and build files changed in Week 5 (`git diff --stat 6500ff5..HEAD`): `js/app.js`, `js/game.js`, `js/config.js`, `js/guide.js`, `js/reader.js`, `js/onboarding.js`, `css/app.css`, `index.html`, `vercel.json` (CSP, trailing slash), `scripts/build-pages.js` (new, 434 lines), `sitemap.xml`, and `learn/` (417 generated files). Tests: `tests/w5-*.test.js` (4 files), `tests/e2e/slice65.js`–`slice67.js`, and selector/expectation updates in `slice2`, `slice9`, `slice32`, `slice41`, `slice44`, `seo`, `vercel-config` and `w4-3-share-card`. Audit tools `day7.js`, `w2-axe.js`, `day7-smoke.js`. The rest is audit docs, gate outputs and screenshots under `audit/pass2/w5dayN/`. `data/*.json` is unchanged.

## Commit count
- **8 commits** on `audit-pass2/week5` since `6500ff5` (including this summary commit): one each for Days 1–5, two for Day 6, one for Day 7. All 8 are authored and committed as `xdev200 <xdev200200@gmail.com>`.

## Metrics, Week 4 tip (`6500ff5`) → Week 5 end (Day 7)

| Metric | Week 4 tip (`6500ff5`, `w4day7/after`) | Day 1 (`1f72701`) | Day 6 final (`bb55552`) | Week 5 end (Day 7) |
|---|---|---|---|---|
| Unit tests (`tests/*.test.js`) | 379 / 379 | 392 / 392 | 431 / 431 | **431 / 431** (+52 since Week 4) |
| `snippets` | 15 / 15 | 15 / 15 | 15 / 15 | **15 / 15** |
| `story-lint` | 22 cases PASS | 22 cases PASS | 22 cases PASS | **22 cases PASS** |
| e2e (`run-all.js` with `AXE_CORE`) | 1,912 PASS, 64 slices | 1,912 PASS, 64 slices | 2,365 PASS, 67 slices | **2,365 PASS, 67 slices, ALL PASS, 0 FAIL, 0 SKIP** |
| Selftest | 51 pass, 0 fail | 51 pass, 0 fail | 51 pass, 0 fail | **51 pass, 0 fail** |
| Axe color-contrast (96 states) | 0 violations | 0 violations | 0 violations | **0 violations** (0 below threshold, 290 incomplete) |
| Day 7 screens axe (9 screens) | 0 serious | 0 serious | 0 serious | **0 serious, 0 errors** |
| Keyboard flow | 6/6, 3★, 0 mouse | 6/6, 3★, 0 mouse | 6/6, 3★, 0 mouse | **6/6, 3★, 0 mouse** |
| Layout overflow at 375 / 768 / 1440 | 0 | 0 | 0 | **0** (`docScrollW === vw` on all 3) |
| Compressed payload (landing / app) | 28 req / 192.3 KB | 28 req / 192.3 KB | 28 req / 191.2 KB | **28 req / 191.2 KB** (−1.1 KB since Week 4: −1.9 KB from W5-11, +0.8 KB from W5-10) |
| Compressed LCP (landing / app, ms) | 756 / 768 | 772 / 760 | 788 / 764 | **796 / 792** (timing noise; no regression) |
| Saved-design compatibility (`slice19`) | 22/22 PASS | 22/22 PASS | 22/22 PASS | **22/22 PASS** (legacy profile, saved designs and storage keys load unchanged) |
| Controls signatures | 16 button signatures | 16 | 16 | **16 button signatures**, `controls.txt` and `controls.json` byte-identical to Day 6 and Day 1 |
| 72 audit screenshots | 72 ok | 72 ok | 72 ok | **72 ok**, listing identical to Day 6 |
| Static pages | none | none | 416 pages, sitemap 417 | **416 pages, sitemap 417 URLs** |

Per-day e2e: Day 1 1,912 · Day 2 1,912 · Day 3 2,114 · Day 4 2,221 · Day 5 2,346 · Day 6 2,365 (both commits) · Day 7 2,365. Selftest, axe contrast, keyboard and overflow held at the same values on every day.

Day 7 re-ran the whole gate suite on the unchanged Day 6 code (`bb55552`): `node --test tests/*.test.js`, `node tests/snippets.test.js`, `node tests/story-lint.test.js`, and `audit/tools/w2-gates.sh after audit/pass2/w5day7`. Results match Day 6: the e2e PASS lines are identical once timestamps and the random test-server port are masked, and `controls`, `shots` and `axe-all` are byte-identical. The only other difference is LCP timing noise.

### Generated output check (Day 7)
- `node scripts/build-pages.js --out <tmp>` wrote 418 files, and `learn/` and `sitemap.xml` are **byte-identical** to the committed output; two fresh runs are identical (`learn-build-check.txt`).
- `sitemap.xml`: **417** `<loc>` entries, all unique (`/`, `/learn/`, 215 concept pages, 200 story pages).
- Brand names: the C7 list and the extra product/library list both give **0 hits** across the 417 generated files plus `sitemap.xml`; emoji **0**; no `<script>` or inline handlers on generated pages (`brand-scan.txt`). GraphQL, an API query language, is named as a topic ("REST vs GraphQL") and is not a brand.
- All 417 "Open in SysDraw" links point to `/#learn=backend` or `/#learn=frontend`; none use `?app=1#learn=`.
- TypeScript is still named on 4 pages (see open items).

## Branch and hygiene audit (`6500ff5..HEAD`)
- **Authors:** all Week 5 commits are `xdev200 <xdev200200@gmail.com>` (author and committer). `audit-pass2/week5` descends from `6500ff5`, the `audit-pass2/week4` tip.
- **Debug leftovers:** none in app code. The only added `console.log` is the generator's CLI progress line in `scripts/build-pages.js`, which is not deployed (`.vercelignore` excludes `scripts/`). No stray `.log`, `.tmp`, `.bak` or `.orig` files; no files deleted.
- **Storage:** no new or renamed `localStorage` keys; `PKEY` is still `profile.v1` and `SCHEMA_VERSION` 1. `slice19` saved-design compatibility 22/22.
- **Protected files:** `data/*.json` and `onboarding.png` unchanged; the untracked `audit/0*.md`, `audit/10-roadmap.md`, `audit/11-risk-register.md`, `audit/data/`, `audit/screens/` and `ebook-preview-*.png` are excluded from all commits.
- **Result:** no regression or hygiene bug found, so Day 7 changed no product code.

## Open items
1. **`trailingSlash: true` can only be confirmed on a real deploy.** The fix rests on Vercel's documented behaviour and the 308s seen on the live site. After a deploy, check that `/learn/`, `/learn/<id>/` and `/learn/<id>/story/` return 200 without a 308, and that `/learn` redirects to `/learn/`.
2. **TypeScript is named on 4 pages** (`fsd-09-07` and `fsd-09-08` concept pages, `fsd-03-04` and `fsd-09-07` story pages). It is a language, not a product, and is on neither name list; it waits for the user's decision on whether to map it.
3. **Optional `?topic=` deep link** (Day 6 plan): skipped. The app has no topic route, and adding one means wiring the landing, study guide and concept view, including returning users and unknown ids. Each topic already has its own static URL.
4. **Small wrap at 375 px on the websockets canonical page:** "(network angle)" wraps so "angle)" sits on its own line. Cosmetic; not changed.
5. **W5-5 live mobile LCP < 2.5 s:** not measured on the live site. It is optional and runs only if a deploy is approved.
6. **Day 1 decisions:** story URLs at `/learn/<id>/story/` and render-time brand mapping were used as proposed; the user did not answer either.
7. **Week 3 and Week 4 open items** carried forward unchanged (see `WEEK3-SUMMARY.md` and `WEEK4-SUMMARY.md`).

## Mac replay, push and Vercel deploy checklist
Nothing has been pushed, merged or deployed. This waits for the user's go-ahead.
1. **Export patches from the box:** `git -C /workspace/sysdraw format-patch --binary 6500ff5..HEAD -o /workspace/sysdraw-week5/patches` (the 8 Week 5 commits). If Weeks 1–4 are not on the Mac yet, export from the earlier base instead.
2. **Copy the patches** to the Mac checkout `/Volumes/KIOXIA/AI_APPS/SysDraw`.
3. **On the Mac:** `git status` must be clean. Start from the commit whose tree matches the box `6500ff5`, make a safety branch, then `git switch -c audit-pass2/week5` and `git am --keep-cr patches/*.patch`. Commit hashes will differ; trees must match.
4. **Verify:** `git rev-parse HEAD^{tree}` on the Mac must equal the box `audit-pass2/week5` `HEAD^{tree}`. Optionally re-run `node --test tests/*.test.js` (expect 431/431).
5. **Push** only after the user says so: fast-forward push of `audit-pass2/week5` (never force-push). Merging to `main` also waits for the user.
6. **Deploy to Vercel** only if the user explicitly asks. After a deploy, smoke-check the landing and app, the `script-src 'self'` CSP header, `/learn/` and a story page for 200 without a redirect, `/sitemap.xml` with 417 URLs, and optionally the live mobile LCP for W5-5.
