"""Trims, levels and packs the recorded lines into assets/voice, and writes js/clips.js. python3 tools/pack-voices.py <folder>"""
import json, os, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
src = sys.argv[1]
lines = json.loads(subprocess.run(['node', '--input-type=module', '-e', "const { linesFor } = await import(process.cwd() + '/tools/voice-lines.mjs'); console.log(JSON.stringify({ girl: linesFor('girl'), boy: linesFor('boy') }))"], capture_output=True, text=True, check=True).stdout)
TRIM = 'silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.04,areverse,silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.16,areverse'
work = f'{src}/packed'; os.makedirs(work, exist_ok=True); os.makedirs('assets/voice', exist_ok=True)
def pack(job):
    who, line = job; a, b = f"{src}/{who}/{line['id']}.mp3", f"{work}/{who}-{line['id']}.mp3"
    if not os.path.exists(a): return None
    level = subprocess.run(['ffmpeg', '-hide_banner', '-i', a, '-af', f'{TRIM},volumedetect', '-f', 'null', '-'], capture_output=True, text=True).stderr
    gain = min(-19 - float(level.split('mean_volume: ')[1].split(' dB')[0]), 14)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', a, '-af', f'{TRIM},volume={gain:.1f}dB,alimiter=limit=0.89', '-ac', '1', '-b:a', '64k', '-map_metadata', '-1', '-id3v2_version', '0', '-write_xing', '0', b], check=True)
    return who, line, open(b, 'rb').read()
with ThreadPoolExecutor(4) as pool: done = [x for x in pool.map(pack, [(w, l) for w in lines for l in lines[w]]) if x]
# One file per companion for the everyday lines, one for the lessons. A line is found by its place: [file, start, end].
files, clips = {}, {w: {} for w in lines}
for who, line, data in done:
    name = f"{who}-{'core' if line['group'] in ('often', 'talks') else 'lessons'}"; f = files.setdefault(name, bytearray())
    clips[who][line['text']] = [name, len(f), len(f) + len(data)]; f += data
for name, data in files.items(): open(f'assets/voice/{name}.mp3', 'wb').write(data)
open('js/clips.js', 'w').write('// Made by tools/pack-voices.py: where each line of Zaid and Layla is. Voices made with ElevenLabs.\nexport const CLIPS = {\n' + ',\n'.join(f'{w}: {{\n' + ',\n'.join(f'{json.dumps(t, ensure_ascii=False)}: {json.dumps(v)}' for t, v in clips[w].items()) + '\n}' for w in lines) + ' };\n')
print({w: f'{len(clips[w])}/{len(lines[w])}' for w in lines}, {n: len(d) for n, d in files.items()})
