// What the open voices have to say: every English line, the Arabic lines without a recording, and the children's names. Prints JSON.
import { linesFor } from './voice-lines.mjs';
import { createHash } from 'node:crypto';
const { ENGLISH, LETTERS, HARAKAT, called } = await import('../js/content.js'), { english, setLanguage } = await import('../js/i18n.js'), { bare } = await import('../js/clips-key.js'), { CLIPS } = await import('../js/clips.js'), { LIST } = await import('../js/names.js');
const N = 'ن‌ن', id = s => createHash('sha256').update(s).digest('hex').slice(0, 12), plain = s => s.replace(/[\u064b-\u0652]/g, '');
export const EXTRA = [`كل درس يعطينا نقاطًا يا ${N}. هيّا نتعلّم ثم نلعب!`, 'أيّ لعبة نختار؟', 'أيّ سورة نختار؟', `أحسنت اليوم يا ${N}!`, 'هيّا إلى الكنز!', 'أحسنت! راجعنا الحروف.', 'أذنان منتبهتان وعينان تقرآن.', 'أضاء الحرف!', 'هيّا نقطع', 'قرأنا السورة كاملة.', 'هذا العالم الإنجليزي. هيّا نلمس الجزيرة المضيئة!'];
const out = { ar: { girl: [], boy: [] }, en: { girl: [], boy: [] }, sound: [], names: { girl: [], boy: [] }, called: { girl: [], boy: [] } };
for (const who of ['girl', 'boy']) {
  const all = [...linesFor(who).filter(l => l.group !== 'english').map(l => [l.text, l.from]), ...EXTRA.map(t => [bare(t, N), t])], have = new Set([...Object.keys(CLIPS.girl), ...Object.keys(CLIPS.boy)].map(plain));
  for (const [key, from] of new Map(all)) {
    if (!CLIPS[who][key] && !have.has(plain(key)) || !CLIPS[who][key] && key.length < 4 && !CLIPS.girl[key] && !CLIPS.boy[key]) out.ar[who].push({ id: id(key), key, say: key });
    const e = (english(from) ?? '').replace(new RegExp(`,? ?${N},? ?`, 'g'), m => /^, .*,/.test(m) ? ', ' : '').replace(/^[a-z]/, x => x.toUpperCase()); if (e && /[a-z]/i.test(e) && !/[\u0600-\u06ff]/.test(e)) out.en[who].push({ id: id('en' + key), key, say: e.replace(/…/g, ',') });
  }
  for (const l of ENGLISH) if (!have.has(plain(l.ar))) out.ar[who].push({ id: id(l.ar), key: l.ar, say: l.ar });
}
const IPA = { A: 'æ', B: 'bʌ', C: 'kʌ', D: 'dʌ', E: 'ɛ', F: 'fʌ', G: 'ɡʌ', H: 'hʌ', I: 'ˈaɪ', J: 'ʤʌ', K: 'kʌ', L: 'lʌ', M: 'mʌ', N: 'nʌ', O: 'ˈɔ', P: 'pʌ', Q: 'kwʌ', R: 'ɹʌ', S: 'sʌ', T: 'tʌ', U: 'ʌ', V: 'vʌ', W: 'wʌ', X: 'ks', Y: 'jʌ', Z: 'zʌ' };
const { reads } = await import('../js/content.js');
for (const l of ENGLISH) { const [a, ph] = reads(l); out.sound.push({ id: id('L' + a), key: a, say: `${a}.` }); if (!out.sound.some(x => x.key === ph)) out.sound.push({ id: id('P' + ph), key: ph, raw: IPA[a] }); if (!out.sound.some(x => x.key === l.word)) out.sound.push({ id: id('W' + l.word), key: l.word, say: `${l.word}!` }); }
const C = { 'ب': 'b', 'س': 's', 'م': 'm', 'ك': 'k', 'ل': 'l', 'ن': 'n', 'ف': 'f', 'ه': 'h', 'ر': 'ɾ', 'و': 'w', 'ي': 'j' }, VW = { 'َ': 'a', 'ِ': 'i', 'ُ': 'u', 'ْ': '' }, LONG = { 'ا': 'aː', 'و': 'uː', 'ي': 'iː' };
for (const s of new Set([...HARAKAT.flatMap(k => k.rounds.flat()), 'نَ', 'هَ', 'وَ', 'يَ'])) { let r = '', ok = true; for (const x of s.match(/\p{L}\p{M}*/gu).entries()) { const [i, g] = x, c = g[0], m = g.slice(1); if (i && !m && LONG[c]) { r += LONG[c]; continue; } if (!C[c]) ok = false; r += C[c] + (m ? VW[m] : ''); } if (ok) out.sound.push({ id: id('S' + s), key: s, raw: 'ˈ' + r }); }
const GIRL = new Set('سامية سميرة سارة سلمى سما سندس شهد شيماء شيرين أميرة أمل آمنة آية إيمان إسراء أسماء أروى ألين إيلاف بسمة تالا تاليا تسنيم جنى جود جوري جميلة حنين حلا حبيبة حور خديجة دانا دانة دينا ديما ريم رنا رانيا رهف رقية روان رزان رؤى زينب زينة زهرة صفية عائشة علياء غلا فاطمة فرح كندة ليلى لينا ليان لمار لجين لارا مريم مايا منى ملك ميار ميرا نور نورة نادية هند هنا هناء هدى ياسمين صوفيا إيما ميا إيلا أوليفيا آنا لوسي مها غزل ربى هالة رغد لانا سيرين عبير بتول جيهان'.split(' ')), BOTH = new Set(['نور', 'جود', 'ملك', 'آية']);
for (const [n, en] of new Map(LIST.replace(/\n/g, '').split('|').map(x => x.split(':')))) { const latin = en.split(',')[0], hi = { id: id('C' + n), key: n, say: `${latin[0].toUpperCase()}${latin.slice(1)}!` }; if (GIRL.has(n) || BOTH.has(n)) out.called.girl.push(hi); if (!GIRL.has(n) || BOTH.has(n)) out.called.boy.push(hi); const g = GIRL.has(n); if (g || BOTH.has(n)) out.names.girl.push({ id: id('N' + n), key: n, say: `يا ${n}!` }); if (!g || BOTH.has(n)) out.names.boy.push({ id: id('N' + n), key: n, say: `يا ${n}!` }); }
console.log(JSON.stringify(out));
