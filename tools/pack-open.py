"""Packs the open voices (Kokoro-82M, Apache-2.0; Chatterbox Multilingual, MIT; Piper Zayd0 Arabic, MIT) into assets/voice and writes js/open-clips.js. python3 tools/pack-open.py <list.json> <folder of wavs> <gc.json>"""
import json, os, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
d, src, heard = json.load(open(sys.argv[1])), sys.argv[2], json.load(open(sys.argv[3]))
TRIM = 'silenceremove=start_periods=1:start_threshold=-42dB:start_silence=0.03,areverse,silenceremove=start_periods=1:start_threshold=-42dB:start_silence=0.12,areverse'
OK = {'ar': .7, 'names': .75, 'syll': .6} # how much of the line the listening program understood
def one(f):
    log = subprocess.run(['ffmpeg', '-hide_banner', '-i', f, '-af', f'{TRIM},volumedetect', '-f', 'null', '-'], capture_output=True, text=True).stderr
    if 'mean_volume: ' not in log or '-inf' in log.split('mean_volume: ')[1][:8]: return None
    gain = min(16, -19 - float(log.split('mean_volume: ')[1].split(' dB')[0])); out = f[:-4] + '.mp3'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f, '-af', f'{TRIM},volume={gain:.1f}dB,alimiter=limit=0.89', '-ac', '1', '-ar', '24000', '-b:a', '48k', '-map_metadata', '-1', '-id3v2_version', '0', out], check=True); return open(out, 'rb').read()
d['sound'] = [x for x in d['sound'] if not any('\u0600' < c < '\u06ff' for c in x['key'])] # Arabic sounds are never made by the English voice
res, left = {k: {'girl': {}, 'boy': {}} for k in ('ar', 'en', 'sound', 'names', 'called', 'syll')}, []
for kind in res:
    for who in ('girl', 'boy'):
        todo = [x for x in (d[kind] if kind in ('sound', 'syll') else d[kind][who]) if os.path.exists(f"{src}/{kind}/{who}/{x['id']}.wav")]
        if kind in OK: left += [(kind, who, x['key'], heard.get(f"{kind}/{who}/{x['id']}")) for x in todo if heard.get(f"{kind}/{who}/{x['id']}", [0])[0] < OK[kind]]; todo = [x for x in todo if heard.get(f"{kind}/{who}/{x['id']}", [0])[0] >= OK[kind]]
        with ThreadPoolExecutor(4) as p: data = list(p.map(one, [f"{src}/{kind}/{who}/{x['id']}.wav" for x in todo]))
        name, buf = f'open-{kind}-{who}', bytearray()
        for x, b in zip(todo, data):
            if b: res[kind][who][x['key']] = [name, len(buf), len(buf) + len(b)]; buf += b
        if buf: open(f'assets/voice/{name}.mp3', 'wb').write(buf)
        print(name, len(res[kind][who]), 'lines', f'{len(buf) / 1e6:.2f} MB')
open('js/open-clips.js', 'w').write('// Made by tools/pack-open.py. Open voices: English by Kokoro-82M (Apache-2.0), Arabic by Chatterbox Multilingual and Piper Zayd0 (MIT).\nexport const OPEN = ' + json.dumps(res, ensure_ascii=False, separators=(',', ':')).replace('},', '},\n') + ';\n')
print('left out', len(left), left[:20])
