#!/usr/bin/env python3
"""Ручные таблицы R1 (каждая — со ссылкой на источник) и вспомогательные функции сборки."""
import json, os, re, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import pages, parse

NEXT = 'см. notes.md, раздел «Что осталось»'

# Ссылки в карточках и календарях → ключ трассы (название статьи en о трассе)
CIRCUIT_KEY = {}
_ALIASES = {
    'Circuit de Monaco': ['Monte Carlo', 'Monaco'],
    'Monza Circuit': ['Autodromo Nazionale di Monza', 'Autodromo Nazionale Monza', 'Monza'],
    'Silverstone Circuit': ['Silverstone'],
    'Nürburgring': ['Nürburgring Nordschleife', 'Nordschleife', 'Südschleife', 'Nürburgring Südschleife'],
    'Circuit de Spa-Francorchamps': ['Spa-Francorchamps'],
    'Hockenheimring': ['Hockenheim'],
    'Brands Hatch': [],
    'Circuit Paul Ricard': ['Paul Ricard Circuit', 'Paul Ricard'],
    'Suzuka Circuit': ['Suzuka', 'Suzuka International Racing Course'],
    'Interlagos Circuit': ['Autódromo de Interlagos', 'Autódromo José Carlos Pace', 'Interlagos', 'São Paulo'],
    'Autódromo Internacional Nelson Piquet': ['Jacarepaguá', 'Autódromo de Jacarepaguá', 'Jacarepaguá Circuit', 'Autódromo Internacional do Rio de Janeiro'],
    'Circuit Zolder': ['Zolder', 'Circuit Zolder'],
    'Watkins Glen International': ['Watkins Glen Grand Prix Race Course', 'Watkins Glen'],
    'Reims-Gueux': ['Reims', 'Circuit de Reims-Gueux'],
    'Circuit de Nevers Magny-Cours': ['Magny-Cours', 'Circuit de Magny-Cours'],
    'Dijon-Prenois': ['Circuit de Dijon-Prenois'],
    'Circuit Zandvoort': ['Circuit Park Zandvoort', 'Zandvoort'],
    'Autódromo Oscar y Juan Gálvez': ['Autódromo Oscar Alfredo Gálvez', 'Autódromo Juan y Oscar Gálvez', 'Autódromo Juan y Oscar Alfredo Gálvez', 'Autódromo de Buenos Aires', 'Buenos Aires'],
    'Fuji Speedway': ['Fuji'],
    'Rouen-Les-Essarts': ['Rouen'],
    'Circuit de Charade': ['Charade Circuit', 'Charade', 'Clermont-Ferrand'],
    'Aintree Motor Racing Circuit': ['Aintree Circuit', 'Aintree'],
    'Circuit Bremgarten': ['Bremgarten Circuit', 'Bremgarten'],
    'Nivelles-Baulers': [],
    'Pedralbes Circuit': ['Pedralbes'],
    'Circuito da Boavista': ['Boavista'],
    'Circuito de Monsanto': ['Monsanto', 'Monsanto Park Circuit'],
    'Ain-Diab Circuit': ['Ain-Diab'],
    'AVUS': [],
    'Sebring International Raceway': ['Sebring'],
    'Riverside International Raceway': ['Riverside'],
    'Bugatti Circuit': ['Circuit de la Sarthe', 'Bugatti Circuit', 'Le Mans Bugatti', 'Circuit Bugatti'],
    'Imola Circuit': ['Autodromo Enzo e Dino Ferrari', 'Autodromo Dino Ferrari', 'Imola', 'Autodromo Internazionale Enzo e Dino Ferrari'],
}
for k, al in _ALIASES.items():
    CIRCUIT_KEY[k] = k
    for a in al:
        CIRCUIT_KEY[a] = k

COUNTRY = {'United Kingdom': 'GB', 'Italy': 'IT', 'France': 'FR', 'Germany': 'DE', 'Monaco': 'MC', 'Belgium': 'BE', 'United States': 'US', 'Japan': 'JP', 'Brazil': 'BR',
           'Netherlands': 'NL', 'West Germany': 'DE', 'Argentina': 'AR', 'Switzerland': 'CH', 'Portugal': 'PT', 'Spain': 'ES', 'Morocco': 'MA'}

GAME_TRACK = {'monaco': 'Circuit de Monaco', 'monza': 'Monza Circuit', 'nurb': 'Nürburgring'}
# Победители, записанные в игре (русские имена из races-R1.tsv) → имя латиницей для сверки
GAME_WINNERS = {'argp-1953': 'Alberto Ascari', 'brgp-1973': 'Emerson Fittipaldi', 'jpgp-1976': 'Mario Andretti'}


def points_src():
    x, s = pages.get('en', 'List of Formula One World Championship points scoring systems')
    return s


def points(year):
    """Схема очков по таблице статьи «List of Formula One points systems» (en). best — сколько лучших результатов шло в зачёт гонщиков."""
    if year <= 1959:
        p = '8-6-4-3-2, +1 за лучший круг'
    elif year == 1960:
        p = '8-6-4-3-2-1'
    elif year == 1961:
        p = '9-6-4-3-2-1 (зачёт гонщиков); 8-6-4-3-2-1 (зачёт конструкторов)'
    elif year <= 1990:
        p = '9-6-4-3-2-1'
    else:
        p = '10-6-4-3-2-1'
    best = {1950: '4 лучших', 1951: '4 лучших', 1952: '4 лучших', 1953: '4 лучших', 1954: '5 лучших', 1955: '5 лучших', 1956: '5 лучших', 1957: '5 лучших',
            1958: '6 лучших', 1959: '5 лучших', 1960: '6 лучших', 1961: '5 лучших', 1962: '5 лучших', 1963: '6 лучших', 1964: '6 лучших', 1965: '6 лучших',
            1966: '5 лучших', 1967: '9 (5 из первых 6 гонок и 4 из последних 5)', 1968: '10 (по 5 из первых и последних 6)',
            1969: '9 (5 из первых 6 и 4 из последних 5)', 1970: '11 (6 из первых 7 и 5 из последних 6)', 1971: '9 (5 из первых 6 и 4 из последних 5)',
            1972: '10 (по 5 из первых и последних 6)', 1973: '13 (7 из первых 8 и 6 из последних 7)', 1974: '13 (7 из первых 8 и 6 из последних 7)',
            1975: '12 (по 6 из первых и последних 7)', 1976: '14 (по 7 из первых и последних 8)', 1977: '15 (8 из первых 9 и 7 из последних 8)',
            1978: '14 (по 7 из первых и последних 8)', 1979: '8 (4 из первых 7 и 4 из последних 8)', 1980: '10 (по 5 из первых и последних 7)', 1981: '10 лучших'}
    if 1982 <= year <= 1990:
        b = '11 лучших'
    elif year >= 1991:
        b = 'все гонки'
    else:
        b = best[year]
    if year <= 1957:
        team = None
        tn = 'зачёта конструкторов нет (введён в 1958 году)'
    elif year <= 1978:
        team = 'зачёт конструкторов: очки лучшей машины марки в гонке; лучшие результаты — как у гонщиков' + ('; очко за лучший круг марке не шло' if year <= 1959 else '')
        tn = None
    elif year <= 1990:
        team = 'зачёт конструкторов: в зачёт идут все гонки (правило «только лучшая машина марки» действовало до 1979 года)'
        tn = None
    else:
        team = 'зачёт конструкторов: все гонки'
        tn = None
    notes = []
    if tn:
        notes.append(tn)
    if year <= 1957:
        notes.append('очки за общую машину делились между гонщиками поровну')
    if 1954 <= year <= 1959:
        notes.append('очко за лучший круг делилось между показавшими одинаковое время')
    if year >= 1958 and year <= 1960:
        notes.append('с 1958 года очки за общую машину не начислялись')
    return {'points': p, 'best': b, 'team': team, 'notes': '; '.join(notes) or None}


def champ_name(year, lead='', stext=''):
    """Название чемпионата — как оно названо во вводной фразе статьи о гонке, иначе во вводной части статьи сезона."""
    dr = r"%d (?:FIA )?(?:Formula One World Championship|World Championship of (?:F1 |Formula One )?Drivers|World Championship for Drivers|World Drivers' Championship)" % year
    cup = r'%d International Cup for (?:F1|Formula One|Formula 1) (?:Manufacturers|Constructors)' % year
    for src in (lead, parse.clean(stext[:6000]) if stext else ''):
        a = re.search(dr, src)
        b = re.search(cup, src)
        if a or b:
            return ' and '.join(x.group(0) for x in (a, b) if x)
    return None


def direction(ck, year, d):
    if ck == 'Autódromo Oscar y Juan Gálvez':
        return 'anti-clockwise' if year == 1954 else 'clockwise'
    d = d.lower()
    if 'figure of eight' in d:
        return 'figure-of-eight (part clockwise, part anti-clockwise)'
    return 'anti-clockwise' if d.startswith('anti') else ('clockwise' if d.startswith('clock') else d)


def load_circuits():
    """Трассы: из списка «List of Formula One circuits» (направление, страна, место) и circuits.jsonl (варианты), если он уже собран."""
    out = {}
    x, s = pages.get('en', 'List of Formula One circuits') if pages.cached('en', 'List of Formula One circuits') else ('', None)
    if x:
        tb = [t for t in parse.tables(x) if len(t[1]) > 50][0][1]
        for r in tb[1:]:
            c = [parse.clean(v) for v in r]
            if len(c) < 11:
                continue
            link = re.findall(r'\[\[([^\]|#]+)', r[0])[0]
            k = CIRCUIT_KEY.get(link)
            if link == 'Circuit de la Sarthe':
                k = 'Bugatti Circuit'
            if not k:
                continue
            f = re.findall(r'\[\[File:([^|\]]+)', r[1])
            ln = re.search(r'([\d.]+) km', c[6])
            out[k] = {'key': k, 'list_name': c[0].strip(' *†'), 'direction': c[3], 'place': c[4], 'country': c[5], 'country_code': COUNTRY.get(c[5]),
                      'type': c[2], 'last_len_km': float(ln.group(1)) if ln else None, 'turns_last': c[7], 'map_last': 'File:' + f[0].replace('_', ' ') if f else None,
                      'list_src': s, 'layouts': [], 'src': None}
    p = os.path.join(pages.ROOT, 'circuits.jsonl')
    if os.path.exists(p):
        for l in open(p, encoding='utf-8'):
            d = json.loads(l)
            k = d.get('key')
            if k in out:
                out[k]['layouts'].append(d)
                out[k]['src'] = d['sources'][0] if d.get('sources') else None
    return out


def layout_for(c, year, lap_km, key=None):
    """Вариант схемы трассы для заезда: строка circuits.jsonl, в чьём списке races есть этот заезд."""
    for L in c.get('layouts', []):
        if key and key in (L.get('races') or []):
            return {'variant': L['variant'], 'lap_km': L.get('lap_km'), 'sure': True, 'derived': bool(L.get('derived'))}
    return None


def _formula_src():
    t = 'History of Formula One regulations'
    if pages.cached('en', t):
        return pages.get('en', t)[1]
    return None


# Объём моторов и вес по годам — своими словами по статье «History of Formula One regulations» (en).
def _fy():
    d = {}
    for y in (1950, 1951, 1952, 1953):
        d[y] = 'до 1500 см³ с нагнетателем или до 4500 см³ без наддува; веса без ограничений'
    for y in range(1954, 1961):
        d[y] = 'до 750 см³ с нагнетателем или до 2500 см³ без наддува; веса без ограничений' + ('; с 1958 года — только товарный бензин' if y >= 1958 else '')
    for y in range(1961, 1966):
        d[y] = '1300–1500 см³ без наддува; минимальный вес 450 кг'
    w = {1966: 500, 1967: 500, 1968: 500, 1969: 500, 1970: 530, 1971: 530, 1972: 550}
    for y in range(1966, 1986):
        s = '1500 см³ с наддувом или 3000 см³ без наддува (правило 1966 года; до 1986 года статья о регламенте изменений объёма не называет)'
        if y in w:
            s += '; минимальный вес %d кг' % w[y]
        elif 1973 <= y <= 1981:
            s += '; минимальный вес 575 кг'
        elif y == 1982:
            s += '; минимальный вес 580 кг'
        elif y >= 1983:
            s += '; минимальный вес 540 кг'
        if y >= 1971:
            s += '; с 1971 года дистанция гонки — меньше 200 миль (320 км)'
        if y in (1984, 1985):
            s += '; дозаправки в гонке запрещены, топлива не больше 220 л'
        d[y] = s
    d[1986] = 'только 1500 см³ с наддувом (моторы без наддува запрещены); топлива не больше 195 л на гонку'
    d[1987] = '1500 см³ с наддувом (давление не выше 4,0 бар) или до 3500 см³ без наддува (без лимита топлива); минимальный вес 500 кг'
    d[1988] = '1500 см³ с наддувом (давление не выше 2,5 бар, топлива не больше 150 л) или до 3500 см³ без наддува; минимальный вес 540 кг'
    for y in range(1989, 1995):
        d[y] = 'только без наддува, 3500 см³, от 8 до 12 цилиндров' + ('; с 1994 года снова разрешены дозаправки' if y == 1994 else '')
    for y in range(1995, 2000):
        d[y] = 'без наддува, объём снижен с 3500 до 3000 см³'
    return d


FORMULA_YEARS = _fy()
F2_5253 = 'чемпионат мира 1952–1953 годов шёл по правилам Формулы-2: до 750 см³ с нагнетателем или до 2000 см³ без наддува'


def formula(key, year, lead):
    """Формула гонки: тип машин — из вводной фразы статьи о гонке (S1); объём моторов по годам — FORMULA_YEARS (статья о регламенте, S6)."""
    m = re.search(r'was an? (?:non-championship )?(Formula One|Formula Two|Formula 2|Formula Libre|sports car)', lead) or \
        re.search(r'(Formula One|Formula Two|Formula 2|Formula Libre|sports car)', lead)
    src = _formula_src()
    base = None
    if m:
        base = {'Formula 2': 'Formula Two'}.get(m.group(1), m.group(1))
        if re.search(r'for both Formula One \(F1\) and Formula Two|Formula One and Formula Two', lead):
            base = 'Formula One (with Formula Two cars in the same race)'
    if not base:
        return None
    extra = None
    if base.startswith('Formula One'):
        extra = FORMULA_YEARS.get(year)
    elif base == 'Formula Two' and year in (1952, 1953):
        extra = F2_5253
    if extra and src:
        return {'text': base + ': ' + extra, 'src': 'S1+S6', 'source': src}
    return {'text': base, 'src': 'S1'}


MANUAL = None


def patch(P, addsrc):
    """Ручные дополнения из manual.json: {key: {'set': {'путь.к.полю': значение}, 'prizes': [...], 'notes': [...], 'sources': {'M1': {...}}, 'src': {...}}}."""
    global MANUAL
    if MANUAL is None:
        p = os.path.join(pages.ROOT, 'manual.json')
        MANUAL = json.load(open(p, encoding='utf-8')) if os.path.exists(p) else {}
    m = MANUAL.get(P['key'])
    if not m:
        return
    for code, s in (m.get('sources') or {}).items():
        P['sources'][code] = s
    for path, val in (m.get('set') or {}).items():
        d = P
        ks = path.split('.')
        for k in ks[:-1]:
            if d.get(k) is None:
                d[k] = {}
            d = d[k]
        d[ks[-1]] = val
    if m.get('prizes'):
        P['prizes'] = m['prizes']
    for n in m.get('notes') or []:
        P['notes'].append(n)
    for n in m.get('diff') or []:
        P['diff'].append(n)
    P['src'].update(m.get('src') or {})


def where(field, P):
    has1 = 'S1' in P['sources']
    a = 'en-статья о гонке' + ('' if has1 else ' (ещё не загружена)')
    W = {
        'all': 'статьи не загружены: очередь сети',
        'name.ru': 'ru: в обзорной статье о Гран-при нет ссылки на статью этого года',
        'name.orig': a + ': поле Official name пустое',
        'start.first_time': a + ': часа старта нет ни в карточке, ни в таблицах',
        'schedule.night': a + ': время суток не указано',
        'prizes': a + ': призов и трофеев в карточке и таблицах нет; нужен отчёт о гонке (Motor Sport) или сайт организатора',
        'result.avg_kmh': a + ': средней скорости в карточке нет (есть расчётная avg_kmh_calc); fr-статья: ' + ('в карточке скорости нет' if 'S8' in P['sources'] else 'не загружена или её нет'),
        'result.car_model': a + ' (таблица заявок) и статья сезона (Teams and drivers)',
        'weather': a + ': поле Weather пустое',
        'venue.variant': 'статья о трассе (варианты схем)' ,
        'venue.direction': 'en «List of Formula One circuits»',
        'rules.formula': a + ', вводная часть',
    }
    return W.get(field, a + (' и статья сезона' if 'S2' in P['sources'] else ''))
