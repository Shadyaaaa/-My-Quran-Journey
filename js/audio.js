// Three kinds of sound, never mixed: recitation (a real reciter), the guide's voice, small effects.
import { recorded } from './voices.js';
import { spoken, isGirl, isEnglish } from './i18n.js';
import { bare } from './clips-key.js';
import { CLIPS } from './clips.js';
import { TIMES } from './recitation-times.js';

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
  reciting = false; player.pause(); window.speechSynthesis?.cancel();
  const f = finish; finish = null; f?.('stopped');
}
export function hush() { turn++; silence(); }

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
const langOf = t => /[\u0600-\u06ff]/.test(t) ? 'ar' : 'en';
function deviceVoice(text) {
  const synth = window.speechSynthesis, l = langOf(text), voice = synth?.getVoices().find(v => v.lang.toLowerCase().startsWith(l));
  if (!synth || (synth.getVoices().length && !voice)) return Promise.resolve('missing');
  return new Promise(resolve => {
    finish = resolve;
    const u = new SpeechSynthesisUtterance(text);
    u.lang = voice?.lang || (l === 'ar' ? 'ar-SA' : 'en-US'); if (voice) u.voice = voice;
    u.rate = 0.85; u.pitch = 1.25; // a little higher, closer to a child
    const end = () => { clearTimeout(t); if (finish === resolve) { finish = null; resolve('ended'); } };
    const t = setTimeout(end, 1500 + text.length * 160); // some devices never report the end
    u.onend = u.onerror = end;
    synth.speak(u);
  });
}
// The page on claude.ai can offer a natural voice. Elsewhere this stays null and the device voice is used.
let natural = null;
export const VOICES = ['airy', 'glassy', 'buttery', 'rounded'];
export const naturalVoice = window.claude?.use ? window.claude.use('tts').then(t => { natural = t; return !!t; }).catch(() => false) : Promise.resolve(false);
function naturalSay(texts) {
  return new Promise(resolve => {
    finish = r => { natural.stop?.(); resolve(r); };
    const mine = finish, voice = VOICES.includes(settings.speaker) ? settings.speaker : isGirl() ? 'airy' : 'rounded';
    natural.speak(texts.map(text => ({ text, voice, language: langOf(text), rate: 0.9 }))).then(() => 'ended', e => e?.code === 'interrupted' || finish !== mine ? 'stopped' : 'missing').then(r => { if (finish === mine) finish = null; resolve(r); });
  });
}
// Zaid and Layla's own recorded lines. A parent who picks another voice in settings hears that one instead.
let childName = '';
export const setChildName = n => { childName = n ?? ''; if (n && clipOf('هذا')) pack(clipOf('هذا')[0]); }; // ready before the first word
const packs = new Map(), clips = new Map();
function clipOf(line) {
  if (isEnglish() || (settings.speaker && settings.speaker !== 'auto')) return null;
  return CLIPS[isGirl() ? 'girl' : 'boy'][bare(line, childName)] ?? null;
}
function pack(name) {
  if (!packs.has(name)) packs.set(name, fetch(`assets/voice/${name}.mp3`).then(async r => { if (!r.ok) throw new Error('missing'); return r.blob(); }).catch(() => { packs.delete(name); return null; }));
  return packs.get(name);
}
async function loadClip([name, from, to]) {
  const key = `${name}:${from}`; if (clips.has(key)) return clips.get(key);
  const b = await pack(name); if (!b) return null;
  if (!clips.has(key)) clips.set(key, URL.createObjectURL(b.slice(from, to, 'audio/mpeg')));
  return clips.get(key);
}
/** The companion speaks one line or several in a row. A line the family recorded is played in their voice.
 *  Letters and words only: this must never be given an ayah. */
export async function say(items) {
  hush(); const mine = turn;
  if (!settings.voice) return 'off';
  const all = [].concat(items);
  const files = all.map(l => recorded(l) ? null : clipOf(l));
  if (all.every((l, i) => recorded(l) || files[i])) { // one voice from start to end
    const urls = await Promise.all(all.map((l, i) => recorded(l) ?? loadClip(files[i]))); if (mine !== turn) return 'stopped';
    if (urls.every(Boolean)) { let r; for (const u of urls) { r = await playUrl(u); if (mine !== turn) return 'stopped'; if (r === 'blocked') return r; } return r; }
  }
  if (natural && !all.some(recorded)) {
    const r = await naturalSay(all.map(spoken)); if (mine !== turn) return 'stopped';
    if (r === 'ended') return r; // otherwise the device voice takes over
  }
  let r = 'ended';
  for (const line of all) {
    r = await (recorded(line) ? playUrl(recorded(line)) : deviceVoice(spoken(line)));
    if (mine !== turn) return 'stopped';
  }
  return r;
}
/** Plays one recorded line, for checking it. */
export const playRecorded = line => { hush(); return recorded(line) ? playUrl(recorded(line)) : Promise.resolve('missing'); };
export const hasArabicVoice = () => !!window.speechSynthesis?.getVoices().some(v => /^ar\b/i.test(v.lang));
window.speechSynthesis?.getVoices(); // starts loading the list

const cache = new Map();
const key = (s, n) => String(s).padStart(3, '0') + String(n).padStart(3, '0');
const ayahFile = (s, n, reader) => `assets/quran/audio/${reader}/${key(s, n)}.mp3`;
export function loadAyah(s, n, reader = 'hosary') {
  const f = ayahFile(s, n, reader);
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
export const ayahSeconds = (s, n, reader) => TIMES[reader]?.[key(s, n)] ?? 5;
/** Plays the child's own reading back. */
export const playOwn = url => { hush(); return playUrl(url); };

export function effect(kind) {
  if (!settings.sfx || !ctx || reciting) return;
  const notes = { pop: [[520, 0, .07]], good: [[660, 0, .12], [880, .1, .18]], soft: [[300, 0, .14]], tap: [[440, 0, .05]], win: [[523, 0, .14], [659, .12, .14], [784, .24, .14], [1047, .36, .32]] }[kind];
  for (const [f, at, len] of notes) {
    const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + at;
    o.type = 'triangle'; o.frequency.setValueAtTime(f, t); if (kind === 'pop') o.frequency.exponentialRampToValueAtTime(180, t + len);
    g.gain.setValueAtTime(.16, t); g.gain.exponentialRampToValueAtTime(.001, t + len);
    o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + len);
  }
}
