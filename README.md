# رحلتي مع القرآن · My Quran Journey

An Arabic app for children aged 4–10: from the first letters to reading from the mushaf.

- Start: `npm start`, then open http://localhost:8080
- Recitation for private testing (not in this repository, rights reserved): `npm run recitation`
- Tests: `npm test` (rules and content) and `npm run e2e` (plays the app in a browser, needs Playwright), `npm run build && node tests/e2e-accounts.cjs` for login, saving and admin
- Online version: `npm run build` makes `dist/`; `netlify.toml` holds the settings
- Design, Quran sources and permissions: `docs/superpowers/specs/2026-12-22-quran-journey-design.md`

`js/quran-data.js` and `assets/mushaf/` are copied from verified sources by script. Do not edit them by hand; a test checks the text.
