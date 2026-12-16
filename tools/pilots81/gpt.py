# Параметры звёзд от ChatGPT (запрос — claude/zapros-chatgpt-parametry-pilotov.md) → 43b6b-attr81-gpt.js. Источник — research/0.81/drivers/attrs_gpt*.tsv
import csv,glob,json
A={}
for f in sorted(glob.glob('research/0.81/drivers/attrs_gpt*.tsv')):
  for r in csv.DictReader(open(f),delimiter='\t'):
    v=[int(r[k]) for k in ('скорость','старт','обгон','защита','торможение','шины_и_машина','опыт','дождь','выносливость')]
    A[r['id']]=''.join(f'{min(99,max(1,x)):02d}' for x in v)
s='''/* 0.81 · 3D, 81.Т22 — параметры звёзд по оценке ChatGPT (запрос claude/zapros-chatgpt-parametry-pilotov.md, ответы — research/0.81/drivers/attrs_gpt*.tsv
   с основанием по каждому пилоту). Заменяют оценку игры (DRV81A). Сгенерировано tools/pilots81/gpt.py, не править руками. */
const DRV81A_GPT='''+json.dumps(A,separators=(',',':'))+''';
Object.assign(DRV81A,DRV81A_GPT);
'''
open('game/src/js/43b6b-attr81-gpt.js','w').write(s);print(len(A))
