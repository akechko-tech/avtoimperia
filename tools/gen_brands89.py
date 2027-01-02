#!/usr/bin/env python3
"""0.89 (89.17): настоящие машины марок — из research/brands.json в game/src/js/77d0-deal89-data.js.
python3 tools/gen_brands89.py <brands.json>   — печатает, какие строки отброшены и где мощность признана налоговой."""
import json,sys,os
from collections import OrderedDict
SRC=sys.argv[1]
OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../game/src/js/77d0-deal89-data.js')
rows=json.load(open(SRC,encoding='utf-8'))
# свои строки: Pierce-Arrow 1909 года — год покупки в партии автора
OWN=[dict(brand='Pierce-Arrow',country='us',y0=1909,y1=1909,model='Model 36',**{'class':'lux'},hp=36,cyl=6,gears=4,frame='рама из марганцевой стали',body='туринг',price_usd=3700,abroad=None,
  src=['https://www.hemmings.com/stories/the-1909-pierce-arrow-was-the-height-of-luxury-straight-from-new-york','https://rmsothebys.com/auctions/hf12/lots/r112-1909-piercearrow-model-36uu-runabout'])]
# гоночные и паровые машины, мотор-вагоны без мотора в данных: такой модели у купленной марки быть не может
DROP={('Mors','Grand Prix 1908'):'гоночная, не серийная'}
# мощность налоговая (по названию или по формуле RAC/CV), настоящей в источнике нет — считается по классу и году
TAX={('Rover','8'),('Vauxhall','Prince Henry'),('Singer','Ten')}
# правка слов: немецкое Limousine, чешское limuzína и итальянское berlina — седан, а не лимузин; «малый легковой» — не кузов
SEDAN={'de','cz','it'}   # кроме пульман-лимузинов и машин, у которых лимузин назван в английском источнике
WORDS={('Duryea','Four-wheel phaeton'):dict(frame='дерево, усиленное сталью'),('Nissan','DAT (Kaishinsha)'):dict(body=''),('Thulin','Thulin A'):dict(body='')}
def words(r):
    r=dict(r,**WORDS.get((r['brand'],r['model']),{}))
    if r['country'] in SEDAN and '//en.' not in r['src'][0]:r['body']='/'.join(p if 'пульман' in p else p.replace('лимузин','седан') for p in (r['body'] or '').split('/'))
    if 'рамный кузов' in (r['frame'] or ''):r['frame']='отдельная рама'
    return r
LAND={'США':'us','Великобритания':'uk','Германия':'de','Франция':'fr','Италия':'it','Япония':'jp','СССР':'ru','Россия':'ru','Китай':'cn','Индия':'in'}
drop=[];tax=[];out=OrderedDict()
for r in map(words,OWN+rows):
    k=(r['brand'],r['model']);why=DROP.get(k)
    if not why and r['brand']=='Stanley':why='паровая: паровых узлов в игре нет'
    if not why and not r['cyl']:why='число цилиндров неизвестно'
    if not why and not(1<=r['cyl']<=16 and r['y0']):why='бессмысленные числа'
    if why:drop.append((*k,r['y0'],why));continue
    hp=r['hp']
    if k in TAX:tax.append((*k,hp));hp=None
    p=r.get('price_usd')
    ab=[LAND[a] for a in (r['abroad'] or []) if a in LAND and LAND[a]!=r['country']]
    out.setdefault(r['country']+'|'+r['brand'],[]).append([r['y0'],r['y1'] or 0,r['model'],r['class'],hp or 0,r['cyl'],r['gears'] or 0,r['frame'] or '',r['body'] or '',round(p) if p else 0,' '.join(ab),r['src'][0]])
for k in out:out[k].sort(key=lambda a:a[0])
body=',\n'.join(json.dumps(k,ensure_ascii=False)+':'+json.dumps(v,ensure_ascii=False,separators=(',',':')) for k,v in out.items())
open(OUT,'w',encoding='utf-8').write("""/* ================= 0.89 · 89.17: НАСТОЯЩИЕ МАШИНЫ МАРОК =================
   Собрано tools/gen_brands89.py — руками не править. Ключ — «страна|марка» (как в COMPS). Строка: первый год, последний год (0 — неизвестен), модель, класс,
   л. с. (0 — в источнике нет или мощность налоговая), цилиндров, передач (0 — неизвестно), рама, кузов, цена в долларах своего года (0 — нет),
   страны игры, где марка продавалась за границей, источник. Как из строки получаются узлы игры — carBuild89 (77d-deal89.js). */
const BRAND89={
"""+body+"\n};\n")
n=sum(len(v) for v in out.values())
print('марок',len(out),'строк',n,'из',len(rows)+len(OWN),'| размер',os.path.getsize(OUT))
print('отброшено',len(drop));[print('  ',*d) for d in drop]
print('мощность налоговая',len(tax));[print('  ',*d) for d in tax]
