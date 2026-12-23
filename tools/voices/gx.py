import json,os; from kok import *
d=json.load(open('list3.json'))
for w in('girl','boy'):
    for x in d['en'][w]:
        f=f"out/en/{w}/{x['id']}.wav"
        if not os.path.exists(f): sf.write(f,say(w,x['say'],1.0),24000); print(w,x['say'])
