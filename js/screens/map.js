import { h, button, icon, stars, guide } from '../ui.js';
import { say, effect } from '../audio.js';
import { STOPS, letter } from '../content.js';
import { SURAHS } from '../quran-data.js';
import { isOpen } from '../progress.js';

const ISLAND = `<svg viewBox="0 0 200 150" aria-hidden="true"><path d="M22 62c4 34 34 78 78 84 44-6 74-50 78-84z" fill="#a8683f"/><path d="M58 96c8 24 24 42 42 50 10-16 14-34 12-52z" fill="#8c5130"/><path d="M100 26c50 0 88 14 88 36s-38 36-88 36-88-14-88-36 38-36 88-36z" fill="#4fb477"/><path d="M100 26c50 0 88 14 88 32s-38 30-88 30-88-12-88-30 38-32 88-32z" fill="#7fd08d"/><path d="M34 88c0 12 10 12 10 2M150 90c0 16 12 14 12-2" stroke="#4fb477" stroke-width="9" stroke-linecap="round" fill="none"/></svg>`;
const MUSHAF = `<svg viewBox="0 0 140 120" aria-hidden="true"><path d="M30 112L104 62M110 112L36 62" stroke="#8c5130" stroke-width="11" stroke-linecap="round"/><path d="M70 74C52 58 30 54 8 58V18C32 14 54 18 70 32c16-14 38-18 62-14v40c-22-4-44 0-62 16z" fill="#1f7a55"/><path d="M70 66C54 52 34 48 16 51V14c20-3 40 1 54 13 14-12 34-16 54-13v37c-18-3-38 1-54 15z" fill="#fffaf0"/><path d="M70 27v39" stroke="#d9c79a" stroke-width="3"/><path d="M27 24c11-1 21 1 31 6M27 34c11-1 21 1 31 6M27 43c9-1 17 0 26 4M113 24c-11-1-21 1-31 6M113 34c-11-1-21 1-31 6M113 43c-9-1-17 0-26 4" stroke="#7fb79c" stroke-width="3.500" stroke-linecap="round" fill="none"/></svg>`;
const CLOUD = '<svg viewBox="0 0 160 70" aria-hidden="true"><path d="M30 64a24 24 0 01-2-48 34 34 0 0162-6 28 28 0 0144 14 20 20 0 010 40z" fill="#fff" opacity=".82"/></svg>';

export default function map(root, app) {
  const c = app.child, g = guide(say);
  const road = h('div', { class: 'road' }), scroller = h('div', { class: 'scroller', tabindex: '-1' }, road);
  const current = Math.max(0, STOPS.findIndex((s, i) => isOpen(c, STOPS, i) && !c.done[s.id]));
  const anyDone = Object.keys(c.done).length > 0;
  let nodes = [];

  function place() {
    const wide = innerWidth > innerHeight, cross = wide ? scroller.clientHeight : Math.min(scroller.clientWidth, 620);
    const step = wide ? 270 : 218, first = wide ? 330 : 270, len = first + step * STOPS.length + (wide ? 40 : 130);
    const W = wide ? len : scroller.clientWidth, H = wide ? cross : len;
    road.style.width = `${W}px`; road.style.height = `${H}px`;
    road.classList.toggle('wide', wide);
    const low = wide && H < 480; // a phone on its side: keep the islands above the guide
    const mid = low ? H * .47 : wide ? H * .55 : W / 2, sway = low ? 16 : wide ? Math.min(H * .15, 90) : cross * .24;
    const pts = STOPS.map((_, i) => {
      const along = first + i * step, off = Math.sin(i * 1.45 + .6) * sway;
      return wide ? { x: W - along, y: mid + off } : { x: mid - off, y: along };
    });
    const start = wide ? { x: W + 20, y: mid } : { x: mid, y: 60 };
    let d = `M${start.x} ${start.y}`; [start, ...pts].forEach((p, i, a) => {
      const q = a[i + 1]; if (!q) return;
      d += wide ? ` C${(p.x + q.x) / 2} ${p.y} ${(p.x + q.x) / 2} ${q.y} ${q.x} ${q.y}` : ` C${p.x} ${(p.y + q.y) / 2} ${q.x} ${(p.y + q.y) / 2} ${q.x} ${q.y}`;
    });
    const dust = Array.from({ length: 70 }, (_, i) => { // stars gather towards the end of the road
      const t = .72 + .28 * ((i * 37 % 70) / 70), u = (i * 53 % 97) / 97;
      return `<circle cx="${wide ? W * (1 - t) : u * W}" cy="${wide ? u * H : t * H}" r="${1 + i % 3 * .8}" fill="#fff" opacity="${.35 + i % 4 * .18}"/>`;
    }).join('');
    const clouds = [[.05, .2], [.16, .78], [.3, .14], [.42, .84], [.55, .18]].map(([t, u]) =>
      h('div', { class: 'cloud', style: wide ? `left:${W * (1 - t) - 160}px;top:${u * H - 30}px` : `left:${u * W - 80}px;top:${t * H}px`, svg: CLOUD }));
    const line = h('div', { class: 'line', svg: `<svg width="${W}" height="${H}" aria-hidden="true">${dust}<path d="${d}" stroke="#8c5130" stroke-width="42" fill="none" stroke-linecap="round" opacity=".55"/><path d="${d}" stroke="#ffe9bd" stroke-width="32" fill="none" stroke-linecap="round"/><path d="${d}" stroke="#d9a75f" stroke-width="4" stroke-dasharray="2 18" fill="none" stroke-linecap="round"/></svg>` });
    nodes = STOPS.map((s, i) => {
      const open = isOpen(c, STOPS, i), l = s.kind === 'letter' && letter(s.id);
      const label = l ? `درس حرف ${l.name}` : `سورة ${SURAHS[s.surah].name}`;
      return h('button', { type: 'button', class: `stop ${s.kind}${open ? '' : ' locked'}${i === current ? ' current' : ''}`, 'aria-label': open ? label : `${label}، يُفتح لاحقًا`,
        style: `left:${pts[i].x}px;top:${pts[i].y}px`,
        onclick: () => {
          if (!open) { effect('soft'); g.tell('سنصل إلى هنا قريبًا. هيّا نُكمل المحطة المضيئة أولًا.'); return; }
          effect('tap'); app.go(l ? 'lesson' : 'surah', { id: s.id, surah: s.surah });
        } },
        h('span', { class: 'isle', svg: ISLAND }),
        l ? h('img', { class: 'on-isle', src: l.pic, alt: '' }) : h('span', { class: 'on-isle', svg: MUSHAF }),
        h('span', { class: 'sign' }, l ? l.char : SURAHS[s.surah].name),
        !open && h('span', { class: 'lock', svg: icon.lock }), !!c.done[s.id] && stars(c.done[s.id]));
    });
    road.replaceChildren(...clouds, line, ...nodes);
  }
  root.append(scroller,
    h('header', { class: 'mapbar' },
      h('button', { class: 'me', type: 'button', 'aria-label': `لوح حروف ${c.name}`, onclick: () => { effect('tap'); app.go('board'); } },
        h('img', { src: `assets/pics/${c.avatar}.svg`, alt: '' }), h('b', {}, c.name)),
      button('round', 'للأهل', icon.parents, () => app.go('parents'))),
    h('nav', { class: 'play', 'aria-label': 'ألعاب' },
      h('button', { type: 'button', onclick: () => { effect('tap'); app.go('balloons'); } }, h('img', { src: 'assets/pics/balloon.svg', alt: '' }), h('span', {}, 'بالونات')),
      h('button', { type: 'button', onclick: () => { effect('tap'); app.go('colour'); } }, h('img', { src: 'assets/pics/artist_palette.svg', alt: '' }), h('span', {}, 'تلوين'))),
    g.el);
  place();
  const centre = () => {
    const box = scroller.getBoundingClientRect(), n = nodes[current].getBoundingClientRect();
    if (road.classList.contains('wide')) scroller.scrollLeft += n.left + n.width / 2 - box.left - box.width / 2;
    else scroller.scrollTop += n.top + n.height / 2 - box.top - box.height / 2;
  };
  if (anyDone) centre();
  let w = innerWidth, hh = innerHeight;
  const resized = () => { if (innerWidth === w && Math.abs(innerHeight - hh) < 90) return; w = innerWidth; hh = innerHeight; place(); centre(); };
  addEventListener('resize', resized);
  const allDone = STOPS.every(s => c.done[s.id]);
  g.tell(allDone ? 'ما شاء الله! أتممنا الرحلة كلها.' : anyDone ? 'هيّا إلى المحطة المضيئة!' : `أهلًا ${c.name}! هيّا نلمس الجزيرة الأولى.`);
  return () => removeEventListener('resize', resized);
}
