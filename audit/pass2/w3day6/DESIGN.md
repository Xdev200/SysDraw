# Pass 2 · Week 3 · Day 6 design sketch (written before the code)

Branch `audit-pass2/week3` from `7de6425` (Day 5). Local commits only.

Scope: **W3-5** tips as the first Hint steps (L11: the 117 `tips[]` never appear in the app) and **W3-6** `lang="hi-Latn"` on Hinglish (C10) plus optional `brief_hi` with a Standard/Hinglish switch (C17). Data shapes from `w3day1/DESIGN.md`.

## Today at `7de6425`

- `hintBtn()` (`js/app.js`) grades the current design live. If nothing fails, it toasts "All checks pass". Otherwise it reveals the first failing check whose hint is not in `revealed`, toasts "Hint" with that hint, and opens the Scenario tab. When every failing check is revealed it toasts "All hints revealed".
- Before the first Check, a revealed hint shows inside its checklist row (`.rule.todo .h`, W1-6); `hintsHTML()` also lists revealed hints above the checklist. After Check, each failing row shows its hint or a "Reveal hint" button.
- Each reveal calls `spendHint()`, increments `attemptHints` (which removes the no-hint bonus) and adds the label to `revealed`.
- `revealed` and `attemptHints` reset in `openScenario`. `resetDesign` clears `lastRes` but keeps `revealed`.
- `tips[]`: all 39 scenarios have exactly 3. Only `scripts/build-ebook.js` reads them.
- Reader: `Reader.html` builds `article.rdcol.story` or `.standard`. `<html lang="en">`, and no element sets `lang`.
- Briefs: `<div class=brief>` holds the English `brief`. No `brief_hi`.

## W3-5: Hint order

New state: `tipsShown` (number, 0 at the start of each attempt).

`hintBtn()` order:
1. No failing check → "All checks pass" toast, as today.
2. The scenario has unshown tips (`tipsShown < tips.length`) → `tipsShown++`, toast "Tip k of n" with `tips[k-1]`, open the Scenario tab, list the shown tips under **Tips** in the panel. Tips are shown in data order, one per click.
3. Otherwise → the current failing-check logic unchanged (first failing, unrevealed check; or "All hints revealed").

- Applies to all `tips[]`. Every scenario has 3, so the order is tip 1, tip 2, tip 3, then check hints. The roadmap says "tip 1, then tip 2, then the check hint"; showing all tips is the superset and matches this task's "through all available `tips[]`". Noted for the user.
- Tips do **not** call `spendHint()` and do **not** raise `attemptHints`: a nudge that costs a hint or the bonus would push learners to skip it. Check hints keep today's cost.
- The per-row "Reveal hint" button still reveals that row's check hint directly. It is an explicit request for that check.
- The Tips list shows before and after Check (unlike `hintsHTML()`, which hides after Check), so the tips stay readable while fixing.
- Reset: `openScenario`, `freeBuild` and `resetDesign` set `tipsShown=0`. `resetDesign` also clears `revealed` and `attemptHints` (it already clears `lastRes`).
- Free build and custom scenarios have no tips, so their Hint goes straight to check hints.
- All-checks-pass keeps precedence: a passing design gets "press Check design", not a tip.

Existing tests that assume the first Hint shows a check hint, to migrate:
- `slice1`: "Hint persists in the Scenario panel" (Tips list satisfies it); "second Hint reveals a different failing check" → walk past the tips first.
- `slice24`: "Hint before Check shows the hint inside its checklist row" → press Hint 3 + 1 times on b1, then check the row.

## W3-6: language marking and Hinglish briefs

`lang="hi-Latn"` (Hinglish is Hindi written in Latin script):
- `article.rdcol.story` gets `lang="hi-Latn"`: full story, mini story and "coming soon" text are all Hinglish.
- In Standard mode, the Hinglish nudge (".rdnudge", "Is topic ki ek … Hinglish kahani bhi hai") gets `lang="hi-Latn"`. The rest of Standard stays unmarked (English, inherited `en`).
- The brief gets `lang="hi-Latn"` only while the Hinglish brief is showing.

`brief_hi`:
```ts
type BriefHi = string;                 // Hinglish, same meaning as brief; no C7 name, no emoji
type BriefLang = 'standard' | 'hi';    // STORE key 'ui.briefLang', default 'standard'
```
- Added to all 39 built-in scenarios. Custom scenarios have none, so no switch.
- Switch beside the brief: `<div class="briefsw rdtabs" role=group aria-label="Brief language">` with two `aria-pressed` buttons, "Standard" and "Hinglish". `role=group`, not `tablist`, because there are no tab panels. It reuses the reader's `.rdtabs` look.
- The choice is stored in `ui.briefLang` and read on every render, so it survives reloads and scenario switches. A missing or unknown value reads as `standard`.
- If the current scenario has no `brief_hi`, the switch is not rendered and the Standard brief shows, whatever the stored choice.
- Height: the switch is one compact row above the brief (smaller padding than the reader tabs). Budget at 1440×900: Day 5 worst Requirements top was 467 px, so ~30 px more stays under 600.

## Tests
- Unit `tests/w3-5-w3-6-tips-hinglish.test.js`: 39 ids unchanged; every scenario has 3 non-empty tips in order, with no C7 name or emoji; every scenario has a non-empty `brief_hi` that differs from `brief`, with no C7 name or emoji; app reads `tips`; reader sets `lang="hi-Latn"`.
- e2e `tests/e2e/slice57.js` at 1440 and 375: Hint order tip 1 → tip 2 → tip 3 → failing check hint, reset on scenario switch and on Reset; reader story has `lang="hi-Latn"`, Standard does not; switch toggles brief / `brief_hi` and sets `lang`; persists across reload and scenario switch; hidden on a custom scenario; Requirements top < 600 at 1440×900 on all 39.
