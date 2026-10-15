# SysDraw

**Learn system design by building it.** Drag real infrastructure components onto a canvas, wire them together, and get graded on story-driven scenarios, from "your blog's first visitor" to "us-east-1 is down."

No build step and no server. Open `index.html` in any modern browser and it works offline.

![SysDraw](screenshot.png)

## Features

### Editor
- 19 components with hand-drawn 3D SVG icons: Client, Mobile App, DNS, CDN, Load Balancer, API Gateway, Web/App Server, Microservice, Cache (Redis), SQL DB, NoSQL DB, Read Replica, Message Queue (Kafka), Object Storage (S3), Search (Elasticsearch), Worker, Rate Limiter, Auth Service, Monitoring.
- Drag components onto the canvas. Drag from the blue port to another node to connect them. Press Delete to remove the selection. Drag the background to pan.
- **Inspect** tab: what each component is, when to use it, and its trade-offs.
- **Simulate**: request dots flow along your arrows.
- **Save / Load** (per scenario, in localStorage) and **Export JSON**. **Export PNG** requires Pro.

### Campaign: 19 scenarios in 4 tiers
| Tier | Scenarios |
|---|---|
| Beginner | Hello Production · The Viral Tweet · The Slow Homepage · Photo Sharing MVP · URL Shortener |
| Intermediate | 🚨 Signup Is Slow · Public API Under Attack · Twitter Timeline · Real-time Chat · 🚨 DB Down at 3 AM |
| Advanced | Black Friday Flash Sale · Video Streaming · Search Everything · Breaking the Monolith · 🚨 Celebrity Fan-out |
| Expert | Going Global (2nd region) · Ride Hailing · Payments at Scale · 🚨 Region Outage |

Each scenario has:
- a narrative brief
- targets: QPS, latency, read/write ratio, availability
- requirements, plus required and forbidden components
- rule-based grading: 1★ at 60%, 2★ at 80%, 3★ at 100% of checks passed
- per-check hints
- a model-answer explanation, shown after you solve it

🚨 **Incident** scenarios start with a pre-built broken design that you have to fix.

![Campaign](campaign.png)

### Gamification
- **XP:** each tier has a base (100 / 200 / 350 / 500), scaled by stars. You get +25% for 3 stars and +30 for using no hints. Replays only award the improvement over your best, so XP can't be farmed.
- **Levels:** Intern → Junior Engineer → Senior Engineer → Staff Engineer → Principal Architect. A level-up toast and confetti play when you rank up.
- **Daily streak 🔥** and a **daily challenge** that awards +75 XP. The challenge is picked deterministically from the date.
- **18 achievements** with unlock toasts.
- **Progress map:** scenarios unlock one after another. A new tier opens once 60% of the previous tier is solved.
- **Profile panel:** stats, level track and badge grid. Everything persists in `localStorage`.

### Free vs Pro (monetization scaffolding)
| | Free | Pro |
|---|---|---|
| Scenarios | Beginner + 2 Intermediate | All 19 |
| Hints | 3 / day | Unlimited |
| Model answers | Beginner | All |
| Export PNG, custom scenarios | — | ✅ |

The upgrade modal has Monthly, Yearly and Lifetime plans, a comparison table and license-key activation. All prices, limits and checkout links are constants in **`js/config.js`**. See **[MONETIZATION.md](MONETIZATION.md)**.

![Pricing](pricing.png)

## Files
```
index.html          markup and script includes
css/app.css         dark UI styles
js/config.js        pricing, free-tier limits, payment/license config  ← edit this
js/icons.js         3D SVG icon generator
js/components.js    component catalog (descriptions and trade-offs)
js/scenarios.js     rule engine and the 19 campaign scenarios
js/game.js          XP, levels, streaks, achievements, access control, license
js/app.js           canvas editor, side panel, modals, dev hooks
```

## Adding a scenario
Append an object to `SCENARIOS` in `js/scenarios.js`:
```js
{id:'a6',tier:'Advanced',title:'...',type:'build'|'incident',pro:true,
 brief:'story...',stats:{QPS:'..',Latency:'..',ReadWrite:'..',Availability:'..'},
 reqs:['...'],required:['cache'],forbidden:[['server','why']],
 rules:['entry','scale','cache','conn'],   // keys of RL
 start:layout([...nodes],[...edges]),      // incidents only
 model:'explanation'}
```
Pro users can also create custom scenarios in the UI (☰ File → Custom scenario).

## Testing / dev hooks
- `index.html#selftest` runs a 23-check smoke test: unlocking, grading, XP math, anti-farming, achievements, persistence, incidents, licensing and Pro gating. The result goes to `document.title` and a `<pre id="selftest">` element.
  ```
  google-chrome --headless=new --virtual-time-budget=3000 --dump-dom "file://$PWD/index.html#selftest" | grep -A30 selftest
  ```
- `#show=demo|campaign|pricing|profile` seeds demo progress and opens that view. These hooks are used for the screenshots. ⚠️ They clear localStorage.
- `window.SysDraw` exposes `openScenario`, `addNode`, `connect`, `check`, `graph` and `profile`.
