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
    runs = R['runs']; out = []
    k = collections.Counter(r['kind'] for r in runs)
    if k['built']: out.append(('bad', f"Схема построена игрой, не по карте: {span([r['y'] for r in runs if r['kind']=='built'])}."))
    if k['lap']: out.append(('bad', f"Круг длины паспорта, форма условная: {span([r['y'] for r in runs if r['kind']=='lap'])}."))
    if k['shape']: out.append(('warn', f"Очертание по общему виду: {span([r['y'] for r in runs if r['kind']=='shape'])}."))
    lb = [r for r in runs if r['closed'] and r['lap'] and r['lapG'] and abs(r['lapG'] - r['lap']) / r['lap'] > 0.02]
    if lb: out.append(('bad', f"Круг в игре мимо паспорта >2 %: {span([r['y'] for r in lb])} (напр. {lb[0]['y']}: {N(lb[0]['lapG'],3)} против {N(lb[0]['lap'],3)} км)."))
    db = [r for r in runs if r['dirG'] and r['dir'] in DIR and r['dir'] != r['dirG']]
    if db: out.append(('bad', f"Направление против паспорта: {span([r['y'] for r in db])}."))
    ns = [r for r in runs if not r['src']]
    if ns: out.append(('warn', f"Без источника: {span([r['y'] for r in ns])}."))
    if not out: out.append(('ok', 'Расхождений паспорта и игры нет: настоящая карта, круг и направление совпадают.'))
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
<div class="side"><ul class="fl">{''.join(f'<li class="{c}">{E(x)}</li>' for c,x in fl) if k==0 else '<li class="info">Продолжение таблицы заездов.</li>'}</ul>
<table><thead><tr><th>Дата</th><th>Трасса · вариант (паспорт)</th><th>Паспорт: круг × кругов = км</th><th>В игре</th><th>Напр. паспорт / игра</th><th>Победитель</th><th>Ист.</th></tr></thead><tbody>{rows or '<tr><td colspan=7 class=none>Заезды — на предыдущем слайде.</td></tr>'}</tbody></table></div></div>
<footer>«Автоимперия» 0.80 · схемы как в окне настройки гонки (машина соперников года) · данные {E(listj['made'])}, ветка {E(listj['branch'])}</footer></section>''')

cover = f'''<section class="s cover"><div><h1>Трассы «Автоимперии»</h1><h2>Схемы всех гонок 1895–1999 годов и паспорт каждого заезда — для сверки с источниками</h2>
<p>{len(order)} гонок · {sum(len(R['runs']) for R in order)} заездов · {len(slides)} слайдов. На каждом слайде — одна гонка: схемы её трассы в игре по годам (линия, стрелки направления, кружки поворотов радиусом меньше 40 м, отметки километров) и таблица паспорта: дата, трасса и вариант, круг × круги = дистанция, что получилось в игре, направление, победитель, есть ли источник.</p>
<p><b class="ok">Зелёная</b> метка — настоящая карта; <b class="warn">жёлтая</b> — очертание по общему виду; <b class="bad">красная</b> — форма условная (кольцо длины паспорта или трасса, построенная игрой). Красным в таблице — круг в игре расходится с паспортом больше чем на 2 % или направление против паспорта.</p>
<p class="mut">Длина построенной трассы зависит от скорости машин заезда; здесь — по машине соперников года, как в окне настройки без вашей заявки. Данные {E(listj['made'])}, ветка {E(listj['branch'])}.</p></div></section>'''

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
.side{display:flex;flex-direction:column;min-height:0}.fl{list-style:none;margin:0 0 2.5mm;padding:0;display:grid;gap:1.2mm}
.fl li{border-left:2.5pt solid #9aa5a0;padding:.6mm 2mm;font-size:8.5pt;background:#f3f5f2}.fl .bad{border-color:#c4202a}.fl .warn{border-color:#b07a00}.fl .ok{border-color:#1f7a55}
table{border-collapse:collapse;width:100%;font-size:7.3pt;line-height:1.2}th{text-align:left;color:#6a7670;font-weight:600;border-bottom:1pt solid #c9d0cb;padding:.8mm 1mm;vertical-align:bottom}
td{border-bottom:.5pt solid #e1e6e2;padding:.7mm 1mm;vertical-align:top}td.v{max-width:46mm}td.bad,.bad{color:#c4202a;font-weight:600}.none{color:#7a8780;font-size:9pt}
footer{font-size:7pt;color:#8a958f;padding-top:2mm}
.cover{justify-content:center;background:#0f4d3a;color:#fff}.cover h1{color:#fff;font-size:44pt}.cover h2{font:400 17pt/1.3 "Fira Sans";margin:4mm 0 8mm;max-width:230mm}
.cover p{font-size:12pt;max-width:250mm;margin:0 0 4mm}.cover .ok{color:#7be0a8}.cover .warn{color:#ffd66b}.cover .bad{color:#ff9a92}.cover .mut{color:#b9d3c6;font-size:10pt}'''
open(OUT, 'w').write(f'<!DOCTYPE html><html lang="ru"><head><meta charset="utf-8"><title>Трассы Автоимперии — сверка</title><style>{CSS}</style></head><body>{cover}{"".join(slides)}</body></html>')
print(len(order), 'гонок,', len(slides), 'слайдов →', OUT)
