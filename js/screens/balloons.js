import { h, button, icon, guide, confetti, land, STAR } from '../ui.js';
import { say, effect } from '../audio.js';
import { LETTERS, ENGLISH, reads, called, distractorsFor, shuffle } from '../content.js';
import { praise, comfort } from '../talk.js';
import { holdStill } from '../still.js';
import { balloonRound } from './round.js';

export default function balloons(root, app, { en = false } = {}) {
  const home = () => app.go('map', en ? { world: 4 } : {});
  const g = guide(say), count = h('div', { class: 'count' }), stage = h('div', { class: 'stage' });
  let stop = null, last = null;
  function start() {
    stop?.(); stage.replaceChildren();
    const all = en ? ENGLISH : LETTERS, known = all.filter(l => app.child.done[l.id]), pool = known.length ? known : all.slice(0, 3);
    const l = shuffle(pool.filter(x => x !== last || pool.length === 1))[0]; last = l;
    count.replaceChildren(...Array.from({ length: 6 }, () => h('i', { svg: STAR })));
    g.tell(`هيّا نفرقع بالونات حرف ${l.name}: ${l.char}`, ['هيّا نفرقع بالونات', called(l)]);
    stop = balloonRound(stage, { target: l.char, others: distractorsFor(l.id), goal: 6,
      onPop: n => { count.children[n - 1].classList.add('on'); g.tell(l.en ? l.char : l.sound, [reads(l).at(-1)], 'cheer'); },
      onMiss: () => { const kind = comfort(app.child.name); g.tell(`${kind} نبحث عن ${l.char}`, [kind, called(l)]); },
      onDone: () => { stop?.(); effect('win'); confetti(root); g.tell(`${praise(app.child.name)} فرقعنا كل البالونات.`, praise(app.child.name), 'cheer');
        stage.append(h('div', { class: 'again' }, button('primary', '', icon.repeat, start, 'مرة أخرى'), button('', '', icon.back, home, 'إلى الخريطة'))); } });
  }
  root.append(land('letters'), h('header', { class: 'bar' }, button('round', 'خروج', icon.close, home), count), stage, g.el);
  holdStill(stage); start();
  return () => stop?.();
}
