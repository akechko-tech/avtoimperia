import json,re,csv,sys
D='/home/claude/avtoimperia/research/0.81/lm/'
R={(r['map'],r['lm_n0']):r for r in csv.DictReader(open(D+'landmarks.tsv'),delimiter='\t')}
YR=re.compile(r'(?<!\d)(1[0-9]{3}|20[0-2][0-9])(?!\d)')
CE={'I':1,'II':2,'III':3,'IV':4,'V':5,'VI':6,'VII':7,'VIII':8,'IX':9,'X':10,'XI':11,'XII':12,'XIII':13,'XIV':14,'XV':15,'XVI':16,'XVII':17,'XVIII':18,'XIX':19,'XX':20}
def cand(j):
    b=j.get('box') or []
    good=[x for x in b if re.search(r'complet|^fin|built|consecr|open|inaug|dedic|bau|année|anno|costruzione|erbaut|ouverture',x[0],re.I)]
    yrs=[x[1] for x in (good or b) if isinstance(x[1],int)]
    if yrs: return max(yrs),'infobox:'+';'.join('%s=%s'%(x[0],x[1]) for x in (good or b))[:80],'high'
    for x in b:
        if isinstance(x[1],str):
            c=CE.get(x[1][2:]); 
            if c: return c*100-50,'infobox century '+x[1],'medium'
    L=j.get('lead') or ''
    m=re.search(r'(?:built|constructed|erected|completed|consecrated|dedicated|opened|construit|bâti|édifi|érigé|consacr|inaugur|erbaut|errichtet|geweiht|eingeweiht|fertiggestellt|costruit|edificat|consacrat|inaugurat|построен|освящ|основан|возведён|построена|открыт)[^.]{0,80}?(1[0-9]{3}|20[0-2][0-9])',L,re.I) or re.search(r'(?:en|in|im|nel|в)\s+(1[0-9]{3})',L)
    if m: return int(m.group(1)),'lead: '+L[max(0,m.start()-30):m.end()+20].replace('\t',' '),'medium'
    c=re.search(r'(\d{1,2})(?:th|e|º|\.)?[ -]century|(?:XI{0,3}|XVI{0,3}|XIV|XIX|XX?|IX|VI{0,3}|IV)(?:e|th)? siècle|\b(I?[XV]+)e siècle',L)
    return None,'',''
if __name__=='__main__':
    for l in open(D+'auto.jsonl'):
        j=json.loads(l)
        if not j.get('title'): continue
        r=R[(j['map'],j['n0'])]; first=int(r['race_years'][:4])
        y,why,conf=cand(j)
        print('\t'.join(map(str,[j['map'],first,j['n0'],j['title'],j['how'],y,conf,why])))
