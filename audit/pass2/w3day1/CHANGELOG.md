# Pass 2 · Week 3 · Day 1

Branch `audit-pass2/week3` from `441c200` (same tree as production main). Local commits only.

## What shipped

- **Overlap check** (`OVERLAP.md`): W3-1 was already shipped in Week 1 Day 3 (`665ade0`). W3-4 is partly done through W1-1, W1-7, W1-9, W1-10 and W2-7. W3-2, W3-3, W3-5, W3-6, W3-7 and W3-8 had not started.
- **Sketch and plan** (`DESIGN.md`, `WEEK3-PLAN.md`): `storyId` / `castIntro` resolution, `brief_hi` and the brief language switch, and a proposed W3-2 rename map. Ids stay the same, so no saved-design migration is needed.
- **W3-1**: verified only. slice22 passes 13/13, including "Server → Replica alone fails 'Database has a replica / failover copy'". slice18: all 39 reference solutions grade 3★. No code change. Output: `w3-1-verify/`.
- **W3-7** (`9a8ba0b`): the landing demo checks no longer show numbers nothing measured.

| Where | Before | After |
|---|---|---|
| Problem state | p99 840ms | Slow responses under load |
| Problem state | Scale: 1 instance | Scale: a single instance |
| Fix state | p99 < 25ms | Fast reads: cache serves hot data |
| Fix state | Scale: 100K RPS | Scales out: add servers behind the load balancer |
| "Get feedback" mini card | p99 < 25ms | Fast reads from cache |

The wording is qualitative rather than labelled "illustrative". "Scales out: add servers behind the load balancer" is microcopy #19's After text. "SPOF on one server" stays for W3-4 (#19). Node labels, edges, colours and saved designs are unchanged.

## Commits

| Commit | What |
|---|---|
| `2791fef` | Overlap check, design sketch, Week 3 plan |
| `9a8ba0b` | W3-7 landing demo checks |
| `c29d135` | e2e slice52 |
| `3ccc2ae`, `89e3ebc` | Baseline outputs, W3-1 verification, slice52 old/new runs, images |

slice52: 36 checks (both states, 1440 and 375, each state visited twice; mini cards). On `441c200` it fails 10 (the numeric checks in both states at both widths, both visits, plus the mini card at both widths). With the fix it passes 36/36. slice50 label checks still pass.
| this commit | CHANGELOG and after-gate outputs |

## Gates

| Gate | Before (`441c200`) | After |
|---|---|---|
| unit | 43/43 | 43/43 |
| e2e | 1155 PASS, ALL PASS | 1191 PASS, ALL PASS (+36 slice52); slice22 13, slice50 14, slice51 58 |
| selftest | 51 pass / 0 fail | 51 pass / 0 fail |
| axe colour-contrast, 96 states | 0 (401 incomplete) | 0 (401 incomplete) |
| controls inventory | — | identical to before |

Caveat: the baseline gate run started at `441c200`, but the W3-7 edit landed while it was still taking the 72/96 screenshots. So the gate runner's "before" screenshots already show the new check wording, and the pixel diff against "after" (72 identical 70, 96 identical 90, none over 1 %) says nothing about W3-7. The gate numbers are unaffected: run-all finished before slice52 existed (1155, no slice52 lines). The before/after evidence for W3-7 is the element screenshots in `images/`, taken at 09:15–09:16 IST (before) and 09:18 IST (after).
