import { h, button, icon, put, kid } from '../ui.js';
import { introduce } from '../audio.js';
import { minutesToday } from '../clock.js';
import { arabicName } from '../names.js';
import { skillReport } from './report.js';
import { LANGS } from './welcome.js';
import { WORLDS, ALL_STOPS, AGES, arabicDigits, pic } from '../content.js';
import { patchChild, removeChild, streak, dayKey, totalStars } from '../progress.js';
import { gate, isOpen, keepOpen, changeCode } from './gate.js';
import { support, balance } from '../progress.js';
import { boardGrid } from './board.js';
import * as accounts from '../accounts.js';

const HELP = { more: 'الآن: مساعدة أكثر. تلميح بعد أول خطأ، وخيارات أقلّ، ووقت أهدأ.', usual: 'الآن: مساعدة عادية.', less: 'الآن: مساعدة أقلّ، لأن الأداء ممتاز. نترك له فرصة التفكير وحده.' };
const LOOK = { sun: 'النهار', sea: 'البحر', rose: 'الورد', forest: 'الغابة' };

export default function parents(root, app) {
  let unwatch = null;
  root.append(h('header', { class: 'bar' }, button('round', 'رجوع إلى الخريطة', icon.close, () => app.go('map')), h('h1', {}, 'ركن الأهل')));
  if (isOpen()) { keepOpen(); area(); } else gate(root, () => app.go('parents'));
  return () => unwatch?.();

  function savedNote() {
    const p = h('p', { class: 'help' }), now = () => { put(p, accounts.lastSaved() ? 'التقدّم محفوظ في الحساب.' : navigator.onLine === false ? 'سيُحفظ التقدّم عند توفّر الإنترنت.' : 'يُحفظ التقدّم الآن…'); };
    now(); unwatch = accounts.watch(now); return p;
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
      h('img', { src: pic(k.avatar), alt: '' }), h('span', {}, app.state.settings.lang === 'en' ? k.name : arabicName(k.name)))),
      h('button', { type: 'button', class: 'kid add', onclick: () => app.go('welcome') }, h('span', { class: 'ico', svg: icon.plus }), h('span', {}, 'إضافة طفل')));
    const finished = ALL_STOPS.filter(s => c.done[s.id]).length, days = streak(c.days, dayKey());
    const fact = (n, t) => h('li', {}, `${t} `, h('b', {}, n));
    const toggle = (label, hint, on, change) => h('label', { class: 'toggle' }, h('span', {}, h('b', {}, label), h('small', {}, hint)),
      (() => { const i = h('input', { type: 'checkbox', role: 'switch', onchange: e => change(e.target.checked) }); i.checked = on; return i; })());
    // Changing boy or girl changes the companion and how the app speaks, so a slip of the finger is caught first.
    const sure = h('div', { class: 'confirm', role: 'alertdialog', 'aria-label': 'تأكيد التغيير', hidden: true });
    function askGender(k) {
      if (k === c.gender) { sure.hidden = true; return; }
      sure.replaceChildren(kid(k, 'wave'), h('div', {}, h('b', {}, k === 'girl' ? `هل ${c.name} بنت؟` : `هل ${c.name} ولد؟`), h('p', {}, k === 'girl' ? 'ستصير الرفيقة ليلى، وتخاطبها بصيغة البنت. يبقى التقدّم كما هو.' : 'سيصير الرفيق زيد، ويخاطبه بصيغة الولد. يبقى التقدّم كما هو.'),
        h('div', { class: 'row' }, button('primary', '', icon.check, () => { set({ gender: k }); app.go('parents'); introduce(k); }, 'نعم، نغيّر'), button('', '', null, () => { sure.hidden = true; }, 'إبقاء كما هو'))));
      sure.hidden = false; sure.querySelector('.primary').focus({ preventScroll: true });
    }
    const choice = (id, label, key, list, help) => h('div', { class: 'row' }, h('span', { class: 'lab', id }, label), h('div', { class: 'levels', role: 'group', 'aria-labelledby': id }, list.map(([v, t]) => h('button', { type: 'button', class: 'level', 'aria-pressed': String(app.state.settings[key] === v), onclick: () => { settings({ [key]: v }); app.go('parents'); } }, t))), help && h('p', { class: 'help' }, help));
    const settings = p => app.set({ ...app.state, settings: { ...app.state.settings, ...p } });

    const name = h('input', { id: 'rename', maxlength: 16, value: app.state.children.find(x => x.id === c.id).name, onchange: () => { set({ name: name.value.trim() || c.name }); app.go('parents'); } });
    const remove = h('div', { class: 'remove' }, button('quiet danger', '', icon.clear, () => remove.replaceChildren(
      h('p', {}, `سيُحذف ${c.name} وكل تقدّمه من هذا الجهاز.`),
      button('danger', '', null, () => { app.set(removeChild(app.state, c.id)); app.go('parents'); }, 'نعم، احذف'), button('', '', null, () => app.go('parents'), 'إبقاء')), `حذف ${c.name}`));

    root.append(h('div', { class: 'parent' },
      !app.canSave && h('p', { class: 'warn' }, 'هذا المتصفح لا يسمح بحفظ التقدّم. سيضيع عند إغلاق الصفحة.'),
      kids,
      h('section', {}, h('h2', {}, `تقدّم ${c.name}`),
        h('ul', { class: 'facts' }, fact(`${arabicDigits(finished)} من ${arabicDigits(ALL_STOPS.length)}`, 'المحطات:'), fact(arabicDigits(totalStars(c)), 'النجوم:'), fact(arabicDigits(days), 'الأيام المتتالية:'), fact(arabicDigits(balance(c)), 'النقاط:')),
        boardGrid(c),
        h('ul', { class: 'log' }, WORLDS.map((w, i) => { const n = w.stops.filter(x => c.done[x.id]).length;
          return h('li', {}, h('span', {}, w.name), h('span', { class: 'meter', role: 'img', 'aria-label': `${n} من ${w.stops.length}` }, h('i', { style: `width:${n / w.stops.length * 100}%` })), h('small', {}, `${arabicDigits(n)} / ${arabicDigits(w.stops.length)}`)); }))),
      h('section', {}, h('h2', {}, `مهارات ${c.name}`), skillReport(c, true), button('', '', icon.repeat, () => app.go('pretest'), 'إعادة اختبار البداية')),
      h('section', {}, h('h2', {}, 'العمر والمستوى'),
        h('div', { class: 'row' }, h('span', { class: 'lab', id: 'gen-l' }, 'ولد أم بنت؟'), h('div', { class: 'levels', role: 'group', 'aria-labelledby': 'gen-l' }, [['boy', 'ولد'], ['girl', 'بنت']].map(([k, t]) => h('button', { type: 'button', class: 'level', 'aria-pressed': String(c.gender === k), onclick: () => askGender(k) }, t)))), sure,
        h('div', { class: 'row' }, h('span', { class: 'lab', id: 'age-l' }, 'العمر'), h('div', { class: 'ages', role: 'group', 'aria-labelledby': 'age-l' }, AGES.map(a => h('button', { type: 'button', class: 'age', 'aria-pressed': String(a === c.age), onclick: () => { set({ age: a }); app.go('parents'); } }, arabicDigits(a))))),
        h('div', { class: 'row' }, h('span', { class: 'lab', id: 'lvl-l' }, 'نقطة البداية'), h('div', { class: 'levels', role: 'group', 'aria-labelledby': 'lvl-l' }, WORLDS.slice(0, 4).map((w, i) => h('button', { type: 'button', class: 'level', 'aria-pressed': String(i + 1 === c.level), onclick: () => { set({ level: i + 1 }); app.go('parents'); } }, w.name)))),
        h('div', { class: 'row' }, h('span', { class: 'lab', id: 'sup-l' }, 'المساعدة أثناء الدروس'), h('div', { class: 'levels', role: 'group', 'aria-labelledby': 'sup-l' }, [['auto', 'تلقائية'], ['more', 'أكثر'], ['usual', 'عادية'], ['less', 'أقلّ']].map(([k, t]) => h('button', { type: 'button', class: 'level', 'aria-pressed': String(c.support === k), onclick: () => { set({ support: k }); app.go('parents'); } }, t))), h('p', { class: 'help' }, HELP[support(c)])),
        h('p', { class: 'help' }, 'يحدّدها اختبار البداية، ويمكن تغييرها هنا. كل ما قبلها يبقى مفتوحًا للمراجعة.')),
      h('section', {}, h('h2', {}, 'الإعدادات'),
        h('div', { class: 'row' }, h('span', { class: 'lab', id: 'lang-l' }, 'اللغة'), h('div', { class: 'levels', role: 'group', 'aria-labelledby': 'lang-l' }, LANGS.map(([k]) => h('button', { type: 'button', class: 'level', 'aria-pressed': String(app.state.settings.lang === k), onclick: () => { settings({ lang: k }); app.go('parents'); } }, { ar: 'عربي', en: 'English', both: 'عربي + English' }[k])))),
        app.state.settings.lang !== 'en' && h('div', { class: 'row' }, h('span', { class: 'lab', id: 'dig-l' }, 'شكل الأرقام'), h('div', { class: 'levels', role: 'group', 'aria-labelledby': 'dig-l' }, [['ar', '١ ٢ ٣'], ['en', '1 2 3']].map(([k, t]) => { const b = h('button', { type: 'button', class: 'level', dir: 'ltr', 'aria-pressed': String(app.state.settings.digits === k), onclick: () => { settings({ digits: k }); app.go('parents'); } }); b.textContent = t; return b; })), h('p', { class: 'help' }, 'يتغيّر شكل الأرقام في التطبيق كله، ما عدا صفحات المصحف.')),
        h('div', { class: 'row' }, h('span', { class: 'lab', id: 'look-l' }, 'ألوان التطبيق'), h('div', { class: 'looks', role: 'group', 'aria-labelledby': 'look-l' }, Object.entries(LOOK).map(([k, t]) => h('button', { type: 'button', class: 'look', 'data-look': k, 'aria-pressed': String(app.state.settings.look === k), onclick: () => { settings({ look: k }); app.go('parents'); } }, h('i'), h('span', {}, t))))),
        button('', '', icon.sound, () => app.go('voices'), 'تسجيل الأصوات بصوت العائلة'),
        toggle('صوت الرفيق', 'نطق الحروف والكلمات', app.state.settings.voice, v => settings({ voice: v })),
        toggle('المؤثرات الصوتية', 'لا تعمل أبدًا أثناء التلاوة', app.state.settings.sfx, v => settings({ sfx: v })),
        toggle('ساحة المرح', 'ألعاب للمرح فقط، تُفتح بالنقاط التي يجمعها الطفل من الدروس', app.state.settings.fun, v => settings({ fun: v })),
        toggle('العالم الإنجليزي', 'عالم منفصل للحروف الإنجليزية، والشرح بالعربية', app.state.settings.english, v => settings({ english: v })),
        toggle('عالم الرياضيات', 'الأعداد والأشكال والجمع والطرح والضرب', app.state.settings.math !== false, v => settings({ math: v })),
        toggle('اليد المساعدة', 'تشير إلى الخطوة التالية عندما يتوقّف الطفل', app.state.settings.hints, v => settings({ hints: v })),
        choice('lim-l', 'وقت اللعب اليومي', 'limit', [[0, 'بلا حدّ'], [15, '١٥ دقيقة'], [30, '٣٠ دقيقة'], [45, '٤٥ دقيقة'], [60, 'ساعة']], `لعبنا اليوم ${arabicDigits(minutesToday(c.id))} دقيقة على هذا الجهاز. عند انتهاء الوقت تظهر شاشة راحة لطيفة، ولا ينقطع درس ولا تلاوة.`),
        choice('pace-l', 'سرعة الحروف', 'pace', [['calm', 'هادئة'], ['usual', 'عادية'], ['fast', 'سريعة']]),
        h('div', { class: 'row' }, h('label', { for: 'rename' }, 'اسم الطفل'), name), remove),
      accounts.status() !== 'none' && h('section', { class: 'about' }, h('h2', {}, 'الحساب'), accountBox()),
      h('section', { class: 'about' }, h('h2', {}, 'الأمان والخصوصية'), changeCode(),
        h('ul', { class: 'promises' }, ['رمز الأهل محفوظ مشفّرًا على هذا الجهاز فقط.', 'تسجيلات الطفل لا تُحفظ ولا تُرسل.', 'لا إعلانات، ولا مشتريات، ولا روابط خارجية للطفل.', 'لا نتتبّع الطفل، ولا نبيع أي بيانات.'].map(t => h('li', {}, t)))),
      h('section', { class: 'about' }, h('h2', {}, 'عن هذه النسخة'),
        h('p', {}, accounts.status() === 'none' ? 'نسخة تجريبية خاصة. يُحفظ التقدّم على هذا الجهاز فقط، ولا توجد إعلانات.' : 'لا توجد إعلانات. نحفظ اسم الطفل وعمره وتقدّمه ورسوماته فقط.'),
        h('p', {}, h('b', {}, 'المصحف: '), 'مصحف المدينة النبوية الرقمي، رواية حفص، مجمع الملك فهد لطباعة المصحف الشريف.'),
        h('p', {}, h('b', {}, 'التلاوة: '), 'المصحف المعلّم بصوت الشيخ محمود خليل الحصري، والمرتّل بصوت الشيخ محمد صديق المنشاوي. للتجربة الخاصة فقط، ويلزم إذن قبل النشر.'),
        h('p', {}, h('b', {}, 'نطق الحروف: '), 'بصوت زيد وليلى، أو بصوت العائلة. ما لم يُسجَّل بعد يظهر مكتوبًا دون صوت.'),
        h('div', { class: 'row' }, button('', '', icon.sound, () => introduce('girl'), 'صوت ليلى'), button('', '', icon.sound, () => introduce('boy'), 'صوت زيد')),
        h('p', {}, h('small', {}, 'الرسوم: Fluent Emoji من Microsoft برخصة MIT، وصور صُنعت لهذا التطبيق. الخط: Baloo Bhaijaan 2 برخصة OFL.')))));
  }
}
