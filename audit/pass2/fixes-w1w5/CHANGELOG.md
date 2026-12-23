# Remaining Weeks 1–5 issues: CHANGELOG

Branch `audit-pass2/week5`, base Week 5 Day 7 `7d36c6a`. Local commits only; nothing pushed, merged or deployed. All commits authored and committed as xdev200 <xdev200200@gmail.com>. No `data/*.json` change, no storage schema change.

The user asked to "Fix all the remaining issue" from the Weeks 1–5 review, then decided: replace TypeScript with generic wording; review and swap the story pairings for fb2, fb3, fb5, e1 and e4; tone pass on the Hinglish briefs; count story reads toward the streak only in Story mode.

## Items

| # | Item | Before | After | Commit |
|---|---|---|---|---|
| 1 | W1-8 canvas feedback after Check (P1, never built) | After a Check, ❌ rows were plain text; the canvas showed nothing about which parts failed | Failing checks outline their parts and arrows (`.fb`; dashed `.need-edge` where a part or arrow is missing). Each ❌ row label is a button ("Show on canvas") that outlines and pulses only that check, announces what was highlighted and what is missing, and on phones closes the Panel drawer. Outlines clear on the next edit. Reduced motion: outline shown, pulse animation not run. Works for backend (b1) and frontend (fb1) at 1440 and 375 | `1224696` |
| 2 | Story diagram font | `js/story-diagram.js` asked for "Source Sans Pro", not self-hosted | Asks for the self-hosted IBM Plex Sans. In the reader the CSS already applied IBM Plex Sans, so the before/after reader screenshots are identical | `0e4fbc8` |
| 3 | Monitoring / State Store descriptions | "Prometheus/Grafana", "Redux, Zustand" | "metrics and dashboards tools", "a single-store library, a lightweight store" | `cea5f52` |
| 4 | Week 1 carry-overs | Arrows not keyboard-focusable; campaign cards and Read first cards click-only; no way to see `backup.reset.*` / `corrupt.*` copies | Arrows are one Tab stop with labels, arrow keys, Enter to select, Delete to remove. Campaign and Read first cards are keyboard buttons (Enter/Space). File → Recover backups… lists Reset, quarantined and migration copies with Download and Restore | `2ae0142` |
| 5 | Tall share cards | 6-part vertical stack drawn at 0.57× | New `tall` layout with a full-height right panel: 0.73×. Normal and wide cards unchanged | `6f12fa2` |
| 6 | "(network angle)" wrap at 375 | "angle)" alone on the next line | Angle label wrapped in `<span class="nowrap">`; the whole "(network angle)" moves to the next line | `5ddf0be` |
| 7 | Old Pass 1 audit tools | Selected `.node rect`, which also matches icon rects | Select `.node>rect` | `69fd8c0` |
| A | TypeScript on /learn/ pages (user decision) | Named on 4 pages | Mapped at render time to "typed JavaScript" and phrase variants; 4 pages regenerated; ids and URLs unchanged. Generated pages now contain "TypeScript" 0 times | `6c21204` |
| B | Story pairings fb2, fb3, fb5, e1, e4 (user decision) | fb3 Notification System → websockets | fb3 → fsd-10-10 (notification inbox, aggregation, push). fb2 → fsd-10-13 (broken upload), fb5 → websockets (chat), e1 → availability, e4 → cap-theorem kept. All 39 scenario storyIds resolve to a story in `data/stories.json` | `6dfe396` |
| C | Hinglish brief tone (user decision) | Mixed "ho"/"hain" with "aap"; "thin"; "akela instance"; "design ko … design karo" | 10 of 39 `brief_hi` strings changed, grammar only: aap + hain (b2, e3, fb1, fb4, fi2, fa3), thi (a1, fb2), akele instance (i5), "naye sire se banao" (e4). Meaning, numbers and requirements unchanged | `c7e1b06` |
| D | Streak and story reads (user decision) | Any reader open counted | A reader open counts only in Story mode with a story; switching Standard → Story in the same open counts; a Check still counts. Storage unchanged | `0fdd958` |
| — | Test expectations updated | slice63 opened the streak story read in Standard mode; slice39 expected 11 File menu items | slice63 opens in Story mode; slice39 expects 12 items (Recover backups added). Both expectations were outdated by the intended changes above; the assertions themselves were not weakened | `242e5e8` |

## Skipped

- **Undo for panning** (Week 1 carry-over): panning changes only the view, is not saved, and undo of pans would interleave with design edits.
- **Lazy-load `share.js`** (Week 4 limit): existing tests and e2e slices read `SysDrawShare` at page load; the saving is about 7 KB.

## Verification (HEAD `242e5e8`)

Gate re-run: `CHROME=/usr/bin/google-chrome TOOLS=/workspace/w2d4-tools/node_modules AXE_CORE=… audit/tools/w2-gates.sh after audit/pass2/fixes-w1w5`, outputs in `after/`.

| Gate | Week 5 Day 7 (`7d36c6a`) | This work (`242e5e8`) |
|---|---|---|
| Unit tests | 431 / 431 | **493 / 493** |
| snippets | 15 / 15 | **15 / 15** |
| story-lint | 22 cases PASS | **22 cases PASS** |
| e2e | 2,365 PASS, 67 slices | **2,457 PASS, 70 slices, ALL PASS, 0 FAIL** (slice68 33, slice69 52, slice70 7) |
| Saved-design compatibility (slice19) | 22/22 | **22/22** |
| Selftest | 51 / 0 | **51 pass, 0 fail** |
| Axe color-contrast (96 states) | 0 | **0 violations** (290 incomplete, 0 below threshold) |
| Day 7 screens axe | 0 serious | **0 serious, 0 errors** |
| Keyboard flow | 6/6 | **6/6, 3★, 0 mouse** |
| Layout overflow 375 / 768 / 1440 | 0 | **0** (docScrollW equals viewport); 72/72 shots ok |
| Payload compressed | 28 req / 191.2 KB | **28 req / 196.6 KB** (W1-8, edge keyboard and Recover backups code) |

Review checks:
- W1-8 screenshots at 1440 and 375 for b1 and fb1 reviewed; a headless drive confirmed the unconnected-DB case outlines server and SQL DB dashed, and that reduced motion sets the pulse animation to `none` while keeping the outline.
- Recover backups driven like a user at 1440 and 375: Restore opens "Restore this backup?" first; Cancel changes nothing; confirming restores the design; no key is removed. When a saved design already exists, it is kept as `backup.before-restore.design.b1.0` and listed as "Replaced by a restore".
- Hinglish diff `c7e1b06^..c7e1b06`: 10 lines, grammar only.
- Fresh `node scripts/build-pages.js` reproduces committed `learn/` and `sitemap.xml` (`learn-build-check.txt`).
- Brand scan of 418 generated files (`brand-scan.txt`): C7 0, extra product list 0, emoji 0, no inline script. Remaining word matches are ordinary words ("signal", "react", "zoom"), the GraphQL topic name, `-webkit-` in CSS and the site's own vercel.app URL.

## Still open
- The streak note in the header title, profile and 20 Dec changelog still says "read a story", without saying Story mode. Copy only.
- Deploy-only checks unchanged: `trailingSlash: true`, live CSP `script-src 'self'`, live sitemap 417 URLs, W5-5 live mobile LCP.
- Deferred by design: W4-6 Pro stays off; W4-7 account sync needs a backend.

`onboarding.png` clean. Known untracked audit and ebook-preview files untouched.
