#!/usr/bin/env python3
# 0.81, аудит ARC-01 (ChatGPT, 7 декабря: «порядок загрузки — по именам файлов»). Порядок оставлен: сборка склеивает
# game/src/js/*.js по имени в один скрипт, и на этом держатся сотни обёрток. Эта проверка ловит то, что порядок по
# имени может сломать молча (без ошибки в консоли):
#   1) обёртка `{const f0=X;X=function(){…f0…}}` стоит в файле, а файл ПОЗЖЕ присваивает `X=function` без f0 —
#      обёртка выброшена;
#   2) обёртка X стоит раньше, чем X объявлен через const/let/присваивание (не `function X`, которая поднимается
#      на начало скрипта) — f0 пуст или ошибка;
#   3) `function X` объявлена в двух файлах — работает только последняя, первая — мёртвый код; так 0.81 нашла
#      `ser81Name`: правила «Инди» писались как «Правила [object Object] 1952 года». Известные случаи — в KNOWN.
import re, glob, os, sys
from collections import defaultdict
HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(os.path.dirname(HERE), 'src', 'js')
files = sorted(glob.glob(os.path.join(SRC, '*.js')))
B = [os.path.basename(f) for f in files]
TXT = [open(f, encoding='utf-8').read() for f in files]
# Двойные объявления, которые проверены: вторая версия заменяет первую нарочно или первая не вызывается.
KNOWN = {
    'mktAt': 'намеренно: 03h-hist2000 продлевает таблицу рынка до конца партии (было — до 1960)',
    'rivalNews': 'версия 11-events (s,c,g,nv,cur) не вызывается с 0.60; вызывается только rivalNews(s) из 43-season',
    'trialResolve': 'версия 11f-trials ждёт событие с ключом «tr:…», а таких событий игра не создаёт',
    'raceByKey': 'версия 43e-challenges — та же выборка без кэша и ещё ищет гонку вызова; поведение — надмножество',
}
bad = []
ASG = re.compile(r'(?<![\w.$])([A-Za-z_$][\w$]*)\s*=\s*(?:async\s+)?function\b')
ev = defaultdict(list)
for fi, s in enumerate(TXT):
    for m in ASG.finditer(s):
        n = m.group(1)
        if re.search(r'(?:const|let|var)\s+$', s[max(0, m.start() - 12):m.start()]): continue
        back = s[max(0, m.start() - 400):m.start()]
        wrap = bool(re.search(r'=\s*' + re.escape(n) + r'\s*[;,)]', back)) or (n + '.orig') in back
        ev[n].append((fi, 'wrap' if wrap else 'plain'))
decl, vdecl = defaultdict(list), defaultdict(list)
for fi, s in enumerate(TXT):
    for m in re.finditer(r'(?m)^(?:async\s+)?function\s+([A-Za-z_$][\w$]*)\s*\(', s): decl[m.group(1)].append(fi)
    for m in re.finditer(r'(?m)^(?:const|let|var)\s+([A-Za-z_$][\w$]*)\s*=', s): vdecl[m.group(1)].append(fi)
n1 = n2 = 0
for n, L in ev.items():
    for i, (fi, k) in enumerate(L):
        if k == 'plain' and any(x[1] == 'wrap' and x[0] < fi for x in L[:i]):
            n1 += 1; bad.append(f'1) {n}: {B[fi]} присваивает без обёртки и выбрасывает обёртки из ' + ', '.join(B[x[0]] for x in L[:i] if x[1] == 'wrap'))
        if k == 'wrap' and not decl.get(n):
            early = [x for x in vdecl.get(n, []) if x <= fi] + [x[0] for x in L if x[1] == 'plain' and x[0] < fi]
            if not early:
                n2 += 1; bad.append(f'2) {n}: обёртка в {B[fi]} раньше объявления (' + (', '.join(B[x] for x in vdecl.get(n, [])) or 'объявления нет') + ')')
dup = {n: sorted(set(v)) for n, v in decl.items() if len(set(v)) > 1}
n3 = 0
for n, v in sorted(dup.items()):
    if n in KNOWN: print(f'  известно: {n} — {", ".join(B[x] for x in v)}: {KNOWN[n]}'); continue
    n3 += 1; bad.append(f'3) function {n} объявлена в {", ".join(B[x] for x in v)} — работает только последняя')
for n in KNOWN:
    if n not in dup: bad.append(f'KNOWN: {n} больше не объявлена дважды — убрать из списка')
print(f'файлов {len(files)}; присваиваний функций {sum(len(v) for v in ev.values())}; обёрток '
      f'{sum(1 for v in ev.values() for x in v if x[1] == "wrap")}; двойных объявлений {len(dup)} (известных {len(KNOWN)})')
for b in bad: print('ПРОВАЛ', b)
print(f'итог: {"OK" if not bad else "ошибок: " + str(len(bad))}')
sys.exit(1 if bad else 0)
