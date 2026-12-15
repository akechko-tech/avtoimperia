# 0.81 · трассы, 81.Т23: вид пит-лейна по годам у каждой трассы — из сводок помощников research/0.81/pits/locations_*.tsv
# (поле form). «lane» — отдельный пит-лейн за стенкой или полосой травы, «road» — машины стоят у края дороги перед боксами.
# Строка без ясного вида — пропуск (тогда правило эпохи в игре). Пишет research/0.81/pits/pitera81.tsv (для проверки глазами).
import csv, re, os, sys
D = os.path.join(os.path.dirname(__file__), '..', 'research', '0.81', 'pits')
LANE = re.compile(r'^\s*(lane|pitroad|pit road)\b|separate[d]? (concrete )?pit lane|separated from the track|behind (the )?(inside |pit )?wall|pit wall built|pit lane behind|отдельн\w* пит-лейн|за стенкой|отделён\w* от трассы', re.I)
ROAD = re.compile(r'^\s*roadside\b|directly at (the )?(road|track)side|at the (road|track)side|no wall between|not separated|without (a )?(pit )?wall|cars stop(ped)? (on|at) the (track|road)|траншея|у края дороги|прямо у дороги|не отделен|ямы', re.I)
rows = []
for f in sorted(x for x in os.listdir(D) if re.match(r'locations_[a-z]\.tsv$', x)):
    for r in csv.DictReader(open(os.path.join(D, f), encoding='utf-8'), delimiter='\t'):
        ids = [i.strip() for i in (r.get('map_id') or '').split(',') if i.strip()]
        try: y0, y1 = int(r.get('year_from') or 0), int(r.get('year_to') or 0)
        except ValueError: continue
        if not ids or not y0 or not y1: continue
        txt = (r.get('form') or '').strip()
        lab = re.match(r'\s*([a-z/]+)\s*:', txt)
        lab = lab.group(1).lower() if lab else ''
        if lab == 'lane' or lab == 'pitroad': form = 'lane'
        elif lab == 'roadside': form = 'road'
        elif '/' in lab or lab == 'other': form = ''
        else: form = 'road' if ROAD.search(txt) else 'lane' if LANE.search(txt) else ''
        if not form: continue
        for i in ids: rows.append((i, y0, y1, form, f, txt[:120].replace('\t', ' ')))
rows.sort()
with open(os.path.join(D, 'pitera81.tsv'), 'w', encoding='utf-8') as o:
    o.write('карта\tс\tпо\tвид\tфайл\tиз источника\n')
    for r in rows: o.write('\t'.join(map(str, r)) + '\n')
print(len(rows), 'строк,', len(set(r[0] for r in rows)), 'карт')
