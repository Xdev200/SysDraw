# Week 4 design · retention and growth

Base `640dd0b`. Only W4-3 (card), W4-4 and W4-5 are open; W4-1, W4-2 done, W4-6 stays off, W4-7 later.

## Storage and compatibility
- No profile or design schema change is planned. `profile.v1` fields `streak`, `lastDay`, `dailyDone` stay as they are.
- W4-5 (if approved) records streak activity through the existing `streak`/`lastDay` fields only, so older builds still read the profile. If a separate "activity day" is ever needed, it goes in a new `STORE` key (`ui.activityDay`), never by renaming profile fields.
- W4-4 adds no storage.

## W4-3 share card (Day 1 ships the download, Days 2–3 polish and native share)
Module: new `js/share.js`, loaded by `index.html` before `app.js`. Keeps `app.js` from growing and keeps the card logic testable from the page (`SysDrawShare`).

```ts
type ShareCardInput = {
  title: string;          // scenario title, or "Free build"
  stars: number | null;   // last Check stars; null = not checked yet (card shows "Not checked yet")
  scenarioId: string | null;
  url: string;            // display host, e.g. "sysdraw-pink.vercel.app"
};
type ShareCard = { canvas: HTMLCanvasElement; blob: Promise<Blob> };

// reads colours from css/tokens.css custom properties at draw time (no new hex literals)
function tokenColor(name: string): string;
// pure layout helpers (unit-testable through the page)
function wrapLines(measure: (s: string) => number, text: string, maxWidth: number, maxLines: number): string[];
function cardFileName(id: string | null): string;   // "sysdraw-card-<id>.png" | "sysdraw-card.png"
async function renderShareCard(input: ShareCardInput): Promise<ShareCard>;  // 1200x630
function shareCard(): Promise<void>;   // button handler: render, then download via existing download()
```

Layout (1200×630, Blueprint palette):
- Paper background (`--c-paper`), ink border, "SysDraw" wordmark top-left.
- Left column: scenario title (Bricolage Grotesque, wrapped to ≤3 lines, ellipsis after), stars row (3 stars, filled = result; "Not checked yet" when null), "Built with SysDraw" and the URL at the bottom.
- Right column: the current diagram, drawn from the same standalone SVG `exportPNG()` builds (selection/ports/handles removed, icon colours inlined), fitted with contain. Empty canvas: the diagram area shows "No design yet" is avoided by disabling? No: the card still downloads with an empty panel, so the button is never a dead end.
- Stars come from `lastRes` for the open scenario; stale results still show the last Check's stars with no extra label (same as the side panel score).

Entry points:
- File menu: `<button id="share">Share card</button>` after Export PNG.
- Side panel result block after Check: `<button id="shareRes">Share card</button>` next to "Read the story".

Edge cases:
- CSP: `img-src 'self' data: blob:` already allows the data: SVG → canvas path (same as Export PNG, slice9).
- Fonts: canvas text uses the self-hosted families; `document.fonts.ready` before drawing so the first card is not in a fallback font.
- Long custom-scenario titles, Hinglish titles (Latin script), emoji-free copy.
- Download name is sanitised to `[a-z0-9-]`.
- `toBlob` failure → toast, no crash.
- Free build: title "Free build", stars from last Check of the free build if any.
- Works at 375 px: menu item and result button are normal buttons (≥32 px targets).
- No third-party names; branding is "SysDraw" only.

Native share (Day 3, optional): `navigator.canShare({files})` → `navigator.share`, else download. Not needed for the acceptance test ("The card downloads").

## W4-4 trust block (Day 4, after user answers)
```ts
type TrustLinks = { feedbackUrl: string | null; ebookUrl: string | null; changelog: ChangelogEntry[] };
type ChangelogEntry = { date: string; title: string; items: string[] };  // user-facing, no internal ids
```
Footer becomes: "Built by xdev200 · Feedback · Changelog · Ebook". Changelog opens an in-app dialog (no new page needed). Feedback and ebook links render only when their URL is configured, so nothing 404s.
Known: `ebook/` is excluded by `.vercelignore`; live `/ebook/SysDraw-Learning-Guide.pdf` is 404 today.

## W4-5 streak activity (Day 5, product decision)
```ts
type StreakSource = 'solve' | 'check' | 'story';
function touchStreak(src: StreakSource): void;  // same day rules as award(): gap 1 → +1, gap < 0 → keep, else 1
```
Extract the streak step from `award()` into `touchStreak`, then call it from `doCheck` and `Reader.show` only for the approved sources.

## Day 1 verification slice (no product code)
W4-1 and W4-2 are already shipped; Day 1 adds a guard so Week 4 work cannot silently regress them:
- unit `tests/w4-overlap.test.js`: source-level checks (local-date `today()`, negative-gap streak rule, daily pool filters, funnel event names, `PRO_ENABLED:false`, OG/Twitter tags present).
- e2e `tests/e2e/slice59.js`: mocked clock 01:00 IST rollover, funnel order after a scripted b1 run, Pro UI absent, OG tags, at 1440 and 375 with overflow and error checks.
