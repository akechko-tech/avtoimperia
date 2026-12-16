import re,json,glob,os
def clean(s):
  s=re.sub(r'<ref[^>]*/>','',s or ''); s=re.sub(r'<ref.*?</ref>','',s,flags=re.S); return s
def num(s):
  s=clean(s); s=re.sub(r'\{\{[^{}]*\}\}','',s)
  m=re.match(r"\s*'*\s*(\d+)",s); return int(m.group(1)) if m else 0
def yl(s): return sorted(set(int(x) for x in re.findall(r'\b(18\d\d|19\d\d|20\d\d)\b',clean(s))))
def yrs(s,cap=2000): return len([y for y in yl(s) if y<=cap])
def span(s):
  s=clean(s); n=0;m=0
  for a,b in re.findall(r'\b(1[89]\d\d|20\d\d)\s*(?:[–-]\s*(1[89]\d\d|20\d\d|present))?',s):
    a=int(a); b=2026 if b=='present' else int(b or a); n+=b-a+1; m+=max(0,min(b,2000)-a+1)
  return (m/n) if n else 1.0
def tmpl(t):
  out=[]
  for m in re.finditer(r'\{\{\s*Infobox ([^|\n}]+?)\s*[|\n]',t,re.I):
    name=m.group(1).strip().lower(); i=m.end(); depth=1; j=i
    while j<len(t) and depth>0:
      if t.startswith('{{',j): depth+=1; j+=2
      elif t.startswith('}}',j): depth-=1; j+=2
      else: j+=1
    body=t[i:j-2]; flat=body
    for _ in range(6): flat=re.sub(r'\{\{(?:(?!\{\{|\}\}).)*\}\}',lambda x:x.group(0).replace('|','¦').replace('{{','⟪').replace('}}','⟫'),flat,flags=re.S)
    flat=re.sub(r'\[\[[^\]]*\]\]',lambda x:x.group(0).replace('|','¦'),flat)
    f={}
    for part in flat.split('|'):
      if '=' in part:
        k,v=part.split('=',1); k=k.strip().lower()
        if re.match(r'^[a-z_0-9 ]+$',k) and k not in f: f[k]=v.replace('¦','|').replace('⟪','{{').replace('⟫','}}').strip()
    out.append((name,f))
  return out
def get(f,*suf):
  for k,v in f.items():
    for s in suf:
      if k==s or k.endswith('_'+s): return v
  return ''
def ser(name,f):
  n=name+' '+get(f,'series')+' '+get(f,'championship')
  if re.search(r'\bf1\b|formula one',n): return 'f1'
  if 'nascar' in n: return 'nascar'
  if 'le mans' in n: return 'lemans'
  if re.search(r'wrc|rally',n): return 'wrc'
  if re.search(r'champ ?car|indycar|\bcart\b|usac|open.?wheel|\baaa\b|\birl\b',n): return 'champ'
  if re.search(r'dtm|btcc|touring|wtcc|etcc|supertouring|\bstw\b|atcc|supercars|v8',n): return 'tour'
  if re.search(r'sportscar|sports car|imsa|\bwsc\b|world championship for makes',n): return 'spc'
  return None
MAJ={'indy':r'Indianapolis 500|Indy 500|500-Mile|500 Mile Sweepstakes','lemans':r'Le Mans','d500':r'Daytona 500','monte':r'Monte.Carlo Rally|Rallye Monte','mm':r'Mille Miglia','targa':r'Targa Florio','d24':r'Daytona 24|24 Hours of Daytona|Rolex 24','seb':r'Sebring','bath':r'Bathurst','wdc':r"World (Drivers'? )?Champion|Formula One World Champion",'acf':r'French Grand Prix|Grand Prix de l.A\.?C\.?F','spa24':r'24 Hours of Spa|Spa 24','dakar':r'Dakar','pikes':r'Pikes Peak','vand':r'Vanderbilt Cup','gb':r'Gordon Bennett'}
def stats(t):
  R={}; mods=tmpl(t)
  for name,f in mods:
    s=ser(name,f)
    if not s: continue
    d=R.setdefault(s,{'title':0,'win':0,'pole':0,'pod':0,'start':0})
    ch=get(f,'championships','titles','champion')
    c=num(ch) if num(ch)<20 else 0
    if yl(ch): c=yrs(ch)
    fr=span(get(f,'years','years_active','active_years'))
    bf=get(f,'best_finish','best finish','best_pos')
    if s=='lemans':
      if re.match(r"\s*'*1st",clean(bf)): d['win']+=(yrs(bf.split('(',1)[1]) if '(' in bf and yl(bf) else round(fr))
      d['cls']=num(get(f,'class_wins'))
    else:
      if not c and re.match(r"\s*'*1st",clean(bf)) : c=max(1,yrs(bf))
      d['title']+=c; d['win']+=num(get(f,'wins','rally_wins','rallywins'))*fr
    d['pole']+=num(get(f,'poles'))*fr; d['pod']+=num(get(f,'podiums'))*fr
    d['start']+=num(get(f,'races','starts','total_races','rallies'))
  M={}
  if mods:
    f=mods[0][1]; top=' '.join(clean(f.get(k,'')) for k in ('titles','title_years','awards'))
    # split into items by <br> or newline or *
    for item in re.split(r'<br\s*/?>|\n|\*',top):
      for k,rx in MAJ.items():
        if re.search(rx,item,re.I): M[k]=M.get(k,0)+(yrs(item) if yl(item) else 1)
  return R,M
if __name__=='__main__':
  import sys
  for i in sys.argv[1:]:
    t=open(f'/tmp/wk/{i}.txt').read(); print(i,stats(t))
