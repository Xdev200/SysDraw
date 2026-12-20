# Week 5 design · technical, SEO and accessibility

Base `6500ff5`. Open items: W5-11 (Day 2), W5-10 (Day 3), W5-6 (Days 4–5). The other eight shipped in Week 1 (see `OVERLAP.md`).

## Storage and compatibility
- No storage key or schema change. `PKEY` stays `profile.v1`; `SCHEMA_VERSION` stays 1.
- W5-11 keeps `pro`, `plan` and `license` in `defProfile()` (`js/game.js:59`). `validateProfile` copies known keys through, so a saved profile that has them keeps them byte for byte after the next save. Removing them from `defProfile` would move them to "unknown keys" (still kept) but change nothing useful, so they stay.
- W5-10 and W5-6 add no storage.

## W5-11 · dead Pro code (Day 2)
Goal: no pricing, checkout or license code in the shipped bundle, Pro stays off, saved profiles unchanged, selftest still passes.

Footprint today:
| Where | What | Action |
|---|---|---|
| `js/app.js:410-420` | `showPricing(reason)` pricing modal (plans, comparison table, license input) | Delete body. Keep `function showPricing(){}` as an empty stub, because 8 call sites reference it (lines 223, 237, 254, 260, 367, 419, 435, 445) and 3 e2e slices call it as a hook (`slice43:44`, `slice47:53`, `slice49:52`, selftest `js/app.js:488`). Alternative: keep the stub and update nothing. |
| `js/app.js:421-423` | `checkout(plan)`, `applyLicense()` | Delete (only called from the pricing modal). |
| `js/app.js:454` | checkout return `?license=KEY` | Delete. |
| `js/app.js:461` | `#show=pricing` screenshot route calls `showPricing` | Keep route; stub makes it a no-op. |
| `js/app.js:456` | `window.SysDraw.activateLicense` export | Keep export name pointing at a stub that returns `false`, or drop it; `slice2:9` calls `activateLicense`, so keep the function. |
| `js/game.js:154-161` | `licChecksum`, `validLicenseFormat`, `activateLicense`, `deactivatePro` | Keep `activateLicense` as `async ()=>false` and `validLicenseFormat` only if selftest keeps its check; otherwise delete `licChecksum`, `deactivatePro` (called only from the pricing modal, `js/app.js:419`). |
| `js/config.js:19-44` | `CURRENCY`, `PRICING`, `PRO_FEATURES`, `PAYMENT`, `LICENSE` | Delete. Keep `PRO_ENABLED:false` and `FREE` (used by hint and model-answer gates). |
| `css/app.css:66-72` | `.plans`, `.plan`, `.price`, `.cmp`, `.lic` | Delete, but keep `.form input,.form textarea` from line 73 (custom-scenario form, `js/app.js:437`). |
| `index.html:4,13` | hidden `#proTag`, `#goPro` | Delete both plus their lines in `updateHeader` (`js/app.js:284`) and `$('#{goPro}').onclick` (`js/app.js:445`); update selftest/`slice2` checks that look for `#goPro` to assert it is absent. |
| `js/app.js:223` | "Unlock with Pro" button (`showPricing('Model answers')`) | Unreachable while `isPro()` is true; leave the branch, it costs little, or drop the button. |

Keep: `isPro()`, `proLocked()`, `isFreeScenario`, `data-pro` lock marks, `CONFIG.FREE`. They define "everything unlocked" while Pro is off.

```ts
// js/app.js after Day 2
function showPricing(_reason?: string): void;      // empty stub kept for call sites and test hooks
// js/game.js
async function activateLicense(_k: string): Promise<false>;  // Pro is off; kept for slice2 and SysDraw export
```

Tests to update in the same commit: selftest `js/app.js:487-488`, `slice2.js:4,8,9`, and add `tests/w5-11-pro-cleanup.test.js` (no `PRICING`/`PAYMENT`/`LICENSE` in config, no `.plans`/`.cmp` in CSS, `pro/plan/license` still in `defProfile`, a saved profile with `pro:true, license:'X'` round-trips unchanged).

Risk: low. Nothing user-visible changes while `PRO_ENABLED:false`.

## W5-10 · inline handlers → delegated listeners, strict `script-src` (Day 3)
Count at HEAD: **52** inline attributes = 49 `onclick` + 1 `oninput` (`js/guide.js:68`) + 1 `onkeydown` (`js/guide.js:58`) + 1 `ontoggle` (`js/app.js:154`). `.onclick=` property assignments (51) are fine under a strict CSP.

Approach: one delegated listener per event type on `document`, driven by `data-act` attributes. Arguments move from inline JS strings into `data-*` attributes, so no string is ever evaluated.

```ts
type Act = string;                       // e.g. "openScenario", "reader.go"
type Handler = (el: HTMLElement, ev: Event) => void;
const ACTIONS: Record<Act, Handler>;     // explicit allow-list; unknown data-act is ignored
// <button data-act="openScenario" data-id="b3">  replaces  onclick="openScenario('b3')"
document.addEventListener('click', e => { const el = (e.target as Element).closest<HTMLElement>('[data-act]'); if (el) ACTIONS[el.dataset.act!]?.(el, e); });
document.addEventListener('input',  e => { /* data-input="learnSearch" → showLearn() */ });
document.addEventListener('toggle', e => { /* <details data-toggle="learnOpen"> → setLearnOpen(this.open) */ }, true);  // toggle does not bubble
document.addEventListener('keydown', e => { /* data-keys="clickOnEnter" on .lcard */ });
```

Mapping notes:
- Multi-statement handlers become one named action: `inspectC=null;renderSide()` → `inspectBack`; `freeBuild();closeModal()` → `freeBuildClose`; `guideMod='x';showLearn()` → `guideOpen` with `data-id`; `deactivatePro();updateHeader();showPricing()` disappears with W5-11.
- `this`/`event` uses: `setLearnOpen(this.open)` reads `e.target.open`; `if(event.key==='Enter')this.click()` checks `e.key`. The `.lcard` div already has `role="button" tabindex="0"`.
- Reset progress (`js/app.js:434`, inline `confirm`) → `resetProgress` action.
- Profile "Reset progress" and the modal ✕ (`closeModal`) included.
- Handlers inside the pricing modal (`checkout`, `applyLicense`, deactivate) are gone after Day 2, so Day 3 has 49 or fewer to move.

Module layout: a small `js/actions.js` loaded before `app.js` holds the dispatcher and registers actions; or the dispatcher lives at the top of `app.js` and each file registers its own actions. Prefer `js/actions.js` only if it stays under ~1 KB compressed; otherwise keep it in `app.js`.

CSP: `script-src 'self'` in `vercel.json`. `style-src 'unsafe-inline'` stays (templates use `style=` attributes; out of scope). Update `tests/vercel-config.test.js` CSP constant.

Verification:
- Unit: no `\son[a-z]+=` attribute in `index.html` or `js/*.js`; every `data-act` value in source is a key in `ACTIONS`.
- e2e `slice65`: CSP header has no `'unsafe-inline'` in `script-src`; a `securitypolicyviolation` listener records 0 events while walking landing → campaign → scenario → Check → Learn → topic → reader (story + standard, quiz answer, reveal) → profile → reset confirm cancel → onboarding tour → custom scenario form, at 1440 and 375. Plus trusted-click checks that each former inline control still works.
- Update selectors that rely on `onclick` attributes: `tests/e2e/slice32.js:20`, `slice41.js:18`, `slice9.js:13` label, `tests/w4-3-share-card.test.js:42`.

## W5-6 · pre-rendered `/learn/<id>/` pages (Days 4–5)
Facts at HEAD:
- 215 concepts = 65 in `data/concepts.json` + 150 in `data/frontend-concepts.json`; 200 stories in `data/stories.json`.
- Every story id is a concept id. 15 frontend concepts are duplicate topics and have no own story.
- So one URL per concept cannot reach ≥415 URLs if the story is only a section of the concept page. Stories need their own URL.
- `scripts/` and `data/stories.json` are excluded from the deploy by `.vercelignore`; `scripts/build-pages.js` is a local generator and its output is committed.
- Content still names third-party products: 11 backend concepts (mostly `aliases`, e.g. "Redis"), 7 frontend concepts (titles "Design Twitter/X", "Design WhatsApp Web", …), 9 stories (e.g. "Redis", "s3"). No emoji in any of the three files.
- `vercel.json`: `cleanUrls:false`, `trailingSlash:false`, no `rewrites`. Vercel serves `learn/<id>/index.html` for `/learn/<id>/`.

URL layout (proposed):
| URL | Page | Count |
|---|---|---|
| `/` | app + landing | 1 |
| `/learn/` | index of all topics by track and category | 1 |
| `/learn/<id>/` | concept page: summary, when to use, trade-offs, related links, link to its story | 215 |
| `/learn/<id>/story/` | story page: full Hinglish story text (hook, beats, pause, scoreboard, what you learned, limits, takeaway, quick check with answer) | 200 |
| total | | **417** ≥ 415 |

Duplicate topics (`fsd-01-12` etc.) get a concept page with their angle box and a link to the canonical page; they get no story page.

```ts
type Concept = { id: string; title: string; category: string; aliases?: string[]; summary: string; whenToUse?: string;
  tradeoffs?: string[]; related?: string[]; track: 'backend' | 'frontend' };
type Story = { id: string; title: string; frame: { problem: string }; hook: string; beats: Record<string, string>;
  pause?: string; scoreboard?: [string, string, string][]; kyaSeekha?: string[][]; limits?: string; takeaway?: string;
  check?: { q: string; options: string[]; answer: number; why: string; whyNot?: string[] }; teaser?: { text: string; next: string } };
type PageOut = { path: string; html: string };   // path relative to repo root, e.g. "learn/caching/index.html"

function loadConcepts(): Concept[];             // reads both JSON files, never writes them
function loadStories(): Story[];
function displayTitle(c: Concept): string;      // brand-free title (see names below)
function renderConcept(c: Concept, story?: Story, dup?: Overlap): PageOut;
function renderStory(s: Story, c: Concept): PageOut;
function renderIndex(all: Concept[]): PageOut;
function renderSitemap(paths: string[]): string;
function writeAll(pages: PageOut[]): void;      // removes stale learn/**/index.html it generated before rewriting
```

Page content and style:
- Plain HTML, no JavaScript, so the strict `script-src` from Day 3 holds. One stylesheet `learn/learn.css` using `css/tokens.css` variables (Chai Stall Blueprint: paper background, ink borders, Bricolage Grotesque headings, self-hosted fonts).
- Each page: `<title>`, meta description, canonical `https://sysdraw-pink.vercel.app/learn/<id>/`, OG/Twitter tags pointing at `/og.png`, breadcrumb to `/learn/` and `/`.
- Calls to action link into the app: "Open in SysDraw" → `/?app=1#learn=<track>` (existing hash route, `js/landing.js:52`); "Practise on the canvas" → `/?app=1`. A per-topic deep link does not exist today; adding `?topic=<id>` is optional and only if it stays tiny.
- Story text: render `**bold**` markers as `<strong>`; escape all content.
- Quick check shows the question, options and the answer with its explanation (static, crawlable).

Third-party names: the JSON files are read-only, so the generator maps names at render time with a small table (e.g. "Redis" → "an in-memory cache", "Design Twitter/X" → "Design a Home Timeline", aliases that are brand names dropped). A unit test runs the W3-2b C7 regex over every generated page and fails on any hit. Alternative: publish the text verbatim. That conflicts with the standing "no third-party names" rule, so the default is to map.

Output size: ~417 HTML files. Estimate 6–12 KB each ≈ 3–5 MB in the repo, none of it loaded by the SPA, so the app payload stays 28 requests. Pages are committed; generated files carry a "Generated by scripts/build-pages.js" comment.

Sitemap and robots: `sitemap.xml` lists `/`, `/learn/`, 215 concept pages and 200 story pages (417 `<loc>`). `robots.txt` unchanged (already points at the sitemap). `tests/seo.test.js` currently requires every listed URL to exist as a file; `learn/<id>/` maps to `learn/<id>/index.html`, so the test needs that mapping.

Deploy checks: `learn/` must not match any `.vercelignore` rule (`*.png` does not affect HTML/CSS). `tests/e2e/serve.js` already serves `dir/` → `dir/index.html`. e2e `slice66`: `/sitemap.xml` 200 with ≥415 URLs; every sitemap URL returns 200; raw story page has >300 words; concept page has canonical and a link to `/?app=1`; no CSP violation; no overflow at 375; axe 0 serious on a concept, a story and the index.

```mermaid
flowchart LR
  A[data/concepts.json 65] --> G[scripts/build-pages.js]
  B[data/frontend-concepts.json 150] --> G
  C[data/stories.json 200] --> G
  D[data/topic-overlap.json 15] --> G
  G --> L[learn/index.html + learn/id/index.html x215]
  G --> S[learn/id/story/index.html x200]
  G --> M[sitemap.xml 417 URLs]
```
