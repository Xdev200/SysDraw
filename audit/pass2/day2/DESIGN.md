# Pass 2 · Day 2 design sketch (written before the code)

Scope: W5-8 safe storage + schema version, W1-3 autosave, W1-9 undo/redo + confirms.
Constraint: nothing a user already stored may be deleted, rewritten or reinterpreted. Old payloads load unchanged.

## Storage keys (all under the `sysdraw.` namespace; `sysdraw-test.` on `#show=` / `#selftest`)

| Key | Shape | Status |
|---|---|---|
| `profile.v1` | `{xp,best:{id:{stars,xp}},ach,streak,…,custom:[…]}` | unchanged; now parsed through `validateProfile` |
| `design.<id>` / `design.free` | `{nodes:[{id,t,x,y}],edges:[{a,b}]}` (explicit Save) | unchanged; still written by 💾 Save, read by 📂 Load and as the restore fallback |
| `draft.<id>` / `draft.free` | `{v:1,at:ISO,graph:{nodes,edges}}` | **new**: autosave, one per scenario |
| `schema` | integer string | **new**: schema version, absent = 0 (legacy) |
| `backup.<from>.<key>` | raw copy of `profile.v1` / `design.*` | **new**: written once before a migration runs, never overwritten or deleted |
| `corrupt.<key>.<n>` | `{at,why,raw}` | **new**: raw text of anything that failed parsing or lost data in validation, max 5 per key, never deleted |
| `viewed`, `track`, `readMode`, `onboarded`, `seen` | small JSON / strings | unchanged; `viewed` goes through the same safe reader |

## Types

```ts
type Graph   = {nodes: {id:number,t:string,x:number,y:number}[], edges: {a:number,b:number}[]}
type Draft   = {v:1, at:string, graph:Graph}
type Store   = {
  get(k):string|null            // never throws (private mode, blocked storage)
  set(k,v):boolean              // false on quota / blocked
  getJSON<T>(k, validate:(x:unknown)=>T|undefined, fallback:T):T   // parse + validate; on failure returns fallback and quarantines raw text
  quarantine(k, raw, why):void
}
type Migration = {from:number, to:number, run(store):void}         // additive only; failure stops the chain and leaves data as is
const SCHEMA_VERSION = 1
```

Read rule: a validator returns the cleaned value or `undefined`. If the cleaned value does not cover everything in the parsed input
(an entry was dropped or repaired), the raw text is quarantined first, so the next autosave cannot destroy it.
Unknown keys inside a profile are kept (a newer build may have written them). A stored `schema` newer than the build is left alone.

## Migration 0 → 1
v0 is today's unversioned data. Its shape is already the v1 shape, so the migration rewrites nothing: it copies `backup.0.*`, then stamps `schema=1`.
The hook (`MIGRATIONS`, `migrateStorage()`) is what the next shape change plugs into; the test registers a 1→2 step to prove ordering and failure isolation.

## Restore order on `openScenario(id)`
`draft.<id>` (newest work) → `design.<id>` (explicit Save) → scenario `start` → empty.
📂 Load still restores the explicit save. ↺ Reset removes both `design.<id>` and `draft.<id>` (after confirm).

## Autosave
`Hist.push()` (every structural edit: add, connect, delete, drag end, clear, reset, load, import) schedules a write 400 ms later to the slot captured at scheduling time.
Flushed immediately on `openScenario`, `freeBuild`, `pagehide`, `visibilitychange→hidden`. Pan and selection do not trigger it. A failed write shows "⚠ Not saved" in the toolbar; the canvas keeps working.

## History
`Hist = {u:string[], r:string[], cap:100}` holds JSON snapshots of `{nodes,edges}`; `u` ends with the current state. Undo pops `u` onto `r`; any new edit clears `r`.
`setGraph()` (opening a scenario, `build()` test hook) resets history; `replaceGraph()` (Clear, Reset, Load, Import) pushes, so those are undoable.
Keys: Ctrl/Cmd+Z, Shift+Ctrl/Cmd+Z, Ctrl+Y. Ignored while typing in a field, with a modal open, or in the reader. Buttons `#undo` / `#redo` with `aria-label`, disabled when empty.

## Confirms
Clear and Reset open an in-app dialog (Cancel is focused; Esc cancels) instead of acting. They skip the dialog when nothing would be lost (empty canvas / pristine start with no saved copy).
