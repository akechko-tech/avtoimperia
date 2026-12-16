# 81.Т22: девять параметров пилота 1–100. Среднее девяти = мастерство пилота ×100 (баланс гонок прежний), разброс — по протоколам и шуму.
import json,re,unicodedata,collections,hashlib,math
D=json.load(open('drivers.json')); P=json.load(open('pool.json')); WET=json.load(open('wet.json'))
exec(open('match2.py').read().split("idx=collections.defaultdict(list)")[0].split("P={}\nfor k,v in P0.items():")[0].replace("D=json.load(open('drivers.json')); P0=json.load(open('pool.json'))",""))
# функции un,key,tr,skel,toks,ini,sks,clean определены выше
def un(s): return ''.join(c for c in unicodedata.normalize('NFKD',s) if not unicodedata.combining(c)).lower()
def key(s): return re.sub(r'[^a-z]','',un(s))
CY=dict(zip('абвгдеёжзийклмнопрстуфхцчшщъыьэюя',['a','b','v','g','d','e','e','zh','z','i','i','k','l','m','n','o','p','r','s','t','u','f','h','ts','ch','sh','sch','','y','','e','yu','ya']))
def tr(s): return ''.join(CY.get(c,c) for c in s.lower())
def skel(sur):
  s=re.sub(r'[^a-z]','',un(sur))
  for a,b in [('tsch','ch'),('sch','sh'),('zh','j'),('ph','f'),('th','t'),('ck','k'),('qu','k'),('gu','g'),('c','k'),('q','k'),('w','v'),('x','ks'),('tz','ts'),('z','s'),('y','i'),('h','')]: s=s.replace(a,b)
  s=re.sub(r'(.)\1+',r'\1',s); s=re.sub(r'[aeiou]+','a',s); return s
def toks(n):
  n=re.sub(r'«.*?»|\(.*?\)|"[^"]*"','',n).strip()
  return [p for p in re.split(r'\s+',n) if p and un(p).strip('.,') not in ('jr','sr','ii','iii','junior')]
def ini(t):
  s=re.sub(r'[^a-z]','',un(t)); return {'zh':'j','sh':'c','ch':'c'}.get(s[:2],{'w':'v'}.get(s[:1],s[:1]))
# индекс пилотов игры: точное латинское имя и фамилия+инициал
ex={};idx=collections.defaultdict(list)
for d in D:
  for nm in (d[1],d[6]):
    if not nm: continue
    ru=bool(re.search('[а-яё]',nm,re.I)); t=toks(tr(nm) if ru else nm)
    if not t: continue
    if not ru: ex.setdefault(key(nm),d[0])
    if len(t)>1: idx[(skel(''.join(t[1:])),ini(t[0]))].append(d)
S=collections.defaultdict(list)   # id -> записи протоколов
for n,v in P.items():
  for nm in [n]+([re.sub(r'["“„”«»]([^"“„”«»]+)["“„”«»]',r'«\1»',n)]):
    i=ex.get(key(nm))
    if not i:
      t=toks(nm)
      if len(t)>1:
        ys=v['y'] or [1950]
        c=[d for d in idx.get((skel(''.join(t[1:])),ini(t[0])),[]) if (d[3] or 0)-8<=min(ys)<=(d[4] or 2000)+8]
        if len(c)==1: i=c[0][0]
    if i: S[i]+=v['src']; break
print('пилотов с записями протоколов',len(S),'из',len(D))
RX={'oval':r'NASCAR|Чемпионат США|Indianapolis|Инди|500 миль|\b500\b|IRL|Indy|овал',
 'rally':r'ралли|Rally|Rallye|Монте-Карло|Monte',
 'end':r'24|Ле-Ман|Le Mans|Себринг|Sebring|Тарга|Targa|Mille Miglia|Милле Мильи|Каррера|Carrera|1000|12 час|Спа|Daytona|Дайтона|Бол.?д.?Ор|Bol d|Париж|Paris|Пекин|Peking|Нью-Йорк|New York|—',
 'hill':r'Подъём|подъём|Hill|Berg|Ventoux|Ванту|Turbie|Тюрби|Pikes|Пайкс|Семмеринг|Semmering|горн',
 'tour':r'BTCC|BSCC|DTM|DRM|ATCC|Touring|туринг|легков|Trans-Am|IMSA|Super Touring|JTCC|ETCC',
 'gp':r'Гран-при|Grand Prix|Gran Premio|Großer Preis|Formula|Формул'}
def disc(lab): return [k for k,r in RX.items() if re.search(r,str(lab))]
def h(i,k): return int(hashlib.md5((i+'|'+k).encode()).hexdigest()[:8],16)/2**32
K=['spd','start','ovt','def','brk','tyr','exp','wet','end']
out={};stat=collections.Counter()
for d in D:
  i,nm,nat,fr,to,sk=d[0],d[1],d[2],d[3],d[4],d[5]
  if not(fr and fr<3000): continue
  ovr=max(20,min(99,round(sk*100)))
  E=S.get(i,[])+([[fr,d[7],'w']] if d[7] and not S.get(i) else [])
  cnt=collections.Counter();dset=set()
  for y,lab,role in E:
    ds=disc(lab)
    if role=='w': cnt['W']+=1
    if role=='pole': cnt['P']+=1
    if role=='fastest_lap': cnt['FL']+=1
    if role in('second','third'): cnt['POD']+=1
    for x in ds: dset.add(x); cnt[x]+=1
    if lab in WET: cnt['WET']+=1
  span=(to or fr)-fr; W=cnt['W'];Pl=cnt['P']
  t={k:0.0 for k in K}
  t['spd']+=3*min(Pl,4)+1.5*min(cnt['FL'],4)+(3 if cnt['hill'] else 0)+(1 if cnt['gp'] else 0)
  t['start']+=(2 if cnt['oval'] else 0)+(2 if cnt['tour'] else 0)+(1 if cnt['gp'] else 0)-(2 if cnt['rally'] and not cnt['gp'] else 0)
  t['ovt']+=1.2*min(max(0,W-Pl),6)+(3 if cnt['tour'] else 0)+(2 if cnt['oval'] else 0)+0.6*min(cnt['POD'],5)
  t['def']+=(3 if cnt['tour'] else 0)+(2 if cnt['oval'] else 0)+0.8*min(W,6)+(1 if cnt['gp'] else 0)
  t['brk']+=(3 if cnt['hill'] else 0)+(3 if cnt['rally'] else 0)+(2 if cnt['gp'] else 0)
  t['tyr']+=3*min(cnt['end'],4)+0.7*min(cnt['POD'],6)+(2 if cnt['rally'] else 0)+(2 if span>12 else 0)
  t['exp']+=max(-6,min(10,(span-6)*0.9))+2*max(0,len(dset)-1)
  t['wet']+=4*min(cnt['WET'],3)+(6 if cnt['rally'] else 0)+(2 if nat in('Великобритания','Ирландия') else 0)
  t['end']+=3.5*min(cnt['end'],4)+(3 if fr<1930 else 0)+(2 if cnt['rally'] else 0)
  # шум: сумма двух равномерных, ±7
  v={k:t[k]+((h(i,k)+h(i,k+'2'))-1)*10 for k in K}
  m=sum(v.values())/9
  # центр — мастерство; у звёзд упор в 99 срезает сильные стороны, слабые остаются (как у EA: общий 95 при «аккуратности» 79);
  # в физике берётся отклонение параметра от среднего своих девяти, поэтому сила пилота в среднем прежняя
  v={k:ovr+(v[k]-m) for k in K}
  vals=[int(round(min(99,max(12,v[k])))) for k in K]
  out[i]=''.join(f'{x:02d}' for x in vals); stat['n']+=1
  if E: stat['data']+=1
print(stat)
json.dump(out,open('attrs.json','w'))
for nm in ['fangio','clark','senna','nuvolari','p81_riccardo_patrese','p81_bobby_rahal','petty','p80_5']:
  if nm in out: print(nm,[int(out[nm][j:j+2]) for j in range(0,18,2)])
