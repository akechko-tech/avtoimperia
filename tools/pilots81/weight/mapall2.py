# Рейтинг всех остальных пилотов по баллам (слово автора: две победы в региональной гонке ≠ две победы в F1).
# Пилоты из протоколов (p80_, p81_, pj80_) — рейтинг целиком по баллам (вверх и вниз); заданные вручную — только вверх.
import json,bisect,collections,re,os
T={r[0]:r for r in json.load(open('/tmp/gpt/titles.json'))}
N=json.load(open('/tmp/gpt/newrating2.json'))
S={l.split(None,3)[0]:float(l.split(None,3)[2]) for l in open('/tmp/gpt/scores2.txt')}
SA={l.split(None,3)[0]:float(l.split(None,3)[2]) for l in open('/tmp/gpt/scores_all.txt')}
OT={r[0]:r for r in json.loads(open('/tmp/gpt/others.json').readline())}
def grp(fr): return 'a' if fr<1915 else 'b' if fr<1946 else 'c' if fr<1970 else 'd'
G=collections.defaultdict(list)
for i,r in T.items(): G[grp(r[2])].append((S[i],N[i]))
for g in G: G[g].sort()
FLOOR=50
def bad(i):
  if re.match(r'^[A-Z]\. ',OT[i][1]): return True
  f='/tmp/wk2/'+i+'.txt'
  if os.path.exists(f):
    sd=re.search(r'short description\|([^}]*)',open(f).read()[:2000],re.I)
    if sd and (re.search(r'co-?driver|navigator|executive|manager',sd.group(1),re.I) or not re.search(r'driver|racer|racing',sd.group(1),re.I)): return True
  return False
# пилоты из протоколов: внутри эпохи — порядок по баллам (при равных — прежний), рейтинги эпохи прежние (баланс не меняется)
PG=collections.defaultdict(list)
for i,r in OT.items():
  if i not in N and re.match(r'^(p80_|p81_|pj80_)',i): PG[grp(r[2])].append(i)
RANK={}
for g,ids in PG.items():
  dist=sorted([OT[i][4] for i in ids],reverse=True)
  for k,i in enumerate(sorted(ids,key=lambda i:(-SA.get(i,0.0),-OT[i][4]))): RANK[i]=dist[k]
OUT={}
for i,r in OT.items():
  if i in N: continue
  cur=r[4]; s=SA.get(i,0.0); P=G[grp(r[2])]; xs=[p[0] for p in P]
  q=len(xs)//5; s20=max(xs[q],0.5); r20=P[q][1]-1
  if s>=s20 and not bad(i): m=P[bisect.bisect_right(xs,s)-1][1]-1
  else: m=FLOOR+(min(r20,79)-FLOOR)*min(1,s/s20)**0.5
  m=round(min(m,95))
  proto=bool(re.match(r'^(p80_|p81_|pj80_)',i))
  if proto:
    new=RANK[i]
    if s>=s20 and not bad(i): new=max(new,m)
    if bad(i): new=min(new,cur)
  else: new=max(cur,m)
  if new!=cur: OUT[i]=new
json.dump(OUT,open('/tmp/gpt/others_up.json','w'))
up=sum(1 for i,v in OUT.items() if v>OT[i][4]); dn=len(OUT)-up
print('изменено',len(OUT),'вверх',up,'вниз',dn)
for g in 'abcd': print(g,'s20=',G[g][len(G[g])//5])
ex=['p81_jean_alesi','p81_clay_regazzoni']
low=sorted(((OT[i][4]-v,i) for i,v in OUT.items() if v<OT[i][4]),reverse=True)[:12]
print('сильнее всех вниз',[(OT[i][1],OT[i][2],OT[i][4],OUT[i],SA.get(i)) for d,i in low])
