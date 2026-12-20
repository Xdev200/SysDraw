# Pass 2 · Week 4 · Day 6 design sketch (written before the code)

Base `e549938` (Day 5). Plan Day 6: "Retention polish from Week 4 findings (e.g. streak display when a day was missed, daily badge visibility)". Decisions from Days 4–5 stand: ebook link skipped, feedback `mailto:xdev200200@gmail.com`, story read counts in both Hinglish Story and Standard mode.

## 1. Stale streak display after a missed day
Data: no schema change, no write on load. `P.streak`, `P.lastDay`, `P.bestStreak` stay as stored.
```ts
// js/game.js
function currentStreak(): number;  // the streak as it stands today, for display only
//   lastDay == '' or streak == 0        -> P.streak (nothing to judge)
//   gap = dayDiff(lastDay, today())
//   gap <= 1 (today, yesterday, or a future/legacy UTC date) -> P.streak
//   gap >= 2 (a day was missed)         -> 0
//   unparseable lastDay (NaN gap)       -> P.streak
```
Call sites: header `#streak`, header streak `title` (`streakLabel()`), profile "Day streak". Profile "best N" keeps `P.bestStreak`.
Refresh: header is redrawn when the tab becomes visible again (`visibilitychange` -> visible) and on `pageshow`, so a tab left open across midnight shows the right number.
Next activity: `touchStreak()` unchanged; after a gap >= 2 it sets the streak to 1 and `bestStreak = max(bestStreak, 1)`, so best is preserved.
Achievements keep reading stored `P.streak` (they only run at activity time, when the stored value is current).

## 2. Share card: word-boundary ellipsis
```ts
// js/share.js ellipsise(measure, text, maxWidth)
```
After the character trim that makes room for the ellipsis, if the cut falls inside a word and the kept part contains an earlier space, drop back to that space (then strip trailing spaces/punctuation, add the ellipsis). If the kept part is one partial word with no space, keep the character cut as today. Result never exceeds maxWidth.

## 3. Changelog entry (small trust-block polish)
Add to the 20 Dec 2026 entry: "Your daily streak now grows on any day you solve a scenario, run a Check or read a story." Learner copy, no internal ids.

## Out of scope
Daily badge visibility: the daily pool fix (W4-1) already shipped; no concrete defect noted in Days 2–5. Tall-diagram scale on the share card: known limit, needs a layout change.
