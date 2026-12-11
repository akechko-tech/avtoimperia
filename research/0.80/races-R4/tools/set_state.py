#!/usr/bin/env python3
"""Ручная часть state.json (что сделано и что дальше); счётчики пишет build.py."""
import json, os, sys, time
HERE = os.path.dirname(os.path.abspath(__file__))
p = os.path.join(HERE, '..', 'state.json')
st = json.load(open(p, encoding='utf-8')) if os.path.exists(p) else {}
sys.path.insert(0, HERE)
import src
left = []
if os.path.exists(os.path.join(HERE, 'queue5.tsv')):
    for l in open(os.path.join(HERE, 'queue5.tsv'), encoding='utf-8'):
        a = l.rstrip('\n').split('\t')
        if len(a) >= 3 and not src.cached(a[1], a[2]):
            left.append(a[2])
st.update({
    'task': 'R4: паспорта гонок на выносливость и дорожных марафонов (232 заезда)',
    'status': 'все 232 паспорта записаны; circuits.jsonl — 49 вариантов; notes.md, not-found.tsv, need-sites.txt готовы',
    'series_done': ['targa', 'lemans', 'spa24', 'mille', 'panam', 'sebring', 'nurb1000', 'segp', 'daytona24', 'acerbo1924', 'acerbo', 'x79977', 'sewinter'],
    'layers': ['de статья года (Renndaten, Klassensieger, Schlussklassement)', 'en статья года', 'статьи серий и трасс (en, it, es, fr)',
               'en статьи сезонов (Grand Prix season — Ачербо и Зимний Гран-при; World Sportscar Championship — очки)', 'ручной слой tools/curated.py'],
    'network': {'tool': 'только research/0.80/tools/wk.py', 'log': 'fetch-log.tsv', 'queues': 'tools/queue1.tsv … queue5.tsv',
                'season_pages_not_fetched_yet': left},
    'next': [
        'докачать статьи сезонов чемпионата мира спортивных машин, если остались (поле rules.points): python3 tools/fetch_queue.py tools/queue5.tsv 450; затем python3 tools/build.py && python3 tools/build_circuits.py && python3 tools/make_notes.py',
        'вид и час старта там, где null (Спа 1924–1929, Дейтона 1966–1970, Нюрбургринг 9 лет, Тарга 1938–1940 и «Джиро», Каррера) — нужны сайты из need-sites.txt',
        'Коппа Ачербо 1939, 1947, 1948 и Каррера 1951: в Википедии только победитель — нужны racingsportscars.com / kolumbus.fi',
        'направление движения по трассам (venue.direction): в карточках en его нет; найдено только для Мадоние (против часовой) и Кристианстада (по часовой)',
        'километраж контрольных пунктов Милле Мильи и этапов Карреры 1951–1954',
    ],
    'state_written': time.strftime('%Y-%m-%dT%H:%M:%S'),
})
json.dump(st, open(p, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print('state ok; season pages left:', len(left))
