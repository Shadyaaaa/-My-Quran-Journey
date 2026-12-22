// Records the missing lines of Zaid and Layla with ElevenLabs into a work folder: node tools/record-voices.mjs <folder> group,group
// The key is added by the network, never kept here. Letters and phrases only, never an ayah.
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { linesFor } from './voice-lines.mjs';
const [, , out, wanted] = process.argv, groups = wanted.split(',');
const VOICE = { boy: 'SOYHLrjzK2X1ezoPC6cr', girl: 'XrExE9yKIg1WjnnlVkGX' }; // Harry, Matilda. Chosen for the English version, still to record: boy TX3LPaxmHKxFdv7VOQHJ (Liam), girl hpp4J3VqNfWAUOO0d1Us (Bella)
const todo = groups.flatMap(g => ['girl', 'boy'].flatMap(k => linesFor(k).filter(l => l.group === g).map(l => ({ ...l, k, file: `${out}/${k}/${l.id}.mp3` })))).filter(l => !existsSync(l.file));
for (const k in VOICE) mkdirSync(`${out}/${k}`, { recursive: true });
let made = 0, cost = 0, stop = '';
async function worker() {
  for (let l; !stop && (l = todo.shift());) for (let i = 0; ; i++) {
    const r = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${VOICE[l.k]}?output_format=mp3_44100_128`, { method: 'POST', headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ text: l.text, model_id: 'eleven_v3', language_code: /[\u0600-\u06ff]/.test(l.text) ? 'ar' : 'en', voice_settings: { stability: 0.5, similarity_boost: 0.8 } }) }).catch(e => ({ ok: false, status: 0, text: async () => e.message }));
    if (r.ok) { writeFileSync(l.file, Buffer.from(await r.arrayBuffer())); made++; cost += +(r.headers.get('character-cost') ?? l.text.length); break; }
    const why = await r.text(); if (i < 4 && (r.status === 429 || r.status >= 500 || !r.status)) { await new Promise(ok => setTimeout(ok, 2000 * (i + 1))); continue; }
    stop = `${r.status} ${why.slice(0, 200)}`; todo.unshift(l); break;
  }
}
await Promise.all([worker(), worker()]);
console.log(`made ${made}, credits ${cost}, left ${todo.length}`, stop);
