import { h, button, icon } from '../ui.js';
import { effect } from '../audio.js';
import { holdStill } from '../still.js';
import { patchChild } from '../progress.js';
import { PICTURES } from '../pictures.js';

const PALETTE = [['أحمر', '#e5415e'], ['برتقالي', '#ff8a3d'], ['أصفر', '#ffcf3f'], ['أخضر', '#4fb477'], ['فيروزي', '#35b6c9'], ['أزرق', '#3f6fd8'], ['بنفسجي', '#8f6be0'], ['وردي', '#ff9fc0'], ['بني', '#a8683f'], ['أسود', '#2b2350']];
const KNOWN = new Set(PALETTE.map(p => p[1]));

export default function colour(root, app) {
  let pic = PICTURES[0], colour = PALETTE[0][1], past = [];
  const paint = () => app.child.art[pic.id] || {};
  const save = next => app.set(patchChild(app.state, app.state.active, { art: { ...app.child.art, [pic.id]: next } }));
  const frame = h('div', { class: 'frame' });
  function draw() {
    frame.innerHTML = pic.svg;
    const p = paint();
    frame.querySelectorAll('[data-r]').forEach(el => { const v = p[el.dataset.r]; el.style.fill = KNOWN.has(v) ? v : '#fff'; });
    thumbs.forEach((t, i) => t.setAttribute('aria-pressed', String(PICTURES[i] === pic)));
  }
  const thumbs = PICTURES.map(p => h('button', { type: 'button', class: 'thumb', 'aria-label': p.name, svg: p.svg, onclick: () => { effect('tap'); pic = p; past = []; draw(); } }));
  thumbs.forEach(t => t.querySelectorAll('[data-r]').forEach(e => { e.style.fill = '#fff'; }));
  frame.addEventListener('pointerdown', e => {
    const r = e.target.closest?.('[data-r]')?.dataset.r; if (!r) return;
    past.push(paint()); const next = { ...paint() }; if (colour) next[r] = colour; else delete next[r];
    effect('pop'); save(next); draw();
  });
  const pots = [...PALETTE, ['ممحاة', null]].map(([name, v]) => h('button', { type: 'button', class: v ? 'pot' : 'pot eraser', style: v ? `--c:${v}` : null, 'aria-label': name, 'aria-pressed': String(v === colour), svg: v ? '' : icon.eraser,
    onclick: e => { colour = v; effect('tap'); pots.forEach(p => p.setAttribute('aria-pressed', String(p === e.currentTarget))); } }));
  root.append(h('header', { class: 'bar' }, button('round', 'خروج', icon.close, () => app.go('map')), h('h1', {}, 'هيّا نلوّن'), h('span', { class: 'gap' }),
    button('round', 'تراجُع', icon.undo, () => { if (past.length) { save(past.pop()); draw(); } }),
    button('round', 'ورقة جديدة', icon.clear, () => { past.push(paint()); save({}); draw(); })),
    h('section', { class: 'stage' }, h('div', { class: 'thumbs' }, thumbs), frame, h('div', { class: 'pots' }, pots)));
  draw(); holdStill(frame);
}
