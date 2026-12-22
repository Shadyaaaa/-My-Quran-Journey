// Plays the app like a child would, on three screens. Usage: node tests/e2e.cjs [screenshot folder]
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path'), assert = require('assert');
const shots = process.argv[2]; const root = path.join(__dirname, '..');
const TYPES = { html: 'text/html', js: 'text/javascript', css: 'text/css', svg: 'image/svg+xml', webp: 'image/webp', png: 'image/png', woff2: 'font/woff2', mp3: 'audio/mpeg', webmanifest: 'application/json' };
const server = http.createServer((q, r) => {
  const f = path.join(root, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html'));
  fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': TYPES[f.split('.').pop()] || 'text/plain' }); r.end(e ? '' : d); });
});
// 0.3 s of silence stands in for the recitation, so the test does not need the real files.
const wav = (() => { const n = 2400, b = Buffer.alloc(44 + n * 2); b.write('RIFF', 0); b.writeUInt32LE(36 + n * 2, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22); b.writeUInt32LE(8000, 24); b.writeUInt32LE(16000, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(n * 2, 40); return b; })();

async function open(browser, size, { audio = true, stored, ...opt } = {}) {
  const ctx = await browser.newContext({ viewport: size, hasTouch: true, serviceWorkers: 'block', ...opt }), p = await ctx.newPage();
  p.errors = []; p.on('pageerror', e => p.errors.push(e.message)); p.on('console', m => m.type() === 'error' && !/404/.test(m.text()) && p.errors.push(m.text()));
  await p.route('**/quran/audio/*', r => audio ? r.fulfill({ body: wav, contentType: 'audio/wav' }) : r.fulfill({ status: 404, body: '' }));
  if (stored !== undefined) await p.addInitScript(v => localStorage.getItem('quran-journey-v1') ?? localStorage.setItem('quran-journey-v1', v), stored);
  await p.goto(`http://localhost:${server.address().port}/`); return p;
}
const kid = (done = {}, more = {}) => JSON.stringify({ version: 1, active: 'a', children: [{ id: 'a', name: 'سارة', avatar: 'rabbit', done, days: [], openAll: false, art: {}, ...more }], settings: { voice: true, sfx: true } });

async function noSpill(p, where) {
  const bad = await p.evaluate(() => [...document.querySelectorAll('#app button, #app h1, #app .bubble, #app input')].filter(e => {
    if (e.closest('.road, .sky') || !e.checkVisibility({ visibilityProperty: true })) return false; const r = e.getBoundingClientRect();
    const scrolls = getComputedStyle(document.querySelector('#app')).overflowY === 'auto';
    return r.left < -1 || r.right > innerWidth + 1 || (!scrolls && (r.top < -1 || r.bottom > innerHeight + 1));
  }).map(e => e.className + ':' + (e.getAttribute('aria-label') || e.textContent).slice(0, 25)));
  if (bad.length) problems.push(`${where}: off screen → ${bad.join(' | ')}`);
}
async function wholeAyah(p) { // the ayah of the lesson is fully inside its frame
  const ok = await p.evaluate(async () => { const { SURAHS } = await import('/js/quran-data.js');
    const ring = document.querySelector('.ring').getBoundingClientRect(), f = document.querySelector('.strip').getBoundingClientRect(), pg = document.querySelector('.strip-page').getBoundingClientRect();
    const name = document.querySelector('.from').textContent, [n, s] = Object.entries(SURAHS).find(([, s]) => name.endsWith(s.name));
    const l = (await import('/js/content.js')).LETTERS.find(l => l.ayah.surah == n && Math.abs(pg.left + pg.width * l.ayah.box[0] / 100 - ring.left) < 2);
    return s.rects[l.ayah.n].every(([x, , w]) => pg.left + pg.width * x / 100 >= f.left - 1 && pg.left + pg.width * (x + w) / 100 <= f.right + 1) && ring.left >= f.left && ring.right <= f.right; });
  assert.ok(ok, 'ayah is cut off');
}
const problems = [];
async function drag(p, l) {
  for (let s = 0; s < l; s++) {
    const m = await p.evaluate(s => { const svg = document.querySelector('.tracer'), g = svg.querySelectorAll('.ink > *')[s], c = svg.getScreenCTM(), at = q => { const o = new DOMPoint(q.x, q.y).matrixTransform(c); return [o.x, o.y]; };
      if (g.tagName === 'circle') return [at({ x: +g.getAttribute('cx'), y: +g.getAttribute('cy') })];
      const L = g.getTotalLength(); return Array.from({ length: 31 }, (_, i) => at(g.getPointAtLength(L * i / 30))); }, s);
    await p.mouse.move(...m[0]); await p.mouse.down();
    for (const [i, q] of m.entries()) { if (i === 15) { await p.mouse.up(); await p.mouse.down(); } await p.mouse.move(...q); } // lifts once in the middle
    await p.mouse.up();
  }
}
async function pops(p, char, n) {
  for (let i = 0; i < n; i++) {
    const b = p.locator(`.balloon:not(.popped)[aria-label="بالون ${char}"]`).first(); await b.waitFor({ timeout: 15000 });
    await b.evaluate(e => e.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true })));
  }
}
async function journey(browser, name, size) {
  const p = await open(browser, size), snap = async n => { await noSpill(p, `${name}/${n}`); if (shots) await p.screenshot({ path: `${shots}/${name}-${n}.png` }); };
  await p.waitForSelector('.welcome'); await p.waitForTimeout(300); await snap('1-welcome');
  await p.fill('#child-name', 'سارة'); await p.click('form .primary');
  await p.waitForSelector('.stop'); await p.waitForTimeout(300); await snap('2-map');
  assert.equal(await p.locator('.stop:not(.locked)').count(), 1);
  await p.locator('.stop').first().click(); await p.waitForSelector('.chest'); await p.click('.chest'); await p.waitForTimeout(700); await snap('3-chest');
  await p.click('.next'); await p.waitForSelector('.cards'); await snap('4-choose');
  await p.locator('.card:not([aria-label="حرف أ"])').first().click(); // one wrong answer costs one star
  const right = p.locator('.card[aria-label="حرف أ"]'); await right.click(); await right.click({ timeout: 300 }).catch(() => {}); // double tap
  await p.waitForSelector('.tracer'); await p.waitForTimeout(200); await snap('5-trace');
  await drag(p, 2); await p.waitForSelector('.next:not([hidden])'); await p.waitForTimeout(250); await snap('6-traced');
  await p.click('.next'); await p.waitForTimeout(2600); await snap('7-balloons'); await pops(p, 'أ', 5);
  await p.waitForSelector('.strip'); await p.waitForTimeout(500); await wholeAyah(p); await snap('8-ayah');
  await p.click('.next'); await p.waitForSelector('.done'); await p.waitForTimeout(900); await snap('9-done');
  assert.equal(await p.locator('.done .stars .on').count(), 2);
  await p.click('.done .primary'); await p.waitForSelector('.stop'); await p.waitForTimeout(400); await snap('10-map2');
  assert.equal(await p.locator('.stop:not(.locked)').count(), 2);
  await p.locator('.stop').nth(1).click(); await p.waitForSelector('.page'); await p.waitForTimeout(300); await snap('11-surah');
  await p.click('.controls .primary'); await p.waitForSelector('.area.on'); await p.waitForTimeout(230); if (shots) await p.screenshot({ path: `${shots}/${name}-12-reciting.png` });
  await p.waitForSelector('.finish:not([hidden])', { timeout: 15000 }); await p.waitForTimeout(300); await snap('13-surah-done');
  await p.click('.finish .primary'); await p.waitForSelector('.stop'); assert.equal(await p.locator('.stop:not(.locked)').count(), 3);
  await p.click('.play button:nth-child(2)'); await p.waitForSelector('.frame svg');
  await p.locator('.frame [data-r=dome]').click(); await p.locator('.pot').nth(3).click(); await p.locator('.frame [data-r=wall]').click({ position: { x: 6, y: 40 } }); await p.waitForTimeout(250); await snap('14-colour');
  assert.notEqual(await p.locator('.frame [data-r=dome]').evaluate(e => e.style.fill), 'rgb(255, 255, 255)');
  await p.click('.bar .round >> nth=0'); await p.click('.me'); await p.waitForTimeout(200); await snap('15-board'); assert.equal(await p.locator('.board .lit').count(), 1);
  await p.click('.bar .round'); await p.click('.play button:nth-child(1)'); await pops(p, 'أ', 6); await p.waitForSelector('div.again'); await p.waitForTimeout(400); await snap('16-balloon-end');
  await p.click('div.again .btn:nth-child(2)'); await p.click('.mapbar .round'); await p.waitForSelector('.gate'); await snap('17-gate');
  await p.fill('#gate', '1'); await p.click('.gate .primary'); assert.ok(await p.locator('.gate').count());
  const [a, b] = (await p.textContent('.sum')).split(' × ').map(t => +t.replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)));
  await p.fill('#gate', String(a * b)); await p.click('.gate .primary'); await p.waitForSelector('.parent'); await p.waitForTimeout(200); await snap('18-parents');
  if (shots) { await p.setViewportSize({ width: size.width, height: 2100 }); await p.screenshot({ path: `${shots}/${name}-19-parents-full.png` }); await p.setViewportSize(size); }
  await p.locator('.toggle input').first().check(); await p.click('.bar .round'); assert.equal(await p.locator('.stop.locked').count(), 0);
  await p.reload(); await p.waitForSelector('.stop'); assert.equal(await p.locator('.stop.locked').count(), 0, 'progress survives a reload');
  assert.deepEqual(p.errors, []); console.log('ok', name);
}
async function letters(browser) { // every letter can be traced and shows its ayah
  await Promise.all([['ب', 2], ['ت', 3], ['ث', 4], ['ج', 2]].map(async ([ch, strokes], i) => {
    const p = await open(browser, { width: 1180, height: 820 }, { stored: kid({}, { openAll: true }) });
    await p.locator('.stop.letter').nth(i + 1).click(); await p.click('.chest'); await p.click('.next'); await p.click(`.card[aria-label="حرف ${ch}"]`);
    await p.waitForSelector('.tracer'); await drag(p, strokes); await p.waitForSelector('.next:not([hidden])'); await p.waitForTimeout(300); if (shots) await p.screenshot({ path: `${shots}/letter-${i + 1}-trace.png` });
    await p.click('.next'); await pops(p, ch, 5); await p.waitForSelector('.strip'); await p.waitForTimeout(500); await wholeAyah(p); if (shots) await p.screenshot({ path: `${shots}/letter-${i + 1}-ayah.png` });
    assert.deepEqual(p.errors, []);
  })); console.log('ok letters');
}
async function trouble(browser) {
  const p = await open(browser, { width: 390, height: 844 }, { audio: false, stored: '{"children":[null,7],"active":3' });
  await p.waitForSelector('.welcome'); await p.click('form .primary'); await p.locator('.stop').first().click(); await p.click('.chest'); assert.deepEqual(p.errors, []);
  const q = await open(browser, { width: 390, height: 844 }, { audio: false, stored: kid({ alif: 3 }), reducedMotion: 'reduce' });
  await q.locator('.stop').nth(1).click(); await q.click('.controls .primary'); await q.waitForSelector('.note:not([hidden])'); assert.equal(await q.locator('.finish:not([hidden])').count(), 0);
  await q.click('.bar .round'); await q.click('.play button'); await pops(q, 'أ', 6); await q.waitForSelector('div.again'); assert.deepEqual(q.errors, []);
  console.log('ok trouble');
}
async function offline(browser) {
  const p = await open(browser, { width: 844, height: 390 }, { serviceWorkers: 'allow', stored: kid() });
  await p.evaluate(() => navigator.serviceWorker.ready); await p.reload(); await p.waitForSelector('.stop'); await p.context().setOffline(true); await p.reload(); await p.waitForSelector('.stop');
  await p.locator('.stop').first().click(); await p.waitForSelector('.chest'); console.log('ok offline');
}
server.listen(0, async () => {
  const browser = await chromium.launch(); let code = 0;
  const all = await Promise.allSettled([journey(browser, 'phone', { width: 390, height: 844 }), journey(browser, 'wide', { width: 844, height: 390 }), journey(browser, 'tablet', { width: 1180, height: 820 }), letters(browser), trouble(browser), offline(browser)]);
  for (const r of all) if (r.status === 'rejected') { code = 1; console.error('FAIL', r.reason.stack.split('\n').slice(0, 9).join('\n')); }
  for (const x of problems) { code = 1; console.error('LAYOUT', x); }
  await browser.close(); server.close(); process.exit(code);
});
