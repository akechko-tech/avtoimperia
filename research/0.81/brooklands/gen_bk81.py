# 0.81 · трассы, «Бруклендс» 1.3.1-Б: meetings.tsv (primary=1) → game/src/js/02f2-brooklands81-data.js
import csv,re,json,os
H=os.path.dirname(os.path.abspath(__file__))
rows=[r for r in csv.DictReader(open(H+'/meetings.tsv'),delimiter='\t') if r.get('primary','').strip()=='1']
MEET=[('first race meeting','Первый гоночный митинг'),('Easter','Пасхальный митинг'),('Whitsun','Троицкий митинг'),('August Bank','Августовский митинг'),
      ('Autumn','Осенний митинг'),('September','Сентябрьский митинг'),('Summer','Летний митинг')]
out=[]
for r in sorted(rows,key=lambda r:int(r['year'])):
  y=int(r['year']);m=re.search(r'(\d{4})-(\d{2})-(\d{2})',r['date']);mo,d=(int(m.group(2))-1,int(m.group(3))) if m else (5,1)
  name=next((ru for k,ru in MEET if k.lower() in r['meeting'].lower()),'Главный митинг')
  ev=re.split(r'[;(]',r['main_event'])[0].strip()
  L=r['laps_or_miles'];mi=None
  q=re.search(r'([\d.]+)\s*miles',L)
  if q:mi=float(q.group(1))
  q2=re.search(r'(\d+)\s*laps',L)
  if mi is None and q2:mi=int(q2.group(1))*2.767
  est=0
  if mi is None:mi=8.5 if 'Long' in ev else 5.75;est=1
  w=re.split(r'[;(]',r['winner'])[0].replace('Short:','').strip();car=re.split(r'[;(]',r['car'])[0].strip()
  sp=re.search(r'([\d.]+)\s*mph',r['speed']);mph=float(sp.group(1)) if sp else 0
  hc=r['handicap'].strip();src=r['src'].split(' ; ')[0].strip()
  out.append([y,mo,d,name,ev,round(mi*1.609,1),w,car,mph,hc[:40],est,src])
PATCH='''// дата и дистанция — в паспорт до раскладки календаря (02g-pass80.js): митинг встаёт в свой месяц
BK81.forEach(b=>{const k='brooklands-'+b[0],P=PASS80[k]=PASS80[k]||{};P.d=b[0]+'-'+String(b[1]+1).padStart(2,'0')+'-'+String(b[2]).padStart(2,'0');P.km=b[5];});
'''
js='/* 0.81 · трассы, «Бруклендс» (1.3.1-Б): главный митинг BARC года — данные из research/0.81/brooklands/meetings.tsv (помощник Sonnet, 14 декабря), gen_bk81.py.\n   Поля: [год, месяц 0–11, день, митинг, главный заезд, км, победитель, машина, миль/ч, фора, дистанция — оценка, источник] */\nconst BK81='+json.dumps(out,ensure_ascii=False)+';\n'+PATCH
print(len(out))
# решение автора 14.12 («Все заезды дня»): остальные заезды главного митинга — events.tsv того же дня (кроме главного, мотоциклов и рекордов)
EV=list(csv.DictReader(open(H+'/events.tsv'),delimiter='\t'));HEATS={}
for r in rows:
  y=int(r['year']);dm=re.search(r'(\d{4}-\d{2}-\d{2})',r['date']);dd=dm.group(1) if dm else ''
  main=re.split(r'[;(]',r['main_event'])[0].strip().lower()
  for e in EV:
    if e['date'].strip()!=dd:continue
    nm=e['event'].strip();low=nm.lower()
    if 'motor cycle' in low or 'motorcycle' in low or 'flying' in low or 'record' in low:continue
    if main and main[:18] in low:continue
    L=e['laps_or_miles'];mi=None;q=re.search(r'([\d.]+)\s*miles',L)
    if q:mi=float(q.group(1))
    q2=re.search(r'([\d.]+)\s*laps',L)
    if mi is None and q2:mi=float(q2.group(1))*2.767
    est=0
    if mi is None:mi=8.5 if 'long' in low else 5.75 if ('short' in low or 'handicap' in low) else 5.75;est=1
    w=re.split(r'[;(]',e['winner'])[0].strip();car=re.split(r'[;(]',e['car'])[0].strip()
    hc=1 if 'handicap' in low else 0
    HEATS.setdefault(y,[]).append([re.sub(r'\s*\([^)]*\)\s*$','',nm)[:60],round(mi*1.609,1),w,car,hc,est,e['src'].split(' ; ')[0].strip()])
js+='/* остальные заезды главного митинга (решение автора 14.12 «Все заезды дня»): [заезд, км, победитель, машина, гандикап, дистанция — оценка, источник] */\nconst BK81_EV='+json.dumps(HEATS,ensure_ascii=False)+';\n'
open(H+'/../../../game/src/js/02f2-brooklands81-data.js','w').write(js);print('заездов дня:',sum(len(v) for v in HEATS.values()),'лет:',len(HEATS))

