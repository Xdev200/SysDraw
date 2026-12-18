# Pass 2 · Week 3 · Day 2

Branch `audit-pass2/week3` from `3fe31b5`. Local commits only.

## What shipped

**W3-2a** (`70b6584`): the 24 backend scenarios in `js/scenarios.js` no longer name third-party companies, products or brands in their titles, briefs, tips, reqs or models. The approved rename map was applied as proposed. Scenario ids and component type ids are unchanged, so saved designs, drafts, progress and custom scenarios load as before. The full list is in `DESIGN.md`.

| id | Field | Before | After |
|---|---|---|---|
| b2 | title | The Viral Tweet | The Viral Post |
| b2 | brief | A celebrity just tweeted about your app | A celebrity just posted about your app |
| b3 | model | Redis cache | in-memory cache |
| b4 | brief / model | Postgres / S3 | a relational DB / object storage |
| b5 | brief | Build bit.ly. | Build a URL shortener for Kulhad Labs. |
| b5 | model | Redis | cache |
| b6 | tips, model | Redis | in-memory cache / the cache |
| i1 | brief | 🚨 PagerDuty: signup p99… | 🚨 On-call alert: signup p99… |
| i2 | tips, model | Redis | shared in-memory store / in-memory cache |
| i3 | title | Twitter Home Timeline | Kulhad Feed: Home Timeline |
| i3 | tips, brief, reqs, model | tweet(s) | post(s) |
| i3 | model | Redis / S3+CDN | the cache / object storage + CDN |
| i4 | brief | Build WhatsApp-lite: | Build a chat app for Kulhad Labs: |
| i4 | model | Redis, Cassandra, APNs/FCM | the cache, a NoSQL store, mobile push services |
| i6 | brief | Google-style suggestions | search-engine-style suggestions |
| i6 | model | Redis, Elasticsearch | the cache, the search index |
| i7, i8 | model | Redis / Elasticsearch | the cache / the search index |
| a1 | title | Black Friday Flash Sale | Kulhad Labs Flash Sale |
| a1 | brief | a PS6 drops at 50% off | a new game console drops at 50% off |
| a1 | model | Redis (DECR / Lua) | the cache (atomic decrement or script) |
| a2 | brief | Launch a YouTube competitor. | Launch a video platform. |
| a2 | model | S3, Elasticsearch | object storage, the search index |
| a3 | model | Redis, Elasticsearch | the cache, the search index |
| a4 | model | events on Kafka | events on an event log |
| a5 | model | NoSQL/Redis | a NoSQL store or in-memory cache |
| a6 | brief | (Okta, Google Workspace) | removed |
| a6 | model | cached in Redis for the token TTL | cached for the token TTL |
| e1 | brief | latency to us-east | latency to the home region |
| e1 | model | (Spanner/CockroachDB/DynamoDB Global Tables) | or a globally distributed multi-primary store |
| e2 | brief | Build Uber for 20 cities. | Build ride hailing for 20 cities. |
| e2 | model | Kafka, Redis GEO, Cassandra, Redis | an event log, in-memory geo index, a NoSQL store, the cache |
| e4 | brief | 🚨 us-east-1 is down. | 🚨 The main cloud region is down. |

b1, i5 and e3 had no C7 names and are unchanged. Name grep over the backend scenario text now finds only the shared `RL` rule hints and the component type id `s3`.

Kept as generic technology, not brands: SMTP, JWT/JWKS, OAuth/OIDC/SAML, bcrypt/argon2, HLS/DASH, H3, GeoDNS, CDC.

## Left for Day 3 (W3-2b)
- Shared `RL` rule hints in `js/scenarios.js` (cache, cdnOrigin, s3, rlstore, nosql, search, sessionCache, searchRead, tokenCache) still say "Cache (Redis)", "Object Storage (S3)", "Search (Elasticsearch)", "tweets", "Cassandra/DynamoDB". They show in the checklist hints.
- Component labels and descriptions (`js/components.js`), the 15 frontend scenarios, the landing demo "Redis Cache".
- The ebook PDF still has the old backend strings (2 "Viral Tweet" hits) until the Day 3 rebuild.
- `data/concepts.json` dns example "netflix.com" belongs to the dictionary bot and was not edited.

## Tests
- Unit `tests/w3-2a-backend-names.test.js`: 27 tests (24 scenarios, id list, regex sanity, renamed titles). On `3fe31b5`: 5 pass, 22 fail (21 scenarios with hits, plus the renamed-titles check). On HEAD: 27/27. `unit-w3-2a-old-code.txt`, `unit-w3-2a-new-code.txt`.
- e2e `tests/e2e/slice53.js`: 96 checks at 1440 and 375. Campaign titles, each backend scenario opening under its id, panel title/brief/reqs and model text with 0 C7 names, renamed titles present, panel title and brief not clipped, saved designs under b2, i3, a1 and e2 loading with the same nodes and edges. On `3fe31b5`: 80 pass, 16 fail. On HEAD: 96/96. `slice53-old-code.txt`, `slice53-new-code.txt`.
- No existing test or selftest hardcoded an old backend title, so none needed changing.

## Images (`images/`, `shots.js`)
Before/after/compare for the campaign and b2, i3, a1, e2 at 1440 and 375. Expert scenarios are "coming soon" in the app, so the shots turn the Expert tier on in the page only. Campaign shots use a tall viewport and mark every backend scenario solved so all tiles show unlocked.

## Commits

| Commit | What |
|---|---|
| `9dcb541` | Design sketch |
| `182b02e` | Before screenshots at `3fe31b5` |
| `70b6584` | W3-2a backend renames |
| `91196a8` | Unit test, slice53, old/new runs |
| `010ea75` | After screenshots and compares |
| this commit | CHANGELOG and after-gate outputs |

## Gates

| Gate | Before (`3fe31b5`, Day 1 after) | After |
|---|---|---|
| unit | 43/43 | 70/70 (+27 W3-2a) |
| e2e | 1191 PASS, ALL PASS | 1287 PASS, ALL PASS (+96 slice53) |
| selftest | 51 pass / 0 fail | 51 pass / 0 fail |
| axe colour-contrast, 96 states | 0 (401 incomplete) | 0 (401 incomplete) |
| slice19 saved-design compatibility | pass | pass (0 FAIL) |
| reference solutions | all 39 grade 3★ | all 39 grade 3★ |
| controls inventory | — | identical to Day 1 after |
