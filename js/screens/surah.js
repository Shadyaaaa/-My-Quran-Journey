// The mushaf page with the Quran circle: repeat after the teacher, listen, or say it by heart.
import { h, button, icon, guide, stars, put } from '../ui.js';
import { say, recite, loadAyah, stopReciting, playOwn, ayahSeconds, effect } from '../audio.js';
import { listen } from '../voices.js';
import { SURAHS } from '../quran-data.js';
import { arabicDigits } from '../content.js';
import { READERS, readsSurah } from '../readers.js';
import { patchChild } from '../progress.js';
import { micButton } from '../mic.js';
import { teacher, pupils } from '../people.js';

const MODES = { after: 'القارئ ونحن', listen: 'استماع', recite: 'تلاوتي', heart: 'من الذاكرة' };
const HELLO = { after: 'يقرأ الشيخ آية، ثم نقرأ بعده بصوت جميل.', listen: 'هيّا نستمع، وننظر إلى الآية المضيئة.', heart: 'هيّا نقرأ من الذاكرة، ثم نلمس الآية لنتأكّد.',
  recite: 'نضغط الميكروفون ونتلو الآية المضيئة.' };

export default function surah(root, app, { id, surah: n }) {
  const s = SURAHS[n], name = app.child.name, g = guide(say);
  const parts = s.parts ?? [s], order = parts.flatMap(p => Object.keys(p.rects).map(Number)).sort((a, b) => a - b), ayahs = order.filter(Boolean); // 0 is the basmala line
  const q = () => app.state.settings.quran, set = p => app.set({ ...app.state, settings: { ...app.state.settings, quran: { ...q(), ...p } } });
  const heard = new Set(), shown = new Set(), own = new Map(), start = Math.min(app.child.place?.[n] ?? 0, order.at(-1)); let at = order[0], part = -1, playing = false, reading = false, alive = true, turn = 0, endTurn = null;
  const where = a => a ? [n, a] : [1, 1], reader = () => readsSurah(q().reader, n) ? q().reader : 'hosary', voice = () => ({ ...q(), reader: reader() });
  const preload = () => [at, order[order.indexOf(at) + 1]].forEach(a => { if (a === undefined) return; loadAyah(...where(a), reader()); if (q().kids) loadAyah(...where(a), 'kids'); });

  // the page
  const page = h('div', { class: 'page' }), areas = new Map(), each = (a, f) => areas.get(a)?.forEach(f);
  const pageNo = h('b', { 'aria-live': 'polite' }), turner = parts.length > 1 && h('div', { class: 'turner', role: 'group', 'aria-label': 'أجزاء السورة' }, button('round', 'الجزء السابق', icon.back, () => turnTo(part - 1)), pageNo, button('round', 'الجزء التالي', icon.next, () => turnTo(part + 1)));
  /** Shows the part of a long surah that holds this ayah. */
  function open(a) { const i = parts.findIndex(p => a in p.rects); if (i >= 0 && i !== part) draw(i); }
  function draw(i) {
    part = i; const p = parts[i]; areas.clear(); page.style.cssText = `aspect-ratio:${p.w}/${p.h};--ratio:${p.w / p.h}`;
    for (const a of Object.keys(p.rects).map(Number)) areas.set(a, p.rects[a].map((r, i) => h('button', { type: 'button', class: 'area', tabindex: i ? -1 : null, 'aria-hidden': i ? 'true' : null,
      'aria-label': a ? `الآية ${arabicDigits(a)}: ${s.ayahs[a - 1]}` : 'البسملة', style: `left:${r[0]}%;top:${r[1]}%;width:${r[2]}%;height:${r[3]}%`, onclick: () => touch(a) })));
    page.replaceChildren(h('img', { src: p.image, alt: `سورة ${s.name} من مصحف المدينة النبوية` }), ...(p.pale ?? []).map(r => h('i', { class: 'pale', style: `left:${r[0]}%;top:${r[1]}%;width:${r[2]}%;height:${r[3]}%` })), ...[...areas.values()].flat());
    paint(); if (turner) { put(pageNo, `${arabicDigits(i + 1)} / ${arabicDigits(parts.length)}`); const [b, f] = turner.querySelectorAll('button'); b.disabled = !i; f.disabled = i === parts.length - 1; const next = new Image(); if (parts[i + 1]) next.src = parts[i + 1].image; }
  }
  const paint = () => areas.forEach((els, a) => els.forEach(e => { e.classList.toggle('heard', heard.has(a)); e.classList.toggle('veil', q().mode === 'heart' && !!a && !shown.has(a)); }));
  function turnTo(i) { if (!parts[i]) return; pause(); draw(i); at = Object.keys(parts[i].rects).map(Number).sort((a, b) => a - b)[0]; if (q().mode === 'recite') step(at || 1); }
  const light = (a, who = 'on') => { if (a !== null) open(a); areas.forEach((els, k) => els.forEach(e => { e.classList.toggle('on', k === a && who === 'on'); e.classList.toggle('ours', k === a && who === 'ours'); })); };
  const keepPlace = () => { if (parts.length > 1) app.set(patchChild(app.state, app.child.id, { place: { ...app.child.place, [n]: at === order[0] || heard.size === order.length ? 0 : at } })); };

  // the circle
  const banner = h('p', { class: 'turn', role: 'status' }), bar = h('i'), clock = h('div', { class: 'clock', hidden: true }, bar);
  const circle = h('div', { class: 'circle', 'data-turn': 'rest' }, h('div', { class: 'pupils', 'aria-hidden': 'true' }, pupils().map(p => h('div', { class: 'pupil', svg: p }))), h('div', { class: 'teacher', 'aria-hidden': 'true', svg: teacher() }), h('div', { class: 'cue' }, banner, clock));
  const scene = (who, text) => { circle.dataset.turn = who; put(banner, text); clock.hidden = who !== 'ours'; };

  // controls
  const playIcon = h('span', { class: 'ico' }), playText = h('span', {}), playBtn = h('button', { type: 'button', class: 'btn primary', onclick: () => playing ? pause() : from(at) }, playIcon, playText);
  const readBtn = button('primary', '', icon.check, () => endTurn?.(), 'قرأتها!'), ownBtn = button('', '', icon.sound, hearOwn, 'لنسمع تلاوتنا'); readBtn.hidden = ownBtn.hidden = true;
  const tabs = h('div', { class: 'worlds modes', role: 'group', 'aria-label': 'طريقة القراءة' }), sheet = h('div', { class: 'sheet', hidden: true });
  const optBtn = h('button', { type: 'button', class: 'btn', 'aria-expanded': 'false', onclick: () => { sheet.hidden = !sheet.hidden; optBtn.setAttribute('aria-expanded', String(!sheet.hidden)); } }, h('span', { class: 'ico', svg: icon.gear }), h('span', {}, 'خيارات'));
  const note = h('p', { class: 'note', hidden: true }, 'التلاوة غير متوفرة هنا الآن. هيّا نقرأ مع الأهل، ونلمس كل آية بعد قراءتها.'), end = h('div', { class: 'finish', hidden: true });
  // My recitation: the child recites an ayah alone, hears it, then hears the sheikh.
  const mic = micButton({ max: 60, onStart: () => { turn++; scene('ours', ''); clock.hidden = true; }, onDone: compare });
  const hearSheikh = button('', '', icon.sound, () => sheikh(), 'نسمع الشيخ'), nextAyah = button('primary', '', icon.next, () => { mark(at); const i = ayahs.indexOf(at), left = ayahs.filter(a => !heard.has(a)); if (!left.length) return finished(); step(left.find(a => a > ayahs[i]) ?? left[0]); }, 'الآية التالية');
  const recitePanel = h('div', { class: 'reciting', hidden: true }, mic.el, hearSheikh, nextAyah);
  function step(a) { turn++; stopReciting(); at = a; light(a, 'ours'); each(a, (e, j) => j || e.scrollIntoView({ block: 'nearest', behavior: 'smooth' })); mic.reset(); scene('rest', `دورك يا ${name}! الآية ${arabicDigits(a)}`); }
  async function sheikh() { const mine = ++turn; stopReciting(); light(at); scene('teacher', 'نستمع إلى الشيخ'); const r = await recite(...where(at), voice()); if (!alive || mine !== turn) return; if (r === 'missing') note.hidden = false; light(at, 'ours'); scene('rest', 'هل كانت كما قرأنا؟'); }
  async function compare(url) { const mine = ++turn; light(at, 'ours'); scene('kids', 'هذا صوتنا!'); await playOwn(url); if (alive && mine === turn) sheikh(); }
  function options() {
    const row = (label, key, list) => h('div', { class: 'opt', role: 'group', 'aria-label': label }, h('b', {}, label), h('div', { class: 'levels' }, list.map(([v, t]) => h('button', { type: 'button', class: 'level', 'aria-pressed': String((key === 'reader' ? reader() : q()[key]) === v), onclick: () => { pause(); set({ [key]: v }); if (key === 'reader') preload(); options(); } }, t))));
    sheet.replaceChildren(row('القارئ', 'reader', READERS.filter(([id]) => readsSurah(id, n))), row('تكرار الآية', 'times', [[1, 'مرة'], [2, 'مرتان'], [3, '٣ مرات']]), row('الأطفال يقرؤون معنا', 'kids', [[true, 'نعم'], [false, 'لا']]), row('وقت القراءة لنا', 'turn', [[1, 'عادي'], [1.5, 'أطول'], [2, 'أطول كثيرًا']]),
      row('سرعة القارئ', 'slow', [[false, 'عادية'], [true, 'أبطأ']]), row('تسجيل صوتنا لنسمعه', 'record', [[false, 'لا'], [true, 'نعم']]), h('p', { class: 'help' }, 'التسجيل لا يُحفظ ولا يُرسل، ويزول عند الخروج من السورة.'));
  }
  function modes() {
    tabs.replaceChildren(...Object.entries(MODES).map(([k, t]) => h('button', { type: 'button', 'aria-current': q().mode === k ? 'true' : null, onclick: () => { pause(); set({ mode: k }); modes(); g.el.classList.remove('quiet'); g.tell(HELLO[k]); } }, t)));
    root.dataset.mode = q().mode; const heart = q().mode === 'heart'; heard.clear(); shown.clear(); end.hidden = true;
    at = start && order.includes(start) && !heart ? start : order[0]; for (const a of order) if (a < at) heard.add(a); part = -1; open(at); preload(); const solo = q().mode === 'recite'; playBtn.hidden = heart || solo; recitePanel.hidden = !solo; note.hidden = true; sheet.hidden = true; optBtn.setAttribute('aria-expanded', 'false'); scene('rest', HELLO[q().mode]); show(false); if (solo) { step(at || ayahs[0]); scene('rest', HELLO.recite); }
  }
  function show(p) { playing = p; playIcon.innerHTML = p ? icon.pause : icon.play; put(playText, p ? 'توقّف' : heard.size ? 'نُكمل' : 'هيّا نبدأ'); if (!p) readBtn.hidden = true; }
  function pause() { if (playing) keepPlace(); turn++; endTurn?.(true); stopReciting(); light(null); scene('rest', ''); show(false); }
  function mark(a) { heard.add(a); each(a, e => e.classList.add('heard')); if (a % 5 === 0) keepPlace(); }
  function touch(a) {
    if (reading) { light(a); mark(a); if (heard.size === order.length) finished(); return; }
    if (q().mode === 'recite') return a ? step(a) : undefined;
    if (q().mode === 'heart' && a) return peek(a);
    from(a);
  }
  async function peek(a) {
    const mine = ++turn; stopReciting(); shown.add(a); light(a); each(a, e => e.classList.remove('veil')); scene('teacher', '');
    const r = await recite(...where(a), voice()); if (!alive || mine !== turn) return;
    light(null); scene('rest', 'هل كانت كما قرأنا؟'); if (r === 'missing') note.hidden = false; mark(a); if (ayahs.every(x => heard.has(x))) finished();
  }

  /** The child's turn: as long as the ayah and a little more. They can finish early. */
  async function ours(a) {
    const mine = turn, kids = q().kids && !q().record && await loadAyah(...where(a), 'kids'); if (!alive || mine !== turn) return; // while we record our own voice, the children stay silent
    const secs = Math.max(3, ayahSeconds(...where(a), reader()) * 1.25 * q().turn / (q().slow ? .8 : 1), kids ? ayahSeconds(...where(a), 'kids') / (q().slow ? .8 : 1) + 1 : 0);
    light(a, 'ours'); scene('ours', kids ? 'هيّا نقرأ مع الأطفال!' : `دورك يا ${name}!`); readBtn.hidden = false; if (kids) recite(...where(a), { reader: 'kids', slow: q().slow });
    let stop = null; if (q().record) stop = await listen(60, () => {}).catch(() => { set({ record: false }); options(); put(banner, `دورك يا ${name}! (لم نستطع التسجيل)`); return null; });
    const run = bar.animate([{ transform: 'scaleX(1)' }, { transform: 'scaleX(0)' }], { duration: secs * 1000, fill: 'both' });
    const cut = await new Promise(ok => { const t = setTimeout(() => ok(false), secs * 1000); endTurn = c => { clearTimeout(t); ok(!!c); }; });
    endTurn = null; run.cancel(); if (kids && cut !== true) stopReciting(); readBtn.hidden = true;
    if (stop) { const b = await stop(); if (!cut && alive && b.size > 200) { if (own.has(a)) URL.revokeObjectURL(own.get(a)); own.set(a, URL.createObjectURL(b)); ownBtn.hidden = false; } }
  }
  async function from(a) {
    pause(); const mine = turn, on = () => alive && mine === turn; show(true); end.hidden = true; sheet.hidden = true; optBtn.setAttribute('aria-expanded', 'false'); g.el.classList.add('quiet');
    for (let i = order.indexOf(a); i < order.length; i++) {
      at = order[i]; preload();
      for (let k = 0; k < q().times; k++) {
        light(at); each(at, (e, j) => j || e.scrollIntoView({ block: 'nearest', behavior: 'smooth' })); scene('teacher', q().mode === 'after' ? 'نستمع إلى الشيخ' : '');
        const r = await recite(...where(at), q().mode === 'after' && reader() === 'teacher' ? { ...voice(), reader: 'menshawey' } : voice()); if (!on()) return; // our turn already brings the children
        if (r === 'missing') { reading = true; note.hidden = false; playBtn.hidden = optBtn.hidden = tabs.hidden = true; }
        if (r !== 'ended') { light(null); scene('rest', ''); show(false); return; }
        if (q().mode === 'after') { await ours(at); if (!on()) return; }
      }
      mark(at);
    }
    at = order[0]; light(null); show(false); if (heard.size === order.length) finished(); else scene('rest', '');
  }
  async function hearOwn() { // our own voice, ayah after ayah
    pause(); const mine = turn; show(true);
    for (const a of order.filter(x => own.has(x))) { light(a, 'ours'); scene('teacher', 'هذا صوتنا!'); circle.dataset.turn = 'kids'; await playOwn(own.get(a)); if (!alive || mine !== turn) return; }
    light(null); scene('rest', ''); show(false);
  }
  function finished() {
    recitePanel.hidden = true; light(null);
    keepPlace(); app.finish(id, 3); effect('win'); g.el.classList.remove('quiet'); circle.dataset.turn = 'joy'; banner.textContent = '';
    end.replaceChildren(stars(3), button('primary', '', icon.next, () => app.go('map', { world: 3 }), 'نُكمل الرحلة')); end.hidden = false;
    g.tell(`ما شاء الله يا ${name}! ${reading || q().mode !== 'listen' ? 'قرأنا' : 'استمعنا إلى'} سورة ${s.name} كاملة.`, `ما شاء الله يا ${name}!`, 'cheer');
  }
  root.append(h('header', { class: 'bar' }, button('round', 'خروج', icon.close, () => app.go('map', { world: 3 })), h('h1', {}, `سورة ${s.name}`), turner), tabs,
    h('section', { class: 'stage' }, page), circle, h('div', { class: 'controls' }, sheet, recitePanel, playBtn, readBtn, optBtn, ownBtn, note, end), g.el);
  options(); modes(); g.tell(`${HELLO[q().mode]}`);
  return () => { if (playing || heard.size) keepPlace(); alive = false; turn++; mic.end(); endTurn?.(true); own.forEach(u => URL.revokeObjectURL(u)); delete root.dataset.mode; };
}
