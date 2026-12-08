# Pass 2 · Day 3 design sketch (written before the code)

Items (definitions: `audit/10-roadmap.md`): **W1-6** requirements checklist, **W1-7** honest partial-pass feedback, **W3-1** accuracy fixes A1–A4, **W1-10** empty-canvas state.
No stored-data shape changes: nothing here touches `profile.v1`, `design.*`, `draft.*`. Two additive UI keys; absent = default, so no migration (`MIGRATIONS` untouched, `SCHEMA_VERSION` stays 1).

## New storage keys (UI preferences, string values)

| Key | Values | Default when absent |
|---|---|---|
| `ui.learnOpen` | `'1'` / `'0'` | closed |
| `ui.tipDone` | `'1'` | pill shown until the first connection |

## Types

```ts
type Rule      = {label:string, hint:string, test:(g)=>boolean, cap?:number, sanity?:boolean, why?:(g)=>string}   // sanity: allow-list + arrows rules from Day 1
type CheckRow  = {label:string, hint:string, state:'todo'|'ok'|'fail', sanity:boolean}
checkRows(s, res?)  → CheckRow[]          // res absent = before the first Check, every row 'todo'
scoreLine(r)        → string              // microcopy #2/#3
resultToast(r)      → {title, body}       // microcopy #4/#5
```

## W1-6 panel order (scenario view)
badges → title → brief → **Requirements checklist** → Learn first (collapsed, remembered) → Targets (+ Must use / Forbidden chips) → client's notes (the old `reqs` bullets, collapsed) → reward line → model answer / next (after a pass).

- The checklist **is** the graded rule list (`scenarioRules(s)`): same labels, same order, the two sanity rules last. ☐ before the first Check; ✅ / ❌ after, with "Reveal hint" on ❌ rows (hint text appears in the row). Revealed hints show in the row before Check too (the 💡 Hint button reveals the first failing one).
- After Check the stars + score line + XP sit directly under the heading, so the result and the list are one block. The separate "Review" list is gone (it duplicated the rows). Free build (no scenario) keeps the old Review block.
- The first edit after a Check shows "Edited since your last Check. Press Check to refresh." (no re-render, no scroll jump).
- `.rule`, `.rule.f`, `.rule .h`, the Reveal-hint button and `revealHint()` keep their names, so existing tests and `revealed` keep working.
- The old `reqs` strings stay in the data and render in a collapsed "What the client asked for (n)" block; nothing is deleted.

## W1-7 feedback
- Score line: 3★ "All {n} checks pass." · 1–2★ "{ok} of {n} checks pass. Fix the rest for 3★." · 0★ "Pass {k} more checks to earn your first star." (k = fewest more passes that reach 60%). A cap appends "Capped at {s}★ until “{rule}” passes."
- Toast after Check: 3★ "🏆 Perfect design!" · 1–2★ "{s}★ earned" / "{f} checks still failing. {xp}" · 0★ "Not yet" / "{f} checks still failing." · XP text "No new XP. Beat your best score to earn more."
- Confetti on 3★ only.
- `toast()` keeps at most 2 on screen (oldest dropped). `checkAch` merges all achievements unlocked in one call into one toast. The tour's "You're ready" toast is skipped when another toast is already showing.

## W3-1 accuracy
A1 a1 model: the atomic stock gate prevents overselling; the queue absorbs the spike. A2 `replica` rule: DB → Replica only. A3 replica hint: sync/semi-sync standby for failover. A4 queue label "Message Queue / Log (Kafka)" (rule text and chips use the label without the parenthesis). Node text shrinks to fit the longer label.

## W1-10 empty canvas
`#emptyState` card in the canvas, shown when the canvas has no nodes and the tour is not running; one sentence + one button ("Add Client", "Add Browser" on the frontend track) that places the first node and hides the card. The tip pill: stage A (no connection yet) shows microcopy #1; stage B (first connection) shows the pan/Delete tips for 8 s, then `ui.tipDone=1` hides it for good. The pill stays hidden at ≤768 px (existing rule); the card covers small screens.
