import test from 'node:test';
import assert from 'node:assert/strict';
import { statSync } from 'node:fs';
import { linesFor } from '../tools/voice-lines.mjs';
import { CLIPS } from '../js/clips.js';
import { bare } from '../js/clips-key.js';
import { setLanguage } from '../js/i18n.js';

test('every recorded line exists and belongs to a line the companion still says', () => {
  for (const who of ['girl', 'boy']) {
    const known = new Set(linesFor(who).map(l => l.text));
    for (const [text, [file, from, to]] of Object.entries(CLIPS[who])) { assert.ok(to - from > 1500 && to <= statSync(`assets/voice/${file}.mp3`).size, text); assert.ok(known.has(text), text); }
  }
});
test('the name is left out and the line speaks to a girl or a boy', () => {
  setLanguage('ar', true); assert.equal(bare('أحسنت يا سارة! إجابة صحيحة.', 'سارة'), 'أحسنتِ! إجابة صحيحة.');
  assert.equal(bare('يا سارة، هيّا نلعب', 'سارة'), 'هيّا نلعب'); assert.equal(bare('جمعنا ١٢ ملصقًا! هيّا نلمس واحدًا.', 'سارة'), 'هيّا نلمس واحدًا.');
  setLanguage('ar', false); assert.equal(bare('هيّا يا علي، إلى الجزيرة المضيئة!', 'علي'), 'هيّا، إلى الجزيرة المضيئة!');
});
test('names typed in English letters are written in Arabic', async () => {
  const { arabicName } = await import('../js/names.js');
  for (const [en, ar] of [['Sam', 'سام'], ['SARA', 'سارة'], ['Mohammed', 'محمد'], ['Abdul Rahman', 'عبد الرحمن'], ['Zaid Ali', 'زيد علي'], ['علي', 'علي'], ['Kareem', 'كريم'], ['José', 'جوس'], ['Tarfah', 'تارفة']]) assert.equal(arabicName(en), ar);
  assert.doesNotMatch(arabicName('Bartholomew'), /[a-z]/i);
});
