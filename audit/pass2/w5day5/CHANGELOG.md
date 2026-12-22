# Week 5 Day 5 · W5-6 (part 2): 200 story pages, sitemap.xml with 417 URLs, slice66

Branch `audit-pass2/week5`, base `dbc618a` (Day 4). Local commit only; nothing pushed, merged or deployed.

Story URLs: the Day 1 proposal `/learn/<id>/story/` is used (no answer from the user; Day 4 had already reserved these URLs).

## Changed
| File | Change |
|---|---|
| `scripts/build-pages.js` | Builds story pages and the sitemap by default. `renderStory()` writes `learn/<id>/story/index.html` for each of the 200 stories; `renderSitemap()` writes `sitemap.xml`; concept pages link to their story. Brand table extended for names in stories. `--no-stories` gives the Day 4 output (without story links); `--stories` is still accepted. |
| `learn/<id>/story/index.html` (new, 200) | 1,671,041 bytes, 7,721–8,873 bytes each (avg 8,355). |
| `learn/<id>/index.html` (215) | 200 concept pages gain a "Story" section linking to `/learn/<id>/story/`. The 15 duplicate-topic pages gain "… and the story" in the angle-box link to the canonical page. `learn/fsd-09-07/index.html`: "a jsdom environment" → "a simulated DOM environment" (summary and meta descriptions). Nothing else changed on concept pages. |
| `learn/learn.css` | +17 lines of story styles (problem box, pause box, tables, quick-check answer), tokens only. 5,694 bytes. |
| `sitemap.xml` | Regenerated: 417 `<loc>` entries (was 1: `/`). 32,438 bytes, carries the generator marker. |
| `tests/w5-6-learn-pages.test.js` | 18 → 22 tests (see Tests). |
| `tests/seo.test.js` | A sitemap URL ending in `/` maps to `index.html`, so `/learn/`, `/learn/<id>/` and `/learn/<id>/story/` resolve. |
| `tests/e2e/slice66.js` (new) | 125 checks (see Tests). |

Not changed: `robots.txt` (already points at the sitemap), `vercel.json`, `.vercelignore`, app code, all `data/*.json`, `learn/index.html`.

## Generated output
| URL | Page | Count |
|---|---|---|
| `/` | app + landing | 1 (sitemap only) |
| `/learn/` | index | 1 |
| `/learn/<id>/` | concept page | 215 |
| `/learn/<id>/story/` | story page | 200 |
| sitemap total | | **417** |

`learn/` holds 416 HTML files + `learn/learn.css`, 2,615,763 bytes. The build writes 418 files in total (with `sitemap.xml`). The 15 duplicate topics have no story page and no `story/` folder.

Story page: breadcrumb SysDraw / Learn / concept title (link) / Story; kicker "Hinglish story · track · category"; story title as `h1`; "Topic:" link to the concept; Problem; Kahani shuru (hook); Symptom; Measure; Pause (shown, not hidden); Cause; Analogy / Idea; Fix; Trade-off; Scoreboard table; Kya seekha? table; Analogy kahan tootti hai (limits); Takeaway; Quick check; Agla episode; then "← <concept>: concept page", "Open in SysDraw" and "Practise on the canvas". The article is `lang="hi-Latn"`. Diagrams are not rendered. `**bold**` becomes `<strong>`; everything is escaped (stories quote markup such as `<script>` and `<img src=x onerror=...>`, which appear as text).

Quick check, static: the question, options A–C with the correct one bold and tagged "Sahi jawab", "Answer: X. <option>", the explanation, and the "why not" notes for the wrong options.

Head: title "<story title> · <concept> story · SysDraw", description "Hinglish story: <title>. <problem>" (40–160 chars on every page), canonical `https://sysdraw-pink.vercel.app/learn/<id>/story/`, OG and Twitter tags with `/og.png`. All 416 page titles are unique. Stylesheets are relative (`../../../`). No `<script>`, no inline handlers, no inline styles.

Agla episode: links to the next story. Two teasers point at topics without a story (`fsd-01-11` → `fsd-01-12`, a duplicate topic; `fsd-04-15` → `fsd-05-01`); those link to the concept page as "Agla topic: …".

Sitemap order: `/`, `/learn/`, then for each concept (backend in JSON order, then frontend) its page followed by its story page when it has one.

Determinism: no timestamps, fixed order. Two builds are byte-identical, including `sitemap.xml`; the committed output equals a fresh build.

## Third-party names (render time only; JSON untouched)
Story text named Redis, Redux, Zustand, Jest, Vitest, Vite, Playwright, Chromium, Cypress and React Server Components, which the Day 4 table mapped, but often with awkward grammar ("jaise **an in-memory cache**", "Origin pe an in-memory cache:"). Stories also named React (the library), WebKit, jsdom, Babel and `cy.intercept`. Added mappings:

| Source (stories) | Rendered |
|---|---|
| jaise **Redis** / **Redis** mein / counters **Redis** mein | jaise **ek in-memory cache** / **ek in-memory cache** mein |
| (in-memory, e.g. Redis) | (in-memory) |
| Shared session store (Redis), Distributed counter (Redis) | … (shared in-memory store) |
| Origin pe Redis: / Redis key / timeline list mein, Redis mein | Origin pe in-memory cache: / In-memory cache key / …, ek in-memory cache mein |
| **Redux architecture** / Redux DevTools | **single-store architecture** / the store DevTools |
| Zustand store (kya-seekha cell) | Lightweight store |
| jest.fn mocks | mock functions |
| vite.config.ts / Vite-native / Vite, a modern build tool's name | the build config / build-tool-native / a modern build tool |
| Babel | a transpiler |
| Chromium, WebKit aur ek teesra engine | teen browser engines |
| WebKit wale browsers / WebKit browser users / WebKit bug | doosre engine wale browsers / doosre engine ke browser users / browser-engine bug |
| cy.intercept | request interception |
| React DevTools / React Profiler / React copies / React app / React version / React state / React component / React ko / other React | the component DevTools / the component profiler / Framework copies / component-framework app / framework version / component state / framework component / Framework ko / the component framework |
| jsdom (incl. "a jsdom" on the fsd-09-07 concept page) | a simulated DOM |

A mapped name that starts a sentence gets a capital letter ("Redux mein daala…" → "A single-store library mein daala…"). Diagram node ids such as `s3` are not rendered.

Result across all 417 generated files (`learn/**` + `sitemap.xml`): C7 regex **0 hits**, extra-names check **0 hits**, emoji **0**, leftover `**` **0**. TypeScript (a language name, not on either list) still appears on the fsd-09-07 and fsd-09-08 concept pages (Day 4 output) and on the fsd-03-04 and fsd-09-07 story pages.

## Tests
- `tests/w5-6-learn-pages.test.js`, 22/22. Updated: output listing (416 HTML, 200 story pages, no story folder for duplicates), fresh-build comparison includes `sitemap.xml`, determinism includes `sitemap.xml` and story pages, the inline-handler check looks only inside tags (story text quotes `onerror=` as escaped text), story links now expected both ways. New: story sections, `<strong>`, raw words > 300 on every story page; quick check question, options, marked answer, letter and explanation; escaped markup; sitemap 417 unique canonical URLs, each mapping to a committed file.
- `tests/seo.test.js`: sitemap URLs resolve with the directory → `index.html` mapping.
- `tests/e2e/slice66.js`, 125 PASS: `/sitemap.xml` 200 as XML with 417 ≥ 415 URLs, canonical host, no duplicates; all 417 sitemap URLs 200; raw `/learn/caching/story/` 705 words, every raw story page > 300; concept page canonical, link to `/?app=1`, link to its story; story canonical and link back. At 1440×900 and 375×812 on `/learn/`, `/learn/caching/`, `/learn/caching/story/`, `/learn/fsd-07-01/`, `/learn/fsd-07-01/story/`: 200, `script-src 'self'`, no scripts or inline handlers, 0 CSP violations, no overflow, styled from tokens, canonical, story ↔ concept links, 0 console/page errors; axe serious/critical 0 and color-contrast 0 on the index, the caching concept, and the caching and fsd-07-01 stories.

## Gates
Baseline = `audit/pass2/w5day4/after` (`dbc618a`). Day 5 = `audit/pass2/w5day5/after/`.

| Gate | Day 4 | Day 5 |
|---|---|---|
| Unit tests (`tests/*.test.js`) | 424 / 424 | **428 / 428** (+4) |
| `w5-6-learn-pages` | 18 / 18 | **22 / 22** |
| `snippets` | 15 / 15 | **15 / 15** |
| `story-lint` | 22 cases PASS | **22 cases PASS** |
| e2e `run-all.js` | 2,221 PASS, 66 slices, ALL PASS | **2,346 PASS, 67 slices, ALL PASS, 0 SKIP** |
| `slice66` (new) | — | **125 PASS** |
| `slice67` | 107 PASS | **107 PASS** |
| Selftest | 51 pass, 0 fail | **51 pass, 0 fail** |
| Axe color-contrast (96 states) | 0 violations (290 incomplete) | **0 violations** (290 incomplete, 0 below threshold) |
| Day 7 screens axe (9 screens) | 0 serious | **0 serious** (same result string as Day 4 apart from LCP timing) |
| Keyboard flow | 6/6, 3★, 0 mouse | **6/6, 3★, 0 mouse** |
| Layout overflow 375 / 768 / 1440 | 0 | **0** |
| Payload compressed (landing / app) | 28 req / 191.2 KB | **28 req / 191.2 KB** |
| Payload plain | 28 req / 600.7 KB | **28 req / 600.7 KB** |
| Controls signatures | — | **identical to Day 4** (`controls.txt`, `controls.json`) |
| 72 audit screenshots | — | **72 ok, listing identical to Day 4** |

## Screenshots
Full-page, in this folder: `story-backend-caching-{1440,375}.png`, `story-frontend-fsd-07-01-{1440,375}.png`.

Seen: both story pages follow the concept-page style (paper background, ink-bordered cards, Bricolage headings). The breadcrumb, problem box, beat cards, dashed yellow pause box, scoreboard and kya-seekha tables, green answer box and the three buttons at the bottom all render. Bold terms show in bold; "ek in-memory cache" reads naturally. At 1440 the layout is clean. At 375 there is no horizontal overflow; the first pass broke table words mid-word ("bug", "isolation") because cells used `overflow-wrap:anywhere`, so cells now use `break-word` and words stay whole. At 375 the three bottom buttons stack.

## Day 6 follow-ups (not changed today)
- "Open in SysDraw" still points to `/?app=1#learn=<track>`, which opens the canvas on the backend track instead of the study guide (`?app=1` skips the landing, where `#learn=` is handled).
- On the `/learn/` index at 375 px, "65 topics" wraps so "topics" drops to its own line.

`onboarding.png` clean; content JSON and the untracked audit and ebook-preview files untouched. No storage change (`PKEY` `profile.v1`, `SCHEMA_VERSION` 1).
