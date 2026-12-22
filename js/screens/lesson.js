import { h, button, icon } from '../ui.js';
import { recite, loadAyah, effect, playOwn } from '../audio.js';
import { letter, choicesFor, distractorsFor, MEANING } from '../content.js';
import { SURAHS } from '../quran-data.js';
import { praise, comfort, wrote } from '../talk.js';
import { live } from '../friends.js';
import { listen } from '../voices.js';
import { language } from '../i18n.js';
import { activity, choose } from './activity.js';
import { balloonRound } from './round.js';
import { tracer } from './tracer.js';

const CHEST = `<svg viewBox="0 0 240 190" aria-hidden="true"><defs><linearGradient id="cw" x2="0" y2="1"><stop stop-color="#e98a4c"/><stop offset="1" stop-color="#a9431f"/></linearGradient><linearGradient id="cg" x2="0" y2="1"><stop stop-color="#ffe28a"/><stop offset="1" stop-color="#f0a01c"/></linearGradient><radialGradient id="cl" cy="1"><stop stop-color="#fffbe0"/><stop offset="1" stop-color="#ffe88a" stop-opacity="0"/></radialGradient></defs>
<ellipse cx="120" cy="180" rx="104" ry="9" fill="#2b2350" opacity=".18"/><path d="M26 92h188v66a20 20 0 01-20 20H46a20 20 0 01-20-20z" fill="url(#cw)"/><path d="M26 92h188v16H26z" fill="#7c2f16"/><path d="M46 92h22v86H46zM172 92h22v86h-22z" fill="url(#cg)"/><ellipse class="glow" cx="120" cy="92" rx="112" ry="90" fill="url(#cl)" opacity="0"/>
<g class="lid"><path d="M26 92V74c0-32 24-50 54-50h80c30 0 54 18 54 50v18z" fill="url(#cw)"/><path d="M40 62c8-18 24-26 44-26h40" stroke="#ffc391" stroke-width="7" stroke-linecap="round" fill="none" opacity=".7"/><path d="M46 92V36c6-5 14-8 22-10v66zM194 92V36c-6-5-14-8-22-10v66z" fill="url(#cg)"/></g><rect x="101" y="76" width="38" height="44" rx="12" fill="url(#cg)"/><path d="M120 92v13" stroke="#8f3a20" stroke-width="8" stroke-linecap="round"/></svg>`;

export default function lesson(root, app, { id }) {
  const l = letter(id), child = app.child;
  if (l.ayah) loadAyah(l.ayah.surah, l.ayah.n);

  function chest(c) {
    let open = false;
    const box = h('button', { type: 'button', class: 'chest', 'aria-label': 'الصندوق', svg: CHEST, onclick: async () => {
      if (open) return void c.g.tell(`${l.sound} … ${l.word}`, [l.sound, l.word]);
      open = true; effect('good'); box.classList.add('open'); card.hidden = word.hidden = false;
      await c.g.tell(`هذا حرف ${l.name}. ${l.sound} … ${l.word}`, ['هذا', `حرف ${l.name}`, l.sound, l.word, ...(l.en ? [l.ar] : [])], 'point');
      if (c.alive && c.step === 0) c.ready();
    } });
    const card = h('div', { class: 'big-letter', hidden: true }, l.en ? `${l.char}${l.char.toLowerCase()}` : l.char);
    const word = h('figure', { class: 'word', hidden: true }, live(l.pic), h('figcaption', {}, l.word, l.en ? h('small', { class: 'gloss' }, l.ar) : language() !== 'ar' && MEANING[l.pic] ? h('small', { class: 'gloss', lang: 'en', dir: 'ltr' }, MEANING[l.pic]) : ''));
    c.stage.append(h('div', { class: 'reveal' }, card, box, word));
    c.g.tell(`هل نحن مستعدّون يا ${c.name}؟ هيّا نفتح الصندوق!`, undefined, 'wave');
  }
  const pick = c => choose(c, { ask: `أين حرف ${l.name}؟`, spoken: ['أين؟', `حرف ${l.name}`, l.sound], options: choicesFor(id, c.age >= 7 ? 4 : 3), first: l.char });
  function together(c) { // the child says the letter; hearing it back needs a microphone and stays on the device
    let stop = null, own = null; const line = [l.sound, l.sound, l.word], back = button('', '', icon.sound, () => playOwn(own), 'نسمع صوتنا'); back.hidden = true;
    const mic = h('button', { type: 'button', class: 'listen mic', 'aria-label': 'لنسجّل صوتنا', svg: icon.mic, onclick: async () => {
      if (stop) return end(); mic.disabled = true;
      try { stop = await listen(6, keep); mic.classList.add('on'); } catch { mic.hidden = true; } mic.disabled = false;
    } });
    const keep = b => { stop = null; mic.classList.remove('on'); if (!c.alive || b.size < 200) return; if (own) URL.revokeObjectURL(own); own = URL.createObjectURL(b); back.hidden = false; playOwn(own); };
    const end = async () => { const s = stop; stop = null; keep(await s()); };
    if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) mic.hidden = true;
    c.stage.append(h('div', { class: 'together' }, h('div', { class: 'big-letter' }, l.sound), h('div', { class: 'row-mid' }, mic, back), button('primary', '', icon.check, () => c.advance(), 'قلتها!')));
    c.g.tell(`هيّا نقولها معًا: ${l.sound}`, ['هيّا نقولها معًا', ...line]);
    return () => { stop?.(); if (own) URL.revokeObjectURL(own); };
  }
  function trace(c) {
    c.g.tell(`هيّا نكتب حرف ${l.name} بالإصبع، من النقطة الخضراء.`);
    const t = tracer(l, { onStroke: n => { effect('good'); if (n < l.strokes.length) c.g.tell(l.strokes[n].dot ? 'رائع! والآن النقطة.' : 'رائع! والآن هذا الجزء.'); },
      onDone: () => { effect('win'); c.g.tell(wrote(c.name), undefined, 'cheer'); c.ready(); } });
    c.stage.append(h('div', { class: 'trace' }, t.el, button('round again', 'هيّا نكتبه من جديد', icon.repeat, () => t.reset())));
  }
  function pop(c) {
    let missed = 0; c.stage.dataset.step = 'pop';
    c.g.tell(`هيّا نفرقع بالونات حرف ${l.name}: ${l.char}`, ['هيّا نفرقع بالونات', `حرف ${l.name}`]);
    return balloonRound(c.stage, { target: l.char, others: distractorsFor(id), goal: c.age <= 5 ? 4 : 6,
      onPop: n => { if (n === 3) c.g.tell(praise(c.name), undefined, 'cheer'); },
      onMiss: () => { if (++missed === 3) c.miss(); const kind = comfort(c.name); c.g.tell(`${kind} نبحث عن ${l.char}`, [kind, `حرف ${l.name}`]); }, onDone: () => c.advance() });
  }
  function ayah(c) {
    const s = SURAHS[l.ayah.surah], [x, y, w, ht] = l.ayah.box, rects = s.rects[l.ayah.n], mine = c.step;
    // Zoom the mushaf page to the lines that hold this ayah.
    const x0 = Math.max(0, Math.min(...rects.map(r => r[0])) - 1.5), x1 = Math.min(100, Math.max(...rects.map(r => r[0] + r[2])) + 1.5);
    const y0 = Math.max(0, Math.min(...rects.map(r => r[1])) - 1), y1 = Math.min(100, Math.max(...rects.map(r => r[1] + r[3])) + 1);
    const page = h('div', { class: 'strip', style: `aspect-ratio:${s.w * (x1 - x0)}/${s.h * (y1 - y0)}` },
      h('div', { class: 'strip-page', style: `width:${1e4 / (x1 - x0)}%;height:${1e4 / (y1 - y0)}%;left:${-x0 * 100 / (x1 - x0)}%;top:${-y0 * 100 / (y1 - y0)}%` },
        h('img', { src: s.image, alt: s.ayahs[l.ayah.n - 1] }), h('i', { class: 'ring', style: `left:${x}%;top:${y}%;width:${w}%;height:${ht}%` })));
    const here = () => c.alive && c.step === mine;
    async function play() {
      page.classList.add('on'); const r = await recite(l.ayah.surah, l.ayah.n); page.classList.remove('on');
      if (!here() || r === 'stopped') return;
      if (r === 'missing') note.hidden = false;
      c.ready();
    }
    const note = h('p', { class: 'note', hidden: true }, 'التلاوة غير متوفرة على هذا الجهاز الآن.');
    c.stage.append(h('div', { class: 'ayah' }, page, h('p', { class: 'from' }, `سورة ${s.name}`), button('listen', 'لنستمع إلى الآية', icon.sound, play), note));
    c.g.tell(`انظر يا ${c.name}! حرف ${l.name} في القرآن الكريم. هيّا نستمع.`, `انظر يا ${c.name}! حرف ${l.name} في القرآن الكريم`).then(r => { if (here() && r !== 'stopped') play(); });
    const t = setTimeout(() => here() && c.ready(), 9000);
    return () => clearTimeout(t);
  }
  return activity(root, app, { id, theme: l.en ? 'english' : 'letters', steps: [chest, pick, together, trace, pop, l.ayah && ayah].filter(Boolean),
    finish: () => ({ show: h('div', { class: 'big-letter' }, l.char), say: `أحسنت يا ${child.name}! أضاء حرف ${l.name}.`, spoken: [praise(child.name), `حرف ${l.name}`] }) });
}
