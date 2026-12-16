import json,glob,csv,re,collections,sys
R='/home/claude/avtoimperia/research/'
CTRY=r'\b(Deutschland|Niederlande|Frankreich|Italien|Schweiz|Österreich|Großbritannien|Vereinigtes Königreich|Schweden|Belgien|Vereinigte Staaten|Finnland|Dänemark|Spanien|Australien|Japan|Neuseeland|Kanada|Brasilien|Argentinien|Südafrika|Norwegen|Portugal|Tschechoslowakei|Ungarn|Polen|Irland|Mexiko|Monaco|Liechtenstein|Luxemburg|DDR|BRD)\b'
MAKES=set('audi porsche bmw ford ferrari alfa lancia mercedes mercedes-benz opel renault peugeot toyota nissan datsun mazda volvo saab fiat chevrolet jaguar rover triumph mg austin mini holden lotus talbot citroën citroen skoda škoda lada moskvitch wartburg trabant subaru mitsubishi honda volkswagen vw dodge plymouth pontiac buick oldsmobile lincoln hudson mercury nash studebaker sunbeam bentley bugatti delage maserati alpine alpine-renault matra ligier tyrrell brabham mclaren march team scuderia ecurie équipe equipe racing works works-team private privateer unknown various no not class division group gt touring production'.split())
RU={}
RN=json.load(open('races.json'))
SD=json.load(open('serdef.json'))
FL={'champcar.tsv':'Чемпионат США','nascar.tsv':'NASCAR','wrc.tsv':'Чемпионат мира по ралли','imc.tsv':'Международный кубок производителей (ралли)','erc.tsv':'Чемпионат Европы по ралли','etrc.tsv':'Чемпионат Европы по гонкам грузовиков','etrc_champions.tsv':'Чемпионат Европы по гонкам грузовиков (чемпион)','champcar_champions.tsv':'Чемпионат США (чемпион)','nascar_champions.tsv':'NASCAR (чемпион)','wrc_champions.tsv':'Чемпионат мира по ралли (чемпион)','usroad_champions.tsv':'чемпион серии США','dakar_trucks.tsv':'«Дакар», грузовики'}
USF={'champcar.tsv','nascar.tsv','usroad.tsv','champcar_champions.tsv','nascar_champions.tsv','usroad_champions.tsv'}
RALLY={'wrc.tsv','imc.tsv','erc.tsv','wrc_champions.tsv'}
pool=collections.defaultdict(lambda:{'y':[], 'src':[], 'cc':collections.Counter(),'w':0,'pod':0})
def add(n,y,src,cc='',win=True,role='w',intl=0):
  if not n: return
  n=re.sub(r'\[.*?\]|\(.*?\)','',str(n)).strip(' ,;*†‡')
  n=re.sub(CTRY,' / ',n)
  PARTS=re.split(r'\s*/\s*|\s+&\s+|;\s*|,\s*(?!(?:Jr|Sr)\b)|\s+and\s+|\s+и\s+',n)
  if re.search(r'ралли|rally|rallye',str(src),re.I) and win: PARTS=PARTS[:1]
  for part in PARTS:
    part=re.sub(r'^[^:]{1,30}:\s*','',part.strip())
    part=re.sub(r',?\s*\b(Sr|Jr)\.?$',lambda m:' Jr.' if m.group(1)=='Jr' else '',part).strip()
    part=part.strip("'’` ")
    if len(part.split())<2 or '…' in part or '...' in part: continue
    if part.split()[0].lower() in MAKES: continue
    part=part.strip(' ,.*†‡"«»')
    if len(part)<4 or not re.search(r'[A-Za-zÀ-ž]',part) or len(part.split())>5: continue
    if re.search(r'\d|not held|cancel|none|n/a|unknown|не |abandon|TBD|—',part,re.I): continue
    p=pool[part]; 
    if y: p['y'].append(int(y))
    e=[y,src,role if not win else 'w']
    if e not in p['src']: p['src'].append(e)
    else: continue
    
    if cc: p['cc'][cc.lower()]+=1
    p['i']=p.get('i',0)+intl
    if win: p['w']+=1
    else: p['pod']+=1
# passports
for f in glob.glob(R+'0.80/races-R*/passports.jsonl'):
  for l in open(f):
    try:o=json.loads(l)
    except: continue
    r=o.get('result') or {}; y=o.get('year'); cc=''
    nm=(o.get('name') or {}).get('ru') or (o.get('name') or {}).get('en') or (o.get('name') or {}).get('orig') or (RN.get(o.get('id'),o['key'])+' '+str(o.get('year',''))); RU[o['key']]=nm
    add(r.get('winner'),y,nm,cc,intl=1)
    for k in ('second','third','pole','fastest_lap'): add(r.get(k),y,nm,cc,False,k,intl=1)
    for c in (o.get('rules') or {}).get('classes') or [] if isinstance((o.get('rules') or {}).get('classes'),list) else []:
      if isinstance(c,dict): add(c.get('winner'),y,nm,cc)
# PASS80 class winners
P=json.load(open('pass.json'))
for k,p in P.items():
  y=int(k[-4:]) if k[-4:].isdigit() else None
  for q in p.get('pz') or []: add(q[1],y,RU.get(k) or (RN.get(k.rsplit('-',1)[0],k)+(' '+k.rsplit('-',1)[1] if k[-4:].isdigit() else '')),'','класс' in q[0].lower() or 'class' in q[0].lower(),'class:'+q[0],intl=1)
# series rounds
S=json.load(open('ser.json'))
for r in S:
  lab=(SD.get(r[0],{}).get('n') or r[0])+': '+r[4]; cc='' if SD.get(r[0],{}).get('kind')=='rally' else r[7]
  add(r[10],r[1],lab,cc); add(r[11],r[1],lab,cc)
# TSVs
for f in glob.glob(R+'0.81/series/*.tsv')+glob.glob(R+'0.81/series/cal/*.tsv'):
  for row in csv.DictReader(open(f),delimiter='\t'):
    y=row.get('year') or (row.get('date') or '')[:4]
    try:y=int(str(y)[:4])
    except:y=None
    for col in ('winner_driver','winner','champion_driver','driver','drivers_champion','winner_codriver'):
      if row.get(col):
        fn=f.split('/')[-1]; lab=FL.get(fn) or (row.get('series') or row.get('series_name') or fn)
        ev=row.get('race_name') or row.get('event') or row.get('track') or ''
        if ev and 'чемпион' not in lab: lab+=': '+ev
        if 'champion' in col or fn.endswith('champions.tsv') or col=='driver': lab+=' — чемпион' if 'чемпион' not in lab else ''
        cc='us' if fn in USF else ('' if fn in RALLY else (row.get('country') or '') if len(row.get('country') or '')==2 else '')
        add(row[col],y,lab,cc.lower(), col!='winner_codriver', 'co' if col=='winner_codriver' else 'w')
print(len(pool))
json.dump({k:{'y':v['y'],'src':v['src'],'n':len(v['src']),'cc':v['cc'].most_common(1)[0][0] if v['cc'] else '','w':v['w'],'pod':v['pod'],'i':v.get('i',0)} for k,v in pool.items()},open('poolfull.json','w'),ensure_ascii=False)
