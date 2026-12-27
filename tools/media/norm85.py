"""0.85: дополнение к ru_norm — то, на чём Vosk спотыкался (ошибка фразы → запись не делалась): дроби с сотыми, диапазоны,
млн/млрд/трлн, см³, °, £, &, ½, многоточие, апострофы, латинские имена гонок Бруклендса. read85(s) → текст для диктора."""
import re
import ru_norm as R
from ru_norm import norm, card, card_gen, ord_case, ord_nom, plural, MONTHS, PREP_GEN
R.LAT.update({'Private': 'Прайвит', 'Competitors': 'Компетиторс', 'Handicap': 'Хэндикэп', 'Plate': 'Плейт', 'Gold': 'Голд', 'Presidents': 'Президентс', 'Evening': 'Ивнинг',
  'News': 'Ньюс', 'Miles': 'Майлз', 'Mile': 'Майл', 'Easter': 'Истер', 'Whitsun': 'Уитсан', 'Founders': 'Фаундерс', 'August': 'Огаст', 'September': 'Септембер', 'Second': 'Секонд',
  'Veterans': 'Ветеранс', 'Private-Competitors': 'Прайвит Компетиторс', 'Hyundai': 'Хёндэ', 'Kia': 'Киа', 'Asia': 'Азия', 'Motors': 'Моторс', 'Laurin': 'Лаурин', 'Klement': 'Клемент',
  'Wikipedia': 'Википедия', 'Jolliffe': 'Джолифф', 'Willard': 'Уиллард', 'Daily': 'Дейли', 'Mail': 'Мейл', 'Popular': 'Попьюлар', 'Anglia': 'Англия', 'De': 'Де', 'Luxe': 'Люкс', 'Luxury': 'Люкс',
  'Harley-Davidson': 'Харлей-Дэвидсон', 'Miura': 'Миура', 'Espada': 'Эспада', 'Italdesign': 'Италдизайн', 'Bianchi': 'Бьянки'})
BIG = {'млн': ('миллион', 'миллиона', 'миллионов'), 'млрд': ('миллиард', 'миллиарда', 'миллиардов'), 'трлн': ('триллион', 'триллиона', 'триллионов')}
ABBR = {'см³': ('кубический сантиметр', 'кубических сантиметра', 'кубических сантиметров', 'кубического сантиметра'), 'м²': ('квадратный метр', 'квадратных метра', 'квадратных метров', 'квадратного метра'),
  'кг': ('килограмм', 'килограмма', 'килограммов', 'килограмма'), 'кВт': ('киловатт', 'киловатта', 'киловатт', 'киловатта'), 'г/км': ('грамм на километр', 'грамма на километр', 'граммов на километр', 'грамма на километр'),
  'об/мин': ('оборот в минуту', 'оборота в минуту', 'оборотов в минуту', 'оборота в минуту'), 'миль/ч': ('миля в час', 'мили в час', 'миль в час', 'мили в час'),
  'м': ('метр', 'метра', 'метров', 'метра'), 'т': ('тонна', 'тонны', 'тонн', 'тонны')}
NUM = r'\d+(?: \d{3})*'
P = r'(?:(?<![А-Яа-яё])(' + '|'.join(sorted(PREP_GEN, key=len, reverse=True)) + r')\s)?'
def _i(s): return int(s.replace(' ', ''))
def _pl(n, w): return plural(n, *w[:3])
def _frac(a, b, g):
    n, k = _i(a), int(b); d = len(b)
    if g: return card_gen(n, 'f') + ' ' + ('целой' if n % 10 == 1 and n % 100 != 11 else 'целых') + ' ' + card_gen(k, 'f') + ' ' + ('десятой' if d == 1 and k == 1 else 'десятых' if d == 1 else 'сотой' if k % 10 == 1 and k != 11 else 'сотых')
    return card(n, 'f') + ' ' + ('целая' if n % 10 == 1 and n % 100 != 11 else 'целых') + ' ' + card(k, 'f') + ' ' + ('десятая' if d == 1 and k == 1 else 'десятых' if d == 1 else 'сотая' if k % 10 == 1 and k != 11 else 'сотых')
def pre(s):
    t = s.replace('\u00a0', ' ').replace('\u202f', ' ')
    t = re.sub(r"([А-Яа-яёA-Za-z])[’']([А-Яа-яёA-Za-z])", lambda m: m.group(1) + m.group(2).lower(), t).replace("'", '').replace('’', '')
    t = re.sub(r'…\s*$', '.', t); t = re.sub(r'…(?=\s*[А-ЯЁA-Z«])', '.', t); t = t.replace('…', ',')
    t = t.replace('К°', 'компания').replace('&', 'и').replace('½ HP', '½ лошадиной силы').replace('−', ' минус ').replace('~', 'около ')
    t = re.sub(r'(\d)\s*½', r'\1 с половиной', t); t = re.sub(r'(\d)\s*¼', r'\1 с четвертью', t)
    t = re.sub(r'(\d)\s*×\s*(' + NUM + ')', r'\1 по \2', t); t = t.replace('×', ' на ')
    t = re.sub(P + r'£\s*(' + NUM + ')', lambda m: (m.group(1) + ' ' if m.group(1) else '') + (card_gen(_i(m.group(2))) + ' фунтов' if m.group(1) else card(_i(m.group(2))) + ' ' + plural(_i(m.group(2)), 'фунт', 'фунта', 'фунтов')), t).replace('£', '')
    # даты «27–28 августа», годы «1954–1957 годы»
    t = re.sub(r'(?<![\d,])(\d{1,2})\s*[–-]\s*(\d{1,2})\s+(' + MONTHS + ')', lambda m: ord_case(int(m.group(1)), 'gen') + ' — ' + ord_case(int(m.group(2)), 'gen') + ' ' + m.group(3), t)
    G = {'годы': 'nom', 'годов': 'gen', 'годах': 'prep', 'годам': 'dat', 'год': 'nom', 'года': 'gen'}
    t = re.sub(r'\b(1[6-9]\d\d)\s*[–-]\s*(1[6-9]\d\d)\s+(годы|годов|годах|годам|года)\b', lambda m: ord_case(int(m.group(1)), G[m.group(3)]) + ' — ' + ord_case(int(m.group(2)), G[m.group(3)]) + ' ' + m.group(3), t)
    t = re.sub(r'\b(1[6-9]\d\d)\s*[–-]\s*(1[6-9]\d\d)\b', lambda m: ord_nom(int(m.group(1))) + ' — ' + ord_nom(int(m.group(2))), t)
    t = re.sub(r'\b(1[6-9])(\d\d)[–-](\d\d)\b(?!\d)', lambda m: ord_nom(int(m.group(1) + m.group(2))) + ' — ' + ord_nom(int(m.group(3))), t)
    # обороты «до»/«около» перед диапазоном — оба числа в родительном
    t = re.sub(r'(?<![А-Яа-яё])(' + '|'.join(PREP_GEN) + r')\s(' + NUM + r')\s*[–-]\s*(' + NUM + r')\b(?!,)', lambda m: m.group(1) + ' ' + card_gen(_i(m.group(2))) + ' — от ' + m.group(3) if False else m.group(1) + ' ' + card_gen(_i(m.group(2))) + ' — ' + card_gen(_i(m.group(3))), t)
    t = re.sub(r'(?<=\d)\s*–\s*(?=\d)', ' — ', t); t = re.sub(r'(?<=\d)\s+–\s+', ' — ', t)
    t = re.sub(r'(\d+)/(\d+)(?=\s*л)', r'\1 — \2', t); t = re.sub(r'(\d+)/(\d+)', r'\1 дробь \2', t)
    # млн, млрд, трлн
    U = '|'.join(BIG)
    t = re.sub(P + '(' + NUM + r'),(\d{1,2})\s*(' + U + r')\b\.?(?=(\s*$)?)', lambda m: (m.group(1) + ' ' if m.group(1) else '') + _frac(m.group(2), m.group(3), bool(m.group(1))) + ' ' + BIG[m.group(4)][1] + ('.' if m.group(5) is not None else ''), t)
    t = re.sub(P + '(' + NUM + r')\s*(' + U + r')\b', lambda m: (m.group(1) + ' ' + card_gen(_i(m.group(2))) + ' ' + BIG[m.group(3)][2 if _i(m.group(2)) != 1 else 1]) if m.group(1) else card(_i(m.group(2))) + ' ' + _pl(_i(m.group(2)), BIG[m.group(3)]), t)
    for u in sorted(BIG, key=len, reverse=True): t = re.sub(r'(?<![А-Яа-яё])' + u + r'\b', BIG[u][2], t)
    # меры
    A = '|'.join(re.escape(u) for u in sorted(ABBR, key=len, reverse=True))
    t = re.sub(P + '(' + NUM + r')(?:,(\d{1,2}))?\s*(' + A + r')(?![А-Яа-яё³²/])', lambda m: (m.group(1) + ' ' if m.group(1) else '') + (_frac(m.group(2), m.group(3), bool(m.group(1))) + ' ' + ABBR[m.group(4)][3] if m.group(3) else
        (card_gen(_i(m.group(2)), 'f' if m.group(4) in ('т', 'миль/ч') else 'm') + ' ' + ABBR[m.group(4)][3 if _i(m.group(2)) % 10 == 1 and _i(m.group(2)) % 100 != 11 else 2]) if m.group(1) else card(_i(m.group(2)), 'f' if m.group(4) in ('т', 'миль/ч') else 'm') + ' ' + _pl(_i(m.group(2)), ABBR[m.group(4)])), t)
    for u in ('см³', 'м²', 'г/км', 'об/мин', 'миль/ч'): t = t.replace(u, ABBR[u][2])
    # сотые: проценты, километры, остальное
    for u, w in (('%', 'процента'), ('км', 'километра')): t = re.sub(P + '(' + NUM + r'),(\d{2})\s*' + u + r'(?![А-Яа-яё/])', lambda m: (m.group(1) + ' ' if m.group(1) else '') + _frac(m.group(2), m.group(3), bool(m.group(1))) + ' ' + w, t)
    t = re.sub(P + '(' + NUM + r'),(\d{2})(?!\d)', lambda m: (m.group(1) + ' ' if m.group(1) else '') + _frac(m.group(2), m.group(3), bool(m.group(1))), t)
    t = re.sub(r'(\d)\s*°', r'\1 градусов', t).replace('°', ' ')
    return t
def read85(s):
    t = norm(pre(s))
    t = re.sub(r'\d+', lambda m: ' ' + card(int(m.group(0))) + ' ', t)
    t = re.sub(r"[^а-яёА-ЯЁ\s.,!?:;—\-+()]", ' ', t).replace('–', '—')
    return re.sub(r'\s+([.,!?:;])', r'\1', re.sub(r'\s+', ' ', t)).strip()
