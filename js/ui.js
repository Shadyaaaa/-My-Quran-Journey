import { effect } from './audio.js';

/** Small element builder. Strings become text, never markup. */
export function h(tag, props = {}, ...kids) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (v == null || v === false) continue;
    if (k === 'svg') e.innerHTML = v;           // only for drawings defined in this project
    else if (k === 'style') e.style.cssText = v;
    else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else e.setAttribute(k, v === true ? '' : v);
  }
  e.append(...kids.flat().filter(k => k != null && k !== false));
  return e;
}
export const wait = ms => new Promise(r => setTimeout(r, ms));
export const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

const I = (body, extra = '') => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" ${extra}>${body}</svg>`;
export const icon = {
  close: I('<path d="M6 6l12 12M18 6L6 18"/>'),
  next: I('<path d="M19 12H5M11 6l-6 6 6 6"/>'),
  back: I('<path d="M5 12h14M13 6l6 6-6 6"/>'),
  sound: I('<path d="M4 9.5v5h3.5L12 18.5v-13L7.500 9.500z" fill="currentColor"/><path d="M15.500 9a4 4 0 010 6M18 6.500a8 8 0 010 11"/>'),
  play: I('<path d="M17 5v14L6 12z" fill="currentColor"/>'),
  pause: I('<path d="M8 5v14M16 5v14" stroke-width="4"/>'),
  repeat: I('<path d="M17 3l3 3-3 3M20 6H9a5 5 0 00-5 5M7 21l-3-3 3-3M4 18h11a5 5 0 005-5"/>'),
  undo: I('<path d="M15 6l5 5-5 5M20 11H9a5 5 0 000 10h2"/>'),
  clear: I('<path d="M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13"/>'),
  lock: I('<rect x="5" y="11" width="14" height="9" rx="2.500" fill="currentColor"/><path d="M8 11V8a4 4 0 018 0v3"/>'),
  parents: I('<circle cx="9" cy="8" r="3.500"/><path d="M3 20c0-4 2.500-6 6-6s6 2 6 6"/><circle cx="17.500" cy="11" r="2.300"/><path d="M17 15.500c2.700 0 4 1.500 4 4.500"/>'),
  plus: I('<path d="M12 5v14M5 12h14"/>'),
  check: I('<path d="M5 13l4.500 4.500L19 7"/>'),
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

/** الهدهد, the guide. Drawn for this app with soft light, to match the 3D pictures. */
let birds = 0;
export function hudhud() {
  const k = `h${++birds}`, u = n => `url(#${k}${n})`;
  const grad = (id, a, b, cx = 35, cy = 25) => `<radialGradient id="${k}${id}" cx="${cx}%" cy="${cy}%" r="85%"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></radialGradient>`;
  const feather = (a, i) => `<g transform="rotate(${a} 112 78)"><path d="M112 82C98 58 98 34 112 14c14 20 14 44 0 68z" fill="${u('f')}"/><path d="M103 34c1-8 5-15 9-20 4 5 8 12 9 20-5 5-13 5-18 0z" fill="${u('d')}"/></g>`;
  return `<svg viewBox="0 0 240 262" aria-hidden="true"><defs>${grad('b', '#ffc48a', '#e2743a')}${grad('f', '#ffc68f', '#ea8446', 50, 90)}${grad('d', '#5b4c94', '#231b45')}${grad('t', '#fff1da', '#ffcf9c', 40, 20)}${grad('e', '#5a4a9a', '#1a1338', 40, 30)}${grad('k', '#7d6cb4', '#3a2f66', 30, 10)}</defs>
<ellipse cx="126" cy="252" rx="62" ry="8" fill="#2b2350" opacity=".16"/>
<g class="crest">${[-40, -20, 0, 20, 40, 60].map(feather).join('')}</g>
<path d="M186 184c24 10 40 28 46 52-24 2-46-6-62-24z" fill="${u('d')}"/><path d="M197 199l20 22M185 206l17 19" stroke="#fff6e6" stroke-width="7" stroke-linecap="round"/>
<path d="M112 238v14m0 0l-11 4m11-4l11 4M142 238v14m0 0l-11 4m11-4l11 4" stroke="#4b3f73" stroke-width="6" stroke-linecap="round" fill="none"/>
<path d="M126 128c42 0 72 26 72 62 0 34-30 54-70 54s-66-24-66-58c0-32 24-58 64-58z" fill="${u('b')}"/>
<path d="M72 164c-14 38 6 74 54 80 6-8 6-26-4-46-8-18-28-34-50-34z" fill="${u('t')}"/>
<circle cx="112" cy="104" r="50" fill="${u('b')}"/>
<path d="M72 98c-8 22 4 46 30 54 14 2 26-4 28-12-22 0-42-14-58-42z" fill="${u('t')}" opacity=".85"/>
<g class="beak"><path d="M68 100C44 98 22 108 6 130c22-10 42-12 64-8 6-6 6-16-2-22z" fill="${u('k')}"/><path class="jaw" d="M70 116c-18-1-34 3-48 14 18-3 34-2 48 1 4-4 4-11 0-15z" fill="#2d2454"/></g>
<g class="eye"><ellipse cx="102" cy="98" rx="17" ry="19" fill="#fff"/><ellipse cx="98" cy="100" rx="12" ry="14" fill="${u('e')}"/><circle cx="94" cy="94" r="4.500" fill="#fff"/><circle cx="102" cy="106" r="2" fill="#fff" opacity=".8"/></g>
<ellipse cx="124" cy="124" rx="12" ry="7" fill="#ff6f7d" opacity=".4"/>
<g class="wing"><path d="M142 150c34-6 62 14 64 50-10 18-36 26-56 14-20-12-24-42-8-64z" fill="${u('d')}"/><path d="M149 166c18-1 36 7 48 22M147 184c14 0 30 7 42 19M149 201c9 1 19 5 27 12" stroke="#fff6e6" stroke-width="8" stroke-linecap="round" fill="none"/></g></svg>`;
}

/** The guide with a speech bubble. `tell` shows and speaks a line. */
export function guide(say) {
  const text = h('p', { 'aria-live': 'polite' });
  const bird = h('button', { class: 'bird', type: 'button', 'aria-label': 'لنسمع الهدهد مرة أخرى', svg: hudhud() });
  const el = h('div', { class: 'guide' }, h('div', { class: 'bubble' }, text), bird);
  let last = null, turn = 0;
  async function tell(show, speak = show) {
    last = [show, speak]; text.textContent = show; const mine = ++turn;
    bird.classList.add('talk');
    const r = await say(speak);
    if (mine === turn) bird.classList.remove('talk');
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
