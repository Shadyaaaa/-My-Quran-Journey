"""One word alone comes out unclear, so it is said between two short sentences and cut out where the model placed it."""
from kok import *
SR=24000; D=ort.InferenceSession('kok/onnx/dur.onnx',o,providers=['CPUExecutionProvider'])
PRE,POST='lˈʊk æt ðˈɪs wˈʌn, plˈiz: ','. ɹˈiəli ɡˈʊd, wˈʌndəɹfəl.'
def word(who,p,speed=.86):
    ids=[V[c] for c in PRE+p+POST if c in V]; k=len([c for c in PRE if c in V]); n=len([c for c in p if c in V])
    a,d=D.run(None,{'input_ids':np.array([[0,*ids,0]],np.int64),'style':VOICE[who][min(len(ids),509)].astype(np.float32),'speed':np.array([speed],np.float32)}); a=a.reshape(-1); d=np.asarray(d).reshape(-1)
    f=len(a)/d.sum(); at=np.concatenate([[0],np.cumsum(d)])*f; s=at[1+k]; e=at[1+k+n]; stop=at[2+k+n]
    s=int(s); hop=120; en=lambda i:np.sqrt((a[i:i+hop]**2).mean()); lo=range(max(0,s-1900),s+600,hop); s=min(lo,key=en); hi=range(int(e)-300,int(stop)-hop,hop); e=min(hi,key=en)+hop if len(hi) else int(stop)
    x=a[s:e].copy(); x[:200]*=np.linspace(0,1,200); x[-700:]*=np.linspace(1,0,700); return x,d[1+k:2+k+n]
