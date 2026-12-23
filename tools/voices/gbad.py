import sys,glob,hashlib; from pick import *; import re,difflib,librosa,torch; torch.set_num_threads(1)
from transformers import pipeline
W=pipeline('automatic-speech-recognition',model='wsp',device='cpu'); n=lambda s:re.sub('[^\u0621-\u064a]','',s).replace('أ','ا').replace('إ','ا').replace('آ','ا').replace('ة','ه').replace('ى','ا')
def hear(x): return W({'raw':np.pad(librosa.resample(x.astype(np.float32),orig_sr=SR,target_sr=16000),4000),'sampling_rate':16000},generate_kwargs={'language':'arabic','task':'transcribe','max_new_tokens':12})['text']
d={}
for f in sorted(glob.glob('syll-?.json')): d.update(json.load(open(f)))
bad=sorted(q for q,v in d.items() if v[0]>.8)[int(sys.argv[1])::3]; F=f'bad-{sys.argv[1]}.json'; log=json.load(open(F)) if os.path.exists(F) else {}
for q in bad:
    if q in log: continue
    p=ipa(q); want=n(q[:-1] if q.endswith('ًا') else q)+('ن' if re.search('[\u064b-\u064d]',q) else ''); c=[]
    for t in range(14):
        a,s,e,T=cut('m',p,1.35+.15*(t%4),[.2,.4,.6][t%3],[.2,.5][t%2]); m=[]
        for j,ch in enumerate(p):
            if ch in 'aiu': z=j+1+(p[j+1:j+2]=='ː'); m.append(far('m',ch,fspan(a,T(j),T(z) if z<len(p) else e-500,5000)))
        if .2<(e-s)/SR<1.3: c.append((float(np.mean(m)),a[s:e].copy()))
    c.sort(key=lambda x:x[0]); best=(-1,None,'',9)
    for g,x in c[:5]:
        r=hear(x); v=difflib.SequenceMatcher(None,want,n(r)).ratio()
        if v>best[0]: best=(v,x,r,g)
        if v>=.99: break
    x=best[1]; x[:150]*=np.linspace(0,1,150); x[-500:]*=np.linspace(1,0,500); i=hashlib.sha256(('Y'+q).encode()).hexdigest()[:12]
    for w in('girl','boy'): sf.write(f'out/syll/{w}/{i}.wav',child(x,w=='girl'),SR)
    log[q]=[round(best[0],2),round(best[3],2),best[2],i]; print(q,log[q][:3],flush=True); json.dump(log,open(F,'w'),ensure_ascii=False)
print('BAD DONE')
