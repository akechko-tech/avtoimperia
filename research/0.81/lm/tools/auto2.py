import sys,csv,re,json,os,urllib.parse,math
sys.path.insert(0,'/home/claude/avtoimperia/research/0.80/tools')
import wk
D='/home/claude/avtoimperia/research/0.81/lm/'
REG={'aix':('Aix-les-Bains Chambéry','fr'),'amiens':('Amiens Somme','fr'),'amstel':('Amsterdam Amstelveen','nl'),'ards':('Newtownards Northern Ireland','en'),'arlberg':('Arlberg Tirol','de'),'auvergne':('Auvergne Puy-de-Dôme','fr'),'avignon':('Avignon Vaucluse','fr'),'avus':('Berlin Grunewald','de'),'bastogne':('Bastogne Ardennes','fr'),'bologna':('Bologna Castel Maggiore','it'),'brighton':('Brighton Sussex','en'),'brooklands':('Weybridge Surrey','en'),'chartres':('Chartres Eure-et-Loir','fr'),'comminges':('Saint-Gaudens Haute-Garonne','fr'),'corniche':('Nice Alpes-Maritimes','fr'),'crawford':('Crawford Notch New Hampshire','en'),'daytona':('Daytona Beach Florida','en'),'dieppe':('Dieppe Seine-Maritime','fr'),'evanston':('Evanston Illinois','en'),'futa':('Firenzuola Futa','it'),'gb1903':('Athy County Kildare','en'),'giogo':('Mugello Firenzuola','it'),'gpacf':('Le Mans Sarthe','fr'),'guadarrama':('Guadarrama Madrid','es'),'gueux':('Reims Marne','fr'),'hudson':('Tarrytown New York','en'),'indy':('Indianapolis','en'),'iom':('Isle of Man','en'),'jericho':('Long Island New York','en'),'katschberg':('Katschberg Kärnten','de'),'kesselberg':('Kochel Bayern','de'),'klausen':('Klausenpass Uri','de'),'krasnoe':('Красное Село','ru'),'lasarte':('Lasarte Gipuzkoa','es'),'lyon':('Lyon Rhône','fr'),'maywood':('Maywood Illinois','en'),'milwaukee':('Milwaukee Wisconsin','en'),'miramas':('Miramas Bouches-du-Rhône','fr'),'monaco':('Monaco','fr'),'montichiari':('Montichiari Brescia','it'),'montlhery':('Montlhéry Essonne','fr'),'monza':('Monza Lombardia','it'),'nankou':('Nankou Beijing','en'),'nurb':('Nürburg Eifel','de'),'pescara':('Pescara Abruzzo','it'),'phoenix':('Dublin Phoenix Park','en'),'pm1903':('Poitou Vienne','fr'),'potsdam':('Potsdam Brandenburg','de'),'rhine':('Taunus Rheingau','de'),'roma':('Roma Lazio','it'),'saalburg':('Bad Homburg Taunus','de'),'santamonica':('Santa Monica California','en'),'sarthe':('Sarthe Le Mans','fr'),'savannah':('Savannah Georgia','en'),'savio':('Ravenna Romagna','it'),'semmering':('Semmering Niederösterreich','de'),'sf1915':('San Francisco','en'),'shap':('Shap Cumbria','en'),'sheepshead':('Brooklyn New York','en'),'shelsley':('Shelsley Walsh Worcestershire','en'),'spa':('Spa Stavelot Francorchamps','fr'),'spb_tver':('Тверская область','ru'),'spb_valdai':('Новгородская область Валдай','ru'),'strasbourg':('Strasbourg Bas-Rhin','fr'),'tarare':('Tarare Rhône','fr'),'targa':('Palermo Madonie Sicilia','it'),'terramar':('Sitges Barcelona','es'),'tours':('Tours Indre-et-Loire','fr'),'tripoli':('Tripoli Libya','en'),'tsarskoe':('Пушкин Санкт-Петербург','ru'),'turbie':('La Turbie Alpes-Maritimes','fr'),'ventoux':('Mont Ventoux Vaucluse','fr')}
R=list(csv.DictReader(open(D+'landmarks.tsv'),delimiter='\t'))
def pri(r):
    k=r['kind'];n=r['lm_n0'];d=int(r['near_route_m'])
    if d>=650: return 2
    if k in('station','lighthouse','observatory','tower','water_tower','monument','statue','obelisk','windmill','watermill','pagoda','mosque'): return 1
    if re.search(r'\b(new|nouvelle?|neue[rn]?|nuov[ao]|nueva?|bridge|pont|brücke|ponte)\b',n,re.I): return 1
    if k in('church','chapel'): return 1
    return 2
def dms(a):
    v=0
    for i,x in enumerate(a): v+=float(x)/60**i
    return v
def coords(t):
    m=re.search(r'\{\{\s*(?:coord|coordonnées|koordinate|coordinate|coor[a-z ]*)\s*\|([^}]*)\}\}',t,re.I)
    if m:
        p=[x.strip() for x in m.group(1).split('|')]
        try:
            # decimal
            if re.fullmatch(r'-?[\d.]+',p[0]) and re.fullmatch(r'-?[\d.]+',p[1]): return float(p[0]),float(p[1])
            # dms with N/S E/W
            ni=[i for i,x in enumerate(p) if x in('N','S')]
            ei=[i for i,x in enumerate(p) if x in('E','W','O')]
            if ni and ei:
                la=dms([x for x in p[:ni[0]] if re.fullmatch(r'[\d.]+',x)]); lo=dms([x for x in p[ni[0]+1:ei[0]] if re.fullmatch(r'[\d.]+',x)])
                return (-la if p[ni[0]]=='S' else la),(-lo if p[ei[0]] in('W',) else lo)
        except Exception: pass
    la=re.search(r'\|\s*(?:latitude|lat|latitud|breitengrad)\s*=\s*(-?[\d.]+)',t,re.I); lo=re.search(r'\|\s*(?:longitude|lon|long|longitud|längengrad|laengengrad)\s*=\s*(-?[\d.]+)',t,re.I)
    if la and lo:
        try: return float(la.group(1)),float(lo.group(1))
        except: pass
    return None
def km(a,b,c,d):
    return 6371*math.acos(min(1,math.sin(math.radians(a))*math.sin(math.radians(c))+math.cos(math.radians(a))*math.cos(math.radians(c))*math.cos(math.radians(b-d))))
YR=re.compile(r'(?<!\d)(1[0-9]{3}|20[0-2][0-9])(?!\d)')
KEYS=re.compile(r'built|construct|complet|open|consecr|inaug|^fin|fin |année|annee|baujahr|costruzione|anno|ouverture|mise|date|bau|fertig|weih|erbaut|construc|dedicat|establish|founded|fondation|start|début|debut|commenc|inicio|apertura|eröffn|opened|inauguraci',re.I)
def extract(text):
    box=wk.infobox(text,r'[^|}\n]*(?:nfobox|nfo|icha|cheda|ilmbox|Édifice|Edifice|Bauwerk|Kirche|Museum)[^|}\n]*')
    out=[]
    for k,v in box.items():
        if KEYS.search(k) and not re.search(r'birth|death|naissance',k,re.I):
            p=wk.plain(v); ys=[int(y) for y in YR.findall(p)]
            if ys: out.append([k,max(ys),p[:50]])
            else:
                c=re.search(r'\{\{\s*s\s*-?\s*\|\s*([IVXL]+)',v)
                if c: out.append([k,'c.'+c.group(1),v[:30]])
    return out
def lead(text):
    t=text
    for _ in range(4): t=re.sub(r'\{\{[^{}]*\}\}','',t)
    t=wk.plain(t); t=re.sub(r'(?m)^(?:thumb|vignette|miniatur|mini|File:|Image:).*$','',t); t=re.sub(r'\n+',' ',t)
    return t.strip()[:1500]
def isdis(t):
    return bool(re.search(r'disambig|homonymie|begriffsklärung|desambiguaci|disambigua|\{\{\s*(?:hndis|geodis|lijst|surname|given name)',t[:3000],re.I)) or bool(re.search(r'may refer to|may also refer to|peut désigner|steht für|può riferirsi|puede referirse',t[:600]))
def toks(s): return set(w for w in re.findall(r'\w+',s.lower()) if len(w)>2 and w not in('the','and','church','kirche','église','eglise','chiesa','iglesia','saint','sankt','santa','san','des','del','della','von'))
def find(r):
    reg,l=REG.get(r['map'],('', 'en')); n=r['lm_n0']; la,lo=float(r['lat']),float(r['lon'])
    best=None
    for L in ([l,'en'] if l!='en' else ['en']):
        hits=wk.search(L,n+' '+reg,4)
        for h in hits[:3]:
            t=wk.raw(L,h)
            if not t or len(t)<300 or isdis(t): continue
            c=coords(t)
            d=km(la,lo,c[0],c[1]) if c else None
            ov=len(toks(n)&toks(h))/max(1,len(toks(n)))
            if d is not None and d<3: return L,h,t,'coord %.1fkm'%d
            if d is None and ov>=0.6 and not best: best=(L,h,t,'name-only')
        if best: return best
    return None,None,'',''
if __name__=='__main__':
    done=set(); out=D+'auto.jsonl'
    if os.path.exists(out):
        for ln in open(out):
            j=json.loads(ln); done.add((j['map'],j['n0']))
    order=sorted(R,key=lambda r:(pri(r),int(r['near_route_m'])))
    if len(sys.argv)>1: order=[r for r in order if pri(r)<=int(sys.argv[1])]
    f=open(out,'a')
    for r in order:
        key=(r['map'],r['lm_n0'])
        if key in done: continue
        L,title,t,how=find(r)
        j=dict(map=r['map'],n0=r['lm_n0'],wd=r['wikidata'],pri=pri(r),lang=L,title=title,how=how)
        if t:
            j['box']=extract(t); j['lead']=lead(t); j['url']='https://%s.wikipedia.org/wiki/%s'%(L,urllib.parse.quote(title.replace(' ','_')))
        f.write(json.dumps(j,ensure_ascii=False)+'\n'); f.flush()
