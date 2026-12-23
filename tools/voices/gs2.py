import json,os; from cut import *
import sys,time
exec(open('vow.py').read().split("for w in ('girl'")[0])
T0=1798047300; K=int(sys.argv[1]); cnt=0
fresh=lambda f: os.path.exists(f) and os.path.getmtime(f)>T0
d=json.load(open('list2.json'))
AB=dict(A='ˈeɪ',B='bˈiː',C='sˈiː',D='dˈiː',E='ˈiː',F='ˈɛf',G='dʒˈiː',H='ˈeɪtʃ',I='ˈaɪ',J='dʒˈeɪ',K='kˈeɪ',L='ˈɛl',M='ˈɛm',N='ˈɛn',O='ˈoʊ',P='pˈiː',Q='kjˈuː',R='ˈɑːɹ',S='ˈɛs',T='tˈiː',U='jˈuː',V='vˈiː',W='dˈʌbəljˌuː',X='ˈɛks',Y='wˈaɪ',Z='zˈiː')
bad=[]
for w in ('girl','boy'):
    for x in d['sound'][K::4]:
        r=x.get('raw'); ar=x['key'][0]>'\u0600'; sp=.72
        if ar:
            r=r.replace('ˈ',''); i=next(i for i,c in enumerate(r) if c in 'aiu'); long='ː' in r; r=(r[:i]+'ˈ'+r[i:]).replace('a','ɑ' if r[0]=='ɾ' else 'æ'); sp=.5 if long else .84
        elif x.get('say','')[:-1] in AB: r=AB[x['say'][:-1]]
        elif not r: r=ph(x['say']).rstrip('!. ')
        f=f"out/sound/{w}/{x['id']}.wav"
        if not fresh(f): a,_=word(w,r,sp); sf.write(f,a,24000)
        if ar:
            (v,_l)=fm(f); c=x['raw'].replace('ˈ',''); c=next(q for q in c if q in 'aiu'); ok=len(v)==2 and {'a':v[0]>600,'i':v[0]<560 and v[1]>1900,'u':v[0]<560 and v[1]<2350}[c]
            if not ok: bad.append((w,x['key'],r,v,_l))
        if 0 and x['key'] in('با','بَ','بِ','بي'): print(w,x['key'],round(len(a)/24000,2))
    for x in d['called'][w][K::4]:
        if fresh(f"out/called/{w}/{x['id']}.wav"): continue
        a,_=word(w,ph(x['say']).rstrip('!. '),.8); sf.write(f"out/called/{w}/{x['id']}.wav",a,24000)
print('CUT DONE',len(bad),bad)
