#!/usr/bin/env python3
"""Сборка passports.jsonl, not-found.tsv, state.json для списка R3 из кэша wk и ручных данных (manual_*.py).
Сеть не трогает. Запуск: python3 tools/build.py"""
import json, os, sys, time, re
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import common as C, indy, build_indy
try:
    import indy_extra
except ImportError:
    indy_extra = None
try:
    import manual
except ImportError:
    manual = None

def main():
    rows = C.game_rows()
    WL = build_indy.winners_list()
    out = []; nf = []
    extra = {'variant': (indy_extra.variant if indy_extra else (lambda y: None)), 'apply': (indy_extra.apply if indy_extra else (lambda p, y, a, t: None))}
    for row in rows:
        p = None
        if row['id'] == 'indy':
            p = build_indy.build(row, WL, extra)
            C.finish(p)
        elif manual and row['key'] in manual.DATA:
            p = manual.make(row)
        if p is None:
            continue
        out.append(p)
    order = {r['key']: i for i, r in enumerate(rows)}
    out.sort(key=lambda p: (0 if p['game']['major'] else 1, order[p['key']]))
    with open(os.path.join(C.OUT, 'passports.jsonl'), 'w', encoding='utf-8') as f:
        for p in out: f.write(json.dumps(p, ensure_ascii=False) + '\n')
    WHERE = {}
    with open(os.path.join(C.OUT, 'not-found.tsv'), 'w', encoding='utf-8') as f:
        f.write('key\tfield\twhere_searched\n')
        for p in out:
            where = '; '.join(sorted(set(s['url'] for s in p['sources'].values()))) or (p.get('searched') or '')
            for m in p['missing']: f.write('%s\t%s\t%s\n' % (p['key'], m, where))
        done = {p['key'] for p in out}
        for row in rows:
            if row['key'] not in done: f.write('%s\t*\tпаспорт ещё не собран (источники не скачаны или не разобраны)\n' % row['key'])
    full = [p for p in out if p['held'] and not p['missing']]
    st = {'updated': time.strftime('%Y-%m-%d %H:%M:%S'), 'total_in_list': len(rows), 'passports_written': len(out), 'full': len(full),
          'not_held': len([p for p in out if p['held'] is False]),
          'todo_keys': [r['key'] for r in rows if r['key'] not in {p['key'] for p in out}],
          'indy_year_articles_missing': [int(r['year']) for r in rows if r['id'] == 'indy' and indy.cached('en', '%s Indianapolis 500' % r['year']) is None],
          'missing_by_field': {}}
    for p in out:
        for m in p['missing']: st['missing_by_field'][m] = st['missing_by_field'].get(m, 0) + 1
    extra_state = os.path.join(C.OUT, 'state-notes.json')
    if os.path.exists(extra_state): st['notes'] = json.load(open(extra_state, encoding='utf-8'))
    json.dump(st, open(os.path.join(C.OUT, 'state.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    print('passports', len(out), 'full', len(full), 'not_held', st['not_held'], 'todo', len(st['todo_keys']))
    print('missing', sorted(st['missing_by_field'].items(), key=lambda x: -x[1]))

if __name__ == '__main__':
    main()
