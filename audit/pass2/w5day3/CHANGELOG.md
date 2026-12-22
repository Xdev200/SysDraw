# Week 5 Day 3 · W5-10 delegated listeners and CSP `script-src 'self'`

Branch `audit-pass2/week5`, base `fd56267` (Day 2). Local commit only; nothing pushed, merged or deployed.

## Changed
| File | Change |
|---|---|
| `js/app.js` | Inline `on*="…"` attributes in generated markup → `data-act` / `data-toggle`; new dispatcher (allow-listed `ACTIONS`, `INPUTS`, `KEYS`, `TOGGLES`) with one delegated listener per event type |
| `js/guide.js` | Learn topic rows, search box, module tiles, back/pager buttons, concept pager, "Full screen", related chips → `data-act`, `data-input="learnSearch"`, `data-keys="clickOnEnter"` |
| `js/reader.js` | Mode tabs, pager, back/close, angle/also/related links, story nudge, mini/coming-soon "Standard padho", quick-check options, teaser, "Fix dikhao" → `data-act` (`readerMode`, `readerGo`, `readerBack`, `readerClose`, `readerAnswer`, `readerReveal`) |
| `js/onboarding.js` | Tour skip (× and button) and Next → `data-act="tourSkip"` / `data-act="tourNext"` |
| `vercel.json` | CSP `script-src 'self' 'unsafe-inline'` → `script-src 'self'`; every other directive unchanged |

Inline `on*="…"` attributes in `index.html` + `js/*.js`: 49 (46 `onclick`, 1 `oninput`, 1 `onkeydown`, 1 `ontoggle`) → **0**. Markup now carries 55 data attributes: 52 `data-act`, 1 `data-input`, 1 `data-keys`, 1 `data-toggle`.

## Delegation architecture
- Markup carries the action name and its arguments in `data-*` attributes (`data-id`, `data-i`, `data-mode`, `data-lang`, `data-tier`, `data-ctx`). No code strings in attributes.
- `click` → `document` listener, `e.target.closest('[data-act]')`, runs `ACTIONS[name]` only if the name is an own property of `ACTIONS`.
- `input` → capture-phase `document` listener on `data-input`. Capture is needed because `slice11`/`slice12` dispatch a non-bubbling `input` event on the Learn search box, and the old `oninput` attribute fired on it.
- `keydown` → `document` listener, `closest('[data-keys]')`; `clickOnEnter` clicks the element on Enter (Learn topic rows).
- `toggle` → capture-phase `document` listener on `data-toggle`, because `toggle` does not bubble; `learnOpen` stores the Learn-first `<details>` state.
- Unknown names are ignored. Handlers bound directly with `.onclick` on static elements in `index.html` are unchanged (they are not inline attributes).

## Tests
- New `tests/w5-10-csp-delegation.test.js` (6 tests): no inline `on*="…"` attributes; no inline `<script>`, `eval`, `new Function` or `javascript:` URLs; CSP `script-src 'self'` without `'unsafe-inline'`, other directives unchanged; every data-* action name in markup is in the allow-list; one delegated listener per event type, toggle in capture phase; storage keys and schema unchanged.
- New e2e `tests/e2e/slice65.js` (202 PASS at 1440 and 375): served CSP is `script-src 'self'`; each former inline control is exercised by what it does; 0 `securitypolicyviolation` events; 0 console/page errors.
- Existing tests whose selectors were updated to the new attributes:
  - `tests/e2e/slice9.js`: `.gfull,[onclick*=openReader]` → `.gfull`
  - `tests/e2e/slice32.js`: campaign card `.trk .mn[onclick*="openScenario('b3')"]` → `.trk .mn[data-act="openScenario"][data-id="b3"]`
  - `tests/e2e/slice41.js`: message "inline onclick handlers + concept card work under CSP" → "delegated click actions + concept card work under CSP"
  - `tests/vercel-config.test.js`: expected CSP now `script-src 'self'`
  - `tests/w4-3-share-card.test.js`: `id=shareRes onclick="SysDrawShare.shareCard()"` → `id=shareRes data-act="shareCard"`
  - `audit/tools/day7-smoke.js`: campaign card lookup by `onclick` → `dataset.act=='openScenario' && dataset.id=='b1'`

## Gates
Baseline = `audit/pass2/w5day2/after` (`fd56267`). Day 3 = `audit/pass2/w5day3/after/`.

| Gate | Day 2 | Day 3 |
|---|---|---|
| Unit tests (`tests/*.test.js`) | 400 / 400 | **406 / 406** (+6) |
| `w5-10-csp-delegation` | — | **6 / 6** |
| `snippets` | 15 / 15 | **15 / 15** |
| `story-lint` | 22 cases PASS | **22 cases PASS** |
| e2e `run-all.js` | 1,912 PASS, 64 slices, ALL PASS | **2,114 PASS, 65 slices, ALL PASS, 0 SKIP** |
| `slice65` (new) | — | **202 PASS** |
| `slice9` / `slice32` / `slice41` | 19 / 20 / 10 PASS | **19 / 20 / 10 PASS** |
| Selftest | 51 pass, 0 fail | **51 pass, 0 fail** |
| Axe color-contrast (96 states) | 0 violations (290 incomplete) | **0 violations** (290 incomplete, 0 below threshold) |
| Day 7 screens axe (9 screens) | 0 serious | **0 serious** |
| Keyboard flow | 6/6, 3★, 0 mouse | **6/6, 3★, 0 mouse** |
| Layout overflow 375 / 768 / 1440 | 0 | **0** (`docScrollW` = viewport) |
| Payload compressed (landing / app) | 28 req / 190.4 KB | **28 req / 191.2 KB** (+0.8 KB) |
| Payload plain | 28 req / 598.1 KB | **28 req / 600.7 KB** (+2.6 KB) |
| Controls signatures | — | **identical to Day 2** (`controls.txt` and `controls.json`) |
| 72 audit screenshots | 72 ok | **72 ok, identical listing to Day 2** |

### Axe tooling note
The first gate run's axe steps failed: `audit/tools/day7.js` and `audit/tools/w2-axe.js` inject axe-core with Playwright `addScriptTag({content})`, which inserts an inline `<script>`, and the new `script-src 'self'` blocks it. That is the audit tool, not the app. Both were rerun from copies in `/tmp` that load axe with `page.evaluate(axeSrc)` instead (CDP evaluation, not subject to CSP, the same way `tests/e2e/slice43.js` loads it); the repo tools are unchanged. The saved `axe/tool.txt` and `axe-all.txt` are from those reruns. Later gate runs need the same change, or `day7.js` / `w2-axe.js` should switch to `page.evaluate`.

The e2e suite was not affected: `slice43` uses `evaluate`, and `slice57`'s Puppeteer `addScriptTag({path})` still ran under the new CSP.

`onboarding.png` clean; `data/concepts.json` and the untracked audit and ebook-preview files untouched. No storage schema change.
