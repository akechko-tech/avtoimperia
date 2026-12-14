import json,re,sys
sys.path.insert(0,'/home/claude/avtoimperia/research/0.81/lm/tools')
import cand as C, auto2
def load(pri=None):
    out=[]
    for l in open(C.D+'auto.jsonl'):
        j=json.loads(l)
        if pri and j['pri']!=pri: continue
        r=C.R[(j['map'],j['n0'])]
        ov=0
        if j.get('title'): ov=len(auto2.toks(j['n0'])&auto2.toks(j['title']))/max(1,len(auto2.toks(j['n0'])))
        out.append((j,r,ov))
    return out
if __name__=='__main__':
    for j,r,ov in load(int(sys.argv[1])):
        if ov>=0.5:
            y,why,conf=C.cand(j)
            print(j['map'],r['race_years'][:4],'|',j['n0'],'|',j['title'],'|',j['how'],'|',y,conf,why[:70])
