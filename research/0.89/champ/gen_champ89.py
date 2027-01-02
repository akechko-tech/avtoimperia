#!/usr/bin/env python3
# 0.89 (89.15): настоящие чемпионы серий для врезки «Так было в истории» -> game/src/js/77f0-champ89-data.js
# Источники: research/0.81/series/*_champions.tsv и research/0.89/champ/*.tsv (ссылка в каждой строке).
# Запись: серия|год -> [гонщик(и), машина гонщика, марка-чемпион]; несколько гонщиков - через ';', класс - после '@'.
import csv,re,json,os
H=os.path.dirname(os.path.abspath(__file__));R=os.path.join(H,'../../..');S=os.path.join(R,'research/0.81/series/')
def rd(p):
    with open(p,encoding='utf-8') as f:return list(csv.DictReader(f,delimiter='\t'))
O={}
def put(ser,y,d='',car='',mk=''):
    O.setdefault(ser,{})[int(y)]=[d.strip(),car.strip(),mk.strip()]
for r in rd(H+'/f1_wsc_aiacr.tsv'):put(r['series'],r['year'],(r['driver'] or '').replace(', ',';'),r['driver_car'] or '',r['make'] or '')
def car1(c):
    c=(c or '').strip();p=[x.strip() for x in c.split(' / ')] if c else []
    return p[0] if p else ''
for r in rd(S+'champcar_champions.tsv'):
    y=r['year'];k=r['sanction']
    if k=='IRL':put('irl',1997 if y=='1996-97' else y,r['driver'],car1(r['car']));continue
    if not y.isdigit() or (k=='USAC' and int(y)>=1979):continue
    put('aaa',y,r['driver'],car1(r['car']))
for r in rd(H+'/cart.tsv'):put('aaa',r['year'],r['driver'],r['car'] or '')
for r in rd(S+'nascar_champions.tsv'):put('nascar',r['year'],r['driver'],r['make'])
for r in rd(S+'wrc_champions.tsv'):
    d=re.sub(r' \(.*','',r['drivers_champion'] or '');m=re.sub(r' \(.*','',r['manufacturers_champion'] or '')
    put('wrc',r['year'],d if int(r['year'])>=1979 else '','',m)
CL={'Cat.1':'1-я категория','Cat.2':'2-я категория','Over 2.5':'свыше 2,5 л','Under 2.5':'до 2,5 л','Over 2.0':'свыше 2 л','Under 2.0':'до 2 л'}
def classes(t,n):
    L=[]
    for p in t.split(';')[:n]:
        p=p.strip();m=re.match(r'^([A-Za-z0-9.\- ]+): (.+)$',p)
        c,x=(m.group(1),m.group(2)) if m else ('',p)
        x=re.sub(r' \(.*?\)','',x).replace(' / ',' & ');L.append(x+('@'+CL.get(c,c) if c else ''))
    return ';'.join(L)
for r in rd(S+'usroad_champions.tsv'):
    s={'Trans-Am':'transam','Can-Am':'canam','IMSA GT':'imsa'}[r['series']];d=r['drivers_champion'] or '';m=r['manufacturers_champion'] or ''
    if 'не присуждался' in d:d=''
    bad=re.search('[а-яё]',m,re.I);put(s,r['year'],classes(d,2 if s!='imsa' else 1),'','' if bad or s!='transam' else classes(m,2))
E={}
for r in rd(S+'etrc_champions.tsv'):
    c=r['class'].replace('Class ','класс ').replace('Super Race Trucks','Super Race Truck').replace('Race Trucks','Race Truck')
    E.setdefault(int(r['year']),[]).append(r['champion_driver']+'@'+c)
for y,L in E.items():put('etrc',y,';'.join(L))
NS={'British Touring Car Championship (BSCC/BTCC)':'n_btcc','RAC British Rally Championship':'n_bric','Championnat de France de Supertourisme (production cars 1976-88)':'n_frst','Championnat de France des circuits':'n_frpr',
 'Deutsche Rennsport-Meisterschaft (DRM)':'n_drm','Deutsche Tourenwagen Meisterschaft (DTM) / ITC 1996':'n_dtm','Campionato Italiano Superturismo':'n_itst','Чемпионат СССР по кольцевым гонкам - Формула 1':'n_su_f',
 'Swedish Touring Car Championship (STCC)':'n_se','Campeonato de España de Turismos / Superturismos':'n_es','All-Japan F2 Championship':'n_jp_f2','All-Japan F2000 Championship':'n_jp_f2','All-Japan F3000 Championship':'n_jp_f3k','All-Japan Formula Nippon Championship':'n_jp_fn',
 'All Japan Touring Car Championship (JTC)':'n_jtc','Australian Touring Car Championship':'n_atcc','Turismo Carretera':'n_ar_tc','Stock Car Brasil':'n_br_sc','South African Drivers Championship':'n_za_f','South African Touring Car Championship':'n_za_tc'}
skip=0
for r in rd(S+'national_champions.tsv'):
    s=NS.get(r['series'])
    d=re.sub(r' \([^)]*\)','',r['champion_driver'] or '').strip();mk=r['make'] or ''
    if not s or not d or (s!='n_su_f' and re.search('[а-яё]',d,re.I)) or len(d)>48 or not r['year'][:4].isdigit():skip+=1;continue
    if re.search(r'\(|apparent',mk):mk=''
    if s=='n_su_f':mk=re.sub(r' \(.*','',r['car'] or '')
    put(s,r['year'][:4],d.replace(' / ',' & '),mk)
out={s:{str(y):(v if v[2] else v[:2] if v[1] else v[:1]) for y,v in sorted(T.items())} for s,T in sorted(O.items())}
js="/* 0.89 (89.15): настоящие чемпионы серий — врезка «Так было в истории». Собран research/0.89/champ/gen_champ89.py, источники — в таблицах, из которых он собран.\n   серия → год → [гонщик(и), машина гонщика, марка-чемпион]; несколько — через «;», класс — после «@», двое вместе — «&». Имена латиницей, по-русски — ruName82. */\nconst CHAMP89_D="+json.dumps(out,ensure_ascii=False,separators=(',',':')).replace('},"','},\n"')+';\n'
open(R+'/game/src/js/77f0-champ89-data.js','w',encoding='utf-8').write(js)
names=sorted({re.sub('@.*','',a).strip() for T in O.values() for v in T.values() for x in v[0].split(';') for a in x.split(' & ') if a.strip()})
json.dump(names,open('/tmp/champ/names.json','w'),ensure_ascii=False)
print({s:len(T) for s,T in O.items()},'skip',skip,'names',len(names),len(js))
