#!/usr/bin/env python3
"""Собирает данные эталонов классов по стране и году (ТЗ 8.30, 8.31) из исследований помощников
research/0.80/refs/cars-*.jsonl и moto-refs*.jsonl в game/src/js/10o2-refs80-data.js.

Правила:
  * строка идёт в игру, только если у неё есть модель и мощность мотора (л. с.); остальные — в отчёт (refs-report.md);
  * пустой период (война, нет данных) не обрывает ряд: действует предыдущая строка;
  * файл страны (cars-de.jsonl) главнее общего (cars-west.jsonl, cars-east.jsonl), если периоды пересекаются;
  * узлы эталона — «как у всех в этом году» (мировой ряд), мотор — ближайший по мощности, кузов малых машин — правилом в игре (refBody80).
Запуск из корня репозитория: python3 tools/gen_refs80.py
"""
import glob, json, os, re, sys, collections
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'research', '0.80', 'refs')
OUT = os.path.join(ROOT, 'game', 'src', 'js', '10o2-refs80-data.js')
CAR = ['people', 'middle', 'lux', 'sport', 'van', 'truck', 'mini']
MOTO = ['moto', 'moside', 'scooter', 'moped']
LANDS = ['us', 'uk', 'fr', 'de', 'it', 'ru', 'jp', 'se', 'cz', 'kr', 'cn', 'in']
# первые слова названий, перед которыми марку ставить не надо (уже марка или самостоятельное имя)
KNOWN = set('''ford chevrolet buick opel vw fiat renault peugeot citroën simca austin morris datsun toyota toyopet nissan honda škoda tatra praga
mercedes-benz bmw porsche benz lloyd goggomobil triumph bsa harley-davidson indian jawa moto ducati cagiva yamaha suzuki suzulight subaru daihatsu isuzu
иж урал днепр м-72 л-300 пмз-а-750 vespa lambretta rabbit silver heinkel nsu zündapp husqvarna monark royal enfield hero yezdi jialing xingfu chang
daelim kia-honda kia hyundai bajaj kinetic tvs рига-13 рига карпаты верховина babetta čezeta terrot gnome motobécane mobylette vélosolex rikuo meguro asahi
планета юпитер-3 юпитер-4 юпитер-5 l&k laurin volvo saab scania газ ваз зил амо москвич заз уаз маз камаз руссо-балт победа волга жигули запорожец
hindustan maruti tata premier shanghai jiefang dongfeng hongqi berliet om iveco alfa lancia panhard de pontiac oldsmobile dodge cadillac nash vauxhall hillman
standard rover jaguar mini bedford leyland commer mitsubishi mazda kawasaki norton velocette ariel dkw adler hanomag borgward audi wanderer horch'''.split())

def num(v):
    if isinstance(v, (int, float)): return float(v)
    if isinstance(v, str):
        m = re.search(r'\d+(?:[.,]\d+)?', v)
        if m: return float(m.group(0).replace(',', '.'))
    return None

def short(name):
    n = re.sub(r'\s*\((?!1[89]\d\d\))[^)]*\)?', '', name or '').strip()   # «(Typ 1, „Brezel“)» долой, год «(1938)» оставить
    n = re.split(r';| → | \+ | и | или |, | / | – | — ', n)[0]                 # «Jawa 175 Villiers; конкурент ČZ 175» → «Jawa 175 Villiers»
    n = re.sub(r'\s\d+(?:[.,]\d+)?\s?(?:cc|ci|cuin|см³)\b', '', n)          # объём мотора в названии не нужен
    n = re.sub(r'\s(?:boxer|SV|OHV|side-valve|flathead|V-twin|two-stroke)\b', '', n)
    n = re.sub(r'\s+', ' ', n).replace('\\', '').replace("'", '’').strip()
    if len(n) > 40: n = n[:40].rsplit(' ', 1)[0]
    return n.rstrip(' ,;—–-/')

def named(model):
    """название — имя модели, а не описание («серия 216 cuin six», «лёгкие грузовики (серии AC–AK)»)"""
    return bool(model) and not re.match(r'[а-яё]', model.strip())

def load():
    rows = []
    for fn in sorted(glob.glob(os.path.join(SRC, 'cars-*.jsonl')) + glob.glob(os.path.join(SRC, 'moto-refs*.jsonl'))):
        base = os.path.basename(fn); own = bool(re.fullmatch(r'cars-(%s)(-\d+)?\.jsonl' % '|'.join(LANDS), base))
        for i, line in enumerate(open(fn, encoding='utf-8'), 1):
            if not line.strip(): continue
            try: x = json.loads(line)
            except json.JSONDecodeError: continue
            x['_f'] = base; x['_own'] = own; rows.append(x)
    return rows

def fills():
    """research/0.80/refs/fill-*.jsonl — добор мощности к строкам, где первый помощник назвал модель, но не нашёл числа"""
    F = {}
    for fn in sorted(glob.glob(os.path.join(SRC, 'fill-*.jsonl'))):
        for line in open(fn, encoding='utf-8'):
            if not line.strip(): continue
            try: x = json.loads(line)
            except json.JSONDecodeError: continue
            if num((x.get('engine') or {}).get('hp')): F[(x.get('country'), x.get('class'), int(x.get('from') or 0))] = x
    return F

def overrides():
    """research/0.80/refs/overrides.tsv: страна, класс, год «с», действие (drop | n=… | hp=…), почему — правки основного чата после сверки"""
    O = {}; fn = os.path.join(SRC, 'overrides.tsv')
    if os.path.exists(fn):
        for line in open(fn, encoding='utf-8'):
            f = line.rstrip('\n').split('\t')
            if len(f) >= 4 and not line.startswith('#'): O.setdefault((f[0], f[1], int(f[2])), []).append(f[3])
    return O

def main():
    rows = load(); data = collections.OrderedDict(); skipped = []; used = 0; OV = overrides(); FILL = fills(); filled = 0
    for c in LANDS:
        for cls in CAR + MOTO:
            L = [x for x in rows if x.get('country') == c and x.get('class') == cls and isinstance(x.get('from'), (int, float)) and x.get('model')]
            if not L: continue
            own = [x for x in L if x['_own']]; cover = [(int(x['from']), int(x.get('to') or x['from'])) for x in own]
            L = own + [x for x in L if not x['_own'] and not any(a <= int(x.get('to') or x['from']) and int(x['from']) <= b for a, b in cover)]
            L.sort(key=lambda x: x['from'])
            out = []
            for x in L:
                y = int(x['from']); to = int(x.get('to') or y); e = x.get('engine') or {}; hp = num(e.get('hp')); model = x['model']
                f = FILL.get((c, cls, y))
                if f and (not hp or not named(model)):
                    hp = num(f['engine']['hp']); filled += 1
                    if f.get('model') and not named(model): model = f['model']
                    if f.get('maker'): x = dict(x, maker=f['maker'])
                acts = OV.get((c, cls, y), [])
                if 'drop' in acts: continue
                for a in acts:
                    if a.startswith('n='): model = a[2:]
                    if a.startswith('hp='): hp = float(a[3:])
                if out and out[-1]['y'] == y: continue
                if not named(model) or not hp or hp <= 0:
                    skipped.append((c, cls, y, to, model, 'нет мощности' if named(model) else 'не название модели', x['_f']))
                    if not (out and 'n' not in out[-1]): out.append(collections.OrderedDict(y=y, t=to))     # пропуск: с этого года — мировой эталон
                    else: out[-1]['t'] = to
                    continue
                mk = (x.get('maker') or '').split('(')[0].split('/')[0].strip()
                nm = short(model); first = nm.split()[0].lower() if nm.split() else ''
                if re.match(r'[А-ЯЁ«]', nm):                                   # советские имена самодостаточны: «Москвич-407», «ГАЗ-51», «Иж-56»
                    nm = re.sub(r'^(?:МЗМА|Ижевский \S+ завод|Ижевский мотозавод|Иж(?= Планета| Юпитер))\s+', '', nm)
                    nm = re.sub(r'^(Планета|Юпитер)', r'Иж \1', nm)
                elif mk and first not in KNOWN and not nm.lower().startswith(mk.split()[0].lower()): nm = (mk + ' ' + nm)[:44]
                hpv = round(hp, 1) if hp < 20 else int(round(hp))
                if out and out[-1].get('n') == nm and out[-1].get('hp') == hpv: out[-1]['t'] = to; continue    # тот же эталон, период продлён
                r = collections.OrderedDict(y=y, n=nm, hp=hpv)
                if mk: r['mk'] = mk[:30]
                r['t'] = to
                if x.get('local') is False: r['imp'] = 1
                out.append(r); used += 1
            while out and 'n' not in out[-1]: out.pop()
            if any('n' in r for r in out): data.setdefault(c, collections.OrderedDict())[cls] = out
    js = ['/* ================= 0.80, блок 5: ЭТАЛОНЫ КЛАССОВ ПО СТРАНЕ И ГОДУ — ДАННЫЕ =================',
          '   Собрано tools/gen_refs80.py из исследований research/0.80/refs/ (у каждой строки там — источник на каждое число).',
          '   Руками не править: менять исследование или правила генератора. y — с какого года, n — модель, hp — мощность, mk — марка,',
          '   t — по какой год (потом ещё пять лет, дальше — мировой эталон),',
          '   imp — ввозная (своего выпуска в классе не было); строка без n — пропуск: модель известна, мощность не найдена. */',
          'Object.assign(REF80,' + json.dumps(data, ensure_ascii=False, separators=(',', ':')).replace('"y":', 'y:').replace('"n":', 'n:').replace('"hp":', 'hp:').replace('"mk":', 'mk:').replace('"d":', 'd:').replace('"b":', 'b:').replace('"imp":', 'imp:').replace('"t":', 't:') + ');', '']
    js[5] = re.sub(r'"(%s)":' % '|'.join(LANDS + CAR + MOTO), lambda m: m.group(1) + ':', js[5]).replace('},{y:', '},\n    {y:').replace(']},', ']},\n ').replace('],', '],\n  ')
    open(OUT, 'w', encoding='utf-8').write('\n'.join(js))
    rep = ['# Эталоны классов: что вошло в игру и что нет', '', 'Собирает `tools/gen_refs80.py`. В игру: %d строк.' % used, '',
           '| Страна | ' + ' | '.join(CAR + MOTO) + ' |', '|---|' + '---|' * len(CAR + MOTO)]
    for c in LANDS:
        rep.append('| %s | ' % c + ' | '.join(('%d (%d–%d)' % (sum(1 for r in data[c][k] if 'n' in r), data[c][k][0]['y'], max(r.get('t', r['y']) for r in data[c][k]))) if c in data and k in data[c] else '—' for k in CAR + MOTO) + ' |')
    rep += ['', '## Строки без мощности или без названия модели (в игре на эти годы — мировой эталон)', '']
    rep += ['- %s, %s, %s–%s: %s — %s (`%s`)' % s for s in skipped]
    open(os.path.join(SRC, 'refs-report.md'), 'w', encoding='utf-8').write('\n'.join(rep) + '\n')
    print('в игру строк:', used, '| из них с добранной мощностью:', filled, '| без мощности:', len(skipped), '| стран:', len(data))
    for c in data: sys.stdout.write('  %s %s\n' % (c, {k: sum(1 for r in v if 'n' in r) for k, v in data[c].items()}))

if __name__ == '__main__':
    main()
