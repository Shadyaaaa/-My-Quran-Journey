// Time to rest: a calm goodbye. Only a parent can add more time.
import { h, button, icon, kid, land } from '../ui.js';
import { gate } from './parents.js';
import { moreTime } from '../clock.js';
export default function rest(root, app) {
  const box = h('section', { class: 'stage' }), c = app.child;
  root.append(land('letters'), box);
  const calmly = () => box.replaceChildren(h('div', { class: 'panel' }, kid(undefined, 'wave'), h('h1', {}, `أحسنت اليوم يا ${c.name}!`), h('p', {}, 'حان وقت الراحة. نلعب ونتحرّك ونشرب الماء، ونلتقي غدًا إن شاء الله.'),
    button('', '', icon.gear, () => { box.replaceChildren(h('div', { class: 'panel' }, h('p', {}, 'للأهل: نضيف ١٥ دقيقة أخرى؟'))); gate(box.firstChild, () => { moreTime(c.id, app.state.settings.limit, 15); app.go('map'); }); }, 'للأهل: وقت إضافي')));
  calmly();
}
