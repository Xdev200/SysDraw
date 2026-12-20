# Pass 2 · Week 4 · Day 6 CHANGELOG: follow-ups and retention polish

Branch `audit-pass2/week4`, from Day 5 `e549938`. Local commit only; nothing pushed, merged or deployed.

## Scope (WEEK4-PLAN.md Day 6)
"Retention polish from Week 4 findings (e.g. streak display when a day was missed, daily badge visibility) only if no decision is pending." No decision is pending: Days 4–5 applied the user's answers, and they stand (no ebook link, feedback `mailto:xdev200200@gmail.com`, a story read counts in both Hinglish Story and Standard mode).

Sketch before code: `DESIGN.md` in this folder.

## Shipped
- **Stale streak after a missed day** (`js/game.js`, `js/app.js`)
  - New `currentStreak()` returns the streak as it stands today, for display only. If `lastDay` is 2 or more local calendar days ago, it returns 0. Today, yesterday, a `lastDay` in the future (legacy UTC date or a clock moved back), an empty `lastDay` and an unparseable `lastDay` return the stored `P.streak`.
  - Used by the header streak, the header streak `title`, and the profile "Day streak". The profile still shows "best N" from `P.bestStreak`.
  - Nothing is written on load: `P.streak`, `P.lastDay`, `P.bestStreak` and the stored `profile.v1` stay byte-identical. The next solve, Check or story read still goes through `touchStreak()`, which starts again at 1 and keeps the best streak.
  - The header redraws when the tab becomes visible again and on `pageshow`, so a tab left open across missed days shows 0.
  - Achievements still read the stored `P.streak`; they only run at activity time.
- **Share card: word-boundary ellipsis** (`js/share.js`, `ellipsise()`). When the ellipsis cut falls inside a word and the kept text has an earlier space, the line now ends at that space. A single partial word with no space keeps the character cut. Example: "chai ordering API that protects the kitche…" becomes "chai ordering API that…". Lines still fit the text width, and trailing spaces and punctuation are still removed before the ellipsis.
- **Profile stats on narrow phones** (`css/app.css`). At 375 the 4-column stats grid was clipped at the right edge of the profile modal, which was already the case before Day 6 (see `w4day5/streak-profile-375.png`). At 480 px and below the grid now uses 2 columns, so all 8 tiles and "best N" are visible.
- **Changelog** (`js/landing.js`). The 20 Dec 2026 entry gains "Your daily streak now grows on any day you solve a scenario, run a Check or read a story."

## Not changed
- Daily badge visibility: the daily pool fix (W4-1) already shipped in Week 1 Day 6, and Days 2–5 noted no concrete defect.
- Tall-diagram scale on the share card: known limit that needs a layout change.
- `data/concepts.json`, storage schema, ebook link and feedback address: untouched.

## Screenshots (`audit/pass2/w4day6/`, headless Chrome, stored streak 5 / best 8 last active 10 Dec, opened 13 Dec)
- `stale-streak-profile-1440.png`, `stale-streak-profile-375.png`: profile shows "0 Day streak (best 8)"; at 375 the stats use 2 columns.
- `share-card-word-boundary.png`: custom long title truncated after "that…" instead of mid-word.

## Tests
- `tests/w4-day6-polish.test.js` (+15): `currentStreak` for today, yesterday, 2+ days ago, month/year boundary, legacy future `lastDay`, empty and unparseable `lastDay`; best streak kept and storage not written on load; next activity after a miss gives 1 with best kept; display sites and redraw hooks; word-boundary ellipsis, single long word, width and punctuation; changelog line; 2-column grid rule.
- `tests/e2e/slice64.js` (+48, at 1440x900 and 375x812, mocked IST clock kept across reloads): today and yesterday show 5; a missed day shows 0 in the header, title and profile with best 8, and storage is unchanged; a Check then gives 1 with best 8; a tab shown again after missed days redraws to 0; a month later shows 0; all 8 profile tiles inside the modal (2 columns at 375); truncated split-layout card titles end on a whole word, for scenario and custom; a long unbroken word still ellipsises; the landing changelog lists the streak line; no overflow; no console/page errors. Picked up automatically by `run-all.js`.

## Gates (`after`, Day 5 `audit/pass2/w4day5/after/` as baseline)
- Unit: 379/379 (364 + 15); snippets 15/15; story-lint 22/22.
- e2e: ALL PASS, 1,912 PASS lines across 64 slices (1,864 + 48); slice64 48/48.
- Selftest: 51/0.
- axe: 0 color-contrast violations, 0 serious (96 screens).
- Overflow: 0 at 375, 768 and 1440.
- Compressed payload: 28 req / 192.3 KB (Day 5: 28 req / 191.9 KB, +0.4 KB).
- Controls signatures: identical to Day 5. 72 audit screenshots ok.
- `onboarding.png` unchanged.
