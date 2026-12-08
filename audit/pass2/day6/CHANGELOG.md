# Pass 2 · Day 6 changelog (W5-5, W5-7, SEO files, W4-1, W4-2)

Branch `audit-pass2/week1`, on top of Day 5 (`41eba07`). Author xdev200. Nothing pushed or deployed, no remotes. Touch Delete button and the 900 px drawer breakpoint (Day 4 open questions) were **not** implemented. No change to the saved-design or profile schema, so no MIGRATIONS entry; the slice19 legacy fixture passes.

## Commits
| Hash | Item |
|---|---|
| `75c92ba` | Design sketch (`DESIGN.md`); `serve.js` honours per-source headers, `.vercelignore` `!` re-includes and `--compress` |
| `947c0ff` | Baseline: `before/` outputs, `audit/tools/day6.js`; `serve.js` sends ETag/304 |
| `1085cec` | **W5-5** `stories.js` and `snippets.js` load on the first reader open; all scripts `defer` |
| `80e73b1` | **W5-7** `Cache-Control: max-age=3600, stale-while-revalidate=86400` on `/js`, `/css`, `/data` |
| `33a516b` | **SEO** canonical, Open Graph and Twitter tags, `og.png`, `robots.txt`, `sitemap.xml`, `.vercelignore` keeps `og.png` |
| `203668a` | **W4-1** local date for daily and streak; daily pool = unlocked, unsolved, not the open scenario |
| `a4838b2` | **W4-2** funnel analytics |
| (this commit) | Day 6 docs: CHANGELOG, `after/` outputs and screenshots |

## What changed
**W5-5.** `data/story-index.js` (2.9 KB, built by `scripts/build-stories.js`) stays eager and answers `Stories.has/count` (landing count of 200, ☕ marks, landing first-story pick). `Stories.load()` injects `stories.js` + `snippets.js` the first time the reader opens; `Reader.show` renders once they arrive. A failed load shows the Standard tab and retries on the next open. All 20 scripts are `defer`.
**W5-7.** Three `vercel.json` header rules; the HTML stays `must-revalidate`; CSP and security headers unchanged. Un-hashed names, so a deploy can serve up to 1 h of stale JS (then revalidates in the background for a day): see open issues.
**SEO.** `<link rel=canonical>`, `og:*` and `twitter:*` (summary_large_image) with `https://sysdraw-pink.vercel.app` (the repo names no other host). `og.png` is 1200×630, rendered from `scripts/og.html` by `scripts/build-og.js`. `robots.txt` allows all and points to the sitemap. `sitemap.xml` lists only `/`, since the app has no other real URL yet. `.vercelignore` has `*.png`, so `!og.png` was added; `vercelignore-check.txt` shows the `ignore` package (the Vercel matcher) deploys `og.png`, `robots.txt`, `sitemap.xml`.
**W4-1.** `today()` is the local calendar date. Streak: a gap of 1 day adds one, a negative gap (a UTC date written by an older build, or a clock moved back) keeps the streak, anything else resets to 1. The daily is picked from playable, unsolved scenarios that are not the open one, by a hash of the local date; the pick is stored per day (`STORE` key `daily`) so it does not change mid-day, and a pick that is no longer playable is re-picked. When no such scenario exists (a new user with only b1) it falls back to a looser pool and is not stored, so once b2 unlocks the daily is no longer b1.
**W4-2.** Events: `landing_view`, `app_open {from}`, `first_node`, `first_connection`, `first_check {id,stars}`, `first_pass {id,stars}`, `day2_return {streak}`. `first_check` and `day2_return` use `STORE` keys `ui.firstCheck` and `ui.d2` (no profile change); the other two fire on `P.placed` / `P.wires` / `P.solves` 0→1. `CONFIG.ANALYTICS.endpoint` (default `null`): a same-origin path receives a `sendBeacon` JSON POST; absolute, protocol-relative or backslash URLs are refused; Do Not Track and Global Privacy Control switch it off. Default config sends nothing. CSP not edited.

## Measurements (same scripts before and after)
| | Before | After |
|---|---|---|
| `run-all.js` | 632 PASS / 31 slices | **727 PASS / 36 slices**, 0 FAIL |
| `#selftest` | 46 | **49** |
| Unit (`node --test tests/*.test.js`) | 2/2 | **11/11** |
| Story-lint, snippets (inside the unit run) | 2/2 | 2/2 |
| axe (9 states) | only `color-contrast` serious (W2-2) + moderate `region`, `heading-order`, `page-has-heading-one` | identical |
| Landing, `?app=1`: requests / encoded bytes | 24 / 375 381 | **23 / 148 161** (−61 %) |
| `stories.js`, `snippets.js` before the reader opens | requested | **not requested** (requested when the reader opens) |
| Landing LCP (local, no throttle) | 1 848 ms | 732 ms |
| Scripts with `defer` | 0 of 21 | 20 of 20 |
| Repeat visit, js+css+data requests | 24 revalidations (304: 17 js, 2 css, 4 data, 1 html) | **0** for js, css and data; only the HTML revalidates (304) |
| Clock 01:00 IST | rolls at 05:30 IST | rolls at local midnight |
| New user, daily once b2 unlocks | b1 | **b2** |
| Streak across local midnight (23:50 → 00:10 IST) | 1 | **2** |
| Funnel after scripted b1 | none of the 6 | all, once, in order; no CSP violation |
| OG/Twitter tags, canonical, robots, sitemap, og.png | none | present, `og.png` 1200×630 (72.9 KB) |

Lighthouse (local; "plain" = `serve.js` uncompressed, "compressed" = `serve.js --compress`, close to Vercel):

| Page | | Perf | A11y | BP | **SEO** | LCP | TBT |
|---|---|---|---|---|---|---|
| landing mobile | plain before → after | 58 → 86 | 96 → 96 | 100 → 100 | **100 → 100** | 8.5 → 4.2 s | 20 → 90 ms |
| landing desktop | | 91 → 100 | 96 → 96 | 100 → 100 | **100 → 100** | 1.5 → 0.8 s | 0 → 0 |
| app mobile | | 58 → 86 | 100 → 100 | 100 → 100 | **100 → 100** | 8.5 → 4.2 s | 40 → 60 ms |
| app desktop | | 89 → 100 | 100 → 100 | 100 → 100 | **100 → 100** | 1.5 → 0.8 s | 0 → 0 |
| landing mobile | compressed | 89 → 97 | 96 → 96 | 100 → 100 | **100 → 100** | 3.7 → 2.6 s | 50 → 10 ms |
| landing desktop | | 98 → 99 | 96 → 96 | 100 → 100 | **100 → 100** | 1.1 → 0.8 s | 0 → 0 |
| app mobile | | 88 → 96 | 100 → 100 | 100 → 100 | **100 → 100** | 3.7 → 2.7 s | 100 → 70 ms |
| app desktop | | 97 → 99 | 100 → 100 | 100 → 100 | **100 → 100** | 1.0 → 0.9 s | 0 → 0 |

**SEO score: 100 before and 100 after on all eight runs, so no change.** Lighthouse's SEO category was already 100 (title, description, viewport, crawlable); the tags, `robots.txt` and `sitemap.xml` add what the score does not measure: link previews, a canonical URL and a sitemap. `robots.txt` also passes Lighthouse's `robots-txt` audit.

Raw outputs: `before/` and `after/` (`run-all.txt`, `unit.txt`, `day5-checks.json`, `day6-checks.json`, `lighthouse-*.txt`, `lh-*.json`, `compressed/`). Screenshots: `after/landing-1440.png`, `after/landing-375.png`, `after/reader-1440.png` (and `before/` twins), `after/og.png`.

## Tests added
`slice32` (lazy stories/snippets, defer, CSP), `slice33` (cache headers, repeat visit, `curl -I` equivalent), `slice34` (SEO files, tags, `.vercelignore`), `slice35` (mocked clock in IST and New York, streak, daily pool, bonus, reload), `slice36` (funnel by mouse, reload, day 2, beacon, DNT, CSP); `tests/seo.test.js`, `tests/vercel-config.test.js`.

## Judgement calls
- Canonical host is `https://sysdraw-pink.vercel.app` (stated by the brief; the repo names none).
- `sitemap.xml` lists only `/`: listing URLs that return 404 is worse than a short sitemap. W5-6 can extend it.
- Cache lifetime uses the `max-age=3600, stale-while-revalidate=86400` option, not hashed names plus immutable, because a build step would change `package.json`/tooling.
- Per-day stored daily instead of recomputing: otherwise opening the daily (which makes it the "current" scenario) would swap it for another.
- A negative streak gap keeps the streak instead of resetting it. Cost: a user ahead of UTC (e.g. IST) whose last solve was stored as a UTC date can get one extra streak day once, on the first solve after this ships.
- No telemetry leaves the browser by default (`endpoint:null`); turning it on is a config change plus a server route, and not done here.
- The mobile LCP target (<2.5 s on live) could not be measured on the live site. Locally with compression it is 2.6 s (landing) and 2.7 s (app).

## Open issues
- Mobile LCP is 2.6–2.7 s locally (target <2.5 s). Lighthouse's LCP element is the hero demo card, which JavaScript draws after the scripts have run (no image or network wait; TTFB 15 ms). Server-rendering the first hero block in `index.html`, or inlining it, would close it; not in scope.
- Un-hashed assets cached for an hour: after a deploy, returning visitors can run old JS for up to an hour, then pick up the new files on the next load. Hashed filenames would remove the window.
- `/_a`-style beacon endpoint has no server side; there is nothing to receive events until one is added.
- Still open from Day 4: touch Delete button and the 900 px drawer breakpoint (waiting on answers). Day 5 carry-over: `color-contrast` serious findings (W2-2).
- Unchanged and left alone: `onboarding.png` modification (uncommitted; backups in `/workspace/sysdraw-untracked-backup/`), untracked Pass 1 audit files, `ebook-preview-*.png`.
