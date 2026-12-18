# Pass 2 · Week 3 · Day 3

Branch `audit-pass2/week3` from `57f5e4f`. Local commits only.

## What shipped

**W3-2b** (`4aa3477`): the approved rename map is now applied to everything Day 2 left. All 39 scenario ids and all 49 component type ids are unchanged, so saved designs, drafts, progress and custom scenarios load as before. The full list is in `DESIGN.md`.

| Where | Before | After |
|---|---|---|
| fi1 title | Instagram-style Feed | Kulhad Feed: Photo Stream |
| fi2 title | Home Timeline (Twitter/X) | Kulhad Feed: Home Timeline (Frontend) |
| fa1 title | YouTube Watch Page | Video Watch Page |
| fa2 title | Netflix-style Browse | Streaming Browse Page |
| fb4 brief | wants to feel like Google | wants to feel instant |
| fi3 brief | WhatsApp-style web chat shipped… | A web chat shipped… |
| RL cache, cdnOrigin, s3, rlstore, sessionCache hints | Cache (Redis), Object Storage (S3) | In-memory Cache, Object Storage |
| RL rlstore label | Limiter counters shared in Redis | Limiter counters shared in a cache |
| RL nosql hint | (messages, tweets, locations) … like Cassandra/DynamoDB | (messages, posts, locations) … horizontally-scaled NoSQL store |
| RL search, searchRead hints | Search (Elasticsearch), Elasticsearch | a Search Index, the search index |
| RL sessionCache, tokenCache hints | in Redis | in the cache |
| component cache | Cache (Redis) | In-memory Cache |
| component s3 | Object Storage (S3) | Object Storage |
| component search | Search (Elasticsearch) | Search Index |
| component sql description | Relational DB (Postgres/MySQL) with… | Relational DB with… |
| component nosql description | …document store (Cassandra, DynamoDB). | …document store. |
| component rl caveat | shared store (Redis) | a shared in-memory store |
| landing demo cache node | Redis Cache | In-memory Cache |

The canvas already stripped " (…)" from node labels through `cname()`, so canvas node labels are unchanged. The palette, Inspect and the generated "Uses …" checklist labels show the new names. The frontend components and frontend RL rules had no C7 names. No existing test or selftest hardcoded an old label or frontend title.

Result: 0 C7 hits in scenario text (all 39), shared RL labels and hints, all 49 components, and landing demo text, in source (unit test) and rendered (slice54).

## Ebook (local rebuild, not committed)
`node scripts/build-ebook.js` at `7876052`: build ok, 922 pages, 0 errors, 991 internal links with 0 dead, TOC 295/295, 15/15 snippets verified. Output copied to `/tmp/sysdraw-ebook-w3day3/`; `ebook/SysDraw-Learning-Guide.pdf` restored with `git checkout`. Log: `ebook-link-check.txt`, `ebook-build.log`, `ebook-report.json`, `ebook-links.json`.
- C7 hits in Part III (practice): 80 before, 14 after. All 14 are the frontend syllabus interview prompts ("Design WhatsApp Web", "Design Twitter/X", …), which are study-guide content.
- C7 hits in the whole book: 146 before, 73 after. The rest are in concept cards and Hinglish stories.
- None of the old component labels or scenario titles remain in the PDF.
- Side effect: the build rewrote the six untracked `ebook-preview-*.png` files (mtimes 05:03 UTC = 10:33 IST). Five match the Dec 13 backup byte for byte; `ebook-preview-cover.png` differs from every copy on the box, and its pre-build version was not saved, so it could not be restored. None are committed.

## Tests
- Unit `tests/w3-2b-all-names.test.js`: 46 tests. On `57f5e4f`: 36 pass, 10 fail. On HEAD: 46/46.
- e2e `tests/e2e/slice54.js`: 98 checks at 1440 and 375. On `57f5e4f`: 62 pass, 36 fail. On HEAD: 98/98. Covers the frontend campaign, all 15 frontend panels with checklist hints and models, backend checklist labels and hints, both palettes and Inspect text, the landing demo in both states, fit of renamed titles and labels, and saved frontend designs under fi1, fi2, fa1, fa2.

## Images (`images/`, `shots.js`)
Before/after/compare at 1440 and 375 for the frontend campaign, fi1, fi2, fa1, fa2, a6 hints, backend and frontend palettes, Inspect for the cache, and the landing demo in both states. The fi2 and fa shots land on the checklist after the check runs; the titles show in the campaign shots.

## Commits

| Commit | What |
|---|---|
| `2eaf749` | Design sketch |
| `a950796` | Before screenshots at `57f5e4f` |
| `4aa3477` | W3-2b renames |
| `7876052` | Unit test, slice54, old/new runs |
| `4969f37` | Ebook local rebuild and link check |
| `67c66e9` | After screenshots and compares |
| this commit | CHANGELOG and after-gate outputs |

## Gates

| Gate | Before (`57f5e4f`, Day 2 after) | After |
|---|---|---|
| unit | 70/70 | 116/116 (+46 W3-2b) |
| e2e | 1287 PASS, ALL PASS | 1385 PASS, ALL PASS (+98 slice54) |
| selftest | 51 pass / 0 fail | 51 pass / 0 fail |
| axe colour-contrast, 96 states | 0 (401 incomplete) | 0 (407 incomplete) |
| slice19 saved-design compatibility | pass | pass (22 PASS, 0 FAIL) |
| slice50 label fit / slice51 arrows | pass | pass (14 / 58 PASS, 0 FAIL) |
| reference solutions | all 39 grade 3★ | all 39 grade 3★ |
| 72-screen shots | 72 ok | 72 ok |
| controls inventory | — | same counts; the only text changes are the three palette labels (27 states each) |

The first gate run hit the shell time limit during the 72-screen shots because the runner stopped its servers. The shots and controls inventory were rerun afterwards with a server started by hand.

## Left for the user
- `mon` caveat names Prometheus/Grafana; `state-store` description names Redux/Zustand. Product names, but not on the C7 list or the approved map, so unchanged.
- Study-guide content with third-party names (`data/concepts.json` "netflix.com", frontend syllabus/concept titles "Design Twitter/X" and similar, "Redis" in stories) belongs to System_Design_Dictionary.
