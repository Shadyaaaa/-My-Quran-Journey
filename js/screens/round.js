// The balloon round, used inside lessons and as a game of its own.
import { shuffle } from '../content.js';
import { effect } from '../audio.js';
import { h, calm } from '../ui.js';

export const COLORS = [['#ff7d92', '#e5415e'], ['#6fd0ea', '#2191b5'], ['#ffd25e', '#e09600'], ['#86d79a', '#3a9c61'], ['#b7a2f2', '#7a5fd0']];
export const shape = ([a, b]) => `<svg viewBox="0 0 120 190" aria-hidden="true"><path d="M60 142q-8 22 2 46" stroke="#2b2350" stroke-width="2.500" fill="none" opacity=".5"/><path d="M60 6c32 0 52 24 52 56 0 38-30 72-52 78C38 134 8 100 8 62 8 30 28 6 60 6z" fill="${a}"/><path d="M60 140c22-6 52-40 52-78 0-14-4-27-11-36 2 50-22 90-64 100 8 7 16 12 23 14z" fill="${b}"/><path d="M60 138l-9 13h18z" fill="${b}"/><ellipse cx="36" cy="38" rx="9" ry="15" transform="rotate(28 36 38)" fill="#fff" opacity=".75"/></svg>`;

export function balloonRound(host, { target, others, goal = 5, onPop, onMiss, onDone }) {
  const sky = h('div', { class: 'sky' }); host.append(sky);
  let popped = 0, over = false, n = 0, lane = 0, timer, bag = [];
  const next = () => { if (!bag.length) bag = shuffle([target, target, ...shuffle(others).slice(0, 3)]); return bag.pop(); };
  function spawn() {
    if (over || document.hidden || sky.childElementCount > 7) return;
    const char = next(); lane = (lane + 2) % 5;
    const b = h('button', { type: 'button', class: 'balloon', 'aria-label': `بالون ${char}`, style: `left:${8 + lane * 18 + Math.random() * 4}%`, svg: shape(COLORS[n++ % 5]) });
    b.append(h('b', {}, char));
    let gone = false;
    const still = calm(), top = sky.clientHeight;
    const rise = b.animate(still ? [{ transform: `translateY(${-top * (.35 + (n % 3) * .2)}px)`, opacity: 0 }, { transform: `translateY(${-top * (.35 + (n % 3) * .2)}px)`, opacity: 1, offset: .05 }, { transform: `translateY(${-top * (.35 + (n % 3) * .2)}px)`, opacity: 1 }]
      : [{ transform: 'translateY(100%) rotate(-3deg)' }, { transform: `translateY(${-top / 2}px) rotate(3deg)` }, { transform: `translateY(${-top - 40}px) rotate(-3deg)` }], { duration: still ? 7000 : 9500, fill: 'both' });
    rise.onfinish = () => b.remove();
    // pointerdown, because small fingers often slide before lifting; click covers keyboards.
    const hit = e => {
      e.preventDefault(); if (gone || over) return;
      if (char !== target) { effect('soft'); b.classList.add('no'); setTimeout(() => b.classList.remove('no'), 400); onMiss?.(char); return; }
      gone = true; popped++; effect('pop'); rise.pause(); b.classList.add('popped'); setTimeout(() => b.remove(), 180);
      onPop?.(popped); if (popped >= goal) { over = true; clearInterval(timer); setTimeout(onDone, 650); }
    };
    b.addEventListener('pointerdown', hit); b.addEventListener('click', e => { if (e.detail === 0) hit(e); });
    sky.append(b);
  }
  spawn(); setTimeout(spawn, 350); timer = setInterval(spawn, 1150);
  return () => { over = true; clearInterval(timer); sky.remove(); };
}
