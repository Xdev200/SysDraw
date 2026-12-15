# Week 2 plan: Visual system ("Chai Stall Blueprint"), proposed split for Days 2–7

Dependencies from `audit/10-roadmap.md`: W2-2 needs W2-1; W2-3 and W2-4 need W2-1 only; W2-5 and W2-6 need W2-2; W2-7 needs W2-6. Risks: R7 (contrast), R8 (font LCP). W5-5 (lazy stories) already landed in Week 1, which R8 asked for.

| Day | Item | Gate |
|---|---|---|
| 1 | **W2-1** `css/tokens.css`, aliases, no visual change (this day) | 72 screens < 1 % pixel diff; tests, axe, Lighthouse unchanged |
| 2 | **W2-2a** swap token values to the Blueprint palette. Text and small buttons use `--c-terra-ink` / `--c-pass-ink` (R7); turmeric only as a fill | axe `color-contrast` = 0 on the screens `measure.js` and `day7.js` cover (landing, campaign, profile are the 5 / 13 / 36 offenders today); no new e2e failures |
| 3 | **W2-2b** self-host fonts: 2 preloaded woff2 subsets (Bricolage 700, Plex Sans 400), `font-display:swap`, Plex Mono and the rest lazy. **W2-3** remove texture from text surfaces, brief upright (`--grain` only on `#pal`) | no CSP violation (new e2e slice, real headers); mobile LCP within +200 ms of the Day 1 number (R8); `--grain` used by `#pal` only |
| 4 | **W2-4** replace hard-coded hex in CSS and JS (`game.js`, `guide.js`, `app.js` PNG export, `index.html` marker) with tokens read once at boot | `app.css` hex literals ≤ 10; selftest and PNG export still pass |
| 5 | **W2-5** consolidate components: buttons 8 → 3, chips 7 → 1, one modal shadow. Do it after the palette and hex work so there is one pass over each rule | 18 screens × 4 widths reviewed, before/after pairs in the changelog; axe still 0 |
| 6 | **W2-6** flat outlined icon set (49 types) for `icons.js` and `frontend-icons.js` | no `Gradient` or `filter="url(#blur)"` in icon output; every type renders (selftest); payload not larger |
| 7 | **W2-7** emoji in nav, tabs and File menu replaced by SVG plus text (`aria-hidden`), then full verification and Week 2 summary | accessible names contain no emoji; run-all, axe 0, Lighthouse, smoke at 375/768/820/1440 |

Per day, as in Week 1: design sketch first, small commits, before/after outputs, no push or deploy without approval. The pixel-diff tool from Day 1 (`audit/tools/w2-shots.js`, `w2-pixdiff.py`) is reused as a visual review aid from Day 2 on; from W2-2 the diffs are expected to be large and are reviewed by eye instead of gated.
