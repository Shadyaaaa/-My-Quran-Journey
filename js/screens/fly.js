// The flying hoopoe: tap to flap, pass between the trees, collect stars.
import { playground, scenery, picture } from '../play.js';
const about = { id: 'fly', title: 'الهدهد الطيّار', how: 'نلمس الشاشة ليرفرف الهدهد، ونمرّ بين الأشجار.' };
export function make(env) {
  const { w, h, easy, calm } = env, S = Math.min(78, Math.max(56, h * .1)), X = w - Math.min(w * .3, 210), gap = h * [.33, .38, .46][easy], speed = [165, 140, 112][easy], space = Math.max(270, speed * 1.95);
  let y = h * .42, v = 0, t = 0, trees = [], wing = 0;
  const add = x => { const top = h * .12 + Math.random() * (h * .74 - gap); trees.push({ x, top, star: Math.random() < .6, done: false }); };
  add(-60);
  return {
    press() { v = -h * .56; wing = 1; },
    step(dt) {
      t += dt; wing = Math.max(0, wing - dt * 4); 
      v = Math.min(h * .8, v + h * 1.7 * dt); y += v * dt; if (y < S * .4) { y = S * .4; v = 0; }
      if (y > h * .9 - S * .4) { y = h * .9 - S * .4; v = -h * .5; env.hit(); }
      for (const p of trees) { p.x += speed * dt; const near = p.x > X - 34 - S * .32 && p.x - 34 < X + S * .32;
        if (near && (y - S * .27 < p.top || y + S * .27 > p.top + gap) && !env.safe && env.hit()) { y = p.top + gap / 2; v = 0; }
        if (p.star && Math.hypot(p.x - X, p.top + gap / 2 - y) < S * .62) { p.star = false; env.gain(2); }
        if (!p.done && p.x - 34 > X + S * .3) { p.done = true; env.gain(1); } }
      if (trees.at(-1).x > space - 60) add(-60); trees = trees.filter(p => p.x < w + 80);
    },
    draw(c) {
      scenery(c, w, h, calm ? 0 : t, ['#7fd3f2', '#e3f8ff', '#9fdba5', '#5cb970']);
      for (const p of trees) for (const [a, b, up] of [[0, p.top, true], [p.top + gap, h, false]]) {
        const g = c.createLinearGradient(p.x - 26, 0, p.x + 26, 0); g.addColorStop(0, '#a06a3c'); g.addColorStop(.45, '#c98f58'); g.addColorStop(1, '#7c4d28'); c.fillStyle = g; c.fillRect(p.x - 24, a, 48, b - a);
        const e = up ? b : a; c.fillStyle = '#3f9f5b'; c.beginPath(); c.roundRect(p.x - 40, up ? e - 34 : e, 80, 34, 17); c.fill(); c.fillStyle = '#6cc77e'; c.beginPath(); c.roundRect(p.x - 34, up ? e - 30 : e + 4, 68, 12, 6); c.fill(); }
      const star = picture('glowing_star'); for (const p of trees) if (p.star && star.naturalWidth) c.drawImage(star, p.x - 22, p.top + gap / 2 - 22, 44, 44);
      const b = picture('hoopoe'); c.save(); c.translate(X, y); c.rotate(-Math.max(-.45, Math.min(.6, v / (h * 1.3)))); if (env.safe) c.globalAlpha = .45 + .4 * Math.sin(t * 24); c.scale(1, 1 + wing * .12); if (b.naturalWidth) c.drawImage(b, -S * .6, -S * .6, S * 1.2, S * 1.2); c.restore();
    },
    peek: () => ({ y, v, X, S, gap, trees }),
  };
}
export default (root, app) => playground(root, app, { ...about, make });
