# Pass 2 · Week 3 · Day 5 CHANGELOG: W3-3 story bridge

Branch `audit-pass2/week3`, from `a938676` (Day 4). Local commits only; nothing pushed or deployed.

## What changed
- **Data.** Every one of the 39 scenarios now has `storyId` and a one-line `castIntro` (`js/scenarios.js`, `js/frontend-scenarios.js`). Both fields are additive. Scenario ids and component type ids are unchanged, so saved designs, drafts and progress load as before (slice19 passes).
- **Cast intro.** Rendered as `<p class=castintro>` between the scenario title and the brief: small, muted, italic, with a left rule. All 39 intros name Kulhad Labs, Kulhad Feed or a cast member, with no C7 name and no emoji.
- **Read the story.** After Check, `#readStory` ("Read the story →" with the topic title) appears under the stars and score and above the checklist. It shows for any Check result. Free build and custom scenarios don't get it.
- **Opening the story.** The click calls `openReader(storyId,'story')`. Stories stay lazy: `?app=1` boot, opening scenarios and Check request no `data/stories.js`; it loads on the first reader open (slice32 and slice56).
- **Back from the story.** A reader opened from the scenario link shows "← Back to scenario", which only closes the reader and returns to the same scenario with its result. Before this change the reader's back button went to the guide and opened the guide modal over the canvas. Readers opened from the guide still say "← Back to guide" (slice12, slice13 pass).
- `storyFor(s)` in `js/app.js` returns `storyId` when the eager story index has it, else the first `learn.concepts` entry with a story, else nothing.

## Decisions
- Every scenario stores an explicit `storyId`, including the 35 that have learn concepts, so the mapping can be reviewed. Where the core idea isn't the first learn concept, the pick follows the idea (for example a1 Flash Sale → message-queue, a6 SSO → api-gateway).
- e1–e4 have no learn block: e1 → availability, e2 → geohashing, e3 → idempotency, e4 → cap-theorem.
- fb2 File Upload → `fsd-10-13` ("98% pe toota upload"), which isn't one of its learn concepts but matches the brief.
- fb3, fb5 → `websockets` and fi4 → `long-polling-vs-sse`: their learn concepts fsd-05-13, fsd-08-14 and fsd-05-14 are duplicates whose story is the canonical topic's, so the stored id is the canonical one. Every stored id is a real story id.
- The cast intros are in English, to match the canvas. The stories stay Hinglish. The Day 6 Hinglish brief switch (W3-6) can add `brief_hi` later.
- The link shows the topic title (from the eager concepts), not the Hinglish story title, because story text isn't loaded before the reader opens.

## Mapping and cast intros

| id | Scenario | storyId | Story | Cast intro |
|---|---|---|---|---|
| b1 | Hello, Production | `client-server-model` | Counter aur customer | Riya just shipped Kulhad Labs' first recipe blog, and her mother is the first visitor. |
| b2 | The Viral Post | `load-balancer` | Diwali sale aur ek akela server | A celebrity posted about Kulhad Labs, and Riya's single server is stuck at 100% CPU. |
| b3 | The Slow Homepage | `caching` | Pehle se bani chai | Naina di opens the Kulhad Labs homepage, and the same 50 stories are read from the database thousands of times a second. |
| b4 | Photo Sharing MVP | `blob-storage` | Photo album ya godown? | Bablu bhaiya's cafe photos are stored inside the Kulhad Labs database, and backups now take 9 hours. |
| b5 | Classic: URL Shortener | `caching` | Pehle se bani chai | Kulhad Labs marketing needs short links that redirect instantly, and Riya knows reads will swamp writes. |
| b6 | Sign In, Please | `authentication-authorization` | Shaadi ka card aur kitchen ka darwaza | Raju wants an account on the Kulhad Labs app, and the login check is still a hard-coded if-statement. |
| i1 | Incident: Signup Is Slow | `message-queue` | Parcel counter aur 8 second ka checkout | Riya is on call: signups at Kulhad Labs wait on a flaky email provider and take 8 seconds. |
| i2 | Public API Under Attack | `rate-limiting` | Ek round mein chaar cup | One customer's buggy script is flooding the Kulhad Labs weather API, and everyone else feels it. |
| i3 | Kulhad Feed: Home Timeline | `pub-sub` | Society ke gate ka notice | Raju opens his Kulhad Feed timeline 20 times a day, and every new post has to reach every follower. |
| i4 | Real-time Chat | `websockets` | Hamesha khuli hotline | Riya wants Kulhad Labs chat messages to arrive in under a second, even when the other person is offline. |
| i5 | Incident: DB Down at 3 AM | `replication` | Khaate ki do copy | At 3 AM the only Kulhad Labs database lost its disk, and nobody noticed for 40 minutes. |
| i6 | Autocomplete as You Type | `search-indexing` | Kitaab ke peeche shabdon ki suchi | Bablu bhaiya types in the Kulhad Labs search box, and every keystroke sends another slow request. |
| i7 | Incident: Credential Stuffing | `rate-limiting` | Ek round mein chaar cup | A botnet is replaying leaked passwords against Kulhad Labs login, and real users can't get in. |
| i8 | Incident: Search Melted the DB | `search-indexing` | Kitaab ke peeche shabdon ki suchi | Support search scans every ticket in the Kulhad Labs database, and saving a ticket now times out. |
| a1 | Kulhad Labs Flash Sale | `message-queue` | Parcel counter aur 8 second ka checkout | At midnight a flash sale opens at Kulhad Labs: 5,000 units and 2 million shoppers hitting refresh. |
| a2 | Video Streaming Platform | `cdn` | Pune ki chai, Guwahati mein garam | Creators upload 4K videos to Kulhad Labs, and viewers far away expect playback without buffering. |
| a3 | Search Everything | `search-indexing` | Kitaab ke peeche shabdon ki suchi | Search across 50 million Kulhad Labs products takes 6 seconds, and Naina di wants it to tolerate typos. |
| a4 | Breaking the Monolith | `monolith-vs-microservices` | Ek bada dhaba ya food court? | The Kulhad Labs monolith deploys once a month, and every team is waiting on every other team. |
| a5 | Incident: Celebrity Fan-out | `message-queue` | Parcel counter aur 8 second ka checkout | A star with 80 million followers posted, and one Kulhad Labs server tried to write every timeline row at once. |
| a6 | SSO for Your API Platform | `api-gateway` | Food court ka reception | Enterprise customers want to sign in with their company login, and three Kulhad Labs services each check it differently. |
| e1 | Going Global: Second Region | `availability` | Teen nau ka wada | Half of Kulhad Labs' users are far from the home region, and one lost region must not take the app down. |
| e2 | Ride Hailing at City Scale | `geohashing` | Shehar ke daane wale khaane | Drivers in 20 cities stream their location, and Riya must match each rider to someone nearby within seconds. |
| e3 | Payments at Scale | `idempotency` | Wahi token, wahi chai | A double charge made the news, and Kulhad Labs checkout must never lose or repeat a payment. |
| e4 | Incident: Region Outage | `cap-theorem` | Pune aur Mumbai ke beech kata taar | The main cloud region is down for the third hour, and the board asks Riya why one region can stop Kulhad Labs. |
| fb1 | Infinite Scroll Feed | `fsd-05-06` | Feed jo kabhi khatam nahi hoti | Naina di keeps scrolling the Kulhad Labs photo feed, and new posts must load without the page jumping. |
| fb2 | File Upload System | `fsd-10-13` | 98% pe toota upload | Bablu bhaiya's video upload dies partway through a flaky commute, and starting over from zero won't do. |
| fb3 | Notification System | `websockets` | Hamesha khuli hotline | The Kulhad Labs notification badge feels late, and constant polling is heating up Raju's laptop. |
| fb4 | Typeahead Search | `fsd-05-07` | Samosa ke 6 orders | Suggestions in the Kulhad Labs search box must appear as you type, and stale answers must never win. |
| fb5 | Chat Application | `websockets` | Hamesha khuli hotline | A small team wants chat rooms and typing indicators, and some networks block the socket Riya relies on. |
| fi1 | Kulhad Feed: Photo Stream | `fsd-02-02` | Hero photo jo sabse aakhir mein aayi | The first photo on Kulhad Feed decides how fast the page feels, and a failed like must roll back cleanly. |
| fi2 | Kulhad Feed: Home Timeline (Frontend) | `fsd-05-06` | Feed jo kabhi khatam nahi hoti | New posts on the Kulhad Feed timeline must not shove Raju's place while he is reading. |
| fi3 | Incident: Chat Without a Socket | `fsd-08-15` | Tunnel mein atka order | Kulhad Labs web chat only polls for messages, so they arrive late and a tunnel loses the last twenty. |
| fi4 | Real-Time Dashboard | `long-polling-vs-sse` | Counter pe intezaar ya radio | Kulhad Labs ops wants a wall of live charts, and the stream updates faster than the browser can redraw. |
| fi5 | E-commerce Platform | `fsd-01-02` | Shaadi ke card pehle se chhape | Filtered listings on the Kulhad Labs shop must be shareable, and a checkout retry must not charge twice. |
| fa1 | Video Watch Page | `fsd-02-02` | Hero photo jo sabse aakhir mein aayi | The watch page must start the video first, and comments must not delay Bablu bhaiya's first frame. |
| fa2 | Streaming Browse Page | `fsd-01-09` | Har shehar mein chhota counter | Personalised rows on the Kulhad Labs browse page must not leak between profiles, on a TV or a phone. |
| fa3 | Video Streaming Platform | `fsd-08-12` | Pune se Guwahati, har parcel alag | Kulhad Labs video should come from a server near the viewer, and nothing else on the page may stall the player. |
| fa4 | Collaborative Docs | `fsd-04-13` | Do counter, ek rate list | Several people type in one Kulhad Labs document, and a crashed tab must not eat the last sentence. |
| fa5 | Collaborative Whiteboard | `fsd-04-13` | Do counter, ek rate list | A shared Kulhad Labs whiteboard must stay smooth while others draw, and someone joining late should see the board as it is. |

## Tests
- Unit `tests/w3-3-story-bridge.test.js`: 80 checks (39 ids unchanged, story data and index agree, each `storyId` is a real story, each cast intro is one line, ≤140 chars, names the story world, no C7 name, no emoji). On `a938676`: 2 pass, 78 fail. On HEAD: 80/80. Outputs: `unit-w3-3-old-code.txt`, `unit-w3-3-new-code.txt`.
- e2e `tests/e2e/slice56.js`: 78 checks at 1440 and 375. Cast intro on all 39 between title and brief, unclipped; Requirements top < 600 at 1440×900 on all 39; no story link before Check; the link after Check on b3, e1, fi3 and fb5 targets the mapped story, sits under the result, and isn't clipped; the click opens the reader in story mode on that story; stories.js loads only then; Back to scenario returns to the scenario; free build has neither; guide readers still say Back to guide. On `a938676`: 11 pass, 11 fail. On HEAD: 78/78. Outputs: `slice56-old-code.txt`, `slice56-new-code.txt`.
- Requirements heading top at 1440×900 after the change: 377–467 px (limit 600). At 375 it is 556–667 px; the W1-6 gate only covers 1440×900.

## Images (`images/`, `shots.js`)
Before (`a938676`), after, and side-by-side compares at 1440 and 375: brief and post-Check results for b3 (backend), e1 (backend expert, no learn block) and fi3 (frontend). After only: the story opened from b3 at 1440 and 375.

## Commits

| Commit | What |
|---|---|
| `a55f35c` | Design sketch and 39-scenario mapping |
| `e9fdfc1` | Before screenshots at `a938676` |
| `3b4c2c5` | W3-3 data, cast intro, Read the story, Back to scenario |
| `c10e375` | Unit test, slice56, old/new runs; three cast intros now name Kulhad Labs |
| `7c9f157` | After screenshots and compares |
| this commit | CHANGELOG and after-gate outputs |

## Gates

| Gate | Before (`a938676`, Day 4 after) | After |
|---|---|---|
| unit | 138/138 | 218/218 (+80 W3-3) |
| e2e | 1465 PASS, ALL PASS | 1543 PASS, ALL PASS (+78 slice56) |
| selftest | 51 pass / 0 fail | 51 pass / 0 fail |
| axe colour-contrast, 96 states | 0 (355 incomplete) | 0 (378 incomplete) |
| slice19 saved-design compatibility | pass | pass (22 PASS) |
| slice24 W1-6 checklist | pass | pass (23 PASS) |
| slice32 lazy stories | pass | pass (20 PASS) |
| slice50–slice55 | pass | pass |
| reference solutions | all 39 grade 3★ | all 39 grade 3★ |
| 72-screen shots | 72 ok | 72 ok |
| controls inventory | — | same distinct signatures as Day 4; +21 button instances from the new link |

## Left for the user
- The story picks for fb2, fb3, fb5, e1 and e4 are judgement calls (see Decisions).
- At 375 the Requirements heading sits below 600 px on some scenarios after the intro (max 667 px, fi3). The gate only measures 1440×900, and the panel scrolls.
