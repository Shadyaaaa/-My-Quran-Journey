// Pure progress rules. Every function returns a new state.
export const KEY = 'quran-journey-v1';
const obj = v => v && typeof v === 'object' && !Array.isArray(v);

export const empty = () => ({ version: 1, active: null, children: [], settings: { voice: true, sfx: true } });

export function parse(raw) {
  let d; try { d = JSON.parse(raw); } catch { d = null; }
  const s = empty();
  if (!obj(d)) return s;
  if (obj(d.settings)) for (const k of ['voice', 'sfx']) if (typeof d.settings[k] === 'boolean') s.settings[k] = d.settings[k];
  const list = Array.isArray(d.children) ? d.children : [];
  s.children = list.filter(c => obj(c) && c.id != null).map(c => ({
    id: String(c.id), name: String(c.name || 'بطل'), avatar: String(c.avatar || 'rabbit'),
    done: obj(c.done) ? c.done : {}, days: Array.isArray(c.days) ? c.days.filter(x => typeof x === 'string') : [],
    openAll: !!c.openAll, art: obj(c.art) ? c.art : {},
  }));
  s.active = s.children.some(c => c.id === d.active) ? d.active : s.children[0]?.id ?? null;
  return s;
}
export const child = s => s.children.find(c => c.id === s.active) ?? null;

export function addChild(s, { name, avatar }) {
  const id = `c${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;
  return { ...s, active: id, children: [...s.children, { id, name, avatar, done: {}, days: [], openAll: false, art: {} }] };
}
export function removeChild(s, id) {
  const children = s.children.filter(c => c.id !== id);
  return { ...s, children, active: s.active === id ? children[0]?.id ?? null : s.active };
}
export const patchChild = (s, id, patch) => ({ ...s, children: s.children.map(c => c.id === id ? { ...c, ...patch } : c) });

export function complete(s, id, stop, stars, day) {
  const c = s.children.find(x => x.id === id);
  if (!c) return s;
  return patchChild(s, id, {
    done: { ...c.done, [stop]: Math.max(stars, c.done[stop] || 0) },
    days: c.days.includes(day) ? c.days : [...c.days, day],
  });
}
export const isOpen = (c, stops, i) => i === 0 || c.openAll || !!c.done[stops[i].id] || !!c.done[stops[i - 1].id];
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
