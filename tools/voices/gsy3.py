import sys,hashlib; from pick import *
def CUT(k,p,L,n,nw):
    "Said after a short word; a leftover of that word before the first real sound is cut away."
    a,s,e,T=cut(k,p,L,n,nw,pre='qˈul, '); h=110; x=a[s:e]; en=np.array([np.sqrt((x[i:i+h]**2).mean()) for i in range(0,max(h+1,len(x)-h),h)]); q=en<en.max()*.08
    on=next((i for i,z in enumerate(q) if not z),0); off=next((i for i in range(on,len(q)) if q[i]),len(q)); nxt=next((i for i in range(off,len(q)) if not q[i]),None)
    if nxt is not None and off-on<20 and nxt-off>=4: s+=max(0,nxt-2)*h
    return a,s,e,T
def variants(p):
    yield p
    if 'ː' not in p and p[-1] in 'aiu': yield p+'ː'
    if len(p)>4 and 'ː' not in p: yield p.replace('a','aː',1) if 'a' in p else p
def best(q):
    p=ipa(q); long=q[-1] in 'اوي' and not q.endswith('ًا'); b=None
    for k in 'm':
        for vi,pp in enumerate(variants(p)):
            for t in range(36):
                if b and b[0]<.4: break
                L=(2.1 if long else 1.5 if vi==0 else .95)+.12*(t%3); a,s,e,T=CUT(k,pp,L,[.2,.45,.667][t%3],[.2,.5,.8][t%3]); d=[]
                for j,c in enumerate(pp):
                    if c in 'aiu': z=j+1+(pp[j+1:j+2]=='ː'); d.append(far(k,c,fspan(a,T(j),T(z) if z<len(pp) else e-500,5500 if k=='f' else 5000)))
                sec=(e-s)/SR; g=max(d)+(1.5 if sec<.16 or sec>1.4 else 0)+(.8 if long and sec<.4 else 0)+(.8 if not long and len(p)<5 and sec>.55 else 0)
                if b is None or g<b[0]: b=(g,a[s:e].copy(),k,pp,round(sec,2))
    x=b[1]; x[:150]*=np.linspace(0,1,150); x[-500:]*=np.linspace(1,0,500); return b
if __name__=='__main__':
    import glob
    K=int(sys.argv[1]); old={}
    for f in glob.glob('syll-[0-3].json'): old.update(json.load(open(f)))
    F=f'syll-{K+4}.json'; log=json.load(open(F)) if os.path.exists(F) else {}
    for q in sorted(q for q,v in old.items() if v[0]>.8)[K::4]:
        if q in log: continue
        g,x,k,pp,sec=best(q); i=old[q][4]
        if g<old[q][0]:
            log[q]=[round(g,2),k,pp,sec,i]
            for w in('girl','boy'): sf.write(f'out/syll/{w}/{i}.wav',child(x,w=='girl'),SR)
            json.dump(log,open(F,'w'),ensure_ascii=False)
    print('SYLL3 DONE')
