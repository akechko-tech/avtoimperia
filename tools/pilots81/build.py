import json,re,collections,unicodedata
N=json.load(open('new.json')); R=json.load(open('review.json'))
KEEP_OLD={'Giuseppe Campari','Nino Farina','Jimmy Murphy','Bartolomeo Costantini','B. Bira','George Schuster','George Robertson','Harry Grant','Joe Boyer','Mauri Rose','Jimmy Bryan','J. Frank Duryea','Harry Hartz','Henry «Tim» Birkin','Henry Birkin'}
P0=json.load(open('pool.json'))
for n,ys,c in R:
  if n in KEEP_OLD: continue
  if n in N: continue
  # take full data from pool (by raw or cleaned name)
  v=P0.get(n) or next((P0[k] for k in P0 if k.replace('"','«',1).replace('"','»',1)==n),None)
  if v: N[n]=v
def un(s): return ''.join(c for c in unicodedata.normalize('NFKD',s) if not unicodedata.combining(c)).lower()
NATC={'fr','it','us','de','gb','uk','be','mx','at','se','ch','es','nl','ar','br','jp','pt','ma','za','ca','au','ie','mc','cz','cs','nz','fi','dk','no','hu','pl','su','ru','dd','gr','ve','co','cl','uy','ke','ci','in','cn','hk','mo','kr','th','my','tr','yu'}
EXCL={'Émile Mayade','Fernand Charron','Henri Fournier','Marcel Renault','Alexander Winton','William Kissam Vanderbilt II','Alessandro Cagno','Louis Chevrolet','Felice Nazzaro','David Bruce-Brown','Georges Boillot','Joe Dawson','Jules Goux','René Thomas','André Boillot','Gaston Chevrolet','Robert Benoist','Otto Merz','Meo Constantini','Dudley Benjafield','Louis Chiron','Baconin Borzacchini','Luigi Arcangeli','William Grover-Williams','W. Williams','Achille Varzi','Wilbur Shaw','Ronald Gunter','Alex «Bill» van der Becke','Rodger Ward','John Sprinzel','Helmut Marko','John Morton A','команда Thomas','команда Moline','команда Metz','Le Havre','R. H. Macy'}
MERGE={'Al Livingstone':'Al Livingston','Lucy Schell':"Lucy O'Reilly Schell",'Ed Ruckstell':'Glover Ruckstell'}
for a,b in MERGE.items():
  if a in N and b in N:
    for k in ('y','src'): N[b][k]+=N[a][k]
    N[b]['w']+=N[a]['w']; del N[a]
for e in EXCL: N.pop(e,None)
rows=[];used=set()
for n,v in sorted(N.items(),key=lambda kv:(min(kv[1]['y']) if kv[1]['y'] else 2000,kv[0])):
  if sum(e[2]=='co' for e in v['src'])*2>=len(v['src']): continue
  ys=[y for y in v['y'] if y and 1894<=y<=1999]
  if not ys: continue
  cc=collections.Counter(); 
  # nat: dominant country of entries only if confident
  ccs=v.get('ccs') or {}
  nat=v['cc'] if v['cc'] in NATC and not v.get('i') else ''
  base='p81_'+re.sub(r'[^a-z0-9]+','_',un(n)).strip('_')[:28]; i=base;k=2
  while i in used: i=base+str(k);k+=1
  used.add(i)
  w=v['w']; big=any(('чемпион' in str(e[1]) or re.search(r'Гран-при|Grand Prix|500|24 часа|24 Heures|Le Mans',str(e[1]))) and e[2]=='w' for e in v['src'])
  sk=round(min(0.82,0.52+min(w,13)*0.02+(0.05 if big else 0)),2)
  src=[e for e in v['src'] if e[0]]
  src.sort(key=lambda e:(e[2]!='w',e[0]))
  e=src[0] if src else [min(ys),'',''];role={'w':'','second':' (2-е место)','third':' (3-е место)','pole':' (поул)','fastest_lap':' (лучший круг)','co':' (штурман)'}.get(e[2],'')
  if e[2].startswith('class:'): role=''
  lab=re.sub(r'\s+',' ',str(e[1])).strip()
  if not re.search(r'\b(18|19)\d\d\b',lab): lab+=f' {e[0]}'
  note=f"{lab}{role}"+(f"; побед и титулов в протоколах: {w}" if w>1 else '')
  rows.append([i,n,nat,max(1895,min(ys)-2),min(1999,max(ys)+5),sk,note])
print(len(rows))
json.dump(rows,open('rows.json','w'),ensure_ascii=False)
import random;random.seed(2)
for r in random.sample(rows,12): print(r)
