from ar1 import *
from arabic_ipa import ipa
def cut(k,p,length,n,nw,pre='',post='. ʔaħsˈanta.'):
    a,t,at=syn(k,pre+p+post,length,n,nw); T=lambda j:t[at[len(pre)+j]]; s,e=T(0),t[at[len(pre)+len(p)]]; h=110; en=lambda i:float(np.sqrt((a[i:i+h]**2).mean()))
    s=min(range(max(0,int(s)-900),max(1,int(s)-100),h),key=en); hi=range(int(e)-100,min(len(a)-h,int(e)+2600),h); e=min(hi,key=en)+h
    return a,s,e,T
def fspan(a,s,e,top):
    x=a[int(s):int(e)].astype(np.float64); 
    if len(x)<SR*.04: x=a[max(0,int(s)-300):int(e)+300].astype(np.float64)
    f=pm.Sound(x,SR).to_formant_burg(0.005,5,top,0.025); L=f.xmax; r=[(f.get_value_at_time(1,t),f.get_value_at_time(2,t)) for t in f.ts() if .25*L<t<.75*L]; r=np.array([q for q in r if q[0]==q[0] and q[1]==q[1]]).reshape(-1,2); return np.median(r,axis=0) if len(r) else np.array([500.,1500.])
AIM={'f':{'a':(800,1550),'i':(340,2600),'u':(380,850)},'m':{'a':(680,1400),'i':(300,2150),'u':(330,800)}}
bark=lambda f:13*np.arctan(.00076*f)+3.5*np.arctan((f/7500)**2)
def far(k,v,F): A=AIM[k][v]; return float(abs(bark(F[0])-bark(A[0]))+.7*abs(bark(F[1])-bark(A[1])))
def syll(k,p,tries=10):
    v=[(j,c) for j,c in enumerate(p) if c in 'aiu']; best=None
    for t in range(tries):
        long='ː' in p; a,s,e,T=cut(k,p,(2.2 if long else 1.5)+.1*(t%3),[.2,.45,.667][t%3],[.2,.5,.8][t%3])
        d=[]
        for j,c in v: z=j+1+(p[j+1:j+2]=='ː'); d.append(far(k,c,fspan(a,T(j),T(z) if z<len(p) else e-600,5500 if k=='f' else 5000)))
        q=max(d); L=(e-s)/SR
        if L<.18 or L>1.3: q+=3
        if best is None or q<best[0]: best=(q,a[s:e].copy(),L)
    x=best[1]; x[:150]*=np.linspace(0,1,150); x[-500:]*=np.linspace(1,0,500); return best[0],x
def child(x,girl):
    "The same speech, with a child's pitch and a smaller voice."
    s=pm.Sound(x.astype(np.float64),SR); return pm.praat.call(s,'Change gender',75,500,1.16 if girl else 1.08,290 if girl else 245,1.05,1.0).values[0]
