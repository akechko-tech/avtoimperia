import json,re,os,sys,collections
sys.path.insert(0,'/tmp/gpt'); from parse import stats
T=json.load(open('/tmp/gpt/titles.json')); O=json.load(open('/tmp/gpt/prot.json'))
W={'f1':dict(title=8,win=1,pole=.25,pod=.25),'champ':dict(title=2.5,win=.22,pole=.06,pod=.05),'nascar':dict(title=2.5,win=.1,pole=.03,pod=.02),
   'wrc':dict(title=5,win=.6,pole=0,pod=.12),'tour':dict(title=1.5,win=.1,pole=.02,pod=.02),'spc':dict(title=1,win=.15,pole=.02,pod=.03)}
MAJW={'indy':2,'lemans':2,'d500':1,'monte':.6,'mm':.7,'targa':.7,'d24':.7,'seb':.7,'bath':.5,'wdc':8,'acf':1,'spa24':.5,'dakar':.5,'pikes':.15,'vand':1,'gb':1}
RW={'w':1,'second':.45,'third':.3,'pole':.2,'fastest_lap':.15}
def pcat(lab,y):
  l=str(lab)
  if re.search(r'чемпион(?!ат)',l,re.I):
    if 'NASCAR' in l: return 'nascar_t'
    if 'Чемпионат США' in l: return 'champ_t'
    if re.search('ралли',l,re.I): return 'wrc_t'
    return 'oth_t'
  if re.search(r'Indianapolis|500-Mile|500 Mile|Инди',l) : return 'indy'
  if re.search(r'Le Mans|Ле-Ман',l): return 'lemans'
  if re.search(r'Daytona 500|Дайтона 500',l): return 'd500'
  if 'NASCAR' in l: return 'nascar'
  if 'Чемпионат США' in l: return 'champ'
  if re.search(r'Чемпионат мира по ралли',l): return 'wrc'
  if re.search(r'Monte|Монте',l): return 'monte'
  if re.search(r'Targa|Тарга|Mille Miglia|Милле|Sebring|Себринг|Daytona|Дайтона|Carrera|Каррера|Tourist Trophy|Турист|24 heures|24 Hours|24 Stunden|24 ore|1000 km|1000 км|12 h|12 час|Nürburgring',l): return 'endur'
  if re.search(r'Rally|Rallye|ралли|Alpine|Alpen|Liège|Safari|Acropolis|RAC',l): return 'rally'
  if re.search(r'Hill|Berg|côte|Подъём|подъём|Pikes|Ventoux|Semmering|Klausen|Mont Ventoux|Course de côte',l): return 'hill'
  if re.search(r'Гран-при|Grand Prix|Gran Premio|Großer Preis|Grand Prize|Vanderbilt|Gordon Bennett|Coppa|Kaiserpreis|Circuit des Ardennes|Paris|Париж|Ardennes',l):
    if (y or 0)>=1950: return 'f1wc' if re.match(r'Гран-при .* года',l) else 'series'
    return 'pregp'
  if re.search(r'IMSA|Trans-Am|Can-Am|DTM|BTCC|ETCC|DRM|ATCC|STW|Touring|туринг',l): return 'series'
  return 'other'
PW={'pregp':1.0,'endur':.7,'rally':.5,'monte':.6,'hill':.15,'series':.12,'other':.3,'indy':2,'lemans':2,'d500':1,'nascar':.12,'champ':.3,'wrc':.6,'f1wc':1}
TW={'nascar_t':3,'champ_t':3,'wrc_t':5,'oth_t':1.5}
EU={'caracciola':3,'rosemeyer':1,'lang':1}  # чемпионат Европы AIACR 1935–1939
def score(i,t):
  f=f'/tmp/wk/{i}.txt'
  R,M=stats(open(f).read()) if os.path.exists(f) else ({},{})
  # protocol tallies
  pc=collections.Counter(); pt=collections.Counter(); seen=set(); ot=set()
  for y,lab,role in O.get(i,[]):
    k=(y,str(lab)[:60],role)
    if k in seen: continue
    seen.add(k)
    c=pcat(lab,y)
    if c.endswith('_t'):
      if c=='oth_t': ot.add(y)
      else: pt[c]+=1
      continue
    if role=='co': continue
    if str(role).startswith('class'): pc[c]+=.1; continue
    pc[c]+=RW.get(role,0)
  s=0; parts={}
  # structured series from wiki vs protocol: take max
  for ser_,w in W.items():
    d=R.get(ser_,{})
    v=d.get('title',0)*w['title']+d.get('win',0)*w['win']+d.get('pole',0)*w['pole']+max(0,d.get('pod',0)-d.get('win',0))*w['pod']
    pkey={'f1':'f1wc','champ':'champ','nascar':'nascar','wrc':'wrc'}.get(ser_)
    pv=pc.get(pkey,0)*PW.get(pkey,0)+pt.get(ser_+'_t',0)*TW.get(ser_+'_t',0) if pkey else 0
    x=v if ser_ in R else min(pv,{'champ':12,'nascar':12}.get(ser_,99))
    if x>0: parts[ser_]=round(x,1)
  # majors: wiki titles field vs protocol
  for k,w in MAJW.items():
    a=M.get(k,0); b=pc.get(k,0) if k in('indy','lemans','d500','monte') else 0
    if k=='lemans': a=max(a,R.get('lemans',{}).get('win',0))
    if k=='wdc' and 'f1' in parts: continue
    v=max(a,b)*w
    if v: parts['m_'+k]=round(v,1)
  if EU.get(i): parts['m_eu']=EU[i]*6
  for c in ('pregp','endur','rally','hill','series','other'):
    if pc.get(c): parts[c]=round(pc[c]*PW[c],1)
  
  if ot: parts['oth_t']=min(len(ot),6)*1.0
  return round(sum(parts.values()),1),parts
if __name__=='__main__':
  for r in T:
    if len(sys.argv)>1 and r[0] not in sys.argv[1:]: continue
    s,p=score(r[0],r[1]); print(f'{r[0]:22}{r[4]:4}{s:7}',p)
