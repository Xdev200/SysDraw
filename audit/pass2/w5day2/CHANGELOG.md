# Week 5 Day 2 · W5-11 dead Pro code cleanup

Branch `audit-pass2/week5`, base `1f72701` (Day 1). Local commit only; nothing pushed, merged or deployed.

## Removed
| File | Removed |
|---|---|
| `js/app.js` | `showPricing(reason)` modal body (plans, comparison table, license input, deactivate button); `checkout(plan)`, `applyLicense()`; checkout return `?license=KEY`; `#goPro`/`#proTag` lines in `updateHeader`; `$('#{goPro}').onclick` |
| `js/game.js` | `licChecksum`, `validLicenseFormat`, the old `activateLicense` body (format check, optional verify fetch, profile writes), `deactivatePro` |
| `js/config.js` | `CURRENCY`, `PRICING`, `PRO_FEATURES`, `PAYMENT`, `LICENSE` and their comments |
| `css/app.css` | `/* pricing */` block: `.plans`, `.plan`, `.plan.feat`, `.price`, `.cmp`, `.lic`, and the `.lic input` parts of line 73. `.form input,.form textarea{…}` kept for the custom-scenario form |
| `index.html` | hidden `#proTag` (logo) and `#goPro` button |

Raw bytes removed: `js/app.js` 3,107 · `js/game.js` 833 · `js/config.js` 1,367 · `css/app.css` 1,062 · `index.html` 220 = **6,589 bytes** (gzip -9 across the five files: 48,999 → 46,696, −2,303 bytes).

## Kept
- `PRO_ENABLED:false`, `FREE`, `isPro()`, `proLocked()`, `isFreeScenario`, `data-pro` lock marks.
- `function showPricing(){}` empty stub (call sites at the model answer, scenario lock, hints, Export PNG and custom scenario gates; `#show=pricing` route; `slice2`, `slice43`, `slice47`, `slice49`, selftest).
- `async function activateLicense(_k){return false}` and the `window.SysDraw.activateLicense` export (`slice2`).
- `pro:false, plan:'', license:''` in `defProfile()`; `PKEY='profile.v1'`; `SCHEMA_VERSION=1`. A saved profile with `pro:true, plan:'yearly', license:'SAVED-KEY-1'` loads and re-saves with every field intact (new unit test).
- The unreachable "Unlock with Pro" branch (`js/app.js` model answer) stays; it costs little and is never shown while `isPro()` is true.
- `data/concepts.json` untouched.

## Tests updated
- Selftest (`js/app.js`): `validLicenseFormat` check → asserts `licChecksum`, `validLicenseFormat`, `deactivatePro`, `CONFIG.PRICING/PAYMENT/LICENSE` are gone; `#goPro` hidden check → `#goPro` and `#proTag` absent. Still 51 checks.
- `tests/e2e/slice2.js`: `#goPro` hidden → both elements absent; `activateLicense` call no longer uses the removed `licChecksum`.
- `tests/e2e/slice44.js` (not in the Day 1 list): it probed the mono font by building a `.lic` input, and `.lic input` was the only rule that used `--font-mono`. The probe now reads `var(--font-mono)` on a plain element, so it still checks that the mono token resolves to the mono stack. The mono font file stays in `fonts/`.
- New `tests/w5-11-pro-cleanup.test.js` (8 tests): no pricing/checkout/license code, config, markup, CSS or `#goPro`/`#proTag` in the shipped files; form input styles kept; stubs in place; key/schema/defaults unchanged; Pro off and inert; saved profile round-trip; fresh profile still writes the three fields.

## Bundle check
No `PRICING`, `PRO_FEATURES`, `PAYMENT`, `CURRENCY`, `CONFIG.LICENSE`, `licChecksum`, `validLicenseFormat`, `deactivatePro`, `applyLicense`, `checkout(`, `licMsg`, `licIn`, `goPro`, `proTag` or pricing markup/CSS remains in `index.html`, `css/app.css`, `js/config.js`, `js/game.js`, `js/app.js` (the only mentions are the two selftest assertions that check they are gone).

## Inline handlers for Day 3 (W5-10)
52 → **49** inline `on*="…"` attributes (46 `onclick` + 1 `oninput` + 1 `onkeydown` + 1 `ontoggle`). The 3 removed were `checkout`, `applyLicense` and `deactivatePro();updateHeader();showPricing()` inside the pricing modal.

## Gates
Baseline = `audit/pass2/w5day1/after` (`1f72701`).

| Gate | Day 1 | Day 2 |
|---|---|---|
| Unit tests (`tests/*.test.js`) | 392 / 392 | **400 / 400** (+8) |
| `snippets` | 15 / 15 | **15 / 15** |
| `story-lint` | 22 cases PASS | **22 cases PASS** |
| e2e `run-all.js` with `AXE_CORE` | 1,912 PASS, 64 slices | **1,912 PASS, 64 slices, ALL PASS** |
| `slice2` / `slice19` / `slice43` / `slice44` / `slice47` / `slice49` | 11 / 22 / 51 / 31 / 22 / 88 PASS | **11 / 22 / 51 / 31 / 22 / 88 PASS** |
| Selftest | 51 pass, 0 fail | **51 pass, 0 fail** |
| Axe color-contrast (96 states) | 0 violations | **0 violations** (0 below threshold, 290 incomplete) |
| Day 7 screens axe (9 screens) | 0 serious | **0 serious** |
| Keyboard flow | 6/6, 3★, 0 mouse | **6/6, 3★, 0 mouse** |
| Layout overflow 375 / 768 / 1440 | 0 | **0** |
| Payload compressed (landing / app) | 28 req / 192.3 KB | **28 req / 190.4 KB** (−1.9 KB) |
| Payload plain | 28 req / 604.5 KB | **28 req / 598.1 KB** (−6.4 KB) |
| Controls signatures | — | **identical to Day 1** |
| 72 audit screenshots | 72 ok | **72 ok** |

First gate run had 1 e2e failure (`slice44` mono probe, see above); after the probe change the full rerun is ALL PASS.

`onboarding.png` clean; untracked audit and ebook-preview files untouched. No storage schema change.
