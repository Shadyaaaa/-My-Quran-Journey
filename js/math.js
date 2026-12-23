// The maths world: what is taught, in order, and how numbers are called and written.
const UNITS = ['صِفر', 'واحد', 'اثنان', 'ثلاثة', 'أربعة', 'خمسة', 'ستّة', 'سبعة', 'ثمانية', 'تسعة', 'عشرة', 'أحد عشر', 'اثنا عشر', 'ثلاثة عشر', 'أربعة عشر', 'خمسة عشر', 'ستّة عشر', 'سبعة عشر', 'ثمانية عشر', 'تسعة عشر', 'عشرون'];
const TENS = { 30: 'ثلاثون', 40: 'أربعون', 50: 'خمسون', 60: 'ستّون', 70: 'سبعون', 80: 'ثمانون', 90: 'تسعون', 100: 'مئة' };
export const FIVES = { 25: 'خمسة وعشرون', 35: 'خمسة وثلاثون', 45: 'خمسة وأربعون' };
/** The name of a number: 0–20, the tens, and the fives between them. */
export const numberName = n => UNITS[n] ?? TENS[n] ?? FIVES[n] ?? null;
export const NUMBERS = [...UNITS.keys(), ...Object.keys(TENS).map(Number), ...Object.keys(FIVES).map(Number)];
export const SHAPES = { circle: 'دائرة', square: 'مربّع', triangle: 'مثلّث', rectangle: 'مستطيل', star: 'نجمة', heart: 'قلب' };
/** Every line the companion says here, besides the numbers and shapes. */
export const SAY = { count: 'هيّا نعدّ! نلمس واحدًا بعد الآخر.', basket: 'هيّا نضع في السلّة', howMany: 'كم عددها؟', more: 'أيّ مجموعة أكثر؟', less: 'أيّ مجموعة أقلّ؟', order: 'هيّا نرتّب الأعداد، من الصغير إلى الكبير.', next: 'ما الشكل التالي؟', plus: 'زائد', minus: 'ناقص', times: 'ضرب', equals: 'يساوي كم؟', tens: 'هيّا نعدّ العشرات.', write: 'هيّا نكتب العدد', world: 'هذا عالم الرياضيات. هيّا نلمس الجزيرة المضيئة!' };
const THINGS = ['red_apple', 'duck', 'fish', 'glowing_star', 'orange', 'rabbit_face', 'balloon', 'honeybee', 'lemon', 'rose'];
const num = n => ({ id: `math-${n}`, kind: 'math', type: 'number', n, thing: THINGS[n - 1] });
const m = (id, type, name, badge, more = {}) => ({ id: `math-${id}`, kind: 'math', type, name, badge, ...more });
/** `age`: from this age the lesson is open at once, so an older child does not start from one apple. */
export const MATH = [...Array.from({ length: 10 }, (_, i) => num(i + 1)),
  m('compare', 'compare', 'أكثر وأقلّ', '> <', { age: 5 }), m('order', 'order', 'ترتيب الأعداد', '١٢٣'), m('shapes', 'shapes', 'الأشكال', '△'), m('patterns', 'patterns', 'الأنماط', '●○'),
  m('add-5', 'add', 'الجمع حتى ٥', '+', { age: 6, top: 5 }), m('take-5', 'take', 'الطرح حتى ٥', '−', { top: 5 }), m('add-10', 'add', 'الجمع حتى ١٠', '+', { top: 10, from: 6 }), m('take-10', 'take', 'الطرح حتى ١٠', '−', { top: 10, from: 6 }),
  m('teens-1', 'teens', 'من ١١ إلى ١٥', '١١', { age: 6, set: [11, 12, 13, 14, 15] }), m('teens-2', 'teens', 'من ١٦ إلى ٢٠', '١٦', { set: [16, 17, 18, 19, 20] }), m('tens', 'tens', 'العشرات', '١٠٠', { age: 7 }), m('add-20', 'add', 'الجمع حتى ٢٠', '+', { top: 20, from: 11 }),
  m('times-2', 'times', 'الضرب في ٢', '×٢', { age: 8, by: 2 }), m('times-5', 'times', 'الضرب في ٥', '×٥', { by: 5 }), m('times-10', 'times', 'الضرب في ١٠', '×١٠', { by: 10 })];

// How to write each number, in a 300×300 box, stroke by stroke: the Arabic shapes and the ones used in English.
const S = d => ({ d });
export const WRITE = {
  ar: { 1: [S('M150 58L150 242')], 2: [S('M198 66C190 112 126 114 114 70L114 242')], 3: [S('M222 66C216 108 170 110 164 74C158 110 110 110 98 70L98 242')], 4: [S('M194 74C126 54 104 116 168 142C94 156 96 240 200 230')], 5: [S('M150 84C92 112 84 232 150 232C216 232 208 112 150 84')], 6: [S('M108 78C134 88 164 88 190 76L190 242')], 7: [S('M92 70L150 238L208 70')], 8: [S('M92 238L150 70L208 238')], 9: [S('M190 108C178 58 106 70 110 118C114 160 178 154 190 108L190 242')], 10: [S('M112 58L112 242'), { dot: true, x: 206, y: 150 }] },
  en: { 1: [S('M112 98L156 60L156 242')], 2: [S('M100 104C104 46 204 48 196 110C190 152 122 190 98 240L208 240')], 3: [S('M98 82C130 38 204 58 192 106C186 136 156 142 140 142C200 142 220 202 178 232C146 252 104 238 92 210')], 4: [S('M166 58L88 186L218 186'), S('M172 122L172 246')], 5: [S('M194 62L114 62L106 142C150 114 208 140 202 190C196 246 120 252 94 216')], 6: [S('M190 62C122 82 94 146 100 190C108 248 202 248 202 190C202 138 122 138 102 184')], 7: [S('M92 64L208 64L134 242')], 8: [S('M150 144C92 124 104 58 150 58C196 58 208 124 150 144C82 164 88 242 150 242C212 242 218 164 150 144')], 9: [S('M198 106C192 52 102 52 102 106C102 152 188 156 198 106L186 242')], 10: [S('M78 86L102 62L102 242'), S('M200 60C148 60 148 242 200 242C252 242 252 60 200 60')] },
};
const pick = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
/** Wrong answers close to the right one. */
export function near(n, count, step = 1, top = 100) { const all = [n - step, n + step, n - 2 * step, n + 2 * step, n + 3 * step].filter(x => x >= 0 && x <= top && numberName(x)); return [n, ...all.slice(0, count - 1)]; }
/** Five sums of one lesson, all different, the easy ones first. */
export function sums({ type, top, from = 2, by }) {
  const out = [], seen = new Set();
  if (type === 'times') { for (const a of [1, 2, 3, 5, 10].slice(0, 5)) out.push([a, by, a * by]); return out; }
  while (out.length < 5) { const whole = pick(from, top), a = type === 'add' ? pick(1, whole - 1) : whole, b = type === 'add' ? whole - a : pick(1, whole - 1), k = `${a},${b}`; if (seen.has(k) || a < 1 || b < 1 || b > 10) continue; seen.add(k); out.push([a, b, type === 'add' ? whole : a - b]); }
  return out.sort((x, y) => x[0] + x[1] - y[0] - y[1]);
}
