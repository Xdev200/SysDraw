# Pass 2 · Week 4 · Day 4 CHANGELOG: W4-4 trust block

Branch `audit-pass2/week4`, from Day 3 `d91d538`. Local commit only; nothing pushed, merged or deployed.

## Decisions applied (user, t101s576)
- Attribution: `xdev200`, plain text (DESIGN.md names no link target).
- Feedback: email, `mailto:xdev200200@gmail.com?subject=SysDraw%20feedback`.
- Ebook link: skipped. Nothing links to `/ebook/SysDraw-Learning-Guide.pdf` or a store page.

## Shipped
- **Landing footer trust block** (`js/landing.js`, `trustHTML()`), replacing the one-line footer. The old tagline "Built for learning, not for sitting through slides." stays.
  - "Built by **xdev200**".
  - "Send feedback" link (accessible name "Send feedback by email") to the mailto above.
  - "Changelog" button (`aria-haspopup="dialog"`) that opens a "What's new" dialog in the existing app modal: 4 dated entries, newest first (20, 18, 16 and 15 Dec 2026), written for learners with no internal ids. Esc, the close button and a backdrop click close it, and focus returns to the Changelog button.
  - Privacy note: "Your progress and saved designs stay in this browser. No account is needed, and SysDraw does not send them to a server." This matches the code: progress and designs are in `localStorage`, and `CONFIG.ANALYTICS` handler and endpoint are both null.
  - No ebook link, no third-party or real-person names, no emoji, no metrics.
- **Styles** (`css/landing.css`): footer links and button are underlined ink text with 44 px minimum height. Focus ring is 3 px ink. At 900 px and below, "Built by xdev200" takes its own line above the two links. Tokens only, no new hex.
- **Dialog focus** (`js/app.js`): `setInert()` now also makes `#landing` inert while a modal is open, so Tab cannot reach landing controls behind the changelog. Workspace dialogs are unaffected.

## Screenshots (`audit/pass2/w4day4/`, headless Chrome, landing scrolled to the bottom)
- `trust-block-1440.png`, `trust-block-375.png`: trust block at 1440 and 375.
- `changelog-1440.png`, `changelog-375.png`: the "What's new" dialog. At 375 the dialog scrolls to show the last entry.

## Tests
- `tests/w4-4-trust-block.test.js` (+9): trust block present, xdev200 attribution, mailto with subject, no ebook link, changelog wiring and dated newest-first entries without internal ids, local-first privacy copy against `localStorage` and analytics-off config, no third-party names or emoji, 44 px targets and focus style with tokens, landing inert in modals.
- `tests/e2e/slice62.js` (+52, at 1440x900 and 375x812, plus a workspace dialog check): footer visible, attribution, mailto href and name, changelog button, 44x44 targets, links inside the viewport, privacy note, no ebook link, labelled nav, no emoji, Tab reaches both links with a visible ring, Enter opens the named modal dialog with focus inside and the landing inert, Tab never reaches a control outside it, Esc and the close button restore focus to Changelog, no CSP violations, no overflow, no console/page errors, and the workspace Learn dialog still opens and closes.

## Gates (`after`, Day 3 `audit/pass2/w4day3/after/` as baseline)
- Unit: 348/348 (339 + 9).
- e2e: ALL PASS, 1,828 PASS lines across 62 slices (1,776 + 52).
- Selftest: 51/0.
- axe: 0 color-contrast violations, 0 serious (96 screens). Extra axe run on the landing footer and the open changelog at 375, 768 and 1440: 0 violations.
- Overflow: 0 at 375, 768 and 1440 (app layout and landing).
- Compressed payload: 28 req / 191.4 KB (Day 3: 28 req / 190.5 KB, +0.9 KB).
- `onboarding.png` unchanged.
