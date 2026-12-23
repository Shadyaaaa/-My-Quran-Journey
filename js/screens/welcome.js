import { arabicName, isLatin } from '../names.js';
import { h, button, icon, land, kid, put, setCompanion, companionName } from '../ui.js';
import { introduce } from '../audio.js';
import { AVATARS, AGES, arabicDigits, pic } from '../content.js';
import * as accounts from '../accounts.js';
import { hasCode, setCode } from '../pin.js';
import { newCodeFields } from './gate.js';
import { addChild } from '../progress.js';
import { setLanguage } from '../i18n.js';

const NAMES = { rabbit_face: 'أرنب', cat: 'قطة', lion: 'أسد', panda: 'باندا', fox: 'ثعلب', bear: 'دب', frog: 'ضفدع', elephant: 'فيل' };
export const LANGS = [['ar', 'العربية'], ['en', 'الإنجليزية'], ['both', 'العربية والإنجليزية']];

/** The parent adds a child: name, boy or girl, age, companion. The skill test comes next. */
export default function welcome(root, app, keep = {}) {
  let { avatar = AVATARS[0], age = null, gender = null, name = '' } = keep;
  setLanguage(app.state.settings.lang, gender === 'girl');
  const input = h('input', { id: 'child-name', maxlength: 16, autocomplete: 'off', value: name }), note = h('p', { class: 'error', role: 'alert' });
  const arabicHint = h('p', { class: 'help', 'aria-live': 'polite' }), hint = () => { const n = input.value.trim(); put(arabicHint, isLatin(n) && app.state.settings.lang !== 'en' ? `نكتبه بالعربية: ${arabicName(n)}` : ''); }; input.addEventListener('input', hint); hint();
  const pair = h('div', { class: 'both-kids', 'data-pick': gender }, kid('girl', 'wave'), kid('boy', 'wave'));
  const group = (items, make, picked, pick) => { const all = items.map(x => { const b = make(x); b.setAttribute('aria-pressed', String(x === picked)); b.addEventListener('click', () => { pick(x); put(note, ''); all.forEach(o => o.setAttribute('aria-pressed', String(o === b))); }); return b; }); return all; };
  const hello = h('p', { class: 'hello-line', 'aria-live': 'polite' });
  const genders = group(['boy', 'girl'], x => h('button', { type: 'button', class: `who ${x}` }, kid(x), h('span', {}, x === 'boy' ? 'ولد' : 'بنت')), gender, x => { gender = x; pair.dataset.pick = x; setCompanion(x); setLanguage(app.state.settings.lang, x === 'girl'); put(hello, `أهلًا! أنا ${companionName()}، صديق الرحلة.`); introduce(x); });
  const ages = group(AGES, a => h('button', { type: 'button', class: 'age', 'aria-label': `${arabicDigits(a)} سنوات` }, arabicDigits(a)), age, a => { age = a; });
  const picks = group(AVATARS, a => h('button', { type: 'button', class: 'avatar', 'aria-label': NAMES[a] }, h('img', { src: pic(a), alt: '' })), avatar, a => { avatar = a; });
  const codes = hasCode() ? null : newCodeFields('first'); // chosen once, with the first child
  const form = h('form', { novalidate: true, onsubmit: async e => {
    e.preventDefault(); const n = input.value.trim(); let code = null;
    if (!n) { put(note, 'نحتاج إلى اسم الطفل، لنناديه به.'); input.focus(); return; }
    if (!gender) { put(note, 'ولد أم بنت؟ نحتاج إليه لنخاطبه كما يجب.'); genders[0].focus(); return; }
    if (!age) { put(note, 'نحتاج إلى العمر، لنختار الأسئلة المناسبة.'); ages[0].focus(); return; }
    if (codes) { code = codes.read(); if (!code) return; await setCode(code); }
    setCompanion(gender); app.set(addChild(app.state, { name: n, avatar, age, gender })); app.go('pretest');
  } },
    h('label', { for: 'child-name' }, 'ما اسم الطفل؟'), input, arabicHint,
    h('fieldset', {}, h('legend', {}, 'ولد أم بنت؟'), h('div', { class: 'whos' }, genders), hello),
    h('fieldset', {}, h('legend', {}, 'كم عمره؟'), h('div', { class: 'ages' }, ages)),
    h('fieldset', {}, h('legend', {}, 'من يرافقنا في الرحلة؟'), h('div', { class: 'avatars' }, picks)),
    codes && h('fieldset', { class: 'code-field' }, h('legend', {}, 'رمز الأهل'), h('p', { class: 'help' }, 'يحمي الإعدادات وإضافة الأطفال. لا نخبر به الأطفال!'), codes.el), note,
    h('button', { class: 'btn primary wide', type: 'submit' }, h('span', { class: 'ico', svg: icon.next }), h('span', {}, 'التالي')));
  const langs = h('div', { class: 'worlds langs', role: 'group', 'aria-label': 'اللغة' }, LANGS.map(([k, t]) => h('button', { type: 'button', 'aria-current': app.state.settings.lang === k ? 'true' : null, onclick: () => { app.set({ ...app.state, settings: { ...app.state.settings, lang: k } }); app.go('welcome', { avatar, age, gender, name: input.value }); } }, { ar: 'العربية', en: 'English', both: 'العربية + English' }[k])));
  root.append(land('letters'), !app.child && accounts.status() === 'in' ? button('quiet out', '', null, () => app.go('account'), 'الحساب') : '', app.child ? button('round close', 'رجوع', icon.close, () => app.go('parents')) : '',
    h('div', { class: 'welcome' }, h('div', { class: 'hello' }, langs, h('h1', {}, 'رحلتي مع القرآن'), h('p', { class: 'lead' }, 'أهلًا بالأهل! عرّفونا على بطل الرحلة.'), pair), form));
}
