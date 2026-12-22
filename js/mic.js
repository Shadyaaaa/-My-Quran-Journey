// One microphone button for the whole app: tap to speak, tap again to finish.
import { h, icon, put } from './ui.js';
import { hush, effect } from './audio.js';
import { listen } from './voices.js';

const WHY = { NotFoundError: 'لم نجد ميكروفونًا في هذا الجهاز.', NotReadableError: 'الميكروفون مشغول ببرنامج آخر. هيّا نحاول بعد قليل.' };
const BLOCKED = 'الميكروفون مقفل هنا. افتحوا الصفحة في Safari أو Chrome، ثم اضغطوا «سماح».';

/** `onDone(address)` gets the child's voice, ready to play. Nothing is stored or sent. */
export function micButton({ max = 8, onDone, onStart }) {
  let stop = null, waiting = false, alive = true, own = null;
  const text = h('span', { class: 'mic-text', role: 'status' }), btn = h('button', { type: 'button', class: 'listen mic', 'aria-label': 'لنسجّل صوتنا', svg: icon.mic });
  const el = h('div', { class: 'mic-box' }, btn, text), idle = t => { btn.classList.remove('on'); btn.style.removeProperty('--level'); put(text, t ?? 'نضغط ونتكلّم'); };
  function finish(blob) {
    stop = null; if (!alive) return;
    if (!blob || blob.size < 600) return idle('لم نسمع شيئًا. هيّا نضغط ونتكلّم بصوت أعلى.');
    if (own) URL.revokeObjectURL(own); own = URL.createObjectURL(blob); idle('سمعنا صوتك!'); onDone(own);
  }
  btn.addEventListener('click', async () => {
    if (waiting) return; waiting = true;
    try {
      if (stop) { const s = stop; stop = null; finish(await s()); return; }
      hush(); onStart?.(); put(text, 'لحظة…');
      let loud = false; const s = await listen(max, finish, v => { btn.style.setProperty('--level', v.toFixed(2)); if (v > .12 && !loud) { loud = true; put(text, 'نسمعك! نضغط عندما ننتهي.'); } });
      if (!alive) { s(); return; }
      stop = s; btn.classList.add('on'); put(text, 'نستمع إليك… نضغط عندما ننتهي.');
    } catch (e) { btn.classList.add('off'); idle(WHY[e?.name] ?? BLOCKED); effect('soft'); }
    finally { waiting = false; }
  });
  if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) { btn.classList.add('off'); idle(BLOCKED); } else idle();
  return { el, reset: () => idle(), end() { alive = false; stop?.(); stop = null; if (own) URL.revokeObjectURL(own); } };
}
