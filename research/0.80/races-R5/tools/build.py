#!/usr/bin/env python3
"""Сборка passports.jsonl, not-found.tsv и state.json из facts/*.json (ключ → часть паспорта) и списка игры."""
import json, glob, os, time
import r5
MON = ['', 'январь', 'февраль', 'март', 'апрель', 'май', 'июнь', 'июль', 'август', 'сентябрь', 'октябрь', 'ноябрь', 'декабрь']
FIELDS = ['held', 'name', 'date', 'venue', 'route', 'format', 'start', 'schedule', 'rules', 'prizes', 'result', 'weather']
SUB = {'date': ['from', 'to'], 'start': ['type', 'first_time', 'interval'], 'schedule': ['days', 'stages'],
       'rules': ['winner_by', 'formula', 'classes', 'championship', 'points', 'team_scoring'],
       'result': ['winner', 'car', 'time', 'avg_kmh', 'starters', 'classified']}

def empty(v):
    return v is None or v == [] or v == {} or v == ''

def main():
    facts = {}
    for f in sorted(glob.glob(os.path.join(r5.HERE, 'facts', '*.json'))):
        for k, v in json.load(open(f, encoding='utf-8')).items():
            if k in facts:      # позднейший файл дополняет
                for kk, vv in v.items():
                    if not empty(vv):
                        facts[k][kk] = vv
            else:
                facts[k] = v
    games = r5.games()
    rp = os.path.join(r5.HERE, 'ru_titles.json')
    RUT = json.load(open(rp, encoding='utf-8')) if os.path.exists(rp) else {}
    out, nf, stat = [], [], {'total': len(games), 'written': 0, 'with_source': 0, 'full': 0, 'not_held': 0, 'missing_by_field': {}, 'by_series': {}}
    for g in games:
        key = g['key']
        f = facts.get(key, {})
        p = {'key': key, 'id': g['id'], 'year': int(g['year'])}
        for fld in FIELDS:
            p[fld] = f.get(fld)
        gm = int(g['game_month'])              # в списке месяц уже с единицы (январь = 1)
        RU = {'mcrally': 'en:Monte Carlo Rally', 'x51007': 'en:Monte Carlo Rally', 'dakar': 'en:Dakar Rally', 'safari': 'en:Safari Rally', 'peking': 'en:Peking to Paris',
              'nyparis': 'en:1908 New York to Paris Race', 'brooklands': 'en:Brooklands'}
        if g['id'] in RU and isinstance(p['name'], dict) and RUT.get(RU[g['id']], {}).get('ru'):
            t = RUT[RU[g['id']]]['ru']
            p['name']['ru_series'] = t          # название русской статьи о серии (межъязыковая ссылка)
            p['name']['ru_series_url'] = 'https://ru.wikipedia.org/wiki/' + t.replace(' ', '_')
            if g['id'] in ('peking', 'nyparis') and not p['name'].get('ru'): p['name']['ru'] = t
        p['game'] = {'month': gm, 'month_ru': MON[gm], 'km': float(g['km']) if g['km'] else None, 'type': g['type'],
                     'name': g['name'], 'winner': g['winner_in_game'] or None, 'major': g['major'] == '1'}
        dd = f.get('diff', [])
        p['diff'] = [d for d in dd if not ('— верно' in d or 'совпадает' in d)]
        ok = [d for d in dd if '— верно' in d or 'совпадает' in d]
        if ok: p['confirmed'] = ok          # сверено и совпало с игрой — не расхождение
        miss = []
        if p['held'] is False:
            stat['not_held'] += 1
        else:
            for fld in FIELDS:
                v = p[fld]
                if fld == 'held':
                    if v is None: miss.append('held')
                    continue
                if fld in ('venue', 'route'):
                    continue
                if empty(v):
                    miss.append(fld); continue
                for s in SUB.get(fld, []):
                    if isinstance(v, dict) and empty(v.get(s)):
                        miss.append(fld + '.' + s)
            if empty(p['venue']) and empty(p['route']):
                miss.append('venue/route')
            for m in f.get('missing_extra', []):
                if m not in miss: miss.append(m)
            na = set(f.get('not_applicable', []))
            miss = [m for m in miss if m not in na]
        p['missing'] = miss
        if f.get('not_applicable'): p['not_applicable'] = f['not_applicable']
        if f.get('conflict'): p['conflict'] = f['conflict']
        if f.get('notes'): p['notes'] = f['notes']
        p['src'] = f.get('src', {})
        p['sources'] = f.get('sources', {})
        out.append(p)
        stat['written'] += 1
        if p['sources']: stat['with_source'] += 1
        if p['sources'] and not miss: stat['full'] += 1
        for m in miss:
            stat['missing_by_field'][m] = stat['missing_by_field'].get(m, 0) + 1
            nf.append((key, m, f.get('searched', '') or '; '.join(s.get('url', '') for s in p['sources'].values()) or 'ещё не искали'))
        s = stat['by_series'].setdefault(g['id'], {'n': 0, 'src': 0, 'full': 0})
        s['n'] += 1; s['src'] += bool(p['sources']); s['full'] += bool(p['sources'] and not miss)
    with open(os.path.join(r5.OUT, 'passports.jsonl'), 'w', encoding='utf-8') as fo:
        for p in out:
            fo.write(json.dumps(p, ensure_ascii=False) + '\n')
    with open(os.path.join(r5.OUT, 'not-found.tsv'), 'w', encoding='utf-8') as fo:
        fo.write('key\tfield\twhere_searched\n')
        for r in nf:
            fo.write('\t'.join(r) + '\n')
    stat['missing_by_field'] = dict(sorted(stat['missing_by_field'].items(), key=lambda x: -x[1]))
    st = {'updated': time.strftime('%Y-%m-%d %H:%M UTC', time.gmtime()), 'stats': stat}
    sp = os.path.join(r5.OUT, 'state.json')
    old = json.load(open(sp, encoding='utf-8')) if os.path.exists(sp) else {}
    old.update(st)
    json.dump(old, open(sp, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    print('passports', stat['written'], 'with source', stat['with_source'], 'full', stat['full'], 'not held', stat['not_held'])
    print({k: (v['src'], v['n']) for k, v in stat['by_series'].items()})

if __name__ == '__main__':
    main()
