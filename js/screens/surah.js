// The mushaf page with the Quran circle: repeat after the teacher, listen, or say it by heart.
import { h, button, icon, guide, stars, put } from '../ui.js';
import { say, recite, loadAyah, stopReciting, playOwn, ayahSeconds, effect } from '../audio.js';
import { listen } from '../voices.js';
import { SURAHS } from '../quran-data.js';
import { arabicDigits } from '../content.js';
import { READERS } from '../readers.js';
import { micButton } from '../mic.js';
import { teacher, pupils } from '../people.js';

const MODES = { after: 'القارئ ونحن', listen: 'استماع', recite: 'تلاوتي', heart: 'من الذاكرة' };
const HELLO = { after: 'يقرأ الشيخ آية، ثم نقرأ بعده بصوت جميل.', listen: 'هيّا نستمع، وننظر إلى الآية المضيئة.', heart: 'هيّا نقرأ من الذاكرة، ثم نلمس الآية لنتأكّد.',
  recite: 'نضغط الميكروفون ونتلو الآية المضيئة.' };

export default function surah(root, app, { id, surah: n }) {
  const s = SURAHS[n], name = app.child.name, g = guide(say);
  const order = Object.keys(s.rects).map(Number).sort((a, b) => a - b), ayahs = order.filter(Boolean); // 0 is the basmala line
  const q = () => app.state.settings.quran, set = p => app.set({ ...app.state, settings: { ...app.state.settings, quran: { ...q(), ...p } } });
  const heard = new Set(), own = new Map(); let at = order[0], playing = false, reading = false, alive = true, turn = 0, endTurn = null;
  const where = a => a ? [n, a] : [1, 1], preload = () => order.forEach(a => { loadAyah(...where(a), q().reader); if (q().kids) loadAyah(...where(a), 'kids'); }); preload();

  // the page
  const page = h('div', { class: 'page', style: `aspect-ratio:${s.w}/${s.h};--ratio:${s.w / s.h}` }, h('img', { src: s.image, alt: `سورة ${s.name} من مصحف المدينة النبوية` }));
  const areas = new Map(order.map(a => [a, s.rects[a].map((r, i) => h('button', { type: 'button', class: 'area', tabindex: i ? -1 : null, 'aria-hidden': i ? 'true' : null,
    'aria-label': a ? `الآية ${arabicDigits(a)}: ${s.ayahs[a - 1]}` : 'البسملة', style: `left:${r[0]}%;top:${r[1]}%;width:${r[2]}%;height:${r[3]}%`, onclick: () => touch(a) }))]));
  page.append(...[...areas.values()].flat());
  const each = (a, f) => areas.get(a).forEach(f), light = (a, who = 'on') => areas.forEach((els, k) => els.forEach(e => { e.classList.toggle('on', k === a && who === 'on'); e.classList.toggle('ours', k === a && who === 'ours'); }));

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
  async function sheikh() { const mine = ++turn; stopReciting(); light(at); scene('teacher', 'نستمع إلى الشيخ'); const r = await recite(...where(at), q()); if (!alive || mine !== turn) return; if (r === 'missing') note.hidden = false; light(at, 'ours'); scene('rest', 'هل كانت كما قرأنا؟'); }
  async function compare(url) { const mine = ++turn; light(at, 'ours'); scene('kids', 'هذا صوتنا!'); await playOwn(url); if (alive && mine === turn) sheikh(); }
  function options() {
    const row = (label, key, list) => h('div', { class: 'opt', role: 'group', 'aria-label': label }, h('b', {}, label), h('div', { class: 'levels' }, list.map(([v, t]) => h('button', { type: 'button', class: 'level', 'aria-pressed': String(q()[key] === v), onclick: () => { pause(); set({ [key]: v }); if (key === 'reader') preload(); options(); } }, t))));
    sheet.replaceChildren(row('القارئ', 'reader', READERS), row('تكرار الآية', 'times', [[1, 'مرة'], [2, 'مرتان'], [3, '٣ مرات']]), row('الأطفال يقرؤون معنا', 'kids', [[true, 'نعم'], [false, 'لا']]), row('وقت القراءة لنا', 'turn', [[1, 'عادي'], [1.5, 'أطول'], [2, 'أطول كثيرًا']]),
      row('سرعة القارئ', 'slow', [[false, 'عادية'], [true, 'أبطأ']]), row('تسجيل صوتنا لنسمعه', 'record', [[false, 'لا'], [true, 'نعم']]), h('p', { class: 'help' }, 'التسجيل لا يُحفظ ولا يُرسل، ويزول عند الخروج من السورة.'));
  }
  function modes() {
    tabs.replaceChildren(...Object.entries(MODES).map(([k, t]) => h('button', { type: 'button', 'aria-current': q().mode === k ? 'true' : null, onclick: () => { pause(); set({ mode: k }); modes(); g.el.classList.remove('quiet'); g.tell(HELLO[k]); } }, t)));
    root.dataset.mode = q().mode; const heart = q().mode === 'heart'; heard.clear(); end.hidden = true;
    areas.forEach((els, a) => els.forEach(e => { e.classList.remove('heard'); e.classList.toggle('veil', heart && !!a); })); at = order[0]; const solo = q().mode === 'recite'; playBtn.hidden = heart || solo; recitePanel.hidden = !solo; note.hidden = true; sheet.hidden = true; optBtn.setAttribute('aria-expanded', 'false'); scene('rest', HELLO[q().mode]); show(false); if (solo) { step(ayahs[0]); scene('rest', HELLO.recite); }
  }
  function show(p) { playing = p; playIcon.innerHTML = p ? icon.pause : icon.play; put(playText, p ? 'توقّف' : heard.size ? 'نُكمل' : 'هيّا نبدأ'); if (!p) readBtn.hidden = true; }
  function pause() { turn++; endTurn?.(true); stopReciting(); light(null); scene('rest', ''); show(false); }
  function mark(a) { heard.add(a); each(a, e => e.classList.add('heard')); }
  function touch(a) {
    if (reading) { light(a); mark(a); if (heard.size === order.length) finished(); return; }
    if (q().mode === 'recite') return a ? step(a) : undefined;
    if (q().mode === 'heart' && a) return peek(a);
    from(a);
  }
  async function peek(a) {
    const mine = ++turn; stopReciting(); each(a, e => e.classList.remove('veil')); light(a); scene('teacher', '');
    const r = await recite(...where(a), q()); if (!alive || mine !== turn) return;
    light(null); scene('rest', 'هل كانت كما قرأنا؟'); if (r === 'missing') note.hidden = false; mark(a); if (ayahs.every(x => heard.has(x))) finished();
  }

  /** The child's turn: as long as the ayah and a little more. They can finish early. */
  async function ours(a) {
    const mine = turn, kids = q().kids && !q().record && await loadAyah(...where(a), 'kids'); if (!alive || mine !== turn) return; // while we record our own voice, the children stay silent
    const secs = Math.max(3, ayahSeconds(...where(a), q().reader) * 1.25 * q().turn / (q().slow ? .8 : 1), kids ? ayahSeconds(...where(a), 'kids') / (q().slow ? .8 : 1) + 1 : 0);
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
      at = order[i];
      for (let k = 0; k < q().times; k++) {
        light(at); each(at, (e, j) => j || e.scrollIntoView({ block: 'nearest', behavior: 'smooth' })); scene('teacher', q().mode === 'after' ? 'نستمع إلى الشيخ' : '');
        const r = await recite(...where(at), q().mode === 'after' && q().reader === 'teacher' ? { ...q(), reader: 'menshawey' } : q()); if (!on()) return; // our turn already brings the children
        if (r === 'missing') { reading = true; note.hidden = false; playBtn.hidden = optBtn.hidden = tabs.hidden = true; }
        if (r !== 'ended') { light(null); scene('rest', ''); show(false); return; }
        if (q().mode === 'after') { await ours(at); if (!on()) return; }
      }
      mark(at);
    }
    at = order[0]; light(null); show(false); if (heard.size === order.length) finished(); else scene('rest', '');
  }
  async function hearOwn() {
    pause(); const mine = turn; show(true);
    for (const a of order.filter(x => own.has(x))) { light(a, 'ours'); scene('teacher', 'هذا صوتنا!'); circle.dataset.turn = 'kids'; await playOwn(own.get(a)); if (!alive || mine !== turn) return; }
    light(null); scene('rest', ''); show(false);
  }
  function finished() {
    recitePanel.hidden = true; light(null);
    app.finish(id, 3); effect('win'); g.el.classList.remove('quiet'); circle.dataset.turn = 'joy'; banner.textContent = '';
    end.replaceChildren(stars(3), button('primary', '', icon.next, () => app.go('map', { world: 3 }), 'نُكمل الرحلة')); end.hidden = false;
    g.tell(`ما شاء الله يا ${name}! ${reading || q().mode !== 'listen' ? 'قرأنا' : 'استمعنا إلى'} سورة ${s.name} كاملة.`, `ما شاء الله يا ${name}!`, 'cheer');
  }
  root.append(h('header', { class: 'bar' }, button('round', 'خروج', icon.close, () => app.go('map', { world: 3 })), h('h1', {}, `سورة ${s.name}`)), tabs,
    h('section', { class: 'stage' }, page), circle, h('div', { class: 'controls' }, sheet, recitePanel, playBtn, readBtn, optBtn, ownBtn, note, end), g.el);
  options(); modes(); g.tell(`${HELLO[q().mode]}`);
  return () => { alive = false; turn++; mic.end(); endTurn?.(true); own.forEach(u => URL.revokeObjectURL(u)); delete root.dataset.mode; };
}
