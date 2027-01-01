# Contributing to SysDraw

Thank you for wanting to help. SysDraw teaches system design by letting people build and test architectures, and there are many ways to make it better. You don't need to be an expert to start.

Please read our [Code of Conduct](CODE_OF_CONDUCT.md) before taking part.

## Ways to contribute

- **Report bugs.** Tell us what you did, what you expected, and what happened.
- **Suggest or write practice problems.** Backend and frontend scenarios live in `js/scenarios.js` and `js/frontend-scenarios.js`. Include requirements, useful hints, grading rules, and a reference design that passes.
- **Improve lessons.** Fix an unclear explanation, correct a mistake, or add a better example in `js/lessons.js`.
- **Improve the interface.** Make the canvas, reader, or home page easier to use on desktop and mobile.
- **Improve accessibility.** Help with keyboard use, screen readers, contrast, focus states, and reduced motion.
- **Add tests.** A test that reproduces a bug is a great contribution on its own.
- **Translate.** Open an issue before starting a new language so we can agree on where the translation will live and how to keep it up to date. Translations are subject to the same content rules below.
- **Improve documentation.** Help newcomers run the project.

Look for issues labelled **good first issue** if you're new to the project, or **help wanted** for other open tasks. Other useful labels are **bug**, **enhancement**, **documentation**, **accessibility**, **content**, and **question**. The maintainer creates the **content** label when this guide is adopted.

For a large change, open an issue first so we can agree on the approach before you spend time on it.

## Development setup

You need Git and a recent Node.js version (Node 24 is what the project is currently developed with).

```sh
git clone https://github.com/Xdev200/SysDraw.git
cd SysDraw
node tests/e2e/serve.js 8765
```

Open http://localhost:8765. The port is optional and defaults to 3000. Edit the files and reload the browser; there is no build step.

Run the unit tests with:

```sh
node --test tests/*.test.js
```

For browser tests, install the development-only dependency and use Google Chrome:

```sh
npm install --prefix tests/e2e
node tests/e2e/run-all.js
node tests/e2e/slice51.js     # run one browser test file
```

These tests use Puppeteer. Chrome is expected at `/usr/bin/google-chrome`; set `CHROME` to another path if needed, for example `CHROME="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"` on macOS. The full browser suite takes several minutes. Some browser tests write screenshots under `audit/`. Don't include unrelated generated files in your pull request; restore changed audit screenshots with `git checkout -- audit/pass2/fixes-w1w5/`.

## Project layout

| Path | Purpose |
|---|---|
| `index.html` | Main page. Add new app scripts here in the right order. |
| `css/tokens.css` | Colours and other design tokens for light and dark themes. |
| `css/app.css`, `css/landing.css` | Application and home page styles. |
| `js/app.js` | Canvas editor, side panel, dialogs, import and export. |
| `js/components.js`, `js/frontend-components.js` | Components for each track. |
| `js/scenarios.js`, `js/frontend-scenarios.js` | Practice problems and grading. |
| `js/lessons.js`, `js/lesson.js`, `js/reader.js` | Lesson content and the lesson reader. |
| `js/game.js` | Local storage, migrations, progress, and badges. |
| `js/config.js` | Feature flags. |
| `js/landing.js`, `js/landing-scene.js` | Home page and its decorative animated blueprint. |
| `data/` | Concepts, syllabus, exercises, code snippets, and hidden story content. |
| `learn/` | Generated static pages. Don't edit these by hand. |
| `scripts/` | Content and page generators. |
| `tests/` | Unit and browser tests. |

## Coding rules

- **Keep the app dependency-free.** Write plain HTML, CSS, and JavaScript. Don't add frameworks, runtime libraries, or CDN resources. Development-only test tools stay under `tests/e2e/` and must not be shipped to the browser.
- **Follow the Content Security Policy.** `vercel.json` sets `script-src 'self'`. Put scripts in self-hosted files. No inline `<script>` blocks, no inline event handlers such as `onclick=`, and no `eval`. Use delegated events with attributes such as `data-act`, `data-input`, `data-keys`, and `data-toggle`. Don't weaken the policy.
- **Use design tokens.** Add or change colours in `css/tokens.css` and refer to them with `var(--...)`. Don't hardcode hex colours in CSS, JavaScript, or inline SVG. Check both light and dark themes.
- **Make it accessible.** Use semantic elements, labels, and visible focus. Every feature should work with a keyboard; don't rely on dragging or colour alone. Aim for WCAG 2.1 AA: at least 4.5:1 contrast for normal text and 3:1 for large text and essential controls. Landing controls should be at least 44 × 44 px. Mark decorative visuals `aria-hidden`. Check layouts at 1440 px and 375 px, and avoid horizontal scrolling.
- **Respect reduced motion.** Honour `prefers-reduced-motion: reduce`. Prefer animating `transform` and `opacity`, and pause continuous animation when it isn't visible.
- **Keep it offline, free, and private.** The app must work from local files without network requests to other sites. Don't add ads, paywalls, or tracking. Analytics remain disabled by default.
- **Never break saved work.** Learners' designs and progress are stored in localStorage under `sysdraw.`, including the profile in `profile.v1`. Keep existing scenario and component ids stable. If you change a stored data shape, increase `SCHEMA_VERSION` and add an additive step to `MIGRATIONS` in `js/game.js`. Add a test that loads older saved data; `tests/e2e/fixtures/legacy-storage-v0.json` is an existing example. Never delete or reset user data to make a change work.
- **Treat input safely.** Escape user-provided text before putting it into HTML, and keep validating imported designs.
- Match the style of the file you're editing. Keep changes small and readable.

## Content rules

- Write original text. Don't copy from books, courses, documentation, or other websites, and don't closely paraphrase them. You may list genuine sources you consulted when proposing a correction.
- Don't use brand, product, company, or real-person names in learning content. Use generic terms such as cache, message queue, or object storage. Protocol and standard names such as HTTP, TCP, DNS, and JSON are fine, as is xdev200 when crediting the project.
- For stories and examples, use the existing fictional cast: Riya at Kulhad Labs, Naina di, Bablu bhaiya, and Raju.
- Explain trade-offs. There's rarely only one valid architecture.

### Lesson format

`js/lessons.js` assigns a map to `window.SYSDRAW_LESSONS`. Each key is an existing concept id from `data/concepts.json` or `data/frontend-concepts.json`, and each value is a Markdown string. Supported Markdown is a `#` title, `##` sections, paragraphs, bulleted and numbered lists, tables, and **bold**. Check `js/lesson.js` before using other syntax.

Start with a title in the existing form:

```text
# Backend System Design — Topic 1: Scalability
# Frontend System Design — Module 1 Rendering Architecture, Topic 4: Streaming SSR
```

Then use numbered sections that fit the topic. A typical lesson covers what the topic is and why it matters, how it works, a practical use case, pros and cons, trade-offs, practical exercises, and a final revision. Use simple language and your own analogies.

Don't use filler lines like "Let's understand <Topic> using the same learning approach…". Start teaching directly.

When you mention another lesson, link to it with `[Topic name](concept-id)`, for example `[Hydration](fsd-01-05)`. Make sure the target id exists.

### Practice problems

Look at an existing scenario in the same track and copy its structure, not its wording. Give every new scenario a stable, unique id. Include a brief, requirements, scale targets, hints (`tips`), related concepts, grading rules, and a model design. Verify the model design with the checker. Keep existing ids unchanged.

### Hidden story mode

The Hinglish Story interface is hidden while `STORIES_UI: false` in `js/config.js`. Don't turn it back on or add new entry points to it unless the maintainer agrees. Its existing data should be preserved.

### Regenerate files

Lesson content is used by the app and by the generated pages. After changing lessons or concepts, run:

```sh
node scripts/build-pages.js
```

This regenerates `/learn` and `sitemap.xml`. Include the generated changes in your pull request.

If you edit concept data, edit the source and regenerate its browser files:

- Backend: `data/concepts.json` → `node scripts/build-concepts.js`
- Frontend: `data/frontend-syllabus.json` and `data/enrich/` → `node scripts/build-frontend-concepts.js`

If you edit hidden story data in `data/stories.json`, run `node scripts/build-stories.js`.

## Tests required

- Run `node --test tests/*.test.js` for every change.
- Run `node tests/e2e/run-all.js` for interface, storage, or behavior changes. For a small lesson fix, run the browser tests related to that lesson if you can.
- Add or update tests for bug fixes, new features, new practice problems, and migrations.
- If a test run changes files you didn't mean to change, restore only those files.
- If you couldn't run something, say so in the pull request.

## Branches, commits, and pull requests

1. Fork [Xdev200/SysDraw](https://github.com/Xdev200/SysDraw).
2. Create a branch from the latest `main`, for example `fix/lesson-cache-link` or `feat/queue-scenario`.
3. Make small, focused commits. Use messages like `fix: keep saved cache connections`, `feat: add notification service scenario`, `docs: clarify lesson format`, or `test: cover frontend lesson links`. Common prefixes are `feat`, `fix`, `docs`, `content`, `test`, `refactor`, and `chore`.
4. Open a pull request against `main` and fill in the template. Keep one topic per pull request, and link the related issue.
5. For any visual change, attach before and after screenshots on desktop and mobile. Include light and dark themes when colours change.

xdev200 reviews pull requests and may ask for changes before merging. It's fine to open a draft pull request to ask for early feedback.

There is currently no continuous integration (CI) workflow in this repository, so please run the tests locally and report the results.

## License of contributions

By submitting a contribution, you agree that:

- your **code** and project documentation are licensed under the [MIT License](LICENSE);
- your **lessons, practice problems, and other learning content**, including translations of that content, are licensed under [CC BY-SA 4.0](LICENSE-CONTENT).

You keep the copyright to your work. Only submit work you created or have the right to contribute under these licenses.

Signing off commits with the Developer Certificate of Origin is **optional**. If you'd like to certify that you have the right to submit your work, use `git commit -s`, which adds a `Signed-off-by` line. Note that this line includes your name and email address, which will be public.

## Maintainers

SysDraw is maintained by [xdev200](https://github.com/Xdev200). The maintainer decides what gets merged, sets priorities, and handles releases. Feedback in issues is welcome, and we're happy to discuss decisions. Over time, the maintainer may invite regular contributors to help with reviews.
