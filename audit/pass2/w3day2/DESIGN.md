# Pass 2 · Week 3 · Day 2 design sketch (W3-2a, written before the code)

Branch `audit-pass2/week3` from `3fe31b5`. The user approved the W3-2 rename map in `audit/pass2/w3day1/DESIGN.md` as proposed.

## Rules
- Only display strings change: title, brief, tips, reqs ("What the client asked for"), model. Scenario ids (`b1`…`e4`) and component type ids stay, so saved designs, drafts, progress and custom scenarios load unchanged. No migration.
- Name list (C7, `audit/04-content-language.md`): Twitter/tweet, WhatsApp, YouTube, Netflix, Instagram, Google, Uber, bit.ly, PagerDuty, us-east(-1), Black Friday; products Redis, Kafka, S3, Postgres/MySQL, Elasticsearch, Cassandra, DynamoDB, Spanner/CockroachDB. Also removed where found: Okta, Google Workspace, APNs/FCM, PS6 (a console brand reference).
- Kept as generic technology, not brands: SMTP, JWT/JWKS, OAuth/OIDC/SAML, bcrypt/argon2, HLS/DASH, H3 (open hexagonal index), Lua, DECR, GeoDNS, CDC.
- Replacement wording: "cache" / "in-memory cache" for Redis, "object storage" for S3, "relational DB" for Postgres, "search index" for Elasticsearch, "NoSQL store" for Cassandra, "event log" for Kafka, "posts" for tweets. Cast and Kulhad Labs only where a name helps.

## Backend renames (`js/scenarios.js`, 24 scenarios)

| id | Field | Before | After |
|---|---|---|---|
| b2 | title | The Viral Tweet | The Viral Post |
| b2 | brief | A celebrity just tweeted about your app | A celebrity just posted about your app |
| b3 | model | LB → servers → Redis cache | LB → servers → in-memory cache |
| b4 | brief | stored images as BLOBs in Postgres | stored images as BLOBs in a relational DB |
| b4 | model | Client → CDN → S3 … Server → S3 | Client → CDN → object storage … Server → object storage |
| b5 | brief | Build bit.ly. | Build a URL shortener for Kulhad Labs. |
| b5 | model | servers → Redis → DB | servers → cache → DB |
| b6 | tips, model (3×) | Redis | in-memory cache / the cache |
| i1 | brief | 🚨 PagerDuty: signup p99… | 🚨 On-call alert: signup p99… |
| i2 | tips, model (3×) | Redis | in-memory cache / the cache |
| i3 | title | Twitter Home Timeline | Kulhad Feed: Home Timeline |
| i3 | tips, brief, reqs, model | tweet(s) | post(s) |
| i3 | model | in Redis … media in S3+CDN | in the cache … media in object storage + CDN |
| i4 | brief | Build WhatsApp-lite: | Build a chat app for Kulhad Labs: |
| i4 | model | registry in Redis … Cassandra … (APNs/FCM) … live in Redis | registry in the cache … a NoSQL store … (mobile push services) … live in the cache |
| i6 | brief | Google-style suggestions | search-engine-style suggestions |
| i6 | model | Redis … Elasticsearch (2×) | the cache … the search index |
| i7 | model | windows in Redis | windows in the cache |
| i8 | model | Elasticsearch (2×) | the search index |
| a1 | title | Black Friday Flash Sale | Kulhad Labs Flash Sale |
| a1 | brief | a PS6 drops at 50% off | a new game console drops at 50% off |
| a1 | model | atomically in Redis (DECR / Lua) | atomically in the cache (atomic decrement / script) |
| a2 | brief | Launch a YouTube competitor. | Launch a video platform. |
| a2 | model | S3 (3×), Elasticsearch | object storage, the search index |
| a3 | model | Elasticsearch (2×), Redis | the search index, the cache |
| a4 | model | events on Kafka | events on an event log |
| a5 | model | NoSQL/Redis | NoSQL/in-memory cache |
| a6 | brief | (Okta, Google Workspace) | removed: "their company identity provider" |
| a6 | model | cached in Redis | cached in the cache → "cached for the token TTL" |
| e1 | brief | latency to us-east | latency to the home region |
| e1 | model | (Spanner/CockroachDB/DynamoDB Global Tables) | (a globally distributed SQL store) |
| e2 | brief | Build Uber for 20 cities. | Build ride hailing for 20 cities. |
| e2 | model | Kafka (2×), Redis GEO, Cassandra, Redis | an event log, in-memory geo index, a NoSQL store, the cache |
| e4 | brief | 🚨 us-east-1 is down. | 🚨 The main cloud region is down. |

b1, i5, e3 have no C7 names; unchanged.

## Left for Day 3 (documented boundary)
- Shared `RL` rule hints in `js/scenarios.js` (lines 23–50): cache, cdnOrigin, s3, rlstore ("Limiter counters shared in Redis"), nosql ("tweets", Cassandra/DynamoDB), search, sessionCache, searchRead, tokenCache. They are used by every backend scenario and by the ebook hint lists, but they name components, so they go with the component-label pass.
- `js/components.js` labels and descriptions; `js/frontend-scenarios.js` (15 scenarios); landing demo "Redis Cache"; the landing scenario chips pick up the new titles automatically.
- Ebook: `ebook/SysDraw-Learning-Guide.pdf` still carries the old backend strings until the Day 3 rebuild. Not committed here.
- `data/concepts.json` dns example "netflix.com": dictionary bot's content, not edited.

## Tests
- Unit `tests/w3-2a-backend-names.test.js`: loads `js/scenarios.js`, checks title/brief/tips/reqs/model of all 24 backend scenarios against the C7 list (0 matches) and the 24 ids in order.
- e2e `tests/e2e/slice53.js`: rendered campaign titles, each backend scenario's panel (title, brief, reqs) and model text, 0 C7 names; renamed titles and briefs not clipped at 1440 and 375; saved designs under b2, i3, a1, e2 load with the same nodes and edges.
