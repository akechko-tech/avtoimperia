#!/usr/bin/env python3
# Задание CI tests83 (0.82): полный прогон run_all.py --frozen в GitHub Actions, шесть частей параллельно.
# Для всех сессий 0.82 — чтобы не гонять полный прогон у себя. Нужен только gh (REST).
#
#   python3 game/test/ci83.py run [ветка] [слова…]   — запустить прогон ветки (по умолчанию — текущей); слова — как у run_all.py
#   python3 game/test/ci83.py report [ветка|номер]   — итог последнего законченного прогона ветки (или прогона по номеру):
#                                                      таблица, красные и хвосты их вывода; код возврата 1, если есть красные
#   python3 game/test/ci83.py status [ветка]         — последние прогоны ветки: идёт / зелёный / красный
#   python3 game/test/ci83.py parts [ветка|номер]    — итоги уже законченных частей и красные, не дожидаясь задания «Итог»
#   python3 game/test/ci83.py merge <папка>          — (для самого задания) свести части в итог
#
# Пуш в wip-0.83 и wip-0.83-* запускает прогон сам, если в ветке есть .github/workflows/tests83.yml (после слияния wip-0.83).
# Ветку без этого файла проверяет запуск вручную: задание берётся из wip-0.83, код — из указанной ветки.
# Итог — в журнале задания «Итог» (его читает report) и в артефакте tests83-report на странице прогона.
import json, os, re, subprocess, sys, time

REPO = 'akechko-tech/avtoimperia'
WF = 'tests83.yml'
MARK = '=== tests83 ==='


def gh(*a, raw=False):
    r = subprocess.run(['gh', 'api'] + list(a), stdout=subprocess.PIPE, stderr=subprocess.PIPE)
    if r.returncode:
        sys.exit('gh api ' + ' '.join(a) + ': ' + r.stderr.decode('utf-8', 'replace')[:400])
    out = r.stdout.decode('utf-8', 'replace')
    return out if raw else (json.loads(out) if out.strip() else {})


def cur_branch():
    return subprocess.run(['git', 'rev-parse', '--abbrev-ref', 'HEAD'], stdout=subprocess.PIPE).stdout.decode().strip()


def runs(branch=None, n=20):
    R = gh('repos/%s/actions/workflows/%s/runs?per_page=%d' % (REPO, WF, n)).get('workflow_runs', [])
    if branch:
        R = [r for r in R if (r.get('display_title') or '').split(' · ')[1:2] == [branch]]
    return R


def cmd_run(a):
    branch = a[0] if a and not a[0].startswith('-') else cur_branch()
    only = ' '.join(a[1:])
    t0 = time.strftime('%Y-%m-%dT%H:%M:%SZ', time.gmtime(time.time() - 5))
    gh('-X', 'POST', 'repos/%s/actions/workflows/%s/dispatches' % (REPO, WF), '-f', 'ref=wip-0.83',
       '-f', 'inputs[branch]=' + branch, '-f', 'inputs[only]=' + only)
    for _ in range(20):
        time.sleep(3)
        R = [r for r in runs(branch, 10) if r['created_at'] >= t0]
        if R:
            print('Прогон %d запущен: %s · ветка %s%s' % (R[0]['id'], R[0]['html_url'], branch, (' · ' + only) if only else ''))
            print('Итог: python3 game/test/ci83.py report %d   (полный прогон — около 25–40 минут)' % R[0]['id'])
            return 0
    print('Запуск отправлен, номер прогона ещё не виден: python3 game/test/ci83.py status ' + branch)
    return 0


def cmd_status(a):
    branch = a[0] if a else cur_branch()
    for r in runs(branch, 30)[:6]:
        st = r['status'] if r['status'] != 'completed' else ('зелёный' if r['conclusion'] == 'success' else r['conclusion'])
        print('%d  %s  %-10s  %s  %s' % (r['id'], r['created_at'], st, r['head_sha'][:7], r.get('display_title')))
    return 0


def cmd_report(a):
    if a and a[0].isdigit():
        r = gh('repos/%s/actions/runs/%s' % (REPO, a[0]))
    else:
        branch = a[0] if a else cur_branch()
        R = [r for r in runs(branch, 30) if r['status'] == 'completed' and r['conclusion'] != 'cancelled']
        if not R:
            print('Законченных прогонов ветки %s нет' % branch); return 2
        r = R[0]
    print('Прогон %d · %s · %s · %s' % (r['id'], r.get('display_title'), r['status'], r.get('conclusion')))
    jobs = gh('repos/%s/actions/runs/%d/jobs?per_page=50' % (REPO, r['id'])).get('jobs', [])
    j = [x for x in jobs if x['name'] == 'Итог']
    if not j or j[0]['status'] != 'completed':
        for x in jobs: print('  %-14s %s %s' % (x['name'], x['status'], x.get('conclusion') or ''))
        print('Итога ещё нет'); return 2
    log = gh('repos/%s/actions/jobs/%d/logs' % (REPO, j[0]['id']), raw=True)
    lines = [re.sub(r'^\S+Z ', '', x) for x in log.split('\n')]
    if MARK in lines:
        i = lines.index(MARK)
        k = lines.index(MARK, i + 1) if MARK in lines[i + 1:] else len(lines)
        print('\n'.join(lines[i + 1:k]))
    else:
        print('В журнале «Итог» нет сводки — части упали до прогона:')
        for x in jobs: print('  %-14s %s' % (x['name'], x.get('conclusion')))
    return 0 if r.get('conclusion') == 'success' else 1


def cmd_parts(a):
    """Итоги частей сразу, не дожидаясь задания «Итог» (оно стоит в общей очереди)."""
    rid = a[0] if a and a[0].isdigit() else str(runs(a[0] if a else cur_branch(), 30)[0]['id'])
    for j in gh('repos/%s/actions/runs/%s/jobs?per_page=50' % (REPO, rid)).get('jobs', []):
        if j['name'] == 'Итог': continue
        if j['status'] != 'completed': print('%s — %s' % (j['name'], j['status'])); continue
        log = [re.sub(r'^\S+Z ', '', x) for x in gh('repos/%s/actions/jobs/%d/logs' % (REPO, j['id']), raw=True).split('\n')]
        for x in log:
            if re.match(r'^(  КРАСНЫЙ|      \|)', x): print(x[:300])
            if x.startswith('Итог:'): print('%s — %s' % (j['name'], x))
    return 0


def cmd_merge(a):
    d = a[0]
    res, missing = [], []
    n = int(os.environ.get('T81_PARTS', '6'))
    for k in range(1, n + 1):
        p = os.path.join(d, 'tests83-part-%d' % k, 'part.json')
        if os.path.exists(p):
            res += json.load(open(p, encoding='utf-8'))
        else:
            missing.append('часть %d' % k)
    parts = ['tests83-part-%d' % k for k in range(1, n + 1)]
    bad = [r for r in res if not r['ok']]
    w = max([len(r['name']) for r in res] + [10])
    L = []
    L.append('Ветка: %s · коммит %s' % (os.environ.get('T81_BRANCH', '?'), os.environ.get('T81_SHA', '?')[:7]))
    L.append('Итог: %d из %d зелёные, %d красных; частей с итогом %d из %d%s' % (
        len(res) - len(bad), len(res), len(bad), len(parts) - len(missing), n,
        (' — без итога: ' + ', '.join(missing)) if missing else ''))
    if bad:
        L.append('Красные: ' + ', '.join(r['name'] for r in bad))
    L.append('')
    L.append('Набор'.ljust(w) + '  Группа   Итог      Сек  Последняя строка')
    for r in sorted(res, key=lambda r: (r['ok'], r['name'])):
        L.append(r['name'].ljust(w) + '  ' + r['group'].ljust(8) + ' ' + ('ok' if r['ok'] else 'КРАСНЫЙ').ljust(8) +
                 ('%5d' % r['sec']) + '  ' + (r['why'] + ': ' if r['why'] else '') + r['last'][:100])
    for r in bad:
        L.append('')
        L.append('--- %s (%s), последние строки ---' % (r['name'], r['why']))
        for sub in os.listdir(d):
            p = os.path.join(d, sub, r['name'] + '.txt')
            if os.path.exists(p):
                tail = open(p, encoding='utf-8', errors='replace').read().rstrip().split('\n')[-30:]
                L += ['  ' + x[:220] for x in tail]
                break
    os.makedirs('report', exist_ok=True)
    open('report/report.txt', 'w', encoding='utf-8').write('\n'.join(L) + '\n')
    open('report/timings81.tsv', 'w', encoding='utf-8').write(
        '# время наборов в CI tests83 (сек) — для деления на части; обновлять из артефакта tests83-report\n' +
        ''.join('%s\t%d\n' % (r['name'], r['sec']) for r in sorted(res, key=lambda r: r['name'])))
    print(MARK)
    print('\n'.join(L))
    print(MARK)
    sm = os.environ.get('GITHUB_STEP_SUMMARY')
    if sm:
        with open(sm, 'a', encoding='utf-8') as f:
            f.write('## tests83: %d из %d зелёные%s\n\n' % (len(res) - len(bad), len(res), (', красные: ' + ', '.join(r['name'] for r in bad)) if bad else ''))
            if missing: f.write('Части без итога: ' + ', '.join(missing) + '\n\n')
            f.write('```\n' + '\n'.join(L[:2 + len(res) + 4]) + '\n```\n')
    return 1 if (bad or missing or not res) else 0


if __name__ == '__main__':
    c, a = (sys.argv[1] if len(sys.argv) > 1 else 'report'), sys.argv[2:]
    sys.exit({'run': cmd_run, 'report': cmd_report, 'status': cmd_status, 'parts': cmd_parts, 'merge': cmd_merge}[c](a))
