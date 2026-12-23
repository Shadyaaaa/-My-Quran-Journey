import sys,hashlib; from pick import *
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
                L=(2.1 if long else 1.5 if vi==0 else .95)+.12*(t%3); a,s,e,T=cut(k,pp,L,[.2,.45,.667][t%3],[.2,.5,.8][t%3]); d=[]
                for j,c in enumerate(pp):
                    if c in 'aiu': z=j+1+(pp[j+1:j+2]=='ː'); d.append(far(k,c,fspan(a,T(j),T(z) if z<len(pp) else e-500,5500 if k=='f' else 5000)))
                sec=(e-s)/SR; g=max(d)+(1.5 if sec<.16 or sec>1.4 else 0)+(.8 if long and sec<.4 else 0)+(.8 if not long and len(p)<5 and sec>.55 else 0)
                if b is None or g<b[0]: b=(g,a[s:e].copy(),k,pp,round(sec,2))
    x=b[1]; x[:150]*=np.linspace(0,1,150); x[-500:]*=np.linspace(1,0,500); return b
if __name__=='__main__':
    K=int(sys.argv[1]); O='re' if len(sys.argv)>2 else 'syll'
    for w in('girl','boy'): os.makedirs(f'out/syll/{w}',exist_ok=True)
    log=json.load(open(f'{O}-{K}.json')) if os.path.exists(f'{O}-{K}.json') else {}
    for q in (json.load(open('todo.json')) if len(sys.argv)>2 else json.load(open('syll.json')))[K::4]:
        if q in log: continue
        g,x,k,pp,sec=best(q); i=hashlib.sha256(('Y'+q).encode()).hexdigest()[:12]; log[q]=[round(g,2),k,pp,sec,i]
        for w in('girl','boy'): sf.write(f'out/syll/{w}/{i}.wav',child(x,w=='girl'),SR)
        json.dump(log,open(f'{O}-{K}.json','w'),ensure_ascii=False)
    print('SYLL DONE')
