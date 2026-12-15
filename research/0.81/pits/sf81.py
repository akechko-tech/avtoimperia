import json,re,math,subprocess,sys
pit={}
for l in open('/home/claude/avtoimperia/game/src/js/41w-pitloc81.js'):
    m=re.match(r"\s*(\w+):\{sd:-?1,s0:(-?\d+),s1:(-?\d+)",l)
    if m: pit[m.group(1)]=(int(m.group(2)),int(m.group(3)))
RX=re.compile(r'start.?finish|finish|start.?ziel|^ziel|depart',re.I)
for id in sorted(pit):
    try: S=json.load(open('/home/claude/media-wt/media/terrain/%s.sf81.json'%id))
    except Exception: print(id,'нет выгрузки');continue
    D=json.load(open('/home/claude/media-wt/media/terrain/%s.json'%id))
    P=[(p[0]/10,p[1]/10) for p in D['pts']];n=len(P);st=D.get('step',8)
    L=n*st;s0,s1=pit[id];mid=(s0+s1)/2
    C=[]
    for e in S['els']:
        if e['type']!='node':continue
        t=e['tags'];txt=' '.join([t.get('raceway',''),t.get('name',''),t.get('note','')])
        if not RX.search(txt) or 'T13' in txt or 'Supertest' in txt: continue
        x,z=e['xz'][0];bi=min(range(n),key=lambda i:(P[i][0]-x)**2+(P[i][1]-z)**2);d=math.dist(P[bi],(x,z))
        s=bi*st; s=s-L if s>L/2 else s
        C.append((abs(s-mid),d,s,txt.strip()))
    C=[c for c in C if c[1]<40]
    if not C: print(id,'линии нет','mid',mid);continue
    c=min(C);print(id,'s',c[2],'d %.0f'%c[1],'mid',mid,'pit',s0,s1,'|',c[3],'| всего',len(C))
