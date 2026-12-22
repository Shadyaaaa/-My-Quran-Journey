import { h, button, icon, guide, stars } from '../ui.js';
import { say, recite, loadAyah, stopReciting, effect } from '../audio.js';
import { SURAHS } from '../quran-data.js';
import { arabicDigits } from '../content.js';

export default function surah(root, app, { id, surah: n }) {
  const s = SURAHS[n], g = guide(say);
  const order = Object.keys(s.rects).map(Number).sort((a, b) => a - b); // 0 is the basmala line
  const heard = new Set(); let at = order[0], playing = false, repeat = false, alive = true, turn = 0;
  const page = h('div', { class: 'page', style: `aspect-ratio:${s.w}/${s.h};--ratio:${s.w / s.h}` }, h('img', { src: s.image, alt: `سورة ${s.name} من مصحف المدينة النبوية` }));
  const areas = new Map(order.map(a => [a, s.rects[a].map((r, i) => h('button', { type: 'button', class: 'area', tabindex: i ? -1 : null, 'aria-hidden': i ? 'true' : null,
    'aria-label': a ? `الآية ${arabicDigits(a)}: ${s.ayahs[a - 1]}` : 'البسملة', style: `left:${r[0]}%;top:${r[1]}%;width:${r[2]}%;height:${r[3]}%`, onclick: () => from(a) }))]));
  page.append(...[...areas.values()].flat());
  order.forEach(a => a ? loadAyah(n, a) : loadAyah(1, 1));

  const playIcon = h('span', { class: 'ico', svg: icon.play }), playText = h('span', {}, 'هيّا نستمع');
  const playBtn = h('button', { type: 'button', class: 'btn primary', onclick: () => playing ? pause() : from(at) }, playIcon, playText);
  const repBtn = h('button', { type: 'button', class: 'btn', 'aria-pressed': 'false', onclick: () => { repeat = !repeat; repBtn.setAttribute('aria-pressed', String(repeat)); } },
    h('span', { class: 'ico', svg: icon.repeat }), h('span', {}, 'كل آية ٣ مرات'));
  let reading = false; // no recitation here: the family reads, and touches each ayah after reading it
  const note = h('p', { class: 'note', hidden: true }, 'التلاوة غير متوفرة هنا الآن. هيّا نقرأ مع الأهل، ونلمس كل آية بعد قراءتها.');
  function readOne(a) { light(a); heard.add(a); areas.get(a).forEach(e => e.classList.add('heard')); if (heard.size === order.length) finished(); }
  const end = h('div', { class: 'finish', hidden: true });

  const light = a => areas.forEach((els, k) => els.forEach(e => e.classList.toggle('on', k === a)));
  function show(p) { playing = p; playIcon.innerHTML = p ? icon.pause : icon.play; playText.textContent = p ? 'توقّف' : heard.size ? 'نُكمل الاستماع' : 'هيّا نستمع'; }
  function pause() { turn++; stopReciting(); light(null); show(false); }
  async function from(a) {
    if (reading) return readOne(a);
    const mine = ++turn; show(true); g.el.classList.add('quiet');
    for (let i = order.indexOf(a); i < order.length; i++) {
      at = order[i]; light(at);
      areas.get(at)[0].scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      for (let k = 0; k < (repeat ? 3 : 1); k++) {
        const r = at ? await recite(n, at) : await recite(1, 1);
        if (!alive || mine !== turn) return;
        if (r === 'missing' || r === 'blocked') { if (r === 'missing') { reading = true; note.hidden = false; playBtn.hidden = repBtn.hidden = true; } light(null); show(false); return; }
        if (r === 'stopped') { light(null); show(false); return; }
      }
      heard.add(at); areas.get(at).forEach(e => e.classList.add('heard'));
    }
    at = order[0]; light(null); show(false); if (heard.size === order.length) finished();
  }
  function finished() {
    app.finish(id, 3); effect('win'); g.el.classList.remove('quiet');
    end.replaceChildren(stars(3), button('primary', '', icon.next, () => app.go('map', { world: 3 }), 'نُكمل الرحلة')); end.hidden = false;
    g.tell(`ما شاء الله يا ${app.child.name}! ${reading ? 'قرأنا' : 'استمعنا إلى'} سورة ${s.name} كاملة.`);
  }
  root.append(h('header', { class: 'bar' }, button('round', 'خروج', icon.close, () => app.go('map')), h('h1', {}, `سورة ${s.name}`)),
    h('section', { class: 'stage' }, page), h('div', { class: 'controls' }, playBtn, repBtn, note, end), g.el);
  g.tell(`هيّا نستمع إلى سورة ${s.name}، وننظر إلى الآية المضيئة.`);
  return () => { alive = false; turn++; };
}
