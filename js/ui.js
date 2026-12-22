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
  eraser: I('<path d="M14 5l5 5-9 9H6l-3-3zM9 10l5 5"/>'),
};
export const STAR = '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M24 4.500l5.900 12.200 13.400 1.800-9.800 9.300 2.400 13.300L24 34.600 12.100 41.100l2.400-13.300-9.800-9.300 13.400-1.800z" fill="var(--star,#ffb627)" stroke="var(--star-edge,#d98200)" stroke-width="2.500" stroke-linejoin="round"/></svg>';
export const stars = n => h('span', { class: 'stars', role: 'img', 'aria-label': `${n} من ٣ نجوم` },
  [1, 2, 3].map(i => h('i', { class: i <= n ? 'on' : '', svg: STAR })));

export function button(cls, label, svg, onclick, text) {
  return h('button', { class: `btn ${cls}`, type: 'button', 'aria-label': text ? null : label, onclick: e => { effect('tap'); onclick(e); } },
    svg && h('span', { class: 'ico', svg }), text && h('span', {}, text));
}

/** الهدهد, the guide. Drawn for this app. */
const feather = a => `<g transform="rotate(${a} 104 84)"><path d="M104 84C93 58 94 34 104 18c10 16 11 40 0 66z" fill="#f2a15f"/><path d="M98 34c1-7 3-12 6-16 3 4 5 9 6 16-4 3-8 3-12 0z" fill="#2b2350"/></g>`;
export const HUDHUD = `<svg viewBox="0 0 230 250" aria-hidden="true">
<g class="crest">${[-34, -14, 6, 26, 46, 66].map(feather).join('')}</g>
<path d="M176 176c22 14 36 32 42 54-22-2-42-12-58-30z" fill="#2b2350"/><path d="M188 192l18 22M178 199l14 18" stroke="#fffaf0" stroke-width="7" stroke-linecap="round"/>
<path d="M96 60c34-4 52 20 56 46 26 10 44 40 36 70-8 30-44 44-78 36-36-8-52-40-46-76 2-12 4-20 2-32-2-24 10-42 30-44z" fill="#ef9450"/>
<path d="M72 128c-8 44 10 76 46 82-22-20-30-46-26-78z" fill="#ffd3a3"/>
<g class="beak"><path d="M70 90C44 90 22 100 8 122c22-12 42-16 66-14z" fill="#4b3f73"/><path class="jaw" d="M74 104c-20-1-36 4-50 14 18-4 34-4 52-2z" fill="#2b2350"/></g>
<circle cx="98" cy="90" r="11" fill="#fffaf0"/><circle cx="95" cy="91" r="6.500" fill="#2b2350"/><circle cx="93" cy="88.500" r="2.200" fill="#fff"/>
<ellipse cx="106" cy="112" rx="10" ry="6" fill="#e5415e" opacity=".45"/>
<g class="wing"><path d="M128 126c32-4 60 18 60 52-10 16-34 22-52 12-18-10-22-42-8-64z" fill="#2b2350"/><path d="M134 142c18 0 34 8 46 22M132 160c14 1 28 7 40 18M134 177c9 2 18 5 26 11" stroke="#fffaf0" stroke-width="8" stroke-linecap="round" fill="none"/></g>
<path d="M112 210v26m0 0l-12 6m12-6l10 6M134 210v26m0 0l-12 6m12-6l10 6" stroke="#4b3f73" stroke-width="6" stroke-linecap="round" fill="none"/></svg>`;

/** The guide with a speech bubble. `tell` shows and speaks a line. */
export function guide(say) {
  const text = h('p', { 'aria-live': 'polite' });
  const bird = h('button', { class: 'bird', type: 'button', 'aria-label': 'أعِد الكلام', svg: HUDHUD });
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
