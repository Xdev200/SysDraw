# Pass 2 · Week 4 · Day 5 CHANGELOG: W4-5 streak activity

Branch `audit-pass2/week4`, from Day 4 `99091bc`. Local commit only; nothing pushed, merged or deployed.

## Decision applied (user, t101s576)
- A daily streak counts **solves + story reads + Check runs**.

## Sketch (before code)
- Data: no schema change. The streak keeps using `profile.v1` `streak`, `lastDay` and `bestStreak` (DESIGN.md, Storage).
- `type StreakSource = 'solve' | 'check' | 'story'`
- `touchStreak(src): boolean` in `js/game.js`: ignores unknown sources; same local day (`lastDay == today()`) returns false; gap 1 → +1, gap < 0 → keep (legacy UTC date or clock moved back), else 1; sets `lastDay`, `bestStreak`, saves, refreshes the header and runs `checkAch()` so the 3-day and 7-day streak badges unlock.
- `award()` calls `touchStreak('solve')` where the streak step was (only when stars > 0). `doCheck()` calls `touchStreak('check')` on every Check, including free build and 0 stars. `Reader.show()` calls `touchStreak('story')` once the reader renders a topic (story or Standard mode).
- UI: profile gets a note under the stats; the header streak gets a matching `title`.

## Shipped
- **`js/game.js`**: the streak step moved out of `award()` into `touchStreak(src)` with the same rules and the same local date (W4-1). Daily bonus, XP and solves are unchanged.
- **`js/app.js`**: `doCheck()` records a Check run. Profile note: "Your streak grows on any day you solve a scenario, run a Check or read a story." Header streak `title`: "N day streak. " plus the same sentence.
- **`js/reader.js`**: opening a topic in the reader records a story read.
- Backwards compatible: no new fields or keys; an existing stored streak loads unchanged and continues on the next active day.

## Interpretation
- "Story read" = opening a topic in the full-screen reader, in Hinglish Story or Standard mode. The guide tile overview alone does not count.
- A free-build Check counts as a Check run.
- The displayed streak is not recomputed on load, same as before: after a missed day the old number stays visible until the next activity resets it to 1. Candidate for Day 6 retention polish.

## Screenshots (`audit/pass2/w4day5/`, headless Chrome, profile after a 0-star Check on b1)
- `streak-profile-1440.png`, `streak-profile-375.png`: streak 1 from the Check alone (0 scenarios solved), with the new note.

## Tests
- `tests/w4-5-streak-activity.test.js` (+16): runs the real `js/game.js` in a vm with a fixed clock. Each of solve, Check and story starts a streak and extends one the next day; mixed same-day activity counts once; Check → story → solve across three days gives 3; a missed day resets to 1; existing stored progress keeps streak, best streak, XP, stars and daily; legacy UTC `lastDay` keeps the streak; unknown sources change nothing; `award()` moves the streak only on stars > 0; streak badges unlock from Checks and stories; call sites; copy without emoji.
- `tests/e2e/slice63.js` (+36, 1440x900 and 375x812, mocked IST clock): 0-star Check starts the streak in header and storage; story read next day → 2; same-day Check stays 2; solve on day 3 → 3; header title; missed day → 1; profile note visible; stored streak 4 loads and a Standard-mode read next day → 5 with best 6; no overflow; no console/page errors. Picked up automatically by `run-all.js`.

## Gates (`after`, Day 4 `audit/pass2/w4day4/after/` as baseline)
- Unit: 364/364 (348 + 16).
- e2e: ALL PASS, 1,864 PASS lines across 63 slices (1,828 + 36).
- Selftest: 51/0.
- axe: 0 color-contrast violations, 0 serious (96 screens).
- Overflow: 0 at 375, 768 and 1440.
- Compressed payload: 28 req / 191.9 KB (Day 4: 28 req / 191.4 KB, +0.5 KB).
- `onboarding.png` unchanged.
