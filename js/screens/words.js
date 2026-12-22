import { h, wait } from '../ui.js';
import { effect } from '../audio.js';
import { WORDS, pieces, pic, shuffle } from '../content.js';
import { praise, comfort } from '../talk.js';
import { activity, choose } from './activity.js';

export default function words(root, app, { id }) {
  const set = WORDS.find(w => w.id === id), child = app.child, all = set.items.map(i => i[0]), picOf = Object.fromEntries(set.items);
  set.items.forEach(([, p]) => { new Image().src = pic(p); }); // ready before the cards appear
  const others = w => [w, ...all.filter(x => x !== w)];
  const cheer = w => { const p = praise(child.name); return { show: `${w}! ${p}`, spoken: [w, p] }; };
  const read = w => c => choose(c, { ask: 'هيّا نقرأ الكلمة، ثم نختار صورتها.', options: others(w), show: h('div', { class: 'read' }, w), picture: o => pic(picOf[o]), yes: cheer(w) });
  const name = w => c => choose(c, { ask: 'أيّ كلمة تناسب الصورة؟', options: others(w), wide: true, show: h('img', { class: 'show', src: pic(picOf[w]), alt: '' }), yes: cheer(w) });
  const build = w => c => {
    const parts = pieces(w); let at = 0, missed = 0;
    const slots = parts.map(() => h('span', { class: 'slot' }));
    const out = h('div', { class: 'slots', 'aria-live': 'polite' }, slots);
    let mixed = shuffle(parts.map((_, i) => i)); if (mixed.every((v, i) => v === i)) mixed = mixed.reverse();
    const tiles = mixed.map(i => {
      const b = h('button', { type: 'button', class: 'tile', 'data-letter': parts[i], onclick: async () => {
        if (b.disabled) return;
        if (parts[i] !== parts[at]) { effect('soft'); b.classList.add('no'); setTimeout(() => b.classList.remove('no'), 400); if (++missed === 2) c.miss(); if (missed > 1) tiles.find(t => !t.disabled && t.dataset.letter === parts[at]).classList.add('hint'); c.g.tell(comfort(c.name)); return; }
        b.disabled = true; tiles.forEach(t => t.classList.remove('hint')); slots[at].textContent = parts[i]; slots[at].classList.add('full'); at++; effect('pop');
        if (at === parts.length) { out.replaceChildren(h('span', { class: 'joined' }, w)); effect('good'); await Promise.all([c.g.tell(cheer(w).show, cheer(w).spoken), wait(1300)]); if (c.alive) c.advance(); }
      } }, parts[i]);
      return b;
    });
    c.stage.append(h('div', { class: 'build' }, h('img', { class: 'show', src: pic(picOf[w]), alt: '' }), out, h('div', { class: 'tiles' }, tiles)));
    c.g.tell('هيّا نركّب الكلمة، حرفًا بعد حرف، من اليمين.');
  };
  return activity(root, app, { id, theme: 'words', steps: [read(all[0]), name(all[1]), build(all[0]), read(all[2]), build(all[1]), build(all[2])],
    finish: () => ({ show: h('div', { class: 'three' }, set.items.map(([w, p]) => h('figure', {}, h('img', { src: pic(p), alt: '' }), h('figcaption', {}, w)))), say: `ما شاء الله يا ${child.name}! قرأنا ثلاث كلمات.` }) });
}
