# SysDraw

**Learn system design by building it.** SysDraw is a free, hands-on tool for learning backend and frontend system design. You drag components onto a canvas, connect them, and get feedback on how your architecture handles the problem.

**Try it:** [sysdraw.taqnik.in](https://sysdraw.taqnik.in)

<!-- When adding these documents, copy the current landing screenshot to docs/screenshot.png. -->
![SysDraw home page](docs/screenshot.png)

SysDraw is free, works offline from local files, and has no ads. You don't need an account.

## Features

- **Two tracks:** Backend and Frontend system design.
- **Practice problems:** 35 playable beginner, intermediate, and advanced scenarios, including incident scenarios where you fix a broken design. Four expert scenarios are also in the repository but are not yet available to play. Each has requirements, hints, and a reference design. The checker looks at the components and connections your design needs.
- **Lessons:** 215 lessons across both tracks, with examples, trade-offs, practical exercises, and links between topics.
- **A flexible canvas:** drag-and-drop components, undo and redo, autosave, animated requests, JSON import and export, PNG export, and custom scenarios.
- **Progress:** XP, levels, streaks, daily challenges, and badges, saved in your browser.
- **Two themes:** light and dark, with support for reduced motion.

## Quick start

The app is plain HTML, CSS, and JavaScript. There is no build step and no app dependency to install.

```sh
git clone https://github.com/Xdev200/SysDraw.git
cd SysDraw
node tests/e2e/serve.js 8765
```

Open [http://localhost:8765](http://localhost:8765). The local server uses the same security headers as the live site. You can also open `index.html` directly to work offline. Add `?app=1` to go straight to the canvas.

No service worker is used: offline use means opening a downloaded copy of the project. Fonts, scripts, and styles are all included in the project.

## Project structure

```text
index.html                 Main page and script list
css/                       Design tokens, app styles, landing styles
js/                        Canvas, checker, lessons, reader, storage, landing page
js/config.js               Feature flags
js/scenarios.js            Backend scenarios and the grading rules
js/frontend-scenarios.js   Frontend scenarios
js/lessons.js              Lesson text, keyed by concept id
data/                      Concept libraries and supporting learning content
learn/                     Generated static lesson pages
fonts/                     Self-hosted fonts and their licenses
scripts/                   Generators for concept files, pages, and the ebook
tests/                     Unit tests (tests/*.test.js) and browser tests (tests/e2e/)
vercel.json                Static hosting and security headers
```

## Tests

```sh
node --test tests/*.test.js             # unit tests, no install needed
npm install --prefix tests/e2e          # development-only browser test tool
CHROME=/path/to/chrome node tests/e2e/run-all.js
```

The browser tests use Puppeteer and an installed Google Chrome. `CHROME` defaults to `/usr/bin/google-chrome`. See [CONTRIBUTING.md](CONTRIBUTING.md) for details.

## Your data and privacy

Designs, reading preferences, and progress are stored in your browser's localStorage. They stay on that browser unless you export them.

SysDraw has a small analytics hook in `js/analytics.js`. It keeps the last 100 events in memory for the current tab. By default, `CONFIG.ANALYTICS` has no handler and no endpoint, so the app sends none of these events anywhere. If a site owner configures an endpoint, only a same-origin path is accepted, and Do Not Track and Global Privacy Control turn sending off. The hosting provider may still keep normal web server logs.

## Configuration

Feature flags live in `js/config.js`.

- `PRO_ENABLED: false`: every live feature is unlocked. There is no paywall.
- `STORIES_UI: false`: the Hinglish Story reading mode is hidden. Its data is kept.
- `ANALYTICS`: disabled by default, as described above.
- `GURU_DAKSHINA_URL`: empty by default. If the maintainer sets an HTTPS link, the home page shows an optional Guru Dakshina support link. Supporting the project is never required to use it.

## Contributing

Bug reports, lesson fixes, new practice problems, accessibility improvements, and translations are all welcome. Start with [CONTRIBUTING.md](CONTRIBUTING.md), and please follow our [Code of Conduct](CODE_OF_CONDUCT.md). Report security problems privately as described in [SECURITY.md](SECURITY.md).

## License

- **Code:** [MIT License](LICENSE), © 2026 xdev200.
- **Lessons and practice content:** [Creative Commons Attribution-ShareAlike 4.0 International](https://creativecommons.org/licenses/by-sa/4.0/) (CC BY-SA 4.0). See [LICENSE-CONTENT](LICENSE-CONTENT) for the exact paths.
- **Fonts:** the bundled fonts remain under the SIL Open Font License 1.1. Their notices are in `fonts/`.
