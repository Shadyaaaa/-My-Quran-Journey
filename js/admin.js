// Numbers and accounts for the owner. Children's names are never sent here.
import { h, button } from './ui.js';
import { WORLDS, arabicDigits } from './content.js';

const root = document.getElementById('admin');
const day = t => t ? new Intl.DateTimeFormat('ar-EG', { dateStyle: 'medium' }).format(new Date(t)) : 'لم يبدأ بعد';
const stop = (title, text, action) => root.replaceChildren(h('h1', {}, title), h('p', {}, text), ...(action ? [action] : []));
const link = (href, text) => h('a', { href, class: 'btn', style: 'color:inherit;text-decoration:none;margin-top:14px' }, text);

async function load() {
  let r; try { r = await fetch('/api/admin'); } catch { return stop('لا يوجد اتصال', 'يمكن المحاولة بعد قليل.', button('', '', null, load, 'إعادة المحاولة')); }
  if (r.status === 401) return stop('إدارة التطبيق', 'سجّلوا الدخول في التطبيق أولًا، ثم عودوا إلى هذه الصفحة.', link('./', 'إلى تسجيل الدخول'));
  if (r.status === 403) return stop('هذا الحساب ليس مديرًا', 'يحتاج الحساب إلى الدور admin من لوحة Netlify، ثم تسجيل الخروج والدخول من جديد.', link('./', 'إلى التطبيق'));
  if (!r.ok) return stop('لم تُحمَّل البيانات', 'حدث خطأ في الخادم.', button('', '', null, load, 'إعادة المحاولة'));
  show((await r.json()).families);
}
const count = (list, keys) => keys.map(([k, name]) => [name, list.filter(x => x === k).length]);
function bars(rows) { const max = Math.max(1, ...rows.map(r => r[1])); return h('ul', { class: 'bars' }, rows.map(([n, v]) => h('li', {}, h('span', {}, n), h('span', {}, h('i', { style: `width:${v / max * 100}%` })), h('b', {}, arabicDigits(v))))); }

function show(families) {
  const ages = families.flatMap(f => f.ages), levels = families.flatMap(f => f.levels), week = Date.now() - 7 * 864e5;
  const fact = (n, t) => h('li', {}, `${t} `, h('b', {}, arabicDigits(n))), body = h('tbody');
  const search = h('input', { id: 'search', type: 'search', dir: 'auto', oninput: () => rows() }), msg = h('p', { class: 'error', role: 'alert' });
  function rows() {
    const q = search.value.trim().toLowerCase();
    body.replaceChildren(...families.filter(f => f.email.toLowerCase().includes(q)).sort((a, b) => (b.last ?? '').localeCompare(a.last ?? '')).map(f => {
      const cell = h('td');
      const usual = () => cell.replaceChildren(f.me ? 'هذا حسابكم' : button('quiet danger', '', null, () => cell.replaceChildren(button('danger', '', null, async e => {
        const b = e.currentTarget; b.disabled = true; const r = await fetch(`/api/admin?id=${encodeURIComponent(f.id)}`, { method: 'DELETE' }).catch(() => null);
        if (r?.ok) { families = families.filter(x => x !== f); show(families); } else { msg.textContent = 'لم يُحذف الحساب. يمكن المحاولة مرة أخرى.'; usual(); }
      }, 'تأكيد الحذف النهائي'), button('quiet', '', null, usual, 'إبقاء')), 'حذف'));
      usual();
      return h('tr', {}, h('td', { dir: 'auto' }, f.email), h('td', { 'data-l': 'الأطفال' }, arabicDigits(f.ages.length)), h('td', { 'data-l': 'الدروس' }, arabicDigits(f.stops)), h('td', { 'data-l': 'آخر نشاط' }, day(f.last)), cell);
    }));
    if (!body.childElementCount) body.append(h('tr', {}, h('td', { colspan: 5 }, q ? 'لا يوجد حساب بهذا البريد.' : 'لا توجد حسابات بعد.')));
  }
  root.replaceChildren(h('header', {}, h('h1', {}, 'إدارة التطبيق'), button('', '', null, load, 'تحديث'), link('./', 'إلى التطبيق')),
    h('ul', { class: 'facts' }, fact(families.length, 'العائلات:'), fact(ages.length, 'الأطفال:'), fact(families.filter(f => f.last && Date.parse(f.last) > week).length, 'عائلات نشطة هذا الأسبوع:'), fact(families.reduce((n, f) => n + f.stops, 0), 'الدروس المكتملة:')),
    h('div', { class: 'two' }, h('section', {}, h('h2', {}, 'أعمار الأطفال'), bars(count(ages, [4, 5, 6, 7, 8, 9, 10].map(a => [a, arabicDigits(a)])))), h('section', {}, h('h2', {}, 'نقطة البداية'), bars(count(levels, WORLDS.map((w, i) => [i + 1, w.name]))))),
    h('h2', {}, 'الحسابات'), h('label', { for: 'search' }, 'بحث بالبريد'), search, msg, h('table', { class: 'people' }, h('thead', {}, h('tr', {}, ['البريد', 'الأطفال', 'الدروس', 'آخر نشاط', ''].map(t => h('th', {}, t)))), body));
  rows();
}
load();
