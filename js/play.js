// The small engine under the fun games: a sharp canvas, steady time, a pause when the page is hidden, hearts and a score.
import { h, button, icon, kid, calm, put, confetti, land } from './ui.js';
import { effect } from './audio.js';
import { label } from './i18n.js';
import { PLACES, sceneImage } from './scenes.js';
import { holdStill } from './still.js';
import { pic, arabicDigits } from './content.js';
import { PRICE, balance, takeRound, patchChild } from './progress.js';

const images = new Map();
export const picture = name => { if (!images.has(name)) { const i = new Image(); i.src = pic(name); images.set(name, i); } return images.get(name); };
export const coin = '<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="21" r="17" fill="#c9780f"/><circle cx="20" cy="19" r="17" fill="#ffc53d"/><circle cx="20" cy="19" r="12.500" fill="none" stroke="#e59a12" stroke-width="2.500"/><path d="M20 10l2.700 5.600 6.100.8-4.500 4.200 1.200 6.100-5.500-3-5.500 3 1.200-6.100-4.500-4.200 6.100-.8z" fill="#fff3c9"/></svg>'.replace(/(\d\.\d)00/g, '$1');
/** `make({ w, h, easy })` returns { step(dt), draw(ctx), press(point), swipe(dir), key(name) }. It calls hit() and gain(n). */
export function playground(root, app, { id, title, how, first = 'نلمس الشاشة لنبدأ', pad = false, make }) {
  const canvas = h('canvas', { class: 'play-canvas', role: 'img', 'aria-label': title }), ctx = canvas.getContext('2d'), stage = h('section', { class: 'play-stage' }, canvas);
  const score = h('b', { class: 'score' }), lives = h('div', { class: 'hearts', 'aria-hidden': 'true' }), purse = h('span', { class: 'purse' }), panel = h('div', { class: 'play-panel' }), prompt = h('p', { class: 'play-first', hidden: true }, first);
  const arrows = pad && h('div', { class: 'pad', role: 'group', 'aria-label': 'الأسهم' }, [['up', 'أعلى'], ['right', 'يمين'], ['left', 'يسار'], ['down', 'أسفل']].map(([d, name]) => h('button', { type: 'button', class: `pad-${d}`, 'aria-label': name, svg: '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M20 8l13 15a3 3 0 01-2.3 5H9.300a3 3 0 01-2.300-5z" fill="currentColor"/></svg>'.replace(/(\d\.\d)00/g, '$1'), onpointerdown: e => { e.preventDefault(); steer(d); }, onclick: e => { if (e.detail === 0) steer(d); } })));
  const steer = d => { if (on) { wake(); game.swipe?.(d); } }, wake = () => { if (!moving) { moving = true; prompt.hidden = true; } };
  let game = null, on = false, moving = false, frame = 0, last = 0, points = 0, left = 3, size = { w: 0, h: 0 }, safe = 0, alive = true;
  const HEART = '<svg viewBox="0 0 32 30" aria-hidden="true"><path d="M16 28C6 20 2 15 2 9a7 7 0 0114-3 7 7 0 0114 3c0 6-4 11-14 19z" fill="currentColor" stroke="#fffdf6" stroke-width="2.5"/></svg>';
  const show = () => { put(score, arabicDigits(points)); lives.replaceChildren(...[0, 1, 2].map(i => h('i', { class: i < left ? '' : 'gone', svg: HEART }))); purse.replaceChildren(h('span', { class: 'ico', svg: coin }), h('b', {}, arabicDigits(balance(app.child)))); };
  let pops = [], seen = 0;
  /** A small burst and the points, right where they were earned. */
  function cheer(dt) {
    for (const p of pops) { p.t += dt; const k = Math.min(1, p.t / .8), out = 1 - (1 - k) ** 3; ctx.save(); ctx.globalAlpha = 1 - k * k;
      if (!calm()) for (let i = 0; i < 7; i++) { const a = i * .9 + .3; ctx.fillStyle = ['#ffd25e', '#ff8fb3', '#7fd6ff', '#8fdc90'][i % 4]; ctx.beginPath(); ctx.arc(p.x + Math.cos(a) * 46 * out, p.y + Math.sin(a) * 46 * out, 5 * (1 - k) + 1.5, 0, 7); ctx.fill(); }
      ctx.font = '800 30px Baloo, sans-serif'; ctx.textAlign = 'center'; ctx.direction = 'ltr'; ctx.lineWidth = 7; ctx.lineJoin = 'round'; ctx.strokeStyle = '#2b2350'; ctx.fillStyle = '#ffd25e'; const t = `+${label(arabicDigits(p.n))}`; ctx.strokeText(t, p.x, p.y - 30 - 34 * out); ctx.fillText(t, p.x, p.y - 30 - 34 * out); ctx.restore(); }
    pops = pops.filter(p => p.t < .8);
  }
  function fit() { const r = stage.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1); size = { w: r.width, h: r.height }; canvas.width = r.width * d; canvas.height = r.height * d; ctx.setTransform(d, 0, 0, d, 0, 0); }
  const best = () => app.child.best?.[id] ?? 0;
  function ready(ended) {
    on = false; cancelAnimationFrame(frame); const rounds = app.child.rounds ?? 0, can = rounds > 0 || balance(app.child) >= PRICE;
    const record = ended && points > best() && points > 0;
    if (record) { confetti(root); app.set(patchChild(app.state, app.child.id, { best: { ...app.child.best, [id]: points } })); effect('win'); }
    panel.replaceChildren(...[kid(undefined, ended ? 'cheer' : 'wave'), h('h2', {}, record ? `رقم جديد: ${arabicDigits(points)}` : ended ? `النتيجة: ${arabicDigits(points)}` : title), h('p', {}, ended ? `أفضل نتيجة: ${arabicDigits(best())}` : how),
      can ? button('primary wide', '', icon.play, begin, rounds > 0 ? `نلعب! بقيت ${arabicDigits(rounds)} من ٣ جولات` : `٣ جولات بـ ${arabicDigits(PRICE)} نقاط`) : h('p', { class: 'need' }, `نحتاج ${arabicDigits(PRICE)} نقاط. هيّا نُكمل درسًا لنجمعها!`),
      button(can ? '' : 'primary', '', icon.next, () => app.go('map'), 'إلى الدروس')]); panel.hidden = false; show();
  }
  function begin() {
    const next = takeRound(app.state, app.child.id); if (!next) return ready(false);
    app.set(next); points = 0; pops = []; moving = false; prompt.hidden = false; left = 3; safe = 0; panel.hidden = true; fit(); show(); effect('good');
    game = make({ ...size, easy: (app.child.age ?? 6) <= 5 ? 2 : (app.child.age ?? 6) <= 8 ? 1 : 0, calm: calm(), gain(n, x = size.w / 2, y = size.h * .3) { points += n; pops.push({ n, x, y, t: 0 }); effect('pop'); show(); }, hit() { if (safe > 0 || !on) return false; left--; safe = 1.6; effect('soft'); show(); if (left <= 0) ready(true); return true; }, get safe() { return safe > 0; } }); game.draw(ctx);
    on = true; last = performance.now(); frame = requestAnimationFrame(tick);
  }
  function tick(now) {
    if (!on || !alive) return; frame = requestAnimationFrame(tick); let dt = (now - last) / 1000; last = now; if (dt > .25) return; // came back from another app
    safe = Math.max(0, safe - dt); while (moving && dt > 0 && on) { const d = Math.min(dt, 1 / 60); game.step(d); dt -= d; }
    ctx.clearRect(0, 0, size.w, size.h); game.draw(ctx); cheer(Math.min(.05, (now - seen) / 1000)); seen = now;
  }
  let from = null;
  const at = e => { const r = canvas.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
  canvas.addEventListener('pointerdown', e => { e.preventDefault(); from = at(e); if (!on) return; if (game.press) { wake(); game.press(from); } });
  canvas.addEventListener('pointermove', e => { if (!from || !on || !game.swipe) return; const p = at(e), dx = p.x - from.x, dy = p.y - from.y; if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) return; steer(Math.abs(dx) > Math.abs(dy) ? dx > 0 ? 'right' : 'left' : dy > 0 ? 'down' : 'up'); from = p; });
  for (const t of ['pointerup', 'pointercancel']) canvas.addEventListener(t, () => { from = null; });
  const keys = e => { const k = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right' }[e.key]; if (!on || (!k && e.key !== ' ')) return; e.preventDefault(); if (k && game.swipe) steer(k); if (game.press && (e.key === ' ' || k === 'up')) { wake(); game.press({}); } };
  const resized = () => { if (!on) fit(); };
  addEventListener('keydown', keys); addEventListener('resize', resized); holdStill(stage);
  root.append(stage, h('header', { class: 'bar play-bar' }, button('round', 'خروج', icon.close, () => app.go('arcade')), score, lives, h('span', { class: 'gap' }), purse), prompt, arrows || '', panel);
  if (pad) { root.classList.add('with-pad'); root.prepend(land('letters')); }
  fit(); ready(false);
  return () => { alive = on = false; cancelAnimationFrame(frame); removeEventListener('keydown', keys); removeEventListener('resize', resized); };
}
const views = new Map();
/** The place behind a running game. It moves from left to right, the way we read; every second copy is turned round, so the edges always meet. */
export function scenery(ctx, w, hh, t, name) {
  if (!views.has(name)) views.set(name, sceneImage(name));
  const img = views.get(name), sky = PLACES[name].sky, g = ctx.createLinearGradient(0, 0, 0, hh); sky.forEach((c, i) => g.addColorStop(i / 2 * .8, c)); ctx.fillStyle = g; ctx.fillRect(0, 0, w, hh);
  const cloud = picture('cloud'); if (cloud.complete && cloud.naturalWidth) for (let i = 0; i < 4; i++) { const s = 90 + i % 2 * 40, x = ((i * .31 * w + t * (8 + i * 3)) % (w + s * 2)) - s; ctx.globalAlpha = .9; ctx.drawImage(cloud, x, hh * (.08 + i % 3 * .12), s, s * cloud.naturalHeight / cloud.naturalWidth); } ctx.globalAlpha = 1;
  if (!img.naturalWidth) return;
  const k = hh * .66 / 700, W = 1600 * k, y = hh - 700 * k, off = t * 30, n0 = Math.floor(-off / W);
  for (let n = n0; n * W + off < w; n++) { const x = Math.round(n * W + off); if (n % 2) { ctx.save(); ctx.translate(x + W, 0); ctx.scale(-1, 1); ctx.drawImage(img, 0, y, W + 1, 700 * k); ctx.restore(); } else ctx.drawImage(img, x, y, W + 1, 700 * k); }
}
