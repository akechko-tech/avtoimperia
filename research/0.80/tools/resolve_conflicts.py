#!/usr/bin/env python3
"""Разбирает споры, которые apply_patches.py записал в поле conflict паспортов, по таблице решений
research/0.80/patches/decisions.tsv (key, field — регулярные выражения; action: keep | take; why).

keep — значение паспорта остаётся; take — ставится значение правки (источник — в sources и src, как у apply_patches).
Строка спора переносится из conflict в resolved вместе с решением. Споры без решения остаются в conflict.

  python3 research/0.80/tools/resolve_conflicts.py            # сухой прогон
  python3 research/0.80/tools/resolve_conflicts.py --write
"""
import json, os, re, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import apply_patches as AP

def main():
    write = '--write' in sys.argv
    pdir = os.path.join(AP.ROOT, 'patches')
    rules = []
    for line in open(os.path.join(pdir, 'decisions.tsv'), encoding='utf-8'):
        if line.startswith('#') or not line.strip(): continue
        k, f, a, why = line.rstrip('\n').split('\t')
        rules.append((re.compile(k), re.compile(f), a, why))
    patches = {}
    for fn, n, pt in AP.load_patches(pdir):
        if '_error' in pt: continue
        patches.setdefault((pt['key'], pt['field']), []).append(pt)
    files, where = AP.load_passports()
    stat = {'keep': 0, 'take': 0, 'open': 0}; touched = set(); left = []
    for fn, rows in files.items():
        for p in rows:
            if not p or not p.get('conflict'): continue
            rest = []
            for c in p['conflict']:
                if not isinstance(c, str) or 'research-0.80' not in c: rest.append(c); continue
                field = c.split(':', 1)[0].strip()
                rule = next((r for r in rules if r[0].fullmatch(p['key']) and r[1].fullmatch(field)), None)
                if not rule: rest.append(c); stat['open'] += 1; left.append(p['key'] + ' — ' + c); continue
                action, why = rule[2], rule[3]
                cand = [pt for pt in patches.get((p['key'], field), []) if ('«%s»' % pt['value']) in c or ('«%s»' % json.dumps(pt['value'], ensure_ascii=False)) in c] or patches.get((p['key'], field), [])
                pt = cand[-1] if cand else None
                if action == 'take':
                    if not pt: rest.append(c); stat['open'] += 1; left.append(p['key'] + ' — нет правки: ' + c); continue
                    node = p; parts = field.split('.')
                    for k in parts[:-1]:
                        if node.get(k) is None: node[k] = {}
                        node = node[k]
                    old = node.get(parts[-1]); node[parts[-1]] = pt['value']
                    sid = AP.source_id(p, pt); p.setdefault('src', {})[field] = sid
                    p.setdefault('resolved', []).append({'field': field, 'took': pt['value'], 'was': old, 'src': pt.get('src'), 'why': why})
                else:
                    p.setdefault('resolved', []).append({'field': field, 'kept': True, 'other': pt['value'] if pt else None, 'src': pt.get('src') if pt else None, 'why': why})
                    if field == 'format' and pt and pt['value'] == 'road':
                        p.setdefault('venue', {})['public_roads'] = True
                        p.setdefault('src', {})['venue.public_roads'] = AP.source_id(p, pt)
                stat[action] += 1; touched.add(fn)
            if rest: p['conflict'] = rest
            else: p.pop('conflict', None)
    print('оставлено значение паспорта: %d, взята правка: %d, без решения: %d' % (stat['keep'], stat['take'], stat['open']))
    for l in left: print('  ' + l[:260])
    if write:
        for fn in touched:
            with open(fn, 'w', encoding='utf-8') as f:
                for p in files[fn]:
                    f.write('\n' if p is None else json.dumps(p, ensure_ascii=False) + '\n')
        print('записано файлов: %d' % len(touched))

if __name__ == '__main__':
    main()
