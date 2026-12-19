# Pass 2 · Week 3 · Day 7 DESIGN: W3-8 story hooks & analogy reuse, Week 3 verification and summary

Branch: `audit-pass2/week3` (base `7373cc9`). Local commits only.

## 1. Baseline measurements on `7373cc9`

Measured over all 200 stories in `data/stories.json`:

### Opening 3-word phrase distribution (hooks)
| Rank | Count | Opening 3-word phrase |
|---:|---:|---|
| 1 | **47** | `kulhad labs ke` |
| 2 | **39** | `kulhad labs ka` |
| 3 | **24** | `kulhad labs ne` |
| 4 | **10** | `kulhad labs ki` |
| 5 | **6** | `kulhad labs pe` |
| 6 | **6** | `kulhad labs mein` |
| 7 | **4** | `kulhad labs ko` |
| 8 | **3** | `riya ne kulhad` |
| 9 | **2** | `riya ne menu` |
| 10 | **2** | `kulhad labs ab` |

- Total hooks opening with `"Kulhad Labs"`: **140 / 200** (70%).
- Max opening 3-word phrase count: **47** (audit gate: **≤ 40**).

### Analogy prop reuse
- `"tapri"`: **52 / 200** stories (81 occurrences: 1 in `hook`, 50 in `beats.analogy`, 8 in other fields).
- `"chai"`: **87 / 200** stories (47 in `beats.analogy`).

### Baseline lint & snippets
- `tests/story-lint.test.js`: PASS (22 cases)
- `tests/snippets.test.js`: PASS (all 15 snippets ran in `node:vm` and matched)
- `scripts/build-stories.js`: 200 stories, all v3, 0 errors, 0 mini-analogies

## 2. Editing plan (W3-8)

1. **Diversify story hooks (target: max opening 3-word phrase ≤ 15, total `"Kulhad Labs"` openings ≤ 35):**
   - Rewrite ~105–110 of the 140 `"Kulhad Labs …"` hooks so they open directly with the scene, time, cast member, or user action (e.g. Riya, Naina di, Bablu bhaiya, Raju, Pune office, Friday evening rush, a customer tapping Pay, a support ping, an alert on Riya's screen) while keeping the exact same technical incident, numbers, and Kulhad Labs world.
   - Preserve every story's `id`, `title`, `format: 3`, word-count budget (`hook <= 55` words, `hook + beats` in `250..400`), spelling rules, banned-name rules, and `frame.problem` non-overlap rules checked by `scripts/lib/story-lint.js`.
2. **Reduce formulaic `"tapri"` analogy reuse (target: ≤ 25 stories, down from 52):**
   - Replace ~28–30 `"tapri"` analogies in `beats.analogy` with varied, natural everyday Indian analogies (bakery counter, railway ticket window, kirana dukaan, courier hub, cinema hall, tiffin service, hospital reception, library desk, bank token counter, parcel godown, sabzi mandi, dhaba kitchen, auto stand, tailor shop) where the new prop fits the concept cleanly.
   - Update any matching references in `mapping` (`Kya seekha`) and `limits` (`Analogy kahan tootti hai`) in those same stories so every story stays internally consistent.
   - Keep `"tapri"` in the ~20–24 stories where it genuinely fits best (the Kulhad Labs café origin stories).
3. **Sync and validate:**
   - Rebuild `data/stories.js` via `node scripts/build-stories.js`.
   - Confirm 0 errors from `story-lint`, `build-stories.js`, and `snippets.test.js`.

## 3. Acceptance tests & verification

- **Unit test (`tests/w3-8-story-hooks.test.js`):**
  - Verifies 200 stories in `data/stories.json` and `data/stories.js`, exact ID/hook sync between JSON and JS.
  - Verifies max opening 3-word phrase count ≤ 40 (and checks `"Kulhad Labs"` opening count reduced).
  - Verifies `"tapri"` story count ≤ 30.
  - Runs `story-lint` across all 200 stories (0 errors).
  - Verifies all 39 scenario `storyId`s resolve to valid stories.
  - Verified to **fail on `7373cc9`** and **pass on HEAD**.
- **e2e slice (`tests/e2e/slice58.js`):**
  - Week 3 integration & W3-8 smoke across **1440×900**, **768×1024**, and **375×812**:
    - Landing demo qualitative checks (no made-up numbers) + In-memory Cache node.
    - App scenario brief + Standard/Hinglish switch + progressive tips + Check + "Read the story →" opening edited hooks (`cdn`, `idempotency`, `api-gateway`) with `lang="hi-Latn"`.
    - 0 console errors, 0 page errors, 0 horizontal overflow.
- **Before/after screenshots:** `cdn`, `idempotency`, and `api-gateway` in the reader at 1440×900 and 375×812, plus side-by-side compares in `audit/pass2/w3day7/images/`.
- **Full gates on HEAD:** `w2-gates.sh`, `tests/e2e/run-all.js` with `AXE_CORE`, all `tests/*.test.js`, selftest, axe across 96 states.
- **Outputs:** `audit/pass2/w3day7/CHANGELOG.md` and `audit/pass2/WEEK3-SUMMARY.md` covering `441c200..HEAD`.
