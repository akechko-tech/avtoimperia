#!/usr/bin/env python3
"""Поиск упоминаний «выставка + год» в статьях о моделях (страница поиска Википедии через общий wk).
Один запрос на выставку года; страница поиска ложится в общий кэш, разбор — в x_search.py.
Запуск: python3 fetch_search.py <секунд> [площадки через запятую]"""
import sys, time, json, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import lib

Q = {
 'paris': ['{y} Paris Motor Show', 'Paris Motor Show in {y}', '{y} Paris Salon', 'Paris Salon in {y}', '{y} Paris Auto Show', 'Paris Motor Show in October {y}', 'Paris Salon in October {y}', 'Paris Auto Salon in {y}', '{y} Paris Auto Salon', 'Paris Show in {y}', 'Paris Motor Show of {y}', 'Paris Salon of {y}'],
 'london': ['{y} London Motor Show', 'London Motor Show in {y}', '{y} Olympia Motor Show', 'Olympia Motor Show in {y}', '{y} Earls Court Motor Show', 'Earls Court Motor Show in {y}', '{y} British Motor Show', '{y} British International Motor Show', 'London Motor Show in October {y}', 'Olympia Show in {y}', '{y} Olympia Show', 'Motor Show at Olympia in {y}', 'London Motor Show of {y}', '{y} Birmingham Motor Show', '{y} London Motorfair'],
 'ny': ['{y} New York Auto Show', 'New York Auto Show in {y}', '{y} New York Automobile Show', 'New York Automobile Show in {y}', '{y} New York International Auto Show', '{y} New York Motor Show', 'New York Motor Show in {y}', '{y} National Automobile Show', 'New York Auto Show in January {y}', 'New York Auto Show in April {y}', '{y} New York International Automobile Show', 'New York Auto Show of {y}'],
 'chicago': ['{y} Chicago Auto Show', 'Chicago Auto Show in {y}', '{y} Chicago Automobile Show', 'Chicago Automobile Show in {y}', 'Chicago Auto Show in February {y}', 'Chicago Auto Show in January {y}', 'Chicago Auto Show of {y}', '{y} Chicago Motor Show'],
 'berlin': ['{y} Berlin Motor Show', 'Berlin Motor Show in {y}', '{y} Berlin Auto Show', 'Berlin Auto Show in {y}', 'Berlin Motor Show in February {y}', '{y} Berlin International Motor Show', 'Berlin Automobile Show in {y}', '{y} Berlin Automobile Show', 'Berlin Motor Show of {y}', 'Berlin Show in {y}'],
 'milan': ['{y} Milan Motor Show', 'Milan Motor Show in {y}', '{y} Milan Auto Show', 'Milan Auto Show in {y}', 'Milan Show in {y}', '{y} Milan Show', 'Milan Motor Show in April {y}'],
 'turin': ['{y} Turin Motor Show', 'Turin Motor Show in {y}', '{y} Turin Auto Show', 'Turin Auto Show in {y}', 'Turin Show in {y}', '{y} Turin Show', 'Turin Motor Show in November {y}', 'Turin Motor Show of {y}'],
 'frankfurt': ['{y} Frankfurt Motor Show', 'Frankfurt Motor Show in {y}', '{y} Frankfurt Auto Show', 'Frankfurt Auto Show in {y}', 'Frankfurt Motor Show in September {y}', '{y} IAA', 'Frankfurt Show in {y}'],
 'tokyo': ['{y} Tokyo Motor Show', 'Tokyo Motor Show in {y}', '{y} All Japan Motor Show', 'Tokyo Motor Show in October {y}', '{y} Tokyo Auto Show'],
 'rome': ['{y} Rome Motor Show', 'Rome Motor Show in {y}'],
 # авиасалоны
 'air-paris': ['{y} Paris Air Show', 'Paris Air Show in {y}', '{y} Paris Aero Salon', 'Paris Aero Salon in {y}', '{y} Paris Salon', 'Paris Salon in {y}', '{y} Paris Aero Show', 'Paris Aero Show in {y}', 'Paris Air Show of {y}', '{y} Salon de l\'Aéronautique'],
 'air-farnborough': ['{y} Farnborough Air Show', '{y} Farnborough Airshow', 'Farnborough Air Show in {y}', 'Farnborough Airshow in {y}', '{y} SBAC Show', 'SBAC Show in {y}', '{y} SBAC Display', '{y} SBAC show at Farnborough', 'Farnborough in September {y}', '{y} Farnborough show'],
 'air-sbac': ['{y} SBAC Show', 'SBAC Show in {y}', '{y} SBAC Display', 'SBAC Display in {y}', '{y} SBAC show at Hendon', '{y} SBAC show at Radlett', '{y} SBAC show at Hatfield', 'SBAC display at Hendon in {y}'],
 'air-olympia': ['{y} Olympia Aero Show', 'Olympia Aero Show in {y}', '{y} Aero Show at Olympia', 'Aero Show at Olympia in {y}', '{y} Olympia Aero Exhibition', 'Olympia Aero Exhibition in {y}', '{y} International Aero Exhibition', '{y} Aero Exhibition at Olympia', 'Olympia in March {y}', '{y} Olympia Aero and Motor Boat'],
 'air-maks': ['MAKS-{y}', 'MAKS {y}', '{y} MAKS Air Show', 'MAKS Air Show in {y}', 'MAKS airshow in {y}', '{y} MAKS airshow', 'Mosaeroshow'],
 'air-ila': ['ILA {y}', '{y} ILA Berlin', 'ILA Berlin Air Show in {y}', '{y} Hanover Air Show', 'Hanover Air Show in {y}', '{y} Hannover Air Show', 'Hannover Air Show in {y}', '{y} Berlin Air Show'],
}
N = 80
# поиск в местных разделах: (язык, площадка) → обороты
QL = {
 ('fr', 'paris'): ["Salon de Paris {y}", "Salon de l'automobile de Paris {y}", "Salon de Paris de {y}", "Salon de l'automobile {y}", "Salon de l'automobile de {y}", "Salon de Paris en {y}", "Mondial de l'automobile {y}", "Mondial de l'automobile de Paris {y}", "Salon de l'Auto {y}"],
 ('it', 'turin'): ["Salone di Torino del {y}", "Salone dell'automobile di Torino del {y}", "Salone di Torino {y}", "Salone dell'automobile di Torino {y}", "Salone dell'auto di Torino del {y}", "Salone di Torino nel {y}", "Salone dell'Automobile di Torino nel {y}"],
 ('it', 'milan'): ["Salone di Milano del {y}", "Salone dell'automobile di Milano del {y}", "Salone di Milano {y}", "Salone dell'automobile di Milano {y}", "Salone dell'auto di Milano del {y}", "Salone di Milano nel {y}", "Fiera di Milano del {y}"],
 ('it', 'rome'): ["Salone di Roma del {y}", "Salone dell'automobile di Roma del {y}", "Salone di Roma {y}"],
 ('de', 'berlin'): ["Berliner Automobilausstellung {y}", "IAA {y}", "Automobilausstellung in Berlin {y}", "Berliner Automobil-Ausstellung {y}", "IAMA {y}", "Berliner Autosalon {y}", "Automobilausstellung {y}", "Automobil-Ausstellung {y}", "Berliner Automobilausstellung im"],
 ('de', 'frankfurt'): ["IAA {y}", "IAA in Frankfurt {y}", "Internationalen Automobil-Ausstellung {y}", "IAA im Jahr {y}", "Frankfurter IAA {y}", "IAA von {y}", "Automobilausstellung {y}"],
}
# снимки выставки года на Commons: площадка → запрос
QC = {'paris': 'Salon automobile Paris {y}', 'london': 'Motor Show London {y}', 'ny': 'New York Auto Show {y}', 'chicago': 'Chicago Auto Show {y}', 'tokyo': 'Tokyo Motor Show {y}',
      'frankfurt': 'IAA Frankfurt {y}', 'berlin': 'Automobilausstellung Berlin {y}', 'turin': 'Salone automobile Torino {y}', 'milan': 'Salone automobile Milano {y}',
      'air-paris': 'Salon aéronautique Paris {y}', 'air-farnborough': 'Farnborough {y} SBAC', 'air-ila': 'ILA {y}', 'air-maks': 'MAKS {y}'}


def lquery(lang, h, y):
    out = ''
    for p in QL[(lang, h)]:
        nxt = out + (' OR ' if out else '') + '"' + p.format(y=y) + '"'
        if len(nxt) > 295:
            break
        out = nxt
    return out



def query(h, y):
    """Фразы через OR; поиск Википедии принимает не больше 300 знаков — лишние фразы с конца списка отбрасываются."""
    out = ''
    for p in Q[h]:
        nxt = out + (' OR ' if out else '') + '"' + p.format(y=y) + '"'
        if len(nxt) > 295:
            break
        out = nxt
    return out


if __name__ == '__main__':
    limit = float(sys.argv[1]) if len(sys.argv) > 1 else 420
    # очередь: «площадка» или «площадка:с-по» через запятую, в порядке важности
    spec = sys.argv[2].split(',') if len(sys.argv) > 2 else ['paris', 'ny', 'chicago', 'london', 'berlin', 'milan', 'turin', 'frankfurt', 'tokyo', 'rome']
    t0, done, left = time.time(), 0, 0
    rows = lib.game_rows()
    for sp in spec:
        h, _, rng = sp.partition(':')
        a, b = (int(v) for v in rng.split('-')) if rng else (0, 9999)
        for r in rows:
            if r['h'] != h or not a <= int(r['y']) <= b:
                continue
            if lib.search_hits('en', query(h, r['y']), N, net=False) is not None:
                continue
            if time.time() - t0 > limit:
                left += 1
                continue
            hits = lib.search_hits('en', query(h, r['y']), N)
            done += 1
            print(h, r['y'], None if hits is None else len(hits), flush=True)
    print('скачано', done, 'осталось', left)
