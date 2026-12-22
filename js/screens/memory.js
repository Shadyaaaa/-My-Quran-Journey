// Memory game: match a letter with its picture.
import { h, button, icon, guide, confetti, land } from '../ui.js';
import { say, effect } from '../audio.js';
import { LETTERS, ENGLISH, letter, pic, shuffle } from '../content.js';
import { praise } from '../talk.js';

export default function memory(root, app) {
  const c = app.child, g = guide(say), table = h('div', { class: 'memory' }), stage = h('section', { class: 'stage' }, table);
  let open = [], left = 0, busy = false, alive = true;
  function deal() {
    stage.querySelector('.again')?.remove(); open = []; busy = false;
    const pairs = (c.age ?? 6) <= 5 ? 4 : 6, known = shuffle([...LETTERS, ...ENGLISH].filter(l => c.done[l.id]));
    const set = [...known, ...LETTERS.filter(l => !c.done[l.id])].filter((l, i, a) => a.findIndex(x => x.pic === l.pic) === i).slice(0, pairs); left = set.length;
    table.style.setProperty('--pairs', pairs);
    table.replaceChildren(...shuffle(set.flatMap(l => [[l, 'letter'], [l, 'picture']])).map(([l, side]) => {
      const card = h('button', { type: 'button', class: 'flip', 'aria-label': 'بطاقة مقلوبة', 'data-id': l.id, onclick: () => turn(card, l) },
        h('span', { class: 'back' }), h('span', { class: 'front' }, side === 'letter' ? l.char : h('img', { src: pic(l.pic), alt: '' })));
      return card;
    }));
    g.tell('هيّا نجد حرفًا وصورته!', undefined, 'point');
  }
  async function turn(card, l) {
    if (busy || card.classList.contains('up')) return;
    card.classList.add('up'); effect('tap'); open.push([card, l]);
    if (open.length < 2) { say(l.sound); return; }
    const [[a, x], [b, y]] = open; open = [];
    if (x === y) {
      a.classList.add('found'); b.classList.add('found'); effect('good'); left--; say([letter(x.id).sound, x.word]);
      if (!left) { effect('win'); confetti(root); g.tell(`${praise(c.name)} وجدنا كل الأزواج.`, praise(c.name), 'cheer'); stage.append(h('div', { class: 'again' }, button('primary', '', icon.repeat, deal, 'مرة أخرى'), button('', '', icon.back, () => app.go('map'), 'إلى الخريطة'))); }
    } else { busy = true; setTimeout(() => { if (!alive) return; a.classList.remove('up'); b.classList.remove('up'); busy = false; }, 1000); }
  }
  root.append(land('harakat'), h('header', { class: 'bar' }, button('round', 'خروج', icon.close, () => app.go('map')), h('h1', {}, 'الذاكرة')), stage, g.el);
  deal();
  return () => { alive = false; };
}
