import { h, button, icon, put } from '../ui.js';
import { say, hasArabicVoice, naturalVoice, VOICES } from '../audio.js';
import { skillReport } from './report.js';
import { LANGS } from './welcome.js';
import { WORLDS, ALL_STOPS, AGES, arabicDigits, pic } from '../content.js';
import { patchChild, removeChild, streak, dayKey, totalStars } from '../progress.js';
import { boardGrid } from './board.js';
import * as accounts from '../accounts.js';

const LOOK = { sun: 'الشمس', sea: 'البحر', rose: 'الورد', forest: 'الغابة' };

let passed = 0; // the gate stays open for five minutes

export default function parents(root, app) {
  let unwatch = null;
  root.append(h('header', { class: 'bar' }, button('round', 'رجوع إلى الخريطة', icon.close, () => app.go('map')), h('h1', {}, 'ركن الأهل')));
  if (Date.now() - passed < 300000) area(); else gate();
  return () => unwatch?.();

  function gate() {
    const a = 6 + Math.floor(Math.random() * 4), b = 3 + Math.floor(Math.random() * 6);
    const input = h('input', { id: 'gate', inputmode: 'numeric', maxlength: 3, autocomplete: 'off', 'data-focus': true });
    const msg = h('p', { class: 'note', role: 'alert' });
    root.append(h('form', { class: 'gate', onsubmit: e => {
      e.preventDefault();
      const v = input.value.trim().replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d));
      if (Number(v) === a * b) { passed = Date.now(); app.go('parents'); } else { put(msg, 'الناتج غير صحيح. يمكنكم المحاولة مرة أخرى.'); input.value = ''; input.focus(); }
    } }, h('label', { for: 'gate' }, 'هذا القسم للأهل. كم الناتج؟'), h('p', { class: 'sum' }, `${arabicDigits(a)} × ${arabicDigits(b)}`), input, msg, h('button', { class: 'btn primary wide', type: 'submit' }, 'دخول')));
  }

  function savedNote() {
    const p = h('p', { class: 'help' }), now = () => { put(p, accounts.lastSaved() ? 'التقدّم محفوظ في الحساب.' : navigator.onLine === false ? 'سيُحفظ التقدّم عند توفّر الإنترنت.' : 'يُحفظ التقدّم الآن…'); };
    now(); unwatch = accounts.watch(now); return p;
  }
  function voicePick() { // only where the page offers natural voices
    const row = h('div', { class: 'row', hidden: true }, h('span', { class: 'lab', id: 'v-l' }, 'اختيار الصوت'));
    naturalVoice.then(ok => { if (!ok) return; row.hidden = false; const all = ['auto', ...VOICES], b = all.map((v, i) => h('button', { type: 'button', class: 'level', 'aria-pressed': String(app.state.settings.speaker === v), onclick: e => { app.set({ ...app.state, settings: { ...app.state.settings, speaker: v } }); b.forEach(x => x.setAttribute('aria-pressed', String(x === e.currentTarget))); say([`أحسنت يا ${app.child.name}! إجابة صحيحة.`]); } }, i ? `صوت ${arabicDigits(i)}` : 'زيد وليلى')); row.append(h('div', { class: 'levels', role: 'group', 'aria-labelledby': 'v-l' }, b)); });
    return row;
  }
  function accountBox() {
    const s = accounts.status(), msg = h('p', { class: 'error', role: 'alert' });
    if (s === 'setup') return h('p', {}, 'لم يُفعَّل تسجيل الدخول بعد. يُحفظ التقدّم على هذا الجهاز.');
    if (s !== 'in') return h('div', {}, h('p', {}, 'التقدّم محفوظ على هذا الجهاز، وسيُرسل إلى الحساب عند الدخول.'), button('', '', null, () => app.go('account'), 'تسجيل الدخول'));
    const box = h('div', { class: 'remove' }), leave = async f => { put(msg, ''); if (await f().catch(() => false)) app.go('account'); else put(msg, 'لم تنجح العملية. تأكّدوا من الإنترنت ثم حاولوا مرة أخرى.'); };
    const usual = () => box.replaceChildren(button('', '', null, () => leave(accounts.logout), 'تسجيل الخروج'), button('quiet danger', '', icon.clear, () => box.replaceChildren(h('p', {}, 'سيُحذف الحساب وكل بيانات الأطفال نهائيًا، من كل الأجهزة.'), button('danger', '', null, () => leave(accounts.remove), 'نعم، احذف كل شيء'), button('', '', null, usual, 'إبقاء')), 'حذف الحساب'));
    usual();
    return h('div', {}, h('p', {}, h('b', { dir: 'ltr' }, accounts.email())), savedNote(), box, msg);
  }

  function area() {
    const c = app.child, set = p => { app.set(patchChild(app.state, c.id, p)); };
    const kids = h('div', { class: 'kids' }, app.state.children.map(k => h('button', { type: 'button', class: 'kid', 'aria-pressed': String(k.id === c.id), onclick: () => { app.set({ ...app.state, active: k.id }); app.go('parents'); } },
      h('img', { src: pic(k.avatar), alt: '' }), h('span', {}, k.name))),
      h('button', { type: 'button', class: 'kid add', onclick: () => app.go('welcome') }, h('span', { class: 'ico', svg: icon.plus }), h('span', {}, 'إضافة طفل')));
    const finished = ALL_STOPS.filter(s => c.done[s.id]).length, days = streak(c.days, dayKey());
    const fact = (n, t) => h('li', {}, `${t} `, h('b', {}, n));
    const toggle = (label, hint, on, change) => h('label', { class: 'toggle' }, h('span', {}, h('b', {}, label), h('small', {}, hint)),
      (() => { const i = h('input', { type: 'checkbox', role: 'switch', onchange: e => change(e.target.checked) }); i.checked = on; return i; })());
    const settings = p => app.set({ ...app.state, settings: { ...app.state.settings, ...p } });

    const name = h('input', { id: 'rename', maxlength: 16, value: c.name, onchange: () => { set({ name: name.value.trim() || c.name }); app.go('parents'); } });
    const remove = h('div', { class: 'remove' }, button('quiet danger', '', icon.clear, () => remove.replaceChildren(
      h('p', {}, `سيُحذف ${c.name} وكل تقدّمه من هذا الجهاز.`),
      button('danger', '', null, () => { app.set(removeChild(app.state, c.id)); app.go('parents'); }, 'نعم، احذف'), button('', '', null, () => app.go('parents'), 'إبقاء')), `حذف ${c.name}`));

    root.append(h('div', { class: 'parent' },
      !app.canSave && h('p', { class: 'warn' }, 'هذا المتصفح لا يسمح بحفظ التقدّم. سيضيع عند إغلاق الصفحة.'),
      kids,
      h('section', {}, h('h2', {}, `تقدّم ${c.name}`),
        h('ul', { class: 'facts' }, fact(`${arabicDigits(finished)} من ${arabicDigits(ALL_STOPS.length)}`, 'المحطات:'), fact(arabicDigits(totalStars(c)), 'النجوم:'), fact(arabicDigits(days), 'الأيام المتتالية:')),
        boardGrid(c),
        h('ul', { class: 'log' }, WORLDS.map((w, i) => { const n = w.stops.filter(x => c.done[x.id]).length;
          return h('li', {}, h('span', {}, w.name), h('span', { class: 'meter', role: 'img', 'aria-label': `${n} من ${w.stops.length}` }, h('i', { style: `width:${n / w.stops.length * 100}%` })), h('small', {}, `${arabicDigits(n)} / ${arabicDigits(w.stops.length)}`)); }))),
      h('section', {}, h('h2', {}, `مهارات ${c.name}`), skillReport(c, true), button('', '', icon.repeat, () => app.go('pretest'), 'إعادة اختبار البداية')),
      h('section', {}, h('h2', {}, 'العمر والمستوى'),
        h('div', { class: 'row' }, h('span', { class: 'lab', id: 'gen-l' }, 'ولد أم بنت؟'), h('div', { class: 'levels', role: 'group', 'aria-labelledby': 'gen-l' }, [['boy', 'ولد'], ['girl', 'بنت']].map(([k, t]) => h('button', { type: 'button', class: 'level', 'aria-pressed': String(c.gender === k), onclick: () => { set({ gender: k }); app.go('parents'); } }, t)))),
        h('div', { class: 'row' }, h('span', { class: 'lab', id: 'age-l' }, 'العمر'), h('div', { class: 'ages', role: 'group', 'aria-labelledby': 'age-l' }, AGES.map(a => h('button', { type: 'button', class: 'age', 'aria-pressed': String(a === c.age), onclick: () => { set({ age: a }); app.go('parents'); } }, arabicDigits(a))))),
        h('div', { class: 'row' }, h('span', { class: 'lab', id: 'lvl-l' }, 'نقطة البداية'), h('div', { class: 'levels', role: 'group', 'aria-labelledby': 'lvl-l' }, WORLDS.slice(0, 4).map((w, i) => h('button', { type: 'button', class: 'level', 'aria-pressed': String(i + 1 === c.level), onclick: () => { set({ level: i + 1 }); app.go('parents'); } }, w.name)))),
        h('p', { class: 'help' }, 'يحدّدها اختبار البداية، ويمكن تغييرها هنا. كل ما قبلها يبقى مفتوحًا للمراجعة.')),
      h('section', {}, h('h2', {}, 'الإعدادات'),
        toggle('فتح كل المحطات', 'اختيار أي درس بحرّية', c.openAll, v => set({ openAll: v })),
        h('div', { class: 'row' }, h('span', { class: 'lab', id: 'lang-l' }, 'اللغة'), h('div', { class: 'levels', role: 'group', 'aria-labelledby': 'lang-l' }, LANGS.map(([k]) => h('button', { type: 'button', class: 'level', 'aria-pressed': String(app.state.settings.lang === k), onclick: () => { settings({ lang: k }); app.go('parents'); } }, { ar: 'عربي', en: 'English', both: 'عربي + English' }[k])))),
        voicePick(),
        h('div', { class: 'row' }, h('span', { class: 'lab', id: 'look-l' }, 'ألوان التطبيق'), h('div', { class: 'looks', role: 'group', 'aria-labelledby': 'look-l' }, Object.entries(LOOK).map(([k, t]) => h('button', { type: 'button', class: 'look', 'data-look': k, 'aria-pressed': String(app.state.settings.look === k), onclick: () => { settings({ look: k }); app.go('parents'); } }, h('i'), h('span', {}, t))))),
        button('', '', icon.sound, () => app.go('voices'), 'تسجيل الأصوات بصوت العائلة'),
        toggle('صوت الرفيق', 'نطق الحروف والكلمات', app.state.settings.voice, v => settings({ voice: v })),
        toggle('المؤثرات الصوتية', 'لا تعمل أبدًا أثناء التلاوة', app.state.settings.sfx, v => settings({ sfx: v })),
        h('div', { class: 'row' }, h('label', { for: 'rename' }, 'اسم الطفل'), name), remove),
      accounts.status() !== 'none' && h('section', { class: 'about' }, h('h2', {}, 'الحساب'), accountBox()),
      h('section', { class: 'about' }, h('h2', {}, 'عن هذه النسخة'),
        h('p', {}, accounts.status() === 'none' ? 'نسخة تجريبية خاصة. يُحفظ التقدّم على هذا الجهاز فقط، ولا توجد إعلانات.' : 'لا توجد إعلانات. نحفظ اسم الطفل وعمره وتقدّمه ورسوماته فقط.'),
        h('p', {}, h('b', {}, 'المصحف: '), 'مصحف المدينة النبوية الرقمي، رواية حفص، مجمع الملك فهد لطباعة المصحف الشريف.'),
        h('p', {}, h('b', {}, 'التلاوة: '), 'المصحف المعلّم بصوت الشيخ محمود خليل الحصري، والمرتّل بصوت الشيخ محمد صديق المنشاوي. للتجربة الخاصة فقط، ويلزم إذن قبل النشر.'),
        h('p', {}, h('b', {}, 'نطق الحروف: '), 'صوت الجهاز، ما لم تسجّل العائلة صوتها. ', !hasArabicVoice() && 'لم نجد صوتًا عربيًا على هذا الجهاز. يمكن إضافته من إعدادات الجهاز.'),
        button('', '', icon.sound, () => say(['أَسَد', 'بَطّة', 'تاج']), 'تجربة الصوت'),
        h('p', {}, h('small', {}, 'الرسوم: Fluent Emoji من Microsoft برخصة MIT، وصور صُنعت لهذا التطبيق. الخط: Baloo Bhaijaan 2 برخصة OFL.')))));
  }
}
