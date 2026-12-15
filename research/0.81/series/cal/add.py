import sys
# usage: add.py  reads stdin lines "series|year|round|date|circuit|layout|notes|url" ; blanks for other cols
out=open('/home/claude/avtoimperia/research/0.81/series/cal/cal_su_cs_sa_rally.tsv','a')
for l in sys.stdin:
    l=l.rstrip('\n')
    if not l.strip(): continue
    s,y,r,d,c,lay,n,u=l.split('|')
    out.write('\t'.join([s,y,r,d,c,lay,'','','','','','',n,u])+'\n')
