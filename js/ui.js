import { effect } from './audio.js';
import { lines, label, put, FRIEND } from './i18n.js';
export { put };

/** Small element builder. Strings become text, never markup. */
export function h(tag, props = {}, ...kids) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (v == null || v === false) continue;
    if (k === 'svg') e.innerHTML = v;           // only for drawings defined in this project
    else if (k === 'style') e.style.cssText = v;
    else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else e.setAttribute(k, v === true ? '' : k === 'aria-label' || k === 'alt' ? label(v) : v);
  }
  e.append(...kids.flat(2).filter(k => k != null && k !== false).flatMap(lines));
  return e;
}
export const wait = ms => new Promise(r => setTimeout(r, ms));
export const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

const I = (body, extra = '') => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" ${extra}>${body}</svg>`;
export const icon = {
  close: I('<path d="M6 6l12 12M18 6L6 18"/>'),
  next: I('<path d="M19 12H5M11 6l-6 6 6 6"/>'),
  back: I('<path d="M5 12h14M13 6l6 6-6 6"/>'),
  sound: I('<path d="M4 9.5v5h3.5L12 18.5v-13L7.500 9.500z" fill="currentColor"/><path d="M15.5 9a4 4 0 010 6M18 6.500a8 8 0 010 11"/>'),
  play: I('<path d="M17 5v14L6 12z" fill="currentColor"/>'),
  pause: I('<path d="M8 5v14M16 5v14" stroke-width="4"/>'),
  repeat: I('<path d="M17 3l3 3-3 3M20 6H9a5 5 0 00-5 5M7 21l-3-3 3-3M4 18h11a5 5 0 005-5"/>'),
  undo: I('<path d="M15 6l5 5-5 5M20 11H9a5 5 0 000 10h2"/>'),
  clear: I('<path d="M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13"/>'),
  lock: I('<rect x="5" y="11" width="14" height="9" rx="2.500" fill="currentColor"/><path d="M8 11V8a4 4 0 018 0v3"/>'),
  parents: I('<circle cx="9" cy="8" r="3.500"/><path d="M3 20c0-4 2.500-6 6-6s6 2 6 6"/><circle cx="17.500" cy="11" r="2.300"/><path d="M17 15.5c2.700 0 4 1.500 4 4.500"/>'),
  plus: I('<path d="M12 5v14M5 12h14"/>'),
  check: I('<path d="M5 13l4.500 4.500L19 7"/>'),
  mic: I('<rect x="9" y="3" width="6" height="11" rx="3" fill="currentColor"/><path d="M5.5 11.5a6.5 6.5 0 0013 0M12 18v3"/>'),
  games: I('<rect x="3" y="7" width="18" height="11" rx="5.5"/><path d="M8 10.5v4M6 12.5h4M15.5 11.200v.1M17.8 13.6v.1" stroke-width="2.600"/>'),
  gear: I('<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2.6"/><circle cx="9" cy="17" r="2.6"/>'),
  eraser: I('<path d="M14 5l5 5-9 9H6l-3-3zM9 10l5 5"/>'),
};
export const STAR = '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M24 4.500l5.900 12.200 13.400 1.800-9.800 9.300 2.400 13.300L24 34.600 12.100 41.100l2.400-13.300-9.800-9.300 13.400-1.800z" fill="var(--star,#ffb627)" stroke="var(--star-edge,#d98200)" stroke-width="2.500" stroke-linejoin="round"/></svg>';
export const stars = n => h('span', { class: 'stars', role: 'img', 'aria-label': `${n} من ٣ نجوم` },
  [1, 2, 3].map(i => h('i', { class: i <= n ? 'on' : '', svg: STAR })));

export function button(cls, label, svg, onclick, text) {
  return h('button', { class: `btn ${cls}`, type: 'button', 'aria-label': text ? null : label, onclick: e => { effect('tap'); onclick(e); } },
    svg && h('span', { class: 'ico', svg }), text && h('span', {}, text));
}

/** The companion: a girl or a boy, like the child. Pictures made for this app. */
let who = 'boy';
export const setCompanion = g => { who = g === 'girl' ? 'girl' : 'boy'; };
export const companionName = () => FRIEND[who][0];
const POSES = ['calm', 'talk', 'wave', 'cheer', 'think', 'point'];
export function kid(kind = who, pose = 'calm') {
  const el = h('span', { class: `kid-pic ${kind}`, 'data-pose': pose }, POSES.map(p => h('img', { src: `assets/kids/${kind}-${p}.webp`, class: p, alt: '', draggable: 'false' })));
  return el;
}
/** The companion with a speech bubble. `tell` shows and speaks a line, in a mood: calm, wave, cheer, think or point. */
export function guide(say) {
  const text = h('p', { 'aria-live': 'polite' }), body = kid();
  const bird = h('button', { class: 'bird', type: 'button', 'aria-label': 'لنسمع الرفيق مرة أخرى' }, body);
  const el = h('div', { class: 'guide' }, h('div', { class: 'bubble' }, text), bird);
  let last = null, turn = 0;
  async function tell(show, speak = show, mood = 'calm') {
    last = [show, speak, mood]; put(text, show); const mine = ++turn;
    body.dataset.pose = mood; bird.classList.add('talk');
    const [r] = await Promise.all([say(speak), wait(mood === 'calm' ? 900 : 1600)]);
    if (mine === turn) { bird.classList.remove('talk'); body.dataset.pose = 'calm'; }
    return r;
  }
  bird.addEventListener('click', () => last && tell(...last));
  return { el, tell };
}

/** The land behind an activity: sky, drifting clouds, soft hills and a few 3D things. */
const LANDS = {
  letters: { things: [['tree', 'l1'], ['sunflower', 'l2'], ['mushroom', 'r2'], ['tree', 'r1']], light: 'sun' },
  harakat: { things: [['tree', 'l1'], ['mushroom', 'l2'], ['rose', 'r2'], ['house', 'r1']], light: 'sun' },
  words: { things: [['cactus', 'l1'], ['cactus', 'r2'], ['palm_tree', 'r1'], ['palm_tree', 'l3']], light: 'sun' },
  quran: { things: [['palm_tree', 'l1'], ['mosque', 'r1']], light: 'crescent_moon' },
  english: { things: [['tree', 'l1'], ['house', 'r1'], ['mushroom', 'l2'], ['sunflower', 'r2']], light: 'sun' },
};
export function land(kind) {
  const l = LANDS[kind];
  return h('div', { class: `land ${kind}`, 'aria-hidden': 'true' }, h('img', { class: 'light', src: `assets/pics/${l.light}.webp`, alt: '' }),
    [1, 2, 3].map(i => h('img', { class: `drift d${i}`, src: 'assets/pics/cloud.webp', alt: '' })),
    h('div', { class: 'hills', svg: '<svg viewBox="0 0 1200 300" preserveAspectRatio="none"><path class="far" d="M0 150C180 60 330 70 520 130S900 60 1200 120V300H0z"/><path class="mid" d="M0 210C220 120 420 150 640 190S1000 130 1200 190V300H0z"/><path class="near" d="M0 262C260 190 520 222 760 240S1080 210 1200 236V300H0z"/></svg>' }),
    l.things.map(([p, at]) => h('img', { class: `thing ${at}`, src: `assets/pics/${p}.webp`, alt: '' })));
}

export function confetti(host) {
  if (calm()) return;
  const colors = ['#ffb627', '#e5415e', '#3fa66a', '#2fa8c9', '#fffaf0'];
  for (let i = 0; i < 36; i++) {
    const c = h('i', { class: 'confetti', style: `left:${Math.random() * 100}%;background:${colors[i % 5]}` });
    host.append(c);
    c.animate([{ transform: 'translateY(-20px) rotate(0)', opacity: 1 }, { transform: `translate(${Math.random() * 120 - 60}px,${innerHeight * .9}px) rotate(${Math.random() * 900}deg)`, opacity: .2 }],
      { duration: 1800 + Math.random() * 1200, delay: Math.random() * 300, easing: 'cubic-bezier(.2,.6,.4,1)', fill: 'both' }).onfinish = () => c.remove();
  }
}

// The letter or word being spoken lights up exactly while it is heard.
document.addEventListener?.('line', e => document.querySelectorAll('[data-says]').forEach(x => x.classList.toggle('said', !!e.detail && x.dataset.says.split('|').includes(e.detail))));
