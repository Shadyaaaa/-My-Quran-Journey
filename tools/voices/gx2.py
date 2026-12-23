import json,os; from cut import *
new={x['id'] for x in json.load(open('mathv.json'))}; d=json.load(open('list6.json')); import time
keys={x['key'] for x in json.load(open('mathv.json'))}
for w in('girl','boy'):
    for x in d['en'][w]:
        f=f"out/en/{w}/{x['id']}.wav"; short=x['key'] in keys and len(x['say'].split())<=2 and not x['say'].endswith('?')
        if os.path.exists(f) and not (short and os.path.getmtime(f)<1798059000+9e9 and not os.path.exists(f+'.ok')): continue
        a=word(w,ph(x['say']).rstrip('!. '),.84)[0] if short else say(w,x['say'],1.0); sf.write(f,a,24000)
        if short: open(f+'.ok','w').close()
print('EN DONE')
