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
  const ctx = await browser.newContext({ viewport: size, hasTouch: true, serviceWorkers: 'block', permissions: ['microphone'], ...opt }), p = await ctx.newPage();
  p.errors = []; p.on('pageerror', e => p.errors.push(e.message)); p.on('console', m => m.type() === 'error' && !/404/.test(m.text()) && p.errors.push(m.text()));
  await p.route('**/quran/audio/**', r => audio ? r.fulfill({ body: wav, contentType: 'audio/wav' }) : r.fulfill({ status: 404, body: '' }));
  if (stored !== undefined) await p.addInitScript(v => localStorage.getItem('quran-journey-v1') ?? localStorage.setItem('quran-journey-v1', v), stored);
  await p.goto(`http://localhost:${server.address().port}/`); return p;
}
const today = (() => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; })();
const kid = (done = {}, more = {}) => JSON.stringify({ version: 1, active: 'a', children: [{ id: 'a', name: 'سارة', avatar: 'panda', done, days: [], art: {}, age: 6, level: 1, talked: today, tests: [{ day: '2026-01-01', level: 1, scores: { 1: [4, 6] }, missed: [] }], ...more }], settings: { voice: true, sfx: true } });
const MISS = 'text=لم نتعلّمه بعد', YES = '[data-answer=yes]', reply = async (p, what) => { const q = await p.getAttribute('.cards', 'data-q'); await p.locator(what).first().evaluate(e => e.click()); await p.waitForFunction(q => document.querySelector('.cards')?.dataset.q !== q, q); }; // one answer in the first test
const allDone = async () => Object.fromEntries((await import('../js/content.js')).ALL_STOPS.map(x => [x.id, 3]));
const stopAt = (p, id) => p.locator(`[data-stop="${id}"]`);
const world = async (p, n) => { if (n === 4) return p.click('.portal.to-en'); if (n === 5) return p.click('.portal.to-math'); if (await p.locator('.portal.back').count()) await p.click('.portal.back'); await p.locator('.worlds button').nth(n).click(); };
const CODE = '2580', sumOf = async p => { const [a, b] = (await p.textContent('.sum')).split(' × ').map(t => +t.replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d))); return String(a * b); };
async function through(p) { // the parents' door: a new code the first time, the code after that
  if (await p.locator('.gate #code').count()) { await p.fill('#code', CODE); return p.click('.gate .primary'); }
  await p.fill('#gate', await sumOf(p)); await p.click('.gate .primary'); await p.fill('#code-new', CODE); await p.fill('#code-again', CODE); await p.click('.gate .primary');
}
async function gate(p) {
  await p.click('.mapbar > .round'); await p.waitForSelector('.gate');
  await through(p); await p.waitForSelector('.parent');
}
const chatThrough = async p => { while (await p.locator('.answer').count()) { await p.locator('.answer').last().click(); await p.waitForTimeout(40); } };

async function noSpill(p, where) {
  const hides = await p.evaluate(() => [...document.querySelectorAll('.play-panel .kid-pic, .screen-rest .kid-pic, .confirm .kid-pic')].filter(k => k.checkVisibility()).some(k => { const box = k.querySelector(`.${k.dataset.pose}`).getBoundingClientRect(); return [...k.parentElement.querySelectorAll('h1, h2, p, b, .btn')].some(e => { const r = e.getBoundingClientRect(), x = Math.min(r.right, box.right) - Math.max(r.left, box.left), y = Math.min(r.bottom, box.bottom) - Math.max(r.top, box.top); return r.width && x > 4 && y > 4; }); })); if (hides) problems.push(`${where}: the companion covers words or buttons`);
  const broken = await p.evaluate(() => [...document.images].filter(i => i.complete && !i.naturalWidth && i.getAttribute('src')).map(i => i.getAttribute('src'))); if (broken.length) problems.push(`${where}: missing pictures → ${broken}`);
  const bad = await p.evaluate(() => [...document.querySelectorAll('#app button, #app h1, #app .bubble, #app input')].filter(e => {
    if (e.closest('.road, .sky, .flying, .sheet, .album, .panel') || !e.checkVisibility({ visibilityProperty: true })) return false; const r = e.getBoundingClientRect();
    const scrolls = getComputedStyle(document.querySelector('#app')).overflowY === 'auto';
    return r.left < -1 || r.right > innerWidth + 1 || (!scrolls && (r.top < -1 || r.bottom > innerHeight + 1));
  }).map(e => e.className + ':' + (e.getAttribute('aria-label') || e.textContent).slice(0, 25)));
  if (bad.length) problems.push(`${where}: off screen → ${bad.join(' | ')}`);
}
async function mushafClear(p, where) { // nothing may cover the page of the mushaf
  const over = await p.evaluate(() => { const r = document.querySelector('.page').getBoundingClientRect(); return [...document.querySelectorAll('.turn, .bubble, .mic-box, .controls .btn, .teacher')].filter(e => { if (e.closest('.sheet') || !e.checkVisibility({ visibilityProperty: true }) || !e.textContent && !e.classList.contains('teacher')) return false; const b = e.getBoundingClientRect(); return b.width && b.top < r.bottom - 4 && b.bottom > r.top && b.left < r.right && b.right > r.left; }).map(e => e.className); });
  if (over.length) problems.push(`${where}: covers the mushaf → ${over}`);
}
async function wholeAyah(p) { // the ayah of the lesson is fully inside its frame
  const ok = await p.evaluate(async () => { const { SURAHS } = await import('/js/quran-data.js');
    const ring = document.querySelector('.ring').getBoundingClientRect(), f = document.querySelector('.strip').getBoundingClientRect(), pg = document.querySelector('.strip-page').getBoundingClientRect();
    const name = document.querySelector('.from').textContent, [n, s] = Object.entries(SURAHS).find(([, s]) => name.endsWith(s.name));
    const l = (await import('/js/content.js')).LETTERS.find(l => l.ayah?.surah == n && Math.abs(pg.left + pg.width * l.ayah.box[0] / 100 - ring.left) < 2 && Math.abs(pg.top + pg.height * l.ayah.box[1] / 100 - ring.top) < 2);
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
  await p.waitForSelector('.welcome'); await p.waitForTimeout(300); await snap('01-welcome');
  await p.click('form .primary'); assert.ok(await p.textContent('form > .error')); await p.fill('#child-name', 'سام'); await p.click('form .primary'); assert.match(await p.textContent('form > .error'), /بنت/);
  await p.click('.who.boy'); await p.click('.age >> nth=3'); await p.click('form .primary'); assert.match(await p.textContent('.codes .error'), /٤/); await p.fill('#first-new', '1234'); await p.fill('#first-again', '1234'); await p.click('form .primary'); assert.match(await p.textContent('.codes .error'), /سهل/); await p.fill('#first-new', CODE); await p.fill('#first-again', '2581'); await p.click('form .primary'); assert.match(await p.textContent('.codes .error'), /متطابقين/); await p.fill('#first-again', CODE); await p.click('form .primary'); // six years old: starts with the vowels questions
  await p.waitForSelector('.panel'); await snap('02-pretest'); await p.click('.panel .primary');
  assert.match(await p.textContent('.bubble'), /مع/); await snap('03-question');
  assert.equal(await p.locator('.quest-bar .round').count(), 0, 'the first test has no way out'); for (let i = 0; i < 2; i++) await reply(p, MISS); // two misses end the vowels; letters come next
  await p.waitForSelector('.q1'); assert.match(await p.textContent('.bubble'), /حرف/); await p.waitForTimeout(250); await snap('03b-balloons'); await reply(p, '.card:not([data-answer])'); for (let i = 0; i < 5; i++) await reply(p, YES);
  await p.waitForSelector('.skills'); assert.match(await p.textContent('.panel h1'), /الحركات/); assert.match(await p.textContent('.skills'), /٨٣٪/); assert.match(await p.textContent('.skills'), /تحتاج إلى مراجعة/); await p.waitForTimeout(500); await snap('04-placed');
  await p.click('.panel .primary'); await p.waitForSelector('.answer'); await p.waitForTimeout(400); assert.match(await p.textContent('.bubble'), /سام/); await snap('05-talk'); await chatThrough(p);
  await p.waitForSelector('.stop'); await p.waitForTimeout(300); await snap('06-map-vowels'); assert.equal(await p.getAttribute('#app', 'data-world'), '1');
  await world(p, 2); assert.equal(await p.getAttribute('#app', 'data-world'), '1', 'words stay closed');
  await world(p, 0); await p.waitForTimeout(200); await snap('07-map-letters'); assert.equal(await p.locator('.stop.locked').count(), 0, 'letters open for review');
  await stopAt(p, 'alif').click(); await p.click('.chest'); await p.waitForTimeout(700); await snap('08-chest'); await p.click('.next');
  await p.waitForSelector('.cards'); await p.locator('.card:not([data-answer])').first().click(); await p.waitForTimeout(100); assert.match(await p.textContent('.bubble'), /سام/); await snap('09-choose');
  const right = p.locator('[data-answer=yes]'); await right.click(); await right.click({ timeout: 300 }).catch(() => {}); // double tap
  await p.waitForSelector('.together'); await p.waitForTimeout(300); await snap('09b-together'); await p.click('text=قلتها!'); await p.waitForSelector('.tracer'); await p.waitForTimeout(200); await snap('10-trace'); await drag(p, 2); await p.click('.next:not([hidden])');
  await p.waitForTimeout(2400); await snap('11-balloons'); await pops(p, 'أ', 6);
  await p.waitForSelector('.strip'); await p.waitForTimeout(500); await wholeAyah(p); await snap('12-ayah'); await p.click('.next');
  await p.waitForSelector('.done'); await p.waitForTimeout(800); await snap('13-done'); assert.equal(await p.locator('.done .stars .on').count(), 2); await p.click('.done .primary');
  await world(p, 1); await stopAt(p, 'fatha').click(); await p.waitForSelector('.meet'); await p.waitForTimeout(400); await snap('14-vowel'); await p.locator('.card').nth(0).click(); await p.locator('.card').nth(1).click(); await p.click('.next');
  for (let i = 0; i < 4; i++) { await p.waitForSelector('.choose [data-answer=yes]:not(.yes)'); await p.click('[data-answer=yes]'); await p.waitForTimeout(1250); }
  await pops(p, 'بَ', 5); await p.waitForSelector('.done'); await p.click('.done .primary'); await p.waitForSelector('.stop'); assert.equal(await p.locator('.stop.locked').count(), 0, 'the tested level is open'); assert.equal(await p.locator('.stop').count(), 6);
  await world(p, 3); await p.waitForTimeout(300); await snap('15-map-quran'); await stopAt(p, 'surah-1').click(); await p.waitForSelector('.page'); await p.click('.controls > .primary'); await p.waitForSelector('.area.on'); await p.waitForTimeout(100); await p.waitForSelector('.area.ours'); await p.waitForTimeout(700); assert.match(await p.textContent('.turn'), /هيّا نقرأ مع الأطفال|دورُكَ يا سام/); await snap('16-our-turn'); await mushafClear(p, `${name} our turn`); await p.click('text=قرأتها!'); await p.waitForSelector('.area.ours[aria-label^="الآية ٢"]'); await p.click('text=خيارات'); await p.waitForTimeout(200); await snap('16b-options'); await p.click('.modes button >> nth=1'); await p.waitForTimeout(200); await snap('16c-listen'); await p.click('.modes button >> nth=2'); await p.waitForTimeout(250); await snap('16d-recite'); await mushafClear(p, `${name} recite`); await p.click('.modes button >> nth=1'); await p.click('.controls > .primary');
  await p.waitForSelector('.finish:not([hidden])', { timeout: 15000 }); await p.click('.finish .primary'); await p.waitForSelector('.stop');
  await stopAt(p, 'find-1').click(); await p.waitForSelector('.activity .page'); await p.waitForTimeout(500); await snap('17-find'); await p.click('.bar .round');
  await gate(p); await p.waitForTimeout(200); await snap('18-parents'); if (shots) { await p.setViewportSize({ width: size.width, height: 2100 }); await p.screenshot({ path: `${shots}/${name}-19-parents-full.png` }); await p.setViewportSize(size); }
  await p.locator('[aria-labelledby=lvl-l] .level').nth(2).click(); await p.click('.bar .round'); await p.waitForSelector('.stop'); assert.equal(await p.getAttribute('#app', 'data-world'), '2'); await p.waitForTimeout(200); await snap('20-map-words');
  await p.reload(); await p.waitForSelector('.stop'); assert.equal(await p.getAttribute('#app', 'data-world'), '2', 'level survives a reload');
  await stopAt(p, 'words-1').click(); await p.waitForSelector('.read'); await snap('21-read'); await p.click('[data-answer=yes]'); await p.waitForSelector('.wide-cards'); await p.waitForTimeout(200); await snap('22-name'); await p.click('[data-answer=yes]');
  await p.waitForSelector('.build'); await snap('23-build');
  assert.deepEqual(p.errors, []); console.log('ok', name);
}
async function letters(browser, part) { // every letter can be opened, chosen, traced, and shows its whole ayah
  const p = await open(browser, { width: 1180, height: 820 }, { stored: kid(await allDone(), { age: 4 }).replace('"voice":true', '"voice":false') }); // speech has its own tests
  const list = await p.evaluate(async () => { const m = await import('/js/content.js'); return [...m.LETTERS, ...m.ENGLISH].map(l => [l.id, l.char, l.strokes.length, !!l.ayah]); });
  await world(p, 0);
  for (const [id, ch, strokes, ayah] of list.filter((_, i) => i % 9 === part)) {
    if (id === 'en-a' || (id.startsWith('en-') && !(await stopAt(p, id).count()))) await world(p, 4);
    await stopAt(p, id).click(); await p.click('.chest'); await p.click('.next'); await p.click('[data-answer=yes]'); await p.click('text=قلتها!'); await p.waitForSelector('.tracer'); await drag(p, strokes);
    await p.waitForSelector('.next:not([hidden])', { timeout: 4000 }).catch(() => { throw new Error(`cannot trace ${ch}`); });
    if (shots) await p.locator('.tracer').screenshot({ path: `${shots}/trace-${id}.png` });
    await p.click('.next'); await pops(p, ch, 4);
    if (ayah) { await p.waitForSelector('.strip'); await p.waitForTimeout(150); await wholeAyah(p).catch(e => { throw new Error(`${ch}: ${e.message}`); }); if (shots) await p.locator('.strip').screenshot({ path: `${shots}/ayah-${id}.png` }); await p.click('.next'); }
    await p.waitForSelector('.done'); await p.click('.done .primary'); await chatThrough(p); await p.waitForSelector('.stop');
  }
  assert.deepEqual(p.errors, []); console.log('ok letters', part);
}
async function reading(browser) { // words by building, and finding ayahs, to the end
  const p = await open(browser, { width: 844, height: 390 }, { stored: kid(await allDone(), { level: 4 }) }); await world(p, 2);
  await stopAt(p, 'words-4').click();
  for (let i = 0; i < 6; i++) {
    await p.waitForSelector('.choose [data-answer=yes]:not(.yes), .tile:not([disabled])'); await noSpill(p, `words step ${i}`);
    if (await p.locator('.build').count()) { const w = await p.evaluate(async () => { const { WORDS, pieces } = await import('/js/content.js'), src = document.querySelector('.show img').getAttribute('src'); return pieces(WORDS[3].items.find(x => src.includes(x[1]))[0]); });
      for (const x of w) await p.locator(`.tile:not([disabled])[data-letter="${x}"]`).first().click(); } else await p.click('[data-answer=yes]');
    await p.waitForTimeout(1450);
  }
  await p.waitForSelector('.done'); await p.waitForTimeout(700); await noSpill(p, 'words done'); assert.equal(await p.locator('.done .on').count(), 3); if (shots) await p.screenshot({ path: `${shots}/words-done.png` }); await p.click('.done .primary');
  await world(p, 3); await stopAt(p, 'find-112').click();
  for (let i = 0; i < 3; i++) { await p.waitForFunction(() => !document.querySelector('.area.right') && document.querySelector('.area')); await p.waitForTimeout(4600); // the companion finishes speaking first
    for (let k = 1; k <= 4 && !(await p.locator('.area.right').count()); k++) { await p.locator(`.area[data-ayah="${k}"]`).first().click(); await p.waitForTimeout(60); } await p.waitForTimeout(1300); }
  await p.waitForSelector('.done'); await p.click('.done .primary'); await chatThrough(p); await p.waitForSelector('.stop'); await stopAt(p, 'surah-108').click(); // by heart, and options that stay
  await p.click('.modes button >> nth=2'); await p.waitForTimeout(200); await noSpill(p, 'my recitation'); if (shots) await p.screenshot({ path: `${shots}/recite-wide.png` });
  await p.click('.reciting .mic'); await p.waitForSelector('.mic.on'); await p.waitForTimeout(900); assert.ok(await p.evaluate(() => +getComputedStyle(document.querySelector('.mic')).getPropertyValue('--level') >= 0)); await p.click('.reciting .mic'); await p.waitForFunction(() => document.querySelector('.circle').dataset.turn === 'kids'); await p.waitForFunction(() => document.querySelector('.circle').dataset.turn === 'teacher', null, { timeout: 8000 });
  for (let i = 0; i < 3; i++) await p.click('text=الآية التالية'); await p.waitForSelector('.finish:not([hidden])');
  await p.click('.modes button >> nth=3'); assert.equal(await p.locator('.area.veil').count(), 3); await p.waitForTimeout(200); await noSpill(p, 'by heart'); if (shots) await p.screenshot({ path: `${shots}/by-heart.png` });
  for (const i of ['١', '٢', '٣']) { await p.locator(`.area[aria-label^="الآية ${i}"]`).first().click(); await p.waitForSelector(`.area.heard[aria-label^="الآية ${i}"]`); }
  await p.waitForSelector('.finish:not([hidden])'); await p.click('text=خيارات'); await p.click('text=المنشاوي'); await p.reload(); await p.waitForSelector('.stop'); assert.deepEqual(await p.evaluate(() => { const q = JSON.parse(localStorage['quran-journey-v1']).settings.quran; return [q.reader, q.mode]; }), ['menshawey', 'heart']);
  assert.deepEqual(p.errors, []); console.log('ok reading');
}
async function extras(browser) { // daily talk, games, colouring, old saved data
  const p = await open(browser, { width: 390, height: 844 }, { stored: JSON.stringify({ active: 'a', children: [{ id: 'a', name: 'علي', avatar: 'rabbit', done: { alif: 3, ba: 2 }, tests: [{ day: '2026-01-01', level: 1, scores: {}, missed: [] }] }] }) });
  await p.waitForSelector('.answer'); await p.waitForTimeout(400); if (shots) await p.screenshot({ path: `${shots}/daily.png` }); await p.locator('.answer').nth(2).click(); await p.waitForTimeout(350); await noSpill(p, 'talk'); await chatThrough(p);
  await p.waitForSelector('.stop'); assert.equal(await p.locator('.stop:not(.locked)').count(), 3); await p.reload(); await p.waitForSelector('.stop'); // talks once a day only
  const game = async n => { await p.click('.games'); await p.waitForTimeout(250); await noSpill(p, 'tray'); if (shots) await p.screenshot({ path: `${shots}/tray.png` }); await p.click(`[data-game=${n}]`); };
  await game('talk'); await p.waitForSelector('.answer'); await chatThrough(p); await game('memory'); await p.waitForSelector('.flip'); for (let i = 0; i < 6; i++) { const id = await p.locator('.flip:not(.up)').first().getAttribute('data-id'), two = p.locator(`.flip[data-id="${id}"]`); await two.nth(0).click(); await two.nth(1).click(); } await p.waitForSelector('div.again'); await p.waitForTimeout(300); if (shots) await p.screenshot({ path: `${shots}/memory.png` }); await p.click('.bar .round');
  await game('album'); assert.equal(await p.locator('.sticker:not(.none)').count(), 2); if (shots) await p.screenshot({ path: `${shots}/album.png` }); await p.click('.bar .round'); await game('colour'); await p.locator('.frame [data-r=dome]').click(); assert.notEqual(await p.locator('.frame [data-r=dome]').evaluate(e => e.style.fill), 'rgb(255, 255, 255)');
  await p.click('.bar .round >> nth=0'); await p.click('.me'); assert.equal(await p.locator('.board .lit').count(), 2); if (shots) await p.screenshot({ path: `${shots}/board.png` }); assert.deepEqual(p.errors, []); console.log('ok extras');
}
async function languages(browser) { // English and both languages: nothing Arabic is left over in the English version except what is being taught
  for (const [lang, size] of [['en', { width: 390, height: 844 }], ['both', { width: 390, height: 844 }], ['en', { width: 844, height: 390 }], ['both', { width: 1180, height: 820 }]]) {
    const p = await open(browser, size), n = `${lang}-${size.width}`, snap = async x => { await p.waitForTimeout(250); await noSpill(p, `${n}/${x}`); if (shots) await p.screenshot({ path: `${shots}/${n}-${x}.png` }); };
    await p.click(`.langs button >> nth=${lang === 'en' ? 1 : 2}`); await p.fill('#child-name', 'Sara'); await p.click('.who.girl'); await p.click('.age >> nth=8'); await p.fill('#first-new', CODE); await p.fill('#first-again', CODE); await snap('welcome'); await p.click('form .primary'); await snap('test'); await p.click('.panel .primary'); await snap('question');
    for (let i = 0; i < 5; i++) await reply(p, YES); await p.waitForSelector('.sentence'); await snap('sentence'); for (let i = 0; i < 5; i++) await reply(p, YES); await p.waitForSelector('.skills'); await snap('report'); await p.click('.panel .primary'); await p.waitForSelector('.answer'); await snap('talk'); await chatThrough(p); await p.waitForSelector('.stop'); await snap('quran-map');
    await world(p, 4); await snap('english-map'); await stopAt(p, 'en-a').click(); await p.click('.chest'); await p.waitForTimeout(500); await snap('english-chest'); await p.click('.next'); await p.waitForSelector('.cards'); await snap('english-choose'); await p.click('.bar .round'); await world(p, 0); await stopAt(p, 'alif').click(); await p.click('.chest'); await p.waitForTimeout(500); await snap('arabic-chest'); await p.click('.bar .round');
    await world(p, 3); await stopAt(p, 'surah-1').click(); await p.waitForSelector('.page'); await snap('surah'); await mushafClear(p, `${n} surah`); await p.click('.bar .round'); await gate(p); await snap('parents');
    if (lang === 'en') { const left = await p.evaluate(() => { const w = document.createTreeWalker(document.querySelector('.parent'), NodeFilter.SHOW_TEXT), out = []; while (w.nextNode()) if (/[\u0600-\u06ff]{2}/.test(w.currentNode.data)) out.push(w.currentNode.data); return out; }); assert.deepEqual(left, ['عربي', 'عربي + English']); }
    if (shots && size.width === 390) { await p.setViewportSize({ width: 390, height: 2900 }); await p.screenshot({ path: `${shots}/${n}-parents-full.png` }); }
    assert.deepEqual(p.errors, []);
  } console.log('ok languages');
}
async function helping(browser) { // the hand appears after a pause, on the right thing, and never gives away an answer
  const p = await open(browser, { width: 390, height: 844 }, { stored: kid() }), at = s => p.waitForFunction(s => { const e = document.querySelector('.hand'), t = document.querySelector(s); if (!t || e.hidden) return false; const a = e.getBoundingClientRect(), b = t.getBoundingClientRect(); return a.left >= b.left - 6 && a.left <= b.right + 6 && a.top >= b.top - 6 && a.top <= b.bottom + 6; }, s, { timeout: 9000 });
  await at('.stop.current'); await p.waitForTimeout(200); if (shots) await p.screenshot({ path: `${shots}/hand-map.png` }); await stopAt(p, 'alif').click(); assert.ok(await p.locator('.hand').isHidden(), 'the hand leaves when touched');
  await at('.chest'); await p.click('.chest'); await at('.next'); await p.click('.next'); await at('.choose .listen'); if (shots) await p.screenshot({ path: `${shots}/hand-choose.png` });
  for (let i = 0; i < 2; i++) { await p.locator('.card:not([data-answer])').nth(i).click(); await p.waitForTimeout(100); } await at('.card.hint'); assert.deepEqual(p.errors, []); console.log('ok helping');
}
async function chosenVoices(browser) { // Zaid and Layla speak with their own recorded voices, without a missing file
  const p = await open(browser, { width: 390, height: 844 }, { stored: kid({}, { gender: 'girl' }) }), got = new Set();
  p.on('response', r => { if (r.url().includes('/assets/voice/')) got.add(`${r.url().split('/').pop()} ${r.ok()}`); });
  const lengths = await p.evaluate(async () => { const { say } = await import('/js/audio.js'), out = []; for (const l of ['هذا', 'أحسنت يا سارة! إجابة صحيحة.', 'أَسَد']) { const t = performance.now(), r = await say(l); out.push([r, performance.now() - t]); } return out; });
  for (const [r, ms] of lengths) { assert.equal(r, 'ended'); assert.ok(ms > 250 && ms < 6000, `${ms}`); }
  const short = await p.evaluate(async () => { const { CLIPS } = await import('/js/clips.js'), packs = {}, bad = []; for (const who in CLIPS) for (const [t, [f, a, b]] of Object.entries(CLIPS[who])) { packs[f] ??= await (await fetch(`/assets/voice/${f}.mp3`)).blob(); const d = await new Promise(ok => { const x = new Audio(); x.onloadedmetadata = () => ok(x.duration); x.onerror = () => ok(0); x.src = URL.createObjectURL(packs[f].slice(a, b, 'audio/mpeg')); }); if (Math.abs(d - (b - a) / 8000) > .35) bad.push([who, t, d]); } return bad; });
  assert.deepEqual(short, [], 'every clip has its full length');
  // Taps: no device voice for a recorded word, one voice at a time, and the word lights up while it is heard.
  await p.evaluate(() => { window.robot = 0; const s = window.speechSynthesis; if (s) s.speak = () => { window.robot++; }; window.lit = []; document.addEventListener('line', e => window.lit.push(e.detail)); });
  await stopAt(p, 'alif').click(); await p.click('.chest'); await p.waitForSelector('.word.tap'); for (let i = 0; i < 4; i++) { await p.click('.word.tap'); await p.waitForTimeout(120); }
  await p.waitForSelector('.word.said'); await p.waitForFunction(() => !document.querySelector('.said')); await p.click('.big-letter.tap'); await p.waitForSelector('.big-letter.said'); assert.equal(await p.evaluate(() => getComputedStyle(document.querySelector('.word')).opacity + document.querySelector('.word').getAnimations().filter(a => a.animationName === 'jump' && a.playState === 'running').length), '10', 'the picture stays'); if (shots) await p.screenshot({ path: `${shots}/said.png` });
  assert.equal(await p.evaluate(() => window.robot), 0); const b = await open(browser, { width: 390, height: 844 }, { stored: kid({}, { gender: 'boy' }) }); await b.evaluate(() => { window.robot = 0; if (window.speechSynthesis) speechSynthesis.speak = () => { window.robot++; }; });
  await stopAt(b, 'alif').click(); await b.click('.chest'); await b.waitForSelector('.word.said', { timeout: 15000 }); assert.equal(await b.evaluate(() => window.robot), 0, 'a boy hears the recorded letters too');
  assert.ok(got.has('girl-lessons.mp3 true'), [...got].join()); assert.deepEqual(p.errors, []); console.log('ok chosen voices');
}
async function reciters(browser) { // every reciter plays the right part, and the chosen one is kept
  const p = await open(browser, { width: 390, height: 844 }, { stored: kid() });
  if (require('fs').existsSync('assets/quran/audio/sudais.mp3')) await p.unroute('**/quran/audio/**'); // the real recordings are on the test machine only
  else return console.log('skipped reciters: recordings not here');
  const bad = await p.evaluate(async () => { const { READERS } = await import('/js/readers.js'), { loadAyah, ayahSeconds } = await import('/js/audio.js'), bad = [];
    const long = url => new Promise(ok => { const a = new Audio(); a.onloadedmetadata = () => ok(a.duration); a.onerror = () => ok(0); a.src = url; });
    for (const [r] of READERS) for (const [s, n] of [[1, 1], [112, 1], [114, 6]]) { const u = await loadAyah(s, n, r), d = u ? await long(u) : 0, want = ayahSeconds(s, n, r) * (r === 'teacher' ? 2 : 1); if (!d || !['hosary', 'menshawey'].includes(r) && Math.abs(d - want) > 0.3) bad.push([r, s, n, d, want]); } return bad; });
  assert.deepEqual(bad, []); await world(p, 3); await stopAt(p, 'surah-1').click(); await p.click('text=خيارات'); await p.click('.sheet .level:has-text("السديس")'); if (shots) await p.screenshot({ path: `${shots}/reciters.png` }); await noSpill(p, 'reciters');
  await p.click('text=خيارات'); await p.click('.controls > .primary'); await p.waitForFunction(() => document.querySelector('.circle').dataset.turn === 'teacher'); assert.ok(await p.locator('.note').isHidden());
  assert.equal(await p.evaluate(() => JSON.parse(Object.values(localStorage).find(x => x.includes('"children"'))).settings.quran.reader), 'sudais'); assert.deepEqual(p.errors, []); console.log('ok reciters');
}
async function kidsRead(browser) { // after the sheikh, children read with the child; a pause stops them; it can be turned off
  const p = await open(browser, { width: 390, height: 844 }, { stored: kid({}, { name: 'Sam', gender: 'boy' }) }), asked = []; if (!require('fs').existsSync('assets/quran/audio/kids.mp3')) return console.log('skipped kids read: recordings not here'); await p.unroute('**/quran/audio/**'); p.on('request', r => { if (/quran\/audio\/kids/.test(r.url())) asked.push(1); });
  assert.match(await p.textContent('.me'), /سام/); await world(p, 3); await stopAt(p, 'surah-1').click(); await p.click('.controls > .primary'); await p.waitForFunction(() => document.querySelector('.circle').dataset.turn === 'ours');
  assert.match(await p.textContent('.turn'), /مع الأطفال/); assert.ok(asked.length); if (shots) await p.screenshot({ path: `${shots}/kids-read.png` }); await mushafClear(p, 'kids read');
  await p.click('text=قرأتها!'); await p.waitForFunction(() => document.querySelector('.circle').dataset.turn === 'teacher'); await p.click('.controls > .primary');
  await p.click('text=خيارات'); await p.locator('[aria-label="الأطفال يقرؤون معنا"] .level').nth(1).click(); await p.click('text=خيارات'); await p.click('.controls > .primary'); await p.waitForFunction(() => document.querySelector('.circle').dataset.turn === 'ours'); assert.match(await p.textContent('.turn'), /دور/);
  await p.click('.bar .round'); assert.deepEqual(p.errors, []); console.log('ok kids read');
}
async function slicing(browser) { // slice the right letter in both alphabets; the companion says it; wrong letters only wobble
  const p = await open(browser, { width: 390, height: 844 }, { stored: kid({ alif: 3, ba: 3, ta: 3, tha: 3 }, { gender: 'girl', age: 4 }).replace('"sfx":true', '"sfx":true,"pace":"calm"') }), said = () => p.evaluate(() => window.lit);
  await p.evaluate(() => { window.lit = []; document.addEventListener('line', e => e.detail && window.lit.push(e.detail)); }); await p.click('.games'); await p.waitForTimeout(250); await noSpill(p, 'tray'); if (shots) await p.screenshot({ path: `${shots}/tray.png` }); await p.click('[data-game=slice]');
  const one = async (right, how) => { for (let i = 0; i < 80; i++) { const f = await p.evaluate(right => { const t = document.querySelector('.screen-slice .stage').dataset.target, H = innerHeight; for (const e of document.querySelectorAll('.flying:not(.leave)')) { const r = e.getBoundingClientRect(); if ((e.dataset.letter === t) === right && r.bottom < H - 10 && r.top > 80) return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; } return null; }, right); if (f) { if (how === 'swipe') { await p.mouse.move(f.x - 90, f.y + 10); await p.mouse.down(); await p.mouse.move(f.x + 90, f.y - 20, { steps: 5 }); await p.mouse.up(); } else await p.mouse.click(f.x, f.y); return; } await p.waitForTimeout(60); } throw new Error('no letter came'); };
  const lit = () => p.locator('.count .on').count(); await p.waitForSelector('.flying'); if (shots) { await p.waitForTimeout(900); await p.screenshot({ path: `${shots}/slice.png` }); }
  assert.ok(await p.evaluate(() => [...document.querySelectorAll('.flying b')].every(b => b.textContent.trim()))); await noSpill(p, 'slice');
  const n0 = await lit(), gone = await p.locator('.hearts .gone').count(); await one(false, 'swipe'); assert.ok(await p.locator('.half').count(), 'a wrong letter is cut too'); assert.equal(await lit(), n0, 'a wrong letter counts nothing'); assert.ok(await p.locator('.hearts .gone').count() > gone, 'and costs a heart');
  for (let i = 0; i < 12 && await lit() < 2; i++) { await one(true, i % 2 ? 'tap' : 'swipe'); if (shots && i === 0) { await p.waitForTimeout(160); await p.screenshot({ path: `${shots}/slice-cut.png` }); } }
  assert.ok(await lit() >= 2); await p.waitForTimeout(700); assert.ok((await said()).length >= 2, 'the companion says the letter');
  await p.click('.bar .round'); await world(p, 4); await p.click('.games'); assert.equal(await p.locator('[data-game=talk]').count(), 0, 'the English world has only its own games'); await p.click('[data-game=slice]'); await p.waitForFunction(() => /^[A-Z]$/.test(document.querySelector('.stage').dataset.target)); for (let i = 0; i < 150 && !await p.locator('.screen-slice .again').count(); i++) { if (await p.locator('.flying').count()) await one(true, 'swipe').catch(() => {}); await p.waitForTimeout(120); }
  await p.waitForSelector('.screen-slice .again'); await p.waitForTimeout(400); await noSpill(p, 'slice done'); if (shots) await p.screenshot({ path: `${shots}/slice-done.png` }); await p.click('.again .btn >> nth=1'); await p.waitForSelector('.stop'); const f = await open(browser, { width: 844, height: 390 }, { stored: kid({}, { age: 8 }).replace('"sfx":true', '"sfx":true,"pace":"fast"') }); await f.click('.games'); await f.click('[data-game=slice]'); await f.waitForSelector('.flying'); assert.equal(await f.locator('.hearts i').count(), 3);
  await f.waitForTimeout(1200); if (shots) await f.screenshot({ path: `${shots}/slice-wide.png` }); await f.waitForSelector('.hearts .gone', { timeout: 15000 }); await f.waitForSelector('.again', { timeout: 25000 }); assert.equal(await f.locator('.hearts .gone').count(), 3, 'letters that fall cost hearts'); await noSpill(f, 'hearts gone'); await f.click('.again .primary'); assert.equal(await f.locator('.hearts .gone').count(), 0); assert.deepEqual(f.errors, []);
  assert.deepEqual(p.errors, []); console.log('ok slicing');
}
async function settings(browser) { // hello on choosing, a safe boy/girl change, the hand off, a gentle time limit
  const w = await open(browser, { width: 390, height: 844 }); await w.evaluate(() => { window.got = 0; const play = HTMLMediaElement.prototype.play; HTMLMediaElement.prototype.play = function () { if (this.src.startsWith('blob:')) window.got++; return play.call(this); }; });
  await w.click('.who.girl'); assert.match(await w.textContent('.hello-line'), /ليلى/); await w.waitForFunction(() => window.got === 1); await w.click('.who.boy'); assert.match(await w.textContent('.hello-line'), /زيد/); await w.waitForFunction(() => window.got === 2); await noSpill(w, 'hello'); if (shots) await w.screenshot({ path: `${shots}/hello.png` });
  const p = await open(browser, { width: 390, height: 844 }, { stored: kid({}, { gender: 'girl' }) }), saved = () => p.evaluate(() => JSON.parse(Object.values(localStorage).find(x => x.includes('"children"')))); await gate(p);
  const gender = p.locator('[aria-labelledby=gen-l] .level'); await gender.nth(0).click(); await p.waitForSelector('.confirm:not([hidden])'); await noSpill(p, 'confirm'); if (shots) await p.screenshot({ path: `${shots}/confirm.png` }); assert.equal((await saved()).children[0].gender, 'girl', 'nothing changes before yes');
  await p.click('.confirm .btn >> nth=1'); assert.ok(await p.locator('.confirm').isHidden()); await gender.nth(0).click(); await p.click('.confirm .primary'); assert.equal((await saved()).children[0].gender, 'boy');
  await p.locator('[aria-labelledby=lim-l] .level').nth(1).click(); assert.equal((await saved()).settings.limit, 15); await noSpill(p, 'new settings');
  await p.evaluate(() => { const d = new Date(), day = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; localStorage.setItem('quran-journey-time', JSON.stringify({ day, used: { a: 16 * 60 }, extra: {} })); });
  await p.click('.bar .round'); await p.waitForSelector('.screen-rest .panel'); await p.waitForTimeout(300); await noSpill(p, 'rest'); if (shots) await p.screenshot({ path: `${shots}/rest.png` }); await p.click('.panel .btn');
  await p.waitForSelector('.gate'); await through(p); await p.waitForSelector('.stop'); assert.deepEqual([...w.errors, ...p.errors], []); console.log('ok settings');
}
async function playing(browser) { // points open the fun games; no points, no game; the games run, pause for nobody and keep the best score
  const p = await open(browser, { width: 390, height: 844 }, { stored: kid({ alif: 1 }) }), purse = async () => +(await p.textContent('.play-bar .purse b')).replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d));
  await p.waitForTimeout(300); await noSpill(p, 'map points'); if (shots) await p.screenshot({ path: `${shots}/map-points.png` }); assert.match(await p.textContent('.map-purse'), /١٠/); await p.click('.map-purse'); await p.waitForSelector('.fun'); await p.waitForTimeout(300); await noSpill(p, 'arcade'); if (shots) await p.screenshot({ path: `${shots}/arcade.png` });
  for (const id of ['fly', 'snake', 'run']) {
    await p.click(`[data-fun=${id}]`); await p.waitForSelector('.play-panel .primary'); await p.waitForTimeout(250); await noSpill(p, 'play panel'); if (shots && id === 'fly') await p.screenshot({ path: `${shots}/play-panel.png` }); await p.click('.play-panel .primary'); assert.equal(await purse(), 0, 'one payment, three rounds');
    assert.doesNotMatch(await p.evaluate(() => document.querySelector('#app').innerText), /false|undefined|NaN/); if (id === 'snake') { const at = () => p.locator('.play-first').isHidden(); assert.ok(!await at()); for (const d of ['up', 'right', 'down', 'left']) { await p.click(`.pad-${d}`); await p.waitForTimeout(380); } assert.ok(await at()); await noSpill(p, 'arrows'); }
    for (let i = 0; i < 9; i++) { if (id === 'snake') { const y = 400 + (i % 2) * 40; await p.mouse.move(200, y); await p.mouse.down(); await p.mouse.move(i % 2 ? 200 : 270, i % 2 ? y + 70 : y, { steps: 3 }); await p.mouse.up(); } else await p.mouse.click(200, 400); await p.waitForTimeout(240); }
    if (shots) await p.screenshot({ path: `${shots}/play-${id}.png` }); assert.equal(await p.evaluate(() => scrollY + document.scrollingElement.scrollTop), 0); await p.click('.play-bar .round'); await p.waitForSelector('.fun');
  }
  assert.equal(await p.locator('.fun.short').count(), 3); await p.click('[data-fun=fly]'); assert.ok(await p.locator('.play-panel .need').count(), 'no points: a lesson first');
  const q = await open(browser, { width: 844, height: 390 }, { stored: kid({ alif: 3 }) }); await q.click('.map-purse'); await q.waitForSelector('.fun'); await noSpill(q, 'arcade wide'); await q.click('[data-fun=fly]'); await q.click('.play-panel .primary'); await q.mouse.click(300, 200); await q.waitForSelector('.play-panel:not([hidden]) h2', { timeout: 20000 }); assert.match(await q.textContent('.play-panel h2'), /النتيجة/); // three bumps end the round
  const e = await open(browser, { width: 390, height: 844 }, { stored: kid({ alif: 3 }) }); await world(e, 4); await e.waitForTimeout(300); await noSpill(e, 'English world'); if (shots) await e.screenshot({ path: `${shots}/english-world.png` }); assert.equal(await e.locator('.worlds button').count(), 0); await e.click('.portal.back'); assert.equal(await e.locator('.worlds button').count(), 4);
  assert.deepEqual([...p.errors, ...q.errors, ...e.errors], []); console.log('ok playing');
}
async function codeDoor(browser) { // the parents' code: wrong tries wait, changing it needs the old one, the door closes again
  const p = await open(browser, { width: 390, height: 844 }, { stored: kid() }); await gate(p); await p.click('text=تغيير رمز الأهل'); const change = async (o, a, b) => { await p.fill('#code-old', o); await p.fill('#change-new', a); await p.fill('#change-again', b); await p.click('.change-code .primary'); };
  await change('1357', '4826', '4826'); await p.waitForFunction(() => /غير صحيح/.test(document.querySelector('.change-code').textContent)); await change(CODE, '4826', '4827'); assert.match(await p.textContent('.change-code'), /متطابقين/); await noSpill(p, 'change code'); if (shots) await p.locator('.change-code').screenshot({ path: `${shots}/change-code.png` });
  await change(CODE, '4826', '4826'); await p.waitForSelector('.change-code .okay:not(:empty)'); await p.click('.bar .round'); await p.waitForSelector('.stop'); await p.click('.mapbar > .round'); await p.waitForSelector('#code'); await p.waitForTimeout(200); await noSpill(p, 'code'); if (shots) await p.screenshot({ path: `${shots}/code.png` });
  await p.fill('#code', CODE); await p.click('.gate .primary'); await p.waitForFunction(() => /غير صحيح/.test(document.querySelector('.gate').textContent)); await p.fill('#code', '4826'); await p.click('.gate .primary'); await p.waitForSelector('.parent');
  await p.click('.bar .round'); await p.click('.mapbar > .round'); for (let i = 0; i < 5; i++) { await p.fill('#code', '1199'); await p.click('.gate .primary'); await p.waitForFunction(() => !document.querySelector('#code').value); } await p.waitForFunction(() => /ننتظر/.test(document.querySelector('.gate').textContent)); await p.fill('#code', '4826'); await p.click('.gate .primary'); await p.waitForTimeout(300); assert.equal(await p.locator('.parent').count(), 0, 'waits even with the right code');
  assert.deepEqual(p.errors, []); console.log('ok code');
}
async function unsaid(browser) { // a vowel without a recording is shown; one with a recording is only heard
  const p = await open(browser, { width: 390, height: 844 }, { stored: kid(await allDone()) }); await world(p, 1); await stopAt(p, 'kasra').click(); await p.locator('.card').nth(0).click(); await p.locator('.card').nth(1).click(); await p.click('.next'); await p.waitForSelector('.choose');
  const [target, answer, said] = await p.evaluate(async () => { const { canSay } = await import('/js/audio.js'), a = document.querySelector('[data-answer=yes]').textContent; return [document.querySelector('.target')?.textContent ?? null, a, canSay(a)]; }); assert.equal(target, said ? null : answer); await p.waitForTimeout(300); await noSpill(p, 'unsaid'); if (shots) await p.screenshot({ path: `${shots}/unsaid.png` });
  await gateFromLesson(p); assert.equal(await p.locator('text=فتح كل المحطات').count(), 0); assert.deepEqual(p.errors, []); console.log('ok unsaid');
}
const gateFromLesson = async p => { await p.click('.bar .round'); await p.waitForSelector('.stop'); await gate(p); };
async function juz(browser) { // a long surah: parts, the place is kept, every mode works, and the page is never covered
  if (!require('fs').existsSync('assets/quran/audio/juz/hosary-1.mp3')) return console.log('skipped juz: recordings not here');
  for (const [name, size] of [['phone', { width: 390, height: 844 }], ['wide', { width: 844, height: 390 }], ['tablet', { width: 1180, height: 820 }]]) {
    const p = await open(browser, size, { stored: kid() }), saved = () => p.evaluate(() => JSON.parse(Object.values(localStorage).find(x => x.includes('"children"'))).children[0]); await p.unroute('**/quran/audio/**'); await world(p, 3); await p.waitForTimeout(250); await noSpill(p, `${name} quran map`); if (shots) await p.screenshot({ path: `${shots}/juz-${name}-map.png` });
    await p.click('.index-btn'); assert.equal(await p.locator('[data-surah]').count(), 38); await p.waitForTimeout(250); if (shots) await p.screenshot({ path: `${shots}/juz-${name}-index.png` });
    await p.click('[data-surah="78"]'); await p.waitForSelector('.page'); await p.waitForTimeout(300); await noSpill(p, `${name} naba`); await mushafClear(p, `${name} naba`); assert.match(await p.textContent('.turner'), /١ \/ ٣/); if (shots) await p.screenshot({ path: `${shots}/juz-${name}-naba.png` });
    await p.locator('.turner button').nth(1).click(); assert.match(await p.textContent('.turner'), /٢ \/ ٣/); await p.locator('.area[aria-label^="الآية ٢٠:"]').first().click(); await p.waitForSelector('.area.on'); await p.waitForTimeout(150); await mushafClear(p, `${name} naba part 2`); if (shots) await p.screenshot({ path: `${shots}/juz-${name}-naba2.png` });
    await p.click('.bar .round'); await p.waitForSelector('.stop'); assert.equal((await saved()).place[78], 20); await p.click('.index-btn'); assert.match(await p.textContent('[data-surah="78"]'), /٢٠/); await p.click('[data-surah="78"]'); assert.match(await p.textContent('.turner'), /٢ \/ ٣/);
    await p.click('.modes button >> nth=3'); assert.match(await p.textContent('.turner'), /١ \/ ٣/); assert.ok(await p.locator('.area.veil').count() > 10); await p.click('.modes button >> nth=2'); await p.waitForSelector('.area.ours'); await p.click('text=خيارات'); assert.equal(await p.locator('[aria-label="القارئ"] .level').count(), 7); assert.deepEqual(p.errors, []);
  }
  const q = await open(browser, { width: 390, height: 844 }, { stored: kid() }); if (require('fs').existsSync('assets/quran/audio/juz/hosary-1.mp3')) await q.unroute('**/quran/audio/**'); else return console.log('skipped juz sound: recordings not here');
  const bad = await q.evaluate(async () => { const { READERS, readsSurah } = await import('/js/readers.js'), { loadAyah, ayahSeconds } = await import('/js/audio.js'), { SURAHS } = await import('/js/quran-data.js'), out = [], long = u => new Promise(ok => { const a = new Audio(); a.onloadedmetadata = () => ok(a.duration); a.onerror = () => ok(0); a.src = u; });
    for (const r of [...READERS.map(x => x[0]).filter(x => readsSurah(x, 80)), 'kids']) for (const [s, n] of [[78, 1], [78, 40], [83, 36], [84, 1], [92, 21], [93, 1], [98, 8], [105, 5]]) { const u = await loadAyah(s, n, r); if (!u) { if (r !== 'kids') out.push([r, s, n, 'missing']); continue; } const d = await long(u), want = ayahSeconds(s, n, r); if (Math.abs(d - want) > .4) out.push([r, s, n, d, want]); } return out; }); assert.deepEqual(bad, []);
  await world(q, 3); await q.click('.index-btn'); await q.click('[data-surah="103"]'); await q.click('.controls > .primary'); await q.waitForFunction(() => document.querySelector('.circle').dataset.turn === 'ours', null, { timeout: 20000 }); assert.deepEqual(q.errors, []); console.log('ok juz');
}
async function digits(browser) { // one setting turns every number on the screen into 1 2 3, and back
  const p = await open(browser, { width: 390, height: 844 }, { stored: kid({ alif: 3, ba: 2 }) }), left = () => p.evaluate(() => { const w = document.createTreeWalker(document.querySelector('#app'), NodeFilter.SHOW_TEXT), out = []; while (w.nextNode()) if (/[٠-٩]/.test(w.currentNode.data) && !w.currentNode.parentElement.closest('[aria-labelledby=dig-l]')) out.push(w.currentNode.data); for (const e of document.querySelectorAll('#app [aria-label]')) if (/[٠-٩]/.test(e.getAttribute('aria-label'))) out.push(e.getAttribute('aria-label')); return out; });
  assert.ok((await left()).length); await gate(p); await p.locator('[aria-labelledby=dig-l] .level').nth(1).click(); assert.deepEqual(await left(), []); await p.locator('[aria-labelledby=dig-l]').last().scrollIntoViewIfNeeded(); await noSpill(p, 'numbers'); if (shots) await p.screenshot({ path: `${shots}/digits.png` });
  await p.click('.bar .round'); await p.waitForSelector('.stop'); assert.deepEqual(await left(), []); assert.match(await p.textContent('.map-purse'), /50/); await p.click('.map-purse'); await p.waitForSelector('.fun'); assert.deepEqual(await left(), []); await p.click('[data-fun=run]'); await p.click('.play-panel .primary'); await p.mouse.click(200, 400); await p.waitForTimeout(1600); assert.deepEqual(await left(), []); await p.click('.play-bar .round'); await p.click('.bar .round');
  await world(p, 3); await p.click('.index-btn'); await p.waitForSelector('.surahs'); assert.deepEqual(await left(), []); if (shots) await p.screenshot({ path: `${shots}/digits-juz.png` }); await p.click('[data-surah="78"]'); await p.waitForSelector('.turner'); assert.match(await p.textContent('.turner'), /1 \/ 3/); assert.deepEqual(await left(), []); await p.reload(); await p.waitForSelector('.stop'); assert.deepEqual(await left(), [], 'kept after a reload'); assert.deepEqual(p.errors, []); console.log('ok digits');
}
async function colouring(browser) { // every page can be reached, painted and is remembered
  for (const [n, size] of [['phone', { width: 390, height: 844 }], ['wide', { width: 844, height: 390 }], ['tablet', { width: 1180, height: 820 }]]) {
    const p = await open(browser, size, { stored: kid() }); await p.click('.games'); await p.click('[data-game=colour]'); assert.equal(await p.locator('.thumb').count(), 15);
    for (const i of [14, 7, 3]) { const t = p.locator('.thumb').nth(i); await t.scrollIntoViewIfNeeded(); await t.click(); assert.equal(await t.getAttribute('aria-pressed'), 'true'); await p.locator('.pot').nth(i % 5).click(); await p.locator('.frame [data-r=sky], .frame [data-r=space]').click({ position: { x: 90, y: 5 } }); } await p.waitForTimeout(250);
    const f = await p.evaluate(() => { const a = document.querySelector('.frame svg').getBoundingClientRect(), t = document.querySelector('.thumbs').getBoundingClientRect(), q = document.querySelector('.pots').getBoundingClientRect(), hit = (x, y) => x.left < y.right - 1 && x.right > y.left + 1 && x.top < y.bottom - 1 && x.bottom > y.top + 1; return { w: a.width, inside: a.left >= -1 && a.right <= innerWidth + 1 && a.top >= 0 && a.bottom <= innerHeight + 1, over: hit(a, t) || hit(a, q) }; }); assert.ok(f.inside && !f.over && f.w > 230, `${n} ${JSON.stringify(f)}`); if (shots) await p.screenshot({ path: `${shots}/colour-${n}.png` });
    const art = await p.evaluate(() => JSON.parse(Object.values(localStorage).find(x => x.includes('"children"'))).children[0].art); assert.equal(Object.keys(art).length, 3); assert.deepEqual(p.errors, []);
  } console.log('ok colouring');
}
async function placing(browser) { // nobody reaches the map without the test; the level opens its islands
  const p = await open(browser, { width: 390, height: 844 }, { stored: kid({}, { tests: [], age: 8 }) }); await p.waitForSelector('.screen-pretest .panel'); await p.waitForTimeout(300); await noSpill(p, 'treasure walk'); if (shots) await p.screenshot({ path: `${shots}/quest-0.png` }); await p.reload(); await p.waitForSelector('.screen-pretest .panel');
  await p.click('.panel .primary'); await p.waitForSelector('.q3'); await p.waitForTimeout(300); await noSpill(p, 'words test'); if (shots) await p.screenshot({ path: `${shots}/quest-3.png` }); await reply(p, MISS); await reply(p, MISS); await p.waitForSelector('.joined'); if (shots) { await p.waitForTimeout(500); await p.screenshot({ path: `${shots}/quest-joined.png` }); }
  await p.waitForSelector('.q2'); await p.waitForTimeout(300); await noSpill(p, 'vowels test'); if (shots) await p.screenshot({ path: `${shots}/quest-2.png` }); for (let i = 0; i < 5; i++) await reply(p, YES); await p.waitForSelector('.skills'); await p.click('.panel .primary'); await chatThrough(p); await p.waitForSelector('.stop');
  assert.equal(await p.getAttribute('#app', 'data-world'), '2'); assert.equal(await p.locator('.stop.locked').count(), 0, 'the words islands are open'); await world(p, 1); assert.equal(await p.locator('.stop.locked').count(), 0, 'and the vowels'); assert.deepEqual(p.errors, []); console.log('ok placing');
}
async function openVoices(browser) { // the child is called by name; the English app and the lines without a recording are heard
  for (const [language, name, gender] of [['en', 'علي', 'boy'], ['ar', 'سارة', 'girl']]) {
    const st = JSON.parse(kid({}, { name, gender })); st.settings.lang = language; const p = await open(browser, { width: 390, height: 844 }, { stored: JSON.stringify(st) });
    const r = await p.evaluate(async ([name, gender, language]) => {
      const { say, canSay } = await import('/js/audio.js'), { OPEN } = await import('/js/open-clips.js'), packs = {}, bad = [], played = [];
      for (const kind in OPEN) for (const [t, [f, a, b]] of Object.entries(OPEN[kind][gender])) { packs[f] ??= await (await fetch(`/assets/voice/${f}.mp3`)).blob(); if (b > packs[f].size || b - a < 700) bad.push(t); }
      const src = Object.getOwnPropertyDescriptor(HTMLMediaElement.prototype, 'src'); Object.defineProperty(HTMLMediaElement.prototype, 'src', { ...src, set(v) { if (v.startsWith('blob:')) played.push(v); src.set.call(this, v); } });
      const praise = await say(`أحسنت يا ${name}! إجابة صحيحة.`), two = played.length; await say('أَسَد'); const plain = played.length - two;
      return { bad, praise, two, plain, lines: ['هيّا نستمع، ثم نلمس الآية التي سمعناها.', 'ثلاثة', 'هيّا نضع في السلّة', 'A', 'Apple'].filter(l => !canSay(l)), english: Object.keys(OPEN.en[gender]).length };
    }, [name, gender, language]);
    if (language === 'en') { const heard = await p.evaluate(async () => { const { say } = await import('/js/audio.js'), { OPEN } = await import('/js/open-clips.js'); const got = []; const f = window.fetch; window.fetch = (u, ...x) => { got.push(String(u)); return f(u, ...x); }; await say('هذا'); return got.length ? got : [OPEN.en.boy['هذا'] ? 'open-en-boy' : '']; }); assert.match(heard.join(), /open-en-boy/, 'lessons speak English in the English app'); }
    assert.deepEqual(r.bad, []); assert.equal(r.praise, 'ended'); assert.equal(r.two, 2, `${language}: the name, then the praise`); assert.equal(r.plain, 1, 'a plain word has no name in front'); assert.deepEqual(r.lines, []); assert.ok(r.english > 80); assert.deepEqual(p.errors, []);
  } console.log('ok open voices');
}
async function inOrder(browser) { // the numbered list of every world: nothing off screen, later lessons say so, a lesson opens from it
  for (const [n, size] of [['phone', { width: 390, height: 844 }], ['wide', { width: 844, height: 390 }]]) { const p = await open(browser, size, { stored: kid({ alif: 3, ba: 2 }) });
    for (const [w, count] of [[0, 28], [1, 6], [2, 14], [4, 26], [5, 25]]) { await p.evaluate(async w => (await import('/js/app.js')).app.go('map', { world: w }), w); await p.waitForSelector('.index-btn'); await p.click('.index-btn'); await p.waitForSelector('.lessons'); assert.equal(await p.locator('.lessons li').count(), count); const cut = await p.evaluate(() => [...document.querySelectorAll('.lessons button')].filter(b => b.scrollWidth > b.clientWidth + 1 || b.getBoundingClientRect().right > innerWidth + 1 || b.getBoundingClientRect().left < -1).map(b => b.innerText)); assert.deepEqual(cut, [], `${n} ${w}`); if (shots) await p.screenshot({ path: `${shots}/lessons-${n}-${w}.png` }); if (w) await p.click('.bar .round'); else { await p.click('.lessons li:last-child button'); assert.ok(await p.locator('.lessons').count(), 'a later lesson stays closed'); await p.click('[data-lesson=ta]'); await p.waitForSelector('.chest'); } }
    assert.deepEqual(p.errors, []); }
  console.log('ok in order');
}
async function maths(browser) { // whole maths lessons, touched like a child does
  const right = p => p.evaluate(() => document.querySelector('.choose [data-answer=yes]:not(.yes)')?.click());
  const play = async (p, id, n) => { await p.evaluate(async id => (await import('/js/app.js')).app.go('math', { id }), id); let last = '';
    for (let k = 0, end = Date.now() + 60000; Date.now() < end && !await p.locator('.done').count(); k++) { const mark = await p.evaluate(() => document.querySelector('.progress i')?.style.transform ?? ''); if (mark !== last) { last = mark; await p.waitForTimeout(260); await noSpill(p, `${n} ${id} ${k}`); if (shots) await p.screenshot({ path: `${shots}/math-${n}-${id}-${k}.png` }); }
      const kind = await p.evaluate(() => ['.done', '.things', '.basket', '.sky', '.tracer', '.build', '.choose'].find(q => document.querySelector(q)));
      if (kind === '.things' || kind === '.basket') { await p.evaluate(() => document.querySelector('.thing-m:not([disabled])')?.click()); await p.waitForTimeout(90); }
      else if (kind === '.sky') { await p.evaluate(() => { const want = document.querySelector('.bubble').innerText.match(/[٠-٩0-9]+/)?.[0]; [...document.querySelectorAll('.balloon:not(.popped)')].filter(b => b.innerText.trim() === want).forEach(b => b.click()); }); await p.waitForTimeout(150); }
      else if (kind === '.tracer') { await p.evaluate(async () => (await import('/js/app.js')).app.go('map', { world: 5 })); return 'writing'; }
      else if (kind === '.build') { await p.evaluate(() => { const t = [...document.querySelectorAll('.tile:not([disabled])')].sort((a, b) => a.dataset.n - b.dataset.n)[0]; t?.click(); }); await p.waitForTimeout(60); }
      else if (kind === '.choose') { await right(p); await p.waitForTimeout(200); } }
    assert.ok(await p.locator('.done').count(), `${n} ${id} ends`); return 'done'; };
  const done = Object.fromEntries((await import('../js/math.js')).MATH.slice(0, 3).map(s => [s.id, 2]));
  await Promise.all([['phone', { width: 390, height: 844 }], ['wide', { width: 844, height: 390 }], ['tablet', { width: 1180, height: 820 }]].map(async ([n, size]) => { const p = await open(browser, size, { stored: kid(done, { age: 9 }) }); 
    await world(p, 5); await p.waitForTimeout(300); await noSpill(p, `${n} maths map`); assert.equal(await p.locator('.stop').count(), 25); assert.equal(await p.locator('[data-stop=math-4].locked').count(), 0); assert.equal(await p.locator('[data-stop=math-5].locked').count(), 1); assert.equal(await p.locator('[data-stop=math-times-2].locked').count(), 0, 'an older child may start with times');
    const plan = { phone: ['math-3', 'math-compare', 'math-times-5'], wide: ['math-10', 'math-add-5', 'math-order'], tablet: ['math-patterns', 'math-take-10', 'math-teens-2'] }[n]; for (const id of plan) await play(p, id, n);
    assert.deepEqual(p.errors, []); }));
  console.log('ok maths');
}
async function reviewing(browser) { // hard letters come back, more help shows the answer sooner
  const p = await open(browser, { width: 390, height: 844 }, { stored: kid({ alif: 1, ba: 1, ta: 1 }, { recent: [1, 1, 1, 2] }) }); await p.click('.games'); await p.click('[data-game=review]'); await p.waitForSelector('.cards'); await p.locator('.card:not([data-answer])').first().click(); await p.waitForSelector('.card.hint'); assert.equal(await p.locator('.card:disabled').count(), 1);
  for (let i = 0; i < 3; i++) { await p.waitForSelector('.choose [data-answer=yes]:not(.yes)'); await p.click('[data-answer=yes]'); await p.waitForFunction(() => !document.querySelector('.card.yes')); } await p.waitForSelector('.done .won'); await p.waitForTimeout(500); await noSpill(p, 'review done'); if (shots) await p.screenshot({ path: `${shots}/won.png` }); assert.deepEqual(p.errors, []); console.log('ok reviewing');
}
async function trouble(browser) {
  const p = await open(browser, { width: 390, height: 844 }, { audio: false, stored: '{"children":[null,7],"active":3' }); await p.waitForSelector('.welcome'); assert.deepEqual(p.errors, []);
  const q = await open(browser, { width: 390, height: 844 }, { audio: false, stored: kid({ alif: 3, 'surah-1': 3 }), reducedMotion: 'reduce', permissions: [] }); await q.addInitScript(() => { navigator.mediaDevices.getUserMedia = async () => { throw new DOMException('no', 'NotAllowedError'); }; }); await q.reload();
  await world(q, 3); await stopAt(q, 'surah-1').click(); await q.click('.controls > .primary'); await q.waitForSelector('.note:not([hidden])'); assert.equal(await q.locator('.finish:not([hidden])').count(), 0);
  await q.click('.bar .round'); await world(q, 0); await stopAt(q, 'alif').click(); await q.click('.chest'); await q.click('.next'); await q.click('[data-answer=yes]'); await q.click('.mic'); await q.waitForSelector('.mic.off'); assert.match(await q.textContent('.mic-text'), /Safari/); await q.click('text=قلتها!'); await q.waitForSelector('.tracer'); // no permission: says why, and the lesson goes on
  await q.click('.bar .round'); await world(q, 3); await stopAt(q, 'find-1').click(); await q.waitForFunction(() => /رقم/.test(document.querySelector('.bubble').textContent)); // asks by number instead
  await q.click('.bar .round'); await q.click('.games'); await q.click('[data-game=balloons]'); await pops(q, 'أ', 6); await q.waitForSelector('div.again'); assert.deepEqual(q.errors, []); console.log('ok trouble');
}
async function offline(browser) {
  const p = await open(browser, { width: 844, height: 390 }, { serviceWorkers: 'allow', stored: kid() });
  await p.evaluate(() => navigator.serviceWorker.ready); await p.reload(); await p.waitForSelector('.stop'); await p.context().setOffline(true); await p.reload(); await p.waitForSelector('.stop');
  await stopAt(p, 'alif').click(); await p.waitForSelector('.chest'); console.log('ok offline');
}
server.listen(0, async () => {
  const browser = await chromium.launch({ args: ['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream'] }); let code = 0;
  // E2E_ONLY=letters, rest or fresh runs one part, so the parts can run side by side.
  const only = process.env.E2E_ONLY, letterRuns = () => (process.env.E2E_PARTS ?? '012345678').split('').map(Number).map(i => letters(browser, i));
  const rest = () => [journey(browser, 'phone', { width: 390, height: 844 }), journey(browser, 'wide', { width: 844, height: 390 }), journey(browser, 'tablet', { width: 1180, height: 820 }), reading(browser), extras(browser), languages(browser), helping(browser), chosenVoices(browser), reciters(browser), kidsRead(browser), trouble(browser), offline(browser)];
  const fresh = () => [slicing(browser), settings(browser), playing(browser), codeDoor(browser), reviewing(browser), unsaid(browser), juz(browser), digits(browser), colouring(browser), placing(browser), openVoices(browser), inOrder(browser), maths(browser)];
  const all = await Promise.allSettled(only === 'fresh' ? fresh() : only === 'letters' ? letterRuns() : only === 'rest' ? rest() : [...rest(), ...fresh(), ...letterRuns()]);
  for (const r of all) if (r.status === 'rejected') { code = 1; console.error('FAIL', r.reason.stack.split('\n').slice(0, 9).join('\n')); }
  for (const x of problems) { code = 1; console.error('LAYOUT', x); }
  await browser.close(); server.close(); process.exit(code);
});
