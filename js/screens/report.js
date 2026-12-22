// The skill report: what the last test measured, and what changed since the first one.
import { h } from '../ui.js';
import { SKILLS, WORLDS, letter, arabicDigits } from '../content.js';

export function skillReport(c, full = false) {
  const t = c.tests.at(-1); if (!t) return h('p', { class: 'help' }, 'لم يُختبر بعد');
  const first = c.tests[0], names = t.missed.map(m => letter(m)?.name ?? m);
  return h('div', { class: 'skills' }, SKILLS.map((name, i) => {
    const s = t.scores[i + 1], pct = s ? Math.round(s[0] / s[1] * 100) : 0;
    return h('div', { class: 'skill' }, h('span', {}, name), h('span', { class: `meter ${s ? pct >= 80 ? 'good' : 'some' : 'none'}` }, h('i', { style: `width:${pct}%` })),
      h('b', { dir: 'ltr' }, s ? `${arabicDigits(pct)}٪` : '–'), h('small', { class: 'why' }, s ? `${arabicDigits(s[0])} من ${arabicDigits(s[1])}` : i + 1 < t.level ? 'أسهل من مستواه، فلم يُسأل عنها' : 'أصعب من مستواه الآن'));
  }), names.length ? h('p', { class: 'help' }, `تحتاج إلى مراجعة: ${names.join('، ')}`) : '',
    full ? h('p', { class: 'help' }, `آخر اختبار: ${arabicDigits(t.day.split('-').reverse().join('/'))}`) : '',
    full && first !== t && first.level !== t.level ? h('p', { class: 'help' }, `من ${WORLDS[first.level - 1].name} إلى ${WORLDS[t.level - 1].name} منذ الاختبار الأول`) : '');
}
