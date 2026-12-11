#!/usr/bin/env python3
"""Ручной слой R4: факты, прочитанные в статьях (у каждого — статья-источник), и правила серии.
Ничего «по памяти»: каждое значение ниже выписано из статьи, указанной рядом (lang, title)."""
import re, sys, os, json, hashlib
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import src, titles, parse_en as E, parse_de as D
wk = E.wk

GAME_WINNER = {
    'targa-1906': ['Cagno', 'Itala'], 'lemans-1923': ['Lagache', 'Léonard', 'Chenard'], 'acerbo1924-1924': ['Ferrari', 'Alfa Romeo'],
    'mille-1927': ['Minoia', 'Morandi', 'OM'], 'x79977-1929': ['Ramponi', 'Alfa Romeo 6C'], 'sewinter-1931': ['Ebb', 'Mercedes-Benz SSK'],
    'daytona24-1966': ['Miles', 'Ruby', 'Ford'],
}

_SER = {}


def ser(lang, title):
    """Статья серии/трассы из кэша: (text, source)."""
    k = (lang, title)
    if k not in _SER:
        _SER[k] = src.get(lang, title, net=True) if src.cached(lang, title) else ('', None)
    return _SER[k]


def layouts(lang, title):
    t, s = ser(lang, title)
    T = wk.templates(t, r'Infobox[^|}\n]*|Motorsport venue')
    out = []
    if not T:
        return out, s
    f = T[0][1]
    for k, v in f.items():
        m = re.match(r'layout(\d*)$', k)
        if not m:
            continue
        n = m.group(1)
        lab = wk.plain(v)
        km = f.get('length%s_km' % n)
        ym = re.search(r'\((\d{4})(?:\s*[–-]\s*(\d{4}|present))?\)', lab)
        y0 = int(ym.group(1)) if ym else None
        y1 = (9999 if ym.group(2) == 'present' else int(ym.group(2))) if ym and ym.group(2) else y0
        try:
            km = float(wk.plain(km)) if km else None
        except ValueError:
            km = None
        tr = wk.plain(f.get('turns%s' % n) or '')
        out.append({'label': lab, 'y0': y0, 'y1': y1, 'km': km, 'turns': int(tr) if tr.isdigit() else None})
    return out, s


def pick_layout(lang, title, year, name_re=None):
    ls, s = layouts(lang, title)
    for l in ls:
        if l['y0'] and l['y0'] <= year <= l['y1'] and (not name_re or re.search(name_re, l['label'])):
            return l, s
    return None, s


def variant_label(l):
    m = re.search(r'\(([^)]*)\)\s*$', l['label'])
    return m.group(1).replace('-', '–') if m else l['label']


def setv(p, pp, name, place, country, lay_src=None, lay=None, direction=None):
    v = pp['venue']
    v['name'] = name; v['place'] = place; v['country'] = country
    if lay:
        v['variant'] = variant_label(lay)
        k = p.S(lay_src)
        p.mark('venue', k)
        if v.get('lap_km') and lay['km'] and abs(v['lap_km'] - lay['km']) > 0.02:
            p.conflict.append('lap_km: статья года %.3f / статья трассы %.3f (вариант %s)' % (v['lap_km'], lay['km'], v['variant']))
            v['lap_km_alt'] = lay['km']
        elif not v.get('lap_km') and lay['km']:
            v['lap_km'] = lay['km']
    if direction:
        v['direction'] = direction


def note(pp, s):
    sc = pp['schedule']
    sc['notes'] = (sc['notes'] + '; ' + s) if sc['notes'] else s


def has(texts, rx):
    return any(t and re.search(rx, t) for t in texts)


# ---------------------------------------------------------------- Ле-Ман
LM_START_TIME = {  # год: (час старта, по какой фразе статьи года en)
    1923: '16:00', 1931: '16:00', 1949: '16:00', 1953: '16:00', 1954: '16:00', 1957: '16:00', 1959: '16:00', 1960: '16:00', 1961: '16:00',
    1964: '16:00', 1968: '15:00', 1969: '14:00', 1970: '16:00', 1973: '16:00', 1977: '16:00', 1979: '14:00', 1980: '16:00', 1981: '15:00',
    1984: '15:00', 1985: '15:00', 1986: '16:00', 1988: '15:00', 1993: '16:00', 1996: '15:00', 1998: '14:00', 1999: '16:00',
}
LM_START_WHY = {
    1923: 'в ночь гонки Франция перешла на летнее время: старт в 16:00, финиш в 17:00 по новым часам',
    1968: 'гонка перенесена на конец сентября, старт сдвинут на 15:00 из-за ранней темноты',
    1969: 'старт и финиш сдвинуты на 14:00, чтобы зрители успели проголосовать во втором туре президентских выборов',
    1979: 'старт в 14:00 — из-за выборов в Европарламент в воскресенье', 1981: 'старт в 15:00 — из-за выборов во Франции',
    1988: 'старт в 15:00 — из-за выборов во Франции', 1996: 'старт в 15:00 — под телетрансляцию футбольного матча Евро',
    1998: 'старт в 14:00 — чтобы не совпасть по ТВ с финалом «Ролан Гаррос»',
    1960: 'час выведен из фразы «в 20 часов, через четыре часа после старта»',
    1959: 'косвенно: в статье «к 16 часам подсохло и стало очень жарко»', 1973: 'косвенно: в статье «к 16 часам снова вышло солнце»', 1961: 'час выведен из фразы «в 20 часов, через четыре часа»',
    1977: 'час выведен из фразы «в 20 часов, через четыре часа»', 1980: 'час выведен из фразы «к 19 часам, через три часа»',
    1993: 'час выведен из фразы «в 22 часа, на отметке шести часов»',
}
LM_DRIVERS = {  # правило о пилотах и сменах, с какого года записано в статье года (en, раздел Regulations)
    1923: 'не больше двух пилотов на машину (вместе не едут); заправлять и доливать могут только они сами',
    1953: 'введены пределы: не больше 80 кругов подряд и 18 часов за рулём на пилота за гонку',
    1956: 'не больше 72 кругов подряд и 14 часов за рулём на пилота',
    1957: 'смена не длиннее 36 кругов (было 72), всего не больше 14 часов на пилота; женщинам участие запрещено',
    1958: 'смена не длиннее 40 кругов (было 36), всего не больше 14 часов на пилота',
    1960: 'смена не длиннее 52 кругов (около 4 часов), всего не больше 14 часов на пилота',
    1970: 'разрешён третий пилот в экипаже; пилот может один раз пересесть в другую машину той же марки',
    1980: 'в экипаже два или три пилота; не больше 4 часов подряд, перерыв не меньше часа, всего не больше 14 часов',
    1990: 'не больше трёх пилотов на машину; всего не больше 14 часов, смена не длиннее 4 часов, перерыв не меньше 60 минут',
    1996: 'квалифицироваться обязаны три пилота на каждую машину',
}


def lemans(p, pp, de, en):
    y = pp['year']
    lay, ls = pick_layout('en', 'Circuit de la Sarthe', y)
    setv(p, pp, 'Circuit de la Sarthe', 'Le Mans', 'FR', ls, lay)
    pp['format'] = 'endurance'
    pp['rules']['winner_by'] = 'distance'
    pp['schedule']['night'] = True
    pp['schedule']['stages'] = None
    st = pp['start']
    ek = en['key'] if en else None

    def other(yy):
        t, s = src.get('en', '%d 24 Hours of Le Mans' % yy, net=False)
        return p.S(s)
    if y == 1923:
        st['type'] = 'mass'
        st['note'] = 'старт с места: машины стояли на прямой по две в ряд с заглушёнными моторами (порядок — по номерам либо по очереди подачи заявок: источники расходятся)'
        p.mark('start', ek)
    elif y == 1924:
        st['type'] = None
    elif 1925 <= y <= 1969:
        st['type'] = 'le-mans-run'
        k25 = other(1925)
        p.mark('start', k25)
        if y == 1925:
            st['note'] = 'впервые: пилоты стоят на другой стороне трассы, по флагу бегут к машинам; сначала надо поднять тент, потом заводить'
        elif y == 1926:
            st['note'] = 'бегом к машинам (как с 1925 года); про тент в статье 1926 года не сказано — в 1927 году действовало правило первых 20 кругов с поднятым тентом'
            p.mark('start', other(1927))
        elif y == 1927:
            st['note'] = 'бегом к машинам; первые 20 кругов (около трёх часов) обязаны ехать с поднятым тентом'
        elif y == 1928:
            st['note'] = 'бегом к машинам; проезд первых 20 кругов с поднятым тентом отменён'
        elif y == 1949:
            st['note'] = 'бегом к машинам; машины стоят «ёлочкой» по порядку номеров, решётки по времени тренировок нет'
        elif y == 1950:
            st['note'] = 'бегом к машинам; машины выстроены по рабочему объёму двигателя'
        elif 1951 <= y <= 1962:
            st['note'] = 'бегом к машинам; порядок построения — по рабочему объёму (по времени тренировок — только с 1963 года)'
            p.mark('start', other(1963))
        elif y >= 1963:
            st['note'] = 'бегом к машинам; с 1963 года места на старте — по лучшему времени тренировок'
            p.mark('start', other(1963))
            if y == 1969:
                st['note'] += '; последний год такого старта (пилот выступил против процедуры бега к машинам; по статье о Себринге — Жаки Икс)'
        if st.get('note'):
            p.mark('start', ek)
    elif y == 1970:
        st['type'] = 'grid'
        st['note'] = 'бег к машинам отменён: машины стоят «ёлочкой», пилоты сидят пристёгнутые; старт с места'
        p.mark('start', ek)
    else:
        st['type'] = 'rolling'
        st['note'] = 'старт с хода по два в ряд за машиной безопасности (с 1971 года)'
        p.mark('start', other(1971))
    if y in LM_START_TIME:
        st['first_time'] = LM_START_TIME[y]
        if y in LM_START_WHY:
            st['time_note'] = LM_START_WHY[y]
        p.mark('start', ek)
    # смены пилотов: последнее записанное правило (год записи указан)
    yy = max([k for k in LM_DRIVERS if k <= y], default=None)
    if yy is not None and (y - yy <= 12 or yy >= 1980) and not (yy == 1923 and y > 1952):
        pp['schedule']['driver_changes'] = LM_DRIVERS[yy] + (' (правило записано в статье %d года)' % yy if yy != y else '')
        p.mark('schedule', other(yy))
    if en:
        f = E.sentences(en['lead'], r'(?i)\bopen to\b|contested by|\bfor (?:Group|Sports|Prototype)', 300)
        if f:
            m = re.search(r'(?i)(?:open to|contested by)\s+(.*?)(?:\.|$)', f[0])
            if m and re.search(r'Group|[Cc]ars', m.group(1)):
                pp['rules']['formula'] = m.group(1).strip()
                p.mark('rules', ek)
    if not pp['rules'].get('formula') and pp['rules'].get('classes'):
        pp['rules']['formula'] = 'классы года: ' + ', '.join(pp['rules']['classes'])
    if y == 1968:
        note(pp, 'перенесена с июня на сентябрь')


# ---------------------------------------------------------------- Милле Милья
MM_START = {  # год: (тип, час первого, интервал, заметка, [(lang, статья)])
    1929: (None, None, 'стартовые номера впервые разыграли жребием перед самым стартом (чтобы пилоты не сговаривались)', [('de', 'Mille Miglia 1929')]),
    1938: ('02:00', '90 s', 'первая машина ушла в 2 часа ночи, остальные — каждые 90 секунд', [('de', 'Mille Miglia 1938')]),
    1949: (None, None, 'с этого года номер машины равен времени старта: победитель Бьондетти стартовал в 06:24 под номером 624', [('de', 'Mille Miglia 1949'), ('en', 'Mille Miglia')]),
    1950: (None, None, 'с уходом первой машины из Брешии пошёл сильный дождь', [('de', 'Mille Miglia 1950')]),
    1951: (None, None, 'номер = время старта: Аскари ушёл в 04:16, ещё в темноте (номер 416)', [('de', 'Mille Miglia 1951')]),
    1953: ('21:00', None, 'первая машина — вечером в субботу (de: 21:00; en: 22:01 25 апреля — расхождение); малолитражные первыми; Фанхио № 602 ушёл в 06:02', [('de', 'Mille Miglia 1953'), ('en', '1953 Mille Miglia')]),
    1954: ('21:01', '1 min', 'первая машина (Iso Isetta) ушла в 21:01 1 мая; по одной в минуту, малолитражные первыми; номер = время старта (Фарина № 606 — в 06:06)', [('en', '1954 Mille Miglia')]),
    1955: ('21:00', '1 min', 'первые ушли в 21:00 в субботу, фавориты — утром в воскресенье: Фанхио 06:58 (№ 658), Клинг 07:01, Херрман 07:04, Мосс 07:22 (№ 722)', [('de', 'Mille Miglia 1955'), ('en', '1955 Mille Miglia'), ('en', 'Mille Miglia')]),
    1956: (None, '1 min', 'по одной в минуту, малолитражные первыми, первые — поздно вечером накануне; номер = время старта (Коллинз № 551 — в 05:51)', [('en', '1956 Mille Miglia')]),
    1957: (None, '1 min', 'по одной в минуту, ночью и утром, малолитражные первыми; номер = время старта (фон Трипс № 532 — в 05:32)', [('en', '1957 Mille Miglia')]),
}
_MM_IT = None
IT_MON = {'gennaio': 1, 'febbraio': 2, 'marzo': 3, 'aprile': 4, 'maggio': 5, 'giugno': 6, 'luglio': 7, 'agosto': 8, 'settembre': 9, 'ottobre': 10,
          'novembre': 11, 'dicembre': 12}


def mm_it():
    """Разделы «Albo d'oro e percorsi» итальянской статьи: год → {km, route, same_as, date}."""
    global _MM_IT
    if _MM_IT is not None:
        return _MM_IT
    t, s = ser('it', 'Mille Miglia')
    out = {}
    for lvl, h, own, full in E.sections(t):
        if not re.search(r'Coppa dell[ae] Mille Miglia|Gran Premio Brescia', h):
            continue
        m = re.search(r"'''\s*(19\d\d)", own)
        if not m:
            continue
        y = int(m.group(1))
        d = {'km': None, 'route': None, 'same_as': None, 'date': None, 'title': h}
        head = wk.plain(own[:own.find("'''") + 400]).replace('\xa0', ' ')
        km = re.search(r'(?:km\s*)?(\d{4}),(\d{3})(?:\s*km)?', head)
        if km:
            d['km'] = float(km.group(1) + '.' + km.group(2))
        dm = re.search(r'(\d{1,2})(?:º)?\s*([a-z]+)?\s*-\s*(\d{1,2})º?\s*([a-z]+)\s*19\d\d', head.replace("'", ''))
        if dm:
            m2 = IT_MON.get(dm.group(4)); m1 = IT_MON.get(dm.group(2) or dm.group(4))
            if m1 and m2:
                d['date'] = ('%04d-%02d-%02d' % (y, m1, int(dm.group(1))), '%04d-%02d-%02d' % (y, m2, int(dm.group(3))))
        else:
            dm = re.search(r'(\d{1,2})º?\s*([a-z]+)\s*19\d\d', head.replace("'", ''))
            if dm and IT_MON.get(dm.group(2)):
                d['date'] = ('%04d-%02d-%02d' % (y, IT_MON[dm.group(2)], int(dm.group(1))),) * 2
        for l in own.split('\n'):
            pl = wk.plain(l)
            if pl.count('—') >= 4:
                d['route'] = [x.strip(' :.') for x in pl.split('—') if x.strip(' :.')]
                break
        sm = re.search(r'[Ii]dentico a quello del (19\d\d)', own)
        if sm:
            d['same_as'] = int(sm.group(1))
        elif re.search(r"[Ii]dentico a quello dell'anno precedente", own):
            d['same_as'] = -1
        w = re.search(r":1°.*?-\s*(\d+)h(\d+)'(\d+)\"(?:(\d)/5)?\s*-\s*(?:km/h\s*)?([\d,]+)", wk.plain(own))
        if w:
            d['time'] = '%d:%02d:%02d' % (int(w.group(1)), int(w.group(2)), int(w.group(3)))
            d['avg'] = float(w.group(5).replace(',', '.'))
        out[y] = d
    ys = sorted(out)
    for i, y in enumerate(ys):
        d = out[y]
        if d['same_as'] == -1 and i > 0:
            d['same_as'] = out[ys[i - 1]]['same_as'] or ys[i - 1]
        if not d['route'] and d['same_as'] and out.get(d['same_as'], {}).get('route'):
            d['route'] = out[d['same_as']]['route']
    _MM_IT = (out, s)
    return _MM_IT


def mille(p, pp, de, en):
    y = pp['year']
    v = pp['venue']
    it, its = mm_it()
    d = it.get(y)
    ik = p.S(its) if its else None
    pp['rules']['winner_by'] = 'time'
    total = v.get('lap_km')
    if y == 1940:
        pp['format'] = 'road'
        v['name'] = 'Circuito Brescia–Cremona–Mantova'; v['place'] = 'Brescia'; v['country'] = 'IT'
        v['variant'] = '1940 (треугольник Брешиа — Кремона — Куртатоне)'
        note(pp, 'в 1940 году — не маршрут Брешиа — Рим — Брешиа, а 9 кругов по треугольнику дорог (круг 165 км, первый — 166 км: линия старта не совпадала с финишем); официальное название — I Gran Premio Brescia delle Mille Miglia')
        p.mark('schedule', ik)
    else:
        pp['format'] = 'city-to-city'
        v['name'] = 'Brescia – Roma – Brescia'; v['place'] = 'Brescia'; v['country'] = 'IT'
        v['variant'] = 'маршрут %d года' % (d['same_as'] if d and d['same_as'] else y)
        v['laps'] = 1
        v['direction'] = None
        if y == 1947:
            note(pp, 'первая послевоенная: направление обращено (сначала на восток, к Вероне и Падуе), в маршрут включены Турин и Милан — больше 1800 км')
            p.mark('schedule', ik)
    if d:
        if d['route']:
            r = [{'place': x, 'km': None, 'day': None} for x in d['route']]
            r[0]['km'] = 0
            if d['km'] and y != 1940:
                r[-1]['km'] = d['km']
            pp['route'] = r
            p.mark('route', ik)
        if d['km'] and total and abs(d['km'] - total) > 1.5 and y != 1940:
            p.conflict.append('длина маршрута: de %.1f км / it %.1f км' % (total, d['km']))
            v['dist_km_alt'] = d['km']
            p.mark('venue', ik)
        if d['date'] and pp['date'] and (pp['date']['from'], pp['date']['to']) != d['date']:
            a = pp['date']
            if d['date'][0] != d['date'][1] and a['from'] == a['to'] and a['from'] in d['date']:
                pp['date'] = {'from': d['date'][0], 'to': d['date'][1]}
            else:
                import time as _t
                WD = ['пн', 'вт', 'ср', 'чт', 'пт', 'сб', 'вс']
                wd = lambda x: WD[_t.strptime(x, '%Y-%m-%d').tm_wday]
                p.conflict.append('date: de %s…%s (%s–%s) / it %s…%s (%s–%s)' % (a['from'], a['to'], wd(a['from']), wd(a['to']), d['date'][0], d['date'][1], wd(d['date'][0]), wd(d['date'][1])))
                a['alt'] = {'from': d['date'][0], 'to': d['date'][1], 'src': 'it'}
                a['note'] = 'расхождение de/it в один день не разрешено: первым стоит de'
            p.mark('date', ik)
        if d.get('time') and pp['result'].get('time'):
            t_de = pp['result']['time'].split(',')[0]
            if t_de.lstrip('0') != d['time'].lstrip('0'):
                p.conflict.append('время победителя: de %s / it %s' % (pp['result']['time'], d['time']))
                pp['result']['time_alt'] = d['time']
                hh = int(d['time'].split(':')[0])
                if pp['result'].get('avg_kmh') and total and abs(total / (hh + 0.5) - pp['result']['avg_kmh']) < 12:
                    pp['result']['time'] = d['time']; pp['result']['time_alt'] = t_de
                    pp['result']['time_note'] = 'взято время it: оно согласуется со средней скоростью и длиной маршрута'
                p.mark('result', ik)
        if d.get('avg') and pp['result'].get('avg_kmh') and abs(d['avg'] - pp['result']['avg_kmh']) > 0.6:
            p.conflict.append('средняя скорость: de %.3f / it %.3f' % (pp['result']['avg_kmh'], d['avg']))
            tt = re.match(r'(\d+):(\d+):(\d+)', pp['result'].get('time') or '')
            calc = total / (int(tt.group(1)) + int(tt.group(2)) / 60 + int(tt.group(3)) / 3600) if tt and total else None
            if calc and abs(d['avg'] - calc) < abs(pp['result']['avg_kmh'] - calc):
                pp['result']['avg_kmh_alt'] = pp['result']['avg_kmh']; pp['result']['avg_kmh'] = d['avg']
                pp['result']['avg_note'] = 'взято значение it: оно согласуется с временем и длиной маршрута (расчёт даёт %.1f км/ч)' % calc
            else:
                pp['result']['avg_kmh_alt'] = d['avg']
            p.mark('result', ik)
        if d['title'] and not pp['name']['orig']:
            pp['name']['orig'] = d['title']
    if not pp['route'] and pp.get('_de_route'):
        r = [{'place': x, 'km': None, 'day': None} for x in pp['_de_route']]
        r[0]['km'] = 0
        pp['route'] = r
        p.mark('route', pp['_de_route_src'])
    st = pp['start']
    st['type'] = 'interval' if y != 1940 else None
    t0, s0 = ser('en', 'Mille Miglia')
    p.mark('start', p.S(s0))
    st['note'] = 'машины уходят по одной; первыми — малолитражные и медленные' if y != 1940 else None
    if y in MM_START:
        ft, iv, nt, ss = MM_START[y]
        st['first_time'] = ft; st['interval'] = iv
        st['note'] = nt
        for lg, tt in ss:
            t_, s_ = src.get(lg, tt, net=False)
            p.mark('start', p.S(s_))
    if y == 1953:
        p.conflict.append('час старта первой машины: de 21:00 в субботу / en 22:01 25 апреля')
    if y >= 1949 and y not in (1949,):
        st['note'] = (st['note'] or '') + ('; ' if st['note'] else '') + 'с 1949 года номер машины равен времени её старта'
    # ночь: время победителя ≥ 14 ч или ночной старт по источнику
    tm = pp['result'].get('time') or ''
    m = re.match(r'(\d+):', tm)
    if y == 1940:
        pass
    elif (m and int(m.group(1)) >= 14) or y in (1938, 1951, 1953, 1954, 1955, 1956, 1957):
        pp['schedule']['night'] = True
    pp['schedule']['stages'] = 1 if y != 1940 else None
    if pp['rules'].get('classes'):
        pp['rules']['formula'] = 'классы года: ' + ', '.join(pp['rules']['classes'])


# ---------------------------------------------------------------- Тарга Флорио
TG_START = {  # год: (час первого, интервал, заметка) — все из статьи года de.wikipedia
    1906: ('06:00', '10 min', 'по одной с 6 утра через десять минут'),
    1907: (None, '3 min', 'из-за числа участников интервал сокращён с десяти минут до трёх'),
    1919: ('07:00', '3 min', 'первым в 7 утра ушёл Карло Феррарио (Lancia), остальные — через три минуты'),
    1922: (None, '3 min', 'интервал три минуты: на выпуск всех машин ушло 2 часа 6 минут'),
    1923: (None, '3 min', 'старт по одной через три минуты'),
    1925: ('07:00', None, 'с 7 утра в порядке стартовых номеров'),
    1926: ('07:00', '5 min', 'с 7 утра через пять минут (фаворит Мазетти — в 07:36)'),
    1928: ('08:00', '2 min', 'интервал сокращён с пяти минут до двух (сухие укатанные дороги); с 8 утра по номерам, от малых классов к большим; выдержать интервал точно не удалось'),
    1929: ('08:00', '3 min', 'с 8 утра по номерам; на бумаге три минуты, на деле стартёр интервал почти не выдерживал'),
    1930: ('09:00', '3 min', 'по номерам через три минуты; первым в 9:00 Борцаккини (Maserati); Варци — 09:33, Нуволари — 09:39, Кампари — 09:45'),
    1931: ('08:30', '5 min', 'по номерам через пять минут; первым в 08:30 Варци (Bugatti)'),
    1932: (None, '20 s', 'по одной каждые 20 секунд'),
    1934: (None, '2 min', 'интервал сокращён до двух минут; выпускали не по номерам, а вразнобой'),
    1935: ('11:15', None, 'с 11:15; почётный стартёр — наследный принц Умберто'),
    1966: ('08:00', '20 s', 'старт в 8 утра в воскресенье; первой ушла Lancia Fulvia HF Гарофало, остальные через 20 секунд, последним — Ваккарелла (Ferrari 330P3)'),
    1967: (None, '20 s', 'первой уходит самая медленная на тренировке машина, дальше через 20 секунд в обратном порядке времён'),
    1968: ('08:00', '20 s', 'с 8 утра через 20 секунд, внутри классов в обратном порядке времён тренировки (быстрейшие последними)'),
    1969: (None, '20 s', 'порядок перевернули (быстрейшие первыми); после нескольких машин интервальный старт бросили и остальных выпустили почти разом'),
    1970: ('09:14', '10–20 s', 'первая машина ушла в 9:14; интервал 10–20 секунд на усмотрение стартёра'),
    1971: (None, None, 'стартовый флаг дала мать погибшего в январе Иньяцио Джунти'),
}
TG_ROUTE = {   # города круга — по it «Targa Florio» (раздел Percorso); en даёт то же короче
    'Grande': ['Pistavecchia (Campofelice di Roccella)', 'Cerda', 'Caltavuturo', 'Castellana Sicula', 'Petralia Sottana', 'Petralia Soprana', 'Geraci Siculo',
               'Castelbuono', 'Isnello', 'Collesano', 'Pistavecchia (Campofelice di Roccella)'],
    'Medio': ['Cerda', 'Caltavuturo', 'Polizzi Generosa', 'Collesano', 'Campofelice di Roccella', 'Cerda'],
    'Piccolo': ['Cerda (трибуны)', 'Portella di Cascio', 'Portella di Sette Frati', 'Ponte Salito', 'bivio di Caltavuturo', 'Scillato', 'bivio di Polizzi Generosa',
                'Collesano', 'Campofelice di Roccella', 'Buonfornello', 'Cerda (трибуны)'],
}
GIRO_IT = {  # it «Targa Florio», раздел Giro di Sicilia
    'old': (['Palermo', 'Cefalù', 'Messina', 'Catania', 'Siracusa', 'Noto', 'Vittoria', 'Girgenti (Agrigento)', 'Castelvetrano', 'Mazara del Vallo', 'Marsala', 'Trapani', 'Palermo'], 'clockwise', 1050),
    'new': (['Palermo', 'Trapani', 'Marsala', 'Castelvetrano', 'Sciacca', 'Agrigento', 'Caltanissetta', 'Enna', 'Gela', 'Ragusa', 'Noto', 'Siracusa', 'Catania', 'Messina', 'Cefalù', 'Palermo'], 'counter-clockwise', 1080),
}
FAV_IT = {1937: 5.260, 1938: 5.720, 1939: 5.700, 1940: 5.700}


def targa(p, pp, de, en):
    y = pp['year']
    v = pp['venue']
    lap = v.get('lap_km') or 0
    tfs = ser('en', 'Targa Florio')[1]
    kt = p.S(tfs) if tfs else None
    tis = ser('it', 'Targa Florio')[1]
    ki = p.S(tis) if tis else None
    v['country'] = 'IT'
    pp['rules']['winner_by'] = 'time'
    st = pp['start']
    dk = de['key'] if de else None
    var = None
    if y in (1912, 1913, 1914, 1948, 1949, 1950):
        pp['format'] = 'city-to-city'
        v['name'] = 'Giro di Sicilia'; v['place'] = 'Palermo'; v['variant'] = 'объезд Сицилии, один круг'
        v['laps'] = 1
        if pp.get('_de_route'):
            r = [{'place': x, 'km': None, 'day': None} for x in pp['_de_route']]
            r[0]['km'] = 0
            if v.get('dist_km') or lap:
                r[-1]['km'] = v.get('dist_km') or lap
            pp['route'] = r
            p.mark('route', pp['_de_route_src'])
        note(pp, 'гонка шла как «Джиро ди Сичилия» — один круг вокруг острова' + ('; маршрут 1931 года в обратную сторону' if y == 1948 else ''))
        p.mark('schedule', dk)
        g_route, g_dir, g_km = GIRO_IT['old' if y < 1920 else 'new']
        v['direction'] = g_dir
        v['variant'] = 'объезд Сицилии %s (it: около %d км)' % ('по часовой стрелке, 1912–1914' if y < 1920 else 'против часовой стрелки, 1948–1950', g_km)
        p.mark('venue', ki)
        if not pp['route']:
            r = [{'place': x, 'km': None, 'day': None} for x in g_route]
            r[0]['km'] = 0
            pp['route'] = r
            p.mark('route', ki)
        if lap and abs(lap - g_km) / g_km > 0.03:
            p.conflict.append('длина объезда Сицилии: de %.0f км / it около %d км%s' % (lap, g_km, ' / en 975 км' if y < 1920 else ''))
            v['dist_km_alt'] = g_km
        if y == 1913:
            pp['schedule']['stages'] = 2
            note(pp, 'два этапа: Палермо — Джирдженти (Агридженто) и Джирдженти — Палермо')
            p.mark('schedule', ki)
        if y == 1914:
            pp['schedule']['stages'] = 2
            note(pp, 'два этапа: Палермо — Сиракузы и Сиракузы — Палермо')
            p.mark('schedule', ki)
        tmm = re.match(r'(\d+):', pp['result'].get('time') or '')
        if y == 1912 and tmm and int(tmm.group(1)) >= 14:
            pp['schedule']['night'] = True
        if y == 1949:
            st['type'] = 'interval'
            st['note'] = 'ночной старт в Палермо (виале дель Форо Италико): последняя машина ушла в 4 утра'
            pp['schedule']['night'] = True
            p.mark('start', dk)
    elif 1937 <= y <= 1940:
        pp['format'] = 'circuit'
        v['name'] = 'Circuito del Parco della Favorita'; v['place'] = 'Palermo'; v['variant'] = '1937–1940'
        p.mark('venue', ki)
        if lap and abs(lap - FAV_IT[y]) > 0.005:
            p.conflict.append('lap_km: de %.3f / it %.3f' % (lap, FAV_IT[y]))
            v['lap_km_alt'] = FAV_IT[y]
        if y == 1938:
            note(pp, 'после аварий на Милле Милье организаторы запретили обгоны на одном из самых узких участков кольца')
            p.mark('schedule', ki)
        if y == 1937:
            st['type'] = 'grid'
            st['note'] = 'впервые общий старт: кольцо 5,26 км в парке Фаворита, места на старте — по квалификации'
            p.mark('start', dk)
        else:
            st['type'] = None
    else:
        pp['format'] = 'road'
        if abs(lap - 148.8) < 2:
            var = 'Grande'
        elif abs(lap - 108) < 1.5:
            var = 'Medio'
        elif abs(lap - 72) < 1.5:
            var = 'Piccolo'
        if var:
            v['name'] = var + ' circuito delle Madonie'; v['place'] = 'Cerda, Sicilia'
            v['variant'] = {'Grande': '148,8 км (1906–1911, 1931)', 'Medio': '108 км (1919–1930)', 'Piccolo': '72 км (1932–1936, 1951–1977)'}[var]
            v['direction'] = 'counter-clockwise'
            r = [{'place': x, 'km': None, 'day': None} for x in TG_ROUTE[var]]
            r[0]['km'] = 0; r[-1]['km'] = lap
            pp['route'] = r
            p.mark('route', ki); p.mark('venue', kt); p.mark('venue', ki)
            if var == 'Grande':
                p.conflict.append('место старта Большого круга: it — урочище Пиставеккья (Кампофеличе-ди-Роччелла) / en — Черда')
                if y == 1931:
                    p.conflict.append('длина круга 1931 года: de 148,8 км / it и en 146 км')
                    v['lap_km_alt'] = 146.0
        st['type'] = 'interval'
        g, gs = src.get('de', 'Targa Florio 1937', net=False)
        p.mark('start', p.S(gs))
        st['note'] = 'по общему правилу дорожных гонок — старт по одной (год в статье отдельно не описан)'
    if y in TG_START:
        ft, iv, nt = TG_START[y]
        st['first_time'] = ft; st['interval'] = iv; st['note'] = nt
        p.mark('start', dk)
    if y == 1957:
        note(pp, 'после гибели де Портаго на Милле Милье сенат запретил дорожные гонки в Италии; Флорио провёл вместо гонки заезд на регулярность: 5 кругов по 72 км среди обычного движения, шесть пунктов хронометража; последние 100 м до финиша надо было пройти ровно за 8 или 9 секунд')
        pp['rules']['winner_by'] = 'penalty-points'
        pp['rules']['formula'] = 'регулярность: задана предельная средняя скорость — 45 км/ч для машин до 0,75 л и 50 км/ч для остальных; за превышение — штрафные очки; при равенстве очков выше машина с меньшим объёмом'
        pp['result']['margin'] = 'быстрейшим был Пьеро Таруффи (Lancia Appia, с женой Изабеллой), но при равных штрафных очках победу отдали Колонне — у его Fiat 600 меньше рабочий объём'
        p.mark('schedule', dk); p.mark('rules', dk)
    if y == 1936:
        note(pp, 'проведена 20 декабря, всего два круга: дороги закрыли лишь на несколько часов')
        p.mark('schedule', dk)
    if y == 1930:
        pp['schedule']['driver_changes'] = 'первая в истории Тарги смена пилота в гонке'
        p.mark('schedule', dk)
    if 1924 <= y <= 1925 and de:
        note(pp, 'вместе с Тарга Флорио разыгрывалась Coppa Florio (на круг длиннее)')
    if pp['rules'].get('classes') and not pp['rules'].get('formula'):
        pp['rules']['formula'] = 'классы года: ' + ', '.join(pp['rules']['classes'])
    # сверка с таблицей победителей en
    t, s = ser('en', 'Targa Florio')
    for hd, rows in E.tables(E.sec(t, '^Winners')):
        for r in rows:
            if r and r[0] == str(y) and len(r) >= 6:
                try:
                    dkm = float(r[4].replace(',', ''))
                except ValueError:
                    dkm = None
                if dkm and v.get('dist_km') and abs(dkm - v['dist_km']) / dkm > 0.01:
                    p.conflict.append('dist_km: de %.1f / en (таблица победителей) %.1f' % (v['dist_km'], dkm))
                    v['dist_km_alt'] = dkm
                    p.mark('venue', kt)
                elif dkm and not v.get('dist_km'):
                    v['dist_km'] = dkm; p.mark('venue', kt)


# ---------------------------------------------------------------- прочие серии
def detect_start(p, pp, de, en):
    """Вид старта по ключевым словам статьи года."""
    st = pp['start']
    td = de['text'] if de else ''
    te = en['text'] if en else ''
    body_d = re.split(r'^==\s*Ergebnisse', td, flags=re.M)[0]
    body_e = re.split(r'^==\s*(?:Official results|Race results|Results|Official Classification)', te, flags=re.M)[0]
    if re.search(r'Le-Mans-Start', body_d) or re.search(r'(?i)Le Mans[- ](?:style )?start', body_e):
        st['type'] = 'le-mans-run'
    elif re.search(r'Indianapolis-Start|fliegende[rnm]? Start', body_d) or re.search(r'(?i)rolling start', body_e):
        st['type'] = 'rolling'
    if st['type']:
        if re.search(r'Le-Mans-Start|Indianapolis-Start|fliegende[rnm]? Start', body_d):
            p.mark('start', de['key'])
        else:
            p.mark('start', en['key'])


SEB_TIME = {1952: ('13:05', 'de'), 1953: ('12:00', 'en'), 1954: ('10:00', 'en'), 1955: ('10:00', 'en'), 1956: ('10:00', 'en')}


def sebring(p, pp, de, en):
    y = pp['year']
    lay, ls = pick_layout('en', 'Sebring International Raceway', y, r'variation')
    setv(p, pp, 'Sebring International Raceway', 'Sebring, Florida', 'US', ls, lay)
    pp['format'] = 'endurance'
    pp['rules']['winner_by'] = 'distance'
    detect_start(p, pp, de, en)
    t, s = ser('en', '12 Hours of Sebring')
    km = p.S(s)
    st = pp['start']
    if not st['type']:
        st['type'] = 'le-mans-run'
        st['note'] = 'по статье о серии: до 1969 года включительно гонку начинали бегом к машинам (в статье года не описано)'
    p.mark('start', km)
    if y in SEB_TIME:
        st['first_time'] = SEB_TIME[y][0]
        p.mark('start', (de if SEB_TIME[y][1] == 'de' else en)['key'])
    if y == 1953:
        note(pp, 'с полудня до полуночи')
    pp['schedule']['night'] = True
    note(pp, '12 часов: старт днём, финиш в темноте')
    p.mark('schedule', km)
    if pp['rules'].get('classes'):
        pp['rules']['formula'] = 'классы года: ' + ', '.join(pp['rules']['classes'])


def daytona(p, pp, de, en):
    y = pp['year']
    lay, ls = pick_layout('en', 'Daytona International Speedway', y, r'Sports Car Course')
    setv(p, pp, 'Daytona International Speedway (road course)', 'Daytona Beach, Florida', 'US', ls, lay)
    pp['format'] = 'endurance'
    pp['rules']['winner_by'] = 'distance'
    pp['schedule']['night'] = True
    t, s = ser('en', '24 Hours of Daytona')
    km = p.S(s)
    p.mark('schedule', km)
    st = pp['start']
    detect_start(p, pp, de, en)
    if y >= 1971 and not st['type']:
        st['type'] = 'rolling'
        st['note'] = 'по статье о серии: с 1971 года — старт с хода за машиной безопасности'
        p.mark('start', km)
    # таблица победителей серии: дистанция, круги, чемпионат
    for hd, rows in E.tables(E.sec(t, '^Overall winners')):
        if 'Year' not in hd:
            continue
        for r in rows:
            if r and r[0] == str(y):
                d = dict(zip(hd, r)) if len(r) == len(hd) else {}
                if d:
                    v = pp['venue']
                    mm = re.search(r'([\d.,]+)\s*km', d.get('Distance', ''))
                    dk = float(mm.group(1).replace(',', '')) if mm else None
                    if dk and not v.get('dist_km'):
                        v['dist_km'] = dk
                        p.mark('venue', km)
                    elif dk and abs(dk - v['dist_km']) > 2:
                        p.conflict.append('dist_km: статья года %.1f / таблица серии en %.1f' % (v['dist_km'], dk))
                        v['dist_km_alt'] = dk; p.mark('venue', km)
                    if d.get('Laps', '').isdigit():
                        if not v.get('laps'):
                            v['laps'] = int(d['Laps']); p.mark('venue', km)
                        elif v['laps'] != int(d['Laps']):
                            p.conflict.append('laps: статья года %s / таблица серии en %s' % (v['laps'], d['Laps']))
                            calc = v['dist_km'] / v['lap_km'] if v.get('dist_km') and v.get('lap_km') else None
                            if calc and abs(int(d['Laps']) - calc) < abs(v['laps'] - calc):
                                v['laps_alt'] = v['laps']; v['laps'] = int(d['Laps'])
                                v['laps_note'] = 'взято значение таблицы серии: оно согласуется с дистанцией и длиной круга'
                            else:
                                v['laps_alt'] = int(d['Laps'])
                            p.mark('venue', km)
                    dm = re.match(r'(\w+) (\d+); (\w+) (\d+)$', d.get('Date', ''))
                    if dm and dm.group(1).lower() in E.MON and dm.group(3).lower() in E.MON:
                        t1 = E.iso(y, E.MON[dm.group(1).lower()], dm.group(2)); t2 = E.iso(y, E.MON[dm.group(3).lower()], dm.group(4))
                        if not pp['date']:
                            pp['date'] = {'from': t1, 'to': t2}; p.mark('date', km)
                        elif pp['date']['from'] == pp['date']['to'] and pp['date']['from'] in (t1, t2) and not pp['date'].get('alt'):
                            pp['date'] = {'from': t1, 'to': t2}; p.mark('date', km)
                        elif (pp['date']['from'], pp['date']['to']) != (t1, t2) and not pp['date'].get('alt'):
                            p.conflict.append('date: статья года %s…%s / таблица серии en %s…%s' % (pp['date']['from'], pp['date']['to'], t1, t2))
                    if d.get('Championship') and not pp['rules'].get('championship'):
                        pp['rules']['championship'] = d['Championship']; p.mark('rules', km)
                    if not pp['result'].get('winner') and d.get('Drivers'):
                        pp['result']['winner'] = d['Drivers'].replace('; ', ' / '); pp['result']['car'] = d.get('Car')
                        p.mark('result', km)
    if en and not de:
        hm = re.search(r'^==', en['text'], re.M)
        head = en['text'][:hm.start()] if hm else en['text'][:4000]
        head = '\n'.join(l for l in head.split('\n') if not l.lstrip().startswith(('[[File', '[[Image', '{{', '|', '}}')))
        ld = re.sub(r'\s+', ' ', wk.plain(head))
        m = re.search(r"The\s+(1\d{3} [^.]*?)\s+was a", ld)
        if m:
            pp['name']['orig'] = m.group(1).strip(); p.mark('name', en['key'])
        cls = []
        for sent in re.split(r'(?<=[a-z\)])\.\s+(?=[A-Z])', ld):
            m = re.search(r'(?:in|The) (?:the )?([A-Z][A-Za-z0-9 \-]*?) class (?:went to|was won by) the No\.? ?(\d+) (.*?) driven by (.*)$', sent)
            if not m:
                continue
            c, n, car, drv = m.groups()
            drv = re.sub(r',? and ', ' / ', drv.rstrip('.')).replace(', ', ' / ')
            cls.append(c.strip())
            pp['prizes'].append({'name': 'class ' + c.strip(), 'to': drv, 'car': car.strip(), 'number': n, 'by': None,
                                 'overall': 1 if re.search(r'overall', sent) else None})
        if cls:
            pp['rules']['classes'] = cls; p.mark('prizes', en['key']); p.mark('rules', en['key'])
        m = re.search(r'(?:opening|first|second) round of the ([^.]+?)\.', ld)
        if m and not pp['rules'].get('championship'):
            pp['rules']['championship'] = m.group(1).strip()
        # число стартовавших по таблице не определить (в ней и сошедшие, и не стартовавшие)
    if pp['rules'].get('classes'):
        pp['rules']['formula'] = 'классы года: ' + ', '.join(pp['rules']['classes'])


def nurb(p, pp, de, en):
    y = pp['year']
    lay, ls = pick_layout('en', 'Nürburgring', y, r'^Nordschleife')
    setv(p, pp, 'Nürburgring Nordschleife', 'Nürburg', 'DE', ls, lay)
    pp['format'] = 'endurance'
    pp['rules']['winner_by'] = 'time'
    detect_start(p, pp, de, en)
    st = pp['start']
    if y == 1960:
        st['first_time'] = '09:00'; st['note'] = 'моторы к старту «по-ле-мански» завели незадолго до 9 утра'
    if y == 1971:
        st['first_time'] = '11:00'; st['note'] = 'в воскресенье в 11:00, старт с хода («по-индианаполисски»)'
    pp['schedule']['night'] = None
    note(pp, 'дистанция 1000 км — 44 круга Северной петли' if (pp['venue'].get('laps') == 44) else 'гонка на 1000 км')
    if pp['rules'].get('classes'):
        pp['rules']['formula'] = 'классы года: ' + ', '.join(pp['rules']['classes'])


def spa(p, pp, de, en):
    v = pp['venue']
    v['name'] = 'Circuit de Spa-Francorchamps'; v['place'] = 'Francorchamps / Stavelot'; v['country'] = 'BE'
    v['variant'] = 'старое дорожное кольцо около 15 км (схема 1922–1938)'
    t, s = ser('en', 'Circuit de Spa-Francorchamps')
    p.mark('venue', p.S(s))
    pp['format'] = 'endurance'
    pp['rules']['winner_by'] = 'distance'
    pp['schedule']['night'] = True
    detect_start(p, pp, de, en)
    if pp['rules'].get('classes'):
        pp['rules']['formula'] = 'классы года: ' + ', '.join(pp['rules']['classes'])


PAN_1950 = [('Ciudad Juárez', 0, 1), ('Chihuahua', 375, 1), ('Parral', 675, 2), ('Durango', 1079, 2), ('León', 1626, 3), ('Mexico City', 2074, 3),
            ('Puebla', 2209, 4), ('Oaxaca', 2621, 4), ('Tuxtla Gutiérrez', 3161, 5), ('El Ocotal', 3436, 6)]


def panam(p, pp, de, en):
    y = pp['year']
    v = pp['venue']
    pp['format'] = 'stage-marathon'
    pp['rules']['winner_by'] = 'time'
    v['name'] = 'Carretera Panamericana (México)'; v['country'] = 'MX'
    v['laps'] = None; v['lap_km'] = None
    tm, sm = ser('en', 'Carrera Panamericana')
    km = p.S(sm)
    st = pp['start']
    st['type'] = None
    if y == 1950:
        es_, ess_ = ser('es', 'Carrera Panamericana')
        pp['_date_pick'] = 'en (таблица этапов по дням), en-статья серии и es дают 5–10 мая; de — 10–16 мая'
        p.mark('date', km); p.mark('date', p.S(ess_) if ess_ else None)
        v['place'] = 'Ciudad Juárez → El Ocotal (Ciudad Cuauhtémoc)'; v['variant'] = '1950: с севера на юг, 9 этапов'
        pp['route'] = [{'place': a, 'km': b, 'day': c} for a, b, c in PAN_1950]
        if v.get('dist_km') and abs(v['dist_km'] - 3436) > 20:
            p.conflict.append('длина маршрута 1950: de %.1f км / en (сумма девяти этапов таблицы) 3436' % v['dist_km'])
            v['dist_km_alt'] = 3436
        pp['schedule']['stages'] = 9
        note(pp, '9 этапов за 6 дней (5–10 мая); километры — сумма длин этапов из таблицы этапов en (единица в таблице не подписана; сумма 3436 близка к 3507 км мексиканского участка шоссе, значит километры); только серийные пятиместные седаны')
        if en:
            p.mark('route', en['key']); p.mark('schedule', en['key'])
        pp['rules']['formula'] = 'серийные пятиместные седаны (stock sedans)'
        p.mark('rules', km)
    else:
        v['place'] = 'Tuxtla Gutiérrez → Ciudad Juárez'; v['variant'] = '1951–1954: с юга на север, 8 этапов'
        pp['route'] = [{'place': 'Tuxtla Gutiérrez', 'km': 0, 'day': 1}, {'place': 'Ciudad Juárez', 'km': None, 'day': None}]
        p.mark('route', km)
        if y in (1953, 1954) and en:
            pp['schedule']['stages'] = 8
            tot = {1953: 3077, 1954: 3070}[y]
            pp['route'][-1]['km'] = tot
            if not v.get('dist_km'):
                v['dist_km'] = tot
            elif abs(v['dist_km'] - tot) > 5:
                p.conflict.append('dist_km: de %.0f / en %d' % (v['dist_km'], tot)); v['dist_km_alt'] = tot
            p.mark('schedule', en['key']); p.mark('route', en['key'])
        if y == 1951:
            note(pp, 'направление сменили на «с юга на север», гонку перенесли с мая на конец ноября')
            p.mark('schedule', km)
        if y == 1952:
            fr, fs = src.get('fr', 'Carrera Panamericana 1952', net=False)
            es, ess = ser('es', 'Carrera Panamericana')
            kf = p.S(fs); ke = p.S(ess) if ess else None
            pp['schedule']['stages'] = 8
            v['dist_km'] = 3111.121
            pp['route'][-1]['km'] = 3111.121
            p.conflict.append('этапы 1952: fr — «пять этапов», es — восемь этапов за пять дней (без дня отдыха)')
            note(pp, 'восемь этапов за пять дней, день отдыха отменён; впервые два зачёта — Sport и Turismo (stock)')
            p.mark('schedule', ke); p.mark('venue', kf); p.mark('route', kf)
            pp['rules']['classes'] = ['Sport', 'Turismo estándar']
            p.mark('rules', ke)
    # 1951, 1952: победитель — таблицы en (серия), es, fr
    if not pp['result'].get('winner'):
        for hd, rows in E.tables(E.sec(tm, '^Original Carrera Panamericana') or E.sec(tm, '^Winners')):
            for r in rows:
                if r and r[0] == str(y) and len(r) >= 5:
                    d = dict(zip(hd, r))
                    pp['result']['winner'] = (d.get('Winning driver(s)') or '').replace('; ', ' / ')
                    pp['result']['car'] = d.get('Car'); pp['result']['time'] = d.get('Time'); pp['result']['team'] = d.get('Entrant')
                    p.mark('result', km)
        es, ess = ser('es', 'Carrera Panamericana')
        if es:
            for hd, rows in E.tables(E.sec(es, '^Ganadores')):
                for r in rows:
                    if r and r[0] == str(y) and 'Vel. media' in hd:
                        d = dict(zip(hd, r))
                        m = re.search(r'([\d.]+)', d.get('Vel. media', ''))
                        if m:
                            pp['result']['avg_kmh'] = float(m.group(1)); p.mark('result', p.S(ess))
    if y == 1952:
        pp['date'] = {'from': None, 'to': '1952-11-23', 'note': 'fr даёт одну дату — 23 ноября 1952 года (по es гонка шла пять дней); день старта в источниках не найден'}
        fr_, fs_ = src.get('fr', 'Carrera Panamericana 1952', net=False)
        p.mark('date', p.S(fs_))
    pp['schedule']['night'] = None
    if pp['rules'].get('classes') and not pp['rules'].get('formula'):
        pp['rules']['formula'] = 'классы года: ' + ', '.join(pp['rules']['classes'])


EN_WX = [('very hot', 'очень жарко'), ('hot', 'жарко'), ('sunny', 'солнечно'), ('cloudy', 'облачно'), ('overcast', 'пасмурно'), ('heavy rain', 'сильный дождь'),
         ('rain', 'дождь'), ('wet', 'мокро'), ('cold', 'холодно'), ('cool', 'прохладно'), ('warm', 'тепло'), ('dry', 'сухо'), ('windy', 'ветрено'), ('fine', 'ясно'),
         ('snow', 'снег'), ('fog', 'туман'), ('then', 'затем'), ('showers', 'ливни'), ('and', 'и')]


def gp_season(p, pp, name_re):
    """Строка гонки из таблицы статьи «ГОД Grand Prix season» (en): дата, регламент, погода, дистанция, время, победитель."""
    y = pp['year']
    tt = '%d Grand Prix season' % y
    t, s = ser('en', tt)
    if not t:
        return None
    for hd, rows in E.tables(t):
        if 'Name' not in hd or 'Date' not in hd:
            continue
        for r in rows:
            if len(r) != len(hd):
                continue
            d = dict(zip(hd, r))
            if not re.search(name_re, d.get('Name', '')):
                continue
            k = p.S(s)
            out = {'key': k, 'name': d['Name']}
            m = re.match(r'(\d{1,2})\s+([A-Za-z]{3})', d['Date'])
            MON3 = {'jan': 1, 'feb': 2, 'mar': 3, 'apr': 4, 'may': 5, 'jun': 6, 'jul': 7, 'aug': 8, 'sep': 9, 'oct': 10, 'nov': 11, 'dec': 12}
            if m and m.group(2).lower() in MON3:
                out['date'] = '%04d-%02d-%02d' % (y, MON3[m.group(2).lower()], int(m.group(1)))
            out['formula'] = d.get('Race; Regulations') or None
            out['weather'] = d.get('Weather') or None
            m = re.match(r'([\d.,]+)\s*km', d.get('Race; Distance', ''))
            out['dist_km'] = float(m.group(1).replace(',', '')) if m else None
            out['time'] = d.get("Winner's; Time") or None
            out['winner'] = d.get('Winning driver') or None
            out['car'] = d.get('Winning; constructor') or None
            return out
    return None


def apply_season(p, pp, g, check_winner=True):
    if not g:
        return
    k = g['key']
    v = pp['venue']
    if g.get('date'):
        if pp['date'] and pp['date'].get('from') and pp['date']['from'] != g['date']:
            p.conflict.append('date: %s / en-статья сезона %s' % (pp['date']['from'], g['date']))
        else:
            pp['date'] = {'from': g['date'], 'to': g['date']}
        p.mark('date', k)
    if g.get('dist_km') and not v.get('dist_km'):
        v['dist_km'] = g['dist_km']; p.mark('venue', k)
        if v.get('lap_km'):
            v['dist_note'] = 'дистанция — из таблицы сезона (округлена до км); число кругов в источнике не названо'
    if g.get('time') and not pp['result'].get('time'):
        pp['result']['time'] = g['time']; pp['result']['time_note'] = 'округлено до минут (таблица сезона)'; p.mark('result', k)
    if g.get('formula'):
        pp['rules']['formula'] = g['formula']; p.mark('rules', k)
    if g.get('weather'):
        w = g['weather'].replace(';', ',')
        x = w
        for a, b in EN_WX:
            x = re.sub(r'\b' + a + r'\b', b, x)
        pp['weather'] = x if not re.search(r'[A-Za-z]{3,}', x) else w
        pp['weather_orig'] = g['weather']; p.mark('weather', k)
    if g.get('name') and not pp['name'].get('orig'):
        pp['name']['orig'] = g['name']; p.mark('name', k)
    if check_winner and g.get('winner'):
        r = pp['result']
        if r.get('winner') and g['winner'].split()[-1] not in r['winner']:
            p.conflict.append('победитель: %s / en-статья сезона %s' % (r['winner'], g['winner']))
        elif not r.get('winner'):
            r['winner'] = g['winner']
        nz = lambda x: (x.split()[0].lower(), tuple(re.findall(r'\d+', x)))
        if g.get('car') and r.get('car') and g['car'] != r['car'] and g['car'] not in r['car'] and r['car'] not in g['car'] and nz(g['car']) != nz(r['car']):
            p.conflict.append('машина победителя: %s / en-статья сезона %s' % (r['car'], g['car']))
            r['car_alt2'] = g['car']
        elif g.get('car') and not r.get('car'):
            r['car'] = g['car']
        p.mark('result', k)


ACERBO = {  # год: (название, победитель, машина en, машина it, класс)
    1924: ('I Coppa Acerbo', 'Enzo Ferrari', 'Alfa Romeo RL TF', 'Alfa Romeo RL SS', 'Grand Prix'),
    1925: ('II Coppa Acerbo', 'Guido Ginaldi', 'Alfa Romeo RL TF', 'Alfa Romeo RL SS', 'Grand Prix'),
    1926: ('III Coppa Acerbo', 'Luigi Spinozzi', 'Bugatti T35', 'Bugatti T35', 'Grand Prix'),
    1927: ('IV Coppa Acerbo', 'Giuseppe Campari', 'Alfa Romeo P2', 'Alfa Romeo P2', 'Grand Prix'),
    1928: ('V Coppa Acerbo', 'Giuseppe Campari', 'Alfa Romeo P2', 'Alfa Romeo P2', 'Grand Prix'),
    1930: ('VI Coppa Acerbo', 'Achille Varzi', 'Maserati 26M', 'Maserati 26M', 'Grand Prix'),
    1939: ('XV Coppa Acerbo', 'Clemente Biondetti', 'Alfa Romeo 158', 'Alfa Romeo 158', 'Voiturette (1,5 л)'),
    1947: ('XVI Circuito di Pescara', 'Vincenzo Auricchio', 'Stanguellini-Fiat 1100', 'Stanguellini-Fiat 1100', 'Sports car'),
    1948: ('XVII Circuito di Pescara', 'Giovanni Bracco / Alberto Ascari', 'Maserati A6GCS', 'Maserati A6GCS', 'Sports car'),
}


def acerbo(p, pp, de, en):
    y = pp['year']
    v = pp['venue']
    te, se = ser('en', 'Coppa Acerbo'); ti, si = ser('it', 'Coppa Acerbo'); tc, sc = ser('en', 'Pescara Circuit')
    ke = p.S(se); ki = p.S(si) if si else None
    if y == 1929:
        pp['held'] = False
        p.diff.append('в игре Коппа Ачербо 1929 года есть, в истории её не было: гонку не проводили (it: из-за строительства железной дороги Пескара — Пенне; en: «Not held»); VI Коппа Ачербо прошла в 1930 году')
        p.mark('held', ke); p.mark('held', ki)
        for f in ('venue', 'start', 'schedule', 'rules', 'result'):
            pp[f] = None
        pp['prizes'] = []
        return
    lay, ls = pick_layout('en', 'Pescara Circuit', y)
    setv(p, pp, 'Circuito di Pescara', 'Pescara', 'IT', ls, lay)
    pp['format'] = 'road'
    pp['rules']['winner_by'] = 'time'
    pp['route'] = [{'place': x, 'km': None, 'day': None} for x in
                   ['Pescara', 'Villa Raspa', 'Spoltore', 'Cappelle sul Tavo', 'Montesilvano', 'Pescara']]
    pp['route'][0]['km'] = 0
    p.mark('route', ki); p.mark('route', p.S(sc))
    if y in ACERBO:
        nm, w, c_en, c_it, cl = ACERBO[y]
        pp['name']['orig'] = nm
        pp['result']['winner'] = w; pp['result']['car'] = c_en
        pp['rules']['formula'] = cl
        if c_en != c_it:
            p.conflict.append('машина победителя: en %s / it %s' % (c_en, c_it))
            pp['result']['car_alt'] = c_it
        p.mark('name', ke); p.mark('result', ke); p.mark('result', ki); p.mark('rules', ke)
        if y == 1924:
            pp['date'] = {'from': '1924-07-13', 'to': '1924-07-13', 'note': 'по полю «opened» карточки трассы (en Pescara Circuit): дата открытия трассы — 13 июля 1924 года'}
            p.mark('date', p.S(sc))
        if y in (1947, 1948):
            note(pp, 'после войны гонку переименовали в Circuito di Pescara (имя Ачербо было связано с фашизмом); в 1947–1949 годах — для двухместных спортивных машин')
            p.mark('schedule', ke)
        if y == 1939:
            note(pp, 'в 1939 году гонку провели по формуле вуатюреток 1,5 литра')
            p.mark('schedule', ke)
    if y != 1957:
        apply_season(p, pp, gp_season(p, pp, r'Acerbo|Pescara'))
    if y == 1957 and en:
        ib = {k: wk.plain(x) for k, x in wk.infobox(en['text']).items()}
        k = en['key']
        pp['name']['orig'] = ib.get('Official name')
        pp['date'] = {'from': '1957-08-18', 'to': '1957-08-18'}
        v['lap_km'] = float(ib['Course_km']); v['laps'] = int(ib['Distance_laps']); v['dist_km'] = float(ib['Distance_km'])
        pp['result'].update({'winner': ib.get('First_Driver'), 'car': ib.get('First_Team'), 'pole': '%s (%s) – %s' % (ib.get('Pole_Driver'), ib.get('Pole_Team'), ib.get('Pole_Time')),
                             'fastest_lap': '%s (%s) – %s' % (ib.get('Fast_Driver'), ib.get('Fast_Team'), ib.get('Fast_Time'))})
        pp['weather'] = 'солнечно, очень жарко, сухо'; pp['weather_orig'] = ib.get('Weather')
        pp['result']['spectators'] = 200000
        pp['rules']['formula'] = 'Formula One'
        pp['rules']['championship'] = '1957 World Championship of Drivers (этап между Гран-при Германии и Италии)'
        pp['start']['type'] = 'grid'
        for f in ('name', 'date', 'venue', 'result', 'weather', 'rules', 'start'):
            p.mark(f, k)
        lay2, _ = pick_layout('en', 'Pescara Circuit', y)
        if lay2 and abs(lay2['km'] - v['lap_km']) > 0.02:
            p.conflict.append('lap_km: статья года 25.579 / карточка трассы %.3f (вариант %s)' % (lay2['km'], variant_label(lay2)))
        note(pp, 'единственный раз в зачёте чемпионата мира Формулы-1; самая длинная трасса в его истории')
    pp['schedule']['night'] = None


def sewinter(p, pp, de, en):
    y = pp['year']
    v = pp['venue']
    t, s = ser('en', 'Swedish Winter Grand Prix')
    k = p.S(s)
    v['name'] = 'Rämen (ледовая трасса у озера Рэмен)'; v['place'] = 'Lake Rämen, Dalarna'; v['country'] = 'SE'
    pp['format'] = 'road'
    pp['rules']['winner_by'] = 'time'
    W = {1931: ('Karl Ebb', 'Mercedes-Benz SSK'), 1932: ('Sven Olaf Bennström', 'Ford Special'), 1936: ('Eugen Bjørnstad', 'Alfa Romeo')}
    pp['result']['winner'], pp['result']['car'] = W[y]
    p.mark('result', k); p.mark('venue', k)
    if y == 1931:
        v['lap_km'] = 46.0
        v['variant'] = '1931: круг около 46 км'
        note(pp, 'первая гонка в Швеции с названием «Гран-при»: круг около 46 км, время круга около 35 минут; в заявке был Рудольф Караччола')
        p.mark('schedule', k)
    if y == 1936:
        note(pp, 'толпы зрителей прежних лет не вернулись; следующая зимняя гонка — только в 1947 году')
        p.mark('schedule', k)
    tr, sr = ser('en', 'Rämen')
    if sr:
        p.mark('venue', p.S(sr))
    pp['weather'] = None
    pp['schedule']['night'] = None
    apply_season(p, pp, gp_season(p, pp, r'(?i)vinter|winter'))


def segp(p, pp, de, en):
    y = pp['year']
    v = pp['venue']
    t, s = ser('en', 'Swedish Grand Prix')
    k = p.S(s)
    v['name'] = 'Råbelövsbanan'; v['place'] = 'Kristianstad'; v['country'] = 'SE'
    v['variant'] = 'Grand Prix Circuit (1952–1961)'
    tr_, sr_ = ser('en', 'Råbelövsbanan')
    if sr_:
        v['direction'] = 'clockwise'
        p.mark('venue', p.S(sr_))
        if v.get('lap_km') and abs(v['lap_km'] - 6.537) > 0.02:
            p.conflict.append('lap_km: статья года %.3f / статья трассы 6.537' % v['lap_km'])
    pp['format'] = 'endurance' if y != 1955 else 'circuit'
    p.mark('venue', k)
    if y == 1955:
        pp['date'] = {'from': '1955-08-07', 'to': '1955-08-07'}
        v['lap_km'] = 6.537
        v['dist_note'] = 'числа кругов и дистанции в статье нет; по тексту (Мосс лидировал на 1-м круге, Фанхио — со 2-го и «ещё 31 круг» до финиша) выходит около 32 кругов, то есть около 209 км — это прочтение, а не число из источника'
        pp['result']['winner'] = 'Juan Manuel Fangio'; pp['result']['car'] = 'Mercedes-Benz 300 SLR'
        pp['result']['spectators'] = 75000
        pp['start']['type'] = 'le-mans-run'
        pp['start']['note'] = 'необычно для гран-при — старт бегом к машинам'
        pp['rules']['winner_by'] = 'time'
        pp['rules']['championship'] = 'none'
        pp['rules']['formula'] = 'спортивные машины (гонка вне зачёта чемпионата мира)'
        note(pp, 'первый послевоенный Гран-при Швеции — гонка спортивных машин; Мосс вёл первый круг, со второго и до финиша (ещё 31 круг) лидировал Фанхио; финишировали также Кастеллотти (3-й) и Бера')
        for f in ('date', 'result', 'start', 'rules', 'schedule'):
            p.mark(f, k)
    else:
        pp['rules']['winner_by'] = 'time' if y == 1956 else 'distance'
        detect_start(p, pp, de, en)
        if y == 1956:
            note(pp, '1000 км, 153 круга; перед этапом чемпионата мира трассу расширили и заново покрыли')
        if y == 1957:
            note(pp, 'в 1957 году — гонка на 6 часов, а не на 1000 км')
        p.mark('schedule', k)
        if pp['rules'].get('classes'):
            pp['rules']['formula'] = 'классы года: ' + ', '.join(pp['rules']['classes'])
    pp['schedule']['night'] = None


def double12(p, pp, de, en):
    v = pp['venue']
    t, s = ser('en', 'British Double 12 Hour Race')
    k = p.S(s)
    lay, ls = pick_layout('en', 'Brooklands', 1929, 'Outer Circuit')
    v['name'] = 'Brooklands'; v['place'] = 'Weybridge, Surrey'; v['country'] = 'GB'
    pp['name']['orig'] = 'Junior Car Club Double Twelve Hour Race (Brooklands Double 12)'
    pp['date'] = {'from': '1929-05-10', 'to': '1929-05-11'}
    pp['format'] = 'endurance'
    pp['start'] = {'type': 'le-mans-run', 'first_time': '08:00', 'interval': None,
                   'note': 'только в 1929 году — бегом к машинам; у машин с тентом он должен быть поднят, снять можно после 10 кругов'}
    pp['schedule'].update({'night': False, 'driver_changes': 'победитель Рампони проехал всю дистанцию один; напарник Лурани не сел за руль ни на круг',
                           'notes': 'две половины по 12 часов, пятница и суббота, с 8 утра до 8 вечера (ночью в Бруклендсе гоняться было нельзя: жалобы жителей); на ночь машины ставили в закрытый парк; каждые 6 часов надо было проехать четверть заданной дистанции'})
    pp['rules'].update({'winner_by': 'handicap', 'formula': 'гандикап: каждому классу по рабочему объёму задана минимальная дистанция на 24 часа; победитель — кто превысил свою дистанцию на больший процент',
                        'classes': None, 'championship': 'none'})
    pp['result'].update({'winner': 'Giulio Ramponi', 'car': 'Alfa Romeo 6C', 'avg_kmh': round(76 * 1.609344, 1), 'starters': 52, 'classified': 26,
                         'avg_note': 'в статье 76 миль/ч; по скорости — второй; быстрее всех — Sammy Davis / Sir Ronald Gunter, Bentley 4.5 litre, 81,39 миль/ч',
                         'margin': 'победа по гандикапу с перевесом 0,003 (0,3 %); итог определили через 15 минут после финиша'})
    pp['prizes'].append({'name': 'быстрейшая по средней скорости (не победитель по гандикапу)', 'to': 'Sammy Davis / Sir Ronald Gunter', 'car': 'Bentley 4.5 litre', 'by': None})
    pp['weather'] = 'короткий дождь по ходу гонки (большим машинам помешал сильнее, чем малым)'
    for f in ('name', 'date', 'venue', 'start', 'schedule', 'rules', 'result', 'prizes', 'weather'):
        p.mark(f, k)
    tb, sb = ser('en', 'Brooklands')
    if sb:
        p.mark('venue', p.S(sb))


SERIES = {'lemans': lemans, 'mille': mille, 'targa': targa, 'sebring': sebring, 'daytona24': daytona, 'nurb1000': nurb, 'spa24': spa,
          'panam': panam, 'acerbo': acerbo, 'acerbo1924': acerbo, 'sewinter': sewinter, 'segp': segp, 'x79977': double12}
RU_SERIES = {}


def ru_names():
    """Русские названия статей серий — из межъязыковых ссылок (fetch-log.tsv)."""
    if RU_SERIES:
        return RU_SERIES
    lg = os.path.join(HERE, '..', 'fetch-log.tsv')
    inv = {v: k for k, v in titles.EN_MAIN.items()}
    if os.path.exists(lg):
        for l in open(lg, encoding='utf-8'):
            a = l.rstrip('\n').split('\t')
            if len(a) >= 4 and a[0] == 'langlinks' and a[1] == 'en':
                try:
                    d = json.loads(a[3])
                except Exception:
                    continue
                for sid, ttl in titles.EN_MAIN.items():
                    if ttl == a[2] and d.get('ru'):
                        RU_SERIES[sid] = d['ru']
                RU_SERIES.setdefault('_year:' + a[2], d.get('ru'))
    return RU_SERIES


def wsc(p, pp):
    """Очки и число этапов чемпионата мира спортивных машин — из статьи сезона (en), если она в кэше."""
    ch = pp['rules'].get('championship') or ''
    y = pp['year']
    if 'World Sportscar Championship' not in ch or not (1953 <= y <= 1992):
        return
    my = re.search(r'Championship (\d{4})', ch)
    if my and int(my.group(1)) != y:
        p.conflict.append('в de-статье гонка отнесена к чемпионату %s года (опечатка источника): исправлено на %d' % (my.group(1), y))
        ch = ch.replace(my.group(1), str(y)); pp['rules']['championship'] = ch
    t, s = ser('en', '%d World Sportscar Championship' % y)
    if not t:
        return
    k = p.S(s)
    body = wk.plain(re.sub(r'\{\|.*?\n\|\}', '', t, flags=re.S)).replace('\n', ' ')
    pts = []
    for sent in re.split(r'(?<=[.!?])\s+|\*', body):
        if re.search(r'(?i)point', sent):
            for q in re.findall(r'(?<![\d-])(\d+(?:[-–]\d+){2,})(?![\d-])', sent):
                q = q.replace('–', '-')
                nn = [int(x) for x in q.split('-')]
                if max(nn) <= 40 and nn == sorted(nn, reverse=True):
                    pts.append(q)
    pts = list(dict.fromkeys(pts))
    NW = {'one': '1', 'two': '2', 'three': '3', 'four': '4', 'five': '5', 'six': '6', 'seven': '7', 'eight': '8', 'nine': '9', 'ten': '10', 'eleven': '11', 'twelve': '12', 'thirteen': '13', 'fourteen': '14', 'fifteen': '15'}
    extra = []
    m = re.search(r'(?i)best (\d+|\w+) results? (?:out of|from|of) (?:the )?(\d+|\w+)', body)
    if m:
        extra.append('в зачёт идут лучшие %s результатов из %s' % (NW.get(m.group(1).lower(), m.group(1)), NW.get(m.group(2).lower(), m.group(2))))
    if re.search(r'(?i)only (?:awarded )?points? for (?:their|its|the) highest|highest[- ](?:finishing|placed) car', body):
        extra.append('очки марке приносит только её лучшая машина')
        pp['rules']['team_scoring'] = 'зачёт марок: очки получает только лучшая машина марки'
    if pts:
        pp['rules']['points'] = '; '.join(pts) + ((' (' + '; '.join(extra) + ')') if extra else '')
        if len(pts) > 1:
            pp['rules']['points_note'] = 'в статье сезона несколько шкал (разные зачёты или дистанции) — приведены все'
        p.mark('rules', k)
    # число этапов и официальное название по таблице расписания
    for hd, rows in E.tables(t):
        if not hd or not re.match(r'(?i)(Round|Rnd|Rd)', hd[0]):
            continue
        rows = [x for x in rows if x and re.match(r'^\d+', x[0])]
        if rows:
            m = re.search(r'round (\d+)$', ch)
            if m and 'of' not in ch.split('round')[-1]:
                pp['rules']['championship'] = ch + ' of %d' % len(rows)
                pp['rules']['championship_name'] = wk.plain(re.search(r"'''(.*?)'''", t).group(1)) if re.search(r"'''(.*?)'''", t) else None
                p.mark('rules', k)
            break


def apply(p, pp, de, en):
    r = p.r
    f = SERIES.get(r['id'])
    if f:
        f(p, pp, de, en)
    if not pp['held']:
        return
    wsc(p, pp)
    rn = ru_names()
    yr = rn.get('_year:' + titles.en_title(r))
    if yr:
        pp['name']['ru'] = yr
    if rn.get(r['id']):
        pp['name']['ru_series'] = rn[r['id']]
    # заметки к сверке с игрой
    if r['key'] == 'daytona24-1966':
        p.diff.append('уточнение: в игре Ford GT40, в источнике — Ford Mk.II (GT40 Mk II, 7 литров)')
    if r['key'] == 'x79977-1929':
        p.diff.append('в игре 1500 км: в источнике дистанции победителя нет (гонка по гандикапу, средняя 76 миль/ч за 24 часа — это около 2935 км, расчёт, а не число из источника)')
    if r['id'] == 'sewinter' and not pp['venue'].get('dist_km'):
        p.diff.append('в игре 320 км: дистанция в источниках не найдена (en даёт только круг около 46 км в 1931 году)')
    if r['id'] in ('acerbo', 'acerbo1924') and pp['year'] != 1957 and pp['held'] and not pp['venue'].get('dist_km'):
        p.diff.append('в игре 254 км: дистанция года в источниках не найдена (круг 25,579 км — en Pescara Circuit, it Coppa Acerbo)')
    if r['id'] == 'segp' and pp['year'] == 1955:
        p.diff.append('в игре тип «выносливость»: в 1955 году это короткая гонка спортивных машин (по тексту en — около 32 кругов по 6,537 км, то есть около 209 км, а не 356), 1000 км — только в 1956 году, 6 часов — в 1957-м')


WHERE = {
    'targa': 'de «Targa Florio ГОД», en «Targa Florio», en «Circuito delle Madonie», it «Targa Florio»',
    'lemans': 'en «ГОД 24 Hours of Le Mans», de «24-Stunden-Rennen von Le Mans ГОД», en «Circuit de la Sarthe»',
    'mille': 'de «Mille Miglia ГОД», it «Mille Miglia» (разделы по годам), en «Mille Miglia», en «ГОД Mille Miglia» (1953–1957)',
    'sebring': 'de «12-Stunden-Rennen von Sebring ГОД», en «ГОД 12 Hours of Sebring», en «12 Hours of Sebring»',
    'daytona24': 'en «ГОД 24 Hours of Daytona», en «24 Hours of Daytona», de «24-Stunden-Rennen von Daytona ГОД» (до 1984)',
    'nurb1000': 'de «1000-km-Rennen auf dem Nürburgring ГОД», en «ГОД 1000 km Nürburgring» (1953–1960), en «Nürburgring»',
    'spa24': 'de «24-Stunden-Rennen von Spa-Francorchamps ГОД», en «24 Hours of Spa», en «Circuit de Spa-Francorchamps»',
    'panam': 'en «Carrera Panamericana» и «ГОД Carrera Panamericana» (1950, 1953, 1954), de (те же годы), es «Carrera Panamericana», fr (1952)',
    'acerbo': 'en «Coppa Acerbo», it «Coppa Acerbo», en «Pescara Circuit», en «ГОД Grand Prix season» (статей года нет ни в en, ни в de, ни в it)',
    'acerbo1924': 'en «Coppa Acerbo», it «Coppa Acerbo», en «Pescara Circuit», en «1924 Grand Prix season» (статьи года нет)',
    'sewinter': 'en «Swedish Winter Grand Prix», en «Rämen», en «ГОД Grand Prix season» (статей года нет; sv «Sveriges Vinter Grand Prix» — пусто)',
    'segp': 'en «Swedish Grand Prix», de «1000-km-Rennen von Kristianstad ГОД» (1956, 1957), en «ГОД Swedish Grand Prix» (1956, 1957)',
    'x79977': 'en «British Double 12 Hour Race», en «Brooklands»',
}


def where(r, f):
    base = WHERE.get(r['id'], '').replace('ГОД', r['year'])
    if f == 'name.ru':
        return 'межъязыковые ссылки en-статьи: у статей года русской версии нет (проверено на образцах: Ле-Ман 1955, Милле Милья 1955, Дейтона 1967, Тарга 1955, Себринг 1955, Каррера 1953, Нюрбургринг 1957); название русской статьи о серии — в name.ru_series'
    if f == 'rules.points':
        y = int(r['year'])
        if 1953 <= y <= 1992:
            tt = '%d World Sportscar Championship' % y
            return 'en «%s»: %s' % (tt, 'статья прочитана, шкалы очков в ней нет' if src.cached('en', tt) else 'статья сезона не скачана (очередь wk)') + '; статьи года'
        return 'статьи года и серии: шкала очков не названа (' + base + ')'
    if f == 'venue.direction':
        return 'карточки и текст en-статей о трассах (поля направления нет); ' + base
    return base
