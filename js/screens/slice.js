// Fruit slicing: letters fly by on fruits, the companion asks for one, and the child slices it. No bombs, no losing.
import { h, button, icon, guide, confetti, land, calm, STAR } from '../ui.js';
import { say, effect } from '../audio.js';
import { LETTERS, ENGLISH, letter, reads, distractorsFor, shuffle, pic } from '../content.js';
import { praise, comfort } from '../talk.js';

const FRUITS = [['red_apple', '#fff1d0'], ['orange', '#ffb347'], ['watermelon', '#ff5d6c'], ['strawberry', '#ff6b7d'], ['peach', '#ffc48a'], ['pineapple', '#ffe066'], ['kiwi', '#a8d84f'], ['mango', '#ffc93c'], ['pear', '#e8f0a0'], ['green_apple', '#e4f7b8'], ['lemon', '#fff07a']];
const EACH = 5, ROUNDS = 3; // three letters, five slices each
const PACE = { calm: 1.35, usual: 1, fast: .78 };
let track = 'ar'; // stays as the child left it

export default function slice(root, app) {
  const g = guide(say), count = h('div', { class: 'count' }), stage = h('div', { class: 'stage' }), blade = h('div', { class: 'blade', 'aria-hidden': 'true' });
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), line = document.createElementNS('http://www.w3.org/2000/svg', 'polyline'); svg.append(line); blade.append(svg);
  let live = [], target = null, last = null, cut = 0, round = 0, playing = false, frame = 0, before = 0, due = 0, bag = [], trail = [], missed = 0;
  const speed = PACE[app.state.settings.pace] ?? 1, still = calm();
  const tabs = h('div', { class: 'worlds tracks', role: 'group', 'aria-label': 'لغة الحروف' });
  const drawTabs = () => tabs.replaceChildren(...[['ar', 'أ ب ت'], ['en', 'A B C']].map(([k, t]) => h('button', { type: 'button', 'aria-current': track === k ? 'true' : null, onclick: () => { if (track !== k) { track = k; effect('tap'); drawTabs(); start(); } } }, t)));

  function pool() {
    const all = track === 'ar' ? LETTERS : ENGLISH, known = all.filter(l => app.child.done[l.id]);
    return known.length >= 3 ? known : all.slice(0, 5);
  }
  const ask = () => g.tell(`هيّا نقطع حرف ${target.name}: ${target.char}`, ['أين؟', `حرف ${target.name}`, ...reads(target)], 'point');
  function start() { round = 0; next(); }
  function next() {
    clear(); target = shuffle(pool().filter(x => x !== last))[0]; last = target; cut = 0; missed = 0; bag = [];
    count.replaceChildren(...Array.from({ length: EACH }, () => h('i', { svg: STAR }))); stage.dataset.target = target.char;
    playing = true; ask(); due = performance.now() + 900; before = performance.now(); cancelAnimationFrame(frame); frame = requestAnimationFrame(tick);
  }
  function clear() { live.forEach(f => f.el.remove()); live = []; stage.querySelectorAll('.half, .drop, .shout, .again').forEach(e => e.remove()); }
  const nextChar = () => { if (!bag.length) bag = shuffle([target.char, target.char, ...shuffle(distractorsFor(target.id)).slice(0, 2)]); return bag.pop(); };

  function toss() {
    const w = stage.clientWidth, H = stage.clientHeight, [art, juice] = FRUITS[Math.floor(Math.random() * FRUITS.length)], char = nextChar(), size = Math.min(148, Math.max(92, w * .27));
    const el = h('button', { type: 'button', class: 'fruit', 'data-letter': char, 'aria-label': `حرف ${char}`, style: `width:${size}px;height:${size}px`, onclick: e => { if (e.detail === 0) slash(f, 0); } }, h('img', { src: pic(art), alt: '', draggable: 'false' }), h('b', {}, char));
    // up and down in `life` seconds, reaching a height inside the stage
    const life = 3.3 * speed, top = H * (.62 + Math.random() * .24), lanes = [.18, .5, .82].filter(x => !live.some(o => Math.abs(o.x + o.size / 2 - x * w) < size * .8 && o.t < life * .45)), x0 = (lanes.length ? lanes[Math.floor(Math.random() * lanes.length)] : .5) * w;
    const f = { el, char, art, juice, size, t: 0, life, top, x: x0 - size / 2, drift: (w / 2 - x0) * .32 / life + (Math.random() - .5) * 20, spin: still ? 0 : (Math.random() - .5) * 26, H };
    live.push(f); stage.append(el); move(f);
  }
  function move(f) { const p = f.t / f.life; f.cx = f.x + f.drift * f.t; f.y = f.H - 4 * f.top * p * (1 - p); f.turn = f.spin * (f.t / f.life * 2 - 1); f.el.style.transform = `translate(${f.cx}px,${f.y}px) rotate(${f.turn}deg)`; }
  function tick(now) {
    frame = requestAnimationFrame(tick); const dt = Math.min(.05, (now - before) / 1000); before = now; if (!playing) return;
    if (now > due && live.length < 4) { toss(); due = now + (live.length < 2 ? 520 : 1050) * speed; }
    for (const f of [...live]) { f.t += dt; if (f.t >= f.life) { f.el.remove(); live = live.filter(o => o !== f); } else move(f); }
  }

  function slash(f, angle) {
    if (!playing || !live.includes(f)) return;
    if (f.char !== target.char) {
      if (f.no && performance.now() - f.no < 900) return; f.no = performance.now(); effect('soft'); f.el.classList.add('no'); setTimeout(() => f.el.classList.remove('no'), 400);
      if (++missed % 3 === 1) g.tell(`${comfort(app.child.name)} نبحث عن ${target.char}`, [`حرف ${target.name}`, reads(target).at(-1)], 'think'); return;
    }
    live = live.filter(o => o !== f); f.el.remove(); effect('slice'); burst(f, angle); cut++; count.children[cut - 1]?.classList.add('on');
    if (cut < EACH) { g.tell(target.en ? target.char : target.sound, [reads(target).at(-1)], 'cheer'); return; }
    playing = false; live.forEach(o => { o.el.classList.add('leave'); setTimeout(() => o.el.remove(), 260); }); live = []; round++; effect('win');
    if (round < ROUNDS) { g.tell(`${praise(app.child.name)}`, [praise(app.child.name)], 'cheer').then(() => { if (stage.isConnected && !playing && round) next(); }); return; }
    confetti(root); g.tell(`${praise(app.child.name)} قطعنا كل الحروف!`, praise(app.child.name), 'cheer');
    stage.append(h('div', { class: 'again' }, button('primary', '', icon.repeat, start, 'مرة أخرى'), button('', '', icon.back, () => app.go('map'), 'إلى الخريطة')));
  }
  function burst(f, angle) { // two halves fall apart along the cut, with juice and the letter in big
    const at = `width:${f.size}px;height:${f.size}px;left:${f.cx}px;top:${f.y}px`, a = angle * 180 / Math.PI;
    for (const side of [-1, 1]) {
      const half = h('div', { class: 'half', style: at, 'aria-hidden': 'true' }, h('div', { style: `transform:rotate(${a}deg);clip-path:inset(${side < 0 ? '0 -20% 50% -20%' : '50% -20% 0 -20%'})` }, h('img', { src: pic(f.art), alt: '', style: `transform:rotate(${-a}deg)` }), h('i', { style: `background:${f.juice}` })));
      stage.append(half); const nx = -Math.sin(angle) * side * 70, ny = Math.cos(angle) * side * 46;
      half.animate([{ transform: 'none', opacity: 1 }, { transform: `translate(${nx}px,${ny - 14}px) rotate(${side * 18}deg)`, opacity: 1, offset: .35 }, { transform: `translate(${nx * 1.7}px,${ny + 210}px) rotate(${side * 60}deg)`, opacity: 0 }], { duration: still ? 500 : 900, easing: 'ease-in' }).onfinish = () => half.remove();
    }
    if (!still) for (let i = 0; i < 9; i++) { const d = h('i', { class: 'drop', 'aria-hidden': 'true', style: `left:${f.cx + f.size / 2}px;top:${f.y + f.size / 2}px;background:${f.juice}` }), q = Math.random() * 6.28, r = 50 + Math.random() * 70; stage.append(d); d.animate([{ transform: 'scale(1)' }, { transform: `translate(${Math.cos(q) * r}px,${Math.sin(q) * r + 60}px) scale(.2)`, opacity: 0 }], { duration: 620, easing: 'cubic-bezier(.2,.7,.4,1)' }).onfinish = () => d.remove(); }
    const shout = h('b', { class: 'shout', 'aria-hidden': 'true', style: `left:${f.cx + f.size / 2}px;top:${f.y + f.size / 2}px` }, f.char); stage.append(shout);
    shout.animate([{ transform: 'translate(-50%,-50%) scale(.5)', opacity: 0 }, { transform: 'translate(-50%,-60%) scale(1.25)', opacity: 1, offset: .25 }, { transform: 'translate(-50%,-90%) scale(1.1)', opacity: 1, offset: .7 }, { transform: 'translate(-50%,-130%) scale(1)', opacity: 0 }], { duration: 950 }).onfinish = () => shout.remove();
  }

  // The finger is the blade: anything its path crosses is sliced. A tap on a fruit slices it too.
  const point = e => { const r = stage.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top, t: performance.now() }; };
  function crosses(a, b) {
    for (const f of [...live]) { const cx = f.cx + f.size / 2, cy = f.y + f.size / 2, dx = b.x - a.x, dy = b.y - a.y, L = dx * dx + dy * dy, k = L ? Math.max(0, Math.min(1, ((cx - a.x) * dx + (cy - a.y) * dy) / L)) : 0; if (Math.hypot(a.x + dx * k - cx, a.y + dy * k - cy) < f.size * .42) slash(f, L ? Math.atan2(dy, dx) : -.5); }
  }
  const paint = () => { const now = performance.now(); trail = trail.filter(p => now - p.t < 130); line.setAttribute('points', trail.map(p => `${p.x},${p.y}`).join(' ')); if (trail.length) requestAnimationFrame(paint); };
  let down = null;
  stage.addEventListener('pointerdown', e => { if (e.target.closest('.again')) return; e.preventDefault(); down = point(e); trail = [down]; crosses(down, down); try { stage.setPointerCapture(e.pointerId); } catch { /* still works without it */ } });
  stage.addEventListener('pointermove', e => { if (!down) return; const p = point(e); crosses(down, p); down = p; trail.push(p); if (trail.length === 2) paint(); });
  for (const t of ['pointerup', 'pointercancel']) stage.addEventListener(t, () => { down = null; });

  root.append(land('words'), h('header', { class: 'bar' }, button('round', 'خروج', icon.close, () => app.go('map')), count, tabs), stage, g.el); stage.append(blade);
  drawTabs(); start();
  return () => { playing = false; cancelAnimationFrame(frame); };
}
