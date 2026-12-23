// The door to the parents' area: a four-digit code that the parents choose.
import { h, button, icon, put } from '../ui.js';
import { arabicDigits } from '../content.js';
import * as accounts from '../accounts.js';
import { hasCode, setCode, checkCode, waitLeft, failed, digits, isCode, tooEasy } from '../pin.js';

let passed = 0; // the door stays open for two minutes, for moving between the parents' screens
export const isOpen = () => Date.now() - passed < 120000;
export const lock = () => { passed = 0; };
export const keepOpen = () => { passed = Date.now(); };

const box = (id, label) => { const i = h('input', { id, class: 'code', type: 'password', inputmode: 'numeric', autocomplete: 'off', maxlength: 4, 'data-lpignore': 'true' }); i.addEventListener('input', () => { i.value = digits(i.value).replace(/\D/g, ''); }); return [h('label', { for: id }, label), i, i]; };
/** Two boxes for a new code. `read()` gives the code, or shows why it cannot be used. */
export function newCodeFields(prefix = 'code') {
  const [l1, a] = box(`${prefix}-new`, 'رمز جديد من ٤ أرقام'), [l2, b] = box(`${prefix}-again`, 'نكتبه مرة أخرى للتأكيد'), msg = h('p', { class: 'error', role: 'alert' });
  return { el: h('div', { class: 'codes' }, h('div', {}, l1, a), h('div', {}, l2, b), msg), read() {
    const x = digits(a.value), y = digits(b.value), no = (t, f) => { put(msg, t); f.focus(); return null; };
    if (!isCode(x)) return no('الرمز ٤ أرقام.', a);
    if (tooEasy(x)) return no('هذا الرمز سهل التخمين. نختار رمزًا آخر.', a);
    if (x !== y) { b.value = ''; return no('الرمزان غير متطابقين.', b); }
    put(msg, ''); return x;
  } };
}
const waiting = msg => { const s = waitLeft(); if (!s) return false; put(msg, `محاولات كثيرة. ننتظر ${arabicDigits(s)} ثانية ثم نحاول.`); return true; };

/** Shows the right door in `host` and calls `open` once the parent is through. */
export function gate(host, open) {
  const form = h('div', { class: 'gate' }); host.append(form);
  const through = () => { keepOpen(); open(); };
  if (hasCode()) ask(); else sum(false);

  function ask() {
    const [label, input] = box('code', 'رمز الأهل'), msg = h('p', { class: 'note', role: 'alert' });
    form.replaceChildren(h('form', { onsubmit: async e => {
      e.preventDefault(); if (waiting(msg)) return; const v = digits(input.value); if (!isCode(v)) { put(msg, 'الرمز ٤ أرقام.'); return; }
      if (await checkCode(v)) through(); else { input.value = ''; input.focus(); if (!waiting(msg)) put(msg, 'الرمز غير صحيح.'); }
    } }, h('span', { class: 'ico big', svg: icon.lock }), label, input, msg, h('button', { class: 'btn primary wide', type: 'submit' }, 'دخول')), button('quiet', '', null, forgot, 'نسيت الرمز'));
    input.focus({ preventScroll: true });
  }
  function forgot() {
    if (accounts.status() !== 'in') return sum(true);
    const msg = h('p', { class: 'note', role: 'alert' });
    form.replaceChildren(h('p', {}, 'لأمان حسابكم: سجّلوا الخروج، ثم ادخلوا من جديد. بعدها نختار رمزًا جديدًا. يبقى التقدّم محفوظًا.'), button('primary wide', '', null, async () => { if (await accounts.logout()) location.reload(); else put(msg, 'لم نستطع حفظ التقدّم بعد، فلم نسجّل الخروج. تأكّدوا من الإنترنت.'); }, 'تسجيل الخروج'), button('quiet', '', null, ask, 'رجوع'), msg);
  }
  function sum(hard) { // before there is a code, or when it is forgotten on a device without an account
    const r = (lo, n) => lo + Math.floor(Math.random() * n), a = hard ? r(13, 15) : r(6, 4), b = hard ? r(13, 15) : r(3, 6), msg = h('p', { class: 'note', role: 'alert' });
    const input = h('input', { id: 'gate', inputmode: 'numeric', maxlength: 4, autocomplete: 'off', 'data-focus': true });
    form.replaceChildren(h('form', { onsubmit: e => {
      e.preventDefault(); if (hard && waiting(msg)) return;
      if (Number(digits(input.value)) === a * b) create(); else { if (hard) failed(); if (!waiting(msg)) put(msg, 'الناتج غير صحيح. يمكنكم المحاولة مرة أخرى.'); input.value = ''; input.focus(); }
    } }, h('label', { for: 'gate' }, 'هذا القسم للأهل. كم الناتج؟'), h('p', { class: 'sum' }, `${arabicDigits(a)} × ${arabicDigits(b)}`), input, msg, h('button', { class: 'btn primary wide', type: 'submit' }, 'التالي')));
    input.focus({ preventScroll: true });
  }
  function create() {
    const f = newCodeFields();
    form.replaceChildren(h('form', { onsubmit: async e => { e.preventDefault(); const c = f.read(); if (!c) return; await setCode(c); through(); } },
      h('b', {}, 'نختار رمز الأهل'), h('p', { class: 'help' }, 'يحمي الإعدادات وإضافة الأطفال. لا نخبر به الأطفال!'), f.el, h('button', { class: 'btn primary wide', type: 'submit' }, 'حفظ الرمز')));
  }
}
/** Change the code: the old one first, then the new one twice. */
export function changeCode() {
  const [label, old] = box('code-old', 'الرمز الحالي'), f = newCodeFields('change'), msg = h('p', { class: 'note', role: 'alert' }), ok = h('p', { class: 'okay', role: 'status' });
  const form = h('form', { class: 'change-code', hidden: true, onsubmit: async e => {
    e.preventDefault(); put(ok, ''); put(msg, ''); if (waiting(msg)) return;
    const v = digits(old.value); if (!isCode(v)) { put(msg, 'نكتب الرمز الحالي أولًا.'); old.focus(); return; }
    const n = f.read(); if (!n) return;
    if (!await checkCode(v)) { old.value = ''; old.focus(); if (!waiting(msg)) put(msg, 'الرمز الحالي غير صحيح.'); return; }
    await setCode(n); form.reset(); put(ok, 'تغيّر الرمز.');
  } }, h('div', {}, label, old), f.el, msg, ok, h('button', { class: 'btn primary', type: 'submit' }, 'حفظ الرمز الجديد'));
  const b = button('', '', icon.lock, () => { form.hidden = !form.hidden; if (!form.hidden) old.focus(); }, 'تغيير رمز الأهل');
  return h('div', {}, b, form);
}
