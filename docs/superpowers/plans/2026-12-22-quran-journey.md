# رحلتي مع القرآن — implementation plan

**Architecture:** static site, plain ES modules, no build step and no dependencies. Pure logic (`js/progress.js`, `js/trace.js`, `js/content.js`) is tested with `node --test`; the screens are tested in a real browser with Playwright (`tests/e2e.cjs`).
**Spec:** ../specs/2026-12-22-quran-journey-design.md

1. Content + progress + tracing logic, tests first.
2. Shell: styles, hoopoe, sound, navigation, first-run profile.
3. Map → lesson → balloons → surah → colouring → parents.
4. Offline worker; every shipped file listed (tested).
5. Browser walk-through on phone portrait, phone landscape and tablet.

**Review focus:** damaged saved data · no Arabic device voice · recitation files missing · finger lifted mid-stroke · double taps on answers.
