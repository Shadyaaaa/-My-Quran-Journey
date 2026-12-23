// How long each child plays today, on this device. When the parent's limit is reached the app offers a rest, never in the middle of a lesson or a recitation.
import { dayKey } from './progress.js';
const KEY = 'quran-journey-time';
const read = () => { try { const d = JSON.parse(localStorage.getItem(KEY)); return d?.day === dayKey() && d.used && typeof d.used === 'object' ? d : { day: dayKey(), used: {}, extra: {} }; } catch { return { day: dayKey(), used: {}, extra: {} }; } };
const write = d => { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch { /* not kept: the limit starts again next time */ } };
export const minutesToday = id => Math.floor((Number(read().used[id]) || 0) / 60);
export const timeUp = (id, limit) => !!limit && (Number(read().used[id]) || 0) >= (limit + (Number(read().extra?.[id]) || 0)) * 60;
export function moreTime(id, limit, minutes) { const d = read(); d.extra ??= {}; d.extra[id] = Math.max(0, minutesToday(id) - limit) + minutes; write(d); }
/** Counts only while the page is open and in front, and not in the parents' area. */
export function startClock(active) {
  setInterval(() => { const id = document.hidden ? null : active(); if (!id) return; const d = read(); d.used[id] = (Number(d.used[id]) || 0) + 10; write(d); }, 10000);
}
