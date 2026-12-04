# SysDraw

**Learn system design by building it.** Two tracks — Backend and Frontend — share one canvas. Drag real components, wire them together, and get graded on story-driven scenarios.

No build step and no server. Open `index.html` in any modern browser and it works offline, or serve the folder as a static site (see *Deploying*).

![SysDraw](screenshot.png)

## MVP status
| Area | State |
|---|---|
| Playable scenarios | **Two tracks**, switched from the top bar and remembered. **Backend** still has **20** live scenarios (Beginner 6 / Intermediate 8 / Advanced 6; Expert *Coming soon*). **Frontend** has **15** live scenarios (5 per live tier) from the Frontend System Design syllabus. Shared XP across tracks; Backend alone still reaches Principal Architect (max 5,978; plus 4,515 on Frontend) |
| Paid tier | **Off** (`CONFIG.PRO_ENABLED=false`). No pricing, upgrade buttons, locks or license entry; hints, model answers, PNG export and custom scenarios are free |
| Concept library | **215** concept cards: 65 backend (`data/concepts.json`) plus 150 frontend topics (`data/frontend-concepts.json`). 📚 Learn opens the frontend's 10-module roadmap (searchable). All 19 backend components are mapped; most frontend blocks are too |
| Affiliates | Off: `AFFILIATES:[]`, so no affiliate block renders. Add real partners in `js/config.js` when they exist |
| Analytics | `track()` hook wired, no-op by default (`CONFIG.ANALYTICS.handler=null`) |

## Features

### Tracks
- A **Backend | Frontend** switch in the header. Each track has its own palette, campaign, and track-scoped badges. XP, levels, and streaks are shared. The choice is saved in `localStorage`.
- 📚 **Learn** on the Frontend track shows the 10 modules in roadmap order (150 topics, searchable). Click a topic for its card.

![Frontend](frontend.png)

### Editor
- **Backend palette:** 19 components with hand-drawn 3D SVG icons: Client, Mobile App, DNS, CDN, Load Balancer, API Gateway, Web/App Server, Microservice, Cache (Redis), SQL DB, NoSQL DB, Read Replica, Message Queue (Kafka), Object Storage (S3), Search (Elasticsearch), Worker, Rate Limiter, Auth Service, Monitoring.
- **Frontend palette:** 30 building blocks in 9 categories (Client, State & data, Edge & delivery, API, Realtime, Media, Security, Platform, Observability), each with a matching isometric icon. Examples: Browser / Client, Service Worker, State Store, BFF, WebSocket Server, Image CDN, Upload Service, Video Streaming.
- The **scenario / inspect panel is on the left** (the reading side) and the **component palette is on the right**, on both tracks.
- **Placing and connecting:** drag a palette item onto the canvas. Drag a node to move it. Drag from a node's blue port onto another node to connect them (Esc cancels).
- **Selecting and deleting:** click a node or arrow, then press Delete or Backspace.
- **Panning:** drag the empty background.
- **Undo / redo:** ↶ Undo and ↷ Redo buttons on the canvas, Ctrl/⌘+Z, Shift+Ctrl/⌘+Z or Ctrl+Y. Covers add, connect, move, delete, Clear, Reset, Load and Import (100 steps per scenario).
- **Autosave:** every edit is saved to this browser about 0.4 s later (`draft.<scenario>`) and restored on reload. File → Save is a separate checkpoint that 📂 Load restores.
- **Inspect:** click a component (without dragging) to see its concept card: summary, when to use it, pros and cons, and related concepts you can click through. Components with no matching concept fall back to their built-in description.
- **Simulate:** request dots flow along your arrows.
- **File menu:**
  - Save / Load (per scenario, in localStorage)
  - Reset scenario and Clear canvas (both ask first; the canvas change can be undone)
  - **Import JSON**, with validation; dropping a `.json` file onto the canvas also works
  - Export JSON / Export PNG
  - Custom scenario
  - Show tutorial

### Scenarios
- Each scenario has:
  - a narrative brief
  - targets: QPS, latency, read/write ratio, availability
  - requirements, plus required and forbidden components
  - a 📚 **Learn first** panel listing 2–3 concepts to read before you start
- **Grading:** rule-based. 1★ at 60%, 2★ at 80%, 3★ at 100% of checks passed. Caps: a missing required component ("Uses X") caps the result at 0★; components outside the scenario's `allow` list (required + reference solution + starting design, plus DNS/Monitoring on backend and DNS/CDN/Error Tracking on frontend) or arrows pointing upstream (into a client, or out of a data store) cap it at 1★.
- **Hints:** 💡 Hint reveals the next failing check. Revealed hints stay in the panel and survive a re-Check.
- **Model answer:** shown after you solve the scenario.
- 🚨 **Incident** scenarios start from a broken design that you fix.
- Frontend scenarios use frontend-shaped targets (LCP, INP, CLS, bundle, offline) and graph rules such as “CDN in front of assets”, “Service Worker for offline”, “BFF between the UI and services”, “State Store for shared state”, “cache on the typeahead path”, and “WebSocket for realtime”.

![Campaign](campaign.png)

### Gamification
- **XP:** tier base × stars, +25% for 3 stars, +30 for using no hints. Replays only award the improvement over your best.
- **Levels:** Intern → Junior → Senior → Staff → Principal Architect.
- **Daily:** a streak and a daily challenge (+75 XP). The daily pick comes from the current track.
- **Badges:** 23 visible achievements. Backend: 🔐 Gatekeeper and 🔎 Search Party, plus the existing tier badges (scoped to the Backend campaign). Frontend: Frontend Graduate / Interface Practitioner / Interface Architect (tier sweeps), 📡 Live Wire (realtime scenarios), and 🎬 Showtime (media scenarios). Shared badges (first solve, 3★, streaks, Star Collector, …) count work on either track. Grand Architect (Expert isn't live) and Supporter (Pro is off) are hidden.
- **Profile panel:** your stats, level and badges.
- **Onboarding:** first-run coach marks (drag → connect → check). They advance when you do the real action, can be dismissed, are remembered, and can be replayed from File → Show tutorial.

![Onboarding](onboarding.png)

## Configuration (`js/config.js`)
| Key | Default | Purpose |
|---|---|---|
| `PRO_ENABLED` | `false` | Master switch for the paid tier (see [MONETIZATION.md](MONETIZATION.md)). `pricing.png` shows the modal when it's on |
| `LIVE_TIERS` | `['Beginner','Intermediate','Advanced']` | Which tiers are playable; the others show as *Coming soon* |
| `AFFILIATES` | `[]` | `[{name, url, blurb}]`, https only. Empty renders nothing. Rendered with an **Affiliate link** disclosure on scenario results and in Learn first |
| `ANALYTICS.handler` | `null` | `(event, props) => {}` receives `scenario_start`, `scenario_complete`, `affiliate_click`, `onboarding_done` |
| `PRICING`, `FREE`, `PAYMENT`, `LICENSE` | — | Only used when `PRO_ENABLED` is true |

## Concepts
- Backend: `data/concepts.json` is the source of truth. Each concept has: `{id, title, category, aliases[], summary, whenToUse, tradeoffs['Pro: …'|'Con: …'], related[], references[]}`.
- Frontend: `data/frontend-syllabus.json` is the source. `scripts/build-frontend-concepts.js` writes `data/frontend-concepts.json|.js` (`window.SYSDRAW_FRONTEND_CONCEPTS`). Topic ids become `fsd-07-01` etc. Trade-offs are kept as prose (shown as “Trade-offs”). Related topics are the other items in the same module. **No reference URLs are invented.**
- `file://` blocks `fetch`, so regenerate the loader files after you edit the JSON:
  ```
  node scripts/build-concepts.js [path/to/new/concepts.json]                 # backend
  node scripts/build-frontend-concepts.js [path/to/frontend-syllabus.json]   # frontend
  ```
- `js/concepts.js` ingests both libraries, maps components to concept ids, splits Pro/Con, and turns `references` into https-only links. Over http, missing generated files are fetched as JSON.
- Scenarios point to concepts with `learn: {concepts:[ids], links:[{label,url}]}`. Links are empty for now.

![Frontend Learn](frontend-learn.png)

## Files
```
index.html               markup and script includes (classic scripts, works from file://)
css/app.css              styles
js/config.js             feature flags, affiliates, analytics, (dormant) pricing  ← edit this
js/icons.js, js/frontend-icons.js     3D SVG icons (backend + 30 frontend)
js/components.js, js/frontend-components.js  palettes
js/concepts.js           concept loader + component maps
js/analytics.js          track() hook
js/scenarios.js          rule engine + 24 backend scenarios (20 live)
js/frontend-scenarios.js 15 frontend scenarios (all live) + reference graphs
js/tracks.js             Backend / Frontend switch
js/game.js               storage namespaces, XP, levels, streaks, badges, access control
js/onboarding.js         first-run coach marks
js/app.js                editor, side panel, Learn, modals, import/export, dev hooks
data/concepts.json|.js   backend concept data (.js is generated)
data/frontend-syllabus.json, data/frontend-concepts.json|.js
data/stories.json|.js    Hinglish stories (.js is generated)
ebook/SysDraw-Learning-Guide.pdf  compiled learning guide (regenerated; not deployed)
scripts/build-concepts.js, scripts/build-frontend-concepts.js, scripts/build-stories.js, scripts/build-ebook.js
tests/e2e/               Puppeteer tests + serve.js (Vercel-like static server) (dev only)
vercel.json, .vercelignore  static deploy config
NOTES-MVP.md             module and data-shape notes for the MVP
```

## Deploying (Vercel, static)
- Nothing to build: no root `package.json`, so Vercel serves the repo root as static files (`vercel.json` sets `framework: null`, `outputDirectory: "."`).
- `vercel.json` adds security headers and a CSP. It allows inline scripts/styles (the UI uses inline handlers) and `data:`/`blob:` images (PNG export); `connect-src 'self'` must be widened if you point `ANALYTICS.handler` at a third-party endpoint.
- `.vercelignore` keeps `tests/`, `scripts/`, `ebook/`, the docs and screenshots out of the upload.
- Preview locally the way Vercel will serve it: `node tests/e2e/serve.js 3000` → http://localhost:3000.
- Deploy when ready with `vercel` (preview) / `vercel --prod`. Not deployed yet.

## Testing
- **End-to-end:** `tests/e2e/` drives the real UI with mouse events in headless Chrome: palette drag, node drag, port-to-node connect, select + Delete, pan, Check, hints, solving scenarios (every live backend and frontend scenario is checked as 3★-solvable; Search, Auth, and three frontend scenarios are solved by mouse), track switching, Learn search, XP reachability, import, onboarding, concepts, affiliates, analytics, and serving over http under the production CSP. There are 163 checks across 11 files.
  ```
  cd tests/e2e && npm install && npm test        # CHROME=/path/to/chrome to override
  ```
- **In-app smoke test:** open `index.html#selftest`. The result goes to `document.title`.
- **Dev routes:** `#show=demo|campaign|pricing|profile|frontend|learn` seed demo progress (or open the frontend canvas / Learn view) for screenshots. These test routes use a separate localStorage namespace (`sysdraw-test.`), so they never touch real progress (`sysdraw.`).

## Hinglish stories (pilot)

Topics open in a full-screen reader with a **Standard | Hinglish Story** switch (choice saved as `readMode`). Stories live in `data/stories.json`; run `node scripts/build-stories.js` to validate them and regenerate `data/stories.js`. Writing rules, template and cast: [STORY-GUIDE.md](STORY-GUIDE.md). Stories use format v2 (Problem/Idea frame, Symptom → Measure → Cause → Fix → Trade-off beats, a Pause box that hides the Fix until "Fix dikhao", a before/after scoreboard and diagram, and a why-not line per wrong quick-check option). Topics without a story show a three-line mini-analogy from `data/mini-analogies.json`. Runnable JavaScript snippets live in `data/snippets.json` (built into `data/snippets.js`); `node tests/snippets.test.js` runs each one in Node and checks its output.

![Story reader](story-reader.png)

## Learning guide (ebook)

A printable 6×9 in PDF compiles every concept card, every Hinglish story written so far, and every practice problem, reading the same `data/` and campaign files the app uses (no parallel copy).

```
node scripts/build-ebook.js
```

Writes `ebook/SysDraw-Learning-Guide.pdf`. Rebuild weekly as new stories land. The file is kept out of the Vercel deploy (see `.vercelignore`). Needs the Puppeteer install under `tests/e2e/` and Chrome (`CHROME=/path/to/chrome` to override).

Build notes (kept out of the book itself):

- The definitions and stories in the PDF are the same ones the site serves, not a parallel copy. The build runs `scripts/build-stories.js` first and reads the generated `data/stories.js`, so quick-check option order (shuffled deterministically by story id, `scripts/lib/quiz.js`) is identical in the app and the PDF.
- Frontend cards get When to use, Pro/Con trade-offs and 3-5 curated related topics from `data/enrich/fe-*.json` (merged by `scripts/build-frontend-concepts.js`). Topics covered in both tracks are listed in `data/topic-overlap.json`: the duplicate prints an angle box and a page reference to the canonical card.
- Practice hints are the `tips` arrays on each scenario (`js/scenarios.js`, `js/frontend-scenarios.js`) and `hints` on the interview prompts in `data/frontend-syllabus.json`.
- Table of contents: the interior is rendered, the page of every TOC target and cross-reference is read from the PDF's named destinations (`scripts/ebook-dests.py`), and it is re-rendered until every printed number matches. The build then fails if any TOC number, cross-reference or TOC heading does not match its page.
- Layout checks (`scripts/lib/ebook-checks.js`): the build fails on any page that ends in a heading, kicker, badge or section label, and on any page with fewer than 15 words (except the half-title). `ebook/build/report.json` has the counts.
