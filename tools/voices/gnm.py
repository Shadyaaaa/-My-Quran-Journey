from pick import *; import hashlib
N=json.load(open('names.json')); 
for w in('girl','boy'):
    os.makedirs(f'out/names/{w}',exist_ok=True)
    for q,p in N[w].items():
        k='f' if w=='girl' or 'ˤ' in p else 'm'; a,t,at=syn(k,'jaː '+p+'!',1.12,.4,.5); i=hashlib.sha256(('N'+q).encode()).hexdigest()[:12]; sf.write(f'out/names/{w}/{i}.wav',child(a,w=='girl'),SR)
print('NAMES DONE')
