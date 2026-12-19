# Week 4 plan · retention and growth (Days 1–7)

Overlap first (see `OVERLAP.md`): W4-1 and W4-2 already shipped in Week 1 Day 6; W4-3 meta/`og.png` shipped, card missing; W4-6 already off; W4-7 later.

| Day | Item | Deliverable | Gate |
|---|---|---|---|
| 1 | Overlap check, design, plan, regression guard for the already-shipped W4-1/W4-2/W4-3-meta/W4-6 | `OVERLAP.md`, `DESIGN.md`, `WEEK4-PLAN.md`, `tests/w4-overlap.test.js`, `tests/e2e/slice59.js` | Unit all pass; full e2e ALL PASS incl. slice59; selftest 51/0; axe 0; overflow 0; payload unchanged |
| 2 | **W4-3 share card**: `js/share.js`, File menu "Share card", result-panel button, 1200×630 PNG with title, stars, URL and the diagram | Card downloads as `sysdraw-card-<id>.png`; unit + slice60 | Download captured in e2e at 1440 and 375 is a 1200×630 PNG; no CSP violations; no new hex literals; axe 0 |
| 3 | **W4-3 polish**: long/custom titles, free build, not-checked state, optional native share (`navigator.canShare` files) with download fallback | slice60 extended | All states render; fallback downloads; payload within budget |
| 4 | **W4-4 trust block** (needs user answers: feedback destination, ebook location) | Landing footer: built by xdev200, Feedback, Changelog dialog, Ebook CTA | Landing contains "xdev200", feedback link, ebook link; links return 200; axe 0; overflow 0 at 375 |
| 5 | **W4-5 streak activity** (product decision: story read, Check, both, or neither) | `touchStreak(src)` extracted from `award()`, wired to approved sources | If approved: reading one story on a new day increments the streak; existing streaks unchanged; slice35 still passes |
| 6 | Retention polish from Week 4 findings (e.g. streak display when a day was missed, daily badge visibility) only if no decision is pending; otherwise W4-4/W4-5 follow-ups | Small slices | Existing gates |
| 7 | Week 4 verification and `WEEK4-SUMMARY.md`; W4-6 confirmed off; W4-7 noted as later | Summary, gate outputs | Full gates; saved-design compatibility (slice19) |

Per day: sketch first, small commits as xdev200, before/after outputs, no push, merge or deploy without the user's go-ahead.

## Decisions for the user (Days 2–7)
1. **W4-4 feedback link:** where should feedback go? No channel exists in the repo. Options: a GitHub issues URL, an email address, or a form.
2. **W4-4 ebook CTA:** the ebook PDF is excluded from the deploy (`ebook/` in `.vercelignore`; live `/ebook/SysDraw-Learning-Guide.pdf` is 404). Options: publish the PDF on the site, or link a store page (Gumroad/KDP).
3. **W4-5:** should a story read, a Check, both, or neither count as streak activity? Default if unanswered: keep solves only.
