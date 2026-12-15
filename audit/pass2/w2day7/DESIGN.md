# Week 2 Day 7 design: W2-7 emoji in the UI replaced by SVG icons plus text

Written before any code. Roadmap row (`audit/10-roadmap.md`): *W2-7 Emoji in nav, tabs and File menu replaced by SVG icons plus text, with `aria-hidden` on the icons (A7). File index.html:4-11. Acceptance: accessible names contain no emoji. Depends on W2-6.* The brief for today widens the row to every UI surface: header, buttons, kickers, toasts, the coach, the reader, landing, profile and campaign. Audit finding A7: emoji-led button names ("🗺 Campaign", "💡 Hint ∞", "▶ Simulate") are read aloud with the emoji description, and "∞" as "infinity".
Also in scope: remove the unused `#blur` filter from index.html (unused since W2-6: grep finds no reference in js/ or css/).

## 1. Inventory (before)

Produced by `audit/tools/w2-emoji.js --list` and saved in `before/emoji-inventory.txt` (file, line, glyph, code point, context, comments included). The scanner counts every character in the Unicode pictograph, dingbat, technical, geometric and arrow blocks, **except** the typographic glyphs listed in 4. The same scanner backs the unit test.

| Group | Hits | Distinct glyphs |
|---|---|---|
| UI source, code only (comments stripped) | **201** | 94 |
| UI source, comments included | 211 | |
| Content files (scenario briefs, concepts, stories) | 6 | 1 (🚨) |

By file (code only): `index.html` 27, `js/app.js` 71, `js/game.js` 27, `js/reader.js` 14, `js/components.js` 19, `js/frontend-components.js` 29, `js/guide.js` 6, `js/onboarding.js` 5, `js/landing.js` 2, `js/config.js` 1 (total 201).

Where they render (surface), with the replacement. "text" means a visible word stays next to the icon; "name" means the control keeps its existing aria-label.

| Surface | Glyphs today | Replacement (`ui-icons.js` name) | Label |
|---|---|---|---|
| Logo (header, landing) | ⬡ | `logo` (hexagon) | text "SysDraw" |
| Header buttons | 🗺 📅 📚 | `map`, `calendar`, `books` | text |
| Check / Hint / Simulate | ✓ 💡 ▶ ■ | `check`, `bulb`, `play`, `stop` | text; hint gets an accessible count (A7) |
| File menu | ☰ ⌨ 💾 📂 🎓 ↺ 🗑 ⬆ ⬇ 🖼 ✏️ | `menu`, `keyboard`, `save`, `folder`, `cap`, `reset`, `trash`, `upload`, `download`, `image`, `pencil` | text |
| Go Pro, Pro lock | ⭐ 💎 🔒 | `star`, `gem`, `lock` | text; lock on a menu row is decorative next to the text |
| Side tabs, panel/parts toggles | 📋 🔎 🧩 | `clipboard`, `search`, `puzzle` | text |
| Toolbar | ↶ ↷ 🗑 ✕ | `undo`, `redo`, `trash`, `close` | text, and the existing aria-label on icon-only close buttons |
| Check results rows | ✅ ❌ ☐ 💡 | `checkcircle`, `xcircle`, `box`, `bulb` | row already has an `.sr` state word, icon is decorative |
| Toasts | 🚧 🔒 👍 💡 💾 📂 ⬆ ⚠ ✓ 🎓 🏅 🎉 + achievement badge | `barrier`, `lock`, `check`, `bulb`, `save`, `folder`, `upload`, `warning`, `check`, `cap`, `medal`, `sparkle` | the toast title text |
| Coach (onboarding) | 🧩 💡 🗺 🎓 ✕ | `puzzle`, `bulb`, `map`, `cap`, `close` | text; close keeps its aria-label |
| Campaign | 🗺 🚨 🚧 💎 🔒 ✅ ➕ 🧪 | `map`, `siren`, `barrier`, `gem`, `lock`, `checkcircle`, `plus`, `flask` | tile state words are in the tile's text or `.sr` |
| Profile | 👤 💎 ⭐ 🔥 + 25 achievement badges | `user`, `gem`, `star`, `flame` + badge set (below) | stat label text; badge name text |
| Study guide | 📚 📖 ✓ ⛶ ☕ | `books`, `book`, `check`, `expand`, `cup` | text; ☕ marks a topic with a Hinglish story (`.sr` "Hinglish story available") |
| Reader | 📘 ☕ 📖 ✅ ❌ ⏱ ✕ | `doc`, `cup`, `book`, `checkcircle`, `xcircle`, `clock`, `close` | text |
| Pro / Incident / license messages | 💎 ⚙️ ✅ ❌ 🚨 | `gem`, `gear`, `checkcircle`, `xcircle`, `siren` | text |
| Component tuples (`C[k][0]`, 49 emoji) | 🖥️ 📱 … | **removed**: nothing reads slot 0; `ICON[t]` (W2-6) is the component's picture | n/a |
| Pricing copy (`config.js`) | ❤ | removed from the sentence | n/a |

Achievement badges (`ACH[i][1]`; ids are what is stored in saved profiles, so ids do not change, only the icon field becomes a name):
🚀 rocket · ⭐ star · 🧠 brain · 🧯 extinguisher · 🎓 cap (x2) · 🛠 wrench · 🏗 crane · 👑 crown · 🔐 lock · 🔎 search · 🖼 image · 🎭 layout · 📡 signal · 🎬 clapper · 🔥 flame · 🌋 volcano · 📅 calendar · 🧱 brick · 🔌 plug · 🌊 wave · 🎖 medal · 🌟 sparkle · 💎 gem · ✏️ pencil.

## 2. Icon set and API

New file `js/ui-icons.js` (loaded right after `icons.js`), same grammar as W2-6: 24-unit grid, one stroke width 1.75, round caps and joins, `currentColor`, second tone = `fill=currentColor fill-opacity=.14`, fills `none`/`currentColor` only, no hex, no text, no transforms. Drawn here; no third-party set.

- `UI[name]` holds the markup; the file writes one hidden sprite (`<svg id=uisym>` with a `<symbol id=ui-name>` per icon) into the document.
- `ui(name, size?, label?)` returns `<svg class=ui viewBox=0 0 24 24 aria-hidden=true focusable=false><use href=#ui-name /></svg>`. With a `label` it returns `role=img` plus `<title>` instead of `aria-hidden`. Static markup in index.html writes the same `<svg class=ui aria-hidden=true><use href=#ui-name /></svg>` by hand.
- Icons take the colour of the text around them (`currentColor`), so buttons, chips and toasts need no per-icon colour rule. `.ui` is 1.15em square, aligned to the text baseline, with a 0.4em gap when followed by text, none when it is the only child.
- Why a sprite and `<use>` rather than inline paths: about 70 call sites, several in HTML strings rebuilt on every render. One definition per icon keeps the bundle small and the markup short. The PNG export does not use ui icons (canvas nodes only), so nothing changes there.
- Components (`ICON`, W2-6) and UI glyphs (`UI`) stay separate maps: different callers, and tests check each.

## 3. Labelling rules

1. An icon next to a visible text label is **decorative**: `aria-hidden=true` and `focusable=false`. The accessible name is the text, with no emoji.
2. An icon-only control (close, undo/redo on small screens, remove connection) keeps or gets an `aria-label` that names the action. Undo and redo keep their existing labels.
3. A standalone meaningful icon (the Pro lock on a tile, the ☕ story marker in a list, the ✅ solved state on a campaign tile) carries `ui(name,size,'label')` (role img + title) or a sibling `.sr` word. State is never colour or glyph alone.
4. Toast titles and modal headings: icon plus the same title text; the icon is aria-hidden.
5. Dynamic text (`textContent=`) that held a glyph moves to `innerHTML` with `ui()` plus an escaped string.
6. The Hint button's count: visible "Hint ∞" stays; `aria-label` becomes "Hint, unlimited" or "Hint, N left" (label contains the visible word, WCAG 2.5.3), so "∞" is no longer read as "infinity" (A7).

## 4. What stays, and why (out of scope)

- **Typographic glyphs**: → ← in prose and 114 + 80 scenario lines, ↑ ↓ ← → on key caps in the keyboard-help table, ⌘ (Mac command key), and ★ in "3★" score text. They are text characters in running copy, are read sensibly ("right arrow", "star"), are in the self-hosted fonts or system fallbacks, and the screen shows the same thing as the icon would. They are the allowlist in the scanner (`TYPO`).
- **Content text**: the six leading 🚨 in incident scenario briefs (`js/scenarios.js`) stay. They are authored scenario content that the ebook build also prints; the incident chip and banner already carry the state with an icon. Changing briefs would also change the ebook source mid-cycle. Listed as a decision for the user. Learner-authored custom scenario text is whatever the learner types and is never touched. Story text (`data/stories.*`, 8 arrows) and concept data are content.
- The 3 pre-existing issues (profile overflow at 375, clipped "Message Queue / Log", "Source Sans Pro").
- Ebook: `story-diagram.js` has no emoji and does not use ui icons; `scripts/build-ebook.js` is not touched.
- Old Pass 1 audit tools that select `.node rect` (carried from Day 6).

## 5. Risks

- **E2E strings**: about 70 e2e assertions read text such as "✓ Draft saved", "💾 Saved" or button texts. They will be migrated to the new visible text with no change of intent. Listed in the changelog.
- **Flash on first paint**: static header icons use `<use>` of a sprite that `ui-icons.js` (deferred) writes. The svg has a fixed CSS size, so there is no layout shift; icons appear when the script runs. If Lighthouse CLS or LCP moves, the sprite moves into index.html.
- **Saved designs and profiles**: achievement ids, stored profile and design JSON are unchanged. No migration.
- **Toast bodies** can contain learner or scenario strings; they already pass through `esc()` where needed. `ui()` output is static markup, so toast titles stay safe.
- **Visual change**: every screen with chrome changes a little; the pixel diff will not be zero. It is explained per surface in the changelog.
- **Contrast**: icons inherit the text colour of their button, so they sit on the same backgrounds as the text next to them.

## 6. Tests

- **Unit** `tests/emoji.test.js` (scanner above): every UI source file has 0 hits (allowlist object, currently empty), content files are limited to the six 🚨 in scenarios.js; `ui-icons.js` has a markup entry for every name any source file passes to `ui()` or `<use href=#ui-…>`, each icon follows the W2-6 grammar (one stroke width, fills none/currentColor, no hex/text/transform), `ui()` output is aria-hidden or role=img with a title; index.html has no `#blur` filter; no `C[k][0]` emoji.
- **e2e** `tests/e2e/slice49.js`: on key screens (landing, workspace header, File menu, check results, campaign, profile, learn modal, reader both modes, coach, a toast) every `svg.ui` resolves (the `<use>` target exists and has a box), is aria-hidden or has a title, every button and link that holds one has a non-empty accessible name with no emoji, and no visible text node on those screens contains an emoji or symbol glyph outside the allowlist.
- **Selftest**: one new check, "no component tuple carries an emoji and every ACH icon resolves". 50 to 51.
- **Gates** before and after as Day 6: unit, e2e, selftest + day7 axe, w2-axe on 96 states, 72 stable screenshots, pixel diff 96 and 72, controls inventory, interleaved Lighthouse (mobile 3, desktop 2).
- **Compare images**: header and File menu, campaign, profile with badges, toasts, check results, reader tabs; each before and after.
