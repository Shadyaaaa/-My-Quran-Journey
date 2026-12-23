// The small engine under the fun games: a sharp canvas, steady time, a pause when the page is hidden, hearts and a score.
import { h, button, icon, kid, calm, put } from './ui.js';
import { effect } from './audio.js';
import { holdStill } from './still.js';
import { pic, arabicDigits } from './content.js';
import { PRICE, balance, spend, patchChild } from './progress.js';

const images = new Map();
export const picture = name => { if (!images.has(name)) { const i = new Image(); i.src = pic(name); images.set(name, i); } return images.get(name); };
export const coin = '<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="21" r="17" fill="#c9780f"/><circle cx="20" cy="19" r="17" fill="#ffc53d"/><circle cx="20" cy="19" r="12.500" fill="none" stroke="#e59a12" stroke-width="2.500"/><path d="M20 10l2.700 5.600 6.100.8-4.500 4.200 1.200 6.100-5.500-3-5.500 3 1.200-6.100-4.500-4.200 6.100-.8z" fill="#fff3c9"/></svg>'.replace(/(\d\.\d)00/g, '$1');
/** `make({ w, h, easy })` returns { step(dt), draw(ctx), press(point), swipe(dir), key(name) }. It calls hit() and gain(n). */
export function playground(root, app, { id, title, how, make }) {
  const canvas = h('canvas', { class: 'play-canvas', role: 'img', 'aria-label': title }), ctx = canvas.getContext('2d'), stage = h('section', { class: 'play-stage' }, canvas);
  const score = h('b', { class: 'score' }), lives = h('div', { class: 'hearts', 'aria-hidden': 'true' }), purse = h('span', { class: 'purse' }), panel = h('div', { class: 'play-panel' });
  let game = null, on = false, frame = 0, last = 0, points = 0, left = 3, size = { w: 0, h: 0 }, safe = 0, alive = true;
  const HEART = '<svg viewBox="0 0 32 30" aria-hidden="true"><path d="M16 28C6 20 2 15 2 9a7 7 0 0114-3 7 7 0 0114 3c0 6-4 11-14 19z" fill="currentColor" stroke="#fffdf6" stroke-width="2.5"/></svg>';
  const show = () => { score.textContent = arabicDigits(points); lives.replaceChildren(...[0, 1, 2].map(i => h('i', { class: i < left ? '' : 'gone', svg: HEART }))); purse.replaceChildren(h('span', { class: 'ico', svg: coin }), h('b', {}, arabicDigits(balance(app.child)))); };
  function fit() { const r = stage.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1); size = { w: r.width, h: r.height }; canvas.width = r.width * d; canvas.height = r.height * d; ctx.setTransform(d, 0, 0, d, 0, 0); }
  const best = () => app.child.best?.[id] ?? 0;
  function ready(ended) {
    on = false; cancelAnimationFrame(frame); const can = balance(app.child) >= PRICE;
    if (ended && points > best()) { app.set(patchChild(app.state, app.child.id, { best: { ...app.child.best, [id]: points } })); effect('win'); }
    panel.replaceChildren(...[kid(undefined, ended ? 'cheer' : 'wave'), h('h2', {}, ended ? `النتيجة: ${arabicDigits(points)}` : title), h('p', {}, ended ? `أفضل نتيجة: ${arabicDigits(best())}` : how),
      can ? button('primary wide', '', icon.play, begin, `نلعب بـ ${arabicDigits(PRICE)} نقاط`) : h('p', { class: 'need' }, `نحتاج ${arabicDigits(PRICE)} نقاط. هيّا نُكمل درسًا لنجمعها!`),
      button(can ? '' : 'primary', '', icon.next, () => app.go('map'), 'إلى الدروس')]); panel.hidden = false; show();
  }
  function begin() {
    if (balance(app.child) < PRICE) return ready(false);
    app.set(spend(app.state, app.child.id, PRICE)); points = 0; left = 3; safe = 0; panel.hidden = true; fit(); show(); effect('good');
    game = make({ ...size, easy: (app.child.age ?? 6) <= 5 ? 2 : (app.child.age ?? 6) <= 8 ? 1 : 0, calm: calm(), gain(n) { points += n; effect('pop'); show(); }, hit() { if (safe > 0 || !on) return false; left--; safe = 1.6; effect('soft'); show(); if (left <= 0) ready(true); return true; }, get safe() { return safe > 0; } });
    on = true; last = performance.now(); frame = requestAnimationFrame(tick);
  }
  function tick(now) {
    if (!on || !alive) return; frame = requestAnimationFrame(tick); let dt = (now - last) / 1000; last = now; if (dt > .25) return; // came back from another app
    safe = Math.max(0, safe - dt); while (dt > 0 && on) { const d = Math.min(dt, 1 / 60); game.step(d); dt -= d; }
    ctx.clearRect(0, 0, size.w, size.h); game.draw(ctx);
  }
  let from = null;
  const at = e => { const r = canvas.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
  canvas.addEventListener('pointerdown', e => { e.preventDefault(); from = at(e); if (on) game.press?.(from); });
  canvas.addEventListener('pointermove', e => { if (!from || !on || !game.swipe) return; const p = at(e), dx = p.x - from.x, dy = p.y - from.y; if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) return; game.swipe(Math.abs(dx) > Math.abs(dy) ? dx > 0 ? 'right' : 'left' : dy > 0 ? 'down' : 'up'); from = p; });
  for (const t of ['pointerup', 'pointercancel', 'pointerleave']) canvas.addEventListener(t, () => { from = null; });
  const keys = e => { const k = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right' }[e.key]; if (!on || (!k && e.key !== ' ')) return; e.preventDefault(); if (k) game.swipe?.(k); if (e.key === ' ' || k === 'up') game.press?.({}); };
  const resized = () => { if (!on) fit(); };
  addEventListener('keydown', keys); addEventListener('resize', resized); holdStill(stage);
  root.append(stage, h('header', { class: 'bar play-bar' }, button('round', 'خروج', icon.close, () => app.go('arcade')), score, lives, h('span', { class: 'gap' }), purse), panel);
  fit(); ready(false);
  return () => { alive = on = false; cancelAnimationFrame(frame); removeEventListener('keydown', keys); removeEventListener('resize', resized); };
}
/** Soft sky, sun and hills behind every game. Everything moves from left to right, the way we read. */
export function scenery(ctx, w, hh, t, [sky, low, far, near]) {
  const g = ctx.createLinearGradient(0, 0, 0, hh); g.addColorStop(0, sky); g.addColorStop(1, low); ctx.fillStyle = g; ctx.fillRect(0, 0, w, hh);
  const cloud = picture('cloud'); if (cloud.complete && cloud.naturalWidth) for (let i = 0; i < 4; i++) { const s = 90 + i % 2 * 40, x = ((i * .31 * w + t * (8 + i * 3)) % (w + s * 2)) - s; ctx.drawImage(cloud, x, hh * (.08 + i % 3 * .12), s, s); }
  for (const [c, k, y, a] of [[far, 14, .8, 26], [near, 34, .88, 18]]) { ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(0, hh); for (let x = 0; x <= w + 12; x += 12) ctx.lineTo(x, hh * y + Math.sin((x - t * k) / 90) * a); ctx.lineTo(w, hh); ctx.fill(); }
}
