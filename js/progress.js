// Pure progress rules. Every function returns a new state.
import { READERS } from './readers.js';
export const KEY = 'quran-journey-v1';
const obj = v => v && typeof v === 'object' && !Array.isArray(v);

const whole = (v, lo, hi, other) => Number.isInteger(v) && v >= lo && v <= hi ? v : other;
/** One skill test: for each stage, right answers and questions asked. */
const cleanTest = t => obj(t) && typeof t.day === 'string' && obj(t.scores) ? { day: t.day.slice(0, 10), level: whole(t.level, 1, 4, 1), missed: Array.isArray(t.missed) ? t.missed.filter(x => typeof x === 'string' && x.length < 12).slice(0, 12) : [],
  scores: Object.fromEntries([1, 2, 3, 4].filter(k => Array.isArray(t.scores[k])).map(k => [k, [whole(t.scores[k][0], 0, 9, 0), whole(t.scores[k][1], 1, 9, 1)]])) } : null;
const profile = c => ({ age: whole(c.age, 3, 12, null), gender: c.gender === 'girl' ? 'girl' : 'boy', today: obj(c.today) && typeof c.today.day === 'string' ? { day: c.today.day.slice(0, 10), n: whole(c.today.n, 0, 99, 0) } : { day: '', n: 0 }, tests: Array.isArray(c.tests) ? c.tests.map(cleanTest).filter(Boolean).slice(-6) : [], wallet: obj(c.wallet) ? { e: whole(c.wallet.e, 0, 1e6, 0), s: whole(c.wallet.s, 0, 1e6, 0) } : { e: Object.values(obj(c.done) ? c.done : {}).reduce((a, b) => a + (Number(b) || 0) * 10, 0), s: 0 },
  rounds: whole(c.rounds, 0, 3, 0), place: Object.fromEntries(Object.entries(obj(c.place) ? c.place : {}).filter(([k, v]) => /^\d{1,3}$/.test(k) && Number.isInteger(v) && v > 0 && v < 300).slice(0, 40)), best: Object.fromEntries(['fly', 'snake', 'run'].map(k => [k, whole(obj(c.best) ? c.best[k] : 0, 0, 1e5, 0)])), recent: Array.isArray(c.recent) ? c.recent.map(x => whole(x, 1, 3, 2)).slice(-6) : [], support: ['more', 'usual', 'less'].includes(c.support) ? c.support : 'auto', fixed: Array.isArray(c.fixed) ? c.fixed.filter(x => typeof x === 'string' && x.length < 12).slice(-60) : [],
  level: whole(c.level, 1, 4, 1), talked: typeof c.talked === 'string' ? c.talked.slice(0, 10) : '', updated: whole(c.updated, 0, Number.MAX_SAFE_INTEGER, 0) });

export const empty = () => ({ version: 1, active: null, children: [], settings: { voice: true, sfx: true, look: 'sun', lang: 'ar', speaker: 'auto', hints: true, digits: 'ar', fun: true, english: true, math: true, pace: 'usual', limit: 0, quran: { mode: 'after', reader: 'hosary', times: 1, turn: 1, slow: false, record: false, kids: true } }, owner: null, deleted: [] });
export const LOOKS = ['sun', 'sea', 'rose', 'forest'];

export function parse(raw) {
  let d; try { d = JSON.parse(raw); } catch { d = null; }
  const s = empty();
  if (!obj(d)) return s;
  if (obj(d.settings)) for (const k of ['voice', 'sfx', 'hints', 'fun', 'english', 'math']) if (typeof d.settings[k] === 'boolean') s.settings[k] = d.settings[k];
  if (obj(d.settings) && ['calm', 'usual', 'fast'].includes(d.settings.pace)) s.settings.pace = d.settings.pace;
  if (obj(d.settings) && [15, 30, 45, 60].includes(d.settings.limit)) s.settings.limit = d.settings.limit;
  if (obj(d.settings) && d.settings.digits === 'en') s.settings.digits = 'en';
  if (obj(d.settings) && LOOKS.includes(d.settings.look)) s.settings.look = d.settings.look;
  const q = obj(d.settings) && obj(d.settings.quran) ? d.settings.quran : {}, z = s.settings.quran;
  for (const [k, ok] of Object.entries({ mode: ['after', 'listen', 'recite', 'heart'], reader: READERS.map(r => r[0]), times: [1, 2, 3], turn: [1, 1.5, 2], slow: [true, false], record: [true, false], kids: [true, false] })) if (ok.includes(q[k])) z[k] = q[k];
  if (obj(d.settings) && ['ar', 'en', 'both'].includes(d.settings.lang)) s.settings.lang = d.settings.lang;
  if (obj(d.settings) && typeof d.settings.speaker === 'string') s.settings.speaker = d.settings.speaker === 'airy' ? 'auto' : d.settings.speaker.slice(0, 12);
  if (typeof d.owner === 'string') s.owner = d.owner;
  if (Array.isArray(d.deleted)) s.deleted = d.deleted.filter(x => typeof x === 'string').slice(-50);
  const list = Array.isArray(d.children) ? d.children : [];
  s.children = list.filter(c => obj(c) && c.id != null).map(c => ({
    id: String(c.id), name: String(c.name || 'بطل'), avatar: String(c.avatar || 'rabbit'),
    done: obj(c.done) ? c.done : {}, days: Array.isArray(c.days) ? c.days.filter(x => typeof x === 'string') : [],
    art: obj(c.art) ? c.art : {}, ...profile(c),
  }));
  s.active = s.children.some(c => c.id === d.active) ? d.active : s.children[0]?.id ?? null;
  return s;
}
export const child = s => s.children.find(c => c.id === s.active) ?? null;

export function addChild(s, { name, avatar, age = null, gender = 'boy' }) {
  const id = `c${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;
  return { ...s, active: id, children: [...s.children, { id, name, avatar, done: {}, days: [], art: {}, age, gender, today: { day: '', n: 0 }, tests: [], wallet: { e: 0, s: 0 }, rounds: 0, place: {}, best: { fly: 0, snake: 0, run: 0 }, recent: [], support: 'auto', fixed: [], level: 1, talked: '', updated: Date.now() }] };
}
export function removeChild(s, id) {
  const children = s.children.filter(c => c.id !== id);
  return { ...s, children, deleted: [...s.deleted, id].slice(-50), active: s.active === id ? children[0]?.id ?? null : s.active };
}
export const patchChild = (s, id, patch) => ({ ...s, children: s.children.map(c => c.id === id ? { ...c, ...patch, updated: Date.now() } : c) });

/** Points: earned by learning, spent on the fun games. Both only grow, so two devices never lose any. */
export const PRICE = 10;
export const balance = c => Math.max(0, (c?.wallet?.e ?? 0) - (c?.wallet?.s ?? 0));
export const earn = (s, id, n) => { const c = s.children.find(x => x.id === id); return c ? patchChild(s, id, { wallet: { ...c.wallet, e: c.wallet.e + n } }) : s; };
export const spend = (s, id, n) => { const c = s.children.find(x => x.id === id); return c && balance(c) >= n ? patchChild(s, id, { wallet: { ...c.wallet, s: c.wallet.s + n } }) : s; };
/** One payment is three rounds, and rounds that were not played are kept. Null when there is nothing to play with. */
export const ROUNDS = 3;
export function takeRound(s, id) {
  const c = s.children.find(x => x.id === id); if (!c) return null;
  if ((c.rounds ?? 0) > 0) return patchChild(s, id, { rounds: c.rounds - 1 });
  return balance(c) < PRICE ? null : patchChild(spend(s, id, PRICE), id, { rounds: ROUNDS - 1 });
}
/** A new lesson gives ten points a star; an old one gives two, so new learning is worth more. The third lesson of the day adds twenty. */
export const prize = (c, stop, stars, day) => (c.done[stop] ? Math.max(0, stars - c.done[stop]) * 10 + 2 * stars : stars * 10) + (c.today?.day === day && c.today.n === 2 ? 20 : 0);
export function complete(s, id, stop, stars, day) {
  const c = s.children.find(x => x.id === id);
  if (!c) return s;
  return patchChild(s, id, {
    wallet: { ...(c.wallet ?? { s: 0 }), e: (c.wallet?.e ?? 0) + prize(c, stop, stars, day) }, recent: [...(c.recent ?? []), stars].slice(-6),
    done: { ...c.done, [stop]: Math.max(stars, c.done[stop] || 0) },
    days: c.days.includes(day) ? c.days : [...c.days, day],
    today: { day, n: (c.today?.day === day ? c.today.n : 0) + 1 },
  });
}
/** How much help a child gets: more, usual or less. From the skill test at first, then from the latest lessons. A parent can choose instead. */
export function support(c) {
  if (c.support && c.support !== 'auto') return c.support;
  const last = c.recent ?? [], mean = last.reduce((a, b) => a + b, 0) / (last.length || 1);
  if (last.length >= 4) return mean < 1.9 ? 'more' : mean >= 2.7 ? 'less' : 'usual';
  const t = c.tests?.at(-1); if (!t) return (c.age ?? 6) <= 4 ? 'more' : 'usual';
  const [right, asked] = Object.values(t.scores).reduce((a, b) => [a[0] + b[0], a[1] + b[1]], [0, 0]), part = asked ? right / asked : 0;
  return part >= .8 ? 'less' : part < .55 ? 'more' : 'usual';
}
/** Letters worth another look: missed in the last test, or finished with one star, and not reviewed since. */
export const toReview = c => [...new Set([...(c.tests?.at(-1)?.missed ?? []), ...Object.keys(c.done).filter(k => c.done[k] === 1)])].filter(k => !(c.fixed ?? []).includes(k));
// Worlds: 0 letters, 1 vowels, 2 words, 3 Quran, 4 English. Level 1–4 is where the pre-test placed the child.
const finishedWorld = (c, w) => w.stops.every(s => c.done[s.id]);
export const worldOpen = (c, worlds, w) => w >= 3 || w < c.level || finishedWorld(c, worlds[w - 1]);
export function isOpen(c, worlds, w, i) {
  const stops = worlds[w].stops;
  return worldOpen(c, worlds, w) && (i === 0 || (stops[i].age && (c.age ?? 6) >= stops[i].age) || w < c.level - 1 || (w > 0 && w === c.level - 1 && w < 3) || !!c.done[stops[i].id] || !!c.done[stops[i - 1].id]);
}
/** The world to show first: the child's level, or the next unfinished one after it. */
export function homeWorld(c, worlds) {
  for (let w = c.level - 1; w < 4; w++) if (!finishedWorld(c, worlds[w])) return w;
  return 3;
}

// Pre-test. `results` maps a stage (1 letters, 2 vowels, 3 words, 4 sentences) to passed or not.
export const firstStage = age => age == null || age <= 5 ? 1 : age <= 7 ? 2 : 3;
export function nextStage(stage, results) {
  const to = results[stage] ? stage + 1 : stage - 1;
  return to < 1 || to > 4 || to in results ? null : to;
}
/** Six questions a stage. Five right passes, two wrong does not, so a slip is forgiven and luck is not enough. */
export const PASS = 5;
export const stageOver = (right, asked) => right >= PASS || asked - right >= 2;
export const levelFrom = results => [1, 2, 3].find(s => results[s] === false) ?? (results[3] ? 4 : 1);

export const starsFor = mistakes => Math.max(1, 3 - mistakes);
export const totalStars = c => Object.values(c.done).reduce((a, b) => a + (Number(b) || 0), 0);

export const dayKey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export function streak(days, today) {
  const has = new Set(days); const d = new Date(`${today}T12:00:00`);
  if (!has.has(today)) d.setDate(d.getDate() - 1);
  let n = 0;
  while (has.has(dayKey(d))) { n++; d.setDate(d.getDate() - 1); }
  return n;
}
