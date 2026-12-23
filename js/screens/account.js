import { h, button, icon, land, kid, put } from '../ui.js';
import * as accounts from '../accounts.js';
import { forgetCode } from '../pin.js';

const GOOGLE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#4285f4" d="M22.6 12.200c0-.7-.1-1.4-.2-2H12v3.900h6a5.1 5.1 0 01-2.2 3.3v2.800h3.600c2-1.900 3.200-4.700 3.200-8z"/><path fill="#34a853" d="M12 23c3 0 5.500-1 7.300-2.700l-3.600-2.800c-1 .7-2.200 1.100-3.700 1.100-2.900 0-5.300-1.900-6.200-4.500H2.200v2.800A11 11 0 0012 23z"/><path fill="#fbbc05" d="M5.800 14.100a6.600 6.600 0 010-4.200V7.100H2.200a11 11 0 000 9.800z"/><path fill="#ea4335" d="M12 5.400c1.600 0 3 .6 4.200 1.600l3.200-3.200A11 11 0 002.200 7.100l3.600 2.800C6.700 7.300 9.100 5.400 12 5.400z"/></svg>';
const explain = (e, mode) => {
  const t = `${e?.message ?? ''}`.toLowerCase(), s = e?.status;
  if (navigator.onLine === false || /fetch|network/.test(t)) return 'لا يوجد اتصال بالإنترنت. يمكنكم المحاولة بعد قليل.';
  if (s === 429 || /rate/.test(t)) return 'أرسلنا رسالة قبل قليل. يمكنكم المحاولة بعد ربع ساعة، وتفقّد البريد غير المرغوب.';
  if (/confirm/.test(t)) return 'لم يُؤكَّد البريد بعد. الرابط في الرسالة التي أرسلناها إليكم.';
  if (/already|registered/.test(t)) return 'هذا البريد مسجّل من قبل. يمكنكم الدخول به.';
  if (mode === 'in' && s >= 400 && s < 500) return 'البريد أو كلمة السرّ غير صحيحة.';
  return 'لم تنجح العملية. يمكنكم المحاولة مرة أخرى.';
};

/** Login, new account, forgotten password. `mode`: in · up · forgot · new */
export default function account(root, app, { mode = 'in', note = '' } = {}) {
  const card = h('div', { class: 'login' });
  root.append(land('letters'), h('div', { class: 'welcome' }, h('div', { class: 'hello' }, h('h1', {}, 'رحلتي مع القرآن'), h('p', { class: 'lead' }, 'من الحرف الأول إلى قراءة المصحف، خطوة صغيرة كل يوم.'), h('div', { class: 'both-kids' }, kid('girl', 'wave'), kid('boy', 'wave'))), card));
  let onScreen = true;
  if (accounts.status() === 'in' && mode !== 'new') signedIn(); else if (accounts.status() === 'offline') offline(); else form();

  function offline() { card.replaceChildren(h('h2', {}, 'لا يوجد اتصال بالإنترنت'), h('p', {}, 'نحتاج إليه أول مرة فقط، لتسجيل الدخول.'), button('primary wide', '', icon.repeat, () => location.reload(), 'المحاولة مرة أخرى')); }
  function signedIn() {
    const msg = h('p', { class: 'error', role: 'alert' });
    card.replaceChildren(h('h2', {}, 'حساب الأهل'), h('p', { dir: 'auto' }, accounts.email()), button('primary wide', '', icon.next, () => app.go('map'), 'متابعة'),
      button('quiet', '', null, async () => { if (await accounts.logout()) app.go('account'); else put(msg, 'لم نستطع حفظ التقدّم بعد، فلم نسجّل الخروج. تأكّدوا من الإنترنت.'); }, 'تسجيل الخروج'), msg);
  }
  function form() {
    const T = { in: ['أهلًا بعودتكم', 'دخول'], up: ['حساب جديد للأهل', 'إنشاء الحساب'], forgot: ['نسيت كلمة السرّ', 'إرسال الرابط'], new: ['كلمة سرّ جديدة', 'حفظ'] }[mode];
    const mail = h('input', { id: 'email', type: 'email', autocomplete: 'email', dir: 'ltr', required: true });
    const pass = h('input', { id: 'password', type: 'password', autocomplete: mode === 'in' ? 'current-password' : 'new-password', dir: 'ltr', minlength: mode === 'in' ? null : 8, required: true });
    const msg = h('p', { class: 'error', role: 'alert' }, note), ok = h('p', { class: 'okay', role: 'status' });
    const go = h('button', { class: 'btn primary wide', type: 'submit' }, T[1]);
    const to = m => { mode = m; note = ''; form(); };
    card.replaceChildren(...[h('h2', {}, T[0]),
      ['in', 'up'].includes(mode) && accounts.google() ? h('button', { type: 'button', class: 'btn wide google', onclick: () => { try { sessionStorage.setItem('fresh-login', '1'); accounts.withGoogle(); } catch { /* the browser leaves the page */ } } }, h('span', { class: 'ico', svg: GOOGLE }), h('span', {}, 'المتابعة بحساب Google')) : '',
      ['in', 'up'].includes(mode) && accounts.google() ? h('p', { class: 'or' }, 'أو بالبريد الإلكتروني') : '',
      h('form', { novalidate: true, onsubmit: async e => {
        e.preventDefault(); put(msg, ''); put(ok, '');
        const m = mail.value.trim(), p = pass.value;
        if (mode !== 'new' && !/^\S+@\S+\.\S+$/.test(m)) { put(msg, 'نحتاج إلى بريد إلكتروني صحيح.'); mail.focus(); return; }
        if (['up', 'new'].includes(mode) && p.length < 8) { put(msg, 'كلمة السرّ ٨ أحرف على الأقل.'); pass.focus(); return; }
        if (mode === 'in' && !p) { put(msg, 'نحتاج إلى كلمة السرّ.'); pass.focus(); return; }
        go.disabled = true;
        try {
          if (mode === 'in') { await accounts.login(m, p); forgetCode(); }
          else if (mode === 'forgot') { await accounts.forgot(m); put(ok, 'أرسلنا رابطًا إلى بريدكم، إن كان مسجّلًا لدينا.'); return; }
          else if (mode === 'new') { await accounts.newPassword(p); forgetCode(); }
          else if (await accounts.signup(m, p)) { put(ok, 'بقيت خطوة: افتحوا الرسالة التي أرسلناها إلى بريدكم، واضغطوا رابط التأكيد.'); return; }
          if (onScreen) app.go('map');
        } catch (x) { put(msg, explain(x, mode)); } finally { go.disabled = false; }
      } }, mode !== 'new' ? [h('label', { for: 'email' }, 'البريد الإلكتروني'), mail] : '', mode !== 'forgot' ? [h('label', { for: 'password' }, 'كلمة السرّ'), pass] : '', msg, ok, go),
      mode === 'in' ? [button('quiet', '', null, () => to('up'), 'ليس لدينا حساب بعد'), button('quiet', '', null, () => to('forgot'), 'نسيت كلمة السرّ')] : mode === 'new' ? '' : button('quiet', '', null, () => to('in'), 'لدينا حساب'),
      mode === 'up' ? h('p', { class: 'help' }, 'الحساب للأهل فقط. نحفظ اسم الطفل وعمره وتقدّمه ورسوماته، ويمكنكم حذف كل شيء في أي وقت.') : ''].flat());
  }
  return () => { onScreen = false; };
}
