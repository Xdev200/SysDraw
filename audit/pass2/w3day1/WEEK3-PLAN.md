# Week 3 plan: Language and storytelling, proposed split for Days 2–7

Dependencies from `audit/10-roadmap.md`: W3-3 needs W3-2; W3-4 needs W1-7 (done); W3-5 needs W1-6 (done); W3-6 needs W3-3. **W3-2 must land before W5-6 (pre-rendered pages) and before the next ebook rebuild** (weekly routine, Mondays around 9 AM IST), so it goes first.

| Day | Item | Gate |
|---|---|---|
| 1 | Overlap check, sketch, baseline. W3-1 verified (already shipped in `665ade0`). **W3-7** landing demo claims made qualitative | slice22 passes; 39 reference solutions 3★; slice52: no unlabelled number in landing demo checks or the feedback mini card; slice50 still passes |
| 2 | **W3-2a** rename map finalised; scenario titles and briefs (backend 24) in Kulhad Labs framing; ids unchanged | name-list grep over backend scenario text = 0; saved designs and progress load unchanged (slice19); reference solutions 3★ |
| 3 | **W3-2b** frontend titles and briefs (15); component labels and descriptions; rule hints, tips, models; landing "Redis Cache"; ebook rebuilt locally (not committed unless asked) | grep over all rendered scenario and component text = 0; ebook link check 0 dead links; slice50 labels fit after renames |
| 4 | **W3-4** remaining microcopy (#6–#9, #12–#16, #18, #20, the open parts of #8, #10, #11) and #19 landing "SPOF" wording | each After string present, each Before string gone; existing e2e strings migrated |
| 5 | **W3-3** `storyId`, cast intro per scenario, "Read the story" link after Check | all 39 resolve a story; link opens the reader in story mode; stories still load lazily |
| 6 | **W3-5** Hint shows tip 1, tip 2, then the failing check's hint. **W3-6** `lang="hi-Latn"` on Hinglish blocks, optional `brief_hi` with Standard/Hinglish switch | Hint order as stated; axe no language issues; switch persists |
| 7 | **W3-8** story hooks and analogy reuse (P3), only if the stories owner agrees; otherwise verification. Week 3 summary | ≤40 hooks share an opening 3-word phrase; story-lint passes; full gates, smoke at 375/768/1440 |

Per day, as in Weeks 1–2: sketch first, small commits, before/after outputs, no push or deploy without approval.
