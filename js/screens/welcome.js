import { h, button, icon, guide, land } from '../ui.js';
import { say } from '../audio.js';
import { AVATARS, AGES, arabicDigits, pic } from '../content.js';
import * as accounts from '../accounts.js';
import { addChild } from '../progress.js';

const NAMES = { rabbit_face: 'أرنب', cat_face: 'قطة', lion: 'أسد', panda: 'باندا', fox: 'ثعلب', bear: 'دب', frog: 'ضفدع', elephant: 'فيل' };

/** The parent adds a child: name, age, companion. The pre-test comes next. */
export default function welcome(root, app) {
  let avatar = AVATARS[0], age = null;
  const g = guide(say), input = h('input', { id: 'child-name', maxlength: 16, autocomplete: 'off', required: true });
  const note = h('p', { class: 'error', role: 'alert' });
  const group = (items, make, pick) => { const all = items.map(x => { const b = make(x); b.addEventListener('click', () => { pick(x); all.forEach(o => o.setAttribute('aria-pressed', String(o === b))); }); return b; }); return all; };
  const ages = group(AGES, a => h('button', { type: 'button', class: 'age', 'aria-pressed': 'false', 'aria-label': `${arabicDigits(a)} سنوات` }, arabicDigits(a)), a => { age = a; note.textContent = ''; });
  const picks = group(AVATARS, a => h('button', { type: 'button', class: 'avatar', 'aria-label': NAMES[a], 'aria-pressed': String(a === avatar) }, h('img', { src: pic(a), alt: '' })), a => { avatar = a; });
  const form = h('form', { novalidate: true, onsubmit: e => {
    e.preventDefault(); const name = input.value.trim();
    if (!name) { note.textContent = 'نحتاج إلى اسم الطفل، ليناديه الهدهد به.'; input.focus(); return; }
    if (!age) { note.textContent = 'نحتاج إلى العمر، لنختار الأسئلة المناسبة.'; ages[0].focus(); return; }
    app.set(addChild(app.state, { name, avatar, age })); app.go('pretest');
  } },
    h('label', { for: 'child-name' }, 'ما اسم الطفل؟'), input,
    h('fieldset', {}, h('legend', {}, 'كم عمره؟'), h('div', { class: 'ages' }, ages)),
    h('fieldset', {}, h('legend', {}, 'من يرافقنا في الرحلة؟'), h('div', { class: 'avatars' }, picks)), note,
    h('button', { class: 'btn primary wide', type: 'submit' }, h('span', { class: 'ico', svg: icon.next }), h('span', {}, 'التالي')));
  root.append(land('letters'), !app.child && accounts.status() === 'in' ? button('quiet out', '', null, () => app.go('account'), 'الحساب') : '', app.child ? button('round close', 'رجوع', icon.close, () => app.go('parents')) : '',
    h('div', { class: 'welcome' }, h('div', { class: 'hello' }, h('h1', {}, 'رحلتي مع القرآن'), g.el), form));
  g.tell('أهلًا بالأهل! عرّفوني على بطل الرحلة.');
}
