import json,os; from kok import *
d=json.load(open('list.json'))
def save(kind,who,i,a): os.makedirs(f'out/{kind}/{who}',exist_ok=True); sf.write(f'out/{kind}/{who}/{i}.wav',a,24000)
for who in ('girl','boy'):
    ref=say(who,"Hello! I'm so happy to see you today! We are going to play, and read, and learn together. Wow, look at that! You did a great job, my friend. Let's go!",1.0); sf.write(f'ref-{who}.wav',ref,24000)
    for x in d['en'][who]:
        if not os.path.exists(f"out/en/{who}/{x['id']}.wav"): save('en',who,x['id'],say(who,x['say'],1.0))
    for x in d['sound']:
        if os.path.exists(f"out/sound/{who}/{x['id']}.wav"): continue
        save('sound',who,x['id'],say(who,x.get('say',''),.82,raw=(x['raw']+'.') if 'raw' in x else None))
print('KOKORO DONE')
