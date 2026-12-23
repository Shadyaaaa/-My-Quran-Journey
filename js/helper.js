// When the child pauses, a hand shows what to touch next and the companion points and says the line again.
// It never points at an answer unless the lesson has already marked it as a hint.
import { h } from './ui.js';

const NEXT = ['.tray:not([hidden]) button', '.next:not([hidden])', '.done .primary', 'div.again .primary', '.finish:not([hidden]) .primary', '.tile.hint', '.card.hint', '.area.on.find-hint', '.answer',
  '.chest:not(.open)', '.meet .card:not(.yes)', '.together .mic:not([hidden]):not(.off)', '.together .primary', '.reciting .mic:not([hidden]):not(.off)', '.tracer .start', '.choose .listen', '.hear .listen', '.ayah .listen', '.flip:not(.up)', '.panel .primary', '.controls > .primary:not([hidden])', '.stop.current'];
const FIRST = 3500, AGAIN = 9000; // for a child who needs the usual help; `pace()` stretches or shortens both, and 0 turns the hand off
const OFF = /screen-(welcome|account|parents|voices|colour|album|board|slice|rest|fly|snake|run|arcade|surahs)/;

export function startHelper(root, pace) {
  const hand = h('div', { class: 'hand', hidden: true, 'aria-hidden': 'true' }, h('img', { src: 'assets/pics/pointer.webp', alt: '' })), ring = h('div', { class: 'hand-ring', hidden: true, 'aria-hidden': 'true' });
  document.body.append(ring, hand);
  let timer = null, shown = 0;
  const visible = e => { const r = e.getBoundingClientRect(); return r.width > 0 && r.right > 0 && r.left < innerWidth && r.bottom > 0 && r.top < innerHeight && e.checkVisibility?.({ visibilityProperty: true }) !== false; };
  const busy = () => root.dataset.quiet || root.querySelector('.bird.talk') || root.querySelector('.mic.on') || root.querySelector('.circle:not([data-turn=rest])');
  /** Puts the fingertip on the edge of the target, on the side where the hand covers the least. */
  function place(target) {
    const r = target.getBoundingClientRect(), W = 54, H = 60, T = 20, inset = Math.min(10, r.height * .15), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    const spots = [[cx, r.bottom - inset, 0], [r.right - r.width * .15, r.bottom - inset, 0], [r.left + r.width * .15, r.bottom - inset, 0], [r.right - inset, cy, -90], [r.left + inset, cy, 90], [cx, r.top + inset, 180]].map(([x, y, a]) => ({ x, y, a, box: a === 0 ? [x - T, y, x + W - T, y + H] : a === -90 ? [x, y - W + T, x + H, y + T] : a === 90 ? [x - H, y - T, x, y + W - T] : [x - W + T, y - H, x + T, y] }));
    const others = [...root.querySelectorAll('button, p, h1, h2, input, .read, .bubble, .big-letter, .word, .page, .turn, .mic-text')].filter(e => e !== target && !target.contains(e) && !e.contains(target) && visible(e)).map(e => e.getBoundingClientRect());
    const inner = [...target.querySelectorAll('span:not(.ico), b, small')].map(e => e.getBoundingClientRect());
    const over = ([l, t, R, B], o) => Math.max(0, Math.min(R, o.right) - Math.max(l, o.left)) * Math.max(0, Math.min(B, o.bottom) - Math.max(t, o.top));
    const cost = s => [...others, ...inner].reduce((n, o) => n + over(s.box, o), 0) + (s.box[0] < 0 || s.box[2] > innerWidth || s.box[1] < 0 || s.box[3] > innerHeight ? 5000 : 0);
    const best = spots.reduce((a, b) => cost(b) < cost(a) - 1 ? b : a);
    hand.style.transform = `translate(${best.x}px, ${best.y}px) rotate(${best.a}deg)`; hand.hidden = false;
    ring.style.cssText = `left:${r.left - 5}px;top:${r.top - 5}px;width:${r.width + 10}px;height:${r.height + 10}px;border-radius:${Math.min(r.height / 2 + 5, (parseFloat(getComputedStyle(target).borderTopLeftRadius) || 16) + 5)}px`; ring.hidden = false;
  }
  const away = () => { hand.hidden = ring.hidden = true; };
  function hide() { away(); clearTimeout(timer); }
  function wait(ms) { clearTimeout(timer); timer = setTimeout(show, ms); }
  function show() {
    if (document.hidden || OFF.test(root.className) || !pace()) { away(); return wait(FIRST); }
    if (busy()) { away(); return wait(800); }
    const target = NEXT.map(s => [...root.querySelectorAll(s)].find(visible)).find(Boolean);
    if (!target) { away(); return wait(1500); }
    place(target);
    const kid = root.querySelector('.guide .kid-pic'); if (kid && kid.dataset.pose === 'calm') { kid.dataset.pose = 'point'; setTimeout(() => { if (kid.dataset.pose === 'point') kid.dataset.pose = 'calm'; }, 2600); }
    if (++shown % 2 === 0 && shown < 7) { root.querySelector('.guide .bird')?.click(); } // says it again, a few times at most
    wait(AGAIN * pace());
  }
  addEventListener('pointerdown', e => { if (e.isTrusted === false) return; shown = 0; hide(); wait(FIRST * (pace() || 1)); }, true);
  addEventListener('scroll', () => { away(); }, true);
  new MutationObserver(m => { if (m.some(x => x.target === root)) { shown = 0; hide(); wait(FIRST * (pace() || 1)); } }).observe(root, { childList: true });
  wait(FIRST);
}
