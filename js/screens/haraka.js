import { h } from '../ui.js';
import { effect } from '../audio.js';
import { HARAKAT } from '../content.js';
import { praise, comfort } from '../talk.js';
import { activity, choose } from './activity.js';
import { balloonRound } from './round.js';

export default function haraka(root, app, { id }) {
  const k = HARAKAT.find(x => x.id === id), child = app.child;
  function meet(c) {
    const heard = new Set();
    c.stage.append(h('div', { class: 'meet' }, h('div', { class: 'big-letter' }, k.sign), h('div', { class: 'cards', style: '--n:4' }, k.rounds.map(([a], i) =>
      h('button', { type: 'button', class: 'card', 'aria-label': `لنستمع إلى ${a}`, onclick: e => { effect('tap'); e.currentTarget.classList.add('yes'); heard.add(i); c.g.tell(a); if (heard.size >= 2) c.ready(); } }, a)))));
    c.g.tell(`${k.hint} هيّا نلمس البطاقات ونستمع.`);
  }
  const rounds = k.rounds.map(r => c => choose(c, { ask: `أين ${r[0]}؟`, spoken: ['أين؟', r[0]], options: r }));
  function pop(c) {
    const r = k.rounds[0]; let missed = 0; c.stage.dataset.step = 'pop';
    c.g.tell(`هيّا نفرقع بالونات ${r[0]}`, ['هيّا نفرقع بالونات', r[0]]);
    return balloonRound(c.stage, { target: r[0], others: r.slice(1), goal: c.age <= 5 ? 4 : 5, onPop: n => { if (n === 3) c.g.tell(praise(c.name)); },
      onMiss: () => { if (++missed === 3) c.miss(); c.g.tell(comfort(c.name)); }, onDone: () => c.advance() });
  }
  return activity(root, app, { id, theme: 'harakat', steps: [meet, ...rounds, pop], finish: () => ({ show: h('div', { class: 'big-letter' }, k.sign), say: `أحسنت يا ${child.name}! عرفنا ${k.name}.` }) });
}
