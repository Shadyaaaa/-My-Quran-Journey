import json,glob,re
S='/tmp/claude-0/s/057031822923/scratchpad/tts/'; h={}; L=lambda f: json.load(open(f))
for w in('girl','boy'):
    h.update(L(f'{S}gc-{w}.json'))
    for f in('gz','gm','gs','gr'):
      try: h.update({k:v for k,v in L(f'{S}{f}-{w}.json').items() if v[0]>=(h.get(k) or [0])[0]})
      except Exception as e: print(e)
    try: pass
    except Exception as e: print(e)
d=L(S+'list6.json'); sy=[]; bad={}
for f in glob.glob(S+'gn-?.json')+glob.glob(S+'gw-?.json'): h.update({k:v for k,v in L(f).items() if v[0]>=.7 or v[0]>=(h.get(k) or [0])[0]})
for f in glob.glob(S+'bad-?.json'): bad.update(L(f))
al={}
for f in sorted(glob.glob(S+'syll-?.json')): al.update(L(f))
if 1:
    for q,v in al.items():
        x={'id':v[4],'key':q}; sy.append(x); ok=1 if v[0]<=.8 else (bad.get(q) or [0])[0]
        for w in('girl','boy'): h[f"syll/{w}/{v[4]}"]=[ok,q]
d['syll']=sy; json.dump(d,open(S+'list5.json','w'),ensure_ascii=False); json.dump(h,open(S+'heard.json','w'),ensure_ascii=False)
print(len(sy),'syll, weak:',[(x['key'],h['syll/girl/'+x['id']][0]) for x in sy if h['syll/girl/'+x['id']][0]<.6]); 
for w in('girl','boy'):
    n=[v[0] for k,v in h.items() if k.startswith('names/'+w)]; print(w,'names',len(n),'ok',sum(x>=.75 for x in n),'words left',[(x['key'],(h.get(f"ar/{w}/{x['id']}") or [0])[0]) for x in d['ar'][w] if (h.get(f"ar/{w}/{x['id']}") or [0])[0]<.7 and len(re.sub('[\u064b-\u0652]','',x['key']))>2])
