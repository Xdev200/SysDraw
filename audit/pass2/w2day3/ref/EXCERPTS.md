# Reference excerpts for Week 2 Day 3 (from the Pass 1 audit files, which are untracked and may be missing on this machine)

Copied verbatim from audit/09-design-tokens.md, audit/10-roadmap.md, audit/11-risk-register.md, audit/01-ui-design.md and audit/pass2/w2day1/WEEK2-PLAN.md on the box, 10 Dec 2026.

## audit/10-roadmap.md: rows W2-2 and W2-3

| ID | Item | Tag | Effort | Files | Acceptance test | Depends on |
|---|---|---|---|---|---|---|
| W2-1 | Add `css/tokens.css` (semantic tokens plus old-name aliases, `09`). No visual change. | P1 | M | `css/tokens.css` (new), `index.html:2` | The 72 `audit/screens` re-captured differ by <1% of pixels. The e2e suite passes. | — |
| W2-2 | Swap the palette to Blueprint and self-host Bricolage Grotesque, IBM Plex Sans and IBM Plex Mono | P1 | M | `css/tokens.css`, `/fonts/*` | **axe `color-contrast` = 0** on the 8 screens in `measure.js`. No CSP violations (e2e slice). Live mobile LCP doesn't regress by more than 200 ms. | W2-1 |
| W2-3 | Remove texture from text surfaces and make the brief upright (01 §1) | P2 | S | `css/app.css:47,63,72,79,88,98` | `--grain` is used only by `#pal`. | W2-1 |

## audit/11-risk-register.md: R6 to R9

| # | Risk | L | I | Trigger / where | Mitigation | Owner check |
|---|---|---|---|---|---|---|
| R6 | Token migration **changes visuals unintentionally** | M | M | `css/tokens.css` aliases | Step 1 is aliases only, with a pixel diff of <1%. Swap values in a separate commit. | W2-1 |
| R7 | New palette **fails contrast** (terracotta 4.45 and 3.78, pass-green 4.28, turmeric with white 2.08) | H | M | `09` tokens | Use `--c-terra-ink` and `--c-pass-ink` for text. Make axe `color-contrast = 0` a merge gate. | W2-2 |
| R8 | Self-hosted fonts **hurt mobile LCP** (already 3.9 s) | M | M | `/fonts`, `index.html` | Use 2 preloaded woff2 subsets with `font-display:swap`. Land W5-5 (lazy stories) first or together. Lighthouse budget: LCP must not regress more than 200 ms. | W2-2 |
| R9 | **CSP blocks** new fonts, analytics or share-card generation | M | M | `vercel.json` (`font-src 'self'`, `connect-src 'self'`, `img-src data: blob:`) | Keep everything same-origin. The e2e slice "no CSP violations" must pass. | all |

## audit/pass2/w2day1/WEEK2-PLAN.md: Day 3 row and the per-day rules

Dependencies from `audit/10-roadmap.md`: W2-2 needs W2-1; W2-3 and W2-4 need W2-1 only; W2-5 and W2-6 need W2-2; W2-7 needs W2-6. Risks: R7 (contrast), R8 (font LCP). W5-5 (lazy stories) already landed in Week 1, which R8 asked for.
| Day | Item | Gate |
| 3 | **W2-2b** self-host fonts: 2 preloaded woff2 subsets (Bricolage 700, Plex Sans 400), `font-display:swap`, Plex Mono and the rest lazy. **W2-3** remove texture from text surfaces, brief upright (`--grain` only on `#pal`) | no CSP violation (new e2e slice, real headers); mobile LCP within +200 ms of the Day 1 number (R8); `--grain` used by `#pal` only |
15:Per day, as in Week 1: design sketch first, small commits, before/after outputs, no push or deploy without approval. The pixel-diff tool from Day 1 (`audit/tools/w2-shots.js`, `w2-pixdiff.py`) is reused as a visual review aid from Day 2 on; from W2-2 the diffs are expected to be large and are reviewed by eye instead of gated.

## audit/09-design-tokens.md: goal, type tokens, fonts, texture

Goal: move to "Chai Stall Blueprint" **without touching component CSS first**.
- Step 1 adds semantic tokens and aliases the old names to them, so the screen doesn't change.
- Step 2 swaps the values.
- Step 3 removes texture from text surfaces and hard-coded hex.

  /* type */
  --font-display:"Bricolage Grotesque",system-ui,sans-serif;
  --font-body:"IBM Plex Sans",system-ui,sans-serif;
  --font-mono:"IBM Plex Mono",ui-monospace,monospace;
Fonts:
- Self-host woff2 in `/fonts/` with `font-display:swap`. CSP `font-src 'self'` already permits this (`vercel.json`).
- Preload only Bricolage 700 and Plex Sans 400 to protect mobile LCP (3.9 s today).

## audit/01-ui-design.md: section 1 (visual languages) and the texture findings

## 1. Visual languages in use
| Style | Where | Evidence | Label |
|---|---|---|---|
| Neo-brutalist (2 px ink borders, hard offset shadows) | Buttons, cards, modals, palette items | `app.css:4` (`--bw:2px; --sh:3px 3px 0 var(--ink)`), `app.css:13`, `app.css:27`, `app.css:57` (`box-shadow:10px 10px 0 …, 0 30px 80px #0006`, which mixes a hard and a soft shadow) | FACT |
| Wood texture (`--grain` SVG lines on `--wood`) | Scenario brief, palette, Learn first, campaign tiles, profile stats, achievement toasts, guide tiles | `app.css:5` defines it. It's used at `app.css:26`, `:47`, `:63`, `:72`, `:79`, `:88`, `:98`. Screens `03-empty-canvas-1440.png`, `08-learn-backend-1024.png`, `13-profile-375.png` | FACT |
| Glossy 3D isometric icons (5 gradients per hue plus a blurred drop ellipse) | Palette, canvas nodes, campaign tiles, chips | `icons.js:1` ("Hand-crafted 3D SVG icons"), `icons.js:3-8` (linear and radial gradients, `filter="url(#blur)"`). `.ic` adds a soft `drop-shadow(0 2px 2px #0004)` at `app.css:28` | FACT |
- Italic body copy sits on wood grain in the scenario brief (`app.css:47`, `font-style:italic` plus `--grain`). The measured contrast is fine (12.83:1), but the grain lines run through the glyphs. See `03-empty-canvas-375.png`.
| Italics on texture | The brief is italic on wood grain | `app.css:47` | FACT |

## audit/01-ui-design.md: typography and 'No text over texture'

## 3. Typography
| Item | Finding | Evidence | Label |
|---|---|---|---|
| Families | `Inter, "Segoe UI", system-ui` everywhere plus `monospace`. **Inter is never loaded**: there's no `@font-face` and CSP `font-src 'self'` ships no font files, so users get whatever system-ui is. | `app.css:8`, `grep -c @font-face` = 0, `vercel.json` CSP | FACT |
"No text over texture": remove `--grain` from `.brief`, `.mn`, `.pstat`, `details.learn`, `.toast.ach`, and keep it only on the decorative palette background.
