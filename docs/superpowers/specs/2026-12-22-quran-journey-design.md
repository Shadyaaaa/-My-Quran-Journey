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

## Second round (same day, after the owner tried it)
- Ages 4–10. The parent enters name and age; a short pre-test places the child in one of four worlds: letters (28), vowels (5), words (4), Quran (4 surahs + "find the ayah"). It starts by age, moves up or down one stage at a time, three questions each, two right to pass. Never says "wrong". Parents can repeat it or change the level.
- Everything below the level stays open for review; the Quran world is open to every child.
- Confidence talks with the hoopoe: first day, once a day, after a hard lesson, every five lessons, and on request. The child's name is used in praise and comfort.
- Pictures: Fluent Emoji 3D (MIT). ز and ظ do not occur in the four surahs, so those two lessons skip the ayah step.

## Third round: accounts, voices, the Quran circle
- **Accounts:** Netlify Identity (email, Google). `/api/family` joins a device's copy with the account's: progress only grows, the newer edit wins otherwise, repeating is harmless, so storage is one Netlify Blobs record per parent. Logging out empties the device only after a successful save. Deleting the account removes login and data.
- **Admin page** `admin.html`: needs the role `admin`, set in Netlify. Shows accounts and totals, never children's names.
- **Online build** (`npm run build`) leaves the recitation out until its owners permit it. The family then reads together, or a parent records the ayahs.
- **Family voices** stay in the browser's own storage and are never uploaded. A child's reading in the Quran circle is kept in memory only.
- **Quran circle:** ten surahs (mushaf pages 1, 602–604). Teacher recites, then the child's turn, 1.25 × the reciter's time, longer on request. Modes: repeat after, listen, by heart. Two reciters. Animals never recite; the circle shows people.
- Text check: 48 of 50 ayahs identical to an independent copy; 109:1 and 113:4 differ by one tatweel.

## Fourth round: companions, two languages, a measuring test
- **Companions:** Layla and Zaid, original characters in six poses, matched to the child. The parent chooses boy or girl, and Arabic lines agree with it (أحسنتَ / أحسنتِ). Animals and companions were generated in Canva for this app.
- **Languages:** Arabic, English, or both (`js/i18n.js`). Arabic is the source of every line; a test fails if any line has no English. The layout stays right to left. A fifth world teaches the English alphabet, explained in Arabic.
- **Ages 3–12. Skill test:** letters, vowels, words, sentences. Up to five questions a skill; four right pass, two wrong end it. Luck passes four-choice questions less than 4% of the time. The report shows each skill, letters to review, and change since the first test.
- **Voice:** claude.ai's natural voice on the test page; elsewhere the device voice, or the family's recordings. Never an ayah.
- **New:** say-it-together step, memory game, sticker album, goal of three lessons a day.

## Fifth round: help, microphone, recitation
- **Helping hand** (`js/helper.js`): after a pause a hand shows what to touch and the companion points; it repeats the line a few times at most. It never gives away an answer.
- **Microphone** (`js/mic.js`): one button everywhere, with a live level, a time limit, and a plain reason when it is blocked. Nothing is stored or sent. It does not work inside the Claude mobile app.
- **My recitation:** the child recites an ayah, hears it, then hears the sheikh. The app does not judge recitation.
- Nothing may cover the mushaf page (checked in the browser tests).

## Sixth round: recorded voices
- Zaid and Layla have their own voices, chosen by the owner and made with ElevenLabs (built-in voices Harry and Matilda, unedited pitch). `tools/voice-lines.mjs` lists the lines, `tools/record-voices.mjs` records missing ones, `tools/pack-voices.py` packs them.
- Names cannot be recorded ahead, so a recorded line leaves the name out. An utterance is spoken in one voice from start to end; if any part is not recorded, the page's natural voice or the device voice says all of it.
- Still to record: the letters for Zaid, a few letters for Layla, the reading and English lines (about 2,980 characters).
- **Licence:** ElevenLabs' free plan is for non-commercial use with credit to elevenlabs.io. A paid plan is needed, and the lines recorded again under it, before the app is sold.

## Seventh round: more reciters
- 15 choices (`js/readers.js`): Al-Husary's teaching recitation, Al-Minshawi, his teaching recitation where children repeat, and twelve more from everyayah.com, one file per ayah, packed by `tools/pack-recitation.py`. Mustafa Ismail's basmala is split from the first ayah at the pause.
- **Private testing only.** The recordings are not in git and not in the online build. Each needs its owner's permission before release.
- Not found ayah by ayah: Al-Ausi, Hazza Al-Balushi, Idris Abkar, Al-Naehi, and the young reciters the owner listed. For minors, a guardian's consent is needed too.

## Eighth round: no machine voice, children read along, Arabic names
- The device voice and claude.ai's voice are gone. Only Zaid, Layla, the family's recordings and real reciters are heard. A line that is not recorded yet is shown without sound; the companions' recorded parts of it still play. The English version hears the Arabic recordings until the English voices are recorded.
- In "after the sheikh", children read the ayah during the child's turn (`kids.mp3`: their part of Al-Minshawi's teaching recitation, `tools/kids-parts.json`). It can be turned off, and is silent while the child's own voice is recorded.
- A name typed in English letters is written in Arabic (`js/names.js`); the parent sees it while typing and can type the Arabic name instead.

## Ninth round: fruit letters, a better hand, safer settings
- **Fruit letters** (`js/screens/slice.js`): slice the fruit with the right letter, in Arabic or English. Three letters, five slices each. No bombs and no losing; a wrong fruit only wobbles. Every right slice, balloon and match makes the companion say the letter.
- **Hand:** a 3D hand and a glowing ring. It chooses the side where it covers the least text.
- **Settings:** boy or girl changes only after a confirmation; helping hand on or off; daily play time with a gentle rest screen, checked only between screens (`js/clock.js`, on this device); fruit speed; hear each companion.
- The companions say hello when chosen. The skill test asks with recorded parts.

**Change:** the slicing game has no fruits any more. The letters themselves fly and are sliced in two.
Letters are big, and a right letter that falls uncut costs a heart: three hearts, five up to age five. The companion says the letter again each time.

## Tenth round: points and playground, a separate English world, a parents' code
- **Points:** a new lesson gives ten points a star, a repeated one two, the third lesson of the day twenty more, the skill test twenty, a review ten, a finished slicing round five. A turn in the playground costs ten. Points only grow or are spent (`wallet`), so two devices never lose any.
- **Playground** (`js/play.js`, `fly.js`, `snake.js`, `run.js`): a flying hoopoe, a caterpillar, a running camel. Three hearts, easier for younger children, best score kept. Parents can turn it off; the daily time limit covers it.
- **English world:** its own map behind the ABC button, never among the Arabic worlds. Its games use only English letters. The companion explains in Arabic and says the letter in English. Parents can turn it off.
- **Parents' code** (`js/pin.js`, `js/screens/gate.js`): four digits, chosen twice with the first child, needed for the parents' area and adding children. Kept as a salted PBKDF2 hash on the device. Five wrong tries make the next one wait. Changing it needs the old code and the new one twice. Forgotten: a fresh login with an account, or a hard sum without one.
- **Skill test:** six questions a skill, five right pass. **Help level** (`support`): more, usual or less, from the test and then the last six lessons. It changes hints, number of choices, tracing tolerance, hearts and the helping hand. Parents can choose it. Hard letters return in a review round.
- **Still pages** (`js/still.js`): the page no longer moves with the finger in games and tracing; one finger cuts at a time.
- **Login:** e-mail and Google through Netlify Identity. Apple is not offered by Netlify Identity; it needs an Apple developer account and another login service.

## Eleventh round
- The "open every lesson" option is gone, also for children who had it on. The starting level can still be set by a parent.
- A sound without a recording is shown beside the speaker in lessons. Not in the skill test, where it would give the answer away.
- The giraffe, the horse and the bee are whole again.

## Twelfth round: the whole of Juz Amma
- **Pages:** 582–604 of the King Fahd Complex digital Madinah mushaf, cropped only. Lines, headers and ayah markers are found by script; the count of every surah matched (37 surahs, 564 ayahs). Long surahs are shown in parts of at most eight lines, and no ayah is split between parts. Lines belonging to another part are faded.
- **Text** (screen readers, checks): copied by script from `nourelquran.com/quran_search` and compared with an independent copy. The site joined the basmala to the first ayah of At-Tin and Al-Qadr; it was separated, and all 571 ayahs then matched (tatweel aside).
- **Recitation:** seven reciters for all of it (`tools/pack-juz.py`), the others for the short surahs. Children read along in 486 of the 521 new ayahs, where their part could be found with certainty. Private testing only: not in git, not in the online build.
- **Index:** every surah is open for listening and reading. The app remembers the ayah where a child stopped in a long surah.
- **Games:** the caterpillar refused half of its turns; fixed, with arrow buttons. Games wait for the first touch. Ten points buy three rounds, and unused rounds are kept. A robot player checks each game at every level.
- **Numbers:** a parent can show 1 2 3 in place of ١ ٢ ٣ in the whole app (`setDigits`). The pages of the mushaf never change.
- **Colouring:** 15 pages, twelve of them new, drawn for this app. Paintings are saved for each child.
- **Places:** `js/scenes.js` draws a place for every screen (garden, sea, market, mosque courtyard, town, forest, sky, fair, bamboo, reef, room, dunes). One 1600×700 picture stands on the bottom edge; the canvas games use the same drawings.
- **Voices:** in English every line has its English voice; only what is being taught stays in Arabic. `silent` events let the tests collect lines nobody can hear.
- **Maths world:** `js/math.js` (25 lessons in order) and `js/screens/math.js`: count by touch, fill the basket, match, write, compare, order, shapes, patterns, adding, taking away, tens, times. Older children can start later in the road.
- **Vowels:** only recordings that passed are used; lessons without one wait in `WAITING`.
