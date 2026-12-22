# رحلتي مع القرآن — first version

**Why.** One path that takes an Arabic-speaking child aged 4–8 from the first letter to reading from the mushaf.

**Goals.** Unlocking journey map · guide character (الهدهد, the hoopoe) · full lessons for أ ب ت ث ج (listen, choose, trace in stroke order, balloon game, hear the letter in a real ayah) · four surahs with each ayah lit while recited · colouring · parent area (several children, progress, open-all, sound) · works offline.
**Not in this version.** Accounts, payments, the other 23 letters, word reading, a level test, maths, English.
**Failure would be.** Any Quran text typed by hand or generated; a synthetic voice reading an ayah; punishing mistakes; ads.

## Approaches
1. **Installable web app (chosen).** Testable from a link, one codebase, can be packaged for the stores later.
2. Native/store app first. Easier payments and reminders, slower to test.

## Quran sources
- **Seen:** pages 1 and 604 of the King Fahd Complex digital Madinah mushaf (Hafs), `qurancomplex.gov.sa/mushaf-printing`, free for software use per that page. Cropped only, never redrawn.
- **Text** (screen readers, checks): copied by script from `nourelquran.com/quran_search`, compared with an independent copy. 21 of 22 ayahs identical; 113:4 differs by one tatweel.
- **Heard:** Al-Husary, teaching recitation, from the same site. *All rights reserved*: private testing only, therefore **not committed**. `node tools/fetch-recitation.mjs` downloads it.
- The device voice speaks letters and words only, never an ayah. It is a placeholder for human recordings in `assets/voice/`.

## Rules
- Child-facing Arabic uses the inclusive "هيّا نكتب" form. Touch targets ≥ 64 px for children, 44 px for parents.
- Wrong answers get a gentle hint; every finished lesson earns at least one star.
- No sound effects while an ayah is playing. Movement is reduced when the device asks for it.
- Data stays on the device.
