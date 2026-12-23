import sys,json,os,re,io,contextlib,hashlib
from chat import *
from transformers import pipeline
import numpy as np, librosa, difflib
sys.path.insert(0,'/home/user/-My-Quran-Journey/tools'); from names_vowelled import G,B
from pick import syn,child,ipa,SR as PR
import pick
w=sys.argv[1]; F=f'gz-{w}.json'; log=json.load(open(F)) if os.path.exists(F) else {}
W=pipeline('automatic-speech-recognition',model='wsp',device='cpu'); n=lambda s:re.sub('[^\u0621-\u064a]','',s).replace('أ','ا').replace('إ','ا').replace('آ','ا').replace('ة','ه').replace('ى','ا').replace('ؤ','و').replace('ئ','ي')
def hear(x,sr): return W({'raw':np.pad(librosa.resample(x.astype(np.float32),orig_sr=sr,target_sr=16000),4000),'sampling_rate':16000},generate_kwargs={'language':'arabic','task':'transcribe'})['text']
rat=lambda q,r: difflib.SequenceMatcher(None,n(q),n(r)).ratio()
d=json.load(open('list4.json')); N=json.load(open('names.json'))[w]; L=G if w=='girl' else B
jobs=[('ar',x['id'],x['key'],x['key'],None) for x in json.load(open('again.json'))[w] if len(n(x['key']))>2]+[('names',x['id'],x['key'],v if v[0]!='/' else x['key'],N[x['key']]) for x,v in zip(d['names'][w],L)]
M=load(); M.prepare_conditionals(f'ref-{w}.wav',exaggeration=.5)
for kind,i,key,vow,ph in jobs:
    k=f'{kind}/{w}/{i}'
    if k in log: continue
    os.makedirs(f'out/{kind}/{w}',exist_ok=True); want=f'يا {key}' if kind=='names' else key; best=(-1,None,0,'','')
    def take(x,sr,eng):
        global best
        if x is None or len(x)/sr>.9+len(vow)*.17: return
        r=hear(x,sr); v=rat(want,r)
        if v>best[0]: best=(v,x,sr,r,eng)
    p='jaː '+ph+'!' if kind=='names' else None
    if kind=='names' and 'ˤ' not in ph:
        for t in range(3):
            a,_,_=syn('m',p,1.12,.3+.1*t,.4); take(child(a,w=='girl'),PR,'m')
            if best[0]>=.95: break
    if best[0]<.95:
        for t in range(3):
            torch.manual_seed(31+t*19); say=f'يا {vow}!' if kind=='names' else f'{vow}! {vow}!' if ' ' not in vow else vow
            with contextlib.redirect_stderr(io.StringIO()): a=M.generate(say,'ar',exaggeration=.5,cfg_weight=.5,temperature=.6).squeeze().numpy()
            if kind=='names' or ' ' in vow: take(a,M.sr,'c')
            else:
                h=M.sr//100; e=np.array([np.sqrt((a[j:j+h]**2).mean()) for j in range(0,len(a)-h,h)]); q=e<e.max()*.05; runs=[]; s0=None
                for j,z in enumerate([*q,True]):
                    if not z and s0 is None: s0=j
                    if z and s0 is not None: runs.append([s0,j]); s0=None
                m=[]
                for r in runs:
                    if m and r[0]-m[-1][1]<14: m[-1][1]=r[1]
                    else: m.append(r)
                for a0,b0 in m:
                    if b0-a0>18: take(a[max(0,a0-4)*h:(b0+8)*h],M.sr,'c')
            if best[0]>=.9: break
    if best[1] is not None: sf.write(f'out/{k}.wav',best[1],best[2])
    log[k]=[round(best[0],2),key,best[3],best[4]]; json.dump(log,open(F,'w'),ensure_ascii=False)
print('GZ DONE')
