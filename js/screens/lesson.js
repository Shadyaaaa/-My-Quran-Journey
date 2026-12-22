import { h, button, icon, guide, stars, confetti, wait } from '../ui.js';
import { say, recite, loadAyah, effect, stopReciting } from '../audio.js';
import { letter, choicesFor, distractorsFor, STOPS } from '../content.js';
import { SURAHS } from '../quran-data.js';
import { starsFor } from '../progress.js';
import { balloonRound } from './round.js';
import { tracer } from './tracer.js';

const CHEST = `<svg viewBox="0 0 240 190" aria-hidden="true"><path class="glow" d="M40 92L10 0h220l-30 92z" fill="#fff2b3" opacity="0"/><path d="M26 92h188v74a14 14 0 01-14 14H40a14 14 0 01-14-14z" fill="#c2572f"/><path d="M26 92h188v18H26z" fill="#8f3a20"/><path d="M48 92h18v88H48zM174 92h18v88h-18z" fill="#ffb627"/><g class="lid"><path d="M26 92V72c0-30 24-48 54-48h80c30 0 54 18 54 48v20z" fill="#e06a3c"/><path d="M48 92V34c5-4 11-6 18-8v66zM192 92V34c-5-4-11-6-18-8v66z" fill="#ffd25e"/><path d="M26 82h188v10H26z" fill="#b8481f"/></g><rect x="103" y="78" width="34" height="40" rx="9" fill="#ffd25e"/><path d="M120 92v12" stroke="#8f3a20" stroke-width="8" stroke-linecap="round"/></svg>`;

export default function lesson(root, app, { id }) {
  const l = letter(id), g = guide(say);
  let step = 0, mistakes = 0, alive = true, tidy = null;
  const fill = h('i'), stage = h('section', { class: 'stage' });
  const nextBtn = button('primary next', '', icon.next, () => advance(), 'التالي'); nextBtn.hidden = true;
  const ready = () => { nextBtn.hidden = false; };
  root.append(h('header', { class: 'bar' }, button('round', 'خروج', icon.close, () => app.go('map')),
    h('div', { class: 'progress', role: 'img', 'aria-label': 'تقدّم الدرس' }, fill)), stage, g.el, nextBtn);
  loadAyah(l.ayah.surah, l.ayah.n);

  function chest() {
    let open = false;
    const box = h('button', { type: 'button', class: 'chest', 'aria-label': 'الصندوق', svg: CHEST, onclick: async () => {
      if (open) return void g.tell(`${l.sound} … ${l.word}`, `${l.sound}. ${l.word}`);
      open = true; effect('good'); box.classList.add('open');
      card.hidden = pic.hidden = false;
      await g.tell(`هذا حرف ${l.name}. ${l.sound} … ${l.word}`, `هذا حرف ${l.name}. ${l.sound}. ${l.word}`);
      if (alive) ready();
    } });
    const card = h('div', { class: 'big-letter', hidden: true }, l.char);
    const pic = h('figure', { class: 'word', hidden: true }, h('img', { src: l.pic, alt: '' }), h('figcaption', {}, l.word));
    stage.append(h('div', { class: 'reveal' }, card, box, pic));
    g.tell('ماذا في الصندوق؟ هيّا نفتحه!');
  }
  function choose() {
    let tries = 0, solved = false;
    const ask = () => g.tell(`أين حرف ${l.name}؟`, `أين حرف ${l.name}؟ ${l.sound}`);
    const cards = choicesFor(id).map(ch => h('button', { type: 'button', class: 'card', 'aria-label': `حرف ${ch}`, onclick: async e => {
      if (solved) return;
      const b = e.currentTarget;
      if (ch === l.char) {
        solved = true; effect('good'); b.classList.add('yes'); mistakes += Math.min(tries, 1);
        await Promise.all([g.tell(`أحسنت! ${l.char}`, `أحسنت! ${l.sound}`), wait(900)]); if (alive) advance();
      } else {
        tries++; effect('soft'); b.classList.add('no'); setTimeout(() => b.classList.remove('no'), 400);
        if (tries > 1) cards.find(c => c.textContent === l.char).classList.add('hint');
        g.tell(`هذا حرف آخر. هيّا نبحث عن حرف ${l.name}.`);
      }
    } }, ch));
    stage.append(h('div', { class: 'choose' }, button('listen', 'لنستمع مرة أخرى', icon.sound, ask), h('div', { class: 'cards' }, cards)));
    ask();
  }
  function trace() {
    g.tell(`هيّا نكتب حرف ${l.name} بالإصبع، من النقطة المضيئة.`);
    const t = tracer(l, { onStroke: n => { effect('good'); if (n < l.strokes.length) g.tell(l.strokes[n].dot ? 'والآن النقطة!' : 'والآن هذا الجزء!'); },
      onDone: () => { effect('win'); g.tell(`ما أجمل ${l.char}! كتبناه معًا.`, 'ما أجمله! كتبناه معًا'); ready(); } });
    stage.append(h('div', { class: 'trace' }, t.el, button('round again', 'هيّا نكتبه من جديد', icon.repeat, () => t.reset())));
    return t.stop;
  }
  function pop() {
    let missed = 0;
    g.tell(`هيّا نفرقع بالونات حرف ${l.name}: ${l.char}`, `هيّا نفرقع بالونات حرف ${l.name}`);
    return balloonRound(stage, { target: l.char, others: distractorsFor(id), goal: 5,
      onMiss: () => { if (++missed === 3) mistakes++; g.tell(`نبحث عن ${l.char}`, `نبحث عن حرف ${l.name}`); },
      onDone: () => alive && advance() });
  }
  function ayah() {
    const s = SURAHS[l.ayah.surah], [x, y, w, ht] = l.ayah.box, rects = s.rects[l.ayah.n];
    // Zoom the mushaf page to the lines that hold this ayah.
    const pad = 1.5, x0 = Math.max(0, Math.min(...rects.map(r => r[0])) - pad), x1 = Math.min(100, Math.max(...rects.map(r => r[0] + r[2])) + pad);
    const y0 = Math.max(0, Math.min(...rects.map(r => r[1])) - 1), y1 = Math.min(100, Math.max(...rects.map(r => r[1] + r[3])) + 1);
    const page = h('div', { class: 'strip', style: `aspect-ratio:${s.w * (x1 - x0)}/${s.h * (y1 - y0)}` },
      h('div', { class: 'strip-page', style: `width:${1e4 / (x1 - x0)}%;height:${1e4 / (y1 - y0)}%;left:${-x0 * 100 / (x1 - x0)}%;top:${-y0 * 100 / (y1 - y0)}%` },
        h('img', { src: s.image, alt: s.ayahs[l.ayah.n - 1] }), h('i', { class: 'ring', style: `left:${x}%;top:${y}%;width:${w}%;height:${ht}%` })));
    const listen = button('listen', 'لنستمع إلى الآية', icon.sound, play);
    async function play() {
      page.classList.add('on'); const r = await recite(l.ayah.surah, l.ayah.n); page.classList.remove('on');
      if (!alive || r === 'stopped') return;
      if (r === 'missing') note.hidden = false;
      ready();
    }
    const note = h('p', { class: 'note', hidden: true }, 'التلاوة غير متوفرة على هذا الجهاز الآن.');
    stage.append(h('div', { class: 'ayah' }, page, h('p', { class: 'from' }, `سورة ${s.name}`), listen, note));
    g.tell(`انظر! حرف ${l.name} في القرآن الكريم. هيّا نستمع.`, `انظر! حرف ${l.name} في القرآن الكريم`).then(r => { if (alive && r !== 'stopped') play(); });
    setTimeout(() => alive && step === 4 && ready(), 9000);
  }
  function done() {
    const n = starsFor(mistakes); app.finish(id, n);
    const i = STOPS.findIndex(s => s.id === id);
    nextBtn.hidden = true; effect('win'); confetti(root);
    stage.append(h('div', { class: 'done' }, h('div', { class: 'big-letter' }, l.char), stars(n),
      button('primary wide', '', icon.next, () => app.go('map'), STOPS[i + 1] ? 'نُكمل الرحلة' : 'إلى الخريطة')));
    g.tell(`أحسنت يا ${app.child.name}! أضاء حرف ${l.name}.`);
  }
  const steps = [chest, choose, trace, pop, ayah, done];
  function run() {
    tidy?.(); tidy = null; nextBtn.hidden = true; stage.replaceChildren(); stage.dataset.step = steps[step].name;
    fill.style.transform = `scaleX(${(step + .15) / (steps.length - 1)})`; if (step === steps.length - 1) fill.style.transform = 'none';
    const r = steps[step](); tidy = typeof r === 'function' ? r : null;
  }
  function advance() { if (!alive || step >= steps.length - 1) return; stopReciting(); step++; run(); }
  run();
  return () => { alive = false; tidy?.(); };
}
