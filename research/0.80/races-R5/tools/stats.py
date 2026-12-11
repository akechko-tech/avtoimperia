#!/usr/bin/env python3
"""Сводка для отчёта и state.json: сколько паспортов, сколько с ядром полей, каких полей нет."""
import json, os, collections, time
import r5

def core(p):
    """Ядро паспорта: проводилась, название, дата (хотя бы день старта), трасса или маршрут с длиной, формат, способ зачёта, победитель (если он был)."""
    if p['held'] is False: return True
    if p['held'] is None: return False
    na = set(p.get('not_applicable', []))
    d = p.get('date') or {}
    ok_date = bool(d.get('from')) and len(d['from']) == 10
    v, r = p.get('venue') or {}, p.get('route') or {}
    ok_len = any(isinstance(x, (int, float)) for x in (v.get('dist_km'), v.get('length_km'), v.get('lap_km'), r.get('total_km'), r.get('km_run'))) or isinstance(r.get('total_km'), dict)
    ok_w = bool((p.get('result') or {}).get('winner')) or 'result.winner' in na
    ok_rule = bool((p.get('rules') or {}).get('winner_by')) or 'rules.winner_by' in na
    return bool(p.get('name')) and ok_date and ok_len and bool(p.get('format')) and ok_rule and ok_w

def main():
    P = [json.loads(l) for l in open(os.path.join(r5.OUT, 'passports.jsonl'), encoding='utf-8')]
    st = {'passports': len(P), 'with_source': sum(1 for p in P if p['sources']), 'held_true': sum(1 for p in P if p['held'] is True), 'held_false': sum(1 for p in P if p['held'] is False),
          'held_unknown': sum(1 for p in P if p['held'] is None), 'core_complete_held': sum(1 for p in P if p['held'] is True and core(p)), 'strict_full_held': sum(1 for p in P if p['held'] is True and not p['missing']),
          'with_diff': sum(1 for p in P if p['diff']), 'with_conflict': sum(1 for p in P if p.get('conflict'))}
    miss = collections.Counter()
    for p in P:
        if p['held'] is True:
            for m in p['missing']: miss[m] += 1
    st['missing_among_held'] = dict(miss.most_common())
    bys = collections.OrderedDict()
    for p in P:
        s = bys.setdefault(p['id'], {'n': 0, 'held': 0, 'not_held': 0, 'core': 0, 'date': 0, 'winner': 0})
        s['n'] += 1; s['held'] += p['held'] is True; s['not_held'] += p['held'] is False
        s['core'] += p['held'] is True and core(p); s['date'] += bool((p.get('date') or {}).get('from')); s['winner'] += bool((p.get('result') or {}).get('winner'))
    st['by_series'] = bys
    sp = os.path.join(r5.OUT, 'state.json')
    old = json.load(open(sp, encoding='utf-8')) if os.path.exists(sp) else {}
    old['summary'] = st
    old['updated'] = time.strftime('%Y-%m-%d %H:%M UTC', time.gmtime())
    old['done'] = ['все 235 строк списка R5 имеют паспорт с источником', 'circuits.jsonl: трассы подъёмов и треков по вариантам, маршруты по годам', 'notes.md, not-found.tsv, need-sites.txt']
    old['next'] = ['Монте-Карло 1930–1968: правила, призы и города старта года (Motor Sport, unblog.fr — см. need-sites.txt)', 'подъёмы: даты и время победителей по годам (таблицы Этцродта)',
                   'Дакар: число стартовавших и финишировавших после 1986 года', 'Бруклендс: выбрать настоящую гонку года', 'польские статьи Монте-Карло 1930–1933, 1911, 1912 не запрошены (за 1934–1939 и 1952 их нет)', 'русские названия серий (ru_titles.py) не запрошены для: pb1901, semmering, turbie, alpen, jcc200, pap, tamagawa; у 14 проверенных серий русской статьи нет']
    old['how_to_rebuild'] = 'cd tools && for m in mk_mcrally mk_dakar mk_hill mk_city mk_brit mk_trials mk_more mk_rus; do python3 $m.py; done && python3 build.py && python3 mk_circuits.py && python3 mk_notes.py && python3 stats.py  (сеть не нужна: всё берётся из общего кэша wk и fetched.tsv; новые статьи — строкой в queue.txt и python3 fetchq.py 440)'
    json.dump(old, open(sp, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    print({k: v for k, v in st.items() if k not in ('by_series', 'missing_among_held')})
    print(list(miss.most_common(16)))
    print({k: (v['core'], v['held'], v['n']) for k, v in bys.items()})

if __name__ == '__main__':
    main()
