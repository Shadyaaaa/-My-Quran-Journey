// Brings the pictures to life: faces get a body, blink and wave; the rest walk, fly, swim or bounce.
import { h } from './ui.js';
import { pic } from './content.js';

// Where the eyes are on each face (percent), the colour of the eyelid, and the clothes.
const FACES = {
  lion: [[41, 45], [59, 45], '#f7a93b', ['#7fd0ef', '#2c86b4']], bear: [[41, 48], [59, 48], '#7c5648', ['#ffd27a', '#e39a26']], fox: [[39, 58], [58, 58], '#f58d43', ['#8fdba0', '#3a9c61']],
  panda: [[40, 42], [60, 42], '#51478a', ['#ff9db0', '#d94f70']], rabbit_face: [[41, 55], [59, 55], '#e9e5f3', ['#b9a5f0', '#7a5fc8']], cat_face: [[35, 42], [65, 42], '#fab437', ['#ff9db0', '#d94f70']],
  frog: [[28, 29], [72, 29], '#3cc492', ['#ffd27a', '#e39a26']], wolf: [[40, 48], [59, 48], '#8d8f9c', ['#7fd0ef', '#2c86b4']],
};
const MOVES = { walk: ['camel', 'horse', 'ewe', 'giraffe', 'deer', 'elephant', 'duck'], fly: ['honeybee', 'airplane', 'rocket', 'balloon', 'feather'], swim: ['fish'], glow: ['sun', 'crescent_moon', 'glowing_star'] };
const moveOf = name => Object.keys(MOVES).find(k => MOVES[k].includes(name)) ?? 'bounce';
let n = 0;

/** A picture that lives. It jumps when touched. */
export function live(name, cls = '') {
  if (name === 'rabbit') name = 'rabbit_face';
  const f = FACES[name], el = h('span', { class: `live-pic ${f ? 'friend' : `move-${moveOf(name)}`} ${cls}` });
  const img = h('img', { src: pic(name), alt: '' });
  if (!f) el.append(img);
  else {
    const [l, r, lid, [a, b]] = f, id = `fr${++n}`;
    el.append(h('span', { class: 'body', svg: `<svg viewBox="0 0 200 130" aria-hidden="true"><defs><radialGradient id="${id}" cx="35%" cy="15%" r="95%"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></radialGradient></defs>
<g class="legs"><rect x="66" y="92" width="26" height="32" rx="13" fill="${lid}"/><rect x="108" y="92" width="26" height="32" rx="13" fill="${lid}"/></g><g class="arm left"><path d="M56 38C36 44 24 58 22 74" stroke="${b}" stroke-width="22" stroke-linecap="round" fill="none"/><circle cx="21" cy="80" r="12" fill="${lid}"/></g>
<path d="M100 4c34 0 50 22 50 58 0 32-18 46-50 46s-50-14-50-46C50 26 66 4 100 4z" fill="url(#${id})"/><path d="M100 30v60" stroke="#fff" stroke-width="3" opacity=".5"/><circle cx="100" cy="52" r="4" fill="#fff"/><circle cx="100" cy="74" r="4" fill="#fff"/>
<g class="arm right"><path d="M144 38c20 6 32 20 34 36" stroke="${b}" stroke-width="22" stroke-linecap="round" fill="none"/><circle cx="179" cy="80" r="12" fill="${lid}"/></g></svg>` }),
      h('span', { class: 'face' }, img, ...[l, r].map(([x, y]) => h('i', { class: `lid${name === 'frog' ? ' wide' : ''}`, style: `left:${x}%;top:${y}%;background:${lid}` }))));
  }
  el.addEventListener('pointerdown', () => { el.classList.remove('jump'); void el.offsetWidth; el.classList.add('jump'); });
  return el;
}
