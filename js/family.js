// Joining the copy on this device with the copy in the parent's account.
// Safe to repeat in any order: progress only grows, and for the rest the newer edit wins.
import { parse } from './progress.js';
import { letter } from './content.js';

const VOWELS = ['الفتحة', 'الكسرة', 'الضمّة'];

const MAX_CHILDREN = 12;
const ID = /^[a-z0-9]{1,24}$/i;

/** Keeps only what a family may store, at sensible sizes. Used by the server on everything it receives. */
export function tidy(raw) {
  const s = parse(JSON.stringify({ children: raw?.children, deleted: raw?.deleted }));
  const deleted = s.deleted.filter(id => ID.test(id));
  return { deleted, children: s.children.filter(c => ID.test(c.id) && !deleted.includes(c.id)).slice(0, MAX_CHILDREN).map(c => ({
    ...c, name: c.name.slice(0, 16), today: { day: /^\d{4}-\d\d-\d\d$/.test(c.today.day) ? c.today.day : '', n: c.today.n }, tests: c.tests.filter(t => /^\d{4}-\d\d-\d\d$/.test(t.day)).map(t => ({ ...t, missed: t.missed.filter(m => letter(m) || VOWELS.includes(m)) })), avatar: /^\w{1,24}$/.test(c.avatar) ? c.avatar : 'rabbit_face', updated: Math.min(c.updated, Date.now()),
    done: Object.fromEntries(Object.entries(c.done).filter(([k, v]) => /^[\w-]{1,24}$/.test(k) && [1, 2, 3].includes(v)).slice(0, 200)),
    days: c.days.filter(d => /^\d{4}-\d\d-\d\d$/.test(d)).slice(-400),
    art: Object.fromEntries(Object.entries(c.art).slice(0, 40).filter(([k, v]) => /^\w{1,24}$/.test(k) && v && typeof v === 'object').map(([k, v]) => [k, Object.fromEntries(Object.entries(v).slice(0, 60).filter(([r, x]) => /^\w{1,24}$/.test(r) && /^#[0-9a-f]{6}$/i.test(x)))])),
  })) };
}
function joinChild(a, b) {
  const done = { ...a.done };
  for (const [k, v] of Object.entries(b.done)) done[k] = Math.max(v, done[k] || 0);
  const most = k => Math.max(a.wallet?.[k] ?? 0, b.wallet?.[k] ?? 0), best = Object.fromEntries(['fly', 'snake', 'run'].map(k => [k, Math.max(a.best?.[k] ?? 0, b.best?.[k] ?? 0)]));
  return { ...(b.updated > a.updated ? b : a), ...(a.wallet || b.wallet ? { wallet: { e: most('e'), s: most('s') }, best } : {}), done, days: [...new Set([...a.days, ...b.days])].sort() };
}
export function join(a, b) {
  const deleted = [...new Set([...a.deleted, ...b.deleted])].slice(-50), all = new Map();
  for (const c of [...a.children, ...b.children]) if (!deleted.includes(c.id)) all.set(c.id, all.has(c.id) ? joinChild(all.get(c.id), c) : c);
  return { deleted, children: [...all.values()].slice(0, MAX_CHILDREN) };
}
