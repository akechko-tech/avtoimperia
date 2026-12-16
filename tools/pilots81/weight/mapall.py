# Рейтинг остальных пилотов (не звёзд) по тому же счёту: по таблице «счёт → рейтинг» звёзд своей эпохи; только поднимаем
import json,bisect,collections,re,os
T={r[0]:r for r in json.load(open('/tmp/gpt/titles.json'))}
N=json.load(open('/tmp/gpt/newrating2.json'))
S={l.split(None,3)[0]:float(l.split(None,3)[2]) for l in open('/tmp/gpt/scores2.txt')}
SA={l.split(None,3)[0]:(int(l.split(None,3)[1]),float(l.split(None,3)[2])) for l in open('/tmp/gpt/scores_all.txt')}
OT={r[0]:r for r in json.loads(open('/tmp/gpt/others.json').readline())}
def grp(fr): return 'a' if fr<1915 else 'b' if fr<1946 else 'c' if fr<1970 else 'd'
G=collections.defaultdict(list)
for i,r in T.items(): G[grp(r[2])].append((S[i],N[i]))
for g in G: G[g].sort()
OUT={}
for i,(cur,s) in SA.items():
  if i in N or i not in OT: continue
  if re.search(r'Kein Teilnehmer|^Monte Carlo$|Team|Racing|Scuderia|Ecurie',OT[i][1]): continue
  if re.match(r'^[A-Z]\. ',OT[i][1]): continue          # только инициал — в протоколах могут слиться разные люди
  f='/tmp/wk2/'+i+'.txt'
  if os.path.exists(f):
    sd=re.search(r'short description\|([^}]*)',open(f).read()[:2000],re.I)
    if sd and (re.search(r'co-?driver|navigator|executive|manager',sd.group(1),re.I) or not re.search(r'driver|racer|racing',sd.group(1),re.I)): continue
  P=G[grp(OT[i][2])]; xs=[p[0] for p in P]
  if s<xs[len(xs)//5]: continue
  k=bisect.bisect_right(xs,s)-1
  m=P[k][1]-1          # чуть ниже звезды с тем же счётом
  m=round(min(m,95))
  if m>cur: OUT[i]=m
json.dump(OUT,open('/tmp/gpt/others_up.json','w'))
print(len(OUT))
top=sorted(OUT.items(),key=lambda x:-x[1])[:40]
print([(OT[i][1],OT[i][4],r) for i,r in top])
