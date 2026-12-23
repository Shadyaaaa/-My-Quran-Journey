import sys,json,os,re,io,contextlib,hashlib
import torch,soundfile as sf; torch.set_num_threads(1)
import numpy as np, librosa, difflib
sys.path.insert(0,'/home/user/-My-Quran-Journey/tools'); from names_vowelled import G,B
from pick import syn,child,ipa,SR as PR
import pick
w='girl'; K=int(sys.argv[1]); F=f'gw-{K}.json'; log=json.load(open(F)) if os.path.exists(F) else {}
n=lambda s:re.sub('[^\u0621-\u064a]','',s).replace('أ','ا').replace('إ','ا').replace('آ','ا').replace('ة','ه').replace('ى','ا').replace('ؤ','و').replace('ئ','ي')
from fh import hear
DG=dict(zip(range(21),'صفر واحد اثنان ثلاثة أربعة خمسة ستة سبعة ثمانية تسعة عشرة|احد عشر|اثنا عشر|ثلاثة عشر|أربعة عشر|خمسة عشر|ستة عشر|سبعة عشر|ثمانية عشر|تسعة عشر|عشرون'.replace(' ','|',10).split('|'))); DG.update({30:'ثلاثون',40:'أربعون',50:'خمسون',60:'ستون',70:'سبعون',80:'ثمانون',90:'تسعون',100:'مئة',25:'خمسة وعشرون',35:'خمسة وثلاثون',45:'خمسة وأربعون'})
def digits(r): return re.sub(r'\d+',lambda m: DG.get(int(m.group()),'ققق'),r.translate(str.maketrans('٠١٢٣٤٥٦٧٨٩','0123456789')))
rat=lambda q,r: difflib.SequenceMatcher(None,n(q),n(digits(r))).ratio()
d=json.load(open('list6.json')); N=json.load(open('names.json'))[w]; L=G if w=='girl' else B

ID={x['key']:x['id'] for x in json.load(open('mathv.json'))}
SEQ=[[('واحد','واحِد'),('اثنان','اِثْنان'),('ثلاثة','ثَلاثَة'),('أربعة','أَرْبَعَة'),('خمسة','خَمْسَة')],[('ستّة','سِتَّة'),('سبعة','سَبْعَة'),('ثمانية','ثَمانِيَة'),('تسعة','تِسْعَة'),('عشرة','عَشَرَة')],
[('أحد عشر','أَحَدَ عَشَر'),('اثنا عشر','اِثْنا عَشَر'),('ثلاثة عشر','ثَلاثَةَ عَشَر'),('أربعة عشر','أَرْبَعَةَ عَشَر')],[('خمسة عشر','خَمْسَةَ عَشَر'),('ستّة عشر','سِتَّةَ عَشَر'),('سبعة عشر','سَبْعَةَ عَشَر')],[('ثمانية عشر','ثَمانِيَةَ عَشَر'),('تسعة عشر','تِسْعَةَ عَشَر'),('عشرون','عِشْرون')],
[('ثلاثون','ثَلاثون'),('أربعون','أَرْبَعون'),('خمسون','خَمْسون'),('ستّون','سِتّون')],[('سبعون','سَبْعون'),('ثمانون','ثَمانون'),('تسعون','تِسْعون'),('مئة','مِئَة')],[('خمسة وعشرون','خَمْسَةٌ وَعِشْرون'),('خمسة وثلاثون','خَمْسَةٌ وَثَلاثون'),('خمسة وأربعون','خَمْسَةٌ وَأَرْبَعون')],
[('دائرة','دائِرَة'),('مربّع','مُرَبَّع'),('مثلّث','مُثَلَّث')],[('مستطيل','مُسْتَطيل'),('نجمة','نَجْمَة'),('قلب','قَلْب')],[('زائد','زائِد'),('ناقص','ناقِص'),('ضرب','ضَرْب'),('صِفر','صِفْر')]]

from pick import cut
import glob
have={}
for f in ('gc-girl','gc-boy','gz-girl','gz-boy'): have.update(json.load(open(f+'.json')))
bare=lambda x:re.sub('[\u064b-\u0652]','',x)
todo={}
for who in('girl','boy'):
    for x in d['ar'][who]:
        if len(bare(x['key']))>2 and (have.get(f"ar/{who}/{x['id']}") or [0])[0]<.8: todo.setdefault(x['key'],x['id'])
VOW={'حرف الواو':'حَرْفُ الْواو','حرف الهاء':'حَرْفُ الْهاء','أيّ درس نختار؟':'أَيَّ دَرْسٍ نَخْتار','هيّا نقطع':'هَيّا نُقَطِّع','هيّا نلمس واحدًا.':'هَيّا نَلْمِسُ واحِدًا','يويو':'يويو','باندا':'بانْدا','فول':'فول','هيّا نضع في السلّة':'هَيّا نَضَعُ فِي السَّلَّة','كم عددها؟':'كَمْ عَدَدُها','أيّ مجموعة أكثر؟':'أَيُّ مَجْموعَةٍ أَكْثَر','أيّ مجموعة أقلّ؟':'أَيُّ مَجْموعَةٍ أَقَلّ','ما الشكل التالي؟':'ما الشَّكْلُ التّالي','يساوي كم؟':'يُساوي كَم','هيّا نعدّ العشرات.':'هَيّا نَعُدُّ الْعَشَرات','هيّا نكتب العدد':'هَيّا نَكْتُبُ الْعَدَد','هيّا نعدّ! نلمس واحدًا بعد الآخر.':'هَيّا نَعُدّ، نَلْمِسُ واحِدًا بَعْدَ الْآخَر','هيّا نرتّب الأعداد، من الصغير إلى الكبير.':'هَيّا نُرَتِّبُ الْأَعْداد، مِنَ الصَّغيرِ إِلى الْكَبير','أيّ كلمة تناسب الصورة؟':'أَيُّ كَلِمَةٍ تُناسِبُ الصّورَة','أيّ لعبة نختار؟':'أَيَّ لُعْبَةٍ نَخْتار','أيّ سورة نختار؟':'أَيَّ سورَةٍ نَخْتار'}
SM={x['key']:x['id'] for x in json.load(open('mathv.json'))}; ID={**SM,**{k:v for k,v in todo.items()}}; num={k for g in SEQ for k,_ in g}
items=[(k,VOW.get(k,k)) for k in {**{k:1 for k in VOW if k in ID},**todo} if k not in num and (k in VOW or ' ' not in k)]; items.sort()
W2=items[K::4]; print(len(items),[k for k in todo if k not in VOW and ' ' in k and k not in num][:12],flush=True)
for key,v in W2:
    if (log.get(f'ar/girl/{ID[key]}') or [0])[0]>=.8: continue
    p=', '.join(ipa(z) for z in v.split('،')); best=(-1,None,'')
    for t in range(12):
        pre=['ʔalˈʕadad, ','naʕam, ','ʔaˈjːuhaː, '][t%3]
        a,s,e,T=cut('m',p,[1.15,1.3][t%2],[.3,.45,.6][t%3],.4,pre=pre); x=a[s:e].copy(); x[:150]*=np.linspace(0,1,150); x[-500:]*=np.linspace(1,0,500); r=hear(x,PR); q=rat(key,r)
        if q>best[0]: best=(q,x,r)
        if q>=.95: break
    for who in('girl','boy'): os.makedirs(f'out/ar/{who}',exist_ok=True); sf.write(f"out/ar/{who}/{ID[key]}.wav",child(best[1],who=='girl'),PR); log[f"ar/{who}/{ID[key]}"]=[round(best[0],2),key,best[2],'m']
    json.dump(log,open(F,'w'),ensure_ascii=False); print(key,round(best[0],2),best[2],flush=True)
print('NUM DONE')
