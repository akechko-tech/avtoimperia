#!/usr/bin/env python3
"""Вливает правки из research/0.80/patches/*.jsonl в паспорта гонок
research/0.80/races-*/passports.jsonl.

Правка — одна строка JSON на одно поле:
  {"key": "semmering-1910", "field": "format", "value": "hillclimb",
   "src": "https://… | rule:…", "conf": "high|medium|rule",
   "batch": "16", "note": "…"}

Правила:
  * пустое поле (null, "", [], {}) — заполняется; источник пишется в
    sources (новый номер X1, X2 …) и в src[field]; поле убирается из missing;
  * то же значение — «совпало», паспорт не меняется;
  * другое значение — «спорит»: стоящее НЕ перезаписывается, в список
    conflict паспорта добавляется строка с обоими значениями и источником;
  * ключа нет в паспортах или путь ведёт не в словарь — ошибка в отчёте.

Запуск из корня репозитория:
  python3 research/0.80/tools/apply_patches.py            # сухой прогон, отчёт на экран
  python3 research/0.80/tools/apply_patches.py --write    # записать паспорта и отчёт
Отчёт при --write — research/0.80/patches/report.md.
"""
import argparse
import glob
import json
import os
import sys
from collections import Counter, defaultdict

ROOT = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
TOP = {'held', 'name', 'date', 'venue', 'route', 'format', 'start', 'schedule',
       'rules', 'prizes', 'result', 'weather', 'weather_orig'}
CONF = {'high', 'medium', 'rule'}


def empty(v):
    return v is None or v == '' or v == [] or v == {}


def norm(v):
    if isinstance(v, str):
        return ' '.join(v.replace(' ', ' ').strip().lower().split())
    return v


def same(a, b):
    if isinstance(a, bool) or isinstance(b, bool):
        return a == b
    if isinstance(a, (int, float)) and isinstance(b, (int, float)):
        return abs(a - b) <= max(0.005 * max(abs(a), abs(b)), 0.01)
    if isinstance(a, str) and isinstance(b, (int, float)) or isinstance(b, str) and isinstance(a, (int, float)):
        try:
            return same(float(str(a).replace(',', '.')), float(str(b).replace(',', '.')))
        except ValueError:
            return False
    return norm(a) == norm(b)


def load_passports():
    files = {}
    where = {}
    for fn in sorted(glob.glob(os.path.join(ROOT, 'races-*', 'passports.jsonl'))):
        rows = []
        with open(fn, encoding='utf-8') as f:
            for line in f:
                line = line.rstrip('\n')
                if not line.strip():
                    rows.append(None)
                    continue
                p = json.loads(line)
                where[p['key']] = (fn, len(rows))
                rows.append(p)
        files[fn] = rows
    return files, where


def load_patches(pdir):
    out = []
    for fn in sorted(glob.glob(os.path.join(pdir, '*.jsonl'))):
        with open(fn, encoding='utf-8') as f:
            for n, line in enumerate(f, 1):
                if not line.strip():
                    continue
                try:
                    out.append((os.path.basename(fn), n, json.loads(line)))
                except json.JSONDecodeError as e:
                    out.append((os.path.basename(fn), n, {'_error': str(e)}))
    return out


def source_id(p, patch):
    src = patch.get('src') or ''
    sources = p.setdefault('sources', {}) or {}
    p['sources'] = sources
    for sid, s in sources.items():
        if not isinstance(s, dict):
            continue
        if src.startswith('rule:') and s.get('rule') == src[5:].strip():
            return sid
        if not src.startswith('rule:') and s.get('url') == src:
            return sid
    n = 1 + sum(1 for k in sources if str(k).startswith('X'))
    sid = 'X%d' % n
    while sid in sources:
        n += 1
        sid = 'X%d' % n
    if src.startswith('rule:'):
        sources[sid] = {'rule': src[5:].strip(), 'via': 'research-0.80', 'batch': patch.get('batch')}
    else:
        sources[sid] = {'url': src, 'via': 'research-0.80', 'batch': patch.get('batch'), 'conf': patch.get('conf')}
    return sid


def apply_one(p, patch):
    field = patch['field']
    parts = field.split('.')
    node = p
    for k in parts[:-1]:
        if node.get(k) is None:
            node[k] = {}
        node = node[k]
        if not isinstance(node, dict):
            return 'error', 'путь %s ведёт не в словарь' % field
    last = parts[-1]
    cur = node.get(last)
    val = patch['value']
    if empty(cur):
        node[last] = val
        sid = source_id(p, patch)
        src = p.get('src')
        if not isinstance(src, dict):
            src = {}
            p['src'] = src
        src[field] = sid
        miss = p.get('missing')
        if isinstance(miss, list):
            p['missing'] = [m for m in miss if m != field and not m.startswith(field + '.')]
        return 'filled', None
    if same(cur, val):
        return 'same', None
    # спор уже разобран чатом разработки (resolve_conflicts.py, поле resolved): заново не поднимается
    for r in p.get('resolved') or []:
        if isinstance(r, dict) and r.get('field') == field and (same(r.get('other'), val) if r.get('kept') else same(r.get('was'), val) or same(r.get('took'), val)):
            return 'same', None
    line = '%s: стоит «%s» / research-0.80, пачка %s: «%s» (%s)' % (
        field, json.dumps(cur, ensure_ascii=False) if not isinstance(cur, str) else cur,
        patch.get('batch'), json.dumps(val, ensure_ascii=False) if not isinstance(val, str) else val,
        patch.get('src'))
    conf = p.get('conflict')
    if not isinstance(conf, list):
        conf = [] if conf in (None, '') else [conf]
        p['conflict'] = conf
    if line not in conf:
        conf.append(line)
    return 'conflict', line


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('--write', action='store_true', help='записать паспорта и отчёт')
    ap.add_argument('--patches', default=os.path.join(ROOT, 'patches'))
    ap.add_argument('--report', default=None, help='куда писать отчёт (по умолчанию patches/report.md при --write)')
    a = ap.parse_args()

    files, where = load_passports()
    patches = load_patches(a.patches)
    stat = Counter()
    by_file = defaultdict(Counter)
    conflicts, errors = [], []
    touched = set()
    for pf, n, patch in patches:
        if '_error' in patch:
            stat['error'] += 1
            errors.append('%s:%d — не JSON: %s' % (pf, n, patch['_error']))
            continue
        miss = [k for k in ('key', 'field', 'value', 'src', 'conf') if k not in patch]
        if miss:
            stat['error'] += 1
            errors.append('%s:%d — нет полей %s' % (pf, n, ', '.join(miss)))
            continue
        if patch['conf'] not in CONF:
            stat['error'] += 1
            errors.append('%s:%d — conf «%s» не из %s' % (pf, n, patch['conf'], sorted(CONF)))
            continue
        if patch['field'].split('.')[0] not in TOP:
            stat['error'] += 1
            errors.append('%s:%d — поле %s нельзя править правкой' % (pf, n, patch['field']))
            continue
        if patch['key'] not in where:
            stat['error'] += 1
            errors.append('%s:%d — нет паспорта %s' % (pf, n, patch['key']))
            continue
        fn, i = where[patch['key']]
        res, msg = apply_one(files[fn][i], patch)
        stat[res] += 1
        by_file[pf][res] += 1
        if res == 'conflict':
            conflicts.append('%s — %s' % (patch['key'], msg))
        elif res == 'error':
            errors.append('%s:%d — %s: %s' % (pf, n, patch['key'], msg))
        if res in ('filled', 'conflict'):
            touched.add(fn)

    lines = ['# Отчёт apply_patches.py', '',
             'Правок: %d. Заполнено: %d. Совпало: %d. Спорит: %d. Ошибок: %d.' % (
                 len(patches), stat['filled'], stat['same'], stat['conflict'], stat['error']), '',
             '| Файл правок | заполнено | совпало | спорит | ошибок |', '|---|---|---|---|---|']
    for pf in sorted(by_file):
        c = by_file[pf]
        lines.append('| %s | %d | %d | %d | %d |' % (pf, c['filled'], c['same'], c['conflict'], c['error']))
    if conflicts:
        lines += ['', '## Спорит с тем, что уже стоит (не перезаписано, записано в conflict паспорта)', '']
        lines += ['- ' + c for c in conflicts]
    if errors:
        lines += ['', '## Ошибки', ''] + ['- ' + e for e in errors]
    report = '\n'.join(lines) + '\n'

    if a.write:
        for fn in sorted(touched):
            with open(fn, 'w', encoding='utf-8') as f:
                for p in files[fn]:
                    f.write(('' if p is None else json.dumps(p, ensure_ascii=False)) + '\n')
        rp = a.report or os.path.join(a.patches, 'report.md')
        with open(rp, 'w', encoding='utf-8') as f:
            f.write(report)
        print('записано: %d файлов паспортов, отчёт — %s' % (len(touched), rp))
    elif a.report:
        with open(a.report, 'w', encoding='utf-8') as f:
            f.write(report)
    print(report)
    return 1 if stat['error'] else 0


if __name__ == '__main__':
    sys.exit(main())
