import sys,csv,re,json,os,urllib.parse
sys.path.insert(0,'/home/claude/avtoimperia/research/0.80/tools')
import wk
D='/home/claude/avtoimperia/research/0.81/lm/'
R=list(csv.DictReader(open(D+'landmarks.tsv'),delimiter='\t'))
def pri(r):
    k=r['kind'];n=r['lm_n0'];d=int(r['near_route_m'])
    if d>=650: return 2
    if k in('station','lighthouse','observatory','tower','water_tower','monument','statue','obelisk','windmill','watermill','pagoda','mosque'): return 1
    if re.search(r'\b(new|nouvelle?|neue[rn]?|nuov[ao]|nueva?|bridge|pont|brücke|ponte)\b',n,re.I): return 1
    if k in('church','chapel'): return 1
    return 2
def lang(n):
    if re.search(r'Église|Eglise|Château|Cathédrale|Chapelle|Abbaye|Notre-Dame|Tour |Gare|Phare|Pont |Fort ',n): return 'fr'
    if re.search(r'Kirche|Schloss|Burg|Dom\b|Kapelle|Bahnhof|Turm|Münster|Stift|Kloster|Leuchtturm',n): return 'de'
    if re.search(r'Chiesa|Castello|Duomo|Cattedrale|Basilica|Santuario|Cappella|Torre|Stazione|Pieve|Abbazia|Rocca|Palazzo|Forte|Faro',n): return 'it'
    if re.search(r'Iglesia|Castillo|Catedral|Ermita|Palacio|Torre|Monasterio|Santuario',n): return 'es'
    if re.search(r'[А-Яа-я]',n): return 'ru'
    return 'en'
YR=re.compile(r'(?<!\d)(1[0-9]{3}|20[0-2][0-9])(?!\d)')
KEYS=re.compile(r'built|construct|complet|open|consecr|inaug|fin|année|annee|baujahr|costruzione|anno|ouverture|mise|date|bau|fertig|weih|erbaut|construc|finaliz|dedicat|establish|founded|fondation|start|début|debut|commenc|inicio|apertura',re.I)
def cent(s):
    m=re.search(r'\{\{\s*s\s*-?\s*\|\s*([IVXL]+)',s) or re.search(r'\b([IVXL]{1,5})(?:e|th)?\s*(?:siècle|century|secolo|s\.)',s)
    return m
def extract(text):
    box=wk.infobox(text,r'(?:Infobox|Info|Ficha|Scheda|Infobox)[^|}\n]*')
    out=[]
    for k,v in box.items():
        if KEYS.search(k):
            p=wk.plain(v)
            ys=[int(y) for y in YR.findall(p)]
            if ys: out.append((k,max(ys),p[:60]))
    return out,box
def lead(text):
    t=re.sub(r'\{\{[^{}]*\}\}','',text)
    t=re.sub(r'\{\{[^{}]*\}\}','',t)
    t=wk.plain(t)
    i=t.find("'''")
    return t[:1800]
def find(n,l):
    seen=[]
    for L in ([l,'en'] if l!='en' else ['en']):
        t=wk.raw(L,n)
        if t and len(t)>300: return L,n,t
    for L in ([l,'en'] if l!='en' else ['en']):
        hits=wk.search(L,n,3)
        if hits:
            t=wk.raw(L,hits[0])
            if t and len(t)>300: return L,hits[0],t
    return None,None,''
done=set()
out=D+'auto.jsonl'
if os.path.exists(out):
    for ln in open(out): 
        j=json.loads(ln); done.add((j['map'],j['n0']))
order=sorted(R,key=lambda r:(pri(r),int(r['near_route_m'])))
if len(sys.argv)>1: order=[r for r in order if pri(r)<=int(sys.argv[1])]
f=open(out,'a')
for r in order:
    key=(r['map'],r['lm_n0'])
    if key in done: continue
    L,title,t=find(r['lm_n0'],lang(r['lm_n0']))
    j=dict(map=r['map'],n0=r['lm_n0'],lang=L,title=title,pri=pri(r))
    if t:
        ex,box=extract(t)
        j['box']=ex; j['lead']=lead(t); j['url']='https://%s.wikipedia.org/wiki/%s'%(L,urllib.parse.quote(title.replace(' ','_')))
    f.write(json.dumps(j,ensure_ascii=False)+'\n'); f.flush()
