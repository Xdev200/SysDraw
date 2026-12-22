# Week 5 Day 6 · follow-ups and polish (audit and fix)

Branch `audit-pass2/week5`, base `92373e5` (the earlier Day 6 commit, which fixed the "Open in SysDraw" link and the index count wrap; not redone here). Local commit only; nothing pushed, merged or deployed.

## Audit

### Follow-ups listed in the Day 2–5 changelogs
- Day 2: none left open.
- Day 3: the axe tools failed under `script-src 'self'`. Day 4 already switched `audit/tools/day7.js` and `audit/tools/w2-axe.js` to `page.evaluate`; this gate run used them as committed.
- Day 4: "Open in SysDraw" target. Fixed in `92373e5`.
- Day 5: "Open in SysDraw" target and the "65 topics" wrap at 375 px. Both fixed in `92373e5`.
- TypeScript is still named on 4 pages (`fsd-09-07`, `fsd-09-08` concept; `fsd-03-04`, `fsd-09-07` story). Left for the user to decide, as instructed.

### Internal links (all 416 generated pages + sitemap)
Crawler: `/tmp/d6/crawl.js`, output saved as `day6-final/link-crawl.txt`. It collects every `href`/`src` on the 416 `learn/**/index.html` pages, every `<loc>` in `sitemap.xml`, and every `url()` in `css/tokens.css` and `learn/learn.css`, resolves relative URLs against the page, and requests each target from `tests/e2e/serve.js`.

- 424 distinct internal targets, **424 return 200**, 0 bad.
- Assets included: `/css/tokens.css`, `/learn/learn.css`, `/og.png` (favicon and OG image), the three `/fonts/*.woff2` files referenced by the tokens, `/` and `/?app=1`.
- Fragments: `#main` exists on every page; `/learn/#backend` and `/learn/#frontend` exist on the index; `/#learn=backend` (131 links) and `/#learn=frontend` (286 links) are handled by `js/landing.js` (checked in the browser in `92373e5`).
- Sitemap: 417 URLs, exactly `/` plus the 416 generated pages. No page is missing from it and it lists nothing that does not exist.
- No external links.

### Trailing slash on Vercel (found, fixed)
Every generated page, internal link, canonical and sitemap entry uses a URL that ends in `/` (for example `/learn/caching/`). `vercel.json` had `"trailingSlash": false` (set in `a04cdac`, before any folder pages existed). Vercel's docs say that with `trailingSlash: false`, "visiting a path that ends with a forward slash will respond with a 308 status code and redirect to the path without the trailing slash". The live deploy shows it: `/learn/` and `/learn/caching/` return **308 → `/learn`** and **308 → `/learn/caching`** (the follow-up 404 there is only because `learn/` is not deployed yet). `tests/e2e/serve.js` does not model this redirect, which is why the earlier link checks saw 200.

So after a deploy, every one of the 417 sitemap URLs except `/`, and every link between the learn pages, would answer with a redirect instead of the page. Vercel serves a folder's `index.html` at the path without the slash too (trailing-slash-guide table: Vercel, `cleanUrls=false trailingSlash=false`, `/folder` ✅), and the stylesheets are relative, so the pages would still render after the redirect. The cost is one extra round trip per page view and sitemap/canonical URLs that redirect, which search engines report as "Page with redirect".

Locally, `/learn`, `/learn/caching` and `/learn/caching/story` (no slash) return 404 from `serve.js`.

### Duplicate-topic pages
All 15 duplicate pages checked (`day6-final/duplicates.txt`): each has its angle box, links to its canonical page in "Same topic as …", has no `story/` folder, and is marked "angle on <canonical>" on the index. Each canonical page links back under "Also covered as", has its own story page, and is not itself a duplicate. 0 problems. Each duplicate keeps its own canonical URL, which is fine because the angle text is its own content.

| Duplicate | Canonical |
|---|---|
| fsd-01-12 Virtual DOM | fsd-07-10 |
| fsd-05-01 REST vs GraphQL | rest-vs-graphql |
| fsd-05-10 Retry Mechanisms | retries-exponential-backoff |
| fsd-05-13 WebSockets | websockets |
| fsd-05-14 Server-Sent Events (SSE) | long-polling-vs-sse |
| fsd-05-15 Optimistic API Updates | fsd-04-10 |
| fsd-06-07 Authentication vs Authorization | authentication-authorization |
| fsd-06-13 HTTPS & TLS | http-https |
| fsd-08-01 DNS Resolution | dns |
| fsd-08-05 CDN Architecture | cdn |
| fsd-08-07 Reverse Proxy | reverse-proxy |
| fsd-08-08 Load Balancing | load-balancer |
| fsd-08-13 Service Workers & Offline Support | fsd-07-14 |
| fsd-08-14 WebSockets Networking | websockets |
| fsd-09-14 Logging & Monitoring | observability |

### Contrast
axe-core `color-contrast` (plus `link-in-text-block`) on all 416 pages at 1440×900 and 375×812: 832 states, **0 violations, 0 incomplete**, 0 non-200, 0 console or failed-request errors (`day6-final/learn-axe-layout-summary.json`). A full axe run on the index, a concept, a story and a duplicate page also reports 0 incomplete.

### Layout at 375 and 1440
- Automated: no horizontal overflow and no element past the viewport edge in any of the 832 states.
- Looked at: index, backend concept (caching), frontend concept (fsd-07-01), story pages (caching, fsd-07-01), duplicate fsd-05-10, canonical pages retries-exponential-backoff and websockets, at both widths (`polish-audit/`). The two Day 4 fixes hold: counts stay whole at 375, and the CTAs are right. Tables keep words whole at 375. Minor and not worth a change: on the websockets canonical page at 375, "(network angle)" wraps so "angle)" sits on its own line; the pager puts previous and next on separate lines at 375.

### robots.txt and .vercelignore
- `robots.txt`: `Allow: /` and `Sitemap: https://sysdraw-pink.vercel.app/sitemap.xml`. OK.
- `.vercelignore`: no rule matches `learn/`; `serve.js`'s ignore check reports `learn/index.html`, concept, story, `learn/learn.css`, `sitemap.xml`, `robots.txt` and `og.png` as not ignored. OK.

## Fix
| File | Change |
|---|---|
| `vercel.json` | `"trailingSlash": false` → `"trailingSlash": true`. With `true`, Vercel serves paths that end in `/` as they are and redirects paths without it to the slash form (paths with a file extension are not redirected). `/`, `/index.html`, `/?app=1`, `/#learn=…` and all asset URLs are unaffected. |
| `tests/vercel-config.test.js` | New test: `trailingSlash` is `true`, and every `/learn` URL in `sitemap.xml` ends in `/`. |

Not changed: generated pages, `scripts/build-pages.js`, app JS/CSS, `data/*.json`, `serve.js`, storage (`PKEY` `profile.v1`, `SCHEMA_VERSION` 1).

Limit: the redirect behaviour can only be confirmed on a real Vercel deploy, which needs the user's go-ahead. The fix rests on Vercel's documented `trailingSlash` behaviour and the 308s seen on the live site.

## Optional `?topic=` deep link: skipped
The app has no topic route today. `js/landing.js` only reads `#learn=backend|frontend`, and opening one topic means wiring the landing, the study guide and the concept view together, plus handling returning users and unknown ids. That is an app feature, not polish, and the static pages already give every topic its own URL. Not tiny, so skipped.

## Gates vs `92373e5`
Outputs in `day6-final/after/`.

| Gate | 92373e5 | Day 6 polish |
|---|---|---|
| Unit (`tests/*.test.js`) | 430/430 | **431/431** (+1) |
| e2e | 2,365 PASS, 67 slices | **2,365 PASS, 67 slices, ALL PASS**, 0 FAIL |
| Selftest | 51/0 | **51/0** |
| Axe contrast (96 states) | 0 | **0** (290 incomplete, 0 below threshold, same as before) |
| Payload | 28 req / 191.2 KB | **28 req / 191.2 KB** |
| Snippets / story-lint | PASS | **PASS** (15 snippets, 22 cases) |
| Controls / 72 shots | - | identical to `92373e5` |

`onboarding.png` unchanged; untracked audit and ebook-preview files untouched.

## Left for Day 7
- Confirm on a Vercel preview or production deploy (only with the user's go-ahead) that `/learn/` and `/learn/<id>/` return 200 without a 308, and that `/learn` redirects to `/learn/`.
- TypeScript naming on 4 pages, if the user wants it mapped.
