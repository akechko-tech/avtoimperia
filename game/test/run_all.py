#!/usr/bin/env python3
# «Прогнать всё» одной командой (ТЗ 0.80, раздел 2). Список наборов — game/test/suites.txt.
#   python3 game/test/run_all.py                 — все наборы, по два сразу, итоговая таблица
#   python3 game/test/run_all.py v77 ui          — только наборы, в имени которых есть одно из слов
#   python3 game/test/run_all.py --group model   — группа: model (node), browser (playwright), sweep (обход разделов)
#   python3 game/test/run_all.py --jobs 1 --list — по одному; только показать список
#   python3 game/test/run_all.py --frozen      — прогон на снимке: исходники и сборка копируются, правки во время прогона его не задевают
#   python3 game/test/run_all.py --shard 2/6   — только вторая из шести частей (0.81, задание CI tests81): наборы делятся
#                                                поровну по времени из game/test/timings81.tsv (нет строки — по пределу t=)
#   python3 game/test/run_all.py --json f.json — итоги наборов ещё и в JSON (для сводки частей в CI)
#   python3 game/test/run_all.py --retry 1     — красный набор ещё раз, по одному (CI tests81; в итоге — «[повтор]»)
# Вывод каждого набора — в game/test/out/<набор>.txt. Код возврата 1, если хоть один набор красный.
# Набор красный, если: код возврата не ноль, вышло время или в выводе есть признак провала (ПРОВАЛ, FAIL, Traceback, «ошибок: N»).
import os, re, subprocess, sys, time
from concurrent.futures import ThreadPoolExecutor
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
OUT = os.path.join(HERE, 'out')
BAD = re.compile(r'(?m)^\s*(?:ПРОВАЛ\b|FAIL\b|НЕ ПРОШЛ)|Traceback \(most recent|(?:Type|Reference|Range|Syntax)Error:|(?<![\w])(?:ОШИБОК|ошибок|провалов)[:\s]+[1-9]|\b[1-9]\d* ошиб(?:ок|ки|ка)\b|ВЫШЛО ВРЕМЯ')

def suites():
    res = []
    group = 'model'
    for ln in open(os.path.join(HERE, 'suites.txt'), encoding='utf-8'):
        ln = ln.split('#')[0].strip()
        if not ln:
            continue
        if ln.startswith('['):
            group = ln.strip('[]').strip()
            continue
        p = ln.split()
        env = dict(x.split('=', 1) for x in p[1:] if '=' in x and not x.startswith('t='))
        t = next((int(x[2:]) for x in p[1:] if x.startswith('t=')), 300)
        t = int(t * float(os.environ.get('AVT_TSCALE_' + group.upper(), os.environ.get('AVT_TSCALE', '1'))))   # 0.81: в CI браузерным наборам — запас времени (без видеокарты 3D идёт медленнее)
        res.append(dict(file=p[0], group=group, timeout=t, env=env, name=p[0].rsplit('.', 1)[0] + (''.join('+' + k + v for k, v in env.items()))))
    return res

def shard(S, k, n):
    """Часть k из n: самые долгие наборы — первыми, каждый — в наименее загруженную часть (вес — прошлое время в CI)."""
    W = {}
    p = os.path.join(HERE, 'timings81.tsv')
    if os.path.exists(p):
        for ln in open(p, encoding='utf-8'):
            x = ln.rstrip('\n').split('\t')
            if len(x) >= 2 and not ln.startswith('#'):
                try: W[x[0]] = float(x[1])
                except ValueError: pass
    w = lambda s: W.get(s['name'], s['timeout'] * 0.4)
    load, part = [0.0] * n, [[] for _ in range(n)]
    for s in sorted(S, key=lambda s: (-w(s), s['name'])):
        i = min(range(n), key=lambda j: (load[j], j))
        load[i] += w(s); part[i].append(s)
    print('Часть %d/%d: %d наборов, ожидаемо ~%d мин на одного' % (k, n, len(part[k - 1]), load[k - 1] / 60), flush=True)
    return [s for s in S if s in part[k - 1]]

def run(s):
    cmd = (['node'] if s['file'].endswith('.js') else [sys.executable]) + [os.path.join(HERE, s['file'])]
    env = dict(os.environ, **s['env'])
    env.setdefault('AVT_OUT', os.path.join(OUT, 'shots'))
    t0 = time.time()
    # 0.81: набор — в своей группе процессов; по времени гасим всю группу. Иначе subprocess.run после kill() ждёт конца
    # вывода, а его держит открытым внук (Chromium из Playwright) — прогон висел до предела задания CI (120 мин).
    p = subprocess.Popen(cmd, cwd=ROOT, env=env, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, start_new_session=True)
    try:
        so, _ = p.communicate(timeout=s['timeout'])
        out, rc = so.decode('utf-8', 'replace'), p.returncode
    except subprocess.TimeoutExpired:
        import signal
        try: os.killpg(p.pid, signal.SIGKILL)
        except Exception: p.kill()
        try: so, _ = p.communicate(timeout=20)
        except Exception: so = b''
        out, rc = (so or b'').decode('utf-8', 'replace') + '\nВЫШЛО ВРЕМЯ: %d с' % s['timeout'], -9
    dt = time.time() - t0
    open(os.path.join(OUT, s['name'] + '.txt'), 'w', encoding='utf-8').write(out)
    lines = [x for x in out.strip().split('\n') if x.strip()]
    last = lines[-1].strip() if lines else ''
    bad = rc != 0 or bool(BAD.search(out))
    why = '' if not bad else ('время' if rc == -9 else 'код %d' % rc if rc != 0 else 'признак провала в выводе')
    return dict(s, ok=not bad, sec=dt, last=last, why=why)

def main():
    a = sys.argv[1:]
    jobs, group, only, show, frozen, part, jout, retry = 2, None, [], False, False, None, None, 0
    i = 0
    while i < len(a):
        if a[i] == '--jobs': jobs = int(a[i + 1]); i += 2
        elif a[i] == '--group': group = a[i + 1]; i += 2
        elif a[i] == '--list': show = True; i += 1
        elif a[i] == '--frozen': frozen = True; i += 1
        elif a[i] == '--shard': part = tuple(int(x) for x in a[i + 1].split('/')); i += 2
        elif a[i] == '--json': jout = a[i + 1]; i += 2
        elif a[i] == '--retry': retry = int(a[i + 1]); i += 2
        else: only.append(a[i]); i += 1
    S = [s for s in suites() if (not group or s['group'] == group) and (not only or any(o in s['name'] for o in only))]
    if part: S = shard(S, *part)
    if show:
        for s in S: print(s['group'].ljust(8), s['name'])
        print(len(S), 'наборов'); return 0
    os.makedirs(OUT, exist_ok=True)
    if frozen:
        # снимок: исходники — во временную папку (SRC читает harness.js), сборка — рядом с настоящей (чтобы открывались её файлы)
        import shutil, tempfile
        d = tempfile.mkdtemp(prefix='avt-src-'); shutil.copytree(os.path.join(ROOT, 'game', 'src', 'js'), os.path.join(d, 'js'))
        run_html = os.path.join(ROOT, 'docs', '_run-%d.html' % os.getpid()); shutil.copyfile(os.path.join(ROOT, 'docs', 'index.html'), run_html)
        os.environ['SRC'] = os.path.join(d, 'js'); os.environ['AVT_GAME'] = run_html
        import atexit; atexit.register(lambda: (os.path.exists(run_html) and os.remove(run_html), shutil.rmtree(d, ignore_errors=True)))
    t0 = time.time()
    print('Прогон: %d наборов, по %d сразу' % (len(S), jobs), flush=True)
    res = []
    with ThreadPoolExecutor(max_workers=jobs) as ex:
        for r in ex.map(run, S):
            res.append(r)
            print(('  ok   ' if r['ok'] else '  КРАСНЫЙ ') + r['name'].ljust(22) + ('%4d с  ' % r['sec']) + r['last'][:90], flush=True)
            if not r['ok'] and retry:   # 0.81: при повторе вывод первой попытки перезаписывается — строки провала в журнал CI
                try:
                    o = open(os.path.join(OUT, r['name'] + '.txt'), encoding='utf-8').read().split('\n')
                    for x in [x for x in o if BAD.search(x)][:4]: print('      | ' + x.strip()[:600], flush=True)
                except Exception: pass
    # 0.81 (CI tests81): красный набор повторяется по одному, без соседа — в CI четыре ядра на два набора, и тяжёлые 3D-наборы
    # рядом друг с другом не успевают (клик или снимок ждут 30 с). Повтор виден в итоге: «ok · повтор» и первая причина.
    for k in range(retry):
        for i, r in enumerate(res):
            if r['ok']: continue
            r2 = run(r); r2['why'] = 'повтор после «%s»' % (r['why'] or 'красный')
            if r2['ok']: r2['last'] = '[повтор] ' + r2['last']
            res[i] = r2
            print(('  ok   ' if r2['ok'] else '  КРАСНЫЙ ') + r2['name'].ljust(22) + ('%4d с  ' % r2['sec']) + '[повтор] ' + r2['last'][:80], flush=True)
    bad = [r for r in res if not r['ok']]
    if jout:
        import json
        json.dump([{k: r[k] for k in ('name', 'group', 'ok', 'sec', 'why', 'last', 'timeout')} for r in res], open(jout, 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
    w = max(len(r['name']) for r in res) if res else 10
    print('\n' + 'Набор'.ljust(w) + '  Группа   Итог      Сек  Последняя строка')
    for r in res:
        print(r['name'].ljust(w) + '  ' + r['group'].ljust(8) + ' ' + ('ok' if r['ok'] else 'КРАСНЫЙ').ljust(8) + ('%5d' % r['sec']) + '  ' + (r['why'] + ': ' if r['why'] else '') + r['last'][:100])
    print('\nИтог: %d из %d зелёные, %d красных, %d мин %02d с' % (len(res) - len(bad), len(res), len(bad), (time.time() - t0) // 60, (time.time() - t0) % 60))
    if bad:
        print('Красные: ' + ', '.join(r['name'] for r in bad))
    return 1 if bad else 0

if __name__ == '__main__':
    sys.exit(main())
