// Sticker album: every finished letter lesson gives its picture.
import { h, button, icon, guide, land } from '../ui.js';
import { say } from '../audio.js';
import { LETTERS, ENGLISH, pic, arabicDigits } from '../content.js';
import { live } from '../friends.js';

export default function album(root, app) {
  const c = app.child, g = guide(say), all = [...LETTERS, ...ENGLISH].filter((l, i, a) => a.findIndex(x => x.pic === l.pic) === i);
  const has = l => [...LETTERS, ...ENGLISH].some(x => x.pic === l.pic && c.done[x.id]), n = all.filter(has).length;
  root.append(land('letters'), h('header', { class: 'bar' }, button('round', 'خروج', icon.close, () => app.go('map')), h('h1', {}, `ملصقات ${c.name}`)),
    h('div', { class: 'album' }, all.map(l => has(l) ? h('button', { type: 'button', class: 'sticker', 'aria-label': l.en ? l.ar : l.word, onclick: () => g.tell(`${l.char} … ${l.word}`, [l.sound, l.word], 'wave') }, live(l.pic)) : h('span', { class: 'sticker none', role: 'img', 'aria-label': 'ملصق لم نجمعه بعد' }, h('img', { src: pic(l.pic), alt: '' })))), g.el);
  g.tell(n ? `جمعنا ${arabicDigits(n)} ملصقًا! هيّا نلمس واحدًا.` : 'كل درس نُتمّه يهدينا ملصقًا. هيّا نجمعها!', undefined, 'wave');
}
