# 0.81 · трассы, 81.18/81.19: ралли Монте-Карло по годам → game/src/js/02f3-mcrally81-data.js
import csv,re,json,os
H=os.path.dirname(os.path.abspath(__file__));R=lambda f:list(csv.DictReader(open(H+'/'+f),delimiter='\t'))
# дорога до Монако, км — где в источнике года нет (оценка по соседним годам и карте; помечается est)
KM_EST={'Монте-Карло':0,'Париж':1000,'Лиссабон':2300,'Мюнхен':1300,'Франкфурт':1400,'Глазго':2000,'Варшава':2300,'Афины':3700,'Осло':2800,'Стокгольм':3000,
 'Таллин':3780,'Умео':3750,'Бухарест':3700,'Палермо':2300,"Джон-о'Гротс":2700,'Ставангер':3600,'Лондон':1500,'Рига':3500,'Сундсвалль':3500,'Яссы':3500,
 'Мессина и Реджо':2200,'Минск':3200,'Реймс':1100,'Бад-Хомбург':1400,'Амстердам':1600,'Женева':670,'Брюссель':1300,'Берлин':1800,'Вена':1500,'Копенгаген':2300,
 'Лемберг':2600,'Кёнигсберг':2700,'Гаага':1600,'Турин':300,'Мадрид':1400,'Дувр':1200,'Хельсинки':3500,'Монако':0}
NORTH={'Умео':1,'Таллин':0.9,'Стокгольм':0.8,'Осло':0.8,'Ставангер':0.8,'Рига':0.85,'Сундсвалль':0.95,'Хельсинки':0.95,'Минск':0.8,'Варшава':0.7,'Глазго':0.5,"Джон-о'Гротс":0.6,
 'Бухарест':0.6,'Яссы':0.6,'Копенгаген':0.6,'Кёнигсберг':0.7,'Лемберг':0.6,'Берлин':0.5,'Мюнхен':0.4,'Франкфурт':0.4,'Бад-Хомбург':0.4,'Вена':0.4,'Афины':0.3,'Лондон':0.3,'Амстердам':0.3}
S=R('mc_starts.tsv');en2ru={}
for r in S:
  if r['city'] and not r['city'].startswith('('):en2ru[r['city_en'].strip().lower()]=r['city'].strip()
anyKm={}
for r in S:
  try:anyKm.setdefault(r['city'].strip(),int(float(r['km'])))
  except:pass
Y={}
def yr(y):return Y.setdefault(y,{'c':[],'top':[],'pz':[],'r':''})
for r in S:
  c=r['city'].strip()
  if not c or c.startswith('('):continue
  y=int(r['year']);km=None;est=0
  try:km=int(float(r['km']))
  except:
    km=anyKm.get(c,KM_EST.get(c));est=1
  if km is None:continue
  try:n=int(re.match(r'\d+',r['starters']).group())
  except:n=0
  L=yr(y)['c']
  if not any(x[0]==c for x in L):L.append([c,km,n,est,NORTH.get(c,0.2)])
for r in R('mc_rules.tsv'):
  y=int(r['year'])
  if 'ALT' in r['scoring'][:5]:continue
  yr(y)['r']=r['scoring'][:400]
for r in R('mc_results.tsv'):
  y=int(r['year'])
  try:p=int(r['pos'])
  except:continue
  city=en2ru.get(r['start_city'].strip().lower(),r['start_city'].strip())
  sc=r['score'].strip()
  yr(y)['top'].append([p,r['drivers'].split('/')[0].strip(),r['car'].strip()[:40],city,sc[:20]])
for r in R('mc_prizes.tsv'):
  y=int(r['year']);yr(y)['pz'].append([r['prize'][:60],r['winner'][:60],r['car'][:40],r['amount'][:30]])
for y in Y:Y[y]['top'].sort(key=lambda x:x[0])
js='/* 0.81 · трассы, 81.18/81.19: ралли Монте-Карло по годам — города старта (км, стартовавших), правила, первые места, призы.\n   Источник — research/0.81/rally/*.tsv (помощник Sonnet, 14 декабря), gen_mc81.py. Город: [имя, км до Монако, стартовало (0 — не найдено), км — оценка, север 0–1]. */\nconst MC81='+json.dumps(Y,ensure_ascii=False)+';\n'
open(H+'/../../../game/src/js/02f3-mcrally81-data.js','w').write(js)
print(len(Y),sum(len(v['c']) for v in Y.values()),os.path.getsize(H+'/../../../game/src/js/02f3-mcrally81-data.js'))
print(Y[1932]['c'],Y[1932]['top'][:3])
