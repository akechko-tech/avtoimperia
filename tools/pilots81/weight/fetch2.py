import json,subprocess,time,os,re,urllib.parse,sys
T=json.load(open('/tmp/gpt/titles2.json'))
def raw(t):
  u='https://en.wikipedia.org/w/index.php?title='+urllib.parse.quote(t.replace(' ','_'))+'&action=raw'
  r=subprocess.run(['curl','-s','-m','30','-A','AvtoimperiaBot/0.1 (game research; akechko-tech)','-w','\n%{http_code}',u],capture_output=True,text=True)
  body,code=r.stdout.rsplit('\n',1); return code,body
for i,t,*_ in T:
  f=f'/tmp/wk2/{i}.txt'
  if os.path.exists(f) and os.path.getsize(f)>500: continue
  cur=t
  for step in range(4):
    code,b=raw(cur); time.sleep(1.2)
    if code=='429': time.sleep(20); continue
    m=re.match(r'#REDIRECT\s*\[\[([^\]#|]+)',b,re.I)
    if m: cur=m.group(1); continue
    if code=='404' or re.search(r'\{\{(disambiguation|hndis|surname)|may refer to',b[:900],re.I):
      if '(racing driver)' not in cur: cur=re.sub(r' \(.*\)$','',cur)+' (racing driver)'; continue
    break
  open(f,'w').write(f'#TITLE {cur} {code}\n'+b)
print('done')
