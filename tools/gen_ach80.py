#!/usr/bin/env python3
"""0.80 (ТЗ 8.9): ступени достижений — кто из марок страны дошёл до того же числа.
research/0.80/ach/milestones.jsonl -> game/src/js/01g-ach80-data.js (ACH80_MS). На одну ступень страны — первая строка
(если строк несколько — остальные идут в alt). Строки после 2000 года и вне сетки ступеней — справочные, в игру не идут."""
import json, os
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC=os.path.join(ROOT,'research/0.80/ach/milestones.jsonl'); OUT=os.path.join(ROOT,'game/src/js/01g-ach80-data.js')
STEPS={'wins':[1,10,50,100],'cars':[1000,10000,100000,1000000,10000000],'motos':[1000,100000,1000000,10000000],'records':[1,5,10],'air':[1,5],'export':[10000,100000,1000000],'share':[25,50],'titles':[1,5]}
rows={}
for ln in open(SRC,encoding='utf-8'):
    ln=ln.strip()
    if not ln: continue
    try: r=json.loads(ln)
    except Exception: continue
    k=r.get('k'); n=r.get('n'); c=r.get('c'); y=r.get('y')
    if k not in STEPS or c is None or not isinstance(y,int) or y>2000: continue
    try: n=int(float(n))
    except Exception: continue
    if n not in STEPS[k]: continue
    key=(c,k,n)
    o={'c':c,'k':k,'n':n,'who':r.get('who',''),'y':y,'story':(r.get('story') or '')[:400],'wiki':r.get('wiki',''),'chk':1 if 'сверить' in (r.get('note') or '') else 0}
    if key in rows:
        if y<rows[key]['y']: o['alt']=rows[key]['who']; rows[key]=o
        else: rows[key].setdefault('alt',o['who'])
    else: rows[key]=o
L=sorted(rows.values(),key=lambda o:(o['c'],o['k'],o['n']))
with open(OUT,'w',encoding='utf-8') as f:
    f.write('/* 0.80 (ТЗ 8.9): ступени достижений по странам — из research/0.80/ach/milestones.jsonl, генератор tools/gen_ach80.py. Не править руками. */\n')
    f.write('const ACH80_STEPS='+json.dumps(STEPS,ensure_ascii=False)+';\n')
    f.write('const ACH80_MS='+json.dumps(L,ensure_ascii=False,separators=(',',':'))+';\n')
print('ступеней:',len(L))
