// Slicing letters: big letters fly by, the companion asks for one, and the child slices it before it falls. A right letter that falls, or a wrong one that is cut, costs a heart.
import { h, button, icon, guide, confetti, land, calm, STAR } from '../ui.js';
import { say, effect, canSay } from '../audio.js';
import { LETTERS, ENGLISH, reads, called, distractorsFor, shuffle, arabicDigits } from '../content.js';
import { holdStill } from '../still.js';
import { support, earn } from '../progress.js';
import { praise, comfort } from '../talk.js';

const PAINT = [['#e5415e', '#a81f3c'], ['#ff8a3d', '#c4540c'], ['#2f9e63', '#1b6b40'], ['#3f6fd8', '#24469a'], ['#8f5bd6', '#5d3399'], ['#1f9db3', '#0f6674']]; // face and side of a letter; the colour says nothing about the answer
const EACH = 5, ROUNDS = 3; // three letters, five slices each
const HEART = '<svg viewBox="0 0 32 30" aria-hidden="true"><path d="M16 28C6 20 2 15 2 9a7 7 0 0114-3 7 7 0 0114 3c0 6-4 11-14 19z" fill="currentColor" stroke="#fffdf6" stroke-width="2.5"/></svg>';
const PACE = { calm: 1.35, usual: 1, fast: .78 };

export default function slice(root, app, { en = false } = {}) {
  const home = () => app.go('map', en ? { world: 4 } : {});
  const g = guide(say), count = h('div', { class: 'count' }), stage = h('div', { class: 'stage' }), blade = h('div', { class: 'blade', 'aria-hidden': 'true' });
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), line = document.createElementNS('http://www.w3.org/2000/svg', 'polyline'); svg.append(line); blade.append(svg);
  const full = (app.child.age ?? 6) <= 5 || support(app.child) === 'more' ? 5 : 3, hearts = h('div', { class: 'hearts', role: 'img' });
  let left = full;
  const drawHearts = () => { hearts.setAttribute('aria-label', `القلوب: ${arabicDigits(left)}`); hearts.replaceChildren(...Array.from({ length: full }, (_, i) => h('i', { class: i < left ? '' : 'gone', svg: HEART }))); };
  let live = [], target = null, last = null, cut = 0, round = 0, playing = false, frame = 0, before = 0, due = 0, bag = [], trail = [];
  const speed = PACE[app.state.settings.pace] ?? 1, still = calm();

  function pool() {
    const all = en ? ENGLISH : LETTERS, known = all.filter(l => app.child.done[l.id]);
    return known.length >= 3 ? known : all.slice(0, 5);
  }
  const ask = () => g.tell(`هيّا نقطع حرف ${target.name}: ${target.char}`, [canSay('هيّا نقطع') ? 'هيّا نقطع' : 'أين؟', called(target), ...reads(target)], 'point');
  function start() { round = 0; left = full; drawHearts(); next(); }
  function next() {
    clear(); target = shuffle(pool().filter(x => x !== last))[0]; last = target; cut = 0; bag = [];
    count.replaceChildren(...Array.from({ length: EACH }, () => h('i', { svg: STAR }))); stage.dataset.target = target.char;
    playing = true; ask(); due = performance.now() + 900; before = performance.now(); cancelAnimationFrame(frame); frame = requestAnimationFrame(tick);
  }
  function clear() { live.forEach(f => f.el.remove()); live = []; stage.querySelectorAll('.half, .drop, .again').forEach(e => e.remove()); }
  const nextChar = () => { if (!bag.length) bag = shuffle([target.char, target.char, ...shuffle(distractorsFor(target.id)).slice(0, 2)]); return bag.pop(); };

  function toss() {
    const w = stage.clientWidth, H = stage.clientHeight, [face, side] = PAINT[Math.floor(Math.random() * PAINT.length)], char = nextChar(), size = Math.min(250, Math.max(150, w * .46), H * .42);
    const el = h('button', { type: 'button', class: 'flying', 'data-letter': char, 'aria-label': `حرف ${char}`, style: `width:${size}px;height:${size}px;--s:${size}px;--face:${face};--side:${side}`, onclick: e => { if (e.detail === 0) slash(f, 0); } }, h('b', {}, char));
    // up and down in `life` seconds, reaching a height inside the stage
    const life = 3.7 * speed, top = Math.max(H * .5, H * (.68 + Math.random() * .14)), lanes = w > 700 ? [.16, .38, .62, .84] : [.24, .74].filter(x => !live.some(o => Math.abs(o.x + o.size / 2 - x * w) < size * .8 && o.t < life * .5)), x0 = (lanes.length ? lanes[Math.floor(Math.random() * lanes.length)] : .5) * w;
    const f = { el, char, face, side, size, t: 0, life, top, x: x0 - size / 2, drift: (w / 2 - x0) * .32 / life + (Math.random() - .5) * 20, spin: still ? 0 : (Math.random() - .5) * 26, H };
    live.push(f); stage.append(el); move(f);
  }
  function move(f) { const p = f.t / f.life; f.cx = f.x + f.drift * f.t; f.y = f.H - 4 * f.top * p * (1 - p); f.turn = f.spin * (f.t / f.life * 2 - 1); f.el.style.transform = `translate(${f.cx}px,${f.y}px) rotate(${f.turn}deg)`; }
  function tick(now) {
    frame = requestAnimationFrame(tick); const dt = Math.min(.05, (now - before) / 1000); before = now; if (!playing) return;
    if (now > due && live.length < (stage.clientWidth > 700 ? 4 : 3)) { toss(); due = now + (live.length < 2 ? 750 : 1250) * speed; }
    for (const f of [...live]) { f.t += dt; if (f.t < f.life) { move(f); continue; } f.el.remove(); live = live.filter(o => o !== f); if (f.char === target.char) fell(); if (!playing) return; }
  }

  /** One heart less. `spoken` reminds the child of the letter; without it the whole question is asked again. */
  function lose(spoken) {
    left--; drawHearts(); hearts.animate([{ transform: 'none' }, { transform: 'translateX(-7px)' }, { transform: 'translateX(7px)' }, { transform: 'none' }], 260);
    if (left > 0) { if (spoken) g.tell(`${comfort(app.child.name)} نبحث عن ${target.char}`, spoken, 'think'); else ask(); return; }
    playing = false; live.forEach(o => o.el.remove()); live = [];
    g.tell(comfort(app.child.name), undefined, 'think'); again();
  }
  const fell = () => { effect('soft'); lose(); }; // the right letter came down uncut
  const again = () => stage.append(h('div', { class: 'again' }, button('primary', '', icon.repeat, start, 'مرة أخرى'), button('', '', icon.back, home, 'إلى الخريطة')));
  function slash(f, angle) {
    if (!playing || !live.includes(f)) return;
    if (f.char !== target.char) { // the wrong letter is cut as well, in grey, and costs a heart
      live = live.filter(o => o !== f); f.el.remove(); effect('soft'); burst({ ...f, face: '#8d86a3', side: '#5f5877' }, angle); lose([called(target), reads(target).at(-1)]); return;
    }
    live = live.filter(o => o !== f); f.el.remove(); effect('slice'); burst(f, angle); cut++; count.children[cut - 1]?.classList.add('on');
    if (cut < EACH) { g.tell(target.en ? target.char : target.sound, [reads(target).at(-1)], 'cheer'); return; }
    playing = false; live.forEach(o => { o.el.classList.add('leave'); setTimeout(() => o.el.remove(), 260); }); live = []; round++; effect('win');
    if (round < ROUNDS) { g.tell(`${praise(app.child.name)}`, [praise(app.child.name)], 'cheer').then(() => { if (stage.isConnected && !playing && round) next(); }); return; }
    app.set(earn(app.state, app.child.id, 5)); confetti(root); g.tell(`${praise(app.child.name)} قطعنا كل الحروف!`, praise(app.child.name), 'cheer');
    again();
  }
  function burst(f, angle) { // two halves fall apart along the cut, with drops of its colour
    const at = `width:${f.size}px;height:${f.size}px;left:${f.cx}px;top:${f.y}px;--s:${f.size}px;--face:${f.face};--side:${f.side}`, a = angle * 180 / Math.PI;
    for (const side of [-1, 1]) {
      const half = h('div', { class: 'half', style: at, 'aria-hidden': 'true' }, h('div', { style: `transform:rotate(${a}deg);clip-path:inset(${side < 0 ? '0 -20% 50% -20%' : '50% -20% 0 -20%'})` }, h('b', { style: `transform:rotate(${f.turn - a}deg)` }, f.char)));
      stage.append(half); const nx = -Math.sin(angle) * side * 70, ny = Math.cos(angle) * side * 46;
      half.animate([{ transform: 'none', opacity: 1 }, { transform: `translate(${nx}px,${ny - 14}px) rotate(${side * 18}deg)`, opacity: 1, offset: .35 }, { transform: `translate(${nx * 1.7}px,${ny + 210}px) rotate(${side * 60}deg)`, opacity: 0 }], { duration: still ? 500 : 900, easing: 'ease-in' }).onfinish = () => half.remove();
    }
    if (!still) for (let i = 0; i < 9; i++) { const d = h('i', { class: 'drop', 'aria-hidden': 'true', style: `left:${f.cx + f.size / 2}px;top:${f.y + f.size / 2}px;background:${f.face}` }), q = Math.random() * 6.28, r = 50 + Math.random() * 70; stage.append(d); d.animate([{ transform: 'scale(1)' }, { transform: `translate(${Math.cos(q) * r}px,${Math.sin(q) * r + 60}px) scale(.2)`, opacity: 0 }], { duration: 620, easing: 'cubic-bezier(.2,.7,.4,1)' }).onfinish = () => d.remove(); }
  }

  // The finger is the blade: anything its path crosses is sliced. A tap on a letter slices it too.
  const point = e => { const r = stage.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top, t: performance.now() }; };
  function crosses(a, b) {
    for (const f of [...live]) { const cx = f.cx + f.size / 2, cy = f.y + f.size / 2, dx = b.x - a.x, dy = b.y - a.y, L = dx * dx + dy * dy, k = L ? Math.max(0, Math.min(1, ((cx - a.x) * dx + (cy - a.y) * dy) / L)) : 0; if (Math.hypot(a.x + dx * k - cx, a.y + dy * k - cy) < f.size * .42) slash(f, L ? Math.atan2(dy, dx) : -.5); }
  }
  const paint = () => { const now = performance.now(); trail = trail.filter(p => now - p.t < 130); line.setAttribute('points', trail.map(p => `${p.x},${p.y}`).join(' ')); if (trail.length) requestAnimationFrame(paint); };
  let down = null, finger = null; // one finger cuts at a time
  stage.addEventListener('pointerdown', e => { if (e.target.closest('.again')) return; e.preventDefault(); if (down) return; finger = e.pointerId; down = point(e); trail = [down]; crosses(down, down); try { stage.setPointerCapture(e.pointerId); } catch { /* still works without it */ } });
  stage.addEventListener('pointermove', e => { if (!down || e.pointerId !== finger) return; const p = point(e); crosses(down, p); down = p; trail.push(p); if (trail.length === 2) paint(); });
  for (const t of ['pointerup', 'pointercancel']) stage.addEventListener(t, e => { if (e.pointerId === finger) down = finger = null; });

  root.append(land('bamboo'), h('header', { class: 'bar' }, button('round', 'خروج', icon.close, home), count), stage, g.el); stage.append(blade, hearts);
  holdStill(stage); start();
  return () => { playing = false; cancelAnimationFrame(frame); };
}
