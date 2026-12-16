# Рейтинг звёзд по весу достижений: события трёх уровней — мировые (W), значимые (S), региональные (R)
import json,re,os,sys,collections,unicodedata
sys.path.insert(0,'/tmp/gpt'); from parse import stats
T=json.load(open('/tmp/gpt/titles.json')); O=json.load(open('/tmp/gpt/prot.json'))
ALL=os.environ.get('ALL81')
if ALL:
  OT=json.loads(open('/tmp/gpt/others.json').readline()); P2=json.load(open('/tmp/gpt/protall.json'))
  for i,n,fr,to,r in OT:
    O.setdefault(i,P2.get(i,[])); T.append([i,n,fr,to,r,n]); EV=json.load(open('/tmp/gpt/seasev.json'))
LV={'W':1.0,'S':0.3,'R':0.08}            # победа
ROLE={'w':1,'second':.45,'third':.3,'pole':.2,'fastest_lap':.15}
TITLE={'W':8,'S':2.5,'R':0.8}
W_RX=r"French Grand Prix|Grand Prix de l.?A\.?C\.?F|Automobile Club de France|Coupe Internationale|Гран-при Франции|Italian Grand Prix|Gran Premio d.Italia|Гран-при Италии|German Grand Prix|Gro(ß|ss)er Preis von Deutschland|Гран-при Германии|Belgian Grand Prix|Гран-при Бельгии|Monaco|Монако|British Grand Prix|RAC Grand Prix|Гран-при Великобритании|Swiss Grand Prix|Gro(ß|ss)er Preis der Schweiz|Гран-при Швейцарии|Spanish Grand Prix|Gran Premio de España|Гран-при Испании|San Sebasti|European Grand Prix|Гран-при Европы|Gordon Bennett|Гордон|Kaiserpreis|Vanderbilt|Вандербильт|American Grand Prize|Grand Prize|Indianapolis|Indy 500|500.Mile|Инди|Le Mans|Ле-Ман|Mille Miglia|Милле|Targa Florio|Тарга|Monte.?Carlo|Монте-Карло|Paris\s*[–-]|Париж|Чемпионат мира по ралли"
S_RX=r"Grand Prix|Gran Premio|Gro(ß|ss)er Preis|Гран-при|Coppa|Coupe|Circuit|Circuito|Tripoli|Pescara|Acerbo|Avus|Eifel|Masaryk|Tourist Trophy|Турист|Spa|Sebring|Себринг|Daytona|Дайтона|Nürburgring|1000|Carrera|Каррера|Bathurst|Can-Am|Чемпионат США|AAA|USAC|CART|Champ|Alpine|Alpen|Liège|RAC Rally|Safari|Acropolis|Pikes|Rally|Rallye|ралли|Tour de France"
def lvl(name,y):
  n=str(name)
  if re.search(r'^NASCAR',n) and not re.search('Daytona 500|Дайтона 500',n): return 'R'
  if re.search(r'^Чемпионат США',n) and not re.search(r'Indianapolis|500-Mile|500 Mile|Vanderbilt|Grand Prize',n) and y<1950: return 'R'
  if re.search(W_RX,n,re.I):
    if re.search('Гран-при .* года',n) and y>=1950: return 'W'
    if re.search(r'Grand Prize',n) and not re.search('American',n) : return 'S'
    return 'W'
  if re.search(r'Гран-при .* года',n) and y>=1950: return 'W'
  if re.search(S_RX,n,re.I): return 'S'
  return 'R'
def un(s): return ''.join(c for c in unicodedata.normalize('NFKD',s) if not unicodedata.combining(c)).lower()
def key(s): return re.sub(r'[^a-z]','',un(s))
# имена звёзд для сезонных таблиц
NM={}
for i,t,*_ in T:
  if re.search('[а-яё]',t,re.I): continue
  b=re.sub(r' \(.*\)','',t); NM.setdefault(key(b),i)
  p=b.split()
  if len(p)>1: NM.setdefault(key(p[0][0]+p[-1]),i)
ALIAS={'williams':['William Grover-Williams','W Williams','Grover-Williams'],'levegh':['Levegh'],'junek':['Eliška Junková','Elisabeth Junek'],'costantini':['Meo Costantini'],'parry_thomas':['Parry Thomas'],'kl_guinness':['Kenelm Lee Guinness','K. Lee Guinness'],'bira':['Prince Bira','B. Bira'],'g_masetti':['Giulio Masetti'],'brilli_peri':['Gastone Brilli-Peri']}
for i,a in ALIAS.items():
  for x in a: NM[key(x)]=i
def who(s):
  out=[]
  for part in re.split(r'\s*/\s*|\s+&\s+|,\s*|\s+and\s+',s.replace("'''",'')):
    k=key(part); p=part.split()
    i=NM.get(k) or (NM.get(key(p[0][0]+p[-1])) if len(p)>1 else None)
    if i: out.append(i)
  return out
SW=collections.defaultdict(list)
for e in EV:
  for i in who(e['w']): SW[i].append((e['y'],e['race'],lvl(e['race'],e['y'])))
YR={r[0]:(r[2],r[3]) for r in T}
def score(i):
  f=f'/tmp/wk/{i}.txt'
  if not os.path.exists(f): f=f'/tmp/wk2/{i}.txt'
  R,M=stats(open(f).read()) if os.path.exists(f) else ({},{})
  parts=collections.Counter(); seen=set()
  # 1) сезонные таблицы Википедии 1906–1949 (победители)
  swc=collections.Counter((y,l) for y,_,l in SW.get(i,[]))
  pwc=collections.Counter()
  # 2) протоколы игры (все годы; места, поулы, лучшие круги; титулы)
  ot=collections.Counter(); seenp=set()
  for y,lab,role in O.get(i,[]):
    lab=str(lab)
    if role=='co' or (y,lab[:50],role) in seenp: continue
    seenp.add((y,lab[:50],role))
    if re.search(r'чемпион(?!ат)',lab,re.I):
      l='S' if re.search('NASCAR|Чемпионат США|ралли|DTM|ETCC|Европ',lab) and not re.search('грузовик|truck',lab,re.I) else 'R'
      if re.search('Чемпионат мира по ралли',lab): l='W'
      ot[(y,l)]=1; continue
    if str(role).startswith('class'): parts['class']+=0.02; continue
    l=lvl(lab,y or 1900)
    if role=='w': pwc[(y,l)]+=1; continue
    parts['pl_'+l]+=LV[l]*ROLE.get(role,0)
  for k in set(swc)|set(pwc): parts['wins_'+k[1]]+=max(swc[k],pwc[k])*LV[k[1]]
  for (y,l),_ in ot.items(): parts['title_'+l]+=TITLE[l]
  # 3) карточка Википедии (серии после 1950, только до 2000)
  SER={'f1':'W','wrc':'W','champ':'S','nascar':'R','tour':'R','spc':'S'}
  STL={'f1':'W','wrc':'W','champ':'S','nascar':'S','tour':'R','spc':'S'}
  for s,d in R.items():
    if s=='lemans': continue
    l=SER[s]; tl=STL[s]
    if s=='champ' and YR[i][0]<1946: l='R'
    v=d['win']*LV[l]+d['pole']*LV[l]*.2+max(0,d['pod']-d['win'])*LV[l]*.35
    # не считать дважды с протоколами: берём большее
    k='wins_'+l
    if v>parts[k]: parts[k]=v
    tv=d['title']*TITLE[tl]
    if tv>parts['title_'+tl]: parts['title_'+tl]=tv
  # большие победы из карточки (Инди, Ле-Ман, Дайтона 500, Монте-Карло...) — добавляем, если их нет в протоколах
  BIG={'indy':'W','lemans':'W','monte':'W','mm':'W','targa':'W','d500':'S','d24':'S','seb':'S','spa24':'S','bath':'S','dakar':'S','pikes':'R','vand':'W','gb':'W','acf':'W'}
  have=collections.Counter()
  for y,lab,role in O.get(i,[]):
    if role!='w': continue
    for k,rx in (('indy','Indianapolis|500-Mile|Инди'),('lemans','Le Mans|Ле-Ман'),('monte','Monte|Монте')):
      if re.search(rx,str(lab)): have[k]+=1
  lm=R.get('lemans',{}).get('win',0)
  for k,l in BIG.items():
    n=M.get(k,0)
    if k=='lemans': n=max(n,lm)
    extra=n-have.get(k,0)
    if extra>0: parts['big_'+l]+=extra*LV[l]*(1.5 if k in('indy','lemans') else 1)
  EU={'caracciola':3,'rosemeyer':1,'lang':1,'nuvolari':1,'chiron':0}
  if EU.get(i): parts['title_W']+=EU[i]*TITLE['W']
  return round(sum(parts.values()),1),{k:round(v,1) for k,v in parts.items() if v}
if __name__=='__main__':
  for r in T:
    if len(sys.argv)>1 and r[0] not in sys.argv[1:]: continue
    s,p=score(r[0]); print(f'{r[0]:22}{r[4]:4}{s:7}',dict(p))
