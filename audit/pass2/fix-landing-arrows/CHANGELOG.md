# Fix: landing demo arrows from the API Servers

Starting tip `ced45d5` (landing label fix). Reported by Madhusudan: "Arrow from API server to services are not correctly showing check all the arrow and fix" (live "Wired Fix: Scaled" state).

## Root cause

Two separate bugs, both only visible in the fix state:

1. **Edges stopping in empty space.** The draw-in animation used a fixed dash length in px: `landing.css` set `stroke-dasharray:160` on the fix edges (120 on the problem edges), and `@keyframes ldraw` ran the offset from 160 to 0. After the animation the dash stays at 160, so any edge longer than 160px only paints its first 160px. Three fix edges are longer:
   - `srvB -> Redis Cache`: 265.9px, stops about 106px short, in the gap between the queue and the Database.
   - `srvA -> Database`: 202.5px, stops about 42px short, just above the Database.
   - `client -> CDN`: 176.9px, stops about 17px short of the CDN.
   The arrowhead marker still paints at the path end, so Redis and the Database still showed a head, but the line from the lower API Server and the line from the upper API Server ended in empty space. The travelling dots follow the full path, so they could appear past the end of the painted line.
2. **Crossing lines.** All edges were straight lines from the source's right-middle to the target's left-middle. The gap between the API Servers (right edge x=562) and the right column (left edge x=594) is only 32px, so `srvB -> Redis Cache` and `srvA -> Database` ran almost vertically through that gap and crossed each other and `srvA -> Message Queue / Log`. Measured crossings: 2.

The path endpoint math itself was correct: every edge's start and end sat exactly on its node border (distance 0), and no visible edge joined a hidden node, in either state at 1440 or 375. The problem state edges are 98px, under 120, so they were fine.

## Fix

- `js/landing.js`: every demo edge gets `pathLength="1"`. `css/landing.css`: the dash arrays and the `ldraw` keyframes use 1 instead of 8/120/160, so the dash is a fraction of each edge and every edge draws fully whatever its length. The draw-in animation looks the same and settles fully drawn, including with reduced motion.
- `js/landing.js`: the five API Server -> right-column edges (`srvA`/`srvB` to Redis Cache, `srvA` to Message Queue / Log, `srvA`/`srvB` to Database) are routed as square elbows through a shared vertical channel at x=578 in the gap. They leave the server's right side, run along the channel and enter the service's left side, so they overlap on the channel instead of crossing and meet it at clean T-junctions. Crossings: 2 -> 0. Packets use the same path data, so the dots follow the new route.
- Nodes stay 158x58, the label wrap (`fitLabels`) is unchanged, no colours or tokens changed, no saved-design change.

## Edges that were wrong (before)

| Edge | Problem |
|---|---|
| srvB -> Redis Cache | drawn only 160 of 266px, ended in empty space between queue and Database; crossed srvA -> queue and srvA -> Database |
| srvA -> Database | drawn only 160 of 203px, ended in empty space above the Database; crossed srvB -> Redis |
| client -> CDN | drawn only 160 of 177px, small gap before the CDN arrowhead |
| srvA -> Message Queue / Log | reached its target, but was crossed by srvB -> Redis |
| others (client -> LB, LB -> srvA/srvB, srvA -> Redis, srvB -> Database, Database -> Replica, problem state) | correct |

## Commits

| Commit | What |
|---|---|
| `37533a5` | Landing demo arrows: full-length draw (pathLength=1) and shared-channel routing for the API Server fan-out |
| `46d75e6` | e2e slice51 |
| this commit | CHANGELOG, gate outputs, measurements, images |

slice51: 58 checks (both states, 1440 and 375, each state visited twice so the second visit follows a switch and its re-triggered animation). On `ced45d5` it fails 8 (3 edges not drawn to full length, 2 crossings, at 1440 and 375, on both fix visits). With the fix: 58/58.

## Gates (after)

| Gate | Result |
|---|---|
| unit | 43/43 |
| e2e | 1155 PASS, ALL PASS (1097 before + 58 new in slice51), slice50 label checks 14/14 |
| selftest | 51 pass / 0 fail |
| axe, 96 states | 0 colour-contrast violations |
| controls | same as the label-fix after run |
