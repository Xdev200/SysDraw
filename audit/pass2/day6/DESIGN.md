# Pass 2 · Day 6 design sketch (written before the code)

Items, in order: **W5-5** lazy-load stories and snippets, defer scripts · **W5-7** cache headers · **SEO files** (OG/Twitter meta, canonical, `robots.txt`, `sitemap.xml`, `og.png`, `.vercelignore`) · **W4-1** local date for daily and streak · **W4-2** funnel analytics. Definitions: `audit/10-roadmap.md`, background `audit/06-tech-seo-perf.md` (P1–P3, S1–S3, Analytics), `07-product-growth.md` (G8, G9), `02-ux.md` U17, `04-content-language.md` C16.
Canonical host: the repo names none (no remote, no URL in any file), so `https://sysdraw-pink.vercel.app` as instructed.
Not touched: the touch Delete button and the 900 px drawer breakpoint (Day 4 open questions). W4-3 (share card), W5-6 (pre-rendered pages) and W4-5 are other days.

## Measuring without a deploy
`tests/e2e/serve.js` already imitates the deploy (vercel.json headers, `.vercelignore` 404s). It now (1) applies each header rule only to its `source`, (2) understands `!re-include` lines in `.vercelignore` (gitignore semantics, later rule wins), (3) can gzip/brotli with `--compress`. `audit/tools/day6.js` starts it in-process and records requests, encoded bytes, headers, a repeat visit, meta tags, mocked-clock behaviour and the funnel log. Live LCP (<2.5 s in the roadmap) cannot be measured before a deploy; local throttled Lighthouse is reported instead, and that is stated as such.

## W5-5 lazy stories
- New `data/story-index.js` (≈5 KB: `{count, ids}`), written by `scripts/build-stories.js` next to `stories.js` (no change to `stories.js` itself). `Stories.has(id)` and `Stories.count()` read the index; the landing count, the "☕" marks and the landing's first-story pick need no big file.
- `Stories.load(): Promise<void>` injects `data/stories.js` and `data/snippets.js` once (same-origin script tags, CSP `script-src 'self'` unchanged). A failed load resolves anyway: the Reader falls back to the Standard tab.
- `Reader.show(id, mode)` stays synchronous when the data is there; otherwise it loads first, then renders, and still returns `true`. Opener/focus are captured before the wait.
- `index.html`: the two data scripts leave the list; `story-index.js` joins; **every** script gets `defer` (execution order is unchanged).
- e2e: tests that read `SYSDRAW_STORIES` directly call `Stories.load()` first. New slice asserts: `?app=1` and the landing request no `stories.js`/`snippets.js` until a reader opens; the Reader still opens (story + standard, snippet block); a blocked `stories.js` degrades to Standard; scripts all `defer`; ☕ marks and the landing count still correct.

## W5-7 cache headers
`vercel.json`: sources `/js/(.*)`, `/css/(.*)`, `/data/(.*)` get `Cache-Control: public, max-age=3600, stale-while-revalidate=86400`; the existing `/(.*)` security headers (CSP unchanged) still apply to everything. `index.html` stays `must-revalidate`, so a deploy reaches users within the hour for scripts. Risk recorded: a visitor can run files of two builds for up to the SWR window; the fix is hashed file names (later). Test: unit test on `vercel.json` (rules present, CSP byte-identical to Day 5) plus a repeat visit through `serve.js` showing no conditional requests for those three paths.

## SEO files
- `index.html` `<head>`: `rel=canonical`, `og:type/site_name/title/description/url/image(+width,height,alt)`, `twitter:card=summary_large_image` + title/description/image. Copy reuses the existing title and description; no names.
- `robots.txt` (allow all, `Sitemap:` line), `sitemap.xml` with the one real URL (`/`); the 415 pre-rendered URLs wait for W5-6. A sitemap that lists URLs which 404 would be worse than a short one.
- `og.png` 1200×630, rendered from `scripts/og.html` by headless Chrome (reproducible, no third-party art).
- `.vercelignore` has `*.png`, which would drop `og.png`: add `!og.png`. `robots.txt` and `sitemap.xml` are not matched by any rule. Verified with the upgraded `serve.js` and a unit test.
- Lighthouse SEO is 100 before; expected 100 after (the score cannot show missing OG tags; the check is `curl`).

## W4-1 local date
- `today()` returns the **local** `YYYY-MM-DD`. `dayDiff` already compares calendar strings.
- Skew guard in `award`: stored `lastDay` values written under UTC can be one day ahead of the local date for users west of UTC. A negative gap keeps the streak instead of resetting it; a gap of 1 still increments. No schema change, so no migration (slice19 must still pass).
- `dailyScenario()`: pool = playable ∧ unsolved ∧ ≠ current; fallbacks (unsolved, then playable ≠ current, then playable) keep it non-empty. The pick is **cached per local day** in `STORE` key `daily` (`{d,id}`) so opening the daily does not change it mid-day; a stored pick that is no longer playable is re-picked. While only b1 is playable the daily is b1 (nothing else exists); once b2 unlocks a new user's daily is not b1.
- Test: Playwright `clock.setFixedTime`, timezone `Asia/Calcutta`: 01:00 IST rolls the day; a solve at 23:50 and one at 00:10 IST make streak 2 (before: 1).

## W4-2 funnel analytics
Six steps from `06`: `landing_view`/`app_open` (step 1; `landing_view` when the landing shows, `app_open` when the canvas app is entered, with `from`), `first_node` (`P.placed` 0→1), `first_connection` (`P.wires` 0→1), `first_check` (first `doCheck` per profile, flag in `STORE` key `ui.firstCheck`), `first_pass` (`P.solves` 0→1), `day2_return` (boot when `P.lastDay` is yesterday, once per day, `ui.d2`). No profile schema change.
Handler: `CONFIG.ANALYTICS.endpoint` (default `null`). If it is a same-origin path, `track()` sends `navigator.sendBeacon(endpoint, JSON)`; absolute or protocol-relative URLs are refused; Do-Not-Track and Global Privacy Control switch it off. Props carry scenario ids and counts only. With the default `null` nothing leaves the browser (events stay in `SYSDRAW_TRACK_LOG`), so no consent banner is needed. CSP is not edited (`connect-src 'self'` already covers same-origin).
Test: scripted b1 run by keyboard, then `SYSDRAW_TRACK_LOG` holds each event once, in order; a second run does not repeat `first_*`; `securitypolicyviolation` and console stay empty when served with the CSP.
