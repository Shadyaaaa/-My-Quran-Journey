import json,sys,numpy as np,onnx,onnxruntime as ort,soundfile as sf,warnings,os; warnings.filterwarnings('ignore')
sys.path.insert(0,'/home/user/-My-Quran-Journey/tools'); from arabic_ipa import ipa
P={}
for k in 'fm':
    if not os.path.exists(f'pip/{k}d.onnx'): m=onnx.load(f'pip/{k}.onnx'); m.graph.output.append(onnx.helper.make_empty_tensor_value_info('/Ceil_output_0')); onnx.save(m,f'pip/{k}d.onnx')
    so=ort.SessionOptions(); so.intra_op_num_threads=1; P[k]=(ort.InferenceSession(f'pip/{k}d.onnx',so,providers=['CPUExecutionProvider']),json.load(open(f'pip/{k}.json'))['phoneme_id_map'])
SR=22050
def syn(k,p,length=1.15,n=.35,nw=.3):
    S,mp=P[k]; ids=list(mp['^'])+list(mp['_']); at=[]
    for c in p:
        if c not in mp: print('no',c); continue
        at.append(len(ids)); ids+=list(mp[c])+list(mp['_'])
    ids+=list(mp['$']); a,d=S.run(None,{'input':np.array([ids],np.int64),'input_lengths':np.array([len(ids)],np.int64),'scales':np.array([n,length,nw],np.float32)}); return a.reshape(-1),np.concatenate([[0],np.cumsum(d.reshape(-1))])*256,at
def single(k,p,length=1.3,**kw):
    pre,post='qˈul, ','. ʔaħsˈanta.'
    a,t,at=syn(k,pre+p+post,length,**kw); s=t[at[len(pre)]]; e=t[at[len(pre)+len(p)]]; h=110; en=lambda i:float(np.sqrt((a[i:i+h]**2).mean()))
    lo=range(max(0,int(s)-1600),int(s)+200,h); s=min(lo,key=en); hi=range(int(e)-200,min(len(a)-h,int(e)+3000),h); e=min(hi,key=en)+h
    x=a[s:e].copy(); x[:150]*=np.linspace(0,1,150); x[-500:]*=np.linspace(1,0,500); return x

import parselmouth as pm
def formants(x,top):
    s=pm.Sound(x.astype(np.float64),SR); f=s.to_formant_burg(0.005,5,top,0.025); I=s.to_intensity(100) if len(x)>SR*.07 else None; e=[float(np.nan_to_num(I.get_value(t) if I is not None else 0,nan=0)) for t in f.ts()]; m=max(e); r=[(f.get_value_at_time(1,t),f.get_value_at_time(2,t)) for t,v in zip(f.ts(),e) if v>m-6]; r=np.array([q for q in r if q[0]==q[0] and q[1]==q[1]]).reshape(-1,2)
    if not len(r): return [0,0]
    r=r[len(r)//4:max(len(r)//4+1,3*len(r)//4)]; return [int(v) for v in np.median(r,axis=0)]
def pitch(x): f=pm.Sound(x.astype(np.float64),SR).to_pitch(); v=f.selected_array['frequency']; v=v[v>0]; return int(np.median(v)) if len(v) else 0
