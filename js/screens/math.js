// A maths lesson. Everything is touched and counted first; the written number comes after.
import { h, button, icon, wait } from '../ui.js';
import { effect } from '../audio.js';
import { pic, shuffle, arabicDigits } from '../content.js';
import { MATH, SAY, SHAPES, WRITE, numberName, near, sums } from '../math.js';
import { plain } from '../i18n.js';
import { praise, comfort, wrote } from '../talk.js';
import { live } from '../friends.js';
import { activity, choose } from './activity.js';
import { balloonRound } from './round.js';
import { tracer } from './tracer.js';

const d = arabicDigits, img = p => h('img', { src: pic(p), alt: '' });
const INK = { circle: '<circle cx="50" cy="50" r="40"/>', square: '<rect x="12" y="12" width="76" height="76" rx="8"/>', triangle: '<path d="M50 10L92 86H8z"/>', rectangle: '<rect x="4" y="26" width="92" height="50" rx="8"/>', star: '<path d="M50 6l13 28 31 4-23 21 6 31-27-15-27 15 6-31L6 38l31-4z"/>', heart: '<path d="M50 90C16 64 6 46 10 30 16 8 42 8 50 28 58 8 84 8 90 30c4 16-6 34-40 60z"/>' }, TINT = ['#e5415e', '#3f8fd8', '#ffb627', '#4fb477', '#8f6bd6', '#ff8a5c'];
const shape = (k, i = Object.keys(INK).indexOf(k)) => h('span', { class: 'figure', svg: `<svg viewBox="0 0 100 100" aria-hidden="true" fill="${TINT[i % 6]}" stroke="#2b2350" stroke-opacity=".25" stroke-width="3" stroke-linejoin="round">${INK[k]}</svg>` });
/** Dots in rows of five, so a number can be seen at a glance. */
const dots = n => { const cols = n <= 4 ? 2 : n <= 9 ? 3 : 5, rows = Math.ceil(n / cols); return h('span', { class: 'figure', svg: `<svg viewBox="0 0 ${cols * 30} ${Math.max(rows, 2) * 30}" aria-hidden="true">${Array.from({ length: n }, (_, i) => `<circle cx="${15 + i % cols * 30}" cy="${(Math.max(rows, 2) - rows) * 15 + 15 + Math.floor(i / cols) * 30}" r="11" fill="#e0782f"/>`).join('')}</svg>` }); };
/** Blocks: a bar is ten, a cube is one. */
const blocks = n => h('div', { class: 'blocks' }, Array.from({ length: Math.floor(n / 10) }, () => h('span', { class: 'bar10' }, Array.from({ length: 10 }, () => h('i')))), h('span', { class: 'ones' }, Array.from({ length: n % 10 }, () => h('i'))));
const group = (n, p, gone = 0) => h('span', { class: 'group', style: `--g:${n <= 3 ? n : n <= 4 ? 2 : n <= 9 ? 3 : 5}` }, Array.from({ length: n }, (_, i) => h('span', { class: i >= n - gone ? 'gone' : '' }, img(p))));
const eq = (...parts) => h('div', { class: 'equation', dir: plain() ? 'ltr' : 'rtl' }, parts.map(x => h('span', { class: /^[+−×=]$/.test(x) ? 'sign-m' : x === '؟' ? 'ask' : '' }, x)));

/** Touch things one by one; each touch says the next number. */
function count(n, thing) { return c => {
  let at = 0; const items = Array.from({ length: n }, () => { const b = h('button', { type: 'button', class: 'thing-m', 'aria-label': 'نلمس لنعدّ', onclick: async () => {
    if (b.disabled) return; b.disabled = true; at++; effect('pop'); b.classList.add('counted'); b.append(h('b', {}, d(at))); const last = at === n, r = c.g.tell(d(at), [numberName(at)], last ? 'cheer' : 'calm');
    if (last) { await Promise.all([r, wait(900)]); if (!c.alive) return; effect('good'); await Promise.all([c.g.tell(`${praise(c.name)} ${d(n)}`, [praise(c.name), numberName(n)], 'cheer'), wait(1200)]); if (c.alive) c.advance(); } } }, img(thing)); return b; });
  c.stage.append(h('div', { class: 'things', style: `--g:${n <= 3 ? n : n <= 4 ? 2 : n <= 9 ? 3 : 5}` }, items)); c.g.tell(SAY.count, undefined, 'point');
}; }
// Our own woven basket: the back is behind the things, the front hides their feet.
const BACK = '<svg viewBox="0 0 400 260" aria-hidden="true"><path d="M52 128C40-30 360-30 348 128" fill="none" stroke="#8f5424" stroke-width="20"/><path d="M52 128C40-30 360-30 348 128" fill="none" stroke="#e0a45c" stroke-width="12" stroke-dasharray="22 5"/><ellipse cx="200" cy="130" rx="180" ry="40" fill="#7a4419"/><ellipse cx="200" cy="138" rx="164" ry="30" fill="#5e3312"/></svg>';
const FRONT = `<svg viewBox="0 0 400 260" aria-hidden="true"><defs><clipPath id="weave"><path d="M20 130C60 178 340 178 380 130L346 232C300 258 100 258 54 232z"/></clipPath></defs><g clip-path="url(#weave)"><path d="M0 120H400V260H0z" fill="#b9742f"/>${Array.from({ length: 5 }, (_, r) => Array.from({ length: 9 }, (_, i) => `<rect x="${i * 48 - (r % 2 ? 24 : 0)}" y="${132 + r * 26 + Math.sin((i + .5) / 9 * Math.PI) * 26}" width="44" height="21" rx="10" fill="${(i + r) % 2 ? '#e3a862' : '#d08f45'}"/>`).join('')).join('')}</g><path d="M20 130C60 178 340 178 380 130" fill="none" stroke="#8f5424" stroke-width="22" stroke-linecap="round"/><path d="M20 130C60 178 340 178 380 130" fill="none" stroke="#f0bd7c" stroke-width="13" stroke-linecap="round" stroke-dasharray="20 7"/></svg>`;
/** Fill the basket with exactly so many. */
function basket(n, thing) { return c => {
  let at = 0; const inside = h('div', { class: 'held' }), tally = h('b', { class: 'tally-m' }, d(0)), box = h('div', { class: 'basket' }, h('div', { class: 'back', svg: BACK }), inside, h('div', { class: 'front', svg: FRONT }), tally);
  const pile = h('div', { class: 'pile' }, Array.from({ length: Math.min(12, n + 2) }, () => { const b = h('button', { type: 'button', class: 'thing-m small', 'aria-label': 'إلى السلّة', onclick: async () => {
    if (b.disabled || at >= n) return; b.disabled = true; at++; effect('pop'); b.style.visibility = 'hidden'; inside.append(h('span', { class: 'fallen' }, img(thing))); tally.replaceChildren(...[].concat(label(d(at)))); const last = at === n, r = c.g.tell(d(at), [numberName(at)], last ? 'cheer' : 'calm');
    if (last) { box.classList.add('full'); await Promise.all([r, wait(800)]); if (!c.alive) return; effect('good'); await Promise.all([c.g.tell(`${praise(c.name)} ${d(n)}`, [praise(c.name), numberName(n)], 'cheer'), wait(1200)]); if (c.alive) c.advance(); } } }, img(thing)); return b; }));
  const again = () => c.g.tell(`هيّا نضع في السلّة: ${d(n)}`, [SAY.basket, numberName(n)], 'point');
  c.stage.append(h('div', { class: 'fill' }, h('div', { class: 'prompt' }, h('div', { class: 'read' }, d(n)), button('listen', 'لنستمع مرة أخرى', icon.sound, again)), box, pile)); again();
}; }
const label = s => { const t = h('span', {}, s); return [...t.childNodes]; };
const ok = (c, n) => { const p = praise(c.name); return { show: `${p} ${d(n)}`, spoken: [p, numberName(n)] }; };
const whichGroup = n => c => choose(c, { ask: `أين العدد ${d(n)}؟`, spoken: ['أين؟', numberName(n)], show: h('div', { class: 'read' }, d(n)), options: near(n, c.count).map(d), face: o => dots(+digit(o)), yes: ok(c, n) });
const digit = o => String(o).replace(/[٠-٩]/g, x => '٠١٢٣٤٥٦٧٨٩'.indexOf(x));
const howMany = (n, show, step = 1) => c => choose(c, { ask: SAY.howMany, show: show(), options: near(n, c.count, step).map(d), yes: ok(c, n) });
function write(n) { return c => {
  c.g.tell(`هيّا نكتب العدد ${d(n)}`, [SAY.write, numberName(n), 'بالإصبع، من النقطة الخضراء.']); const strokes = WRITE[plain() ? 'en' : 'ar'][n];
  const t = tracer({ name: d(n), strokes }, { ease: { more: 1.3, usual: 1, less: .85 }[c.help], onStroke: k => { effect('good'); if (k < strokes.length) c.g.tell(strokes[k].dot ? 'رائع! والآن النقطة.' : 'رائع! والآن هذا الجزء.'); }, onDone: () => { effect('win'); c.g.tell(wrote(c.name), undefined, 'cheer'); c.ready(); } });
  c.stage.append(h('div', { class: 'trace' }, t.el, button('round again', 'هيّا نكتبه من جديد', icon.repeat, () => t.reset())));
}; }
function pop(n, others) { return c => { let missed = 0; c.stage.dataset.step = 'pop'; c.g.tell(`هيّا نفرقع بالونات العدد ${d(n)}`, ['هيّا نفرقع بالونات', numberName(n)]);
  return balloonRound(c.stage, { target: d(n), others: others.map(d), goal: c.age <= 5 ? 4 : 5, onPop: () => c.g.tell(d(n), [numberName(n)], 'cheer'), onMiss: () => { if (++missed === 3) c.miss(); const k = comfort(c.name); c.g.tell(`${k} نبحث عن ${d(n)}`, [k, numberName(n)]); }, onDone: () => c.advance() }); }; }
/** Put the numbers in order. */
function order(list) { return c => {
  let at = 0, missed = 0; const sorted = [...list].sort((a, b) => a - b), slots = sorted.map(() => h('span', { class: 'slot' })); let mixed = shuffle(list); if (mixed.every((x, i) => x === sorted[i])) mixed = mixed.reverse();
  const tiles = mixed.map(n => { const b = h('button', { type: 'button', class: 'tile', 'data-n': n, onclick: async () => { if (b.disabled) return;
    if (n !== sorted[at]) { effect('soft'); b.classList.add('no'); setTimeout(() => b.classList.remove('no'), 400); if (++missed === 2) c.miss(); if (missed > 1) tiles.find(t => +t.dataset.n === sorted[at]).classList.add('hint'); c.g.tell(comfort(c.name), undefined, 'think'); return; }
    b.disabled = true; tiles.forEach(t => t.classList.remove('hint')); slots[at].append(...label(d(n))); slots[at].classList.add('full'); at++; effect('pop'); const r = c.g.tell(d(n), [numberName(n)], 'calm');
    if (at === sorted.length) { await Promise.all([r, wait(700)]); if (!c.alive) return; effect('good'); await Promise.all([c.g.tell(praise(c.name), undefined, 'cheer'), wait(1100)]); if (c.alive) c.advance(); } } }, d(n)); return b; });
  c.stage.append(h('div', { class: 'build' }, h('div', { class: 'slots', dir: plain() ? 'ltr' : 'rtl', 'aria-live': 'polite' }, slots), h('div', { class: 'tiles' }, tiles))); c.g.tell(SAY.order);
}; }
const compare = (a, b, less, p) => c => choose(c, { ask: less ? SAY.less : SAY.more, options: less ? [Math.min(a, b), Math.max(a, b)] : [Math.max(a, b), Math.min(a, b)], face: o => group(o, p) });
const findShape = k => c => choose(c, { ask: `أين الشكل: ${SHAPES[k]}؟`, spoken: ['أين؟', SHAPES[k]], options: [k, ...shuffle(Object.keys(SHAPES).filter(x => x !== k)).slice(0, c.count - 1)], face: o => shape(o), names: o => SHAPES[o], yes: (p => ({ show: `${SHAPES[k]}! ${p}`, spoken: [SHAPES[k], p] }))(praise(c.name)) });
const pattern = (row, answer, others) => c => choose(c, { ask: SAY.next, show: h('div', { class: 'row-p' }, row.map(k => shape(k)), h('span', { class: 'ask' }, '؟')), options: [answer, ...others], face: o => shape(o), names: o => SHAPES[o] });
function sum(type, [a, b, r], p) { return c => { const sign = { add: '+', take: '−', times: '×' }[type], word = { add: SAY.plus, take: SAY.minus, times: SAY.times }[type], text = `${d(a)} ${sign} ${d(b)}`;
  const seen = type === 'take' ? group(a, p, b) : type === 'times' ? (a * b <= 20 ? h('div', { class: 'heap' }, Array.from({ length: a }, () => h('span', { class: 'plate' }, dots(b)))) : blocks(a * b)) : a + b <= 10 ? h('div', { class: 'heap' }, group(a, p), h('span', { class: 'sign-m' }, '+'), group(b, p)) : h('div', { class: 'heap' }, blocks(a), h('span', { class: 'sign-m' }, '+'), blocks(b));
  choose(c, { ask: `${text} = ؟`, spoken: [numberName(a), word, numberName(b), SAY.equals], show: h('div', { class: 'sum-box' }, seen, eq(d(a), sign, d(b), '=', '؟')), options: near(r, c.count, type === 'times' ? b : 1).map(d), yes: ok(c, r) }); }; }

function stepsOf(s) {
  const T = { number: () => { const { n, thing } = s, around = [n - 1, n + 1, n + 2, n - 2, n + 3].filter(x => x > 0 && x <= 12); return [count(n, thing), basket(n, thing), whichGroup(n), write(n), howMany(n, () => group(n, thing)), pop(n, around)]; },
    compare: () => [compare(5, 2, false, 'red_apple'), compare(3, 6, false, 'duck'), compare(4, 1, true, 'fish'), compare(5, 7, true, 'glowing_star'), compare(8, 6, false, 'orange')],
    order: () => [order([1, 2, 3]), order([2, 3, 4, 5]), order([4, 5, 6, 7, 8]), order([6, 7, 8, 9, 10])],
    shapes: () => Object.keys(SHAPES).map(findShape),
    patterns: () => [pattern(['circle', 'square', 'circle', 'square', 'circle'], 'square', ['circle', 'star']), pattern(['heart', 'star', 'heart', 'star'], 'heart', ['star', 'triangle']), pattern(['circle', 'circle', 'triangle', 'circle', 'circle'], 'triangle', ['circle', 'square']), pattern(['star', 'heart', 'square', 'star', 'heart'], 'square', ['star', 'heart']), pattern(['triangle', 'square', 'square', 'triangle', 'square'], 'square', ['triangle', 'circle'])],
    teens: () => [...s.set.map(n => howMany(n, () => blocks(n))), order(s.set), pop(s.set[2], s.set.filter(x => x !== s.set[2]))],
    tens: () => [howMany(20, () => blocks(20), 10), howMany(50, () => blocks(50), 10), howMany(30, () => blocks(30), 10), howMany(80, () => blocks(80), 10), order([10, 30, 50, 70, 100])] };
  return T[s.type]?.() ?? sums(s).map((x, i) => sum(s.type, x, ['red_apple', 'duck', 'glowing_star', 'fish', 'orange'][i]));
}
export default function math(root, app, { id }) {
  const s = MATH.find(x => x.id === id), name = app.child.name;
  return activity(root, app, { id, theme: 'math', steps: stepsOf(s), finish: () => { const p = praise(name); return s.n ? { show: h('div', { class: 'three' }, h('div', { class: 'big-letter' }, d(s.n)), live(s.thing)), say: `${p} عرفنا العدد ${d(s.n)}.`, spoken: [p, numberName(s.n)] } : { show: h('div', { class: 'big-letter' }, s.badge), say: `${p} أتممنا: ${s.name}.`, spoken: p }; } });
}
