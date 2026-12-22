import { h, button, icon, guide } from '../ui.js';
import { say } from '../audio.js';
import { AVATARS } from '../content.js';
import { addChild } from '../progress.js';

const NAMES = { rabbit: 'أرنب', cat_face: 'قطة', fox: 'ثعلب', lion: 'أسد', camel: 'جمل', duck: 'بطة' };

export default function welcome(root, app) {
  let avatar = AVATARS[0];
  const g = guide(say);
  const input = h('input', { id: 'child-name', maxlength: 16, autocomplete: 'off', enterkeyhint: 'go' });
  const picks = AVATARS.map(a => h('button', { type: 'button', class: 'avatar', 'aria-label': NAMES[a], 'aria-pressed': String(a === avatar), onclick: e => {
    avatar = a; picks.forEach(p => p.setAttribute('aria-pressed', String(p === e.currentTarget)));
  } }, h('img', { src: `assets/pics/${a}.svg`, alt: '' })));
  const form = h('form', { onsubmit: e => {
    e.preventDefault();
    app.set(addChild(app.state, { name: input.value.trim() || 'بطل الرحلة', avatar }));
    app.go('map');
  } },
    h('label', { for: 'child-name' }, 'ما اسم الطفل؟'), input,
    h('fieldset', {}, h('legend', {}, 'هيّا نختار رفيق الرحلة'), h('div', { class: 'avatars' }, picks)),
    h('button', { class: 'btn primary wide', type: 'submit' }, h('span', { class: 'ico', svg: icon.next }), h('span', {}, 'هيّا نبدأ')));
  root.append(app.child && button('round close', 'رجوع', icon.close, () => app.go('parents')) || '',
    h('div', { class: 'welcome' }, h('div', { class: 'hello' }, h('h1', {}, 'رحلتي مع القرآن'), g.el), form));
  g.tell('أهلًا! أنا الهُدهُد. هيّا نرحل معًا من الحروف إلى القرآن!');
}
