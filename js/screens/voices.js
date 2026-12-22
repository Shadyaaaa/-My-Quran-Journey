// The family records the guide's lines in a real voice: a parent, a brother, a sister.
import { h, button, icon } from '../ui.js';
import { hush, playRecorded, ayahLine } from '../audio.js';
import { keep, forget, recorded, listen, canKeep, ready } from '../voices.js';
import { LETTERS, HARAKAT, WORDS, arabicDigits } from '../content.js';
import { SURAHS } from '../quran-data.js';
import { PRAISE, COMFORT, WROTE } from '../talk.js';

const line = (key, show = key, max = 8) => ({ key, show, max });
export const groups = name => [
  { id: 'cheer', name: 'التشجيع', hint: `عبارات بالاسم: ${name}. ابدأوا بها، فهي أكثر ما يُسمع.`, lines: [...PRAISE(name), ...COMFORT(name), ...WROTE(name)].map(t => line(t)) },
  { id: 'letters', name: 'الحروف', hint: 'اسم الحرف، ثم صوته، ثم كلمته.', lines: [line('هذا'), line('أين؟'), line('هيّا نفرقع بالونات'), ...LETTERS.flatMap(l => [line(`حرف ${l.name}`), line(l.sound), line(l.word)])] },
  { id: 'reading', name: 'القراءة', hint: 'الحركات والكلمات.', lines: [...new Set([...HARAKAT.flatMap(k => k.rounds.map(r => r[0])), ...WORDS.flatMap(w => w.items.map(i => i[0]))])].filter(t => !LETTERS.some(l => l.sound === t)).map(t => line(t)) },
  { id: 'quran', name: 'التلاوة', hint: 'لمن يُتقن التلاوة. تُستعمل حين لا تتوفر تلاوة القارئ.', lines: Object.entries(SURAHS).flatMap(([s, x]) => x.ayahs.map((_, i) => line(ayahLine(s, i + 1), `سورة ${x.name}، الآية ${arabicDigits(i + 1)}`, 45))) },
];

export default function voices(root, app) {
  const all = groups(app.child.name); let at = all[0], stop = null, live = null;
  const tabs = h('div', { class: 'levels' }), list = h('ul', { class: 'lines' }), hint = h('p', { class: 'help' }), msg = h('p', { class: 'error', role: 'alert' });
  root.append(h('header', { class: 'bar' }, button('round', 'رجوع', icon.back, () => app.go('parents')), h('h1', {}, 'تسجيل الأصوات')),
    h('div', { class: 'parent one' }, h('p', {}, 'سجّلوا بصوتكم، أو بصوت أخ أو أخت، ليتكلّم الهدهد بصوت حقيقي. ما لم يُسجَّل يُنطق بصوت الجهاز.'), h('p', { class: 'help' }, 'تبقى التسجيلات على هذا الجهاز فقط، ولا تُرفع إلى الإنترنت.'), tabs, hint, msg, list));
  function draw() {
    tabs.replaceChildren(...all.map(g => h('button', { type: 'button', class: 'level', 'aria-pressed': String(g === at), onclick: () => { finish(); at = g; draw(); } }, `${g.name} ${arabicDigits(g.lines.filter(l => recorded(l.key)).length)}/${arabicDigits(g.lines.length)}`)));
    hint.textContent = at.hint;
    list.replaceChildren(...at.lines.map(l => { const have = !!recorded(l.key), on = live === l.key;
      return h('li', { class: on ? 'live' : have ? 'have' : '', 'data-line': l.key }, h('span', {}, l.show),
        have && !on && button('mini', `سماع ${l.show}`, icon.play, () => playRecorded(l.key)),
        have && !on && button('mini', `حذف تسجيل ${l.show}`, icon.clear, async () => { hush(); await forget(l.key); draw(); }),
        h('button', { type: 'button', class: `btn mini rec${on ? ' on' : ''}`, 'aria-label': on ? 'إيقاف التسجيل' : `تسجيل ${l.show}`, onclick: () => on ? finish() : begin(l) }, h('i'))); }));
  }
  async function store(key, blob) {
    stop = null; live = null;
    try { if (blob.size > 200) await keep(key, blob); else msg.textContent = 'كان التسجيل قصيرًا جدًّا. هيّا نحاول مرة أخرى.'; } catch { msg.textContent = 'لم يُحفظ التسجيل. قد تكون مساحة الجهاز ممتلئة.'; }
    if (root.contains(list)) draw();
  }
  async function finish() { if (!stop) return; const s = stop, k = live; stop = null; await store(k, await s()); }
  async function begin(l) {
    if (live) await finish();
    hush(); msg.textContent = ''; live = l.key;
    try { const s = await listen(l.max, b => store(l.key, b)); if (!root.contains(list) || live !== l.key) { s(); return; } stop = s; draw(); }
    catch (e) { live = null; msg.textContent = e?.name === 'NotFoundError' ? 'لم نجد ميكروفونًا في هذا الجهاز.' : 'لم يُسمح باستخدام الميكروفون. التسجيل يعمل في الموقع بعد السماح به، وليس في صفحة التجربة.'; }
  }
  ready.then(() => { if (!canKeep()) msg.textContent = 'هذا المتصفح لا يسمح بحفظ التسجيلات.'; draw(); });
  draw();
  return () => { stop?.(); stop = null; };
}
