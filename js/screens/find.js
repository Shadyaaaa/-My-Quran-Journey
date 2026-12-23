// Hear an ayah, then find it on the mushaf page.
import { h, button, icon, wait } from '../ui.js';
import { recite, loadAyah, effect } from '../audio.js';
import { SURAHS } from '../quran-data.js';
import { arabicDigits, shuffle } from '../content.js';
import { praise, comfort } from '../talk.js';
import { activity } from './activity.js';

export default function find(root, app, { id, surah: n }) {
  const whole = SURAHS[n], big = (whole.parts ?? [whole]).filter(p => Object.keys(p.rects).filter(Number).length >= 3), s = { ...whole, ...shuffle(big)[0] }, child = app.child, asked = shuffle(Object.keys(s.rects).map(Number).filter(Boolean)).slice(0, 3); // a long surah: one part of it
  asked.forEach(a => loadAyah(n, a));
  const round = a => c => {
    const mine = c.step, here = () => c.alive && c.step === mine; let tries = 0, solved = false, heard = false;
    const page = h('div', { class: 'page', style: `aspect-ratio:${s.w}/${s.h};--ratio:${s.w / s.h}` }, h('img', { src: s.image, alt: `سورة ${s.name}` }));
    const areas = {};
    for (const k of Object.keys(s.rects).map(Number).filter(Boolean)) {
      areas[k] = s.rects[k].map((r, i) => h('button', { type: 'button', class: 'area', 'data-ayah': k, tabindex: i ? -1 : null, 'aria-hidden': i ? 'true' : null, 'aria-label': `الآية ${arabicDigits(k)}: ${s.ayahs[k - 1]}`,
        style: `left:${r[0]}%;top:${r[1]}%;width:${r[2]}%;height:${r[3]}%`, onclick: () => tap(k) }));
      page.append(...areas[k]);
    }
    const mark = (k, cls, ms) => { areas[k].forEach(e => e.classList.add(cls)); if (ms) setTimeout(() => areas[k].forEach(e => e.classList.remove(cls)), ms); };
    async function tap(k) {
      if (solved || !heard) return;
      if (k === a) { solved = true; effect('good'); mark(k, 'right'); if (tries) c.miss(); await Promise.all([c.g.tell(praise(c.name), undefined, 'cheer'), wait(1200)]); if (here()) c.advance(); }
      else { tries++; effect('soft'); mark(k, 'other', 500); if (tries > 1) mark(a, 'on'); c.g.tell(comfort(c.name), undefined, 'think').then(() => {}); }
    }
      async function play() { heard = true; const r = await recite(n, a); if (here() && r === 'missing') c.g.tell(`أين الآية رقم ${arabicDigits(a)}؟`); }
    c.stage.dataset.step = 'find';
    c.stage.append(h('div', { class: 'page-box' }, page), h('div', { class: 'hear' }, button('listen', 'لنستمع إلى الآية مرة أخرى', icon.sound, play)));
    c.g.tell('هيّا نستمع، ثم نلمس الآية التي سمعناها.').then(r => { if (here() && r !== 'stopped') play(); });
  };
  return activity(root, app, { id, theme: 'quran', steps: asked.map(round), finish: () => ({ quiet: true, show: h('p', { class: 'verse-done' }, `سورة ${s.name}`), say: `ما شاء الله يا ${child.name}! أذنان منتبهتان وعينان تقرآن.` }) });
}
