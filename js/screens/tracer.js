// Draws a letter for the finger to follow, stroke by stroke in writing order.
import { advance, isDone } from '../trace.js';
import { holdStill } from '../still.js';

const NS = 'http://www.w3.org/2000/svg';
const s = (tag, a = {}, parent) => { const e = document.createElementNS(NS, tag); for (const k in a) e.setAttribute(k, a[k]); parent?.append(e); return e; };
const TOL = 34;

export function tracer(l, { onStroke, onDone, ease = 1 }) {
  const svg = s('svg', { viewBox: '0 0 300 300', class: 'tracer', role: 'img', 'aria-label': `كتابة حرف ${l.name}` });
  const bed = s('g', { class: 'bed' }, svg), ink = s('g', { class: 'ink' }, svg), top = s('g', {}, svg);
  const start = s('g', { class: 'start' }, top); s('circle', { r: 20, class: 'pulse' }, start); s('circle', { r: 15 }, start); s('path', { d: 'M-5 -6L5 0L-5 6', class: 'arrow' }, start);
  let strokes = [], at = 0, i = 0, pen = null;

  function build() {
    bed.replaceChildren(); ink.replaceChildren(); at = 0; i = 0; pen = null;
    strokes = l.strokes.map(k => {
      if (k.dot) { s('circle', { cx: k.x, cy: k.y, r: 17 }, bed); return { ...k, ink: s('circle', { cx: k.x, cy: k.y, r: 17, class: 'hide' }, ink) }; }
      const thin = k.thin ? ' thin' : ''; s('path', { d: k.d, class: thin }, bed); s('path', { d: k.d, class: 'dash' }, bed);
      const path = s('path', { d: k.d, class: `hide${thin}` }, ink), len = path.getTotalLength(), n = Math.max(2, Math.round(len / 5));
      const points = Array.from({ length: n + 1 }, (_, j) => { const p = path.getPointAtLength(len * j / n); return { x: p.x, y: p.y }; });
      path.style.strokeDasharray = `${len} ${len + 60}`; path.style.strokeDashoffset = len;
      return { ink: path, points, len, tol: (k.thin ? 26 : TOL) * ease };
    });
    mark();
  }
  function mark() {
    const k = strokes[at]; start.style.display = k ? '' : 'none'; if (!k) return;
    const p = k.dot ? k : k.points[i], q = k.dot ? null : k.points[Math.min(i + 3, k.points.length - 1)];
    const a = q && q !== p ? Math.atan2(q.y - p.y, q.x - p.x) * 180 / Math.PI : 0;
    start.setAttribute('transform', `translate(${p.x} ${p.y}) rotate(${a})`); start.classList.toggle('dot', !!k.dot);
  }
  function finish() {
    const k = strokes[at]; k.ink.classList.remove('hide'); if (!k.dot) k.ink.style.strokeDashoffset = 0;
    at++; i = 0; mark(); onStroke(at); if (at === strokes.length) onDone();
  }
  const where = e => { const m = svg.getScreenCTM().inverse(); return new DOMPoint(e.clientX, e.clientY).matrixTransform(m); };
  function touch(e) {
    const k = strokes[at]; if (!k) return; const p = where(e);
    if (k.dot) { if (e.type === 'pointerdown' && Math.hypot(p.x - k.x, p.y - k.y) < 36) { pen = null; finish(); } return; }
    const n = advance(k.points, i, p, k.tol); if (n === i) return;
    i = n; k.ink.classList.remove('hide'); k.ink.style.strokeDashoffset = k.len * (1 - i / (k.points.length - 1)); mark();
    if (isDone(k.points, i)) { pen = null; finish(); }
  }
  svg.addEventListener('pointerdown', e => { if (pen != null) return; e.preventDefault(); pen = e.pointerId; try { svg.setPointerCapture(pen); } catch { /* already lifted */ } touch(e); });
  svg.addEventListener('pointermove', e => { if (e.pointerId !== pen) return; for (const c of e.getCoalescedEvents?.() ?? []) { if (pen == null) return; touch(c); } if (pen != null) touch(e); });
  const up = e => { if (e.pointerId === pen) pen = null; };
  svg.addEventListener('pointerup', up); svg.addEventListener('pointercancel', up);
  holdStill(svg); build();
  return { el: svg, reset: build, stop() {} };
}
