# Pass 2 · Week 5 · Day 7 CHANGELOG: Week 5 verification and summary

Branch `audit-pass2/week5`, from Day 6 polish `bb55552`. Local commit only; nothing pushed, merged or deployed. No product code changed.

## Verification
Fresh full pass on the unchanged Day 6 code: `node --test tests/*.test.js`, `node tests/snippets.test.js`, `node tests/story-lint.test.js`, and `CHROME=/usr/bin/google-chrome TOOLS=/workspace/w2d4-tools/node_modules AXE_CORE=… audit/tools/w2-gates.sh after audit/pass2/w5day7`.

| Gate | Week 4 tip (`6500ff5`) | Day 1 (`1f72701`) | Day 6 final (`bb55552`) | Day 7 |
|---|---|---|---|---|
| Unit tests (`tests/*.test.js`) | 379 / 379 | 392 / 392 | 431 / 431 | **431 / 431** |
| `snippets` | 15 / 15 | 15 / 15 | 15 / 15 | **15 / 15** |
| `story-lint` | 22 cases PASS | 22 cases PASS | 22 cases PASS | **22 cases PASS** |
| e2e (`run-all.js` with `AXE_CORE`) | 1,912 PASS, 64 slices | 1,912 PASS, 64 slices | 2,365 PASS, 67 slices | **2,365 PASS, 67 slices, ALL PASS, 0 FAIL** |
| Selftest | 51 pass, 0 fail | 51 pass, 0 fail | 51 pass, 0 fail | **51 pass, 0 fail** |
| Axe color-contrast (96 states) | 0 violations | 0 violations | 0 violations | **0 violations** (0 below threshold, 290 incomplete) |
| Day 7 screens axe (9 screens) | 0 serious | 0 serious | 0 serious | **0 serious, 0 errors** |
| Keyboard flow | 6/6, 3★, 0 mouse | 6/6, 3★, 0 mouse | 6/6, 3★, 0 mouse | **6/6, 3★, 0 mouse** |
| Layout overflow 375 / 768 / 1440 | 0 | 0 | 0 | **0** |
| Payload compressed (landing / app) | 28 req / 192.3 KB | 28 req / 192.3 KB | 28 req / 191.2 KB | **28 req / 191.2 KB** |
| Saved-design compatibility (`slice19`) | 22/22 | 22/22 | 22/22 | **22/22 PASS** |
| Controls / 72 shots | — | — | Day 6 | **identical to Day 6** |

## Roadmap and generated output
- W5-11 (Day 2), W5-10 (Day 3) and W5-6 (Days 4–6) are closed; W5-1..W5-5, W5-7..W5-9 shipped in Week 1 and are guarded by `tests/w5-overlap.test.js`. The four W5 unit suites pass 51/51.
- A fresh `scripts/build-pages.js` run reproduces the committed `learn/` and `sitemap.xml` byte for byte (`learn-build-check.txt`).
- `sitemap.xml` has 417 unique URLs. C7 and extra brand-name lists: 0 hits; emoji 0 (`brand-scan.txt`).

## Summary
`WEEK5-SUMMARY.md` (this folder): day-by-day table, dispositions for W5-1..W5-11, gate table across the week, open items, and the replay/push/deploy checklist.

`onboarding.png` clean; untracked audit and ebook-preview files untouched. No storage change.
