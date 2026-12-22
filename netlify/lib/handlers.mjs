// The rules of the two endpoints, separate from Netlify so they can be tested.
import { tidy, join } from '../../js/family.js';

const json = (body, status = 200) => Response.json(body, { status, headers: { 'cache-control': 'no-store' } });
const EMPTY = { children: [], deleted: [] };
const MAX = 200_000;

/** GET the family, PUT to join this device's copy into it, DELETE the account and everything in it. Always the caller's own. */
export const familyHandler = ({ getUser, store, admin, checkOrigin }) => async req => {
  if (req.method !== 'GET') { try { checkOrigin(req); } catch { return json({ error: 'origin' }, 403); } }
  const user = await getUser();
  if (!user) return json({ error: 'login' }, 401);
  if (req.method === 'GET') return json(tidy(await store.get(user.id, { type: 'json' }) ?? EMPTY));
  if (req.method === 'DELETE') { await store.delete(user.id); await admin.deleteUser(user.id); return json({ ok: true }); }
  if (req.method !== 'PUT') return json({ error: 'method' }, 405);
  const text = await req.text();
  if (text.length > MAX) return json({ error: 'size' }, 413);
  let sent; try { sent = tidy(JSON.parse(text)); } catch { return json({ error: 'json' }, 400); }
  const family = join(tidy(await store.get(user.id, { type: 'json' }) ?? EMPTY), sent);
  // The summary is all the admin page can see: no names.
  const summary = { ages: family.children.map(c => c.age), levels: family.children.map(c => c.level), stops: family.children.reduce((n, c) => n + Object.keys(c.done).length, 0), at: new Date().toISOString() };
  await store.setJSON(user.id, family, { metadata: summary });
  return json(family);
};

/** For people with the "admin" role: numbers and accounts, never children's names. */
export const adminHandler = ({ getUser, store, admin, checkOrigin }) => async req => {
  const user = await getUser();
  if (!user) return json({ error: 'login' }, 401);
  if (!user.roles?.includes('admin')) return json({ error: 'role' }, 403);
  if (req.method === 'DELETE') {
    try { checkOrigin(req); } catch { return json({ error: 'origin' }, 403); }
    const id = new URL(req.url).searchParams.get('id');
    if (!id || id === user.id) return json({ error: 'id' }, 400);
    await store.delete(id); await admin.deleteUser(id); return json({ ok: true });
  }
  if (req.method !== 'GET') return json({ error: 'method' }, 405);
  const users = [];
  for (let page = 1; page <= 10; page++) { const some = await admin.listUsers({ page, perPage: 100 }); users.push(...some); if (some.length < 100) break; }
  const families = [];
  for (let i = 0; i < users.length; i += 20) families.push(...await Promise.all(users.slice(i, i + 20).map(async u => {
    const m = (await store.getMetadata(u.id))?.metadata ?? {};
    return { id: u.id, email: u.email ?? '', joined: u.createdAt ?? null, confirmed: !!u.confirmedAt, me: u.id === user.id, ages: m.ages ?? [], levels: m.levels ?? [], stops: m.stops ?? 0, last: m.at ?? null };
  })));
  return json({ families });
};
