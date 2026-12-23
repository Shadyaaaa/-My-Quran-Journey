// The online version (dist/), with the real endpoints and a stand-in for Netlify's login service.
// Usage: npm run build && node tests/e2e-accounts.cjs [screenshot folder]
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path'), assert = require('assert');
const shots = process.argv[2], root = path.join(__dirname, '../dist');
const POLICY = /Content-Security-Policy = "(.*)"/.exec(fs.readFileSync(path.join(__dirname, '../netlify.toml'), 'utf8'))[1]; // the real one
const TYPES = { html: 'text/html', js: 'text/javascript', css: 'text/css', svg: 'image/svg+xml', webp: 'image/webp', png: 'image/png', woff2: 'font/woff2', webmanifest: 'application/json' };
const FAKE = `const post = (p, b) => fetch('/fake/' + p, { method: 'POST', body: JSON.stringify(b ?? {}) }).then(async r => { const d = await r.json(); if (!r.ok) throw Object.assign(new Error(d.message), { status: r.status }); return d; });
export const getSettings = () => post('settings'), getUser = () => post('me'), login = (email, password) => post('login', { email, password }), signup = (email, password) => post('signup', { email, password }), logout = () => post('logout');
export const oauthLogin = () => { location.href = '/fake/google'; }, requestPasswordRecovery = email => post('forgot', { email }), updateUser = u => post('update', u), handleAuthCallback = async () => location.hash.includes('recovery') ? post('recover').then(() => ({ type: 'recovery' })) : null;`;
(async () => {
  const { familyHandler, adminHandler } = await import('../netlify/lib/handlers.mjs');
  const users = new Map(), data = new Map(), meta = new Map(); let ready = true, down = false;
  const store = { get: async k => data.get(k) ?? null, setJSON: async (k, v, o) => { data.set(k, structuredClone(v)); meta.set(k, o.metadata); }, delete: async k => { data.delete(k); meta.delete(k); }, getMetadata: async k => meta.has(k) ? { metadata: meta.get(k) } : null };
  const admin = { listUsers: async () => [...users.values()], deleteUser: async id => { for (const [k, u] of users) if (u.id === id) users.delete(k); } };
  const server = http.createServer(async (q, r) => {
    const chunks = []; for await (const c of q) chunks.push(c); const body = Buffer.concat(chunks).toString(), url = new URL(q.url, 'http://x'), me = users.get(decodeURIComponent(/who=([^;]*)/.exec(q.headers.cookie || '')?.[1] ?? '')) ?? null;
    const send = (d, s = 200, h = {}) => { r.writeHead(s, { 'content-type': 'application/json', ...h }); r.end(JSON.stringify(d)); }, as = u => ({ 'set-cookie': `who=${u ? encodeURIComponent(u.email) : ''}; path=/` });
    if (url.pathname.startsWith('/api/')) {
      if (down) return q.socket.destroy();
      const deps = { getUser: async () => me, store, admin, checkOrigin: () => {} }, h = (url.pathname === '/api/admin' ? adminHandler : familyHandler)(deps);
      const x = await h(new Request(`http://x${q.url}`, { method: q.method, body: ['GET', 'DELETE'].includes(q.method) ? undefined : body })); return send(await x.json(), x.status);
    }
    if (url.pathname.startsWith('/fake/')) {
      const p = url.pathname.slice(6), b = body ? JSON.parse(body) : {}, add = (email, password, more) => { const u = { id: `u${users.size + 1}`, email, password, confirmedAt: 'x', ...more }; users.set(email, u); return u; };
      if (p === 'settings') return ready ? send({ autoconfirm: false, providers: { google: true } }) : send({ message: 'none' }, 404);
      if (p === 'me') return send(me); if (p === 'logout') return send({}, 200, as(null));
      if (p === 'login') { const u = users.get(b.email); return u && u.password === b.password ? u.confirmedAt ? send(u, 200, as(u)) : send({ message: 'Email not confirmed' }, 400) : send({ message: 'No user found with that email, or password invalid.' }, 400); }
      if (p === 'signup') { if (users.has(b.email)) return send({ message: 'A user with this email address has already been registered' }, 400); return send(add(b.email, b.password, { confirmedAt: undefined })); }
      if (p === 'google') { const u = users.get('g@x.test') ?? add('g@x.test'); r.writeHead(302, { ...as(u), location: '/' }); return r.end(); }
      if (p === 'recover') return send({}, 200, as(users.get('mom@x.test'))); if (p === 'update') { me.password = b.password; return send(me); } return send({});
    }
    if (url.pathname === '/js/vendor/identity.js') { r.writeHead(200, { 'content-type': 'text/javascript' }); return r.end(FAKE); }
    fs.readFile(path.join(root, url.pathname.replace(/\/$/, '/index.html')), (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': TYPES[url.pathname.split('.').pop()] || 'text/html', 'content-security-policy': POLICY }); r.end(e ? '' : d); });
  });
  await new Promise(ok => server.listen(0, ok)); const at = `http://localhost:${server.address().port}/`;
  const browser = await chromium.launch({ args: ['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream'] });
  const errors = [], device = async (size = { width: 390, height: 844 }) => { const c = await browser.newContext({ viewport: size, serviceWorkers: 'block', permissions: ['microphone'] }), p = await c.newPage(); p.on('pageerror', e => errors.push(e.stack)); p.on('console', m => /Content Security Policy/.test(m.text()) && errors.push(m.text())); return p; };
  const snap = async (p, n) => { await p.waitForTimeout(250); const wide = await p.evaluate(() => document.documentElement.scrollWidth > innerWidth || document.querySelector('#app')?.scrollWidth > innerWidth); assert.ok(!wide, `${n} is wider than the screen`); if (shots) await p.screenshot({ path: `${shots}/${n}.png` }); };
  const parents = async p => { await p.click('.mapbar > .round'); await p.waitForSelector('.gate, .parent'); if (await p.locator('.gate #code').count()) { await p.fill('#code', '2580'); await p.click('.gate .primary'); } else if (await p.locator('.gate').count()) { const [a, b] = (await p.textContent('.sum')).split(' × ').map(t => +t.replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d))); await p.fill('#gate', String(a * b)); await p.click('.gate .primary'); await p.fill('#code-new', '2580'); await p.fill('#code-again', '2580'); await p.click('.gate .primary'); } await p.waitForSelector('.parent'); };
  const enter = async (p, mail, pass) => { await p.fill('#email', mail); await p.fill('#password', pass); await p.click('form .primary'); };
  const chat = async p => { await p.waitForSelector('.answer, .stop'); while (await p.locator('.answer').count()) { await p.locator('.answer').last().click(); await p.waitForTimeout(40); } await p.waitForSelector('.stop'); };
  let code = 0;
  try {
    const p = await device(); await p.goto(at); await p.waitForSelector('.login'); await snap(p, 'login');
    await enter(p, 'mom@x.test', 'wrong-one'); await p.waitForSelector('.error:not(:empty)'); assert.match(await p.textContent('.error'), /غير صحيحة/);
    await p.click('text=ليس لدينا حساب بعد'); await enter(p, 'mom@x.test', 'short'); assert.match(await p.textContent('.error'), /٨/); await snap(p, 'signup');
    await enter(p, 'mom@x.test', 'long-enough'); await p.waitForSelector('.okay:not(:empty)'); assert.equal(data.size, 0);
    await p.click('text=لدينا حساب'); await enter(p, 'mom@x.test', 'long-enough'); await p.waitForSelector('.error:not(:empty)'); assert.match(await p.textContent('.error'), /لم يُؤكَّد/);
    users.get('mom@x.test').confirmedAt = 'now'; await p.click('form .primary'); await p.waitForSelector('#child-name');
    await p.fill('#child-name', 'سام'); await p.click('.who.boy'); await p.click('.age >> nth=3'); if (await p.locator('#first-new').count()) { await p.fill('#first-new', '2580'); await p.fill('#first-again', '2580'); } await p.click('form .primary'); await p.click('.panel .primary'); while (!await p.locator('.skills').count()) { if (await p.locator('.cards').count()) { const q = await p.getAttribute('.cards', 'data-q'); await p.click('text=لم نتعلّمه بعد'); await p.waitForFunction(q => document.querySelector('.cards')?.dataset.q !== q, q); } else await p.waitForTimeout(100); } await p.click('.panel .primary'); await chat(p);
    await parents(p); await p.locator('.looks .look').nth(1).click(); assert.equal(await p.getAttribute('html', 'data-look'), 'sea'); await p.waitForFunction(() => document.body.textContent.includes('محفوظ في الحساب'), null, { timeout: 6000 }); if (shots) { await p.setViewportSize({ width: 390, height: 2500 }); await snap(p, 'parents-account'); await p.setViewportSize({ width: 390, height: 844 }); }
    await p.waitForFunction(() => 1); assert.equal(data.get('u1').children[0].name, 'سام'); console.log('ok signup and saving');

    // recording a line and hearing it from the hoopoe
    await p.click('text=تسجيل الأصوات بصوت العائلة'); await p.waitForSelector('.lines li'); const row = p.locator('.lines li').first(); await row.locator('.rec').click(); await p.waitForSelector('.live'); await p.waitForTimeout(900); await snap(p, 'recording'); await p.locator('.rec.on').click(); await p.waitForSelector('.lines .have');
    await p.reload(); await p.waitForSelector('.stop'); const line = await p.evaluate(async () => { const v = await import('/js/voices.js'); await v.ready; const a = await import('/js/audio.js'); const l = a.nameLine('سام'); return [!!v.recorded(l), await a.playRecorded(l)]; }); assert.deepEqual(line, [true, 'ended']); console.log('ok recording');

    // the same family on a second device, then a deletion travelling back
    const t = await device({ width: 1180, height: 820 }); await t.goto(at); await t.waitForSelector('.login'); await snap(t, 'login-tablet'); await enter(t, 'mom@x.test', 'long-enough'); await chat(t); assert.match(await t.textContent('.me'), /سام/);
    await t.evaluate(async () => { const { app } = await import('/js/app.js'); app.finish('alif', 3); }); await t.waitForTimeout(3000); assert.equal(data.get('u1').children[0].done.alif, 3);
    await p.reload(); await p.waitForSelector('.stop'); await p.waitForFunction(() => JSON.parse(localStorage['quran-journey-v1']).children[0].done.alif === 3); console.log('ok two devices');

    // logging out leaves nothing behind; it refuses while the progress cannot be saved
    await parents(t); down = true; await t.click('text=تسجيل الخروج'); await t.waitForSelector('.error:not(:empty)'); assert.ok(await t.evaluate(() => localStorage['quran-journey-v1'].includes('سام'))); down = false;
    await t.click('text=تسجيل الخروج'); await t.waitForSelector('.login'); assert.ok(!await t.evaluate(() => localStorage['quran-journey-v1'].includes('سام')));
    await t.click('.google'); await t.waitForSelector('#child-name'); assert.deepEqual(data.get(users.get('g@x.test').id).children, [], 'families never mix'); console.log('ok logout and google');

    // forgotten password; no recitation: the family reads instead
    const f = await device(); await f.goto(`${at}#recovery_token=x`); await f.waitForSelector('text=كلمة سرّ جديدة'); await f.fill('#password', 'brand-new-one'); await f.click('form .primary'); await chat(f); assert.equal(users.get('mom@x.test').password, 'brand-new-one');
    await f.locator('.worlds button').nth(3).click(); await f.click('[data-stop="surah-1"]'); await f.click('.controls > .primary'); await f.waitForSelector('.note:not([hidden])'); await snap(f, 'reading-together'); for (let i = 1; i <= 7; i++) await f.locator(`.area[aria-label^="الآية ${'٠١٢٣٤٥٦٧'[i]}"]`).first().click(); await f.waitForSelector('.finish:not([hidden])'); console.log('ok recovery and reading');

    // admin: only with the role
    const a = await device({ width: 1180, height: 820 }); await a.goto(`${at}admin.html`); await a.waitForSelector('text=إلى تسجيل الدخول'); await a.goto(at); await enter(a, 'mom@x.test', 'brand-new-one'); await chat(a); await a.goto(`${at}admin.html`); await a.waitForSelector('text=ليس مديرًا');
    users.get('mom@x.test').roles = ['admin']; await a.reload(); await a.waitForSelector('.people tbody tr:nth-child(2)'); assert.ok(!(await a.content()).includes('سام')); await snap(a, 'admin'); await a.click('.people .danger'); await a.click('text=تأكيد الحذف النهائي'); await a.waitForFunction(() => document.querySelectorAll('.people tbody tr').length === 1); assert.ok(!users.has('g@x.test'));
    await a.setViewportSize({ width: 390, height: 844 }); await snap(a, 'admin-phone'); console.log('ok admin');

    // deleting the account
    await p.reload(); await parents(p); await p.click('text=حذف الحساب'); await p.click('text=نعم، احذف كل شيء'); await p.waitForSelector('.login'); assert.equal(data.size, 0); assert.equal(users.size, 0); console.log('ok deletion');

    // login not switched on yet: the app still works on the device
    ready = false; const s = await device(); await s.goto(at); await s.waitForSelector('#child-name'); console.log('ok without login');
    assert.deepEqual(errors, []);
  } catch (e) { code = 1; console.error('FAIL', e.stack.split('\n').slice(0, 12).join('\n'), errors); }
  await browser.close(); server.close(); process.exit(code);
})();
