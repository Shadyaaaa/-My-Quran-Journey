// Brings the pictures to life: animals walk, fly, swim or hop, and jump when touched.
import { h } from './ui.js';
import { pic } from './content.js';

const MOVES = { walk: ['lion', 'camel', 'horse', 'ewe', 'giraffe', 'deer', 'elephant', 'duck', 'fox', 'bear', 'wolf', 'zebra'], hop: ['rabbit_face', 'rabbit', 'frog'], fly: ['honeybee', 'airplane', 'rocket', 'balloon', 'feather'], swim: ['fish'], glow: ['sun', 'crescent_moon', 'glowing_star'] };
const moveOf = name => Object.keys(MOVES).find(k => MOVES[k].includes(name)) ?? 'bounce';
export function live(name, cls = '') {
  const el = h('span', { class: `live-pic move-${moveOf(name)} ${cls}` }, h('img', { src: pic(name), alt: '' }));
  el.addEventListener('pointerdown', () => { el.classList.remove('jump'); void el.offsetWidth; el.classList.add('jump'); });
  return el;
}
