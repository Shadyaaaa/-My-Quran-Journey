// The happy caterpillar: swipe to turn, eat fruit, grow. Walls are open; only its own tail costs a heart.
import { playground, picture } from '../play.js';
const FOOD = ['red_apple', 'grapes', 'banana', 'orange', 'lemon'], GO = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
export function make(env) {
  const { w, h, easy } = env, top = 12, cell = Math.floor(Math.min(w / (w > h ? 15 : 10), (h - top - 12) / (w > h ? 7 : 10))), cols = Math.floor((w - 10) / cell), rows = Math.floor((h - top - 12) / cell), ox = (w - cols * cell) / 2, oy = top;
  let body = Array.from({ length: 3 }, (_, i) => [Math.floor(cols / 2) + i, Math.floor(rows / 2)]), dir = 'left', turns = [], clock = 0, t = 0, pace = [.2, .26, .34][easy], food = null, before = body;
  const place = () => { const free = []; for (let x = 0; x < cols; x++) for (let y = 0; y < rows; y++) if (!body.some(b => b[0] === x && b[1] === y)) free.push([x, y]); const [x, y] = free[Math.floor(Math.random() * free.length)] ?? [0, 0]; food = { x, y, art: FOOD[Math.floor(Math.random() * FOOD.length)] }; };
  place();
  return {
    swipe(d) { const last = turns.at(-1) ?? dir; if (d !== last && !(GO[d][0] + GO[last][0] === 0 && GO[d][1] + GO[last][1] === 0) && turns.length < 2) turns.push(d); },
    step(dt) {
      t += dt; clock += dt; if (clock < pace) return; clock -= pace; before = body.map(b => [...b]); dir = turns.shift() ?? dir;
      const [dx, dy] = GO[dir], head = [(body[0][0] + dx + cols) % cols, (body[0][1] + dy + rows) % rows], eat = head[0] === food.x && head[1] === food.y;
      if (body.slice(0, eat ? undefined : -1).some(b => b[0] === head[0] && b[1] === head[1]) && env.hit()) body = body.slice(0, Math.max(3, Math.ceil(body.length / 2))); // the tail gets shorter, and the game goes on
      body = [head, ...body]; if (eat) { env.gain(1, ox + (head[0] + .5) * cell, oy + (head[1] + .5) * cell); pace = Math.max([.12, .15, .2][easy], pace * .985); place(); } else body.pop();
    },
    draw(c) {
      c.fillStyle = '#8fd694'; c.fillRect(0, 0, w, h); for (let x = 0; x < cols; x++) for (let y = 0; y < rows; y++) { c.fillStyle = (x + y) % 2 ? '#a9e3a4' : '#9bdc99'; c.fillRect(ox + x * cell, oy + y * cell, cell, cell); }
      c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 4; c.beginPath(); c.roundRect(ox + 1, oy + 1, cols * cell - 2, rows * cell - 2, 18); c.stroke();
      const under = (x, y, r) => { c.fillStyle = 'rgba(43,35,80,.16)'; c.beginPath(); c.ellipse(x, y + r * .8, r * .85, r * .32, 0, 0, 7); c.fill(); };
      const f = picture(food.art), s = cell * (1.02 + Math.sin(t * 5) * .06), mid = (x, y) => [ox + (x + .5) * cell, oy + (y + .5) * cell], [fx, fy] = mid(food.x, food.y); under(fx, fy, cell * .45); if (f.naturalWidth) c.drawImage(f, fx - s / 2, fy - s / 2, s, s);
      const k = Math.min(1, clock / pace); if (env.safe) c.globalAlpha = .5 + .4 * Math.sin(t * 24);
      for (let i = body.length - 1; i >= 0; i--) { const now = body[i], was = before[i] ?? now, jump = Math.abs(now[0] - was[0]) + Math.abs(now[1] - was[1]) > 1.5, [x, y] = jump ? mid(...now) : mid(was[0] + (now[0] - was[0]) * k, was[1] + (now[1] - was[1]) * k), r = cell * (i ? .43 : .54); under(x, y, r);
        c.fillStyle = i ? i % 2 ? '#ffb52e' : '#ff8a3d' : '#ff6f52'; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.arc(x - r * .3, y - r * .35, r * .3, 0, 7); c.fill();
        if (!i) { const [dx, dy] = GO[dir]; for (const q of [-1, 1]) { const ex = x + dx * r * .35 - dy * q * r * .42, ey = y + dy * r * .35 + dx * q * r * .42; c.fillStyle = '#fff'; c.beginPath(); c.arc(ex, ey, r * .27, 0, 7); c.fill(); c.fillStyle = '#2b2350'; c.beginPath(); c.arc(ex + dx * r * .08, ey + dy * r * .08, r * .14, 0, 7); c.fill(); } } }
      c.globalAlpha = 1;
    },
    peek: () => ({ body, dir, food, cols, rows }),
  };
}
export default (root, app) => playground(root, app, { id: 'snake', title: 'الدودة المرحة', how: 'نوجّه الدودة بالأسهم أو بسحب الإصبع، ونأكل الفواكه لنكبر.', first: 'نلمس سهمًا لنبدأ', pad: true, make });
