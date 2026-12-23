import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, readdirSync, statSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { parse as parseCode } from 'acorn';
import { SURAHS } from '../js/quran-data.js';
import { LETTERS, WORLDS, ALL_STOPS, HARAKAT, WORDS, ALPHABET, AVATARS, choicesFor, distractorsFor, questionsFor, pieces, pic } from '../js/content.js';
import * as P from '../js/progress.js';
import { english, spoken, arabic, setLanguage } from '../js/i18n.js';
import { TIMES } from '../js/recitation-times.js';
import { JUZ, RATE } from '../js/juz-packs.js';
import { READERS, readsSurah } from '../js/readers.js';
import { INDEX } from '../js/content.js';
import { advance, isDone } from '../js/trace.js';

test('quran data: Al-Fatiha and all 37 surahs of Juz Amma, every ayah whole on one picture', () => {
  const COUNT = [40, 46, 42, 29, 19, 36, 25, 22, 17, 19, 26, 30, 20, 15, 21, 11, 8, 8, 19, 5, 8, 8, 11, 11, 8, 3, 9, 5, 4, 7, 3, 6, 3, 5, 4, 5, 6]; // Hafs, 564 in all
  assert.deepEqual(Object.keys(SURAHS).map(Number), INDEX); assert.equal(COUNT.reduce((a, b) => a + b), 564);
  for (const n of INDEX) { const s = SURAHS[n], parts = s.parts ?? [s], want = n === 1 ? 7 : COUNT[n - 78]; assert.equal(s.ayahs.length, want, s.name);
    const seen = parts.flatMap(p => Object.keys(p.rects).map(Number)); assert.deepEqual([...seen].sort((a, b) => a - b), Array.from({ length: want + (n === 1 ? 0 : 1) }, (_, i) => i + (n === 1 ? 1 : 0)), `${s.name}: each ayah exactly once`);
    for (const p of parts) { assert.ok(existsSync(p.image), p.image); for (const r of Object.values(p.rects).flat()) assert.ok(r[0] >= -.1 && r[1] >= -.1 && r[0] + r[2] <= 100.6 && r[1] + r[3] <= 100.6 && r[2] > 2, `${s.name} ${r}`); } }
});
test('recitations: a time or a place for every ayah of every reciter that offers the surah', () => {
  for (const t of Object.values(TIMES)) for (const [s, x] of Object.entries(SURAHS)) if (!x.parts) x.ayahs.forEach((_, i) => assert.ok(t[s.padStart(3, '0') + String(i + 1).padStart(3, '0')] > 1));
  for (const [r] of READERS) for (let s = 78; s <= 105; s++) if (readsSurah(r, s)) { assert.equal(JUZ[r][s].length, SURAHS[s].ayahs.length, `${r} ${s}`); for (const x of JUZ[r][s]) assert.ok(x > RATE * .6, `${r} ${s}: ${x}`); } else assert.ok(!JUZ[r]);
  for (let s = 78; s <= 105; s++) assert.equal(JUZ.kids[s].length, SURAHS[s].ayahs.length);
});
test('quran text has not changed since it was verified', () => {
  const all = Object.values(SURAHS).flatMap(s => s.ayahs).join('\n');
  assert.equal(createHash('sha256').update(all).digest('hex'), readFileSync('tests/quran.sha256', 'utf8').trim());
});
test('content: a full lesson for each of the 28 letters', () => {
  assert.deepEqual(LETTERS.map(l => l.base), ALPHABET); assert.equal(ALPHABET.length, 28);
  for (const l of LETTERS) {
    assert.ok(existsSync(pic(l.pic)), l.pic); assert.ok(l.strokes.length);
    assert.ok(l.word.replace(/\p{M}/gu, '').startsWith(l.char), l.word);
    if (!l.ayah) { assert.ok('زظ'.includes(l.char)); continue; }
    const text = SURAHS[l.ayah.surah].ayahs[l.ayah.n - 1].replace(/ٱ/g, 'ا');
    assert.ok(text.includes(l.char), `${l.char} is in its ayah`);
    const [x, y, w, h] = l.ayah.box;
    assert.ok(SURAHS[l.ayah.surah].rects[l.ayah.n].some(r => x >= r[0] - 2 && x + w <= r[0] + r[2] + 2 && y + h / 2 > r[1] && y + h / 2 < r[1] + r[3]), `${l.char} box sits on its ayah`);
  }
  assert.equal(new Set(ALL_STOPS.map(s => s.id)).size, 28 + 6 + 14 + 20 + 28 + 26 + 25);
  for (const a of AVATARS) assert.ok(existsSync(pic(a)));
  for (const h of HARAKAT) for (const r of h.rounds) assert.equal(new Set(r).size, 3);
  for (const w of WORDS) for (const [t, p] of w.items) { assert.ok(existsSync(pic(p))); assert.equal(pieces(t).join(''), t); }
});
test('choices: different letters including the answer', () => {
  for (const l of LETTERS) for (let i = 0; i < 20; i++) for (const n of [3, 4]) {
    const c = choicesFor(l.id, n); assert.equal(new Set(c).size, n); assert.ok(c.includes(l.char));
    const d = distractorsFor(l.id); assert.ok(!d.includes(l.char) && new Set(d).size === d.length && d.length >= 3);
  }
});
test('pre-test questions are answerable: distinct options, real pictures', () => {
  for (const s of [1, 2, 3, 4]) for (let i = 0; i < 40; i++) {
    const q = questionsFor(s); assert.equal(q.length, 6); if (s === 4) for (const x of q) for (const o of x.options) assert.ok(existsSync(pic(o)));
    for (const x of q) { assert.equal(new Set(x.options).size, x.options.length); assert.ok(x.options.length >= 3); if (x.picture) assert.ok(existsSync(pic(x.picture))); }
  }
});
test('pre-test starts by age and always ends with the right level', () => {
  assert.deepEqual([3, 5, 6, 7, 8, 12, null].map(P.firstStage), [1, 1, 2, 2, 3, 3, 1]);
  const place = (age, knows) => { const r = {}; let s = P.firstStage(age), n = 0; while (s) { r[s] = s <= knows; s = P.nextStage(s, r); assert.ok(++n <= 4); } return P.levelFrom(r); };
  for (const age of [3, 6, 9, 12]) for (const knows of [0, 1, 2, 3, 4]) assert.equal(place(age, knows), Math.min(4, knows + 1), `age ${age} knows ${knows}`);
});
const base = () => P.addChild(P.empty(), { name: 'سارة', avatar: 'panda', age: 5 });
test('a guessing child is not placed too high; a careful one is not held back', () => {
  const run = p => { let right = 0, asked = 0; while (!P.stageOver(right, asked)) { asked++; if (Math.random() < p) right++; } return [right >= P.PASS, asked]; };
  const pass = p => Array.from({ length: 6000 }, () => run(p)).filter(r => r[0]).length / 6000;
  assert.ok(pass(.25) < .015, 'four choices by luck'); assert.ok(pass(1 / 3) < .035, 'three choices by luck'); assert.ok(pass(.95) > .95);
  for (let i = 0; i < 200; i++) assert.ok(run(.5)[1] <= 6);
});
test('every line the app shows or says has English, and girls and boys are spoken to correctly', () => {
  const files = ['js', 'js/screens'].flatMap(d => readdirSync(d).filter(f => /\.js$/.test(f) && !/quran-data|recitation|admin|content|pictures|i18n|clips|names|progress/.test(f)).map(f => `${d}/${f}`)), missing = [];
  // Words that are taught or shown as they are, or that only appear inside a longer line.
  const asIs = new Set(['أَسَد', 'بَطّة', 'تاج', 'العربية + English', 'عربي', 'عربي + English', 'صباح الخير', 'مساء الخير', 'قرأنا', 'استمعنا إلى', 'دروس', 'درسًا', '٠١٢٣٤٥٦٧٨٩', '، ']);
  const check = (f, s) => { if (/[\u0600-\u06ff]/.test(s) && !/<svg/.test(s) && !asIs.has(s) && !/^(X|[٪:،،.!… ])+$/.test(s) && !/^الآية X: X$/.test(s) && s !== 'X هيّا نلمس البطاقات ونستمع.' && english(s) === null) missing.push(`${f}: ${s}`); };
  const walk = (f, n) => { if (!n || typeof n !== 'object') return; if (n.type === 'Literal' && typeof n.value === 'string') check(f, n.value); if (n.type === 'TemplateLiteral') check(f, n.quasis.map(q => q.value.cooked).join('X').replace('XX يا X! كيف', 'صباح الخير يا X! كيف').replace(/^X يا X! كيف/, 'صباح الخير يا X! كيف').replace(/X سورة X كاملة/, 'قرأنا سورة X كاملة')); for (const v of Object.values(n)) Array.isArray(v) ? v.forEach(x => walk(f, x)) : walk(f, v); };
  for (const f of files) walk(f, parseCode(readFileSync(f, 'utf8'), { ecmaVersion: 'latest', sourceType: 'module' }));
  assert.deepEqual(missing, []);
  for (const k of HARAKAT) { assert.ok(english(`${k.hint} هيّا نلمس البطاقات ونستمع.`)); assert.ok(english(k.name)); }
  for (const w of [...WORLDS, ...WORDS]) assert.ok(english(w.name) !== null || w.id === 'english', w.name); for (const x of Object.values(SURAHS)) assert.ok(english(x.name), x.name); for (const l of LETTERS) assert.ok(english(l.name), l.name); for (const x of Object.values(SURAHS)) assert.ok(english(x.name), x.name);
  assert.equal(english('أين حرف الباء؟'), 'Where is the letter Ba?'); assert.equal(english('أحسنت يا سام! أضاء حرف الألِف.'), 'Well done سام! The letter Alif is glowing.'); assert.equal(english('بَيْت'), null);
});
test('stops open one after another; the Quran world is open to everyone', () => {
  let s = base(); const id = s.active, open = (w, i) => P.isOpen(P.child(s), WORLDS, w, i), first = WORLDS[0].stops[0].id;
  assert.ok(open(0, 0) && !open(0, 1) && !open(1, 0) && !open(2, 0) && open(3, 0) && open(4, 0) && !open(3, 1));
  s = P.complete(s, id, first, 3, '2026-12-22'); s = P.complete(s, id, first, 1, '2026-12-22');
  assert.equal(P.child(s).done[first], 3); assert.ok(open(0, 1) && !open(0, 2));
  for (const x of WORLDS[0].stops) s = P.complete(s, id, x.id, 2, '2026-12-22');
  assert.ok(open(1, 0) && !open(1, 1)); assert.equal(P.homeWorld(P.child(s), WORLDS), 1);
});
test('placement opens everything below the level and starts there', () => {
  const s = P.patchChild(base(), base().active, {}); const c = { ...P.child(s), level: 3 };
  assert.ok(P.isOpen(c, WORLDS, 0, 27) && P.isOpen(c, WORLDS, 1, 4) && P.isOpen(c, WORLDS, 2, 0) && P.isOpen(c, WORLDS, 2, 1) && P.isOpen(c, WORLDS, 2, 3));
  assert.equal(P.homeWorld(c, WORLDS), 2);
});
test('children are separate; removing the active one picks another', () => {
  let s = base(); const a = s.active;
  s = P.addChild(s, { name: 'عمر', avatar: 'cat_face' }); const b = s.active;
  s = P.complete(s, b, 'alif', 2, '2026-12-22');
  assert.deepEqual(s.children.find(c => c.id === a).done, {});
  s = P.removeChild(s, b); assert.equal(s.active, a);
  s = P.removeChild(s, a); assert.equal(s.active, null);
});
test('stars from mistakes stay between 1 and 3', () => {
  assert.deepEqual([0, 1, 2, 9].map(P.starsFor), [3, 2, 1, 1]);
});
test('streak counts back from today or yesterday', () => {
  const d = ['2026-12-19', '2026-12-20', '2026-12-21'];
  assert.equal(P.streak(d, '2026-12-22'), 3);
  assert.equal(P.streak(d, '2026-12-23'), 0);
  assert.equal(P.streak(['2026-12-31', '2027-01-01'], '2027-01-01'), 2);
});
test('damaged saved data never breaks the app', () => {
  for (const raw of [null, '', '{', '[]', '7', '{"children":5}', '{"children":[null,{"id":1}],"active":"x"}']) {
    const s = P.parse(raw); assert.ok(Array.isArray(s.children)); assert.equal(typeof s.settings.voice, 'boolean');
    for (const c of s.children) assert.equal(typeof c.done, 'object');
    if (s.children.length) assert.ok(P.child(s)); else assert.equal(s.active, null);
  }
  const s = base(); assert.deepEqual(P.parse(JSON.stringify(s)), s);
  const old = P.child(P.parse('{"active":"a","children":[{"id":"a","name":"س","avatar":"rabbit","done":{"alif":3,"surah-1":3},"age":99,"level":"x"}]}'));
  assert.deepEqual([old.age, old.level, old.done.alif, old.done['surah-1'], old.gender, old.tests.length], [null, 1, 3, 3, 'boy', 0]); assert.ok(existsSync(pic(old.avatar)));
});
const line = Array.from({ length: 11 }, (_, i) => ({ x: i * 10, y: 0 }));
test('tracing follows the direction, resumes after lifting, ignores shortcuts', () => {
  let i = 0;
  assert.equal(advance(line, 0, { x: 100, y: 0 }, 18), 0, 'cannot start at the end');
  for (let x = 0; x <= 50; x += 5) i = advance(line, i, { x, y: 4 }, 18);
  const mid = i; assert.ok(mid >= 5 && !isDone(line, mid));
  assert.equal(advance(line, mid, { x: 50, y: 80 }, 18), mid, 'off the path');
  assert.equal(advance(line, mid, { x: 10, y: 0 }, 18), mid, 'never goes back');
  for (let x = 50; x <= 100; x += 5) i = advance(line, i, { x, y: 0 }, 18);
  assert.ok(isDone(line, i));
});
test('offline list holds every shipped file and nothing missing', () => {
  const list = [...readFileSync('sw.js', 'utf8').matchAll(/'\.\/([^']+)'/g)].map(m => m[1]);
  for (const f of list) assert.ok(existsSync(f), f);
  const walk = d => readdirSync(d).flatMap(f => statSync(`${d}/${f}`).isDirectory() ? walk(`${d}/${f}`) : [`${d}/${f}`]);
  for (const f of ['css', 'js', 'assets'].flatMap(walk).filter(f => !/LICENSE|quran\/audio|\.txt$|admin\.|vendor/.test(f))) assert.ok(list.includes(f), f);
});
test('points: new learning pays most, spending never goes below zero, and two devices never lose points', () => {
  let s = base(); const id = s.active, me = () => P.child(s), day = '2026-01-02';
  s = P.complete(s, id, 'alif', 3, day); assert.equal(P.balance(me()), 30); s = P.complete(s, id, 'alif', 3, day); assert.equal(P.balance(me()), 36, 'an old lesson gives a little');
  s = P.complete(s, id, 'ba', 2, day); assert.equal(P.balance(me()), 76, 'the third lesson adds the daily bonus');
  s = P.spend(s, id, 70); assert.equal(P.balance(me()), 6); assert.equal(P.spend(s, id, 10), s, 'too few points');
  assert.equal(P.balance(P.child(P.parse(JSON.stringify({ children: [{ id: 'x', done: { alif: 3, ba: 2 } }] })))), 50, 'earlier lessons count');
});
test('help follows how the child is doing, and a parent can decide', () => {
  const c = P.child(base()); assert.equal(P.support({ ...c, age: 4 }), 'more'); assert.equal(P.support({ ...c, age: 7 }), 'usual');
  const t = (a, b) => ({ ...c, tests: [{ day: 'x', level: 1, scores: { 1: [a, b] }, missed: [] }] }); assert.equal(P.support(t(5, 6)), 'less'); assert.equal(P.support(t(1, 3)), 'more');
  assert.equal(P.support({ ...t(5, 6), recent: [1, 1, 2, 1] }), 'more', 'lessons weigh more than the test'); assert.equal(P.support({ ...t(1, 3), recent: [3, 3, 3, 3] }), 'less'); assert.equal(P.support({ ...t(5, 6), support: 'more' }), 'more');
});
test('the parents code: only a hash is kept, wrong tries make it wait, easy codes are refused', async () => {
  const kept = new Map(); globalThis.localStorage = { getItem: k => kept.get(k) ?? null, setItem: (k, v) => kept.set(k, v), removeItem: k => kept.delete(k) };
  const pin = await import('../js/pin.js'); for (const c of ['1111', '1234', '9876', '0123']) assert.ok(pin.tooEasy(c)); assert.ok(!pin.tooEasy('2580'));
  await pin.setCode('2580'); assert.doesNotMatch([...kept.values()].join(), /2580/); assert.ok(await pin.checkCode('2580')); for (let i = 0; i < 5; i++) assert.ok(!await pin.checkCode('0000')); assert.ok(pin.waitLeft() > 50); assert.ok(!await pin.checkCode('2580'), 'even the right code waits'); delete globalThis.localStorage;
});
test('fun games: every turn works, and a careful player gets far at every age', async () => {
  globalThis.document ??= { documentElement: { dataset: {} }, addEventListener() {} }; globalThis.window ??= globalThis; globalThis.Audio ??= class {}; globalThis.addEventListener ??= () => {}; globalThis.matchMedia ??= () => ({ matches: false });
  const play = (make, easy, bot, seconds, w = 390, h = 700) => { let hits = 0, points = 0, safe = 0; const env = { w, h, easy, calm: false, gain: n => { points += n; }, hit: () => { if (safe > 0) return false; hits++; safe = 1.6; return true; }, get safe() { return safe > 0; } }, g = make(env); for (let t = 0; t < seconds; t += 1 / 60) { bot(g, t); g.step(1 / 60); safe = Math.max(0, safe - 1 / 60); } return { hits, points, g }; };
  const snake = await import('../js/screens/snake.js'), fly = await import('../js/screens/fly.js'), run = await import('../js/screens/run.js');
  const turns = { up: ['left', 'right'], down: ['left', 'right'], left: ['up', 'down'], right: ['up', 'down'] };
  for (const from in turns) for (const to of ['up', 'down', 'left', 'right']) { const { g } = play(snake.make, 0, () => {}, 0); const path = from === 'left' ? [] : from === 'right' ? ['up', 'right'] : [from]; const go = d => { g.swipe(d); for (let i = 0; i < 14; i++) g.step(1 / 60); }; path.forEach(go); assert.equal(g.peek().dir, from); go(to); assert.equal(g.peek().dir, turns[from].includes(to) || to === from ? to : from, `${from} then ${to}`); }
  for (const easy of [0, 1, 2]) {
    const s = play(snake.make, easy, g => { const { body: [[x, y]], food, dir } = g.peek(), want = food.x !== x ? (food.x > x ? 'right' : 'left') : food.y > y ? 'down' : 'up'; if (want !== dir) g.swipe(want); if ({ left: 'right', right: 'left', up: 'down', down: 'up' }[dir] === want) g.swipe(want === 'left' || want === 'right' ? 'up' : 'left'); }, 40); assert.ok(s.points >= 5, `caterpillar ${easy}: ${s.points}`);
    for (const [w, h] of [[390, 760], [844, 390]]) { const f = play(fly.make, easy, g => { const { y, v, X, S, gap, trees } = g.peek(), next = trees.filter(p => p.x - 34 < X + S * .3).at(0), aim = next ? next.top + gap * .62 : h * .5; if (y > aim && v > -h * .05) g.press(); }, 40, w, h); assert.ok(f.points >= 10 && f.hits <= 2, `hoopoe ${easy} ${w}: ${f.points} points, ${f.hits} hits`);
      const r = play(run.make, easy, g => { const { y, X, S, speed, things } = g.peek(); if (y <= 2 && things.some(o => !o.star && !o.gone && X - o.x > 0 && X - o.x < speed * .3 + S * .3)) g.press(); }, 40, w, h); assert.ok(r.points >= 25 && r.hits <= 2, `camel ${easy} ${w}: ${r.points} points, ${r.hits} hits`); }
  }
});
test('points: one payment is three rounds, unused rounds stay', () => {
  let s = base(); const id = s.active, me = () => P.child(s); assert.equal(P.takeRound(s, id), null); s = P.earn(s, id, 20);
  for (const [rounds, left] of [[2, 10], [1, 10], [0, 10], [2, 0], [1, 0], [0, 0]]) { s = P.takeRound(s, id); assert.deepEqual([me().rounds, P.balance(me())], [rounds, left]); } assert.equal(P.takeRound(s, id), null);
});
test('colouring pages: enough to choose from, every area has its own name and can be saved', async () => {
  const { PICTURES } = await import('../js/pictures.js'); assert.equal(PICTURES.length, 15); assert.equal(new Set(PICTURES.map(p => p.id)).size, 15);
  for (const p of PICTURES) { const r = [...p.svg.matchAll(/data-r="([^"]+)"/g)].map(m => m[1]); assert.equal(new Set(r).size, r.length, p.id); assert.ok(r.length >= 10 && r.length <= 60, `${p.id}: ${r.length}`); for (const x of r) assert.match(x, /^\w{1,24}$/); assert.ok(english(p.name), p.name); assert.doesNotMatch(p.svg, /NaN|undefined/); }
});
test('places: every screen stands somewhere, drawings are whole and light', async () => {
  const { PLACES, place } = await import('../js/scenes.js'); const used = new Set();
  for (const f of readdirSync('js/screens')) for (const m of readFileSync(`js/screens/${f}`, 'utf8').matchAll(/land\('(\w+)'\)/g)) used.add(m[1]);
  for (const k of [...used, 'letters', 'harakat', 'words', 'quran', 'english']) assert.ok(PLACES[k], k);
  for (const k in PLACES) { const a = place(k), b = place(k); assert.equal(a.sky.length, 3); assert.doesNotMatch(a.svg, /NaN|undefined|<text/); assert.ok(a.svg.length < 90000, `${k} ${a.svg.length}`); const ids = [...a.svg.matchAll(/id="(\w+)"/g)].map(m => m[1]); for (const [, u] of a.svg.matchAll(/url\(#(\w+)\)/g)) assert.ok(ids.includes(u), `${k} ${u}`); for (const i of ids) assert.ok(!b.svg.includes(`id="${i}"`)); }
});
test('nothing prints "false" where an optional part is left out', () => {
  for (const d of ['js', 'js/screens']) for (const f of readdirSync(d).filter(f => f.endsWith('.js'))) assert.doesNotMatch(readFileSync(`${d}/${f}`, 'utf8'), /\.append\((?:[^\n]*, )?\w+ && h\(/, f);
});
test('words: fourteen islands, no word twice, no letter tile that cannot be told apart', () => {
  const all = WORDS.flatMap(w => w.items); assert.equal(WORDS.length, 14); assert.equal(new Set(all.map(i => i[0])).size, 42); assert.equal(new Set(all.map(i => i[1])).size, 42);
  for (const w of WORDS) { assert.equal(w.items.length, 3); for (const [t] of w.items) assert.ok(pieces(t).length >= 2 && pieces(t).length <= 7, t); }
});
test('maths: every sum is right, answers are different, every number has a name and can be written', async () => {
  const M = await import('../js/math.js'); assert.equal(M.MATH.length, 25); assert.equal(new Set(M.MATH.map(s => s.id)).size, 25);
  for (const s of M.MATH.filter(s => ['add', 'take', 'times'].includes(s.type))) for (let k = 0; k < 40; k++) for (const [a, b, r] of M.sums(s)) { assert.equal(r, s.type === 'add' ? a + b : s.type === 'take' ? a - b : a * b); if (s.top) assert.ok(a <= s.top && r <= s.top && r >= 1); for (const x of [a, b, r]) assert.ok(M.numberName(x), x); const o = M.near(r, 4, s.type === 'times' ? b : 1); assert.equal(new Set(o).size, o.length); assert.ok(o.length >= 3 && o[0] === r); }
  for (const set of ['ar', 'en']) for (let n = 1; n <= 10; n++) assert.ok(M.WRITE[set][n].length, `${set} ${n}`); for (const n of M.NUMBERS) assert.ok(english(M.numberName(n)), n);
});
