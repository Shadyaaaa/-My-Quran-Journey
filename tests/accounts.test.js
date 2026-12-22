import test from 'node:test';
import assert from 'node:assert/strict';
import { tidy, join } from '../js/family.js';
import { familyHandler, adminHandler } from '../netlify/lib/handlers.mjs';

const kid = (id, more = {}) => ({ id, name: 'سام', avatar: 'fox', done: {}, days: [], openAll: false, art: {}, age: 6, level: 1, talked: '', gender: 'boy', today: { day: '', n: 0 }, tests: [], updated: 1, ...more });
const fam = (...children) => ({ children, deleted: [] });

test('joining two devices keeps all progress, in any order, and can repeat', () => {
  const a = fam(kid('c1', { done: { alif: 3, ba: 1 }, days: ['2026-12-21'], name: 'قديم', updated: 5 })), b = fam(kid('c1', { done: { ba: 2, ta: 1 }, days: ['2026-12-22'], name: 'جديد', updated: 9 }), kid('c2'));
  const x = join(a, b), y = join(b, a), c = x.children.find(k => k.id === 'c1');
  assert.deepEqual(c.done, { alif: 3, ba: 2, ta: 1 }); assert.equal(c.name, 'جديد'); assert.deepEqual(c.days, ['2026-12-21', '2026-12-22']);
  assert.deepEqual(y.children.find(k => k.id === 'c1'), c); assert.deepEqual(join(x, b), x);
});
test('a child deleted on one device does not come back from another', () => {
  const r = join({ children: [], deleted: ['c1'] }, fam(kid('c1', { updated: 99 }), kid('c2'))); assert.deepEqual(r.children.map(c => c.id), ['c2']);
});
test('the server stores only what a family may store', () => {
  const r = tidy({ children: [kid('c1', { name: 'x'.repeat(500), avatar: '"><img>', done: { alif: 3, '<b>': 3, ba: 99 }, days: ['2026-12-22', 'junk'], art: { mosque: { dome: '#e5415e', wall: 'url(x)' } }, secret: 'no', updated: 1e15 }), kid('../x'), null, 7], deleted: ['ok1', {}] });
  assert.equal(r.children.length, 1); const c = r.children[0];
  assert.equal(c.name.length, 16); assert.equal(c.avatar, 'rabbit_face'); assert.deepEqual(c.done, { alif: 3 }); assert.deepEqual(c.days, ['2026-12-22']); assert.deepEqual(c.art, { mosque: { dome: '#e5415e' } }); assert.ok(!('secret' in c)); assert.ok(c.updated <= Date.now());
  assert.equal(tidy({ children: Array.from({ length: 40 }, (_, i) => kid(`k${i}`)) }).children.length, 12);
  for (const bad of [null, 5, [], {}]) assert.deepEqual(tidy(bad), { children: [], deleted: [] });
});
function world(user) {
  const data = new Map(), meta = new Map(), gone = [];
  return { data, gone, as(u) { user = u; return this; }, getUser: async () => user, checkOrigin: r => { if (r.headers.get('origin') !== 'https://app.test') throw new Error('origin'); },
    store: { get: async k => data.get(k) ?? null, setJSON: async (k, v, o) => { data.set(k, structuredClone(v)); meta.set(k, o.metadata); }, delete: async k => { data.delete(k); meta.delete(k); }, getMetadata: async k => meta.has(k) ? { metadata: meta.get(k) } : null },
    admin: { deleteUser: async id => { gone.push(id); }, listUsers: async () => [{ id: 'u1', email: 'a@x.test' }, { id: 'u2', email: 'b@x.test' }, { id: 'boss', email: 'c@x.test' }] } };
}
const req = (method, body, origin = 'https://app.test', q = '') => new Request(`https://app.test/api${q}`, { method, headers: { origin }, body: body === undefined ? undefined : typeof body === 'string' ? body : JSON.stringify(body) });

test('family endpoint: login needed, and each parent sees only their own children', async () => {
  const w = world(null), h = r => familyHandler(w)(r);
  for (const m of ['GET', 'PUT', 'DELETE']) assert.equal((await h(req(m, m === 'PUT' ? {} : undefined))).status, 401);
  w.as({ id: 'u1' }); assert.equal((await h(req('PUT', fam(kid('c1', { done: { alif: 2 } }))))).status, 200);
  w.as({ id: 'u2' }); assert.deepEqual((await (await h(req('GET'))).json()).children, []);
  await h(req('PUT', { ...fam(kid('c1', { name: 'لص' })), id: 'u1', owner: 'u1' })); assert.equal(w.data.get('u1').children[0].name, 'سام');
  w.as({ id: 'u1' }); const r = await (await h(req('PUT', fam(kid('c1', { done: { ba: 1 } }))))).json(); assert.deepEqual(r.children[0].done, { alif: 2, ba: 1 });
});
test('family endpoint: refuses other sites, oversized and broken data', async () => {
  const w = world({ id: 'u1' }), h = familyHandler(w);
  assert.equal((await h(req('PUT', fam(), 'https://evil.test'))).status, 403); assert.equal((await h(req('DELETE', undefined, 'https://evil.test'))).status, 403);
  assert.equal((await h(req('PUT', 'x'.repeat(200001)))).status, 413); assert.equal((await h(req('PUT', '{'))).status, 400); assert.equal((await h(req('POST', {}))).status, 405); assert.equal(w.data.size, 0);
});
test('deleting the account removes the data and the login', async () => {
  const w = world({ id: 'u1' }), h = familyHandler(w); await h(req('PUT', fam(kid('c1')))); await h(req('DELETE')); assert.equal(w.data.size, 0); assert.deepEqual(w.gone, ['u1']);
});
test('admin endpoint: admins only, and no child names', async () => {
  const w = world({ id: 'u1' }); await familyHandler(w)(req('PUT', fam(kid('c1', { name: 'سرّي', done: { alif: 1 } }))));
  const h = adminHandler(w); for (const u of [null, { id: 'u1' }, { id: 'u1', roles: ['member'] }]) { w.as(u); for (const m of ['GET', 'DELETE']) assert.equal((await h(req(m, undefined, undefined, '?id=u2'))).status, u ? 403 : 401); }
  w.as({ id: 'boss', roles: ['admin'] }); const text = await (await h(req('GET'))).text(); assert.ok(!text.includes('سرّي')); const f = JSON.parse(text).families; assert.equal(f.length, 3); assert.deepEqual([f[0].ages, f[0].stops], [[6], 1]);
  assert.equal((await h(req('DELETE', undefined, undefined, '?id=boss'))).status, 400, 'cannot delete yourself'); assert.equal((await h(req('DELETE', undefined, 'https://evil.test', '?id=u1'))).status, 403);
  assert.equal((await h(req('DELETE', undefined, undefined, '?id=u1'))).status, 200); assert.ok(!w.data.has('u1'));
});
