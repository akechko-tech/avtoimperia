#!/usr/bin/env python3
# 0.81 (8.49 п. 5): главы марок 1930–2000 → game/src/js/43c2-heads81.js. Источник — research/0.81/heads/heads-*.jsonl
# (помощники Sonnet, у каждой строки — ссылка; чего нет — not-found-*.tsv). Порядок важности при совпадении марки:
# eu, world (глава фирмы) → race (руководитель команды). Портреты (0.85): решение автора 14.12.2026 — фото со свободной
# лицензией (игра берёт из статьи только снимки Commons, 21-photos.js), нет его — машина марки (68e-headcar85.js).
import json, os, re
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
D = os.path.join(ROOT, 'research', '0.81', 'heads')
REN = {'АМО (ЗИС/ЗИЛ)': 'АМО'}
rows = {}
for part in ('eu', 'world', 'race'):
    seen = set()
    for ln in open(os.path.join(D, f'heads-{part}.jsonl'), encoding='utf-8'):
        ln = ln.strip()
        if not ln: continue
        o = json.loads(ln); mq = REN.get(o['mq'], o['mq'])
        if mq in rows and mq not in seen: continue   # марка уже есть из более важной части
        seen.add(mq); rows.setdefault(mq, []).append(o)
out = {}
for mq, L in rows.items():
    L.sort(key=lambda o: (o['y0'], o['y1'])); keep = []
    for o in L:
        y0, y1 = max(1930, int(o['y0'])), min(2000, int(o['y1']))
        if keep and y0 <= keep[-1][1]: y0 = keep[-1][1] + 1
        if y0 > y1: continue
        keep.append([y0, y1, o['n'].strip(), (o.get('wiki') or '').strip(), o['role'].strip()[:60]])
    if keep: out[mq] = keep
js = ('/* 0.81 (8.49 п. 5): главы марок 1930–2000 — кто бросает вызов после 1929 года. Собрано tools/gen_heads81.py из\n'
      '   research/0.81/heads/heads-*.jsonl (у строки — источник); руками не править. Фото — только со свободной лицензией (Commons). */\n'
      'const RIVAL_HEADS81=' + json.dumps(out, ensure_ascii=False, separators=(',', ':')) + ';\n'
      '// дописываем к RIVAL_HEADS (43c-heads.js, до 1929 года): та же марка или её псевдоним — продолжение списка\n'
      '{for(const k in RIVAL_HEADS81){let t=k;if(typeof RIVAL_HEADS[t]==="string")t=RIVAL_HEADS[t];const L=Array.isArray(RIVAL_HEADS[t])?RIVAL_HEADS[t]:(RIVAL_HEADS[t]=[]);\n'
      '  RIVAL_HEADS81[k].forEach(r=>{if(!L.some(x=>r[0]<=x[1]&&r[1]>=x[0]))L.push(r);});L.sort((a,b)=>a[0]-b[0]);}}\n'
      '// в промежутке между главами (не нашлось, кто вёл марку) — прежний глава, если ушёл не больше 2 лет назад (и после конца списка, если он заходит за 1929 год; у старых списков до 1929 года — 10, как было); раньше брался\n'
      '// последний в списке — для 1965 года мог выйти глава 1999-го\n'
      'rivalHead=function(mq,y){let L=RIVAL_HEADS[mq];if(typeof L==="string")L=RIVAL_HEADS[L];\n'
      '  if(!L){const k=Object.keys(RIVAL_HEADS).find(k=>String(mq||"").startsWith(k));L=k?RIVAL_HEADS[k]:null;if(typeof L==="string")L=RIVAL_HEADS[L];}\n'
      '  if(!L||!L.length)return null;let r=L.find(x=>y>=x[0]&&y<=x[1]),gap=0;if(!r){if(y<L[0][0])r=L[0][0]<=1929||L[0][0]-y<=1?L[0]:null;else{for(const x of L)if(x[0]<=y)r=x;gap=L.some(x=>x[0]>y);}}\n'
      '  if(!r||y>r[1]+(gap||L[L.length-1][1]>1929?2:10))return null;return {n:r[2],wiki:r[3]||"",role:r[4]||"глава марки"};};\n')
open(os.path.join(ROOT, 'game', 'src', 'js', '43c2-heads81.js'), 'w', encoding='utf-8').write(js)
print('марок', len(out), 'строк', sum(len(v) for v in out.values()))
