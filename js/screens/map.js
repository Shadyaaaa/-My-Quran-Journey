import { h, button, icon, stars, guide, STAR, land } from '../ui.js';
import { say, effect } from '../audio.js';
import { numberName } from '../math.js';
import { WORLDS, letter, HARAKAT, WORDS, pic, arabicDigits } from '../content.js';
import { SURAHS } from '../quran-data.js';
import { live } from '../friends.js';
import { isOpen, worldOpen, homeWorld, dayKey, balance } from '../progress.js';
import { coin } from '../play.js';
import { hardLetters } from './review.js';

const ISLAND = (id, a, b, c, d) => `<svg viewBox="0 0 200 150" aria-hidden="true"><defs><linearGradient id="${id}g" x2="0" y2="1"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient><linearGradient id="${id}r" x2=".3" y2="1"><stop stop-color="${c}"/><stop offset="1" stop-color="${d}"/></linearGradient></defs><path d="M18 62c2 26 20 34 26 50 8 22 32 34 56 34s46-10 54-32c6-16 26-26 28-52z" fill="url(#${id}r)"/><path d="M44 112c18 8 30 4 42-4 16 12 34 12 48 2 8 6 14 6 20 4-8 22-30 32-54 32s-48-12-56-34z" fill="${d}" opacity=".55"/><path d="M58 78c4 10 4 20 0 28M140 80c-3 8-2 18 2 26" stroke="${d}" stroke-width="4" stroke-linecap="round" fill="none" opacity=".6"/><path d="M12 60c-4 12 6 26 18 20 6 14 22 14 28 2 8 14 26 12 32 0 8 14 26 14 34 0 8 10 22 10 28-2 12 8 40 2 36-20z" fill="${b}"/><path d="M100 24c50 0 90 16 90 38s-40 32-90 32S10 84 10 62s40-38 90-38z" fill="url(#${id}g)"/><path d="M40 46c16-10 38-14 60-14" stroke="#fff" stroke-width="6" stroke-linecap="round" fill="none" opacity=".45"/></svg>`;
const LAND = [ISLAND('a', '#a5e88f', '#4db56a', '#c98552', '#7d4527'), ISLAND('b', '#ffc6e4', '#d77fc0', '#b98be0', '#6b4aa3'), ISLAND('c', '#ffe39a', '#eeb04e', '#d98a56', '#8f4a2c'), ISLAND('d', '#8fe0c0', '#2f9c78', '#8a78c8', '#43337d'), ISLAND('e', '#a9e6ff', '#4aa9dc', '#c98552', '#7d4527'), ISLAND('f', '#ffd9a0', '#f09a4c', '#7f8fe0', '#4a55a5')];
const PROPS = [['tree', 'sunflower', 'mushroom', 'rose'], ['mushroom', 'rose', 'tree'], ['cactus', 'palm_tree'], ['palm_tree', 'mosque'], ['tree', 'house', 'mushroom'], ['glowing_star', 'balloon', 'rose']];
const MUSHAF = `<svg viewBox="0 0 140 120" aria-hidden="true"><path d="M30 112L104 62M110 112L36 62" stroke="#a5613a" stroke-width="12" stroke-linecap="round"/><path d="M70 74C52 58 30 54 8 58V18C32 14 54 18 70 32c16-14 38-18 62-14v40c-22-4-44 0-62 16z" fill="#1f7a55"/><path d="M70 66C54 52 34 48 16 51V14c20-3 40 1 54 13 14-12 34-16 54-13v37c-18-3-38 1-54 15z" fill="#fffaf0"/><path d="M70 27v39" stroke="#d9c79a" stroke-width="3"/><path d="M27 24c11-1 21 1 31 6M27 34c11-1 21 1 31 6M27 43c9-1 17 0 26 4M113 24c-11-1-21 1-31 6M113 34c-11-1-21 1-31 6M113 43c-9-1-17 0-26 4" stroke="#7fb79c" stroke-width="3.500" stroke-linecap="round" fill="none"/></svg>`;

const LIST = '<svg viewBox="0 0 40 30" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="4.5" stroke-linecap="round"><path d="M4 5h20M4 15h20M4 25h20"/></g><g fill="currentColor"><circle cx="34" cy="5" r="3.6"/><circle cx="34" cy="15" r="3.6"/><circle cx="34" cy="25" r="3.6"/></g></svg>';
/** What stands on an island: screen to open, spoken label, sign, picture. */
export function about(s) {
  if (s.kind === 'letter') { const l = letter(s.id); return { to: 'lesson', label: `درس حرف ${l.name}`, sign: l.char, img: l.pic }; }
  if (s.kind === 'haraka') { const k = HARAKAT.find(x => x.id === s.id); return { to: 'haraka', label: `درس ${k.name}`, sign: k.name, badge: k.sign }; }
  if (s.kind === 'words') { const w = WORDS.find(x => x.id === s.id); return { to: 'words', label: w.name, sign: w.name, img: w.items[0][1] }; }
  if (s.kind === 'math') return { to: 'math', label: s.n ? `درس العدد ${arabicDigits(s.n)}` : s.name, sign: s.n ? numberName(s.n) : s.name, badge: s.n ? arabicDigits(s.n) : s.badge };
  const n = SURAHS[s.surah].name;
  return s.kind === 'surah' ? { to: 'surah', label: `سورة ${n}`, sign: n } : { to: 'find', label: `أين الآية؟ سورة ${n}`, sign: 'أين الآية؟', ear: true };
}

export default function map(root, app, { world } = {}) {
  const c = app.child;
  if (c.talked !== dayKey()) { app.go('talk', { kind: 'daily' }); return; }
  const at = world ?? homeWorld(c, WORLDS), { stops } = WORLDS[at], g = guide(say);
  root.dataset.world = at;
  const road = h('div', { class: 'road' }), scroller = h('div', { class: 'scroller', tabindex: '-1' }, road);
  const waiting = stops.findIndex((s, i) => isOpen(c, WORLDS, at, i) && !c.done[s.id]), current = Math.max(0, waiting);
  let nodes = [];

  function place() {
    const wide = innerWidth > innerHeight, cross = wide ? scroller.clientHeight : Math.min(scroller.clientWidth, 620), low = wide && cross < 480;
    const step = wide ? 262 : 214, first = wide ? 300 : 300, W = wide ? Math.max(innerWidth, first + step * stops.length + 150) : scroller.clientWidth, H = wide ? cross : Math.max(innerHeight, first + step * stops.length + 110);
    road.style.width = `${W}px`; road.style.height = `${H}px`; road.classList.toggle('wide', wide);
    const mid = low ? H * .52 : wide ? H * .54 : W / 2, sway = low ? 14 : wide ? Math.min(H * .15, 90) : cross * .24;
    const pts = stops.map((_, i) => { const along = first + i * step, off = Math.sin(i * 1.45 + .6) * sway; return wide ? { x: W - along, y: mid + off } : { x: mid - off, y: along }; });
    const start = wide ? { x: W + 20, y: mid } : { x: mid, y: 90 };
    let d = `M${start.x} ${start.y}`;
    [start, ...pts].forEach((p, i, a) => { const q = a[i + 1]; if (q) d += wide ? ` C${(p.x + q.x) / 2} ${p.y} ${(p.x + q.x) / 2} ${q.y} ${q.x} ${q.y}` : ` C${p.x} ${(p.y + q.y) / 2} ${q.x} ${(p.y + q.y) / 2} ${q.x} ${q.y}`; });
    const long = wide ? W : H, dust = at !== 3 ? '' : Array.from({ length: Math.round(long / 14) }, (_, i) => `<circle cx="${(i * 61 % 101) / 101 * W}" cy="${(i * 37 % 89) / 89 * H}" r="${1 + i % 3 * .8}" fill="#fff" opacity="${.35 + i % 4 * .16}"/>`).join('');
    const clouds = Array.from({ length: Math.ceil(long / 420) }, (_, i) => { const t = i * 420 + 170, u = i % 2 ? .8 : .22, size = 110 + i % 3 * 34;
      return h('img', { class: 'cloud', src: pic('cloud'), alt: '', style: `width:${size}px;${wide ? `left:${W - t - size}px;top:${u * H - size / 2}px` : `left:${u * W - size / 2}px;top:${t}px`}` }); });
    const line = h('div', { class: 'line', svg: `<svg width="${W}" height="${H}" aria-hidden="true">${dust}<path d="${d}" transform="translate(0 9)" stroke="#2b2350" stroke-width="42" fill="none" stroke-linecap="round" opacity=".18"/><path d="${d}" stroke="#c98d4e" stroke-width="42" fill="none" stroke-linecap="round"/><path d="${d}" stroke="#ffe9bd" stroke-width="31" fill="none" stroke-linecap="round"/><path d="${d}" stroke="#e0b06a" stroke-width="5" stroke-dasharray="1 19" fill="none" stroke-linecap="round"/></svg>` });
    nodes = stops.map((s, i) => {
      const open = isOpen(c, WORLDS, at, i), a = about(s), props = PROPS[at];
      return h('button', { type: 'button', class: `stop ${s.kind}${open ? '' : ' locked'}${i === waiting ? ' current' : ''}`, 'data-stop': s.id, 'aria-label': open ? a.label : `${a.label}، يُفتح لاحقًا`, style: `left:${pts[i].x}px;top:${pts[i].y}px`,
        onclick: () => {
          if (!open) { effect('soft'); g.tell(`سنصل إلى هنا قريبًا يا ${c.name}. هيّا إلى الجزيرة المضيئة أولًا.`, undefined, 'point'); return; }
          effect('tap'); app.go(a.to, { id: s.id, surah: s.surah });
        } },
        h('span', { class: 'isle', svg: LAND[at] }), h('img', { class: `prop ${i % 2 ? 'left' : ''}`, src: pic(props[i % props.length]), alt: '' }),
        a.img ? (i === waiting ? live(a.img, 'on-isle') : h('img', { class: 'on-isle', src: pic(a.img), alt: '' })) : a.badge ? h('span', { class: 'on-isle badge' }, a.badge) : h('span', { class: 'on-isle', svg: MUSHAF }), a.ear && h('span', { class: 'ear', svg: icon.sound }),
        h('span', { class: 'sign' }, h('i', { class: 'nth' }, arabicDigits(i + 1)), a.sign), !open && h('span', { class: 'lock', svg: icon.lock }), !!c.done[s.id] && stars(c.done[s.id]));
    });
    road.replaceChildren(...clouds, line, ...nodes);
  }
  const english = at === 4, maths = at === 5, apart = english || maths, tabs = maths ? h('div', { class: 'worlds solo' }, h('b', {}, 'عالم الرياضيات')) : english ? h('div', { class: 'worlds solo' }, h('b', { lang: 'en', dir: 'ltr' }, 'English World')) : h('nav', { class: 'worlds', 'aria-label': 'عوالم الرحلة' }, WORLDS.slice(0, 4).map((w, i) => { const open = worldOpen(c, WORLDS, i);
    return h('button', { type: 'button', class: open ? '' : 'shut', 'aria-current': i === at ? 'page' : null, 'aria-label': open ? w.name : `${w.name}، يُفتح لاحقًا`, onclick: () => {
      if (open) { effect('tap'); app.go('map', { world: i }); } else { effect('soft'); g.tell(`عالم ${w.name} ينتظرنا يا ${c.name}! نُكمل هذا العالم أولًا.`, `سنصل إلى هنا قريبًا يا ${c.name}. هيّا إلى الجزيرة المضيئة أولًا.`); }
    } }, !open && h('span', { class: 'ico', svg: icon.lock }), h('span', {}, w.name)); }));
  const en = { en: english }, hard = english ? [] : hardLetters(c);
  const GAMES = [['قطع الحروف', null, () => app.go('slice', en), 'slice'], ['بالونات', 'balloon', () => app.go('balloons', en), 'balloons'], ['الذاكرة', 'glowing_star', () => app.go('memory', en), 'memory'],
    ...(english ? [] : [['نتحدّث', 'happy', () => app.go('talk', { kind: 'chat', then: ['map', { world: at }] }), 'talk'], ['تلوين', 'artist_palette', () => app.go('colour'), 'colour'], ['ملصقاتي', 'trophy', () => app.go('album'), 'album']]), ...(hard.length ? [['مراجعة', 'books', () => app.go('review'), 'review']] : [])];
  const fun = app.state.settings.fun, purse = () => [h('span', { class: 'ico', svg: coin }), h('b', {}, arabicDigits(balance(c)))];
  const door = (cls, mark, name, to, attrs = {}) => h('button', { type: 'button', class: `portal ${cls}`, onclick: () => { effect('tap'); app.go('map', to); } }, h('b', attrs, mark), h('span', {}, name));
  const doors = h('div', { class: 'portals' }, apart && door('back', 'أ ب ت', 'العالم العربي', {}), !maths && app.state.settings.math !== false && door('to-math', '١٢٣', 'الرياضيات', { world: 5 }), !english && app.state.settings.english && door('to-en', 'ABC', 'العالم الإنجليزي', { world: 4 }, { lang: 'en', dir: 'ltr' }));
  const tray = h('div', { class: 'tray', hidden: true }, fun && h('button', { type: 'button', class: 'to-fun', 'data-game': 'arcade', onclick: () => { effect('tap'); app.go('arcade'); } }, h('img', { src: pic('hoopoe'), alt: '' }), h('span', {}, 'ساحة المرح'), h('span', { class: 'purse' }, purse())), GAMES.map(([name, art, go, id]) => h('button', { type: 'button', 'data-game': id, onclick: () => { effect('tap'); go(); } }, art ? h('img', { src: pic(art), alt: '' }) : h('b', { class: 'cut-icon', 'aria-hidden': 'true' }, letter('alif').char), h('span', {}, name))));
  const play = h('button', { type: 'button', class: 'games', 'aria-expanded': 'false', onclick: () => { effect('tap'); tray.hidden = !tray.hidden; play.setAttribute('aria-expanded', String(!tray.hidden)); g.el.classList.toggle('hush', !tray.hidden); } }, h('span', { class: 'ico', svg: icon.games }), h('span', {}, 'ألعاب'));
  const today = c.today?.day === dayKey() ? Math.min(3, c.today.n) : 0;
  const goal = h('span', { class: 'goal', role: 'img', 'aria-label': `هدف اليوم: ${arabicDigits(today)} من ٣ دروس` }, [1, 2, 3].map(i => h('i', { class: i <= today ? 'on' : '', svg: STAR })));
  const behind = land(['letters', 'harakat', 'words', 'quran', 'english', 'math'][at]); behind.classList.add('map-land');
  root.append(...[behind, scroller,
    h('header', { class: 'mapbar' }, h('button', { class: 'me', type: 'button', 'aria-label': `حروف ${c.name}`, onclick: () => { effect('tap'); app.go('board'); } }, h('img', { src: pic(c.avatar), alt: '' }), h('span', { class: 'me-text' }, h('b', {}, c.name), goal)),
      tabs, button('round', 'للأهل', icon.parents, () => app.go('parents'))), fun && h('button', { type: 'button', class: 'purse map-purse', 'aria-label': `نقاطي: ${arabicDigits(balance(c))}`, onclick: () => { effect('tap'); app.go('arcade'); } }, purse()), doors, at !== 3 && h('button', { type: 'button', class: 'index-btn', onclick: () => { effect('tap'); app.go('lessons', { world: at }); } }, h('span', { class: 'ico list', svg: LIST }), h('span', {}, 'كل الدروس')), at === 3 && h('button', { type: 'button', class: 'index-btn', onclick: () => { effect('tap'); app.go('surahs'); } }, h('span', { class: 'ico', svg: MUSHAF }), h('span', {}, 'سور جزء عمّ')), tray, play, g.el].filter(Boolean));
  place();
  const centre = () => {
    const box = scroller.getBoundingClientRect(), n = nodes[current].getBoundingClientRect();
    if (road.classList.contains('wide')) scroller.scrollLeft += n.left + n.width / 2 - box.left - box.width * .55;
    else scroller.scrollTop += n.top + n.height / 2 - box.top - box.height * .45;
  };
  if (current > 0) centre();
  let w = innerWidth, hh = innerHeight;
  const resized = () => { if (innerWidth === w && Math.abs(innerHeight - hh) < 90) return; w = innerWidth; hh = innerHeight; place(); centre(); };
  addEventListener('resize', resized);
  const doneHere = stops.filter(s => c.done[s.id]).length;
  g.tell(waiting < 0 ? `ما شاء الله يا ${c.name}! أتممنا عالم ${WORLDS[at].name}.` : doneHere ? `هيّا يا ${c.name}، إلى الجزيرة المضيئة!` : `هذا عالم ${WORLDS[at].name}. هيّا نلمس الجزيرة المضيئة!`, waiting < 0 ? `ما شاء الله يا ${c.name}!` : undefined, waiting < 0 ? 'cheer' : 'point');
  const hide = setTimeout(() => g.el.classList.add('hush'), 5000); // then the islands have the screen to themselves
  g.el.addEventListener('click', () => g.el.classList.remove('hush')); road.addEventListener('click', () => g.el.classList.remove('hush'));
  return () => { clearTimeout(hide); removeEventListener('resize', resized); delete root.dataset.world; };
}
