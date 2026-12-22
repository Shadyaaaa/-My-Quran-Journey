// What is taught, in order. Strokes are drawn in a 300×300 box, in writing order.
export const ALPHABET = [...'ابتثجحخدذرزسشصضطظعغفقكلمنهوي'];

const DISH = y => `M246 ${y} C252 ${y + 62} 212 ${y + 82} 150 ${y + 82} C88 ${y + 82} 48 ${y + 62} 54 ${y}`;
const dot = (x, y) => ({ dot: true, x, y });

export const LETTERS = [
  { id: 'alif', char: 'أ', base: 'ا', name: 'الألِف', sound: 'أَ', word: 'أَسَد', pic: 'assets/pics/lion.svg',
    strokes: [{ d: 'M150 134 L150 268' }, { d: 'M180 34 C152 14 116 32 126 58 C134 76 158 74 180 66 L112 100', thin: true }],
    ayah: { surah: 112, n: 1, box: [70.3, 52, 9, 21] } },
  { id: 'ba', char: 'ب', base: 'ب', name: 'الباء', sound: 'بَ', word: 'بَطّة', pic: 'assets/pics/duck.svg',
    strokes: [{ d: DISH(100) }, dot(150, 240)],
    ayah: { surah: 1, n: 1, box: [61.5, 9, 13.5, 11] } },
  { id: 'ta', char: 'ت', base: 'ت', name: 'التاء', sound: 'تَ', word: 'تاج', pic: 'assets/pics/crown.svg',
    strokes: [{ d: DISH(142) }, dot(180, 92), dot(120, 92)],
    ayah: { surah: 1, n: 5, box: [29.5, 45, 24, 11] } },
  { id: 'tha', char: 'ث', base: 'ث', name: 'الثاء', sound: 'ثَ', word: 'ثَعلَب', pic: 'assets/pics/fox.svg',
    strokes: [{ d: DISH(156) }, dot(180, 112), dot(120, 112), dot(150, 62)],
    ayah: { surah: 113, n: 4, box: [26.5, 59.5, 18.5, 20] } },
  { id: 'jeem', char: 'ج', base: 'ج', name: 'الجيم', sound: 'جَ', word: 'جَمَل', pic: 'assets/pics/camel.svg',
    strokes: [{ d: 'M76 92 C112 62 150 112 232 88 C140 104 82 142 86 196 C90 252 164 268 230 238' }, dot(166, 182)],
    ayah: { surah: 114, n: 6, box: [54, 83, 16, 14] } },
];
export const letter = id => LETTERS.find(l => l.id === id);

const L = id => ({ id, kind: 'letter' });
const S = n => ({ id: `surah-${n}`, kind: 'surah', surah: n });
// The road: letters lead to the mushaf, and the mushaf keeps appearing on the way.
export const STOPS = [L('alif'), S(1), L('ba'), L('ta'), S(112), L('tha'), L('jeem'), S(113), S(114)];

const EXTRA = ['س', 'م', 'ن', 'و', 'ر', 'ك'];
const LOOKALIKE = { alif: ['ل'], ba: ['ت', 'ن'], ta: ['ب', 'ث'], tha: ['ت', 'ب'], jeem: ['ح', 'خ'] };

export function shuffle(a) {
  a = [...a];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
/** Three letters: the answer, one look-alike, one clearly different. */
export function choicesFor(id) {
  const near = shuffle(LOOKALIKE[id])[0];
  return shuffle([letter(id).char, near, shuffle(EXTRA.filter(c => c !== near))[0]]);
}
/** Letters to float beside the target in the balloon game. */
export const distractorsFor = id => [...new Set([...LOOKALIKE[id], ...EXTRA])];

export const AVATARS = ['rabbit', 'cat_face', 'fox', 'lion', 'camel', 'duck'];
export const arabicDigits = n => String(n).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]);
