import json,os,re,sys,contextlib,io,difflib
from chat import *
from transformers import pipeline
import numpy as np, librosa
d=json.load(open('list.json')); syll={x['key'] for x in d['sound']}
W=pipeline('automatic-speech-recognition',model='wsp',device='cpu')
n=lambda s:re.sub(r'[^\u0621-\u064a ]','',re.sub(r'[\u064b-\u0652\u0640]','',s)).replace('أ','ا').replace('إ','ا').replace('آ','ا').replace('ة','ه').replace('ى','ي').replace(' ','')
M=load(); jobs=[(k,w,x) for k in ('ar','names') for w in [sys.argv[1]] for x in d[k][w] if x['key'] not in syll]
jobs.sort(key=lambda j:(j[0]=='names',-len(j[2]['say']) if j[0]=='ar' else 0)); log=json.load(open(f'gc-{sys.argv[1]}.json')) if os.path.exists(f'gc-{sys.argv[1]}.json') else {}
cur=None
for k,w,x in jobs:
    f=f"out/{k}/{w}/{x['id']}.wav"; key=f"{k}/{w}/{x['id']}"
    if key in log: continue
    os.makedirs(os.path.dirname(f),exist_ok=True)
    if cur!=w: M.prepare_conditionals(f'ref-{w}.wav',exaggeration=.6); cur=w
    best=(-1,None,'')
    for t in range(2):
        torch.manual_seed(7+t*13)
        with contextlib.redirect_stderr(io.StringIO()): a=M.generate(x['say'],'ar',exaggeration=.6 if k=='ar' else .5,cfg_weight=.45,temperature=.7-.1*t).squeeze().numpy()
        r=W({'raw':librosa.resample(a,orig_sr=M.sr,target_sr=16000),'sampling_rate':16000},generate_kwargs={'language':'arabic','task':'transcribe'})['text']
        s=difflib.SequenceMatcher(None,n(x['say']),n(r)).ratio(); 
        if len(a)/M.sr>1.2+len(x['say'])*.13: s-=.3
        if s>best[0]: best=(s,a,r)
        if s>=.88: break
    sf.write(f,best[1],M.sr); log[key]=[round(best[0],2),x['say'],best[2]]; json.dump(log,open(f'gc-{sys.argv[1]}.json','w'),ensure_ascii=False)
print('CHATTERBOX DONE')
