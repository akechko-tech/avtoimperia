#!/usr/bin/env python3
"""0.80, блок 12: паспорта облика легенд и точные фото — из исследований в данные игры.

Читает research/0.80/looks/legends-part*.jsonl (помощники) и looks-auto.jsonl (карточки статей и поиск Commons, tools/looks_auto.py),
сводит по id легенды (у помощника — приоритет, пустое добирается из карточки), пишет:
  game/src/js/46l2-legend-looks-data.js — LEGEND_LOOK80 {id: {y, len, wid, hgt, wb, ph, phY}} и PHOTO_FILE['L80 <id>'];
  research/0.80/looks/photo-table.tsv    — таблица для автора: легенда → файл → год на фото → совпадает ли (±2).
Руками данные не править: менять исследование и запускать снова."""
import json, os, re, glob
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
# не снимок машины: графики, таблицы, реклама, катафалки, интерьер
NOPE = re.compile(r'produktionszahl|statisti|chart|graph|diagram|hearse|leichenwagen|advert|brochure|prospekt|interior|innenraum|engine|motor\b|logo|emblem|badge|plan|drawing|map|stamp|briefmarke|\.svg$', re.I)
LOOKS = os.path.join(ROOT, 'research', '0.80', 'looks')

def load(fn):
    out = []
    for ln in open(fn, encoding='utf-8'):
        ln = ln.strip()
        if not ln:
            continue
        try:
            out.append(json.loads(ln))
        except Exception:
            pass
    return out

def num(v):
    try:
        v = float(v)
        return int(round(v)) if 300 < v < 20000 else None
    except Exception:
        return None

def main():
    rows = [ln.rstrip('\n').split('\t') for ln in open(os.path.join(LOOKS, 'lists', 'legends.tsv'), encoding='utf-8')][1:]
    meta = {r[0]: r for r in rows if not r[0].startswith('h80_')}
    look = {}
    srcs = sorted(glob.glob(os.path.join(LOOKS, 'legends-part*.jsonl'))) + [os.path.join(LOOKS, 'looks-auto.jsonl')]
    for fn in srcs:
        if not os.path.exists(fn):
            continue
        auto = fn.endswith('looks-auto.jsonl')
        for r in load(fn):
            for lid in r.get('ids') or []:
                if lid not in meta:
                    continue
                L = look.setdefault(lid, {'src': {}})
                d = r.get('dims') or {}
                for k in ('len', 'wid', 'hgt', 'wb'):
                    if not L.get(k) and num(d.get(k)):
                        L[k] = num(d.get(k)); L['src'][k] = (r.get('src') or {}).get('dims') or (r.get('src') or {}).get(k)
                ph = r.get('photo') or None
                y = int(meta[lid][4])
                if ph and ph.get('file') and not L.get('ph') and not NOPE.search(ph['file']):
                    try:
                        py = int(ph.get('year')) if ph.get('year') else None
                    except Exception:
                        py = None
                    # подбор по названию (без помощника): в имени файла должны быть слова названия модели
                    if py and (ph.get('auto') or auto):
                        q = (meta[lid][7] or r.get('model') or '').replace('(', ' ').replace(')', ' ')
                        words = [w for w in re.findall(r'[A-Za-z0-9]{3,}', q) if not re.fullmatch(r'\d{4}', w) and w.lower() not in ('first', 'generation', 'second', 'third', 'company', 'motor', 'car', 'automobile')]
                        if not words or sum(1 for w in words if w.lower() in ph['file'].lower()) < min(2, len(words)):
                            py = None
                    if py and abs(py - y) <= 2:
                        L['ph'] = ph['file'][5:] if ph['file'].startswith('File:') else ph['file']; L['phY'] = py; L['phAuto'] = bool(ph.get('auto') or auto)
                    else:
                        L.setdefault('phBad', (ph['file'], py))
    data, pf, table = {}, {}, []
    for lid, r in meta.items():
        L = look.get(lid, {})
        y = int(r[4])
        o = {'y': y}
        for k in ('len', 'wid', 'hgt', 'wb'):
            if L.get(k):
                o[k] = L[k]
        if L.get('ph'):
            o['ph'] = 1; pf['L80 ' + lid] = L['ph']
        if len(o) > 1:
            data[lid] = o
        bad = L.get('phBad')
        table.append('\t'.join([lid, r[3], str(y), L.get('ph') or (bad[0] if bad else ''), str(L.get('phY') or (bad[1] if bad else '') or ''),
                                'да' if L.get('ph') else ('нет' if bad else 'нет снимка'), 'подбор по названию файла' if L.get('phAuto') else ('помощник' if L.get('ph') else ''),
                                ' '.join(f'{k}={L[k]}' for k in ('len', 'wid', 'hgt', 'wb') if L.get(k)) or 'размеров нет']))
    # эталоны классов: снимок с годом эталона ±2 (tools: research/0.80/tools/rivals_photo.py); прежние точные файлы не трогаем
    rp, rtab = {}, []
    fn = os.path.join(LOOKS, 'rivals-photo.jsonl')
    if os.path.exists(fn):
        for r in load(fn):
            if NOPE.search(r['file']): continue
            rp[r['name']] = r['file']; rtab.append('\t'.join([r['name'], str(r['y']), r['file'], str(r['year']), 'да', 'подбор по названию файла']))
    open(os.path.join(LOOKS, 'rivals-photo-table.tsv'), 'w', encoding='utf-8').write('эталон\tгод\tфайл Commons\tгод на снимке\tсовпадает (±2)\tкак выбран\n' + '\n'.join(rtab) + '\n')
    js = ['/* ================= 0.80, блок 12: ПАСПОРТА ОБЛИКА ЛЕГЕНД — ДАННЫЕ =================',
          '   Собрано tools/gen_looks80.py из research/0.80/looks/ (у каждого числа там — адрес источника). Руками не править.',
          '   y — год легенды; len, wid, hgt, wb — длина, ширина, высота, база, мм; ph — есть снимок того же поколения (год ±2). */',
          'const LEGEND_LOOK80=' + json.dumps(data, ensure_ascii=False, separators=(',', ':')) + ';',
          'Object.assign(PHOTO_FILE,' + json.dumps(pf, ensure_ascii=False, separators=(',', ':')) + ');',
          '// эталоны классов (ТЗ 8.46, п. 1): снимок того же года ±2; где у эталона уже был точный файл — он остаётся',
          'const RIVAL_PHOTO80=' + json.dumps(rp, ensure_ascii=False, separators=(',', ':')) + ';',
          'for(const t in RIVAL_PHOTO80)if(!(t in PHOTO_FILE))PHOTO_FILE[t]=RIVAL_PHOTO80[t];']
    open(os.path.join(ROOT, 'game', 'src', 'js', '46l2-legend-looks-data.js'), 'w', encoding='utf-8').write('\n'.join(js) + '\n')
    open(os.path.join(LOOKS, 'photo-table.tsv'), 'w', encoding='utf-8').write('id\tлегенда\tгод\tфайл Commons\tгод на снимке\tсовпадает (±2)\tкак выбран\tразмеры, мм\n' + '\n'.join(table) + '\n')
    nd = sum(1 for v in data.values() if v.get('len'))
    print(f'легенд: {len(meta)}, с размерами: {nd}, со снимком своего поколения: {len(pf)}; эталонов со снимком года: {len(rp)}')

if __name__ == '__main__':
    main()
