## What changed?

<!-- Describe the change and why it's needed. -->

## Related issue

<!-- For example: Closes #12 -->

## Screenshots

<!-- For visual changes: before and after, on desktop and mobile. Include light and dark themes if colours changed. -->

## Testing

<!-- List the commands you ran and their results. Mention anything you couldn't run. -->

## Checklist

- [ ] This pull request is small and focused, and targets `main`.
- [ ] I ran `node --test tests/*.test.js`, and the relevant browser tests: `node tests/e2e/run-all.js`.
- [ ] I didn't add app dependencies, CDNs, inline scripts, or inline event handlers.
- [ ] Styles use design tokens, and UI changes work in light and dark themes, with a keyboard, and with reduced motion.
- [ ] The app still works offline, with no new ads or tracking.
- [ ] Existing saved designs and progress still load. Any storage change includes a migration and a test.
- [ ] Learning content is original, avoids brand, company, and real-person names, and uses valid topic links.
- [ ] I regenerated `/learn` with `node scripts/build-pages.js` if lessons or concepts changed, along with any other generated data.
- [ ] I didn't include secrets, personal data, or unrelated generated files.
- [ ] I agree that my code is licensed under MIT and my learning content under CC BY-SA 4.0.
