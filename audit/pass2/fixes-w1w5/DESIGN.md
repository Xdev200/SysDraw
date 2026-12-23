# Remaining Weeks 1–5 issues + four decided items: design

Base: `audit-pass2/week5` at `7d36c6a`. Local commits only. No storage schema change unless noted.

## Types and data

```ts
// W1-8: what one graded rule points at on the canvas
type RuleTarget = {
  nodes: number[];                 // node ids to outline
  edges: {a: number; b: number}[]; // edges to outline
  need: number[];                  // subset of nodes drawn dashed (.need-edge): the place a missing part/arrow belongs
  missing: string[];               // names of component types the rule needs but the canvas lacks
};
// view-only state, never saved
let fb: {all: RuleTarget; byRow: Map<number, RuleTarget>; pick: number|null} | null;
```

- Rules get a stable `key` (`RL` key, `need:<type>`, `forbid:<type>`, `allow`, `flow`) so the target map does not depend on label text.
- `ruleTargets(key, g, s)` lives in `js/scenarios.js` next to the rule engine (uses `Gx`, `tp`, `SRV`, `DBS`…).
- Highlight classes are drawn by `draw()` in `js/app.js`: `.fb` (outlined by a failing rule), `.need-edge` (dashed outline), `.pulse` (short animation after a row is activated).

## Behaviour (W1-8)

1. `doCheck()` builds `fb` from the failing rules and redraws. Every node/edge named by a failing rule is outlined; spots where something is missing get `.need-edge`.
2. After a Check, each ❌ row's label is a `<button data-act="focusRule" data-i=N>` ("Show on canvas" is its hidden suffix). Activating it (click, Enter, Space) outlines only that row's targets, pulses them, brings the first target into view, and announces e.g. "Durable database behind the servers: highlighted Web/App Server. Add a SQL DB or NoSQL DB." Focus stays on the row so keyboard users can step through rows. On ≤900 px the Panel drawer closes so the canvas is visible.
3. Highlights clear on the next edit (`touch()`), on scenario switch / graph replace, and are recomputed by the next Check.
4. Reduced motion: the global `prefers-reduced-motion` rule already disables animations; the pulse class is still added so the outline shows.

## Other items

| Item | Change | Storage |
|---|---|---|
| Story diagram font | `js/story-diagram.js` font-family → `IBM Plex Sans, sans-serif` | none |
| Component names | Monitoring / State Store descriptions made generic | none |
| Edges keyboard | `.ehit` gets roving `tabindex`, `role=button`, label; arrows move between edges and nodes; Enter selects; draw() restores edge focus | none |
| Click-only divs | `.mn` campaign cards, `.lcard` read-first cards: `role=button tabindex=0 data-keys=clickOnKey` (Enter/Space) | none |
| Pan undo | skipped: pan is view state, not saved, and undo of pans interleaves with edits | none |
| Backup recovery | File → Recover backups…: lists `backup.reset.*`, `backup.<n>.*`, `corrupt.*`; Download and Restore (restore asks first and backs up the current design to a new key, never deletes) | reads only; restore writes a design slot like Load |
| Tall share cards | add a `tall` layout (diagram panel full height on the right) chosen when it draws the diagram larger | none |
| share.js lazy | skipped: tests assert `SysDrawShare` at load and the script order; ~7 KB saving is not worth the churn | none |
| "(network angle)" wrap | generator wraps the angle label in `<span class=nowrap>` / CSS `white-space:nowrap` | none |
| Pass 1 tools | `.node rect` → `.node>rect` | none |
| A TypeScript | phrase mappings in `scripts/build-pages.js`, regenerate | none |
| B pairings | review, swap only if clearly better | none |
| C brief_hi tone | edit strings in scenario files | none |
| D streak | `touchStreak('story')` only when the reader shows Story mode; also on switching to Story | none |
```
