#!/usr/bin/env python3
"""0.81 · трассы: PDF «слайд на гонку» из данных сверки (game/test/gallery81.js → /home/claude/review/data).
Каждая гонка — слайд 16:9: схемы её вариантов (как в окне настройки гонки) и паспорт по годам; не влезло — слайды «продолжение»."""
import json, glob, re, html, sys, collections
DATA = sys.argv[1] if len(sys.argv) > 1 else '/home/claude/review/data'
OUT = sys.argv[2] if len(sys.argv) > 2 else '/home/claude/pdf81/slides.html'
E = lambda s: html.escape(str(s if s is not None else ''))
def N(v, d=2):
    if v is None or v == '': return '—'
    s = f'{float(v):.{d}f}'.rstrip('0').rstrip('.') if d else f'{float(v):.0f}'
    return s.replace('.', ',')
DIR = {'cw': 'по час.', 'ccw': 'против'}
DIRL = {'cw': 'по часовой стрелке', 'ccw': 'против часовой стрелки'}
KIND = {'map': ('настоящая карта', 'ok'), 'shape': ('очертание по общему виду', 'warn'),
        'lap': ('условный круг длины паспорта', 'bad'), 'built': ('построена игрой', 'bad')}

listj = json.load(open(f'{DATA}/list.json'))
races = collections.OrderedDict()
for f in sorted(glob.glob(f'{DATA}/chunk-*.json')):
    for V in json.load(open(f)):
        for g in V['groups']:
            gid = id(g)
            for r in g['runs']:
                rid = re.sub(r'-\d{4}[a-z]?$', '', r['key'])
                R = races.setdefault(rid, {'id': rid, 'name': r['race'], 'runs': [], 'vars': collections.OrderedDict()})
                R['name'] = r['race']
                R['vars'].setdefault(gid, {'g': g, 'years': []})['years'].append(r['y'])
                R['runs'].append(dict(r, venue=V['name'], gid=gid, kind=g['kind']))

def span(ys):
    ys = sorted(set(ys)); out = []; s = e = ys[0]
    for y in ys[1:] + [None]:
        if y == e + 1 if y is not None else False: e = y; continue
        out.append(str(s) if s == e else f'{s}–{e}');
        if y is not None: s = e = y
    return ', '.join(out)

def flags(R):
    """Отклонения от истории — простыми словами, по годам."""
    runs = R['runs']; out = []
    Y = lambda rs: span([r['y'] for r in rs])
    y81 = [r for r in runs if r.get('y81')]
    for why in dict.fromkeys(r['y81'] for r in y81):
        rs = [r for r in y81 if r['y81'] == why]
        out.append(('ok', f"{Y(rs)}: схема года построена по истории — {why}. Одобрена автором 12 декабря."))
    oy = [r for r in runs if r.get('oy')]
    if oy:
        r0 = oy[0]['oy']
        out.append(('warn', f"{Y(oy)}: настоящая карта места, но другого года — круг карты {N(r0['lapMap'],3)} км, а по паспорту {N(oy[0]['lap'],3)} км"
                    f"{' и др.' if len(set(r['lap'] for r in oy))>1 else ''}. Схему этих лет не построили: в источниках нет координат старых участков."))
    vn = [r for r in runs if r.get('venueNo')]
    if vn:
        out.append(('bad', f"{Y(vn)}: гонка шла в другом месте ({', '.join(dict.fromkeys(r['vv'] or r['venue'] for r in vn))[:90]}), а не там, где карта «{vn[0]['venueNo']}». "
                    f"Чужую карту не берём; своей схемы нет — круг условный."))
    lp = [r for r in runs if r['kind'] == 'lap' and not r.get('venueNo')]
    if lp: out.append(('bad', f"{Y(lp)}: настоящей схемы этого места в игре нет — круг нужной длины по паспорту, форма кольца условная, местность — страны гонки."))
    bl = [r for r in runs if r['kind'] == 'built' and not r.get('venueNo')]
    if bl:
        cl = [r for r in bl if r['closed']]; op = [r for r in bl if not r['closed']]
        if cl: out.append(('bad', f"{Y(cl)}: трасса построена игрой — повороты, подъёмы и окрестности условные; круг {N(cl[0]['lapG'],1)} км вместо {N(cl[0]['lap'],1) if cl[0]['lap'] else '—'} км по паспорту."))
        if op: out.append(('bad', f"{Y(op)}: дорога построена игрой — участок {N(op[0]['lapG'],1)} км условный, настоящего маршрута в игре нет (вся гонка — {N(op[0]['kmG'] or op[0]['km'],0)} км)."))
    sh = [r for r in runs if r['kind'] == 'shape']
    if sh: out.append(('warn', f"{Y(sh)}: очертание автодрома нарисовано по общему виду, не по карте; длина круга — по паспорту."))
    mp = [r for r in runs if r['kind'] == 'map' and not r.get('oy') and not r.get('y81')]
    opm = [r for r in mp if not r['closed']]
    if opm:
        r0 = opm[0]; seg = r0.get('segOf')
        out.append(('ok', f"{Y(opm)}: едем настоящий кусок дороги — {N(r0['lapG'],1)} км из {N(r0['kmG'] or r0['km'],0)} км гонки"
                    f"{(' (карта «' + r0['mapName'] + '», ' + N(seg,1) + ' км маршрута)') if r0.get('mapName') and seg else ''}. Остальную дистанцию игра считает."))
    clm = [r for r in mp if r['closed']]
    if clm:
        lb = [r for r in clm if r['lap'] and abs(r['lapG'] - r['lap']) / r['lap'] > 0.02]
        good = [r for r in clm if r not in lb]
        if good: out.append(('ok', f"{Y(good)}: круг по настоящей карте, длина совпадает с паспортом (±2 %)."))
        if lb: out.append(('warn', f"{Y(lb)}: круг по настоящей карте, но длиной {N(lb[0]['lapG'],3)} км против {N(lb[0]['lap'],3)} км по паспорту."))
    db = [r for r in runs if r['dirG'] and r['dir'] in DIR and r['dir'] != r['dirG']]
    if db: out.append(('bad', f"{Y(db)}: едем в обратную сторону — по паспорту {DIRL[db[0]['dir']]}, в игре {DIRL[db[0]['dirG']]}."))
    FIX = {'evanston': 'Исправлено 12 декабря: маршрут обрезан у поворота гонки (Дэвис-стрит, по Evanston Public Library) — к маяку Гросс-Пойнт гонка не шла; церковь св. Николая (1906), лютеранская церковь Bethany (1914) и синагога (1954) у дороги 1895 года скрыты. Дистанция — официальная, 54,36 мили.',
           'brighton': 'Исправлено 12 декабря: церкви Брайтона 1958 и 1965 годов у дороги 1896 года скрыты.',
           'iom': 'Исправлено 12 декабря: церковь в Рамси (1910) до 1910 года не показывается.',
           'chartres': 'Шартр и собор в игровой кусок не попадают: кусок выбирается по баллам (два моста у Тивара), так решил автор 12 декабря.'}
    for mid in dict.fromkeys(r.get('mapId') for r in runs if r.get('mapId')):
        if mid in FIX: out.append(('ok' if mid != 'chartres' else 'info', FIX[mid]))
    ns = [r for r in runs if not r['src']]
    if ns: out.append(('warn', f"Паспорт без источника: {Y(ns)} — дата и дистанция там по игре, сверить нечем."))
    return out

def svg(g):
    s = g['map'].replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid meet" ', 1)
    return re.sub(r'class="smap"', 'class="m"', s, count=1)

def capline(g):
    c = [x for x in g['cap'] if x.startswith('Круг') or x.startswith('Заезд')]
    p = [x for x in g['cap'] if x.startswith('Профиль')]
    t = (c[0] if c else '')
    t = re.sub(r'\s*\(кружки на схеме\)', '', t).replace('крутых поворотов', 'поворотов R<40 м')
    if p: t += ' · ' + p[0].replace('Профиль высот: ', '')
    return t

VPS, RPS = 6, 15   # вариантов схемы и строк паспорта на слайд
slides = []
order = sorted(races.values(), key=lambda R: (min(r['y'] for r in R['runs']), R['name']))
for no, R in enumerate(order, 1):
    R['runs'].sort(key=lambda r: (r['y'], r.get('d') or ''))
    V = list(R['vars'].values()); runs = R['runs']
    nsl = max((len(V) + VPS - 1) // VPS, (len(runs) + RPS - 1) // RPS, 1)
    ys = [r['y'] for r in runs]; fl = flags(R)
    venues = list(dict.fromkeys(r['venue'] for r in runs))
    t = runs[0]['t']
    for k in range(nsl):
        vs = V[k*VPS:(k+1)*VPS]; rs = runs[k*RPS:(k+1)*RPS]
        cards = ''.join(
            f'<figure><div class="mw">{svg(v["g"])}</div><figcaption><b>{E(span(v["years"]))}</b> '
            f'<i class="{KIND[v["g"]["kind"]][1]}">{E(KIND[v["g"]["kind"]][0])}</i><br>{E(capline(v["g"]))}</figcaption></figure>' for v in vs) \
            or '<p class="none">Схемы — на предыдущем слайде.</p>'
        rows = ''; prev = None
        for r in rs:
            lb = r['closed'] and r['lap'] and r['lapG'] and abs(r['lapG'] - r['lap']) / r['lap'] > 0.02
            dbad = r['dirG'] and r['dir'] in DIR and r['dir'] != r['dirG']
            pas = (N(r['lap'], 3) + ' км' if r['lap'] else '—') + (f" × {r['laps']}" if r['laps'] else '') + (f" = {N(r['km'],1)}" if r['km'] else '')
            game = (N(r['lapG'], 3) + ' км' if r['closed'] else ('уч. ' + N(r['lapG'], 1) + ' км')) if r['lapG'] else '—'
            vv = r['venue'] + (f" · {r['vv']}" if r['vv'] else '')
            vv, prev = ('″ (то же)' if vv == prev else (vv if len(vv) <= 70 else vv[:68] + '…')), vv
            dd = '.'.join(reversed(r['d'].split('-'))) if r['d'] else str(r['y'])
            rows += (f"<tr><td>{E(dd)}</td><td class='v'>{E(vv)}</td><td>{E(pas)}</td>"
                     f"<td class='{'bad' if lb else ''}'>{E(game)}</td><td class='{'bad' if dbad else ''}'>{E(DIR.get(r['dir'],'—'))}{' / '+DIR[r['dirG']] if r['dirG'] else ''}</td>"
                     f"<td class='v'>{E(r['w'] or '—')}{' ('+E(r['car'])+')' if r['car'] else ''}</td><td>{'✓' if r['src'] else '<span class=bad>нет</span>'}</td></tr>")
        cont = f' · продолжение {k+1}/{nsl}' if nsl > 1 else ''
        slides.append(f'''<section class="s"><header><div><h1>{E(R['name'])}</h1>
<p>{E(span(ys))} · {len(runs)} {'заезд' if len(runs)%10==1 and len(runs)%100!=11 else 'заезда' if 2<=len(runs)%10<=4 and not 12<=len(runs)%100<=14 else 'заездов'} · {E(t)} · {E('; '.join(venues[:3]) + (' …' if len(venues)>3 else ''))}{cont}</p></div><span class="no">{no} / {len(order)}</span></header>
<div class="body"><div class="maps n{min(len(vs),VPS)}">{cards}</div>
<div class="side"><div class="lab">Отклонения от истории</div><ul class="fl">{''.join(f'<li class="{c}">{E(x)}</li>' for c,x in fl) if k==0 else '<li class="info">Продолжение таблицы заездов.</li>'}</ul>
<table><thead><tr><th>Дата</th><th>Трасса · вариант (паспорт)</th><th>Паспорт: круг × кругов = км</th><th>В игре</th><th>Напр. паспорт / игра</th><th>Победитель</th><th>Ист.</th></tr></thead><tbody>{rows or '<tr><td colspan=7 class=none>Заезды — на предыдущем слайде.</td></tr>'}</tbody></table></div></div>
<footer>«Автоимперия» · каталог гонок · схемы как в окне настройки гонки (машина соперников года) · данные {E(listj['made'])}, ветка {E(listj['branch'])}</footer></section>''')

allruns = [r for R in order for r in R['runs']]
K = collections.Counter(r['kind'] for r in allruns)
n_y81 = sum(1 for r in allruns if r.get('y81')); n_oy = sum(1 for r in allruns if r.get('oy')); n_vn = sum(1 for r in allruns if r.get('venueNo'))
n_open = sum(1 for r in allruns if r['kind']=='map' and not r['closed']); n_src = sum(1 for r in allruns if r['src'])
cover = f'''<section class="s cover"><div><h1>Каталог гонок «Автоимперии»</h1><h2>Все гонки 1895–1999 годов: трасса в игре, паспорт заезда и чем игра отличается от истории</h2>
<p>{len(order)} гонок · {len(allruns)} заездов · слайд на гонку (длинные — с продолжением). Сначала — наш подход: откуда данные, как строится трасса, как сверяем. Потом гонки по году первого старта.</p>
<p class="mut">Сессия «0.81 · трассы», 12 декабря 2026 года. Данные {E(listj['made'])}, ветка {E(listj['branch'])}.</p></div></section>'''
def isl(t, body): return f'<section class="s intro"><header><div><h1>{t}</h1></div></header><div class="ib">{body}</div><footer>«Автоимперия» · каталог гонок · наш подход</footer></section>'
intro = [isl('Наш подход: гонка — как была в свой год', f'''
<div class="col"><h3>Паспорт каждого заезда</h3><p>У каждого из {len(allruns)} заездов календаря — паспорт года: дата, трасса и её вариант, круг × круги = дистанция, направление, формат и старт, зачёт, победитель и машина, погода и призы. У поля — источник: статья Википедии о гонке этого года, архивы журналов (Motor Sport), базы ранних гонок (goldenera.fi, TeamDan), отчёты. Источник есть у {n_src} заездов из {len(allruns)}.</p>
<p>Чего в источниках нет — пишем «не найдено», в игре остаётся прежнее число с пометкой «оценка». Выдумывать не можем: лучше пробел, чем ошибка.</p>
<p>Спорные числа решает автор. Правило 12 декабря — <b>официальная дистанция</b> вместо округлённой (Чикаго 1895 — 87,5 км, а не «54 мили»).</p></div>
<div class="col"><h3>Календарь</h3><p>Заезды, которых в истории не было, убраны; в месяце — две гонки, третья — только значимая; на карточке — настоящая дата.</p>
<h3>Что видит игрок</h3><p>Перед гонкой — паспорт года и схема трассы: линия, стрелки направления, кружки крутых поворотов, отметки километров, профиль высот. На каждом слайде этого каталога — та же схема, что в окне настройки гонки.</p>
<p>Круг до 15 км проезжается целиком. В длинной гонке (Милле Милья, Тарга, ралли, «город — город») игрок едет настоящий кусок дороги в несколько километров, остальную дистанцию считает игра. Кусок выбирается по баллам: мосты, серпантины, города, приметы — так решил автор.</p></div>'''),
 isl('Как строится трасса', f'''
<div class="col"><h3>Настоящая карта — {K['map']} заездов</h3><p>Задание «Рельеф» на серверах GitHub: дороги OpenStreetMap, рельеф Copernicus DEM (30 м), цвет земли — снимки Sentinel-2. Маршрут ведётся по дорогам через опорные точки старой схемы гонки. Под год гонки: города ужаты по населению того года, железные дороги — только построенные, водохранилищ, аэродромов и заводов нет; приметы (соборы, замки, маяки) — с года постройки, где он найден.</p>
<p><b>Схема года</b> — {n_y81} заездов: трасса такой, какой она была в год гонки (Монако 1986–1999, Имола 1980, Реймс 1953–1972). <b>Карта другого года</b> — {n_oy}: схема места есть, но вариант не тот (Монако до 1985, Монца до 1961, Монлери) — помечено на схеме.</p></div>
<div class="col"><h3>Без настоящей карты</h3><p><b>Очертание автодрома</b> — {K['shape']}: общий вид известной трассы, не по карте.</p>
<p><b>Условный круг</b> — {K['lap']}: длина круга по паспорту, форма кольца выдумана, местность — страны гонки.</p>
<p><b>Построена игрой</b> — {K['built']}: дорога и повороты условные, длина — под 3–4 минуты заезда.</p>
<p><b>Чужое место</b> — {n_vn}: гонка в этот год шла не там, где карта (Гран-при Италии 1980 — в Имоле, дощатые гонки — в Алтуне, Фресно, Калвер-Сити). Чужую карту не берём.</p>
<p class="leg"><i class="ok">настоящая карта</i> <i class="warn">очертание / другой год</i> <i class="bad">условная</i></p></div>'''),
 isl('Как сверяем и что ещё не сделано', f'''
<div class="col"><h3>Проверки по всем заездам</h3><p>Каждый заезд строится так же, как в игре, и проверяется: трасса строится, кольцо замкнуто, предметы не стоят на дороге; круг сравнивается с паспортом (±2 %), направление — с паспортом; маршрут не идёт дальше поворота гонки; карта — своего места; приметы моложе гонки скрыты. Автор сверяет схемы на странице «Сверка трасс»: «ОК» или комментарий.</p>
<h3>Найдено и исправлено 12 декабря</h3><p>Чикаго 1895 — маршрут шёл дальше поворота гонки, церковь 1906 года стояла у дороги 1895-го; 9 гонок были на карте чужого места; Монако 1955–1999 и Монца 1922–1933 рисовались условным кольцом вместо карты; Реймс и Монако по-старому давали неверную длину круга.</p></div>
<div class="col"><h3>Ещё не сделано</h3><p>Схемы года: Монако 1929–1985 (старая шикана у порта, набережная), Монца 1922–1961 (центральная прямая, бэнкинг), Монлери, Брукландс 1926–1927, Мирамас — в источниках нет координат; нужны снимки схем.</p>
<p>Условный круг и построенная трасса — {K['lap'] + K['built']} заездов: настоящих карт этих мест пока нет.</p>
<p>Годы постройки примет: проверено 39 из 1 337 — справочник Wikidata из рабочей среды закрыт.</p>
<h3>Как читать слайд</h3><p>Слева — схемы трассы в игре по годам. Справа — «Отклонения от истории» и паспорт по годам: дата, вариант, круг × круги = км, что вышло в игре, направление, победитель. Красным — расхождение с паспортом.</p></div>''')]
CSS = '''@page{size:338.67mm 190.5mm;margin:0}*{box-sizing:border-box}
body{margin:0;font:9pt/1.3 Inter,"Fira Sans",sans-serif;color:#15201b;-webkit-print-color-adjust:exact;print-color-adjust:exact}
.s{width:338.67mm;height:190.5mm;padding:9mm 11mm 7mm;display:flex;flex-direction:column;page-break-after:always;overflow:hidden;background:#fff}
header{display:flex;justify-content:space-between;align-items:flex-start;border-bottom:2.5pt solid #0f4d3a;padding-bottom:3mm}
h1{font:700 24pt/1.05 "Fira Sans",Inter,sans-serif;margin:0;color:#0f4d3a}header p{margin:1.5mm 0 0;color:#4f5c56;font-size:10pt}.no{font:600 10pt "Fira Sans";color:#7a8780}
.body{flex:1;display:grid;grid-template-columns:52% 1fr;gap:6mm;padding-top:4mm;min-height:0}
.maps{display:grid;gap:3mm;grid-template-columns:repeat(3,minmax(0,1fr));grid-auto-rows:minmax(0,1fr);min-height:0}
.maps.n1{grid-template-columns:minmax(0,1fr)}.maps.n2{grid-template-columns:repeat(2,minmax(0,1fr))}.maps.n3{grid-template-columns:repeat(3,minmax(0,1fr))}
.maps.n4{grid-template-columns:repeat(2,minmax(0,1fr))}
figure{margin:0;display:flex;flex-direction:column;min-height:0}.mw{flex:1;min-height:0;display:flex;align-items:center;justify-content:center;background:#10151f;border-radius:2mm;overflow:hidden}
.mw svg{width:100%;height:100%;display:block}figcaption{font-size:7.5pt;color:#3c4842;margin-top:1mm;line-height:1.25}figcaption b{font-size:8.5pt;color:#15201b}
figcaption i{color:#fff!important}i{font-style:normal;font-size:7pt;border-radius:1mm;padding:0 1.2mm;color:#fff}i.ok{background:#1f7a55}i.warn{background:#b07a00}i.bad{background:#c4202a}
.side{display:flex;flex-direction:column;min-height:0}.lab{font:700 9pt "Fira Sans";color:#0f4d3a;margin:0 0 1mm}.fl{list-style:none;margin:0 0 2.5mm;padding:0;display:grid;gap:1.2mm}
.fl li{border-left:2.5pt solid #9aa5a0;padding:.6mm 2mm;font-size:8.5pt;background:#f3f5f2}.fl .bad{border-color:#c4202a}.fl .warn{border-color:#b07a00}.fl .ok{border-color:#1f7a55}.fl .info{border-color:#9aa5a0}
table{border-collapse:collapse;width:100%;font-size:7.3pt;line-height:1.2}th{text-align:left;color:#6a7670;font-weight:600;border-bottom:1pt solid #c9d0cb;padding:.8mm 1mm;vertical-align:bottom}
td{border-bottom:.5pt solid #e1e6e2;padding:.7mm 1mm;vertical-align:top}td.v{max-width:46mm}td.bad,.bad{color:#c4202a;font-weight:600}.none{color:#7a8780;font-size:9pt}
footer{font-size:7pt;color:#8a958f;padding-top:2mm}
.intro .ib{flex:1;display:grid;grid-template-columns:1fr 1fr;gap:10mm;padding-top:5mm;min-height:0}.col h3{font:700 15pt/1.2 "Fira Sans";color:#0f4d3a;margin:0 0 2mm}.col p{font-size:12.5pt;line-height:1.4;margin:0 0 3mm}.leg i{color:#fff!important;font-size:10pt;padding:1mm 2mm;margin-right:2mm}
.cover{justify-content:center;background:#0f4d3a;color:#fff}.cover h1{color:#fff;font-size:44pt}.cover h2{font:400 17pt/1.3 "Fira Sans";margin:4mm 0 8mm;max-width:230mm}
.cover p{font-size:12pt;max-width:250mm;margin:0 0 4mm}.cover .ok{color:#7be0a8}.cover .warn{color:#ffd66b}.cover .bad{color:#ff9a92}.cover .mut{color:#b9d3c6;font-size:10pt}'''
open(OUT, 'w').write(f'<!DOCTYPE html><html lang="ru"><head><meta charset="utf-8"><title>Каталог гонок Автоимперии</title><style>{CSS}</style></head><body>{cover}{"".join(intro)}{"".join(slides)}</body></html>')
print(len(order), 'гонок,', len(slides), 'слайдов →', OUT)
