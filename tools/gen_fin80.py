#!/usr/bin/env python3
"""0.80 (ТЗ 8.42): деньги 12 стран — research/0.80/fin/<c>.json -> game/src/js/13c2-fin80-data.js (FIN80).
Курс приводится к последней денежной единице страны (деноминации — множителем), строки без чисел пропускаются."""
import json, os, re
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC=os.path.join(ROOT,'research/0.80/fin'); OUT=os.path.join(ROOT,'game/src/js/13c2-fin80-data.js')
def num(v):
    if isinstance(v,(int,float)): return float(v)
    if isinstance(v,str):
        m=re.findall(r'\d+(?:[.,]\d+)?',v.replace(',','.')) if re.match(r'^\s*[\d.,\s–-]+\s*$',v) else []
        if m: L=[float(x) for x in m]; return sum(L)/len(L)
    return None
def yr(v):
    if isinstance(v,(int,float)): return float(v)
    if isinstance(v,str):
        m=re.match(r'(\d{4})',v)
        if m: return float(m.group(1))+(0.5 if '/' in v else 0)
    return None
OUTD={}
for c in ['us','uk','fr','de','it','se','cz','ru','jp','kr','cn','in']:
    p=os.path.join(SRC,c+'.json')
    if not os.path.exists(p): continue
    d=json.load(open(p,encoding='utf-8')); o={}
    def series(L,ym=False):
        out=[]
        for r in L or []:
            if not isinstance(r,list) or len(r)<2: continue
            if ym and len(r)>=3:
                y=yr(r[0]); m=r[1] if isinstance(r[1],(int,float)) else 0; v=num(r[2])
                if y is None or v is None: continue
                out.append([round(y+(m-1 if m else 0)/12,3),v])
            else:
                y=yr(r[0]); v=num(r[1])
                if y is None or v is None: continue
                out.append([y,v])
        return sorted(out)
    o['y']=series(d.get('yield')); o['d']=series(d.get('disc'),ym=True); o['l']=series(d.get('lend'))
    fx=d.get('fx') or {}; pts=[]
    for st in fx.get('steps') or []:
        y=yr(st.get('y')); to=num(st.get('to'))
        if y is None or to is None: continue
        m=st.get('m') if isinstance(st.get('m'),(int,float)) else 1
        pts.append([round(y+(m-1)/12,3),to,'s',(st.get('what') or '')[:80]])
    for a in fx.get('avg') or []:
        if not isinstance(a,list) or len(a)<2: continue
        y=yr(a[0]); v=num(a[1])
        if y is None or v is None: continue
        pts.append([y+0.5,v,'a',''])
    for b in fx.get('base') or []:
        if not isinstance(b,list) or len(b)<2: continue
        y=yr(b[0]); v=num(b[1])
        if y is None or v is None: continue
        if not any(abs(q[0]-y)<1 for q in pts): pts.append([y,v,'s',''])
    pts.sort(key=lambda q:q[0])
    # деноминации: скачок больше чем в 30 раз вниз — новая единица; прежние значения делим
    for i in range(1,len(pts)):
        r=pts[i][1]/pts[i-1][1] if pts[i-1][1] else 1
        if r<1/30:
            for j in range(i): pts[j][1]=pts[j][1]*r if False else pts[j][1]/round(1/r)
    o['fx']=[[q[0],round(q[1],5),q[2],q[3]] for q in pts] if c!='us' else []
    stk=d.get('stock') or {}
    o['sn']=(stk.get('name') or '')[:60]; o['si']=(stk.get('index') or '')[:40] if isinstance(stk.get('index'),str) else ''
    o['sv']=series(stk.get('v')); o['sc']=[]
    for z in stk.get('closed') or []:
        if isinstance(z,dict) and yr(z.get('y0')):
            y0=yr(z.get('y0'))+((z.get('m0') or 1)-1)/12; y1=yr(z.get('y1')) if yr(z.get('y1')) else y0+0.5
            y1+=((z.get('m1') or 12)-1)/12 if z.get('y1') else 0
            o['sc'].append([round(y0,3),round(y1,3)])
    o['ct']=[[yr(z.get('y0')),yr(z.get('y1')) or 2001,(z.get('what') or '')[:90]] for z in (d.get('ctrl') or []) if isinstance(z,dict) and yr(z.get('y0'))]
    o['ln']=[{'n':(z.get('n') or '')[:70],'c':num(z.get('cup')),'y0':yr(z.get('y0')),'y1':yr(z.get('y1'))} for z in (d.get('loans') or []) if isinstance(z,dict) and num(z.get('cup')) is not None and yr(z.get('y0'))]
    OUTD[c]=o
with open(OUT,'w',encoding='utf-8') as f:
    f.write('/* 0.80 (ТЗ 8.42): деньги стран по годам — research/0.80/fin/, генератор tools/gen_fin80.py. Не править руками.\n   y — доходность госзаймов, %; d — учётная ставка, %; l — ставка по ссудам, %; fx — курс к доллару (s — ступень, a — среднее за год);\n   sv — индекс биржи, sc — закрытия биржи, ct — валютный контроль, ln — настоящие займы. */\n')
    f.write('const FIN80='+json.dumps(OUTD,ensure_ascii=False,separators=(',',':'))+';\n')
for c,o in OUTD.items(): print(c,'y',len(o['y']),'d',len(o['d']),'l',len(o['l']),'fx',len(o['fx']),'sv',len(o['sv']),'ct',len(o['ct']),'ln',len(o['ln']))
