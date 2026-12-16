import json,re,unicodedata,collections
D=json.load(open('drivers.json')); P0=json.load(open('pool.json'))
JUNK=re.compile(r'ex aequo|joint first|year taken|distance in|standings|International Formula|winning team|^AMG|Hoshino Racing|^SEAT|^Vauxhall|^DeSoto|^Ohta|Conde\?|Don Pietro|Kit Car|Celica',re.I)
SPLIT={'Russell Ingall Larry Perkins':['Russell Ingall','Larry Perkins'],'Steven Richards Greg Murphy':['Steven Richards','Greg Murphy'],'Hans-Joachim Stuck Chris Amon':['Hans-Joachim Stuck','Chris Amon'],'Jonathan Palmer Jan Lammers':['Jonathan Palmer','Jan Lammers'],'Tubby» Ward':['Tubby Ward']}
def clean(n):
  if n in SPLIT: return SPLIT[n]
  n=re.split(r'\s+[–-]\s+|\s{2,}|\s+-(?=\w)',n)[0]
  n=re.sub(r'\s+Republic of$|^USA\s+|^(Prinz|Prince|Capt\.|Madame|Dr\.|Sir|Count|Conte|Baron)\s+','',n).strip()
  n=re.sub(r'["“„”«»]([^"“„”«»]+)["“„”«»]',r'«\1»',n)
  if JUNK.search(n) or len(n.split())<2: return []
  return [n]
P={}
for k,v in P0.items():
  for n in clean(k):
    if n in P:
      P[n]['y']+=v['y'];P[n]['src']+=v['src'];P[n]['n']+=v['n'];P[n]['w']+=v['w'];P[n]['pod']+=v['pod'];P[n]['i']=P[n].get('i',0)+v.get('i',0);P[n]['cc']=P[n]['cc'] or v['cc']
    else: P[n]={**v,'y':list(v['y']),'src':list(v['src'])}
def un(s): return ''.join(c for c in unicodedata.normalize('NFKD',s) if not unicodedata.combining(c)).lower()
def key(s): return re.sub(r'[^a-z]','',un(s))
CY=dict(zip('абвгдеёжзийклмнопрстуфхцчшщъыьэюя',['a','b','v','g','d','e','e','zh','z','i','i','k','l','m','n','o','p','r','s','t','u','f','h','ts','ch','sh','sch','','y','','e','yu','ya']))
def tr(s): return ''.join(CY.get(c,c) for c in s.lower())
def skel(sur):
  s=re.sub(r'[^a-z]','',un(sur))
  for a,b in [('tsch','ch'),('sch','sh'),('zh','j'),('ph','f'),('th','t'),('ck','k'),('qu','k'),('gu','g'),('c','k'),('q','k'),('w','v'),('x','ks'),('tz','ts'),('z','s'),('y','i'),('h','')]: s=s.replace(a,b)
  s=re.sub(r'(.)\1+',r'\1',s); s=re.sub(r'[aeiou]+','a',s)
  return s
def toks(n):
  n=re.sub(r'«.*?»|\(.*?\)|"[^"]*"','',n).strip()
  return [p for p in re.split(r'\s+',n) if p and un(p).strip('.,') not in ('jr','sr','ii','iii','junior')]
def ini(t):
  s=re.sub(r'[^a-z]','',un(t)); return {'zh':'j','sh':'c','ch':'c','w':'v'}.get(s[:2],{'w':'v'}.get(s[:1],s[:1]))
def sks(t): return {skel(t[-1]), skel(''.join(t[1:]))} if len(t)>1 else {skel(t[-1])}
idx=collections.defaultdict(list);exact=set()
for d in D:
  for nm in (d[1],d[6]):
    if not nm: continue
    ru=bool(re.search('[а-яё]',nm,re.I)); t=toks(tr(nm) if ru else nm)
    if not t: continue
    if not ru: exact.add(key(nm))
    for sk in sks(t): idx[sk].append((d,ini(t[0]) if len(t)>1 else '',ru))
def ok_init(i1,i0): return i1==i0 or {i1,i0}<= {'j','g'} or (i1 in('a','e') and i0=='h') or {i1,i0}<={'k','c'}
new={};dup={};review=[]
for n,v in P.items():
  if key(n) in exact: dup[n]='exact';continue
  t=toks(n); i0=ini(t[0]); ys=v['y'] or [1950]; hit=None; rv=[]
  for sk in sks(t):
    for d,i1,ru in idx.get(sk,[]):
      if not((d[3] or 0)-8<=min(ys) and max(ys)<=(d[4] or 2000)+8): continue
      if ok_init(i1,i0): hit=d;break
      if ru: rv.append(d[:2])
    if hit:break
  if hit: dup[n]=hit[0];continue
  if rv: review.append((n,ys[:3],rv));continue
  new[n]=v
# dedupe inside new
grp=collections.defaultdict(list)
for n,v in new.items():
  t=toks(n); grp[(skel(''.join(t[1:])),skel(t[0]))].append(n)
merged={}
for g,L in grp.items():
  L=sorted(L,key=lambda n:-new[n]['n']); m=L[0]; v=new[m]
  for o in L[1:]:
    w=new[o]
    if v['y'] and w['y'] and abs(min(v['y'])-min(w['y']))>25: merged[o]=w; continue
    v['y']+=w['y'];v['src']+=w['src'];v['n']+=w['n'];v['w']+=w['w'];v['pod']+=w['pod'];v['i']=v.get('i',0)+w.get('i',0); v.setdefault('alt',[]).append(o)
  merged[m]=v
print('pool',len(P),'dup',len(dup),'review',len(review),'new',len(new),'after merge',len(merged))
json.dump(merged,open('new.json','w'),ensure_ascii=False);json.dump(review,open('review.json','w'),ensure_ascii=False)
print([ (n,v.get('alt')) for n,v in merged.items() if v.get('alt')][:40])
