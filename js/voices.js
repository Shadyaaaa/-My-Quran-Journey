// Real voices recorded by the family. Kept in this browser only, never uploaded.
const urls = new Map();           // line → address of the sound, ready to play
let db = null;
const run = (mode, f) => new Promise((ok, no) => { const t = db.transaction('lines', mode), r = f(t.objectStore('lines')); t.oncomplete = () => ok(r.result); t.onerror = t.onabort = () => no(t.error); });

export const ready = (async () => {
  try {
    db = await new Promise((ok, no) => { const r = indexedDB.open('quran-journey-voices', 1); r.onupgradeneeded = () => r.result.createObjectStore('lines'); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
    const keys = await run('readonly', s => s.getAllKeys()), blobs = await run('readonly', s => s.getAll());
    keys.forEach((k, i) => urls.set(k, URL.createObjectURL(blobs[i])));
  } catch { db = null; /* no storage here: the device voice is used */ }
})();
export const canKeep = () => !!db;
export const recorded = line => urls.get(line);
export async function keep(line, blob) { await run('readwrite', s => s.put(blob, line)); drop(line); urls.set(line, URL.createObjectURL(blob)); }
export async function forget(line) { await run('readwrite', s => s.delete(line)); drop(line); }
function drop(line) { if (urls.has(line)) URL.revokeObjectURL(urls.get(line)); urls.delete(line); }

/** Starts listening. Returns stop(), which gives the recording. `onLevel` hears how loud it is, 0 to 1. */
export async function listen(maxSeconds, onEnd, onLevel) {
  const mic = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } });
  const type = ['audio/mp4', 'audio/webm;codecs=opus', 'audio/webm'].find(t => MediaRecorder.isTypeSupported(t));
  let rec, meter = null, ctx = null;
  try { rec = new MediaRecorder(mic, type ? { mimeType: type } : {}); } catch (e) { mic.getTracks().forEach(x => x.stop()); throw e; }
  if (onLevel) try {
    ctx = new (window.AudioContext || window.webkitAudioContext)(); const a = ctx.createAnalyser(); a.fftSize = 512; ctx.createMediaStreamSource(mic).connect(a); const d = new Uint8Array(a.fftSize);
    meter = setInterval(() => { a.getByteTimeDomainData(d); let m = 0; for (const x of d) m = Math.max(m, Math.abs(x - 128)); onLevel(Math.min(1, m / 60)); }, 80);
  } catch { /* the recording works without the meter */ }
  const parts = []; rec.ondataavailable = e => e.data.size && parts.push(e.data);
  const release = () => { clearTimeout(t); clearInterval(meter); ctx?.close().catch(() => {}); mic.getTracks().forEach(x => x.stop()); }; // iPhones play quietly until the microphone is let go
  const done = new Promise(ok => { rec.onstop = () => { release(); ok(new Blob(parts, { type: rec.mimeType })); }; });
  const stop = () => { if (rec.state !== 'inactive') rec.stop(); return done; };
  const t = setTimeout(async () => onEnd(await stop()), maxSeconds * 1000);
  mic.getTracks()[0].onended = () => { if (rec.state !== 'inactive') stop().then(onEnd); }; // a phone call, for example
  rec.start(250); return stop;
}
