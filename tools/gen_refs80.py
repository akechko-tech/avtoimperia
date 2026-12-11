#!/usr/bin/env python3
"""Собирает данные эталонов классов по стране и году (ТЗ 8.30, 8.31) из исследований помощников
research/0.80/refs/cars-*.jsonl и moto-refs*.jsonl в game/src/js/10o2-refs80-data.js.

Правила:
  * строка идёт в игру, только если у неё есть модель и мощность мотора (л. с.); остальные — в отчёт (refs-report.md);
  * пустой период (война, нет данных) не обрывает ряд: действует предыдущая строка;
  * файл страны (cars-de.jsonl) главнее общего (cars-west.jsonl, cars-east.jsonl), если периоды пересекаются;
  * кузов эталона для малых машин задаётся правилом по классу и году (см. BODY), остальные узлы — «как у всех в этом году».
Запуск из корня репозитория: python3 tools/gen_refs80.py
"""
import glob, json, os, re, collections
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'research', '0.80', 'refs')
OUT = os.path.join(ROOT, 'game', 'src', 'js', '10o2-refs80-data.js')
CAR = ['people', 'middle', 'lux', 'sport', 'van', 'truck', 'mini']
MOTO = ['moto', 'moside', 'scooter', 'moped']
LANDS = ['us', 'uk', 'fr', 'de', 'it', 'ru', 'jp', 'se', 'cz', 'kr', 'cn', 'in']

def num(v):
    if isinstance(v, (int, float)): return float(v)
    if isinstance(v, str):
        m = re.search(r'\d+(?:[.,]\d+)?', v)
        if m: return float(m.group(0).replace(',', '.'))
    return None

def short(name):
    n = re.sub(r'\s*\((?![0-9]{4}\))[^)]*\)', '', name or '').strip()      # «(Typ 1, „Brezel“)» долой, «(1935)» оставить
    n = re.sub(r'\s+', ' ', n).replace('\\', '').replace("'", '’')
    return n[:48].rstrip(' ,;—–-')

def body(cls, c, y, kg):
    """кузов эталона: только там, где мировой ряд заведомо не тот (малые машины вне США)"""
    if cls == 'mini': return 'b75' if y >= 1967 else 'b31' if y >= 1936 else None
    if cls == 'people' and c != 'us':
        if y >= 1991: return 'b84'
        if y >= 1975: return 'b72'
        if y >= 1960: return 'b70' if (kg or 0) >= 800 else 'b34'
        if y >= 1946: return 'b34'
    return None

def load():
    rows = []
    for fn in sorted(glob.glob(os.path.join(SRC, 'cars-*.jsonl')) + glob.glob(os.path.join(SRC, 'moto-refs*.jsonl'))):
        base = os.path.basename(fn); own = bool(re.fullmatch(r'cars-(%s)\.jsonl' % '|'.join(LANDS), base))
        for i, line in enumerate(open(fn, encoding='utf-8'), 1):
            if not line.strip(): continue
            try: x = json.loads(line)
            except json.JSONDecodeError: continue
            x['_f'] = base; x['_own'] = own; rows.append(x)
    return rows

def main():
    rows = load(); data = collections.OrderedDict(); skipped = []; used = 0
    for c in LANDS:
        for cls in CAR + MOTO:
            L = [x for x in rows if x.get('country') == c and x.get('class') == cls and isinstance(x.get('from'), (int, float))]
            if not L: continue
            L.sort(key=lambda x: (x['from'], 0 if x['_own'] else 1))
            out = []; seen = set()
            for x in L:
                y = int(x['from'])
                if y in seen: continue          # тот же период из общего файла — уступает файлу страны
                e = x.get('engine') or {}; hp = num(e.get('hp')); model = x.get('model')
                if not model or not hp or hp <= 0:
                    if model: skipped.append((c, cls, y, x.get('to'), model, 'нет мощности', x['_f']))
                    continue
                seen.add(y)
                mk = (x.get('maker') or '').split('(')[0].split('/')[0].strip()
                nm = short(model); w = mk.split()[0].lower() if mk else ''
                alias = {'volkswagen': 'vw', 'mercedes-benz': 'mercedes', 'fuji': 'rabbit', 'shin': 'silver', 'piaggio': 'vespa', 'innocenti': 'lambretta', 'glas': 'goggomobil', 'solex': 'vélosolex', 'motobécane': 'mobylette'}
                if w and not nm.lower().startswith(w) and not nm.lower().startswith(alias.get(w, '\0')) and not re.match(r'[«A-ZА-Я][\w«»-]+ ', nm[:0] + ('' if cls in MOTO else '')):
                    first = nm.split()[0].lower() if nm.split() else ''
                    known = {'ford', 'chevrolet', 'buick', 'opel', 'vw', 'fiat', 'renault', 'peugeot', 'citroën', 'simca', 'austin', 'morris', 'datsun', 'toyota', 'toyopet', 'nissan', 'honda', 'škoda', 'tatra', 'mercedes-benz', 'bmw', 'porsche', 'benz', 'lloyd', 'goggomobil', 'triumph', 'bsa', 'harley-davidson', 'indian', 'jawa', 'moto', 'ducati', 'cagiva', 'yamaha', 'иж', 'урал', 'днепр', 'м-72', 'л-300', 'пмз-а-750', 'vespa', 'lambretta', 'rabbit', 'silver', 'heinkel', 'nsu', 'zündapp', 'husqvarna', 'monark', 'royal', 'enfield', 'hero', 'yezdi', 'jialing', 'xingfu', 'chang', 'daelim', 'kia-honda', 'bajaj', 'kinetic', 'tvs', 'рига-13', 'карпаты', 'верховина', 'babetta', 'čezeta', 'terrot', 'gnome', 'motobécane', 'mobylette', 'vélosolex', 'rikuo', 'meguro', 'asahi', 'планета', 'юпитер-3', 'юпитер-4', 'юпитер-5', 'l&k', 'laurin'}
                    if first not in known: nm = (mk.split('(')[0].strip() + ' ' + nm)[:48]
                r = collections.OrderedDict(y=y, n=nm, hp=round(hp, 1) if hp < 20 else int(round(hp)))
                if mk: r['mk'] = mk[:30]
                b = body(cls, c, y, num(x.get('kg')))
                if b: r['d'] = {'b': b}
                if x.get('local') is False: r['imp'] = 1
                out.append(r); used += 1
            if out: data.setdefault(c, collections.OrderedDict())[cls] = out
    js = ['/* ================= 0.80, блок 5: ЭТАЛОНЫ КЛАССОВ ПО СТРАНЕ И ГОДУ — ДАННЫЕ =================',
          '   Собрано tools/gen_refs80.py из исследований research/0.80/refs/ (у каждой строки там — источник на каждое число).',
          '   Руками не править: менять исследование или правила генератора. y — с какого года, n — модель, hp — мощность, mk — марка,',
          '   d — узлы, которые у эталона свои (кузов малой машины), imp — в стране своего выпуска в классе не было. */',
          'Object.assign(REF80,' + json.dumps(data, ensure_ascii=False, separators=(',', ':')).replace('"y":', 'y:').replace('"n":', 'n:').replace('"hp":', 'hp:').replace('"mk":', 'mk:').replace('"d":', 'd:').replace('"b":', 'b:').replace('"imp":', 'imp:') + ');', '']
    js[4] = re.sub(r'"(%s)":' % '|'.join(LANDS + CAR + MOTO), lambda m: m.group(1) + ':', js[4]).replace('},{y:', '},\n    {y:').replace(']},', ']},\n ').replace('],', '],\n  ')
    open(OUT, 'w', encoding='utf-8').write('\n'.join(js))
    rep = ['# Эталоны классов: что вошло в игру и что нет', '', 'Собирает `tools/gen_refs80.py`. В игру: %d строк.' % used, '',
           '| Страна | ' + ' | '.join(CAR + MOTO) + ' |', '|---|' + '---|' * len(CAR + MOTO)]
    for c in LANDS:
        rep.append('| %s | ' % c + ' | '.join(('%d (%d–)' % (len(data[c][k]), data[c][k][0]['y'])) if c in data and k in data[c] else '—' for k in CAR + MOTO) + ' |')
    rep += ['', '## Строки без мощности (в игру не вошли)', '']
    rep += ['- %s, %s, %s–%s: %s — %s (`%s`)' % s for s in skipped]
    open(os.path.join(SRC, 'refs-report.md'), 'w', encoding='utf-8').write('\n'.join(rep) + '\n')
    print('в игру строк:', used, '| без мощности:', len(skipped), '| стран:', len(data))
    for c in data: print(' ', c, {k: len(v) for k, v in data[c].items()})

if __name__ == '__main__':
    main()
