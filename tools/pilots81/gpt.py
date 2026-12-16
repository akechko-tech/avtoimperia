# Параметры звёзд от ChatGPT (запрос — claude/zapros-chatgpt-parametry-pilotov.md) → 43b6b-attr81-gpt.js. Источник — research/0.81/drivers/attrs_gpt*.tsv
import csv,glob,json,re,os
K=('скорость','старт','обгон','защита','торможение','шины_и_машина','опыт','дождь','выносливость')
# Партии, где ChatGPT свалил «слабые стороны» в дождь и выносливость (у всех 40 — две самые низкие, у 24 — равны):
# эти два параметра берём из оценки игры по протоколам (отклонение от своего среднего), привязав к среднему остальных семи от ChatGPT.
PROTO_K={'attrs_gpt6.tsv':(7,8)}
P=dict(re.findall(r'"?([a-z_0-9]+)"?:"(\d{18})"',open('game/src/js/43b6-attr81-data.js').read()))
# Рейтинг звёзд по весу достижений (tools/pilots81/weight/score2.py → research/0.81/drivers/weight/newrating2.json, слово автора 16.12):
# среднее девяти = новый рейтинг, плоский профиль растягивается до разброса ±5 (не больше чем вдвое), форма — от ChatGPT.
NR=json.load(open('research/0.81/drivers/weight/newrating2.json'))
# Остальные пилоты — по тем же баллам (tools/pilots81/weight/mapall2.py): из протоколов — порядок внутри эпохи по баллам, рейтинги эпохи прежние; уровня звёзд — по таблице звёзд; заданные вручную — только вверх
UP=json.load(open('research/0.81/drivers/weight/others_up.json'))
A={}
for f in sorted(glob.glob('research/0.81/drivers/attrs_gpt*.tsv')):
  for r in csv.DictReader(open(f),delimiter='\t'):
    v=[int(r[k]) for k in K]
    fx=PROTO_K.get(os.path.basename(f))
    if fx and r['id'] in P:
      pv=[int(P[r['id']][i:i+2]) for i in range(0,18,2)];pm=sum(pv)/9
      m7=sum(x for i,x in enumerate(v) if i not in fx)/(9-len(fx))
      for i in fx:v[i]=round(m7+pv[i]-pm)
    if r['id'] in NR:
      m=sum(v)/9; sd=(sum((x-m)**2 for x in v)/9)**.5 or 1; k=min(2.0,max(1.0,5.0/sd))
      v=[round(NR[r['id']]+(x-m)*k) for x in v]
    A[r['id']]=''.join(f'{min(99,max(12,x)):02d}' for x in v)
s='''/* 0.81 · 3D, 81.Т22 — параметры звёзд по оценке ChatGPT (запрос claude/zapros-chatgpt-parametry-pilotov.md, ответы — research/0.81/drivers/attrs_gpt*.tsv
   с основанием по каждому пилоту). Заменяют оценку игры (DRV81A). Сгенерировано tools/pilots81/gpt.py, не править руками. */
const DRV81A_GPT='''+json.dumps(A,separators=(',',':'))+''';
Object.assign(DRV81A,DRV81A_GPT);
'''
s+='''/* Рейтинг звёзд по весу достижений: события мировые, значимые и региональные (tools/pilots81/weight/score2.py, слово автора 16.12).
   Мастерство пилота = рейтинг / 100. */
const DRV81R='''+json.dumps(NR,separators=(',',':'))+''';
DRIVERS.forEach(d=>{if(DRV81R[d.id])d.sk=DRV81R[d.id]/100;});
'''
# у поднятых — параметры игры по протоколам, сдвинутые к новому рейтингу (форма прежняя)
OLD={r[0]:r[4] for r in json.loads(open('research/0.81/drivers/weight/others_old.json').read())}
SH={}
for i,r in UP.items():
  if i in P and i in OLD:
    d=r-OLD[i]; SH[i]=''.join(f'{min(99,max(12,int(P[i][k:k+2])+d)):02d}' for k in range(0,18,2))
s+='''const DRV81R_UP='''+json.dumps(UP,separators=(',',':'))+''';
DRIVERS.forEach(d=>{if(DRV81R_UP[d.id]&&!DRV81R[d.id])d.sk=DRV81R_UP[d.id]/100;});
Object.assign(DRV81A,'''+json.dumps(SH,separators=(',',':'))+''');
'''
open('game/src/js/43b6b-attr81-gpt.js','w').write(s);print(len(A))
