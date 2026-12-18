# Pass 2 · Week 3 · Day 3 design sketch (W3-2b, written before the code)

Branch `audit-pass2/week3` from `57f5e4f`. The user approved the W3-2 rename map in `audit/pass2/w3day1/DESIGN.md` as proposed.

## Rules
- Only display strings change. All 39 scenario ids and all 49 component type ids stay, so saved designs, drafts, progress and custom scenarios load unchanged. No migration.
- Name list: the Day 2 C7 regex (C7 names plus Okta, APNs/FCM, PS6, Facebook, Amazon, AWS).
- `data/concepts.json`, `data/frontend-concepts.*` and `data/frontend-syllabus.json` are study-guide content owned by System_Design_Dictionary. Not edited.

## Shared `RL` rule hints (`js/scenarios.js`)

| rule | Field | Before | After |
|---|---|---|---|
| cache | hint | Connect Server → Cache (Redis) | Connect Server → In-memory Cache |
| cdnOrigin | hint | Connect CDN → Object Storage (S3). | Connect CDN → Object Storage. |
| s3 | hint | write blobs to Object Storage (S3). | write blobs to Object Storage. |
| rlstore | label | Limiter counters shared in Redis | Limiter counters shared in a cache |
| rlstore | hint | Connect Rate Limiter → Cache (Redis) for a shared token bucket. | Connect Rate Limiter → In-memory Cache for a shared token bucket. |
| nosql | hint | (messages, tweets, locations) … NoSQL store like Cassandra/DynamoDB. | (messages, posts, locations) … horizontally-scaled NoSQL store. |
| search | hint | Add Search (Elasticsearch) and feed it | Add a Search Index and feed it |
| sessionCache | hint | Store sessions/tokens in Redis with a TTL: connect Auth Service → Cache (Redis). | Store sessions/tokens in the cache with a TTL: connect Auth Service → In-memory Cache. |
| searchRead | hint | Searches should hit Elasticsearch, not the database. Connect Server → Search (Elasticsearch). | Searches should hit the search index, not the database. Connect Server → Search Index. |
| tokenCache | hint | Cache validation results/JWKS keys in Redis: | Cache validation results/JWKS keys in the cache: |

## Component labels and descriptions

| file | type | Field | Before | After |
|---|---|---|---|---|
| components.js | cache | label | Cache (Redis) | In-memory Cache |
| components.js | s3 | label | Object Storage (S3) | Object Storage |
| components.js | search | label | Search (Elasticsearch) | Search Index |
| components.js | sql | description | Relational DB (Postgres/MySQL) with ACID transactions & joins. | Relational DB with ACID transactions & joins. |
| components.js | nosql | description | Key-value / wide-column / document store (Cassandra, DynamoDB). | Key-value / wide-column / document store. |
| components.js | rl | caveat | Distributed counting needs shared store (Redis); | Distributed counting needs a shared in-memory store; |
| frontend-components.js | — | — | no C7 names | unchanged |

The canvas already strips " (…)" through `cname()`, so canvas node labels for `cache`, `s3` and `search` do not change. The palette, Inspect and generated "Uses …" checklist labels pick up the new names.

## Frontend scenarios (`js/frontend-scenarios.js`, 15)

| id | Field | Before | After |
|---|---|---|---|
| fb4 | brief | a docs site that wants to feel like Google: | a docs site that wants to feel instant: |
| fi1 | title | Instagram-style Feed | Kulhad Feed: Photo Stream |
| fi2 | title | Home Timeline (Twitter/X) | Kulhad Feed: Home Timeline (Frontend) |
| fi3 | brief | WhatsApp-style web chat shipped with … | A web chat shipped with … |
| fa1 | title | YouTube Watch Page | Video Watch Page |
| fa2 | title | Netflix-style Browse | Streaming Browse Page |

The other nine frontend scenarios (fb1, fb2, fb3, fb5, fi4, fi5, fa3, fa4, fa5) and the frontend `RL` rules have no C7 names.

## Landing demo (`js/landing.js`)

| node | Before | After |
|---|---|---|
| cache | Redis Cache | In-memory Cache |

## Out of scope, flagged
- `mon` caveat names Prometheus/Grafana, and `state-store` description names Redux/Zustand. These are product names but not on the C7 list or the approved map, so they stay. User's call.
- Study-guide titles "Design Twitter/X" in `data/frontend-syllabus.json` and `data/frontend-concepts.*`: dictionary bot's content.
- `index.html` `twitter:*` meta tags are a social-card protocol name, not content.

## Ebook
`node scripts/build-ebook.js` always writes `ebook/SysDraw-Learning-Guide.pdf`. Run it, copy the PDF, `report.json` and link output to `/tmp/sysdraw-ebook-w3day3/`, check 0 dead links and 0 C7 names in the scenario/component pages, then `git checkout -- ebook/SysDraw-Learning-Guide.pdf`. Not committed.

## Tests
- Unit `tests/w3-2b-all-names.test.js`: C7 list over all 39 scenarios (title, brief, tips, reqs, model, stats), every `RL` rule label and hint, all 49 components (label, description, when, caveat), and landing node labels: 0 matches. The 39 scenario ids and 49 component ids are unchanged. Approved titles and labels are present.
- e2e `tests/e2e/slice54.js`: rendered frontend campaign tiles and each frontend scenario panel (title, brief, reqs, tips, checklist labels and hints, model), the backend checklist hints, both palettes and Inspect text for all 49 components, and the landing demo in both states: 0 C7 names. Renamed titles and labels fit at 1440 and 375. Saved frontend designs under fi1, fi2, fa1, fa2 load unchanged. slice50 and slice51 stay green.
