// The running camel: tap to jump over the cacti and catch stars.
import { playground, scenery, picture } from '../play.js';
const about = { id: 'run', title: 'الجمل السريع', how: 'نلمس الشاشة ليقفز الجمل فوق الصبّار.' };
export function make(env) {
  const { w, h, easy, calm } = env, ground = h * .82, S = Math.min(130, Math.max(84, h * .16)), X = w - Math.min(w * .28, 200), up = Math.sqrt(2 * 2300 * S * 1.75);
  let y = 0, v = 0, t = 0, speed = [270, 225, 180][easy], things = [], due = 1.4, score = 0, soon = 0;
  return {
    press() { if (y <= 2) { v = up; soon = 0; } else soon = .16; } /* a tap just before landing still counts */,
    step(dt) {
      t += dt; speed = Math.min(430, speed + dt * 3); v -= 2300 * dt; y = Math.max(0, y + v * dt); if (!y) { v = Math.max(0, v); if (soon > 0) { v = up; soon = 0; } } soon -= dt; score += dt; if (score > 1) { score -= 1; env.gain(1, X, ground - y - S); }
      due -= dt; if (due < 0) { const star = Math.random() < .35; things.push({ x: -50, star, s: star ? 42 : S * (.42 + Math.random() * .16) }); due = Math.max(1.05, 300 / speed) + Math.random() * .9; }
      for (const o of things) { o.x += speed * dt; const near = Math.abs(o.x - X) < S * .3 + o.s * .28; if (o.gone || !near) continue; if (o.star) { if (Math.abs(ground - S * 1.35 - (ground - y - S * .5)) < S * .75) { o.gone = true; env.gain(3, X, ground - y - S * .6); } } else if (y < o.s * .72 && env.hit()) o.gone = true; }
      things = things.filter(o => o.x < w + 70 && !(o.gone && o.star));
    },
    draw(c) {
      scenery(c, w, h, calm ? 0 : t * 2, 'dunes'); c.fillStyle = '#c98343'; c.fillRect(0, ground, w, h - ground); c.fillStyle = '#d99a5b'; for (let i = 0; i < 9; i++) c.fillRect((i * w / 8 + t * speed) % (w + 60) - 60, ground + 16 + i % 3 * 18, 46, 6);
      const cactus = picture('cactus'), star = picture('glowing_star'); for (const o of things) { const p = o.star ? star : cactus; if (!p.naturalWidth) continue; if (o.gone) c.globalAlpha = .35; c.drawImage(p, o.x - o.s / 2, o.star ? ground - S * 1.35 - o.s / 2 : ground - o.s + 6, o.s, o.s); c.globalAlpha = 1; }
      const m = picture('camel'), bob = y ? 0 : Math.abs(Math.sin(t * 11)) * 6; c.fillStyle = 'rgba(43,35,80,.18)'; c.beginPath(); c.ellipse(X, ground + 4, S * .36 * (1 - Math.min(.5, y / 400)), 7, 0, 0, 7); c.fill();
      c.save(); c.translate(X, ground - y - S / 2 - bob + 6); c.rotate(y ? -.08 : Math.sin(t * 11) * .035); if (env.safe) c.globalAlpha = .45 + .4 * Math.sin(t * 24); if (m.naturalWidth) c.drawImage(m, -S / 2, -S / 2, S, S); c.restore();
    },
    peek: () => ({ y, X, S, speed, things }),
  };
}
export default (root, app) => playground(root, app, { ...about, make });
