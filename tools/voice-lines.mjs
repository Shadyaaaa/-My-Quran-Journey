// Every fixed line Zaid and Layla say, most often heard first. The child's name is left out: it cannot be recorded ahead.
// Never an ayah. `node tools/voice-lines.mjs` prints the lines and their length.
import { createHash } from 'node:crypto';
globalThis.document ??= { documentElement: { dataset: {} } }; globalThis.window ??= globalThis; globalThis.Audio ??= class {}; globalThis.addEventListener ??= () => {};
const { LETTERS, ENGLISH, reads, HARAKAT, WORDS, WORLDS, ALL_STOPS } = await import('../js/content.js');
const { PRAISE, COMFORT, WROTE, TALKS } = await import('../js/talk.js');
const { setLanguage } = await import('../js/i18n.js');
const { setCompanion } = await import('../js/ui.js');
const { SURAHS } = await import('../js/quran-data.js');
const { bare } = await import('../js/clips-key.js');
const N = 'ن‌ن'; // stands for a name
const talk = () => { const all = new Set(); const add = t => Object.values(t).forEach(p => all.add(p.say)); add(TALKS.first(N)); add(TALKS.brave(N)); for (let i = 0; i < 300; i++) add(TALKS.chat(N)); const real = Date.prototype.getHours; for (const hour of [9, 18]) { Date.prototype.getHours = () => hour; add(TALKS.daily(N)); } Date.prototype.getHours = real; add({ h: TALKS.milestone(N, '')['home'] }); return [...all]; };
export function linesFor(kind) {
  setLanguage('ar', kind === 'girl'); setCompanion(kind);
  const groups = {
    often: [...PRAISE(N), ...COMFORT(N), ...WROTE(N), 'هذا', 'أين؟', 'هيّا نفرقع بالونات', 'هيّا نقولها معًا', 'هيّا نكتب', 'بالإصبع، من النقطة الخضراء.', 'رائع! والآن النقطة.', 'رائع! والآن هذا الجزء.', `انظر يا ${N}!`, 'في القرآن الكريم. هيّا نستمع.', `هل نحن مستعدّون يا ${N}؟ هيّا نفتح الصندوق!`,
      ...WORLDS.map(w => `هذا عالم ${w.name}. هيّا نلمس الجزيرة المضيئة!`), `هيّا يا ${N}، إلى الجزيرة المضيئة!`, `سنصل إلى هنا قريبًا يا ${N}. هيّا إلى الجزيرة المضيئة أولًا.`,
      `يا ${N}، هيّا نلعب لعبة الأسئلة! لا توجد إجابات خاطئة، نريد فقط أن نعرف من أين نبدأ.`, `شكرًا يا ${N}! وجدنا نقطة البداية.`, 'هيّا نقرأ: أيّ كلمة تناسب الصورة؟', 'هيّا نقرأ الجملة، ثم نختار صورتها.'],
    letters: LETTERS.flatMap(l => [`حرف ${l.name}`, l.sound, l.word]),
    talks: talk(),
    reading: [...HARAKAT.map(k => `${k.hint} هيّا نلمس البطاقات ونستمع.`), ...new Set(HARAKAT.flatMap(k => k.rounds.flat())), ...WORDS.flatMap(w => w.items.map(i => i[0])), 'هيّا نقرأ الكلمة، ثم نختار صورتها.', 'أيّ كلمة تناسب الصورة؟', 'هيّا نركّب الكلمة، حرفًا بعد حرف، من اليمين.', 'هيّا نستمع، ثم نلمس الآية التي سمعناها.', 'يقرأ الشيخ آية، ثم نقرأ بعده بصوت جميل.', 'هيّا نستمع، وننظر إلى الآية المضيئة.', 'هيّا نقرأ من الذاكرة، ثم نلمس الآية لنتأكّد.', 'نضغط الميكروفون ونتلو الآية المضيئة.', 'هيّا نجد حرفًا وصورته!', 'كل درس نُتمّه يهدينا ملصقًا. هيّا نجمعها!', 'هنا تضيء الحروف التي نتعلّمها. هيّا نبدأ!', 'هيّا نلمس واحدًا.', 'هيّا نلمس حرفًا مضيئًا!'],
    english: ENGLISH.flatMap(l => [`حرف ${l.name}`, ...reads(l), l.word, l.ar]),
  };
  const seen = new Set(), out = [];
  for (const [group, list] of Object.entries(groups)) for (const t of list) { const text = bare(t, N); if (!seen.has(text)) { seen.add(text); out.push({ group, text, id: createHash('sha256').update(text).digest('hex').slice(0, 10) }); } }
  return out;
}
if (process.argv[1]?.endsWith('voice-lines.mjs')) for (const k of ['girl', 'boy']) { const l = linesFor(k), by = {}; for (const x of l) { by[x.group] ??= [0, 0]; by[x.group][0]++; by[x.group][1] += x.text.length; } console.log(k, l.length, l.reduce((a, x) => a + x.text.length, 0), JSON.stringify(by)); if (process.argv[2]) console.log(l.filter(x => ['often', 'talks'].includes(x.group)).map(x => x.text).join('\n')); }
