# Week 5 Day 6 follow-ups: "Open in SysDraw" link and index count wrap

Branch `audit-pass2/week5`, base `6ec52d1` (Day 5). Local commit only; nothing pushed, merged or deployed.

## Changed
| File | Change |
|---|---|
| `scripts/build-pages.js` | "Open in SysDraw" links to `/#learn=<track>` instead of `/?app=1#learn=<track>` (concept pages via `ctas()`, story pages). "Practise on the canvas" stays `/?app=1`. `.count` gets `white-space:nowrap`. |
| `learn/**/index.html` (416) | Regenerated: only the "Open in SysDraw" href changed (417 links). |
| `learn/learn.css` | Regenerated: `.count{...;white-space:nowrap}`. |
| `tests/w5-6-learn-pages.test.js` | Link assertions updated to `/#learn=<track>`; 2 new tests (story-page links and no `?app=1#learn=` anywhere; nowrap on `.count`). 22 -> 24 tests. |
| `tests/e2e/slice67.js` | CTA check expects `/#learn=<track>` for the page's track. The old "opens the app" follow-up is replaced by clicks on "Open in SysDraw" from `/learn/caching/` (backend) and `/learn/fsd-07-01/` (frontend) at 1440 and 375, checking the URL, the landing, the study-guide modal title and the track. At 1440 it also sets up a returning user (`/?app=1` -> `ui.view=app`, plain `/` shows the canvas), then follows the link from both story pages; checks "Practise on the canvas" opens the canvas. At 375 it checks both index counts sit on one line. 107 -> 126 checks. |

Not changed: app JS, `data/*.json`, TypeScript mentions (4 pages before and after), `sitemap.xml`.

## Link check in Chrome (headless, via serve.js)
| From | User | Landed on | Result |
|---|---|---|---|
| /learn/caching/ | new | /#learn=backend | landing + "Learn Backend System Design" |
| /learn/fsd-07-01/ | new | /#learn=frontend | landing + "Learn Frontend System Design" |
| /learn/caching/story/ | returning, ui.view=app (plain / shows the canvas) | /#learn=backend | landing + backend study guide |
| /learn/fsd-07-01/story/ | returning, ui.view=app | /#learn=frontend | landing + frontend study guide |
| /learn/ (375) | new | /#learn=backend | landing + backend study guide |

No console or page errors. App JS already lets `#learn=` override the remembered view (`remembered()` in `js/landing.js`), so no app change was needed.

## Count wrap at 375 px
Before: "Backend system design 65" on line 1, "topics" on line 2 (`index-375-backend-heading-before.png`). After: "Backend system design" on line 1, "65 topics" together on line 2; same for "150 topics". No horizontal overflow (scrollWidth 375). At 1440 the count stays beside the heading as before.

## Gates vs Day 5
| Gate | Day 5 | Day 6 |
|---|---|---|
| Unit | 428/428 | 430/430 |
| e2e | 2,346 PASS, 67 slices | 2,365 PASS, 67 slices, ALL PASS (slice66 125, slice67 126) |
| Selftest | 51/0 | 51/0 |
| Axe contrast | 0/96 | 0/96 |
| Payload | 28 req / 191.2 KB | 28 req / 191.2 KB |
| Snippets / story-lint | PASS | PASS (15 snippets, 22 cases) |
| Controls / 72 shots | - | identical to Day 5 |

`onboarding.png` clean; untracked audit and ebook-preview files untouched. No storage change (PKEY `profile.v1`, SCHEMA_VERSION 1).
