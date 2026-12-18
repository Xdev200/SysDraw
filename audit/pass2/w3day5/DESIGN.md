# Pass 2 · Week 3 · Day 5 design sketch: W3-3 story bridge (written before the code)

Roadmap W3-3 (`audit/10-roadmap.md`): "Bridge stories ↔ canvas: add a `storyId` and a one-line cast intro per scenario, plus a \"Read the story\" link after Check (L13, C1)". Gate: all 39 scenarios resolve a story; the link opens the reader. Branch `audit-pass2/week3` from `a938676`.

## Today at a938676
- 0 of 39 scenarios name Kulhad Labs or the cast (L13, C1). No `storyId` anywhere in `js/`.
- 35 of 39 have `learn.concepts`; e1–e4 have none. Frontend `learn.concepts` resolve to a story either directly or through `concept.canonical` (for example fsd-05-13 → websockets).
- The brief panel: tier chips, `h2` title, `.brief`, then `h3` Requirements (W1-6 checklist). After Check, stars and score render in `.res` directly above the checklist, and `resultTail()` adds Model answer, Next and the affiliate slot at the bottom.
- Stories are lazy (W5-5, slice32): `?app=1` loads only `data/story-index.js`; `data/stories.js` loads on the first reader open. `Stories.has(id)` answers from the index and follows `canonical`.
- Requirements heading top at 1440×900 today: 332–421 px across the 39 scenarios (limit 600, slice24).

## Data
```ts
type Scenario = {
  id: string;            // unchanged
  storyId: string;       // NEW: an id that is in SYSDRAW_STORY_INDEX.ids (a real story, not a duplicate concept)
  castIntro: string;     // NEW: one line, English, names Kulhad Labs or a cast member
}
```
Both fields are additive and sit on the scenario objects. Saved designs, drafts and progress key on scenario ids and node types, so no migration.

Resolver in `js/app.js`: `storyFor(s)` returns `s.storyId` when `Stories.has(s.storyId)`; otherwise the first `learn.concepts` entry with a story; otherwise null. Custom scenarios have neither, so they show no intro and no link.

Each `storyId` is written explicitly for all 39 so the mapping can be reviewed. Where the scenario's core idea is not its first learn concept, the pick follows the idea.

## Mapping (39)

| id | Scenario | storyId | Story title | Why |
|---|---|---|---|---|
| b1 | Hello, Production | client-server-model | Counter aur customer | first learn concept: browser, server, stored posts |
| b2 | The Viral Post | load-balancer | Diwali sale aur ek akela server | scale out behind a load balancer |
| b3 | The Slow Homepage | caching | Pehle se bani chai | same 50 articles read over and over |
| b4 | Photo Sharing MVP | blob-storage | Photo album ya godown? | images out of the database |
| b5 | Classic: URL Shortener | caching | Pehle se bani chai | redirects are read-heavy |
| b6 | Sign In, Please | authentication-authorization | Shaadi ka card aur kitchen ka darwaza | login and sessions |
| i1 | Incident: Signup Is Slow | message-queue | Parcel counter aur 8 second ka checkout | move the email off the request |
| i2 | Public API Under Attack | rate-limiting | Ek round mein chaar cup | one client floods the API |
| i3 | Kulhad Feed: Home Timeline | pub-sub | Society ke gate ka notice | fan-out to followers |
| i4 | Real-time Chat | websockets | Hamesha khuli hotline | persistent connection |
| i5 | Incident: DB Down at 3 AM | replication | Khaate ki do copy | the story is this incident |
| i6 | Autocomplete as You Type | search-indexing | Kitaab ke peeche shabdon ki suchi | prefix search |
| i7 | Incident: Credential Stuffing | rate-limiting | Ek round mein chaar cup | the story is login flooding |
| i8 | Incident: Search Melted the DB | search-indexing | Kitaab ke peeche shabdon ki suchi | LIKE scans |
| a1 | Kulhad Labs Flash Sale | message-queue | Parcel counter aur 8 second ka checkout | absorb the spike asynchronously |
| a2 | Video Streaming Platform | cdn | Pune ki chai, Guwahati mein garam | viewers worldwide, no buffering |
| a3 | Search Everything | search-indexing | Kitaab ke peeche shabdon ki suchi | dedicated index |
| a4 | Breaking the Monolith | monolith-vs-microservices | Ek bada dhaba ya food court? | monolith to services |
| a5 | Incident: Celebrity Fan-out | message-queue | Parcel counter aur 8 second ka checkout | fan-out on queued workers |
| a6 | SSO for Your API Platform | api-gateway | Food court ka reception | validate tokens once at the gateway |
| e1 | Going Global: Second Region | availability | Teen nau ka wada | no learn block; survive losing a region |
| e2 | Ride Hailing at City Scale | geohashing | Shehar ke daane wale khaane | no learn block; nearby-driver lookup |
| e3 | Payments at Scale | idempotency | Wahi token, wahi chai | no learn block; double charge on retry |
| e4 | Incident: Region Outage | cap-theorem | Pune aur Mumbai ke beech kata taar | no learn block; two sites, one link down |
| fb1 | Infinite Scroll Feed | fsd-05-06 | Feed jo kabhi khatam nahi hoti | infinite scrolling |
| fb2 | File Upload System | fsd-10-13 | 98% pe toota upload | learn concepts are auth, CDN, errors; the upload story fits the brief |
| fb3 | Notification System | fsd-05-13 (→ websockets) see note | Hamesha khuli hotline | live delivery instead of polling |
| fb4 | Typeahead Search | fsd-05-07 | Samosa ke 6 orders | debouncing |
| fb5 | Chat Application | fsd-04-13 | Do counter, ek rate list | first concept with its own story is state sync; see note |
| fi1 | Kulhad Feed: Photo Stream | fsd-02-02 | Hero photo jo sabse aakhir mein aayi | first image is the LCP |
| fi2 | Kulhad Feed: Home Timeline (Frontend) | fsd-05-06 | Feed jo kabhi khatam nahi hoti | long, growing feed |
| fi3 | Incident: Chat Without a Socket | fsd-08-15 | Tunnel mein atka order | lost messages on a flaky network |
| fi4 | Real-Time Dashboard | fsd-05-14 (→ long-polling-vs-sse) see note | — | SSE for live charts |
| fi5 | E-commerce Platform | fsd-01-02 | Shaadi ke card pehle se chhape | cached listing HTML, SEO |
| fa1 | Video Watch Page | fsd-02-02 | Hero photo jo sabse aakhir mein aayi | time to first frame |
| fa2 | Streaming Browse Page | fsd-01-09 | Har shehar mein chhota counter | fast browse at the edge |
| fa3 | Video Streaming Platform | fsd-08-12 | Pune se Guwahati, har parcel alag | delivery optimization |
| fa4 | Collaborative Docs | fsd-04-13 | Do counter, ek rate list | concurrent edits converge |
| fa5 | Collaborative Whiteboard | fsd-04-13 | Do counter, ek rate list | concurrent edits converge |

Note on duplicates: story ids must be ids that own a story. fsd-05-13 and fsd-05-14 are duplicates whose story is the canonical one, so the stored `storyId` is the canonical id (`websockets`, `long-polling-vs-sse`). That opens the same story and keeps every stored id inside `SYSDRAW_STORY_INDEX.ids`. fb5 uses `websockets` for the same reason: chat's live channel is the core of the brief, and its first learn concept fsd-05-13 is that duplicate.

Final stored ids for the three notes: fb3 `websockets`, fb5 `websockets`, fi4 `long-polling-vs-sse`.

## Cast intros
One line each, English to match the canvas, naming Kulhad Labs or a cast member (Riya at Kulhad Labs, Naina di, Bablu bhaiya, Raju). No C7 names, no emoji. Written with the data change and listed in the CHANGELOG.

## UI wiring
- **Cast intro**: `<p class=castintro>` between the `h2` title and `.brief`, small and muted with a left rule, so it reads as a scene-setter and not a second brief. Budget: worst case today is 421 px at 1440×900; two lines of intro add about 50 px, still under 600.
- **Read the story**: after Check (`lastRes` set), a button `#readStory` "Read the story →" with the story title, placed right after `.res` (stars and score) and before the checklist. It shows for any Check result, pass or fail.
- Click calls `openReader(storyId,'story')`, which lazy-loads `stories.js` on first use. Nothing loads stories earlier. The story title shown on the button comes from... nowhere eager: the index stores ids only, so the button reads "Read the story" plus the concept title from `Concepts.get(storyId).title`, which is eager.
- **Back from the story**: `Reader.back()` goes "Back to guide" and opens the guide modal, which would take the learner off the canvas. When the reader was opened from the scenario link, the back button reads "← Back to scenario" and only closes the reader. Esc and the close button already return to the canvas. Guide-opened readers are unchanged.
- `Concepts.load()` is async; `storyFor` checks `Stories.has`, which needs only the index and concepts. If concepts are not loaded yet the link still works because `openReader` runs after boot.

## Tests
- Unit `tests/w3-3-story-bridge.test.js`: 39 ids unchanged; every scenario has a `storyId` in `data/stories.json` ids and in the index; every `castIntro` non-empty, one line, names Kulhad Labs or the cast, 0 C7 names, 0 emoji.
- e2e `tests/e2e/slice56.js`, 1440 and 375, backend and frontend: intro rendered between title and brief, not clipped; Requirements top < 600 at 1440×900 for all 39; no "Read the story" before Check; it appears after Check; stories.js not requested before the click; click opens the reader in story mode on the mapped story; Back returns to the scenario; stories stay lazy on `?app=1` boot.
