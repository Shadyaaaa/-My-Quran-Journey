import { h, button, icon, guide, confetti, land, STAR } from '../ui.js';
import { say, effect } from '../audio.js';
import { LETTERS, distractorsFor, shuffle } from '../content.js';
import { praise, comfort } from '../talk.js';
import { balloonRound } from './round.js';

export default function balloons(root, app) {
  const known = LETTERS.filter(l => app.child.done[l.id]);
  const g = guide(say), count = h('div', { class: 'count' }), stage = h('div', { class: 'stage' });
  let stop = null, last = null;
  function start() {
    stop?.(); stage.replaceChildren();
    const pool = known.length ? known : [LETTERS[0]];
    const l = shuffle(pool.filter(x => x !== last || pool.length === 1))[0]; last = l;
    count.replaceChildren(...Array.from({ length: 6 }, () => h('i', { svg: STAR })));
    g.tell(`هيّا نفرقع بالونات حرف ${l.name}: ${l.char}`, ['هيّا نفرقع بالونات', `حرف ${l.name}`]);
    stop = balloonRound(stage, { target: l.char, others: distractorsFor(l.id), goal: 6,
      onPop: n => { count.children[n - 1].classList.add('on'); if (n === 3) g.tell(praise(app.child.name), undefined, 'cheer'); },
      onMiss: () => { const kind = comfort(app.child.name); g.tell(`${kind} نبحث عن ${l.char}`, [kind, `حرف ${l.name}`]); },
      onDone: () => { stop?.(); effect('win'); confetti(root); g.tell(`${praise(app.child.name)} فرقعنا كل البالونات.`, praise(app.child.name), 'cheer');
        stage.append(h('div', { class: 'again' }, button('primary', '', icon.repeat, start, 'مرة أخرى'), button('', '', icon.back, () => app.go('map'), 'إلى الخريطة'))); } });
  }
  root.append(land('letters'), h('header', { class: 'bar' }, button('round', 'خروج', icon.close, () => app.go('map')), count), stage, g.el);
  start();
  return () => stop?.();
}
