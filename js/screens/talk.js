import { h, button, icon, guide, land } from '../ui.js';
import { say, effect } from '../audio.js';
import { pic } from '../content.js';
import { live } from '../friends.js';
import { TALKS } from '../talk.js';
import { patchChild, dayKey } from '../progress.js';

/** A short conversation with the hoopoe. `then` is where to go afterwards. */
export default function talk(root, app, { kind = 'chat', count, then = ['map'] }) {
  const parts = TALKS[kind](app.child.name, count), g = guide(say), stage = h('section', { class: 'answers' });
  if (kind === 'daily' || kind === 'first') app.set(patchChild(app.state, app.child.id, { talked: dayKey() }));
  const leave = () => app.go(...then);
  function show(key) {
    const p = parts[key];
    stage.replaceChildren(...[p.pic && h('img', { class: 'prize', src: pic(p.pic), alt: '' }), ...p.answers.map(a =>
      h('button', { type: 'button', class: `answer${a.big ? ' big' : ''}`, onclick: () => { effect(a.big ? 'win' : 'tap'); a.to ? show(a.to) : leave(); } }, a.pic && h('img', { src: pic(a.pic), alt: '' }), h('span', {}, a.text)))].filter(Boolean));
    g.tell(p.say, undefined, key === 'start' ? 'wave' : p.answers.some(a => a.big) ? 'cheer' : 'calm');
  }
  root.append(land('letters'), h('header', { class: 'bar' }, button('round', 'إلى الخريطة', icon.close, () => app.go('map'))), h('div', { class: 'talk-box' }, h('div', { class: 'pair' }, g.el, live(app.child.avatar, 'pal')), stage));
  show('start');
}
