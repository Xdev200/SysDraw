# Pass 2 · Week 3 · Day 1 design sketch (written before the code)

Week 3 is "Language and storytelling" (`audit/10-roadmap.md`, W3-1 to W3-8). Day 1 checks what earlier weeks already shipped (`OVERLAP.md`), saves a baseline, and ships what is left of **W3-1** and **W3-7**.

Branch `audit-pass2/week3` from `441c200` (same tree as production main `1e22cf0`).

## Day 1 items

### W3-1 accuracy A1–A4: already shipped
`665ade0` (Week 1 Day 3) made all four changes and added slice22. Day 1 verifies rather than re-ships:
- slice22 on HEAD, including "Server → Replica alone fails 'Database has a replica / failover copy'".
- slice18: all 39 reference solutions (24 in `tests/e2e/solutions.js`, 15 frontend in `FRONTEND_SOLUTIONS`) grade 3★.

### W3-7 landing demo claims
Problem today: the demo check list shows measured-looking numbers that nothing measured: fix "p99 < 25ms" and "Scale: 100K RPS", problem "p99 840ms". The "Get feedback" mini card lower on the landing repeats "p99 < 25ms".

Decision: replace with qualitative checks (the roadmap's first option, and microcopy #19's style). No "illustrative" labels, because a label on a 13 px check chip is easy to miss and adds a word that teaches nothing.

| State | Before | After |
|---|---|---|
| problem | p99 840ms | Slow responses under load |
| fix | p99 < 25ms | Fast reads: cache serves hot data |
| fix | Scale: 100K RPS | Scales out: add servers behind the load balancer |
| mini card | p99 < 25ms | Fast reads from cache |

"SPOF on one server" and "Scale: 1 instance" stay for now: the first is microcopy #19 (W3-4), the second counts the one server drawn in the picture rather than claiming a measurement.

Risk: longer chip text. The chips are a 2-column grid at desktop and 1 column at ≤mobile (`landing.css` `.lchecks`). The new text must wrap inside the chip, not overflow, and must not change node labels (slice50 guards nodes; slice52 checks chip text stays inside its chip).

## Data shapes for later days (sketched now, not built)

### W3-3 `storyId`
```ts
type Scenario = {
  id: string;            // unchanged; saved designs and progress key on it
  title: string; brief: string;
  learn?: { concepts: string[]; links: unknown[] };
  storyId?: string;      // NEW: a story id from data/story-index.js (stories are keyed by concept id)
  castIntro?: string;    // NEW: one line, cast only (Riya at Kulhad Labs, Naina di, Bablu bhaiya, Raju)
  brief_hi?: BriefHi;    // NEW, W3-6
}
```
- Resolution order: `storyId` if set → first `learn.concepts` entry that has a story → none. e1–e4 have no `learn`, so they need an explicit `storyId`.
- Stories load lazily (W5-5), so the link checks `SYSDRAW_STORY_INDEX.ids`, which is eager, and opens the reader with `openReader(storyId,'story')`.
- Acceptance: all 39 resolve a story; the link opens the reader.

### W3-6 `brief_hi`
```ts
type BriefHi = string;   // Hinglish brief, same meaning as `brief`, rendered with lang="hi-Latn"
type BriefLang = 'standard' | 'hi';   // STORE key 'ui.briefLang', default 'standard'
```
- Reader story blocks get `lang="hi-Latn"`; Standard blocks keep `en`.
- The switch sits next to the brief and reuses the reader's tab look; missing `brief_hi` hides the switch.

### W3-2 rename map (proposal; titles and labels only, ids never change)
Scenario ids (`b2`, `i3`, …) and component type ids (`cache`, `s3`, …) are stored in saved designs, drafts, progress and custom scenarios, so they stay as they are. Only display strings change, so no migration is needed. Custom scenarios written by users are not touched.

| id | Now | Proposed |
|---|---|---|
| b2 | The Viral Tweet ("tweeted") | The Viral Post ("posted about") |
| b5 | brief "Build bit.ly." | "Build a URL shortener for Kulhad Labs." |
| i1 | "PagerDuty: signup p99…" | "On-call alert: signup p99…" |
| i3 | Twitter Home Timeline ("tweet") | Kulhad Feed: Home Timeline ("post") |
| i4 | "Build WhatsApp-lite" | "Build a chat app for Kulhad Labs" |
| i6 | "Google-style suggestions" | "search-engine-style suggestions" |
| a1 | Black Friday Flash Sale | Kulhad Labs Flash Sale |
| a2 | "Launch a YouTube competitor" | "Launch a video platform" |
| a6 | "(Okta, Google Workspace)" | "(their company identity provider)" |
| e1 | "us-east"; Spanner/CockroachDB/DynamoDB in model | "the home region"; "a globally distributed SQL store" |
| e2 | "Build Uber for 20 cities" | "Build ride hailing for 20 cities" |
| e4 | "us-east-1 is down" | "The main cloud region is down" |
| fb4 | "feel like Google" | "feel instant" |
| fi1 | Instagram-style Feed | Kulhad Feed: Photo Stream |
| fi2 | Home Timeline (Twitter/X) | Kulhad Feed: Home Timeline (Frontend) |
| fi3 | "WhatsApp-style web chat" | "web chat" |
| fa1 | YouTube Watch Page | Video Watch Page |
| fa2 | Netflix-style Browse | Streaming Browse Page |

Component labels (parenthetical product names are stripped by `cname()` already on the canvas, but show in the palette and Inspect):

| type | Now | Proposed |
|---|---|---|
| cache | Cache (Redis) | In-memory Cache |
| s3 | Object Storage (S3) | Object Storage |
| search | Search (Elasticsearch) | Search Index |
| sql / nosql | descriptions name Postgres/MySQL, Cassandra/DynamoDB | "Relational DB with ACID…", "Key-value / wide-column / document store" |
| rl | hint names Redis | "shared in-memory counters" |

Also: `RL` hints that say "Cache (Redis)" / "Object Storage (S3)"; tips and models that name Redis, Kafka, Cassandra; landing demo node "Redis Cache" → "In-memory Cache"; `data/concepts.json` dns example "netflix.com" → a neutral example (concept text is the dictionary bot's, so flag it rather than edit).

Guard: a unit test with the C7 name list over scenario, component and landing text, rendered and source. Ebook: the next rebuild picks up the new strings; W3-2 must land before that rebuild (weekly routine, Mondays) and before W5-6 pre-rendered pages.
