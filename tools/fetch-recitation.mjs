// Downloads the test recitation (Al-Husary). All rights reserved by its owners: private testing only.
import { mkdir, writeFile } from 'node:fs/promises';
const dir = 'assets/quran/audio'; await mkdir(dir, { recursive: true });
for (const [s, n] of [[1, 7], [112, 4], [113, 5], [114, 6]]) for (let a = 1; a <= n; a++) {
  const r = await fetch(`https://www.nourelquran.com/quran_search/audio.php?reader=hosary&surah=${s}&ayah=${a}`);
  if (!r.ok || !r.headers.get('content-type')?.startsWith('audio')) throw new Error(`${s}:${a} ${r.status}`);
  const f = `${String(s).padStart(3, '0')}${String(a).padStart(3, '0')}.mp3`;
  await writeFile(`${dir}/${f}`, Buffer.from(await r.arrayBuffer())); console.log(f);
}
