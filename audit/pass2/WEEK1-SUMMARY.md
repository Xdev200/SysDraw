# Pass 2 · Week 1 summary (Days 1–8)

Box branch `audit-pass2/week1`, Day 0 = `804895e` (the commit before the first Day 1 commit `a93c5db`; same as the Day 1 `before/` outputs). HEAD at the end of Day 7 verification = `987ea18` plus the Day 7 docs commit. Author xdev200. Nothing pushed, deployed or merged; the box has no remotes. Day 7 added no features and fixed no code: verification found no regression introduced this week.

## Consolidated changelog by roadmap ID

| ID | Day | What changed | Commits (box) |
|---|---|---|---|
| W5-9 | 1 | slice6 writes its onboarding screenshot to the temp dir, not the repo | `a93c5db` |
| W1-1 | 1 | `AFFILIATES:[]`: no placeholder affiliate cards | `6347d4f` |
| W1-2 | 1 | Grading integrity: missing required part caps at 0★, unrelated components and backwards arrows cap at 1★ | `dfe73fa` |
| W5-8 | 2 | Safe storage reads, quarantine of corrupt data, schema version + `MIGRATIONS` hook | `7f13e61` |
| W1-3 | 2 | Debounced autosave to `draft.<scenario>`, restored on reload | `9c9c137` |
| W1-9 | 2 | Undo/redo (buttons, Ctrl/Cmd+Z, Shift+Z, Ctrl+Y); confirm before Clear and Reset | `be37b93` |
| W3-1 | 3 | Accuracy fixes A1–A4 (a1 model, replica rule, failover hint, "Message Queue / Log") | `665ade0` |
| W1-7 | 3 | Honest partial-pass feedback, toasts capped at 2, achievements merged | `c83160e` |
| W1-6 | 3 | Requirements checklist bound to graded rules, above a collapsed remembered Learn first | `9bd56ef` |
| W1-10 | 3 | Empty-canvas card with Add Client, progressive tip pill | `1604132` |
| W1-4 | 4 | Canvas-first layout ≤768 px: Panel and Parts drawers, tap-to-add parts, result scrolled into view | `5096686` `6cd807e` `8d59277` |
| W1-5 | 4 | Pointer events for drag/pan/connect; tap port then tap target; `touch-action:none` | `c2fe5aa` |
| W5-1 | 5 | Keyboard-operable canvas (palette buttons, focusable parts, arrows, C connect mode, Delete, Inspect connections list) | `3f2feda` |
| W5-2 | 5 | Dialog semantics, focus in/trap/return, `role=status` toasts and Check announcements | `fe28114` |
| W5-4 | 5 | 32 px targets; profile chip is a keyboard button | `3edfded` `d07ab15` |
| W5-3 | 5 | `prefers-reduced-motion` honoured across the app | `92d3c19` |
| W5-5 | 6 | `stories.js` and `snippets.js` load on first reader open; all scripts `defer` | `1085cec` |
| W5-7 | 6 | Cache headers `max-age=3600, stale-while-revalidate=86400` for `/js`, `/css`, `/data` | `80e73b1` |
| SEO (W4-3 / W5-6 part) | 6 | Canonical, Open Graph and Twitter tags, `og.png`, `robots.txt`, `sitemap.xml` | `33a516b` |
| W4-1 | 6 | Local date for daily and streak; daily pool = unlocked, unsolved, not the open scenario | `203668a` |
| W4-2 | 6 | Funnel analytics, 6 events, optional same-origin beacon, CSP unchanged | `a4838b2` |
| — | 7 | Verification and wrap-up, this summary, push plan | Day 7 docs commits |
| D8-1 | 8 | Touch-reachable Delete (toolbar + Inspect), one-row phone toolbar | `a1b63dd`, `f697c11` |
| D8-2 | 8 | Drawer / canvas-first layout from ≤900 px (was 768) | `962150f` |
| D8-3 | 8 | File menu opens fully on screen | `4b5315b` |
| D8-4 | 8 | Reload returns to the app for a returning user (`ui.view`) | `4a58d5d` |
| D8-5 | 8 | Re-entering reopens the last scenario (`ui.lastScenario`) | `56b585e` |

## What changed for the user, in plain words
- **Grading is honest.** Dropping every component on the canvas no longer earns 3★: 34 of 39 scenarios did before, 0 do now. Missing a required part gives 0★.
- **No placeholder ads.** The "Example Course (placeholder)" affiliate cards are gone.
- **Work is not lost.** Every edit is autosaved and comes back after a reload. Undo/redo exists, and Clear/Reset ask first.
- **Corrupt saved data no longer breaks the app.** It starts with defaults and keeps the broken copy.
- **Phones and tablets can build.** At ≤768 px the canvas is full width with Panel and Parts drawers; touch drag and tap-to-connect work. At 375 px the canvas went from 0 px (off-screen) to 375 px.
- **Clearer feedback.** Requirements are a checklist of the graded checks; partial passes say what still fails; at most 2 toasts; empty canvas shows a card with "Add Client".
- **Keyboard users can build a design end to end** (palette, parts, connect mode, Delete) and get 3★; dialogs trap and return focus; reduced motion is respected; header targets are ≥32 px.
- **Faster loads.** Stories load only when the reader opens; the landing/app payload fell from 354 KB to 145 KB (compressed). Repeat visits no longer revalidate js/css/data.
- **Link previews and search files.** OG/Twitter tags, `og.png`, `robots.txt`, `sitemap.xml`.
- **Daily and streak follow the user's own midnight**, and the daily is an unlocked, unsolved scenario.
- **Funnel events** are recorded in the browser only (`SYSDRAW_TRACK_LOG`); nothing is sent anywhere by default.

## Whole-week before/after (Day 0 `804895e` vs HEAD, same tools and same server for both)
Tools: `audit/tools/day7.js` (selftest, axe with impact, kitchen sink, canvas widths, keyboard-only build, payload), `audit/tools/day7-smoke.js`, Lighthouse via `serve-root.js` (outside the repo, same server code for both builds). Raw output: `day7/week/`, `day7/verify/`.

| Metric | Day 0 | HEAD |
|---|---|---|
| `run-all.js` (each build's own suite) | 271 PASS / 17 slices | **727 PASS / 36 slices** |
| `#selftest` | 24 | **49** |
| Unit (story-lint, snippets, + SEO and Vercel-config tests) | 2 | **11** |
| slice19 legacy storage fixture | did not exist (added Day 2) | 22 PASS |
| Kitchen sink (every component, all pairs wired): scenarios at 3★ | **34 / 39** | **0 / 39** (all ≤1★) |
| Reference solutions at 3★ | 24 / 24 | 24 / 24 |
| Placeholder affiliate cards | present | none |
| Canvas width at 375 px (`#wrap`) | **0 px** (page 417 px wide, horizontal overflow) | **375 px** |
| Canvas width at 768 px | 352 px | **768 px** |
| Keyboard-only b1 build | palette not reachable by Tab (0/1 steps) | **6/6 steps, 3★, 0 mouse events** |
| axe, 9 screens: violations / nodes / serious nodes (total) | 23 / 172 / 62 | **10 / 75 / 54** |
| axe serious nodes per screen: landing · appFirst · empty · checkResult · campaign · learn · reader · profile · inspect | 5 · 1 · 1 · 1 · 14 · 1 · 1 · 37 · 1 | 5 · 0 · 0 · 0 · 13 · 0 · 0 · 36 · 0 |
| Payload, landing/app, compressed (CDN-like) | 24 requests / 353.6 KB | **23 / 144.7 KB** |
| Payload, plain | 1287.5 KB | 515 KB |
| Lighthouse mobile landing, compressed: perf / LCP | 88 / 3.8 s | **96 / 2.6 s** |
| Lighthouse mobile app, compressed | 88 / 3.8 s | **96 / 2.7 s** |
| Lighthouse desktop landing / app, compressed | 95 / 93 | 99 / 99 |
| Lighthouse mobile landing / app, plain | 58 / 67 (LCP 8.2 s) | 86 / 86 (LCP 4.2 / 4.1 s) |
| Lighthouse a11y (landing / app) | 96 / 100 | 96 / 100 |
| Lighthouse SEO, all 8 runs | 100 | 100 (no change) |

axe detail: the serious findings left are all `color-contrast` (W2-2): landing 5, campaign 13, profile 36 nodes. Day 0 also had `scrollable-region-focusable` (serious) on 8 screens, which is gone.

Side-by-side screenshots (Day 0 left, HEAD right), same screens at 1440 / 768 / 375: `day7/week/compare-<screen>-<width>.png` for `landing`, `app-empty`, `b1-checked`, `reader`; grid of all twelve: `day7/week/week-overview.png`. Best two: `day7/week/compare-app-empty-375.png` (canvas off-screen → full-width canvas with empty-state card) and `day7/week/compare-b1-checked-1440.png` (placeholder affiliate cards and stacked toasts → requirements checklist, merged achievement toast, Undo/Redo).

## Day 7 verification on HEAD
| Check | Result |
|---|---|
| `run-all.js` | 727 PASS, 0 FAIL, 36 slices |
| `#selftest` | 49 PASS |
| Unit (`node --test tests/*.test.js`) | 11/11; story-lint + snippets 2/2 |
| slice19 legacy fixture | 22 PASS |
| axe, 9 screens | only `color-contrast` serious (W2-2) |
| Lighthouse | see table; SEO 100 |
| Real-user smoke, Puppeteer, 1440 / 768 / 375 | **54 PASS / 0 FAIL** (`day7/verify/smoke.txt`): landing → Start Designing → b1 → reference build (mouse drag, or Parts drawer + tap port/tap node on touch widths) → Check 3★ → reload restores the autosaved design → Delete + Undo/Redo → Clear confirm → Cancel → keyboard-only b1 to 3★ → Learn → topic → reader (stories.js fetched once, on open) → profile chip. No CSP violations, no console errors. |

**Regressions fixed:** none. No app code changed on Day 7.

**Found, not fixed (pre-existing, present on Day 0 too):**
- **File menu opens off the left edge at ≤768 px.** The dropdown is right-aligned to a File button that sits at the left of the phone header, so Save, Load, Clear, Import/Export are off-screen for touch users (`day7/verify/file-menu-head-375.png`, same on Day 0). Keyboard users can still Tab into it. Small CSS fix (anchor the menu to the left, or clamp to the viewport) — needs a go-ahead.
- **Reload returns to the landing page** when the URL has no `?app=1` (entering from the landing does not change the URL). The autosaved design is intact; Start Designing reopens the app.
- **After re-entering, the app opens the next unsolved scenario** (b2 after b1 is solved), not the one last worked on. Same code on Day 0. b1's draft is restored when b1 is reopened from 🗺 Campaign.
- Undo history starts fresh after a reload (by design, Day 2).

## Judgement calls (this week, consolidated)
- Day 1: allow lists include starting-design types; sanity rules cap stars instead of adding checks; expert e1–e4 got reference solutions.
- Day 2: autosave uses a separate `draft.<id>` key so File → Save stays a deliberate checkpoint; the draft wins on reload; corrupt data is quarantined, never deleted; migration 0→1 is a no-op.
- Day 3: checklist shows all 11 graded checks (roadmap said 9); no toast at 0★; old `reqs` bullets kept collapsed.
- Day 4: drawer breakpoint kept at 768 px; Panel opens by itself after Check and on scenario open, not on page load.
- Day 5: keyboard Delete is in W5-1; touch delete button not added; focus trap via `inert`.
- Day 6: canonical host `https://sysdraw-pink.vercel.app`; sitemap lists only `/`; cache lifetime without hashed names; per-day stored daily; negative streak gap keeps the streak; no telemetry by default.
- Day 7: Day 0 baseline = `804895e`. Both builds were served by one copy of the current `serve.js` (compression, ETag) so payload and Lighthouse compare like for like. Reference-solution count uses the HEAD `solutions.js` (24 entries; Day 0's file had 20, e1–e4 were added Day 1). The smoke pass uses the keyboard for the Clear step at ≤768 px because the File menu is off-screen there.

## Open issues and carry-overs
1. ~~Touch Delete button~~ **Done on Day 8 (D8-1).**
2. ~~900 px drawer breakpoint~~ **Done on Day 8 (D8-2).** 901–1023 px keeps three columns with a ≈400 px canvas.
3. **W2-2 contrast:** axe `color-contrast` serious on landing (5), campaign (13), profile (36). Week 2 item.
4. **Mobile LCP 2.6 s (landing) / 2.7 s (app)**, compressed, local; target <2.5 s. The LCP element is the hero demo card drawn by JavaScript. Not measured on the live site.
5. **Stale JS up to 1 h** after a deploy for returning visitors (un-hashed assets, `max-age=3600`).
6. **Beacon receiver:** the optional same-origin analytics endpoint has no server route.
7. ~~File menu off-screen; reload → landing; next-unsolved on re-entry~~ **Done on Day 8 (D8-3, D8-4, D8-5).** See `day8/FOLLOWUPS.md`.
8. Day 2 carry-overs: no UI to recover `backup.reset.*` / `corrupt.*`; pan not in history. Day 5: Connections list low in Inspect; edges not focusable; some click-only divs outside the canvas.
9. Sitemap lists only `/` until W5-6 pre-renders pages.
10. `onboarding.png` stays modified and uncommitted (backups in `/workspace/sysdraw-untracked-backup/`). Untracked Pass 1 audit files and `ebook-preview-*.png` left alone.

## Day 8 follow-ups
The three Day 7 findings and the two Day 4 questions were approved and fixed in five small commits with acceptance tests: run-all 820 PASS (41 slices), selftest 49, unit 11, slice19 22, smoke 79 PASS at 1440/820/768/375, axe and Lighthouse unchanged. Details and before/after screenshots: `day8/FOLLOWUPS.md`.

## Push plan
See `day7/PUSH-PLAN.md` (extended on Day 8 with the Part A commits). Executed on Day 8 after the owner's approval: replayed onto the GitHub branch `audit-pass2/week1` with a normal push; the result is in the Day 8 report.
