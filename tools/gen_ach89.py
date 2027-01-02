#!/usr/bin/env python3
# 0.89 (89.9, 89.11, 89.16, 89.18): данные лестниц достижений -> game/src/js/77g0-ach89-data.js, уровни гонок -> 77g1-racelv89-data.js,
# список картин для щитов -> shield-images.tsv. Входные файлы — research/0.89/ach/ (копии работы исследователей, ссылки в каждой строке).
#   python3 tools/gen_ach89.py [папка, откуда взять свежие файлы]
import json,os,re,sys,shutil,unicodedata,csv
H=os.path.dirname(os.path.abspath(__file__));R=os.path.dirname(H);D=os.path.join(R,'research/0.89/ach');J=os.path.join(R,'game/src/js')
NEED=['drivers.json','amateurs.json','brands-ladder.json','stories-audit.json','racelv-rules.json','champ89.json']
if len(sys.argv)>1:
    for f in NEED:
        p=os.path.join(sys.argv[1],f)
        if os.path.exists(p):shutil.copy(p,os.path.join(D,f))
def rd(f,d):
    p=os.path.join(D,f);return json.load(open(p,encoding='utf-8')) if os.path.exists(p) else d
STEPS=[1,3,5,10,25,50,100]
CC={'США':'us','Великобритания':'uk','Франция':'fr','Италия':'it','Германия':'de','Бразилия':'br','Венгрия':'hu','Канада':'ca','Бельгия':'be','Финляндия':'fi','Австрия':'at','Мексика':'mx','Швеция':'se','Швейцария':'ch',
 'Япония':'jp','Аргентина':'ar','Австралия':'au','Новая Зеландия':'nz','СССР':'ru','Россия':'ru','Чехословакия':'cz','Испания':'es','Нидерланды':'nl','ЮАР':'za','Польша':'pl','Китай':'cn','Индия':'in','Корея':'kr','Швейцария ':'ch',
 'CS':'cz','CH':'ch','S':'se','AUS':'au','GB':'uk','F':'fr','I':'it','SU':'ru','RU':'ru','SG':'sg','D':'de','USA':'us'}
def cc(c):
    c=str(c or '').strip();return CC.get(c,c.lower() if len(c)<=3 else '')
TRL=dict(zip('абвгдежзийклмнопрстуфхцчшщъыьэюяё',['a','b','v','g','d','e','zh','z','i','y','k','l','m','n','o','p','r','s','t','u','f','kh','ts','ch','sh','sch','','y','','e','yu','ya','e']))
def slug(t):
    t=''.join(TRL.get(c,c) for c in str(t or '').lower())
    t=unicodedata.normalize('NFKD',str(t or '')).encode('ascii','ignore').decode().lower()
    return re.sub(r'-+','-',re.sub(r'[^a-z0-9]+','-',t)).strip('-')
def src(o):
    s=o.get('src');s=s if isinstance(s,list) else [s] if s else []
    return [x for x in s if re.match(r'^https?://',str(x))][:2]
IMG={}
def img(car,y,place,who,pr,sample=''):
    k=slug(car)
    if not k:return ''
    k=(k[:44].strip('-')+(f'-{y}' if y else ''))
    o=IMG.setdefault(k,dict(k=k,car=car,y=y or '',place=place or '',who=who,pr=pr,sample=sample))
    if pr<o['pr']:o['pr']=pr
    return k
def ok_total(o):
    i=STEPS.index(o['step'])
    if o['total'] is None:return True
    return o['total']>=o['step'] and (i==len(STEPS)-1 or o['total']<STEPS[i+1])
# ---- гонщики: уровень, ступень, [латиницей, по-русски, страна, всего, гонка, дата, машина, вид, рассказ, ссылки, кем был, ниже в очереди, подпись]
DR=[];drop=[]
def drivers():
    L=rd('drivers.json',[])
    for o in L:
        # Кайзерпрайс в игре мировой: у Наццаро пять мировых побед, пятая — Страсбург, 1922 (паспорт gpacf-1922)
        if o['ru']=='Феличе Наццаро' and o['step']==3:o.update(step=5,nth=5,total=5,race_ru='Гран-при Франции, Страсбург',date='1922-07-15',car='Fiat 804',last=1922,story_ru='В 1907 году Наццаро выиграл на Fiat Тарга Флорио, Кайзерпрайс и Гран-при Франции, в 1913-м — Тарга Флорио на машине своей марки.',
            src=['https://en.wikipedia.org/wiki/Felice_Nazzaro','https://en.wikipedia.org/wiki/1922_French_Grand_Prix'])
        if o['ru']=='Джон Нейпир':o['level']='major'   # Турист Трофи в игре — значимая гонка
        if o['level']=='moto':o.update(level='world',kind='moto')   # этапы чемпионата мира; «мото» — вид, а не уровень
    if not any(o['name']=='Junior Johnson' for o in L):   # ТЗ 89.11 п. 4: 25-я победа в NASCAR без «Дейтоны-500» — по таблице сезонов
        with open(os.path.join(R,'research/0.81/series/nascar.tsv'),encoding='utf-8') as f:
            W=[q for q in csv.DictReader(f,delimiter='\t') if q['winner_driver']=='Junior Johnson' and q['race_name']!='Daytona 500']
        W.sort(key=lambda q:(q['date'],int(q['round'])));q=W[24]
        print('Джонсон:',len(W),q['date'],q['track'],q['winner_make'],q['race_name'])
        L.append(dict(level='regional',step=25,name='Junior Johnson',ru='Джуниор Джонсон',country='США',total=len(W),race_ru=JJ.get(q['track'],q['track']),date=q['date'],car=q['winner_make'],kind='oval',last=int(W[-1]['date'][:4]),series='NASCAR',
            story_ru=f"Всего у Джонсона 50 побед в NASCAR, одна из них — «Дейтона-500» 1960 года.",src=[q['source_url']]))
    return L
JJ={'Greenville-Pickens Speedway':'Гринвилл, Южная Каролина','Wilson Speedway':'Уилсон, Северная Каролина','Hickory Speedway':'Хикори, Северная Каролина','Richmond':'Ричмонд','Atlantic Rural Fairgrounds':'Ричмонд, Виргиния'}
LOW={'Хоуп Бартлетт','Джованни Бракко'}
lit=lambda c:re.sub(r'(\d)\.(\d)-liter',r'\1,\2 л',c)   # «4.5-liter» из таблиц результатов — «4,5 л»; ключ картины прежний
NO_STEP={'Фреди Амвег':{25,50,100},'Джованни Бракко':{25,50,100}}
for LL in(drivers(),rd('amateurs.json',[])):
    for o in LL:
        if o.get('step') is None or o.get('total') is None and o['step']!=1 or not src(o) or not o.get('date'):drop.append((o['ru'],o.get('step'),'нет числа, даты или источника'));continue
        if o['step'] in NO_STEP.get(o['ru'],()):drop.append((o['ru'],o['step'],'решение главного чата'));continue
        fit=ok_total(o)
        if not fit and o['level']!='club':drop.append((o['ru'],o['step'],'итог дотягивает до следующей ступени'));continue
        car=o.get('car') or '';y=int(o['date'][:4])
        DR.append([o['level'],o['step'],o['name'],o['ru'],cc(o['country']),o['total'],o['race_ru'],o['date'],lit(car),o.get('kind') or 'circuit',o.get('story_ru') or '',src(o),o.get('job_ru') or '',(2 if o['ru'] in LOW else 0)+(0 if fit else 4),'',img(car,y,o['race_ru'],o['ru'],3 if not fit else 2 if o.get('kind')=='moto' else 1),o.get('last') or 0,o.get('series') or ''])
# Дэвенпорт на «100» — слово ТЗ (89.11 п. 8): счёт не протоколов чемпионата, а всех подъёмов и спринтов (сверка: Motor Sport, март 2015)
b=next((o for o in rd('amateurs.json',[]) if o['ru']=='Бэзил Дэвенпорт' and o['step']==5),None)
if b:DR.append(['club',100,b['name'],b['ru'],cc(b['country']),161,'','',lit(b['car']),b['kind'],b['story_ru'],['https://www.motorsportmagazine.com/archive/article/march-2015/84/amazing-adventures-spider-man'],b['job_ru'],0,'161 победа в подъёмах и спринтах, 1922–1931',img(b['car'],int(b['date'][:4]),b['race_ru'],b['ru'],1),0,''])
# ---- марки: показатель, ступень, [страна, марка, всего, годы, лучший год, модель, рассказ, чем кончила, ссылки]
MET={'wins_world':'fw','wins_major':'fm','wins_regional':'fr','world':'fw','major':'fm','regional':'fr','wins-world':'fw','wins-major':'fm','wins-regional':'fr','win_world':'fw','win_major':'fm','win_regional':'fr'}
NOT=re.compile(r'двигател|мотор |^США|^Германия|^Франция|^Британские|Offenhauser|воздушн',re.I)
BR=[]
LSRW='https://en.wikipedia.org/wiki/Land_speed_record'
# к строкам исследования — гонка, дата и пилот той самой победы (ТЗ 89.9 п. 4); первая гонка Америки в игре региональная (racelv: chicago)
EXTRA={('fr','Duryea'):dict(race='гонка газеты «Чикаго таймс-геральд»',date='1895-11-28',drv='Фрэнк Дюрия'),('fr','Hudson'):dict(race='Рочестер, NASCAR',date='1953-07-03',drv='Херб Томас',model='Hudson Hornet',year_best=1953),
 ('fw','Lotus'):dict(race='Гран-при Испании',date='1973-04-29',drv='Эмерсон Фиттипальди',year_best=1973)}
SEED=[dict(metric='fr',step=1,c='us',who='Duryea',total=2,years='1895–1896',year_best=1895,model='Duryea Motor Wagon',story_ru='28 ноября 1895 года в Чикаго Фрэнк Дюрия выиграл первую автогонку Америки.',end_ru='',src=['https://en.wikipedia.org/wiki/Chicago_Times-Herald_race']),
 dict(metric='fr',step=50,c='us',who='Hudson',total=79,years='1951–1955',model='Hudson Hornet',story_ru='27 побед в NASCAR за один 1952 год.',end_ru='',src=['https://en.wikipedia.org/wiki/Hudson_Hornet']),
 dict(metric='fw',step=50,c='uk',who='Lotus',total=79,years='1960–1987',model='Lotus 72',story_ru='Пятидесятый Гран-при Lotus выиграл в Испании 29 апреля 1973 года.',end_ru='',src=['https://en.wikipedia.org/wiki/Team_Lotus']),
 # рекорд скорости на суше: счёт по таблице рекордов; машины, построенные ради одного рекорда, марками не считаются
 dict(metric='records',step=5,c='uk',who='Sunbeam',total=5,years='1922–1927',year_best=1927,model='Sunbeam 1000 HP',race='Дайтона-Бич, 328 км/ч',date='1927-03-29',drv='Генри Сигрейв',plant='Вулвергемптон, Англия',story_ru='Генри Сигрейв на Sunbeam с двумя авиамоторами первым проехал быстрее 200 миль в час.',end_ru='Следующие рекорды ставили уже машины, построенные только ради скорости.',src=[LSRW]),
 dict(metric='records',step=1,c='us',who='Stanley',total=1,years='1906',year_best=1906,model='Stanley Rocket',race='Ормонд-Бич, 205 км/ч',date='1906-01-26',drv='Фред Марриотт',plant='Уотертаун, Массачусетс, США',story_ru='Паровой Stanley обогнал все машины с бензиновыми моторами своего времени.',end_ru='',src=[LSRW]),
 dict(metric='records',step=1,c='fr',who='Gobron-Brillié',total=4,years='1903–1904',year_best=1904,model='Gobron-Brillié',race='Остенде, 167 км/ч',date='1904-07-21',drv='Луи Риголли',plant='Булонь-сюр-Сен, Франция',story_ru='Четыре рекорда за два года: первые два поставил Артур Дюре, следующие — Луи Риголли.',end_ru='',nth=4,src=[LSRW]),
 dict(metric='records',step=1,c='de',who='Benz',total=2,years='1909–1914',year_best=1909,model='Benz 200 HP',race='Бруклендс, 203 км/ч',date='1909-11-08',drv='Виктор Эмери',plant='Мангейм, Германия',story_ru='Гоночный Benz с мотором в двести сил показал в Бруклендсе больше 200 км/ч.',end_ru='',src=[LSRW]),
 dict(metric='records',step=1,c='it',who='FIAT',total=1,years='1924',year_best=1924,model='FIAT Mephistopheles',race='Арпажон, 235 км/ч',date='1924-07-12',drv='Эрнест Элдридж',plant='Турин, Италия',story_ru='Эрнест Элдридж поставил на старый гоночный FIAT авиационный мотор и взял рекорд в Арпажоне.',end_ru='',src=[LSRW]),
 dict(metric='air',step=1,c='fr',who='Blériot',total=None,years='',year_best=1909,model='Blériot XI',race='Ла-Манш, 36,5 минуты',date='1909-07-25',drv='Луи Блерио',plant='',story_ru='Луи Блерио первым перелетел Ла-Манш на самолёте и получил приз газеты Daily Mail — 1000 фунтов.',end_ru='После перелёта на Blériot XI пришло много заказов.',src=['https://en.wikipedia.org/wiki/Bl%C3%A9riot_XI'])]
rows=rd('brands-ladder.json',[]);rows=rows if isinstance(rows,list) else rows.get('rows',[])
have=set();TST=[]
for o in rows:
    k=MET.get(o.get('metric'),o.get('metric'))
    if k=='fm' and o.get('who')=='Duryea':k='fr'
    if o.get('chk')=='drop':drop.append((o.get('who'),o.get('step'),k,'снято сверкой'));continue
    if str(k).startswith('titles_'):TST.append(o);continue   # источник — таблица чемпионов серии (TTSRC89)
    if not(src(o) or str(k).startswith('titles_')) or not o.get('step') or not o.get('who') or NOT.search(o['who']):drop.append((o.get('who'),o.get('step'),k,'не марка или нет источника'));continue
    have.add((k,o['step'],o['who']));BR.append(dict(o,metric=k,**{}))
for o in SEED:
    if not any(h[0]==o['metric'] and h[1]==o['step'] and h[2].startswith(o['who']) for h in have):BR.append(o)
for o in BR:
    for q,v in EXTRA.get((o['metric'],o['who']),{}).items():o[q]=v
# прежняя лестница 81.11 — там, где новой строки нет
L=open(os.path.join(R,'research/0.81/ach/ladder.jsonl'),encoding='utf-8').read().strip().split('\n')
OLD_BAD={'Kaiser-Frazer (Kaiser, Frazer, Henry J)':'Kaiser-Frazer','Matra (серийные автомобили)':'Matra','Glas (по Goggomobil)':'Glas','Maybach (довоенная фирма)':'Maybach','Bugatti (Molsheim)':'Bugatti','Vincent (Vincent HRD)':'Vincent'}
NB=len(BR);AUD={(a['k'],a['n'],a['who']) for a in rd('stories-audit.json',[]) if a.get('ok') is False}
for l in L:
    o=json.loads(l);w=OLD_BAD.get(o['who'],o['who'])
    if any(b['metric']==o['k'] and b['step']==o['n'] and b['c']==o['c'] for b in BR if b in BR[:NB]) or (o['k'],o['n'],o['who']) in AUD:continue
    BR.append(dict(metric=o['k'],step=o['n'],c=o['c'],who=w,total=o['total'],years=o['years'],model='',year_best=None,story_ru=o.get('story',''),end_ru=o.get('end',''),src=o['src']))
BSTEP={}
for o in BR:BSTEP.setdefault(o['metric'],set()).add(o['step'])
STP={k:sorted(v) for k,v in BSTEP.items()}
for k in('fw','fm','fr'):STP[k]=STEPS
OUT=[];
def place(o):
    a=[x.strip() for x in str(o.get('plant') or o.get('place') or '').split(' / ')[0].split(',')];return ', '.join(x for x in a if x and '(' not in x)
for o in BR:
    S=STP[o['metric']];S=sorted(set(S)|set({'cars':[1000,10000,100000,1000000,10000000],'motos':[1000,100000,1000000,10000000],'records':[1,5,10],'air':[1,5],'export':[10000,100000,1000000],'share':[25,50]}.get(o['metric'],[])));STP[o['metric']]=S
for o in BR:
    S=STP[o['metric']];i=S.index(o['step']) if o['step'] in S else -1;t=o.get('total')
    try:t=float(t)
    except Exception:t=None
    if t is None and o['metric']!='air':drop.append((o['who'],o['metric'],o['step'],'нет итога'));continue
    if t is not None and (t<o['step'] or i+1<len(S) and t>=S[i+1]):drop.append((o['who'],o['metric'],o['step'],t,'итог не на этой ступени'));continue
    m=(o.get('model') or '').split(' / ')[0];y=(o.get('year_best') if o['metric'] not in('cars','motos') else None) or o.get('model_y') or o.get('year_best')
    if o['metric'] in('fw','fm','fr') and o.get('model_y') and not o.get('race'):y=o['model_y']
    y=int(re.search(r'\d{4}',str(y)).group()) if y and re.search(r'\d{4}',str(y)) else 0
    m=re.sub(r'\s*\([^)]*\)','',m).strip();m=re.sub(r'(?<=\d)…\d+','',m)
    if m=='Facellia':m='Facel Vega Facellia'
    car=(m if slug(o['who'].split(' ')[0].split('-')[0]) in slug(m) else o['who'].split(' (')[0]+' '+m).strip() if m else ''
    smp={'Crosley':'1947 Crosley CC - Autoworld.jpg','Sunbeam':'Sunbeam 1000HP.jpg','Blériot':'Bleriot XI Thulin A 1910 a.jpg'}.get(o['who'],'')
    OUT.append([o['metric'],o['step'],o.get('c') or '',o['who'],int(t) if t is not None and t==int(t) else t,str(o.get('years') or ''),y,car,o.get('story_ru') or '',o.get('end_ru') or '',src(o),o.get('race') or o.get('race_ru') or '',str(o.get('date') or ''),o.get('drv') or o.get('driver_ru') or '',place(o),img(car,y,(o.get('race') or place(o) or 'завод марки'),o['who'],1,smp),int(o['y']) if re.match(r'^\d{4}$',str(o.get('y') or '')) else 0])
# ---- чемпионы серий: [гонщик или марка, годы, машина] — из таблиц настоящих чемпионов (ветка champ, research/0.89/champ)
C=rd('champ89.json',{})
# 1979: чемпионатов США было два — CART (Мирс) и USAC (Фойт, его седьмой титул; ТЗ 89.16, champcar_champions.tsv)
if 'aaa' in C and '1979' in C['aaa'] and 'Foyt' not in C['aaa']['1979'][0]:C['aaa']['1979'][0]+=';A.J. Foyt'
MKCH={'f1','wc','wrc','wsc','transam','aiacr','imc'}   # здесь титул — у марки; в остальных сериях считаются машины чемпионов
TT={}
for s,Y in C.items():
    dr={};mk={};mix=set()
    for y,v in Y.items():
        y=int(y);v=(v+['','',''])[:3]
        for p in (re.split(r';',re.sub(r'\s&\s[^;]*','',v[0])) if s=='n_bric' else re.split(r';|\s&\s',v[0])):   # у ралли второй — штурман
            n=p.split('@')[0].strip()
            if n and n!='-':dr.setdefault(n,[]).append((y,v[1]))
        M=v[2] or (v[1] if s in('nascar','aaa','irl') or s.startswith('n_') else '')
        for p in re.split(r';|,\s',M):
            n=re.sub(r'\s*\(.*?\)','',p.split('@')[0]).strip()
            if s.startswith('n_su'):n=n.split('-')[0]
            if s=='irl':n=n.split(' ')[0]
            if '/' in n and s not in MKCH:mix|={x.strip() for x in n.split('/')}
            if n and n!='-' and '/' not in n:mk.setdefault(n,[]).append((y,v[1] if slug(v[1]).startswith(slug(n)) else ''))
    sn='f1' if s=='wc' else s
    if s=='aaa':mk={'Peugeot':[(1916,'Peugeot')]}   # машины чемпионов известны не за все годы: счёт по маркам был бы неверным
    for n in mix:mk.pop(n,None)
    f=lambda M:[[n,sorted({a for a,_ in L}),next((c for _,c in reversed(sorted(L)) if c and '/' not in c),'')] for n,L in sorted(M.items(),key=lambda q:(-len({a for a,_ in q[1]}),q[1][0][0]))]
    TT[sn]={'d':f(dr),'m':f(mk)}
# грузовики: в таблице серии марки-чемпиона нет — счёт по исследованию (машины чемпионов)
if 'etrc' in TT:
    TT['etrc']['m']=[]
    for o in TST:
        if o['metric']!='titles_truck':continue
        Y=[int(y) for y in re.findall(r'\d{4}',str(o.get('years') or ''))]
        if len(Y)!=o['total']:Y=[int(y) for y in re.findall(r'\d{4}',str(o.get('note') or '').split(' = ')[0])]
        if len(Y)==o['total']:TT['etrc']['m'].append([o['who'],sorted(Y),''])
        else:drop.append((o['who'],o['step'],'titles_truck','годы не перечислены'))
TS={}
for o in TST:
    s={'titles_f1':'f1','titles_wrc':'wrc','titles_truck':'etrc'}.get(o['metric'])
    if s:TS[(s,o['who'])]=o
for s,T in TT.items():
    for q in T['m']:
        o=TS.get((s,q[0]))
        if o and o.get('model') and o['model']!=o['who']:q[2]=o['model'].split(' / ')[0]
MAIN={'aaa','f1','nascar','wrc'}
for s,T in TT.items():
    for kk in 'dm':
        for r in T[kk]:
            n,Y,car=r[:3];o=TS.get((s,n)) if kk=='m' else None;c=(car if kk=='d' else (car or n)) or '';r.append(img(c,int((o or {}).get('model_y') or Y[-1]),place(o) if o else '',n,1 if o else 2 if s in MAIN and len(Y)>1 else 3) if c else '')
            if o:r.append([o.get('story_ru') or '',o.get('end_ru') or '',(src(o)+[''])[0],int(o.get('model_y') or Y[-1]),place(o),o.get('c') or ''])
SRC={'aaa':'https://en.wikipedia.org/wiki/List_of_American_open-wheel_racing_national_champions','irl':'https://en.wikipedia.org/wiki/List_of_American_open-wheel_racing_national_champions','f1':'https://en.wikipedia.org/wiki/List_of_Formula_One_World_Drivers%27_Champions','wsc':'https://en.wikipedia.org/wiki/World_Sportscar_Championship',
 'aiacr':'https://en.wikipedia.org/wiki/AIACR_World_Manufacturers%27_Championship','euro':'https://en.wikipedia.org/wiki/European_Championship_(auto_racing)','nascar':'https://en.wikipedia.org/wiki/List_of_NASCAR_Cup_Series_champions','wrc':'https://en.wikipedia.org/wiki/World_Rally_Championship','etrc':'https://en.wikipedia.org/wiki/European_Truck_Racing_Championship'}
US={'Trans-Am':'transam','Can-Am':'canam','IMSA GT':'imsa'}
with open(os.path.join(R,'research/0.81/series/usroad_champions.tsv'),encoding='utf-8') as f:
    for r in csv.DictReader(f,delimiter='\t'):SRC.setdefault(US.get(r['series'],''),r['source_url'].split(' ; ')[0])
SRC['f1m']='https://en.wikipedia.org/wiki/List_of_Formula_One_World_Constructors%27_Champions'
SRC.pop('',None)
# имена — как в остальной игре (names82, DRIVERS)
NMG=[('Мерфи','Мёрфи'),('Депальм','Де Пальм'),('Мейс','Мэйс'),('Анзер','Ансер'),('Наццаро','Надзаро'),('Кулвики','Кулвицки'),('Tourist Trophy','Туристский трофей')]
def nmg(t):
    for x,y in NMG:t=re.sub(x+(r'\b' if x=='Мейс' else ''),y,t)
    return t
js=lambda o:nmg(json.dumps(o,ensure_ascii=False,separators=(',',':')))
with open(os.path.join(J,'77g0-ach89-data.js'),'w',encoding='utf-8') as f:
    f.write('/* 0.89 (89.9, 89.11, 89.16): лестницы достижений — гонщики, любители, марки и чемпионы серий. Собран tools/gen_ach89.py из research/0.89/ach — не править руками; у каждой строки ссылка. */\n')
    f.write('// уровень, ступень, имя латиницей, по-русски, страна, всего побед этого уровня, гонка, дата, машина, вид, рассказ, ссылки, кем был, очередь (больше — ниже; 4 — итог выше ступени), подпись вместо гонки, картина, год последней победы, серия\nconst DRV89='+js(DR)+';\n')
    f.write('// показатель, ступень, страна, марка, всего, годы, год машины, машина, рассказ, чем кончила, ссылки, гонка, дата, пилот, место, картина, год ступени\nconst BRL89='+js(OUT)+';\nconst BSTEP89='+js(STP)+';\n')
    f.write('// серия → d: гонщики, m: марки — [имя, годы титулов, машина, картина, [рассказ, итог, ссылка, год машины, завод, страна]]\nconst TT89='+js(TT)+';\nconst TTSRC89='+js(SRC)+';\n')
    f.write('const IMG89='+js({k:[o['car'],o['y'],o['place']] for k,o in sorted(IMG.items())})+';\n')
Q=rd('racelv-rules.json',None)
if Q:
    # ТЗ 89.11 относит чемпионат США к значимым без оговорки о годах; исследование гонщиков считает так же (этапы AAA до 1950 года)
    for k in('s81_champ','x49337','x20757','santamonica','elgin','board0','board1','x55729','x73534','x57075','x60423','x78542'):Q['ids'][k]='major'
    Q['patterns']=[p for p in Q['patterns'] if not(p['id']=='s81_champ' and p['level']=='major')]
    with open(os.path.join(J,'77g1-racelv89-data.js'),'w',encoding='utf-8') as f:
        f.write('/* 0.89 (89.11 п. 1): уровень каждой гонки — правила по ключам (основа — tools/pilots81/weight/score2.py, разбор — research/0.89/ach). Собран tools/gen_ach89.py. */\nconst RLV89='+js(Q)+';\n')
with open(os.path.join(D,'shield-images.tsv'),'w',encoding='utf-8') as f:
    f.write('ключ\tмашина\tгод\tместо\tснимок-образец\tчья победа\tочередь\n')
    for o in sorted(IMG.values(),key=lambda o:(o['pr'],o['k'])):f.write('\t'.join(str(x) for x in(o['k'],o['car'],o['y'],o['place'],o['sample'],o['who'],o['pr']))+'\n')
print('гонщиков',len(DR),'марок',len(OUT),'серий',len(TT),'картин',len(IMG),'по очередям',{p:sum(1 for o in IMG.values() if o['pr']==p) for p in(1,2,3)});print('не взято',len(drop))
for d in drop:print('  ',d)
