// Every lesson of one world, numbered and in order: what is done, what is next, what comes later.
import { h, button, icon, stars, land, guide } from '../ui.js';
import { say, effect } from '../audio.js';
import { WORLDS, arabicDigits, pic } from '../content.js';
import { isOpen } from '../progress.js';
import { about } from './map.js';
export default function lessons(root, app, { world = 0 } = {}) {
  const c = app.child, w = WORLDS[world], g = guide(say), next = w.stops.findIndex((s, i) => isOpen(c, WORLDS, world, i) && !c.done[s.id]), done = w.stops.filter(s => c.done[s.id]).length;
  root.append(land(['letters', 'harakat', 'words', 'quran', 'english', 'math'][world]), h('header', { class: 'bar' }, button('round', 'خروج', icon.close, () => app.go('map', { world })), h('h1', {}, w.name), h('span', { class: 'tally' }, `${arabicDigits(done)} / ${arabicDigits(w.stops.length)}`)),
    h('ol', { class: 'surahs lessons' }, w.stops.map((s, i) => { const a = about(s), open = isOpen(c, WORLDS, world, i), star = c.done[s.id];
      return h('li', {}, h('button', { type: 'button', class: `${star ? 'done' : ''}${open ? '' : ' later'}${i === next ? ' up-next' : ''}`, 'data-lesson': s.id, 'aria-label': open ? a.label : `${a.label}، يُفتح لاحقًا`, onclick: () => { if (!open) { effect('soft'); g.el.classList.remove('hush'); g.tell(`سنصل إلى هنا قريبًا يا ${c.name}. هيّا إلى الجزيرة المضيئة أولًا.`, undefined, 'point'); return; } effect('tap'); app.go(a.to, { id: s.id, surah: s.surah }); } },
        h('span', { class: 'num' }, arabicDigits(i + 1)), a.img ? h('img', { src: pic(a.img), alt: '' }) : h('span', { class: 'mark' }, a.badge ?? ''), h('span', {}, h('b', { class: [...a.sign].length < 3 ? 'glyph' : '' }, a.sign)), star ? stars(star) : !open ? h('span', { class: 'ico', svg: icon.lock }) : '')); })), g.el);
  g.tell('أيّ درس نختار؟', undefined, 'wave');
  const away = setTimeout(() => g.el.classList.add('hush'), 5000); return () => clearTimeout(away);
}
