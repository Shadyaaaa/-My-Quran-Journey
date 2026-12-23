import { h, button, icon } from '../ui.js';
import { recite, loadAyah, effect, playOwn } from '../audio.js';
import { letter, reads, called, choicesFor, distractorsFor, MEANING } from '../content.js';
import { SURAHS } from '../quran-data.js';
import { praise, comfort, wrote } from '../talk.js';
import { live } from '../friends.js';
import { micButton } from '../mic.js';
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
      if (open) return void c.g.tell(`${l.sound} … ${l.word}`, [...reads(l), l.word]);
      open = true; effect('good'); box.classList.add('open'); card.hidden = word.hidden = false;
      await c.g.tell(`هذا حرف ${l.name}. ${l.sound} … ${l.word}`, ['هذا', called(l), ...reads(l), l.word, ...(l.en ? [l.ar] : [])], 'point');
      if (c.alive && c.step === 0) c.ready();
    } });
    const card = h('button', { type: 'button', class: 'big-letter tap', hidden: true, 'data-says': [...new Set(reads(l))].join('|'), onclick: () => open && c.g.tell(`${l.sound} … ${l.word}`, reads(l), 'point') }, l.en ? `${l.char}${l.char.toLowerCase()}` : l.char);
    const word = h('button', { type: 'button', class: 'word tap', hidden: true, 'data-says': l.word, onclick: () => open && c.g.tell(l.word, [l.word], 'point') }, live(l.pic), h('span', { class: 'cap' }, l.word, l.en ? h('small', { class: 'gloss' }, l.ar) : language() !== 'ar' && MEANING[l.pic] ? h('small', { class: 'gloss', lang: 'en', dir: 'ltr' }, MEANING[l.pic]) : ''));
    c.stage.append(h('div', { class: 'reveal' }, card, box, word));
    c.g.tell(`هل نحن مستعدّون يا ${c.name}؟ هيّا نفتح الصندوق!`, undefined, 'wave');
  }
  const pick = c => choose(c, { ask: `أين حرف ${l.name}؟`, spoken: ['أين؟', called(l), ...reads(l)], options: choicesFor(id, c.count), first: l.char });
  function together(c) { // the child says the letter and hears it back; the recording stays on the device
    const line = [...reads(l), l.word]; let own = null; const back = button('', '', icon.sound, () => playOwn(own), 'نسمع صوتنا'); back.hidden = true;
    const mic = micButton({ max: 6, onDone: url => { own = url; back.hidden = false; playOwn(url); } });
    c.stage.append(h('div', { class: 'together' }, h('div', { class: 'big-letter' }, l.sound), h('div', { class: 'row-mid' }, mic.el, back), button('primary', '', icon.check, () => c.advance(), 'قلتها!')));
    c.g.tell(`هيّا نقولها معًا: ${l.sound}`, ['هيّا نقولها معًا', ...line], 'point');
    return mic.end;
  }
  function trace(c) {
    c.g.tell(`هيّا نكتب حرف ${l.name} بالإصبع، من النقطة الخضراء.`, ['هيّا نكتب', called(l), 'بالإصبع، من النقطة الخضراء.']);
    const t = tracer(l, { ease: { more: 1.3, usual: 1, less: .85 }[c.help], onStroke: n => { effect('good'); if (n < l.strokes.length) c.g.tell(l.strokes[n].dot ? 'رائع! والآن النقطة.' : 'رائع! والآن هذا الجزء.'); },
      onDone: () => { effect('win'); c.g.tell(wrote(c.name), undefined, 'cheer'); c.ready(); } });
    c.stage.append(h('div', { class: 'trace' }, t.el, button('round again', 'هيّا نكتبه من جديد', icon.repeat, () => t.reset())));
  }
  function pop(c) {
    let missed = 0; c.stage.dataset.step = 'pop';
    c.g.tell(`هيّا نفرقع بالونات حرف ${l.name}: ${l.char}`, ['هيّا نفرقع بالونات', called(l)]);
    return balloonRound(c.stage, { target: l.char, others: distractorsFor(id), goal: c.age <= 5 ? 4 : 6,
      onPop: () => c.g.tell(l.en ? l.char : l.sound, [reads(l).at(-1)], 'cheer'),
      onMiss: () => { if (++missed === 3) c.miss(); const kind = comfort(c.name); c.g.tell(`${kind} نبحث عن ${l.char}`, [kind, called(l)]); }, onDone: () => c.advance() });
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
    c.g.tell(`انظر يا ${c.name}! حرف ${l.name} في القرآن الكريم. هيّا نستمع.`, [`انظر يا ${c.name}!`, `حرف ${l.name}`, 'في القرآن الكريم. هيّا نستمع.']).then(r => { if (here() && r !== 'stopped') play(); });
    const t = setTimeout(() => here() && c.ready(), 9000);
    return () => clearTimeout(t);
  }
  return activity(root, app, { id, theme: l.en ? 'english' : 'letters', steps: [chest, pick, together, trace, pop, l.ayah && ayah].filter(Boolean),
    finish: () => ({ show: h('div', { class: 'big-letter' }, l.char), say: `أحسنت يا ${child.name}! أضاء حرف ${l.name}.`, spoken: [praise(child.name), called(l)] }) });
}
