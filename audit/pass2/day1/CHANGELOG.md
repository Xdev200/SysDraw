# Pass 2 · Day 1 changelog

Branch `audit-pass2/week1`, cut from `master` 804895e. Not merged, pushed or deployed.

| Commit | Item | Change |
|---|---|---|
| 268c112 | W5-9 | `tests/e2e/slice6.js` writes its onboarding screenshot to `os.tmpdir()/sysdraw-onboarding.png`, not the repo root. |
| 14f7103 | W1-1 | `AFFILIATES:[]` in `js/config.js`. slice7 now checks the default config renders no `.aff` and no "placeholder" text. Rendering, disclosure and click tracking stay covered by an injected test affiliate. README rows updated. |
| 62d207e | W1-2 | Grading integrity (see below). Adds `tests/e2e/slice18.js` (15 checks) and reference solutions for e1–e4. README grading line updated. |

## W1-2: grading rules

- **Required parts gate the score.** A failed "Uses X" check caps the result at **0★**.
- **Only components this brief needs** (cap **1★**). Each of the 39 scenarios gets an `allow:[…]` list built from three sources: `required`, the types in its reference solution, and the types in its starting design. Some components are always allowed:
  - backend: DNS and Monitoring;
  - frontend: DNS, CDN and Error Tracking.

  Client and Mobile App count as the same component. When this check fails, the hint names the extra components, e.g. "Not needed here: Message Queue. Remove it."
- **Arrows point downstream, caller → callee** (cap **1★**). Two kinds of arrow fail this check:
  - an arrow into Client, Mobile App or Browser, unless it comes from an in-browser piece (Service Worker, State Store, Client Cache, Web Worker, Design System);
  - an arrow out of SQL, NoSQL, Replica, S3 or Object Storage, unless it goes to another data store (replication) or to Monitoring.

  When this check fails, the hint names the arrow, e.g. "Reverse: SQL DB → Web/App Server."
- The results line explains a cap: "82% of checks passed · Capped at 0★ until "Uses SQL DB" passes".
- Saved designs still work:
  - the graph format is unchanged;
  - an old saved design that includes a component now outside the allow list still loads;
  - stored `P.best` is never regraded.

  slice18 covers both of the last two points.

## Acceptance

| Test | Before | After |
|---|---|---|
| `git status` after `run-all.js` | `onboarding.png` rewritten | unchanged (md5 e3bf28c2… before and after) |
| `.aff` / "placeholder" in Learn first, all 39 scenarios | 39/39 have it | 0/39 |
| `.aff` / "placeholder" on results | yes | no |
| Kitchen sink (every component, every pair wired), 39 scenarios | 34 at 3★, 2 at ≤1★ | 0 at 3★, **39 at ≤1★** (b1 0★) |
| b1 Client → Server | 78%, 1★ "Solved!", model answer shown | 82%, **0★**, capped by "Uses SQL DB" |
| Reference solutions at 3★ | 35/35 (20 backend + 15 frontend) | **39/39** (+ e1–e4) |

## Checks, before → after

| Check | Before | After |
|---|---|---|
| `run-all.js` | ALL PASS, 271 PASS lines, 17 slices | ALL PASS, 285 PASS lines, 18 slices (slice7 −1, slice18 +15) |
| `#selftest` | 24 PASS / 0 FAIL | 24 PASS / 0 FAIL |
| `story-lint.test.js` | PASS (22 cases) | PASS (22 cases) |
| `snippets.test.js` | 15/15 | 15/15 |
| axe violations (rules / nodes): landing | 2 / 20 | 2 / 20 |
| appFirst | 2 / 2 | 2 / 2 |
| checkResult (b1 partial) | 3 / 3 | 2 / 2 |
| campaign | 4 / 93 | 4 / 93 |
| learn | 2 / 3 | 2 / 3 |
| reader | 2 / 2 | 2 / 2 |
| profile | 4 / 45 | 4 / 45 |
| inspect | 2 / 2 | 2 / 2 |
| Lighthouse local landing mobile (perf/a11y/bp/seo) | 58/96/100/100 | 58/96/100/100 |
| landing desktop | 91/96/100/100 | 91/96/100/100 |
| app mobile | 58/100/100/100 | 58/100/100/100 |
| app desktop | 91/100/100/100 | 91/100/100/100 |

- The checkResult axe delta (−1 `region`) does not come from an accessibility fix. b1 partial now scores 0★, so the "Scenario solved" toast that sat outside a landmark no longer appears.
- Lighthouse ran only against the local server (`tests/e2e/serve.js`, no compression). That is why local mobile perf reads 58 while live reads 82 in Pass 1. Live is unchanged because nothing was deployed.

## Artifacts

- `before/` and `after/` each hold:
  - `checks.json`, `run-all.txt`, `lighthouse.txt`, `unit.txt`;
  - `b1-partial-results.png`: results panel for b1 Client → Server;
  - `learn-first.png`: the Learn first block on its own;
  - `learn-first-full.png`: the full page.
- Tools in `audit/tools/`:
  - `day1.js`: selftest, axe, kitchen sink, solutions, affiliate scan;
  - `b1shot.js`;
  - `lh-day1.sh`.

  The "before" b1 screenshot was taken from a temporary worktree of 804895e on port 8766, which was removed afterwards.

## Judgement calls

- **Allow-list source.** The brief says "required plus reference solution". I also added the starting-design types, because otherwise keeping a component the incident gave you would be penalised. This changes only a5, where the start has a SQL DB and the reference replaces it with NoSQL.
- **Always-allowed components.**
  - Backend: DNS and Monitoring are never "unrelated" in a real system.
  - Frontend: DNS, CDN and Error Tracking for the same reason.

  Without these, b2 plus Monitoring would cap at 1★, which teaches the wrong thing.
- **Client and Mobile App are interchangeable** for the allow list only. The "Uses Client" required checks still apply.
- **Tight frontend lists.** Most frontend allow lists are exactly the `required` set, because the reference solutions use nothing extra. Adding a sensible extra caps at 1★. Examples are an Origin Cache in fb1, or a Feature Flags service anywhere except fa2. This is the scenario where the rule feels strictest. I'd revisit it with real play data before loosening it.
- **Caps instead of extra checks.** The two sanity rules cap at 1★ rather than counting as ordinary checks. With 8–12 checks per scenario, one failed check would still leave 2★, and that misses the "≤1★ kitchen sink" target.
- **Flow rule is narrow on purpose.** It catches only arrows into a client and arrows out of a data store. Worker → Cache, Worker → Search and Monitoring → anything all appear in reference solutions, so a general ordering by tier would have broken them. State Store / Web Worker → Browser stays legal because `fState` and `fWorker` already accept those arrows.
- **Forbidden components** ("No Queue" in b1) keep their old single-check weight. They also fall outside the allow list, so they now cap at 1★ as well.
- **Expert e1–e4** are not live and had no reference solutions. I wrote solutions from each model answer, so the allow lists are proven 3★-solvable (`tests/e2e/solutions.js`). slice8 grades them too.

## Notes

- `onboarding.png` was already modified in the working tree before Day 1 (not committed; backup in `/workspace/sysdraw-untracked-backup/`). It stays uncommitted and untouched.
- slice7's http-fallback step starts `python3 -m http.server 8765`. When `serve.js` already holds 8765, that start silently fails and the step passes against `serve.js` instead. Not changed today.
