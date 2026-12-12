import sys,csv,os
D='/home/claude/avtoimperia/research/0.81/lm/'
R={(r['map'],r['lm_n0']):r for r in csv.DictReader(open(D+'landmarks.tsv'),delimiter='\t')}
H='map\twikidata\tlm_n0\tyear_built\tyear_site\twhat\tsrc\tconf\tnote\n'
if not os.path.exists(D+'years.tsv'): open(D+'years.tsv','w').write(H)
have=set()
for ln in open(D+'years.tsv').read().split('\n')[1:]:
    p=ln.split('\t')
    if len(p)>2: have.add((p[0],p[2]))
f=open(D+'years.tsv','a')
for ln in sys.stdin:
    ln=ln.rstrip('\n')
    if not ln.strip(): continue
    p=[x.strip() for x in ln.split('|')]
    p+=['']*(8-len(p))
    m,n,yb,ys,what,src,conf,note=p[:8]
    if (m,n) not in R: print('UNKNOWN',m,n); continue
    if (m,n) in have: print('DUP',m,n); continue
    f.write('\t'.join([m,R[(m,n)]['wikidata'],n,yb,ys,what,src,conf,note])+'\n'); have.add((m,n))
