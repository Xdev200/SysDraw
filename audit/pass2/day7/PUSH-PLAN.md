# Push plan (prepared on Day 7, NOT executed)

Rules from the brief: GitHub branch `audit-pass2/week1` has `579e9f3`, `37b2707`, `8285c7e`, `69722db`, `4fe1c68` on main `5602fba`. Box history diverged from GitHub. Never push box history, never force-push. Route: the Mac checkout `/Volumes/KIOXIA/AI_APPS/SysDraw`. The Mac may be offline; it was not touched this run.

## Reachability check (read-only)
- `gh api repos/Xdev200/SysDraw` (gh on the box, signed in as `DrOpenSource`): **404 Not Found**.
- GitHub connector (signed in as `Xdev200`): repository search `SysDraw user:Xdev200` → 0 results.
- So the box cannot see `Xdev200/SysDraw` today (private repo the box accounts cannot read, renamed, or deleted). The GitHub commit ids above are not in the box repo either. Nothing was changed.

## What has to be replayed
Day 1 is already on GitHub as rewritten commits (the Day 1 changelog names `268c112`, `14f7103`, `62d207e`; the brief lists five GitHub commits). Everything after the Day 1 docs commit `b0cc898` is Day 2–7 and is not on GitHub. That is **37 commits** up to `987ea18`, plus the Day 7 docs commits (39 or more patches in total; the exact list is `git format-patch b0cc898..HEAD`):

1. `3b407b3` audit: Pass 2 Day 2 design sketch (storage keys, types, history, autosave)
2. `7f13e61` storage: safe JSON reads, quarantine, schema version + migration hook (W5-8)
3. `9c9c137` canvas: debounced autosave to draft.<scenario>, restored on reload (W1-3)
4. `e401181` test(e2e): slice7 http-fallback step starts its server on a free port and checks it is up
5. `be37b93` canvas: undo/redo and confirm before Clear / Reset (W1-9)
6. `57aae39` audit: Pass 2 Day 2 changelog, before/after checks and screenshots
7. `68a9435` audit: Pass 2 Day 3 design sketch (checklist, feedback, accuracy, empty state)
8. `f5c028c` audit: Pass 2 Day 3 baseline (e2e, selftest, axe, Lighthouse, screenshots)
9. `665ade0` W3-1: accuracy fixes A1-A4 (replica needs DB→Replica, failover hint, a1 model, Message Queue / Log label)
10. `c83160e` W1-7: honest partial-pass feedback, toasts capped at 2, achievements merged
11. `9bd56ef` W1-6: requirements checklist bound to graded rules, above a collapsed remembered Learn first
12. `1604132` W1-10: empty-canvas card with Add Client, progressive tip pill
13. `f2ed1ba` audit: Pass 2 Day 3 changelog, after-run outputs and screenshots
14. `d561df4` audit: Day 3 changelog slice counts
15. `79c9462` audit: Pass 2 Day 4 design sketch (canvas-first drawers, pointer events)
16. `cf93317` audit: Pass 2 Day 4 baseline (e2e, selftest, axe, Lighthouse, touch, screenshots)
17. `5096686` W1-4: canvas-first layout at <=768px (Panel and Parts drawers, tap-to-add parts, mobile tour step)
18. `c2fe5aa` W1-5: pointer events for drag, pan and connect; tap port then tap target; touch-action none
19. `6cd807e` W1-4: after Check on a phone scroll the result into view; tap a toast to dismiss it
20. `8d59277` W1-4: scroll the result inside the panel, keep the drawer header in place
21. `0fecc6c` audit: Pass 2 Day 4 changelog, after-run outputs and screenshots
22. `99ceacc` audit: Pass 2 Day 5 design sketch (keyboard canvas, dialogs, targets, reduced motion)
23. `4a0ede4` audit: Day 5 baseline (run-all 517, selftest 40, axe, Lighthouse, sizes, keyboard probe) and day5.js
24. `3f2feda` W5-1: keyboard-operable canvas (palette buttons, focusable parts, arrow/Shift-arrow, C connect mode, Delete, Inspect connections list, k
25. `fe28114` W5-2: dialog semantics (role, name, focus in/trap/return, labelled close), role=status toasts and Check announcements
26. `3edfded` W5-4: 32 px header, track switch, toolbar, drawer-close and menu targets (nothing under 24 px); profile chip is a keyboard button
27. `92d3c19` W5-3: prefers-reduced-motion (no animation or transition in the app, no confetti, no smooth scroll)
28. `d07ab15` W5-4 fix: profile chip keeps its visible text as its name (axe label-content-name-mismatch)
29. `41eba07` audit: Pass 2 Day 5 changelog, after-run outputs and screenshots
30. `75c92ba` audit: Pass 2 Day 6 design sketch; serve.js honours header sources, .vercelignore re-includes and --compress
31. `947c0ff` audit: Day 6 baseline (run-all 632, selftest 46, axe, Lighthouse plain and compressed, requests, clock, funnel) and day6.js; serve.js se
32. `1085cec` W5-5: stories.js and snippets.js load on the first reader open (story-index.js stays eager); every script deferred
33. `80e73b1` W5-7: Cache-Control max-age=3600, stale-while-revalidate=86400 for /js, /css and /data (CSP and security headers unchanged)
34. `33a516b` SEO: canonical + Open Graph/Twitter tags, og.png, robots.txt, sitemap.xml; .vercelignore re-includes og.png
35. `203668a` W4-1: daily and streak use the local date; daily pool is unlocked, unsolved, not the open scenario (stored per local day)
36. `a4838b2` W4-2: funnel analytics (landing_view/app_open, first_node, first_connection, first_check, first_pass, day2_return); optional same-origin
37. `987ea18` audit: Pass 2 Day 6 changelog, after outputs and screenshots
38. Day 7 docs commit: verification, week summary, Day 0 vs HEAD comparisons, push plan
39. Day 7 docs commit: push plan wording

## Steps (on the Mac, when online, after the user approves)
1. **Export a patch series from the box** (no remote needed):
   `git -C /workspace/sysdraw format-patch --binary b0cc898..HEAD -o /workspace/sysdraw-week/patches`
   `--binary` keeps `og.png` and screenshots intact. Copy the folder to the Mac.
2. **On the Mac**, in `/Volumes/KIOXIA/AI_APPS/SysDraw`:
   - `git status` must be clean; `git fetch origin`; `git switch audit-pass2/week1`; confirm `git log --oneline -6` shows `4fe1c68 … 579e9f3` on `5602fba`.
   - **Check Day 1 equivalence** before replaying: compare the GitHub tip `4fe1c68` with the box Day 1 docs commit `b0cc898`, ignoring `audit/`. If they differ, stop and report; the patches may not apply cleanly.
   - Make a safety branch: `git branch backup/week1-before-replay`.
   - `git am -3 --keep-non-patch <patches>/*.patch` (author stays xdev200 <xdev200200@gmail.com>). Resolve conflicts if any, never blindly with `-X theirs/ours`.
3. **Verify on the Mac**: `node tests/e2e/run-all.js` (expect 727 PASS), `#selftest` 49, `node --test tests/*.test.js` 11/11, slice19.
4. **Push**: `git push origin audit-pass2/week1`, a normal fast-forward on top of `4fe1c68`. No `--force`. Only after the user explicitly approves.

Alternative if `git am` conflicts because of Day 1 differences: put the final tree of the box HEAD (excluding untracked files) on the GitHub branch as one commit per day, or one squashed commit. Still a normal push.

## Untracked Pass 1 audit files
`audit/00-summary.md` … `audit/11-risk-register.md` (12 files, ~95 KB), `audit/data/` (132 KB), `audit/screens/` (12 MB, 74 files). They are not in any commit.
- `.vercelignore` excludes `audit/`, so committing them does not put them in the deploy.
- Recommendation: **do not add them to the push by default.** They are the Pass 1 record, large (screens 12 MB) and were deliberately left untracked all week. If the user wants them on GitHub, add them in one separate commit after the replay so the decision is visible and reversible. `ebook-preview-*.png` (0.9 MB): leave out.

## Not done
No push, no deploy, no merge, no remote added, Mac not touched.

## Day 8 update (executed with the owner's approval)
- The owner confirmed `Xdev200/SysDraw` exists (private; the box `gh` account `DrOpenSource` cannot see it, which explains the 404 above).
- The replay now also contains the Day 8 commits (D8-1 … D8-5, D8-1b, and the Day 8 docs commit), so the series is `git format-patch --binary b0cc898..HEAD`.
- Checked from the Mac before replaying: `origin/audit-pass2/week1` was at `4fe1c68`, and its tree is byte-identical to the box `b0cc898` tree (all 125 files, `audit/` included; hashes compared with `git ls-tree -r`). So `git am -3` applies cleanly.
- Expected counts on the replayed tree: run-all 820 PASS (41 slices), selftest 49, unit 11/11, slice19 22.
- Normal fast-forward push only. The GitHub commit ids differ from the box ids because `git am` re-creates the commits.
