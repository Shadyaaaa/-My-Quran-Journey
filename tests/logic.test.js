import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, readdirSync, statSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { SURAHS } from '../js/quran-data.js';
import { LETTERS, STOPS, ALPHABET, choicesFor } from '../js/content.js';
import * as P from '../js/progress.js';
import { advance, isDone } from '../js/trace.js';

test('quran data: ayah counts and a highlight area for every ayah', () => {
  for (const [s, n] of [[1, 7], [112, 4], [113, 5], [114, 6]]) {
    assert.equal(SURAHS[s].ayahs.length, n);
    for (let i = 1; i <= n; i++) assert.ok(SURAHS[s].rects[i]?.length, `${s}:${i}`);
    assert.equal(!!SURAHS[s].rects[0], s !== 1);
    assert.ok(existsSync(SURAHS[s].image));
  }
});
test('quran text has not changed since it was verified', () => {
  const all = Object.values(SURAHS).flatMap(s => s.ayahs).join('\n');
  assert.equal(createHash('sha256').update(all).digest('hex'), readFileSync('tests/quran.sha256', 'utf8').trim());
});
test('content: 28 letters, 5 lessons, each lesson points at a real ayah', () => {
  assert.equal(new Set(ALPHABET).size, 28);
  assert.equal(LETTERS.length, 5);
  for (const l of LETTERS) {
    assert.ok(existsSync(l.pic)); assert.ok(l.strokes.length);
    assert.ok(SURAHS[l.ayah.surah].ayahs[l.ayah.n - 1]);
    assert.ok(ALPHABET.includes(l.base));
  }
  assert.equal(STOPS.length, 9);
});
test('choices: three different letters including the answer', () => {
  for (const l of LETTERS) for (let i = 0; i < 30; i++) {
    const c = choicesFor(l.id); assert.equal(new Set(c).size, 3); assert.ok(c.includes(l.char));
  }
});
const base = () => P.addChild(P.empty(), { name: 'سارة', avatar: 'rabbit' });
test('first stop is open, next opens after finishing, stars never drop', () => {
  let s = base(); const id = s.active;
  assert.ok(P.isOpen(P.child(s), STOPS, 0)); assert.ok(!P.isOpen(P.child(s), STOPS, 1));
  s = P.complete(s, id, STOPS[0].id, 3, '2026-12-22');
  s = P.complete(s, id, STOPS[0].id, 1, '2026-12-22');
  assert.equal(P.child(s).done[STOPS[0].id], 3);
  assert.ok(P.isOpen(P.child(s), STOPS, 1)); assert.ok(!P.isOpen(P.child(s), STOPS, 2));
  s = P.patchChild(s, id, { openAll: true });
  assert.ok(P.isOpen(P.child(s), STOPS, 8));
});
test('children are separate; removing the active one picks another', () => {
  let s = base(); const a = s.active;
  s = P.addChild(s, { name: 'عمر', avatar: 'cat_face' }); const b = s.active;
  s = P.complete(s, b, STOPS[0].id, 2, '2026-12-22');
  assert.deepEqual(s.children.find(c => c.id === a).done, {});
  s = P.removeChild(s, b); assert.equal(s.active, a);
  s = P.removeChild(s, a); assert.equal(s.active, null);
});
test('stars from mistakes stay between 1 and 3', () => {
  assert.deepEqual([0, 1, 2, 9].map(P.starsFor), [3, 2, 1, 1]);
});
test('streak counts back from today or yesterday', () => {
  const d = ['2026-12-19', '2026-12-20', '2026-12-21'];
  assert.equal(P.streak(d, '2026-12-22'), 3);
  assert.equal(P.streak(d, '2026-12-23'), 0);
  assert.equal(P.streak(['2026-12-31', '2027-01-01'], '2027-01-01'), 2);
});
test('damaged saved data never breaks the app', () => {
  for (const raw of [null, '', '{', '[]', '7', '{"children":5}', '{"children":[null,{"id":1}],"active":"x"}']) {
    const s = P.parse(raw); assert.ok(Array.isArray(s.children)); assert.equal(typeof s.settings.voice, 'boolean');
    for (const c of s.children) assert.equal(typeof c.done, 'object');
    if (s.children.length) assert.ok(P.child(s)); else assert.equal(s.active, null);
  }
  const s = base(); assert.deepEqual(P.parse(JSON.stringify(s)), s);
});
const line = Array.from({ length: 11 }, (_, i) => ({ x: i * 10, y: 0 }));
test('tracing follows the direction, resumes after lifting, ignores shortcuts', () => {
  let i = 0;
  assert.equal(advance(line, 0, { x: 100, y: 0 }, 18), 0, 'cannot start at the end');
  for (let x = 0; x <= 50; x += 5) i = advance(line, i, { x, y: 4 }, 18);
  const mid = i; assert.ok(mid >= 5 && !isDone(line, mid));
  assert.equal(advance(line, mid, { x: 50, y: 80 }, 18), mid, 'off the path');
  assert.equal(advance(line, mid, { x: 10, y: 0 }, 18), mid, 'never goes back');
  for (let x = 50; x <= 100; x += 5) i = advance(line, i, { x, y: 0 }, 18);
  assert.ok(isDone(line, i));
});
test('offline list holds every shipped file and nothing missing', () => {
  const list = [...readFileSync('sw.js', 'utf8').matchAll(/'\.\/([^']+)'/g)].map(m => m[1]);
  for (const f of list) assert.ok(existsSync(f), f);
  const walk = d => readdirSync(d).flatMap(f => statSync(`${d}/${f}`).isDirectory() ? walk(`${d}/${f}`) : [`${d}/${f}`]);
  for (const f of ['css', 'js', 'assets'].flatMap(walk).filter(f => !/LICENSE|quran\/audio|\.txt$/.test(f))) assert.ok(list.includes(f), f);
});
