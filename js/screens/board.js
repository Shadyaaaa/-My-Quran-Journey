import { h, button, icon, guide } from '../ui.js';
import { say } from '../audio.js';
import { ALPHABET, LETTERS, arabicDigits } from '../content.js';

export const boardGrid = (c, onpick) => h('div', { class: 'board' }, ALPHABET.map(ch => {
  const l = LETTERS.find(x => x.base === ch), lit = l && c.done[l.id];
  return h(lit && onpick ? 'button' : 'span', { class: lit ? 'lit' : '', type: lit && onpick ? 'button' : null, onclick: lit && onpick ? () => onpick(l) : null }, ch);
}));
export default function board(root, app) {
  const c = app.child, g = guide(say), n = LETTERS.filter(l => c.done[l.id]).length;
  root.append(h('header', { class: 'bar' }, button('round', 'خروج', icon.close, () => app.go('map')), h('h1', {}, `حروف ${c.name}`)),
    h('section', { class: 'stage' }, boardGrid(c, l => g.tell(`${l.sound} … ${l.word}`, `${l.sound}. ${l.word}`))), g.el);
  g.tell(n ? `الحروف المضيئة: ${arabicDigits(n)} من ٢٨. هيّا نلمس حرفًا مضيئًا!` : 'هنا تضيء الحروف التي نتعلّمها. هيّا نبدأ!');
}
