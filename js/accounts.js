// The parent's account. Only the online version has one; elsewhere everything here stays quiet.
import { join } from './family.js';
import { empty } from './progress.js';

const online = !!document.querySelector('meta[name=accounts]');
let id = null, app = null, user = null, settings = null, state = online ? 'checking' : 'none', timer = null, busy = null, saved = null;
const watchers = new Set();
const tell = () => watchers.forEach(f => f());
/** none · checking · setup (not switched on yet) · offline · out · in */
export const status = () => state;
export const wanted = () => online && state !== 'setup';
export const email = () => user?.email ?? '';
export const google = () => !!settings?.providers?.google;
export const lastSaved = () => saved;
export const watch = f => { watchers.add(f); return () => watchers.delete(f); };

/** Where to open the app: the map, the login, or choosing a new password. */
export async function start(a) {
  app = a;
  if (!online) return ['map'];
  if (app.state.owner && !location.hash) { connect(); return ['map']; } // opens at once, also without internet
  return await connect() === 'recovery' ? ['account', { mode: 'new' }] : [wanted() && state !== 'in' ? 'account' : 'map'];
}
async function connect() {
  let kind = null;
  try {
    id ??= await import('./vendor/identity.js');
    settings = await id.getSettings();
  } catch { state = navigator.onLine === false ? 'offline' : 'setup'; tell(); return null; }
  try { const r = await id.handleAuthCallback(); kind = r?.type ?? null; } catch { kind = 'expired'; }
  if (location.hash) history.replaceState(null, '', location.pathname);
  user = await id.getUser().catch(() => null);
  state = user ? 'in' : 'out'; tell();
  if (user) await enter();
  return kind;
}
async function enter() {
  state = 'in';
  // Children of another family on this device are never mixed into this account.
  if (app.state.owner && app.state.owner !== user.id) app.keep({ ...empty(), settings: app.state.settings });
  app.keep({ ...app.state, owner: user.id });
  await sync(); tell();
}
/** Exchanges progress with the account. Repeating it is harmless. */
export function sync() {
  if (state !== 'in') return Promise.resolve(false);
  return busy ??= (async () => {
    try {
      const sent = app.state;
      const r = await fetch('/api/family', { method: 'PUT', signal: AbortSignal.timeout(15000), headers: { 'content-type': 'application/json' }, body: JSON.stringify({ children: sent.children, deleted: sent.deleted }) });
      if (r.status === 401) { state = 'out'; tell(); return false; }
      if (!r.ok) return false;
      const f = join(await r.json(), app.state), s = app.state, all = s === sent; // something may have changed meanwhile
      app.keep({ ...s, ...f, active: f.children.some(c => c.id === s.active) ? s.active : f.children[0]?.id ?? null });
      if (all) saved = new Date(); tell(); return all;
    } catch { return false; } finally { busy = null; }
  })();
}
export function changed() { saved = null; tell(); if (state !== 'in') return; clearTimeout(timer); timer = setTimeout(sync, 2500); }
if (online) {
  addEventListener('online', () => state === 'in' ? sync() : app?.state.owner && connect());
  document.addEventListener('visibilitychange', () => { if (document.hidden && timer) { clearTimeout(timer); sync(); } });
}

export async function login(mail, password) { user = await id.login(mail, password); await enter(); }
/** Returns true when the parent must first confirm the address by email. */
export async function signup(mail, password) {
  const u = await id.signup(mail, password);
  if (!settings.autoconfirm && !u.confirmedAt) return true;
  user = await id.getUser() ?? u; await enter(); return false;
}
export const withGoogle = () => id.oauthLogin('google');
export const forgot = mail => id.requestPasswordRecovery(mail);
export const newPassword = password => id.updateUser({ password });
function clear() { clearTimeout(timer); user = null; state = 'out'; app.keep({ ...empty(), settings: app.state.settings }); tell(); }
/** Leaves this device clean, but only once everything is safely in the account. */
export async function logout() { clearTimeout(timer); if (busy) await busy; if (!await sync() && !await sync()) return false; await id.logout().catch(() => {}); clear(); return true; }
export async function remove() {
  const r = await fetch('/api/family', { method: 'DELETE' }); if (!r.ok) return false;
  await id.logout().catch(() => {}); clear(); return true;
}
