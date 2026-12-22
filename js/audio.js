// Three kinds of sound, never mixed: recitation (a real reciter), the guide's voice, small effects.
let settings = { voice: true, sfx: true };
export const configure = s => { settings = s; if (!s.voice) hush(); };

// Human recordings replace the device voice here: { 'أَسَد': 'assets/voice/asad.mp3' }
const RECORDINGS = {};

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

export function hush() {
  reciting = false;
  player.pause();
  window.speechSynthesis?.cancel();
  const f = finish; finish = null; f?.('stopped');
}

function playUrl(url) {
  hush();
  return new Promise(resolve => {
    finish = resolve;
    const end = r => { if (finish === resolve) { finish = null; reciting = false; resolve(r); } };
    player.onended = () => end('ended');
    player.onerror = () => end('missing');
    player.src = url;
    player.play().catch(e => { if (e.name !== 'AbortError') end(e.name === 'NotAllowedError' ? 'blocked' : 'missing'); });
  });
}

/** The guide speaks. Letters and words only: this must never be given an ayah. */
export function say(text) {
  hush();
  if (!settings.voice) return Promise.resolve('off');
  if (RECORDINGS[text]) return playUrl(RECORDINGS[text]);
  const synth = window.speechSynthesis;
  const voice = synth?.getVoices().find(v => /^ar\b/i.test(v.lang));
  if (!synth || (synth.getVoices().length && !voice)) return Promise.resolve('missing');
  return new Promise(resolve => {
    finish = resolve;
    const u = new SpeechSynthesisUtterance(text);
    u.lang = voice?.lang || 'ar-SA'; if (voice) u.voice = voice;
    u.rate = 0.8;
    const end = () => { clearTimeout(t); if (finish === resolve) { finish = null; resolve('ended'); } };
    const t = setTimeout(end, 1500 + text.length * 160); // some devices never report the end
    u.onend = u.onerror = end;
    synth.speak(u);
  });
}
export const hasArabicVoice = () => !!window.speechSynthesis?.getVoices().some(v => /^ar\b/i.test(v.lang));
window.speechSynthesis?.getVoices(); // starts loading the list

const cache = new Map();
const ayahFile = (s, n) => `assets/quran/audio/${String(s).padStart(3, '0')}${String(n).padStart(3, '0')}.mp3`;
export function loadAyah(s, n) {
  const f = ayahFile(s, n);
  if (!cache.has(f)) cache.set(f, fetch(f).then(async r => {
    if (!r.ok) throw new Error('missing');
    return URL.createObjectURL(await r.blob());
  }).catch(() => { cache.delete(f); return null; }));
  return cache.get(f);
}
let request = 0;
/** Plays a reciter's recording of one ayah. */
export async function recite(s, n) {
  hush(); const mine = ++request;
  const url = await loadAyah(s, n);
  if (mine !== request) return 'stopped';
  if (!url) return 'missing';
  const p = playUrl(url); reciting = true;
  return p;
}
export const stopReciting = () => { request++; hush(); };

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
