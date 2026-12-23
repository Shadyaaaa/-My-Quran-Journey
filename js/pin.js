// The parents' four-digit code. Only a salted, slow hash is kept, on this device. Wrong tries make the next one wait longer.
const KEY = 'quran-journey-code', ROUNDS = 210000, FREE = 5;
const read = () => { try { const d = JSON.parse(localStorage.getItem(KEY)); return d && typeof d.hash === 'string' && typeof d.salt === 'string' ? d : null; } catch { return null; } };
const write = d => localStorage.setItem(KEY, JSON.stringify(d));
const hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
async function hash(code, salt) {
  const k = await crypto.subtle.importKey('raw', new TextEncoder().encode(code), 'PBKDF2', false, ['deriveBits']);
  return hex(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: new TextEncoder().encode(salt), iterations: ROUNDS }, k, 256));
}
export const digits = s => s.trim().replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d));
export const isCode = s => /^\d{4}$/.test(s);
/** Codes a child would try first. */
export const tooEasy = s => /^(\d)\1{3}$/.test(s) || '01234567890'.includes(s) || '9876543210'.includes(s);
export const hasCode = () => !!read();
export async function setCode(code) { const salt = hex(crypto.getRandomValues(new Uint8Array(16))); write({ salt, hash: await hash(code, salt), fails: 0, until: 0 }); }
export const forgetCode = () => { try { localStorage.removeItem(KEY); } catch { /* nothing kept */ } };
/** Seconds until the next try is allowed. */
export const waitLeft = () => Math.max(0, Math.ceil(((read()?.until ?? 0) - Date.now()) / 1000));
export function failed() { const d = read(); if (!d) return; d.fails = (d.fails || 0) + 1; if (d.fails >= FREE) d.until = Date.now() + Math.min(900, 60 * 2 ** (d.fails - FREE)) * 1000; write(d); }
export async function checkCode(code) {
  const d = read(); if (!d || waitLeft()) return false;
  if (await hash(code, d.salt) === d.hash) { write({ ...d, fails: 0, until: 0 }); return true; }
  failed(); return false;
}
