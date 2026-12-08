# Pass 2 · Day 2 changelog

Branch `audit-pass2/week1`, on top of the Day 1 commits. Not pushed, not deployed. Design sketch (written first): `DESIGN.md`.

| Commit | Item | Change |
|---|---|---|
| 3b407b3 | — | `DESIGN.md`: storage keys, types, history, autosave sketch. |
| 7f13e61 | W5-8 | Safe storage: `STORE` never throws; `STORE.getJSON(key, validate, fallback)`; corrupt or lossy payloads are quarantined to `corrupt.<key>.<n>` (never deleted); `validateProfile`, `cleanGraph`; `schema` key + `MIGRATIONS` hook (0→1 rewrites nothing, backs up to `backup.0.*` first). slice19. |
| 9c9c137 | W1-3 | Debounced autosave to `draft.<scenario>` (400 ms), restored on reload, flushed on scenario switch / pagehide; "Saving… / ✓ Draft saved / ⚠ Not saved" chip. slice20. |
| e401181 | — | slice7's http-fallback step starts its server on a free port and fails loudly if it is not up. |
| be37b93 | W1-9 | Undo/redo (buttons + Ctrl/Cmd+Z, Shift+Z, Ctrl+Y); confirm dialog on Clear and Reset; `A.clear()` helper for older slices; selftest +5. slice21. |

## What changed for the user

- Reload no longer loses work: every add / connect / move / delete is saved ~0.4 s later and comes back. Each scenario has its own draft; free build has one too.
- File → Save is still a separate checkpoint, 📂 Load still restores it. On reload the newest work (the draft) wins.
- ↶ Undo / ↷ Redo sit on the canvas (top-left). They cover add, connect, move, delete, Clear, Reset, Load and Import, 100 steps per scenario.
- Clear and Reset ask first, say what will go, and can be undone. They skip the dialog when nothing would be lost.
- Reset used to delete the saved design for good. It now moves it to `backup.reset.design.<id>` (kept), after the confirm.
- A corrupt `profile.v1` used to throw at boot and leave a blank page. Now the app starts with defaults, and the broken text is kept under `corrupt.profile.v1.0`.

## Compatibility

- Nothing already stored is rewritten. The legacy fixture `tests/e2e/fixtures/legacy-storage-v0.json` is a real dump from the Day 1 build (profile with 2 solved scenarios + a custom scenario, two saved designs, viewed topics, track). slice19 loads it and checks:
  - profile, best, custom, designs and viewed come back unchanged;
  - every legacy key still holds its original text, and `profile.v1` is byte-identical after migration;
  - `schema` is stamped 1, `backup.0.*` copies exist, nothing is quarantined;
  - a second boot does not migrate again or touch the backups.
- The saved-design format (`design.<id>`) is unchanged; the autosave envelope is a new key, so an older build simply ignores it.
- A stored `schema` newer than the build is left alone.
- `P.best` is read, never regraded.

## Checks, before → after

| Check | Before | After |
|---|---|---|
| `run-all.js` | ALL PASS, 285 PASS lines, 18 slices | ALL PASS, **368** PASS lines, 21 slices (slice19 +22, slice20 +22, slice21 +38, slice7 +1) |
| `#selftest` | 24 PASS / 0 FAIL | **29** PASS / 0 FAIL |
| story-lint | PASS (22) | PASS (22) |
| snippets | 15/15 | 15/15 |
| axe, violations / nodes per screen | landing 2/20 · appFirst 2/2 · canvas 3/3 · checkResult 2/2 · campaign 4/93 · learn 2/3 · reader 2/2 · profile 4/45 · inspect 2/2 | identical on all 9 screens (no new rule on the new buttons or the dialog) |
| Lighthouse local, landing mobile / desktop (perf/a11y/bp/seo) | 58/96/100/100 · 90/96/100/100 | 58/96/100/100 · 90/96/100/100 |
| app mobile / desktop | 58/100/100/100 · 91/100/100/100 | 68/100/100/100 · 90/100/100/100 |

- The app-mobile perf difference (58 → 68, FCP 7.7 s → 3.5 s) is run-to-run noise on the uncompressed local server: nothing in the load path changed except about 3 KB of JS.
- axe was run on the canvas screen with the new toolbar and on the Clear dialog screenshot page; the buttons have accessible names, the disabled buttons are exempt from contrast.

## Screenshots (`audit/pass2/day2/`)

| | before | after |
|---|---|---|
| Canvas, 1440 | `before/canvas-1440.png` | `after/canvas-1440.png` (Undo / Redo / ✓ Draft saved) |
| Canvas, 768 and 375 | `before/canvas-768.png`, `before/canvas-375.png` | `after/canvas-768.png`, `after/canvas-375.png` |
| File → Clear canvas | `before/clear-click-1440.png` (cleared instantly, nothing asked) | `after/clear-confirm-1440.png` (dialog, 3 components kept until you confirm) |

Raw outputs: `before|after/{checks.json, run-all.txt, lighthouse.txt, unit.txt}`. Tools: `audit/tools/day2.js`, `day2-shots.js`.

## Judgement calls

- **Separate `draft.<id>` key instead of autosaving into `design.<id>`.** `design.<id>` is the user's explicit checkpoint and 📂 Load depends on it; overwriting it on every edit would turn Save/Load into a no-op and destroy the only copy of a deliberate save.
- **Draft wins over the explicit save on reload.** It is the newest work. Load is one click away.
- **Lossy repairs quarantine instead of silently dropping.** A profile with one bad `best` entry still loads (the rest is kept) and the raw text is saved, because the next `saveP()` would otherwise overwrite it.
- **Stored designs are validated more leniently than imports.** Import rejects unknown component types; a stored design keeps them (a renamed component should still draw). Only nodes without finite coordinates / integer ids and dangling edges are dropped, and that is quarantined.
- **Migration 0→1 is a no-op by design.** v0 data already has the v1 shape. slice19 registers fake 1→2 and 2→3 steps to prove ordering and failure isolation instead of inventing a rewrite.
- **Reset keeps the discarded saved design** in `backup.reset.<slot>` (one slot, last discard wins). Not requested; "no data lost" read literally.
- **Free build restores its own draft** when you enter the sandbox. This replaces the old carry-over of the scenario's canvas only if a free draft exists.
- **Import still uses `window.confirm`** for "replace N components?". It is a native dialog and the replacement is now undoable. Same for "Reset all progress?" in the profile. Left as is.
- **Clear / Reset dialog is in-app, not `confirm()`**: testable, focus-managed, `alertdialog` with a labelled title, Esc cancels.

## Open issues

- No undo for the explicit File → Save checkpoint, and no UI to restore `backup.reset.*` or `corrupt.*`. The data is safe in localStorage; surfacing it (e.g. a "Recover" row in the profile) is a follow-up.
- Pan position is not saved or part of history.
- On 375 px wide screens the canvas is squeezed off-screen by the side panel and palette (Pass 1 finding, unchanged), so the new toolbar is not reachable there.
- `STORE.clear()` (used by the demo/selftest routes) also wipes `backup.*` and `corrupt.*` in the test namespace only; real data is never cleared by code paths.
- Quarantine caps at 5 copies per key; further corrupt copies are not stored (nothing is deleted to make room).
