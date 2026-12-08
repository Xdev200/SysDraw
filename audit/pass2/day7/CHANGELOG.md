# Pass 2 · Day 7 changelog (verification + wrap-up, no new features)

Branch `audit-pass2/week1`, on top of `987ea18`. No app code changed. Tools added: `audit/tools/day7.js` (week comparison measurements), `audit/tools/day7-smoke.js` (real-user smoke at 1440/768/375). Docs: `../WEEK1-SUMMARY.md`, `PUSH-PLAN.md`.

## Verification on HEAD
| Check | Result |
|---|---|
| `run-all.js` | 727 PASS / 0 FAIL / 36 slices (`verify/run-all.txt`) |
| `#selftest` | 49 |
| Unit | 11/11 (`verify/unit.txt`); story-lint + snippets 2/2 |
| slice19 legacy fixture | 22 PASS (`verify/slice19.txt`) |
| axe, 9 screens | serious = `color-contrast` only (landing 5, campaign 13, profile 36) |
| Lighthouse | `verify/lh/` (plain and compressed, mobile and desktop, Day 0 and HEAD) |
| Smoke 1440/768/375 | 54 PASS / 0 FAIL (`verify/smoke.txt`, screenshots in `smoke/`) |

Regressions fixed: none. Pre-existing issues found are listed in `../WEEK1-SUMMARY.md`.

## Day 0 baseline
`804895e`, checked out read-only as a git worktree at `/workspace/sd-day0`. Its own `run-all.js`: 271 PASS / 17 slices (`verify/day0-run-all.txt`). Both builds were served by `/workspace/sysdraw-week/serve-root.js` (a copy of the current `serve.js` with `ROOT` from the environment): ports 8775/8777 = Day 0 compressed/plain, 8776/8778 = HEAD compressed/plain.

## Week comparison
See `../WEEK1-SUMMARY.md` for the table. Side-by-side composites: `week/compare-*.png`, overview `week/week-overview.png`.
