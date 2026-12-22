// When the child pauses, a hand shows what to touch next and the companion points and says the line again.
// It never points at an answer unless the lesson has already marked it as a hint.
import { h } from './ui.js';

const NEXT = ['.tray:not([hidden]) button', '.next:not([hidden])', '.done .primary', 'div.again .primary', '.finish:not([hidden]) .primary', '.tile.hint', '.card.hint', '.area.on.find-hint', '.answer',
  '.chest:not(.open)', '.meet .card:not(.yes)', '.together .mic:not([hidden]):not(.off)', '.together .primary', '.reciting .mic:not([hidden]):not(.off)', '.tracer .start', '.choose .listen', '.hear .listen', '.ayah .listen', '.flip:not(.up)', '.panel .primary', '.controls > .primary:not([hidden])', '.stop.current'];
const FIRST = 3500, AGAIN = 9000;
const OFF = /screen-(welcome|account|parents|voices|colour|album|board)/;

export function startHelper(root) {
  const hand = h('div', { class: 'hand', hidden: true, 'aria-hidden': 'true', svg: '<svg viewBox="0 0 64 72"><path d="M24 34V11a6 6 0 0112 0v20l15 4c5 1.400 8 5 7.400 10l-2 13c-1 7-6 11-13 11H31c-5 0-8-2-11-6L7 47c-3-4 2-10 7-7z" fill="#ffd9b8" stroke="#2b2350" stroke-width="3.500" stroke-linejoin="round"/></svg>'.replace('1.400', '1.4').replace('7.400', '7.4').replace('3.500', '3.5') });
  document.body.append(hand);
  let timer = null, shown = 0;
  const visible = e => { const r = e.getBoundingClientRect(); return r.width > 0 && r.right > 0 && r.left < innerWidth && r.bottom > 0 && r.top < innerHeight && e.checkVisibility?.({ visibilityProperty: true }) !== false; };
  const busy = () => root.dataset.quiet || root.querySelector('.bird.talk') || root.querySelector('.mic.on') || root.querySelector('.circle:not([data-turn=rest])');
  function hide() { hand.hidden = true; clearTimeout(timer); }
  function wait(ms) { clearTimeout(timer); timer = setTimeout(show, ms); }
  function show() {
    if (document.hidden || OFF.test(root.className)) return wait(FIRST);
    if (busy()) { hand.hidden = true; return wait(800); }
    const target = NEXT.map(s => [...root.querySelectorAll(s)].find(visible)).find(Boolean);
    if (!target) { hand.hidden = true; return wait(1500); }
    const r = target.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height * (r.height > 120 ? .6 : .62);
    hand.style.transform = `translate(${Math.min(innerWidth - 60, Math.max(4, x - 18))}px, ${Math.min(innerHeight - 74, y)}px)`; hand.hidden = false;
    const kid = root.querySelector('.guide .kid-pic'); if (kid && kid.dataset.pose === 'calm') { kid.dataset.pose = 'point'; setTimeout(() => { if (kid.dataset.pose === 'point') kid.dataset.pose = 'calm'; }, 2600); }
    if (++shown % 2 === 0 && shown < 7) { hand.hidden = false; root.querySelector('.guide .bird')?.click(); } // says it again, a few times at most
    wait(AGAIN);
  }
  addEventListener('pointerdown', e => { if (e.isTrusted === false) return; shown = 0; hide(); wait(FIRST); }, true);
  addEventListener('scroll', () => { hand.hidden = true; }, true);
  new MutationObserver(m => { if (m.some(x => x.target === root)) { shown = 0; hide(); wait(FIRST); } }).observe(root, { childList: true });
  wait(FIRST);
}
