# 0.81 · трассы, 81.38 (гонки Китая): Гран-при Макао, ралли Гонконг — Пекин, China Rally, пилоты Гонконга/Макао/КНР → 02f4-cnraces81-data.js
import csv,re,json,os
H=os.path.dirname(os.path.abspath(__file__));R=lambda f:list(csv.DictReader(open(H+'/'+f),delimiter='\t'))
MON={'January':0,'February':1,'March':2,'April':3,'May':4,'June':5,'July':6,'August':7,'September':8,'October':9,'November':10,'December':11}
def md(s,dm):
  m=re.search(r'(\d+)[^A-Za-z]*\s*([A-Z][a-z]+)',s or '')
  return (MON.get(m.group(2),dm),int(m.group(1)),0) if m and m.group(2) in MON else (dm,15,1)
mac=[]
for r in R('macau_gp.tsv'):
  y=int(r['year']);mo,d,est=md(r['date'],10);cls=r['class'].split('(')[0].strip()
  L=re.findall(r'\d+',r['laps'].split('(')[0]);laps=sum(int(x) for x in L[:2]) if L and 'не найдено' not in r['laps'][:12] else 0
  lap=6.12 if y>=1958 else 6.28
  mac.append([y,mo,d,cls,lap,laps,re.split(r'[(;]',r['winner'])[0].strip(),re.split(r'[(;]',r['car'])[0].strip(),r['winner_country'].strip(),est,r['src'].split(' ; ')[0]])
hk=[]
for r in R('hk_beijing.tsv'):
  y=int(r['year'])
  if 'CANCEL' in r['winner']:continue
  mo,d,_=md(r['dates'],8);km=re.match(r'~?(\d+)',r['km']);hk.append([y,mo,d,int(km.group(1)) if km else 3700,0 if km else 1,re.split(r'\(|/',r['winner'])[0].strip(),r['car'].strip()[:40],r['src'].split(' ; ')[0]])
cr=[]
for r in R('china_rally.tsv'):
  y=int(r['year']);mo={1997:6,1998:9,1999:8}[y];cr.append([y,mo,re.split(r'\(|/',r['winner'])[0].strip(),r['car'].strip()[:40],'WRC' if 'WRC round' in r['series'] else 'APRC',r['src'].split(' ; ')[0]])
# пилоты (настоящие имена, по источникам drivers_hk_cn.tsv): [имя по-русски, иероглифы, откуда, с года, по год, мастерство, чем известен]
drv=[['Альберт Пун','潘炳烈','hk',1959,1985,0.68,'победитель Гран-при Макао 1964 (Lotus 23)'],
 ['Джон Макдональд','','hk',1965,1977,0.72,'четыре победы в Гран-при Макао (1965, 1972, 1973, 1975)'],
 ['Тедди Ип','','hk',1960,1966,0.55,'3-й в Гран-при Макао 1963 (Jaguar E-type)'],
 ['Питер Чоу','','hk',1970,1982,0.6,'три победы в гонке Гия (1973, 1977, 1978)'],
 ['Хельмут Грайнер','','hk',1981,1983,0.58,'победа в гонке Гия 1982'],
 ['Эдриан Фу','','hk',1981,1983,0.5,'2-й в гонке Гия 1982'],
 ['Майкл Лью','','hk',1981,1994,0.55,'3-й в гонке Гия 1983 и 1985'],
 ['Чарльз Кван','關兆昌','hk',1992,1999,0.66,'победа в гонке Гия 1993'],
 ['Андре Коуту','','mo',1995,1999,0.68,'Гран-при Макао «Формулы-3» с 1995'],
 ['Лу Нинцзюнь','卢宁军','cn',1985,1999,0.6,'первый гонщик из КНР в ралли Гонконг — Пекин (1985), 2-й в 1986 (Mitsubishi Starion)']]
js='/* 0.81 · трассы, 81.38: гонки Китая — research/0.81/china-races/ (помощник Sonnet, 14 декабря), gen_cn81.py.\n   mac: [год, месяц, день, класс, круг км, кругов (0 — не найдено), победитель, машина, страна, дата — оценка, источник]; hk: ралли Гонконг — Пекин; cr: China Rally; drv — пилоты Гонконга, Макао, КНР. */\nconst CNR81='+json.dumps({'mac':mac,'hk':hk,'cr':cr,'drv':drv},ensure_ascii=False)+';\n'
open(H+'/../../../game/src/js/02f4-cnraces81-data.js','w').write(js);print(len(mac),len(hk),len(cr),len(drv))
