# Pass 2 · Week 3 summary (Days 1–7): language, Kulhad Labs framing, microcopy, story bridge, progressive hints, Hinglish, story hooks

Branch `audit-pass2/week3`, base `441c200` (end of Week 2 + landing label/arrow fixes). Every number below comes from each day's CHANGELOG (`audit/pass2/w3dayN/CHANGELOG.md`) and `after/` gate outputs. Local commits only — nothing pushed, merged, or deployed.

## Day by day

| Day | Roadmap | Goal | What shipped |
|---|---|---|---|
| 1 | W3-1, W3-7 | Accuracy verification + qualitative landing demo | Verified all 4 W3-1 accuracy fixes already shipped in Week 1 (`Server → Replica` still fails replica check; 39 reference solutions score 3★). Replaced unmeasured landing demo figures (`p99 840ms`, `p99 < 25ms`, `100K RPS`) with qualitative checks; `slice52`. |
| 2 | W3-2a | Remove third-party names from backend scenarios | All 24 backend scenarios in `js/scenarios.js` framed in Kulhad Labs world (21 updated; `b1`, `i5`, `e3` already clean). All scenario IDs unchanged; `w3-2a-backend-names.test.js` + `slice53`. |
| 3 | W3-2b | Remove third-party names from frontend scenarios, components, rule hints & landing | 15 frontend scenarios, shared `RL` rule hints, component labels/descriptions (`In-memory Cache`, `Object Storage`, `Search Index`), and landing demo cache node updated. Local ebook rebuild verified (922 pages, 991 internal links, 0 dead links; PDF not committed); `w3-2b-all-names.test.js` + `slice54`. |
| 4 | W3-4 | Remaining microcopy rewrites | Rewrote all 14 open/partial microcopy items (#6–#16, #18–#20) with 0 UI emoji reintroduced. Migrated `slice17`/`slice35` and fixed apostrophe escape in profile reset confirm; `w3-4-microcopy.test.js` + `slice55`. |
| 5 | W3-3 | Story bridge | Added `storyId` and one-line Kulhad Labs cast intro to all 39 scenarios; added `Read the story →` after Check opening reader in story mode with `← Back to scenario`. Preserved lazy loading of `data/stories.js`; `w3-3-story-bridge.test.js` + `slice56`. |
| 6 | W3-5, W3-6 | Progressive hints + Hinglish language support | Hint button walks scenario `tips[]` (Tip 1–3, free) before failing-check hints, resetting on switch/free-build/Reset. Added `lang="hi-Latn"` on Hinglish reader blocks and `brief_hi` on all 39 scenarios with persisted Standard/Hinglish switch; `w3-5-w3-6-tips-hinglish.test.js` + `slice57`. |
| 7 | W3-8 | Story hooks & analogy reuse + full Week 3 verification | Diversified all 140 `"Kulhad Labs …"` hooks (max opening 3-word phrase **47 → 3**), cut `"tapri"` analogy reuse (**52 → 28** stories), rebuilt `data/stories.js`; `w3-8-story-hooks.test.js` + `slice58` (1440/768/375 smoke). |

## Metrics, Week 3 start (`441c200`) → end (Day 7 HEAD)

| Metric | Week 3 start (`441c200`) | Day 6 (`7373cc9`) | Week 3 end (Day 7) |
|---|---|---|---|
| Unit tests (`tests/*.test.js`) | 43 / 43 | 300 / 300 | **308 / 308** (+265 new tests across 6 suites) |
| e2e (`tests/e2e/run-all.js` + `AXE_CORE`) | 1,155 PASS (51 slices) | 1,610 PASS (57 slices) | **1,652 PASS (58 slices, ALL PASS)** |
| Selftest | 51 pass, 0 fail | 51 pass, 0 fail | **51 pass, 0 fail** |
| Axe color-contrast (96 states) | 0 violations | 0 violations | **0 violations** (0 estimated below threshold) |
| Day 7 serious/critical axe (9 screens) | 0 serious, 0 errors | 0 serious, 0 errors | **0 serious, 0 errors** (reader `0v/0n/0serious`) |
| Reference solutions at 3★ | 39 / 39 | 39 / 39 | **39 / 39** |
| Saved-design compatibility (`slice19`) | PASS | PASS | **PASS** (all 39 scenario IDs & 49 component IDs unchanged) |
| C7 third-party names in scenarios/components/landing | Present across 21 backend + 15 frontend + components | 0 | **0** |
| Top story hook 3-word opening count | 47 (`"kulhad labs ke"`) | 47 | **3** (`"menu page pe"`, `"riya ne kulhad"`; gate ≤ 40) |
| Hooks opening with `"Kulhad Labs"` | 140 / 200 | 140 / 200 | **0 / 200** |
| Stories using `"tapri"` analogy | 52 / 200 (81 occ) | 52 / 200 | **28 / 200** (44 occ) |
| `story-lint` / `snippets` | 0 errors / 15 PASS | 0 errors / 15 PASS | **0 errors / 15 PASS** |
| Compressed payload (landing / app) | 27 req / 185.2 KB | 27 req / 185.2 KB | **27 req / 185.2 KB** (`stories.js` still lazy) |
| Layout overflow at 375 / 768 / 1440 | 0 | 0 | **0** |

## Commit count
- **44 commits** on `audit-pass2/week3` since `441c200` (including this summary commit): Days 1–7 sketches, before/after screenshots, implementations, unit/e2e acceptance tests (each verified failing on old code and passing on new), and CHANGELOGs.

## Decisions & open items for the user before pushing/deploying
1. **Day 3 minor component notes:** Monitoring still mentions Prometheus/Grafana and State Store still mentions Redux/Zustand (neither was on the audit C7 list or approved rename map). Easy to make generic if desired.
2. **Day 4 microcopy defaults:** Clear/Reset kept the Week 1 confirm dialogs (since Clear is undoable); locked toast uses `"Solve 60% of the {prev.tier} scenarios first."`; coach step 2 says `"orange dot"` to match the Blueprint palette.
3. **Day 5 story pairings:** `fb2`, `fb3`, `fb5`, `e1`, `e4` were judgement-call pairings where no direct `learn` story existed — easy to swap anytime.
4. **Day 6 defaults:** All 3 tips show free before the first check hint; Reset scenario also clears already-revealed hints; the 39 new `brief_hi` Hinglish briefs are ready for a tone pass if wanted.
5. **Ebook PDF:** Rebuilt and link-checked locally on Day 3 (0 dead links) and not committed; the Monday weekly ebook routine will pick up the renamed scenarios/components and updated stories once `main` is updated, or we can commit a fresh PDF during release if you prefer.
6. **Untracked files untouched:** `onboarding.png` restored clean; untracked `audit/0*.md`, `audit/10-roadmap.md`, `audit/11-risk-register.md`, `audit/data/`, `audit/screens/`, and `ebook-preview-*.png` are excluded from all commits.

## Mac replay readiness
When you give the go-ahead to push and/or deploy:
1. Export patches from the box with `git format-patch 441c200..HEAD` on `audit-pass2/week3`.
2. Copy patches to the Mac checkout `/Volumes/KIOXIA/AI_APPS/SysDraw` (currently clean on `main` at `1e22cf0`, `audit-pass2/week2` at `756b8ef`).
3. Apply with `git am --keep-cr` onto `main` (and `audit-pass2/week3` if tracking the branch), verify tree hash matches box `HEAD^{tree}`, fast-forward push, and deploy to Vercel only if explicitly requested.
