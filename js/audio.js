// Three kinds of sound, never mixed: recitation (a real reciter), the guide's voice, small effects.
import { recorded } from './voices.js';
import { isGirl, isEnglish } from './i18n.js';
import { bare, GREETING } from './clips-key.js';
import { CLIPS } from './clips.js';
import { OPEN } from './open-clips.js';
import { arabicName } from './names.js';
import { TIMES } from './recitation-times.js';
import { PACKS } from './recitation-packs.js';
import { JUZ, BUNDLES, RATE } from './juz-packs.js';

let settings = { voice: true, sfx: true };
export const configure = s => { settings = s; if (!s.voice) hush(); };

const player = new Audio();
let finish = null;            // resolves the sound that is playing now
let ctx = null;
let reciting = false;

// iPhones only allow sound that starts from a touch, so the first touch wakes both players.
addEventListener('pointerdown', () => {
  try { ctx = new (window.AudioContext || window.webkitAudioContext)(); ctx.resume(); } catch { /* effects stay silent */ }
  if (player.paused && !player.src) {
    player.src = 'data:audio/wav;base64,UklGRiYAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQIAAAAAAA==';
    player.play().catch(() => {});
  }
}, { once: true, capture: true });

let turn = 0;                 // a new sound always ends the one before
function silence() {
  reciting = false; player.pause();
  const f = finish; finish = null; f?.('stopped');
}
export function hush() { turn++; silence(); document.dispatchEvent(new CustomEvent('line', { detail: null })); }

function playUrl(url) {
  silence();
  return new Promise(resolve => {
    finish = resolve;
    const end = r => { if (finish === resolve) { finish = null; reciting = false; resolve(r); } };
    player.onended = () => end('ended');
    player.onerror = () => end('missing');
    player.src = url; player.playbackRate = 1;
    player.play().catch(e => { if (e.name !== 'AbortError') end(e.name === 'NotAllowedError' ? 'blocked' : 'missing'); });
  });
}
// Zaid and Layla's own recorded lines. The device's own machine voice is never used.
let childName = '';
export const setChildName = n => { childName = n ?? ''; if (n && clipOf('هذا')) pack(clipOf('هذا')[0]); }; // ready before the first word
// The same word can be written with more or fewer vowel marks. Single sounds are never matched this way.
const plain = s => s.replace(/[\u064b-\u0652]/g, ''), words = {};
function sameWord(who, t) {
  const w = plain(t); if (w.length < 3) return null;
  words[who] ??= new Map(Object.entries(CLIPS[who]).filter(([k]) => /^\S+$/.test(k)).map(([k, v]) => [plain(k), v]));
  return words[who].get(w) ?? null;
}
// Open voices (made ahead, never on the device): English, the Arabic lines that were not recorded, single sounds, and names.
const openWords = {}, openOf = (l, who) => {
  const t = bare(l, childName), w = plain(t); if (OPEN.syll[who][t] ?? OPEN.ar[who][t]) return OPEN.syll[who][t] ?? OPEN.ar[who][t];
  if (!/[\u0600-\u06ff]/.test(t)) return OPEN.sound[who][t] ?? null;
  openWords[who] ??= new Map(Object.entries(OPEN.ar[who]).filter(([k]) => /^\S{3,}$/.test(plain(k))).map(([k, v]) => [plain(k), v]));
  return w.length > 2 ? openWords[who].get(w) ?? null : null; // the same word with more or fewer marks
};
const englishOf = (l, who) => OPEN.en[who][bare(l, childName)] ?? (/[\u0600-\u06ff]/.test(l) ? null : OPEN.sound[who][l]) ?? null;
/** The child's name, called before a line that speaks to the child: from the family's recording, or from the list of names. */
export const nameLine = n => `يا ${n}!`;
function nameOf(line, who) {
  const call = nameLine(childName).slice(0, -1);
  if (!childName || !(line.includes(` ${call}`) || line.startsWith(`${call}،`)) || recorded(line)) return null;
  const n = arabicName(childName); return recorded(nameLine(childName)) ?? (isEnglish() ? OPEN.called[who][n] : OPEN.names[who][n]) ?? null;
}
/** Is there a voice for this line? */
export const canSay = line => !!(recorded(line) || clipOf(line, 'girl') || clipOf(line, 'boy') || openOf(line, 'girl') || openOf(line, 'boy') || (isEnglish() && englishOf(line, isGirl() ? 'girl' : 'boy')));
/** Zaid or Layla says hello, before a child is chosen. */
export async function introduce(kind) {
  hush(); const mine = turn; if (!settings.voice) return 'off';
  const line = Object.keys(CLIPS[kind]).find(k => k.startsWith(GREETING)), url = line && await loadClip(CLIPS[kind][line]);
  return url && mine === turn ? playUrl(url) : 'missing';
}
const packs = new Map(), clips = new Map();
function clipOf(line, who = isGirl() ? 'girl' : 'boy') {
  const t = bare(line, childName); return CLIPS[who][t] ?? (/^\S{3,}$/.test(t) ? sameWord(who, t) : null);
}
function pack(name) {
  if (!packs.has(name)) packs.set(name, fetch(`assets/voice/${name}.mp3`).then(async r => { if (!r.ok) throw new Error('missing'); return r.blob(); }).catch(() => { packs.delete(name); return null; }));
  return packs.get(name);
}
async function loadClip([name, from, to]) {
  const key = `${name}:${from}`; if (clips.has(key)) return clips.get(key);
  const b = await pack(name); if (!b || b.size < to) return null;
  if (!clips.has(key)) clips.set(key, URL.createObjectURL(b.slice(from, to, 'audio/mpeg')));
  return clips.get(key);
}
// Tells the page which line is being heard, so the word on the screen lights up with the voice.
const now = line => document.dispatchEvent(new CustomEvent('line', { detail: line }));
let lastSaid = '', lastAt = 0;
/** The companion speaks one line or several in a row. A line the family recorded is played in their voice.
 *  Letters and words only: this must never be given an ayah. */
export async function say(items) {
  const all = [].concat(items), same = all.join('|');
  if (same === lastSaid && performance.now() - lastAt < 450) return 'stopped'; // a double tap says it once
  lastSaid = same; lastAt = performance.now();
  hush(); const mine = turn;
  if (!settings.voice) return 'off';
  const own = isGirl() ? 'girl' : 'boy', friend = own === 'girl' ? 'boy' : 'girl', from = f => all.map(l => recorded(l) ?? f(l));
  // First this companion's chosen voice, then the open voice for what it has not recorded, then the friend. In English, every line has the English voice.
  const a = from(l => clipOf(l, own)), o = from(l => clipOf(l, own) ?? openOf(l, own)), b = from(l => clipOf(l, friend) ?? openOf(l, friend)), e = isEnglish() ? from(l => englishOf(l, own)) : [null];
  // In English only the letters, sounds and words being taught stay in Arabic.
  const best = (isEnglish() ? null : [a, o, b].find(x => x.every(Boolean))) ?? all.map((_, i) => (isEnglish() ? e[i] : null) ?? o[i] ?? b[i]);
  const parts = best.flatMap((x, i) => { const call = nameOf(all[i], own); return [...(call ? [[null, call]] : []), [all[i], x]]; }).filter(x => x[1]);
  for (const [i, x] of best.entries()) if (!x) document.dispatchEvent(new CustomEvent('silent', { detail: all[i] })); // the tests collect lines nobody can hear
  const urls = await Promise.all(parts.map(([, x]) => typeof x === 'string' ? x : loadClip(x))); if (mine !== turn) return 'stopped';
  let r = 'missing';
  for (const [i, u] of urls.entries()) { if (!u) continue; if (parts[i][0]) now(parts[i][0]); r = await playUrl(u); if (mine !== turn) return 'stopped'; if (r === 'blocked') return r; }
  now(null); return r;
}
/** Plays one recorded line, for checking it. */
export const playRecorded = line => { hush(); return recorded(line) ? playUrl(recorded(line)) : Promise.resolve('missing'); };

const cache = new Map();
const key = (s, n) => String(s).padStart(3, '0') + String(n).padStart(3, '0');
const ayahFile = (s, n, reader) => `assets/quran/audio/${reader}/${key(s, n)}.mp3`;
/** Which file holds this ayah, and where: [file, [start, end, seconds]]. */
function placeOf(s, n, reader) {
  const short = PACKS[reader]?.[key(s, n)]; if (short) return [reader, short];
  const sizes = JUZ[reader]?.[s]; if (!sizes?.[n - 1]) return [null, null];
  const b = BUNDLES.findIndex(([from, to]) => s >= from && s <= to); let at = 0;
  for (let k = BUNDLES[b][0]; k < s; k++) at += JUZ[reader][k].reduce((a, x) => a + x, 0);
  for (let k = 0; k < n - 1; k++) at += sizes[k];
  return [`juz/${reader}-${b + 1}`, [at, at + sizes[n - 1], sizes[n - 1] / RATE]];
}
const whole = new Map();
function wholeReader(r) {
  if (!whole.has(r)) whole.set(r, fetch(`assets/quran/audio/${r}.mp3`).then(x => { if (!x.ok) throw new Error('missing'); return x.blob(); }).catch(() => { whole.delete(r); return null; }));
  return whole.get(r);
}
export function loadAyah(s, n, reader = 'hosary') {
  const f = ayahFile(s, n, reader), [file, place] = placeOf(s, n, reader);
  if (place) { // this reciter is one file; an ayah is a part of it
    if (!cache.has(f)) cache.set(f, wholeReader(file).then(b => { if (!b || b.size < place[1]) { cache.delete(f); return null; } return URL.createObjectURL(b.slice(place[0], place[1], 'audio/mpeg')); }));
    return cache.get(f);
  }
  if (!cache.has(f)) cache.set(f, fetch(f).then(async r => {
    if (!r.ok) throw new Error('missing');
    return URL.createObjectURL(await r.blob());
  }).catch(() => { cache.delete(f); return null; }));
  return cache.get(f);
}
export const ayahLine = (s, n) => `ayah:${s}:${n}`;
/** Plays a real person reciting one ayah: the reciter, or else a family member's recording. */
export async function recite(s, n, { reader = 'hosary', slow = false } = {}) {
  hush(); const mine = turn;
  const file = await loadAyah(s, n, reader), url = file ?? recorded(ayahLine(s, n));
  if (mine !== turn) return 'stopped';
  if (!url) return 'missing';
  const p = playUrl(url); reciting = true;
  player.preservesPitch = true; player.playbackRate = slow ? 0.8 : 1;
  // The teaching recording is silent after the ayah; the app gives the child their own turn instead.
  const end = file && TIMES[reader]?.[key(s, n)], stop = finish;
  if (end) { const t = setInterval(() => { if (finish !== stop) return clearInterval(t); if (player.currentTime >= end) { clearInterval(t); player.pause(); finish = null; reciting = false; stop('ended'); } }, 40); }
  return p;
}
export const stopReciting = hush;
/** How long the reciter takes for an ayah, in seconds. */
export const ayahSeconds = (s, n, reader) => TIMES[reader]?.[key(s, n)] ?? (placeOf(s, n, reader)[1]?.[2] ?? 5) / (reader === 'teacher' ? 2 : 1); // there, children repeat in the same recording
/** Plays the child's own reading back. */
export const playOwn = url => { hush(); return playUrl(url); };

export function effect(kind) {
  if (!settings.sfx || !ctx || reciting) return;
  const notes = { pop: [[520, 0, .07]], slice: [[1500, 0, .05], [980, .03, .09]], good: [[660, 0, .12], [880, .1, .18]], soft: [[300, 0, .14]], tap: [[440, 0, .05]], win: [[523, 0, .14], [659, .12, .14], [784, .24, .14], [1047, .36, .32]] }[kind];
  for (const [f, at, len] of notes) {
    const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + at;
    o.type = 'triangle'; o.frequency.setValueAtTime(f, t); if (kind === 'pop') o.frequency.exponentialRampToValueAtTime(180, t + len);
    g.gain.setValueAtTime(.16, t); g.gain.exponentialRampToValueAtTime(.001, t + len);
    o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + len);
  }
}
