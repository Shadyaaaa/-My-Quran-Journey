import { h, button, icon, stars } from '../ui.js';
import { say, hasArabicVoice } from '../audio.js';
import { STOPS, letter, arabicDigits } from '../content.js';
import { SURAHS } from '../quran-data.js';
import { patchChild, removeChild, streak, dayKey, totalStars } from '../progress.js';
import { boardGrid } from './board.js';

let passed = 0; // the gate stays open for five minutes

export default function parents(root, app) {
  root.append(h('header', { class: 'bar' }, button('round', 'رجوع إلى الخريطة', icon.close, () => app.go('map')), h('h1', {}, 'ركن الأهل')));
  if (Date.now() - passed < 300000) area(); else gate();

  function gate() {
    const a = 6 + Math.floor(Math.random() * 4), b = 3 + Math.floor(Math.random() * 6);
    const input = h('input', { id: 'gate', inputmode: 'numeric', maxlength: 3, autocomplete: 'off', 'data-focus': true });
    const msg = h('p', { class: 'note', role: 'alert' });
    root.append(h('form', { class: 'gate', onsubmit: e => {
      e.preventDefault();
      const v = input.value.trim().replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d));
      if (Number(v) === a * b) { passed = Date.now(); app.go('parents'); } else { msg.textContent = 'الناتج غير صحيح. يمكنكم المحاولة مرة أخرى.'; input.value = ''; input.focus(); }
    } }, h('label', { for: 'gate' }, 'هذا القسم للأهل. كم الناتج؟'), h('p', { class: 'sum' }, `${arabicDigits(a)} × ${arabicDigits(b)}`), input, msg, h('button', { class: 'btn primary wide', type: 'submit' }, 'دخول')));
  }

  function area() {
    const c = app.child, set = p => { app.set(patchChild(app.state, c.id, p)); };
    const kids = h('div', { class: 'kids' }, app.state.children.map(k => h('button', { type: 'button', class: 'kid', 'aria-pressed': String(k.id === c.id), onclick: () => { app.set({ ...app.state, active: k.id }); app.go('parents'); } },
      h('img', { src: `assets/pics/${k.avatar}.svg`, alt: '' }), h('span', {}, k.name))),
      h('button', { type: 'button', class: 'kid add', onclick: () => app.go('welcome') }, h('span', { class: 'ico', svg: icon.plus }), h('span', {}, 'إضافة طفل')));
    const finished = STOPS.filter(s => c.done[s.id]).length, days = streak(c.days, dayKey());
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
        h('ul', { class: 'facts' }, fact(`${arabicDigits(finished)} من ${arabicDigits(STOPS.length)}`, 'المحطات:'), fact(arabicDigits(totalStars(c)), 'النجوم:'), fact(arabicDigits(days), 'الأيام المتتالية:')),
        boardGrid(c),
        h('ul', { class: 'log' }, STOPS.map(s => h('li', {}, h('span', {}, s.kind === 'letter' ? `حرف ${letter(s.id).name}` : `سورة ${SURAHS[s.surah].name}`), c.done[s.id] ? stars(c.done[s.id]) : h('small', {}, 'لم تكتمل بعد'))))),
      h('section', {}, h('h2', {}, 'الإعدادات'),
        toggle('فتح كل المحطات', `يمكن لـ${c.name} اختيار أي درس`, c.openAll, v => set({ openAll: v })),
        toggle('صوت الهدهد', 'نطق الحروف والكلمات', app.state.settings.voice, v => settings({ voice: v })),
        toggle('المؤثرات الصوتية', 'لا تعمل أبدًا أثناء التلاوة', app.state.settings.sfx, v => settings({ sfx: v })),
        h('div', { class: 'row' }, h('label', { for: 'rename' }, 'اسم الطفل'), name), remove),
      h('section', { class: 'about' }, h('h2', {}, 'عن هذه النسخة'),
        h('p', {}, 'نسخة تجريبية خاصة. يُحفظ التقدّم على هذا الجهاز فقط، ولا توجد إعلانات.'),
        h('p', {}, h('b', {}, 'المصحف: '), 'مصحف المدينة النبوية الرقمي، رواية حفص، مجمع الملك فهد لطباعة المصحف الشريف.'),
        h('p', {}, h('b', {}, 'التلاوة: '), 'المصحف المعلّم بصوت الشيخ محمود خليل الحصري. للتجربة الخاصة فقط، ويلزم إذن قبل النشر.'),
        h('p', {}, h('b', {}, 'نطق الحروف: '), 'صوت الجهاز مؤقتًا، إلى أن تُضاف تسجيلات معلّم. ', !hasArabicVoice() && 'لم نجد صوتًا عربيًا على هذا الجهاز. يمكن إضافته من إعدادات الجهاز.'),
        button('', '', icon.sound, () => say('أسد. بطة. تفاحة'), 'تجربة الصوت'),
        h('p', {}, h('small', {}, 'الرسوم: Fluent Emoji من Microsoft برخصة MIT. الخط: Baloo Bhaijaan 2 برخصة OFL.')))));
  }
}
