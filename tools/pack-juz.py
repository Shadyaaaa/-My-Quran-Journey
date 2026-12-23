"""Packs Juz Amma (surahs 78-105, one file per ayah from everyayah.com) into three files per reciter, and writes js/juz-packs.js.
Private testing only: the recordings are never in git and never in the online build. python3 tools/pack-juz.py <folder with reader/SSSAAA.mp3> <kids.json>"""
import json, os, re, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
src, kids = sys.argv[1], json.load(open(sys.argv[2]))
COUNT = [40, 46, 42, 29, 19, 36, 25, 22, 17, 19, 26, 30, 20, 15, 21, 11, 8, 8, 19, 5, 8, 8, 11, 11, 8, 3, 9, 5]
BUNDLES, RATE = [(78, 83), (84, 92), (93, 105)], 5000
READERS = ['hosary', 'menshawey', 'sudais', 'maher', 'afasy', 'abdulbasit', 'yasser']
run = lambda *a: subprocess.run(a, capture_output=True, text=True).stderr
os.makedirs('assets/quran/audio/juz', exist_ok=True); tmp = f'{src}/one'; os.makedirs(tmp, exist_ok=True)
def one(job):
    who, k, gain = job; out, part = f'{tmp}/{who}-{k}.mp3', kids.get(k); f = f"{src}/{'teacher' if who == 'kids' else who}/{k}.mp3"
    if who == 'kids' and part is None: return b''
    # The teaching recitation is silent after each ayah: that silence is left out. Everything else is only made smaller.
    trim = 'areverse,silenceremove=start_periods=1:start_threshold=-42dB:start_silence=0.35,areverse,' if who == 'hosary' else ''
    subprocess.run(['ffmpeg', '-v', 'error', '-y', *(['-ss', str(part)] if who == 'kids' else []), '-i', f, '-map', '0:a:0', '-af', f'{trim}volume={gain:.1f}dB,alimiter=limit=0.95', '-ac', '1', '-ar', '24000', '-b:a', '40k', '-map_metadata', '-1', '-id3v2_version', '0', out], check=True)
    return open(out, 'rb').read()
sizes = {}
with ThreadPoolExecutor(6) as pool:
    for who in READERS + ['kids']:
        keys = [[f'{78 + i:03}{a:03}' for a in range(1, n + 1)] for i, n in enumerate(COUNT)]; some = [k for s in keys for k in s][::25]
        level = lambda k: float(re.search(r'mean_volume: ([-\d.]+)', run('ffmpeg', '-hide_banner', '-i', f"{src}/{'teacher' if who == 'kids' else who}/{k}.mp3", '-af', 'volumedetect', '-f', 'null', '-'))[1])
        gain = max(-6, min(9, -19 - sum(pool.map(level, some)) / len(some))); sizes[who] = {}
        data = list(pool.map(one, [(who, k, gain) for s in keys for k in s])); at = 0; bundle = {i: bytearray() for i in range(3)}
        for i, s in enumerate(keys):
            mine = data[at:at + len(s)]; at += len(s); sizes[who][78 + i] = [len(x) for x in mine]; b = next(j for j, (x, y) in enumerate(BUNDLES) if x <= 78 + i <= y)
            for x in mine: bundle[b] += x
        for b, d in bundle.items(): open(f'assets/quran/audio/juz/{who}-{b + 1}.mp3', 'wb').write(d)
        print(who, f'{gain:+.1f} dB', [f'{len(d) / 1e6:.1f} MB' for d in bundle.values()], flush=True)
open('js/juz-packs.js', 'w').write('// Made by tools/pack-juz.py: the size of each ayah in the Juz Amma files, in order. 0 means there is no recording.\nexport const RATE = 5000;\nexport const BUNDLES = [[78, 83], [84, 92], [93, 105]];\nexport const JUZ = ' + json.dumps(sizes).replace(' ', '').replace('},', '},\n') + ';\n')
