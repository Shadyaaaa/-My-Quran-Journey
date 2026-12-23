import sys,json,os,re,io,contextlib,hashlib
from chat import *
from transformers import pipeline
import numpy as np, librosa, difflib
sys.path.insert(0,'/home/user/-My-Quran-Journey/tools'); from names_vowelled import G,B
from pick import syn,child,ipa,SR as PR
import pick
w=sys.argv[1]; F=f'gs-{w}.json'; log=json.load(open(F)) if os.path.exists(F) else {}
W=pipeline('automatic-speech-recognition',model='wsp',device='cpu'); n=lambda s:re.sub('[^\u0621-\u064a]','',s).replace('أ','ا').replace('إ','ا').replace('آ','ا').replace('ة','ه').replace('ى','ا').replace('ؤ','و').replace('ئ','ي')
def hear(x,sr): return W({'raw':np.pad(librosa.resample(x.astype(np.float32),orig_sr=sr,target_sr=16000),4000),'sampling_rate':16000},generate_kwargs={'language':'arabic','task':'transcribe'})['text']
DG=dict(zip(range(21),'صفر واحد اثنان ثلاثة أربعة خمسة ستة سبعة ثمانية تسعة عشرة|احد عشر|اثنا عشر|ثلاثة عشر|أربعة عشر|خمسة عشر|ستة عشر|سبعة عشر|ثمانية عشر|تسعة عشر|عشرون'.replace(' ','|',10).split('|'))); DG.update({30:'ثلاثون',40:'أربعون',50:'خمسون',60:'ستون',70:'سبعون',80:'ثمانون',90:'تسعون',100:'مئة',25:'خمسة وعشرون',35:'خمسة وثلاثون',45:'خمسة وأربعون'})
def digits(r): return re.sub(r'\d+',lambda m: DG.get(int(m.group()),'ققق'),r.translate(str.maketrans('٠١٢٣٤٥٦٧٨٩','0123456789')))
rat=lambda q,r: difflib.SequenceMatcher(None,n(q),n(digits(r))).ratio()
d=json.load(open('list4.json')); N=json.load(open('names.json'))[w]; L=G if w=='girl' else B

ID={x['key']:x['id'] for x in json.load(open('mathv.json'))}
SEQ=[[('واحد','واحِد'),('اثنان','اِثْنان'),('ثلاثة','ثَلاثَة'),('أربعة','أَرْبَعَة'),('خمسة','خَمْسَة')],[('ستّة','سِتَّة'),('سبعة','سَبْعَة'),('ثمانية','ثَمانِيَة'),('تسعة','تِسْعَة'),('عشرة','عَشَرَة')],
[('أحد عشر','أَحَدَ عَشَر'),('اثنا عشر','اِثْنا عَشَر'),('ثلاثة عشر','ثَلاثَةَ عَشَر'),('أربعة عشر','أَرْبَعَةَ عَشَر')],[('خمسة عشر','خَمْسَةَ عَشَر'),('ستّة عشر','سِتَّةَ عَشَر'),('سبعة عشر','سَبْعَةَ عَشَر')],[('ثمانية عشر','ثَمانِيَةَ عَشَر'),('تسعة عشر','تِسْعَةَ عَشَر'),('عشرون','عِشْرون')],
[('ثلاثون','ثَلاثون'),('أربعون','أَرْبَعون'),('خمسون','خَمْسون'),('ستّون','سِتّون')],[('سبعون','سَبْعون'),('ثمانون','ثَمانون'),('تسعون','تِسْعون'),('مئة','مِئَة')],[('خمسة وعشرون','خَمْسَةٌ وَعِشْرون'),('خمسة وثلاثون','خَمْسَةٌ وَثَلاثون'),('خمسة وأربعون','خَمْسَةٌ وَأَرْبَعون')],
[('دائرة','دائِرَة'),('مربّع','مُرَبَّع'),('مثلّث','مُثَلَّث')],[('مستطيل','مُسْتَطيل'),('نجمة','نَجْمَة'),('قلب','قَلْب')],[('زائد','زائِد'),('ناقص','ناقِص'),('ضرب','ضَرْب'),('صِفر','صِفْر')]]
M=load(); M.prepare_conditionals(f'ref-{w}.wav',exaggeration=.5); os.makedirs(f'out/ar/{w}',exist_ok=True)
def split(a,k):
    h=M.sr//100; e=np.array([np.sqrt((a[j:j+h]**2).mean()) for j in range(0,len(a)-h,h)]); q=e<e.max()*.045
    for gap in range(34,4,-2):
        runs=[];s0=None
        for j,z in enumerate([*q,True]):
            if not z and s0 is None: s0=j
            if z and s0 is not None: runs.append([s0,j]); s0=None
        m=[]
        for r in runs:
            if m and r[0]-m[-1][1]<gap: m[-1][1]=r[1]
            else: m.append(r)
        m=[r for r in m if r[1]-r[0]>14]
        if len(m)==k: return [a[max(0,p-5)*h:(z+9)*h] for p,z in m]
        if len(m)>k: return None
    return None
for g in SEQ:
    left=[x for x in g if (log.get(f"ar/{w}/{ID[x[0]]}") or [0])[0]<.8]
    if not left: continue
    for t in range(4):
        torch.manual_seed(50+t*23)
        with contextlib.redirect_stderr(io.StringIO()): a=M.generate('، '.join(v for _,v in g)+'.','ar',exaggeration=.5,cfg_weight=.5,temperature=.6).squeeze().numpy()
        parts=split(a,len(g)); 
        if not parts: print('no split',g[0][0],t,flush=True); continue
        for (key,v),x in zip(g,parts):
            k=f"ar/{w}/{ID[key]}"; r=hear(x,M.sr); q=rat(key,r)
            if q>(log.get(k) or [0])[0]: sf.write(f'out/{k}.wav',x,M.sr); log[k]=[round(q,2),key,r,'c']; json.dump(log,open(F,'w'),ensure_ascii=False)
        print(g[0][0],t,[(log.get(f"ar/{w}/{ID[x[0]]}") or [0])[0] for x in g],flush=True)
        if all((log.get(f"ar/{w}/{ID[x[0]]}") or [0])[0]>=.8 for x in g): break
print('SEQ DONE')
