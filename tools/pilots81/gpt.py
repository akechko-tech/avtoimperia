# Параметры звёзд от ChatGPT (запрос — claude/zapros-chatgpt-parametry-pilotov.md) → 43b6b-attr81-gpt.js. Источник — research/0.81/drivers/attrs_gpt*.tsv
import csv,glob,json,re,os
K=('скорость','старт','обгон','защита','торможение','шины_и_машина','опыт','дождь','выносливость')
# Партии, где ChatGPT свалил «слабые стороны» в дождь и выносливость (у всех 40 — две самые низкие, у 24 — равны):
# эти два параметра берём из оценки игры по протоколам (отклонение от своего среднего), привязав к среднему остальных семи от ChatGPT.
PROTO_K={'attrs_gpt6.tsv':(7,8)}
P=dict(re.findall(r'"?([a-z_0-9]+)"?:"(\d{18})"',open('game/src/js/43b6-attr81-data.js').read()))
A={}
for f in sorted(glob.glob('research/0.81/drivers/attrs_gpt*.tsv')):
  for r in csv.DictReader(open(f),delimiter='\t'):
    v=[int(r[k]) for k in K]
    fx=PROTO_K.get(os.path.basename(f))
    if fx and r['id'] in P:
      pv=[int(P[r['id']][i:i+2]) for i in range(0,18,2)];pm=sum(pv)/9
      m7=sum(x for i,x in enumerate(v) if i not in fx)/(9-len(fx))
      for i in fx:v[i]=round(m7+pv[i]-pm)
    A[r['id']]=''.join(f'{min(99,max(1,x)):02d}' for x in v)
s='''/* 0.81 · 3D, 81.Т22 — параметры звёзд по оценке ChatGPT (запрос claude/zapros-chatgpt-parametry-pilotov.md, ответы — research/0.81/drivers/attrs_gpt*.tsv
   с основанием по каждому пилоту). Заменяют оценку игры (DRV81A). Сгенерировано tools/pilots81/gpt.py, не править руками. */
const DRV81A_GPT='''+json.dumps(A,separators=(',',':'))+''';
Object.assign(DRV81A,DRV81A_GPT);
'''
open('game/src/js/43b6b-attr81-gpt.js','w').write(s);print(len(A))
