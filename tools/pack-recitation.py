"""Packs recitations (one file per ayah, from everyayah.com) into one file per reciter, and writes js/recitation-packs.js.
Rights belong to the reciters and their publishers: private testing only, never in git and never in the online build.
python3 tools/pack-recitation.py <folder>   (<folder>/<reader>/SSSAAA.mp3 is downloaded when missing)"""
import json, os, re, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
src = sys.argv[1]
READERS = {'teacher': 'Minshawy_Teacher_128kbps', 'sudais': 'Abdurrahmaan_As-Sudais_192kbps', 'shuraym': 'Saood_ash-Shuraym_128kbps', 'maher': 'MaherAlMuaiqly128kbps', 'yasser': 'Yasser_Ad-Dussary_128kbps', 'fares': 'Fares_Abbad_64kbps', 'afasy': 'Alafasy_128kbps',
  'abdulbasit': 'Abdul_Basit_Murattal_192kbps', 'mustafa': 'Mustafa_Ismail_48kbps', 'qatami': 'Nasser_Alqatami_128kbps', 'jaber': 'Ali_Jaber_64kbps', 'ajamy': 'Ahmed_ibn_Ali_al-Ajamy_128kbps_ketaballah.net', 'shatri': 'Abu_Bakr_Ash-Shaatree_128kbps'}
AYAHS = {1: 7, 106: 4, 107: 7, 108: 3, 109: 6, 110: 3, 111: 5, 112: 4, 113: 5, 114: 6}
KEYS = [f'{s:03}{a:03}' for s, n in AYAHS.items() for a in range(1, n + 1)]
run = lambda *a: subprocess.run(a, capture_output=True, text=True)
def start(reader, key, f):
    """This reciter says the basmala before the first ayah, in the same file. The app shows it on its own line, so the ayah starts after the pause."""
    if reader != 'mustafa' or not key.endswith('001') or key == '001001': return 0
    log = run('ffmpeg', '-hide_banner', '-i', f, '-af', 'silencedetect=n=-32dB:d=0.9', '-f', 'null', '-').stderr
    gaps = [(float(a), float(b)) for a, b in re.findall(r'silence_start: ([\d.]+)[\s\S]*?silence_end: ([\d.]+)', log)]
    gap = [g for g in gaps if 4.5 < g[0] < 6.2 and 6.7 < g[1] < 8.2]
    assert len(gap) == 1, (key, gaps)
    return gap[0][1] - 0.3
def pack(reader):
    d = f'{src}/{reader}'; os.makedirs(d, exist_ok=True); data, places = bytearray(), {}
    for k in KEYS:
        f = f'{d}/{k}.mp3'
        if not os.path.exists(f): run('curl', '-sSfL', '-m', '60', '-o', f, f'https://everyayah.com/data/{READERS[reader]}/{k}.mp3')
    level = lambda f: float(re.search(r'mean_volume: ([-\d.]+)', run('ffmpeg', '-hide_banner', '-i', f, '-af', 'volumedetect', '-f', 'null', '-').stderr)[1])
    gain = max(-6, min(9, -19 - sum(level(f'{d}/{k}.mp3') for k in KEYS[::5]) / len(KEYS[::5]))) # one level for the whole recitation, nothing else is changed
    for k in KEYS:
        f, out = f'{d}/{k}.mp3', f'{src}/{reader}-one.mp3'
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', f'{start(reader, k, f):.2f}', '-i', f, '-map', '0:a:0', '-af', f'volume={gain:.1f}dB,alimiter=limit=0.95', '-ac', '1', '-ar', '44100', '-b:a', '64k', '-map_metadata', '-1', '-id3v2_version', '0', out], check=True)
        one = open(out, 'rb').read(); places[k] = [len(data), len(data) + len(one), round(len(one) / 8000 - 0.03, 2)]; data += one
    open(f'assets/quran/audio/{reader}.mp3', 'wb').write(data); return reader, places, len(data)
# Where the children read in the teaching recitation: from this second to the end. Measured by matching it with the same sheikh's recitation alone.
KIDS = json.load(open('tools/kids-parts.json'))
def pack_kids():
    data, places = bytearray(), {}
    for k in KEYS:
        f, out, parts = f'{src}/teacher/{k}.mp3', f'{src}/kids-one.mp3', KIDS[k]
        cut = ';'.join(f"[0:a:0]atrim={a}{f':{b}' if b else ''},asetpts=PTS-STARTPTS[p{i}]" for i, (a, b) in enumerate(parts)) + ';' + ''.join(f'[p{i}]' for i in range(len(parts))) + f'concat=n={len(parts)}:v=0:a=1,volume=2dB,alimiter=limit=0.95[o]'
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f, '-filter_complex', cut, '-map', '[o]', '-ac', '1', '-ar', '44100', '-b:a', '64k', '-map_metadata', '-1', '-id3v2_version', '0', out], check=True)
        one = open(out, 'rb').read(); places[k] = [len(data), len(data) + len(one), round(len(one) / 8000 - 0.03, 2)]; data += one
    open('assets/quran/audio/kids.mp3', 'wb').write(data); return 'kids', places, len(data)
with ThreadPoolExecutor(4) as pool: done = list(pool.map(pack, READERS))
done.append(pack_kids())
open('js/recitation-packs.js', 'w').write('// Made by tools/pack-recitation.py: where each ayah is in a reciter\'s file, and how long it lasts: [start, end, seconds].\nexport const PACKS = {\n' + ',\n'.join(f'{r}: {json.dumps(p)}' for r, p, _ in done) + '\n};\n')
print({r: f'{n / 1e6:.1f} MB' for r, _, n in done})
