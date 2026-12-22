// Downloads the test recitation (Al-Husary's teaching recitation and Al-Minshawi). All rights reserved by its owners: private testing only.
import { mkdir, writeFile } from 'node:fs/promises';
import { SURAHS } from '../js/quran-data.js';
for (const reader of ['hosary', 'menshawey']) for (const [s, n] of Object.entries(SURAHS).map(([s, x]) => [s, x.ayahs.length])) for (let a = 1; a <= n; a++) {
  const r = await fetch(`https://www.nourelquran.com/quran_search/audio.php?reader=${reader}&surah=${s}&ayah=${a}`);
  if (!r.ok || !r.headers.get('content-type')?.startsWith('audio')) throw new Error(`${s}:${a} ${r.status}`);
  const dir = `assets/quran/audio/${reader}`; await mkdir(dir, { recursive: true });
  const f = `${String(s).padStart(3, '0')}${String(a).padStart(3, '0')}.mp3`;
  await writeFile(`${dir}/${f}`, Buffer.from(await r.arrayBuffer())); console.log(f);
}
