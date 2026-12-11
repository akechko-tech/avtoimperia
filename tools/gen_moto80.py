#!/usr/bin/env python3
"""0.80, блок 7 (ТЗ 4.17, 8.7, 8.24): мотогонки — research/0.80/moto/{tt,wc,nat,jp}.jsonl → game/src/js/02h-moto80-data.js.

Запись на гонку года: {k, y, m (0–11), d, d2, n (название), c (страна ISO, нижний регистр), s (tt | wc | nat | jp), v (трасса), lap (км),
 r (этап чемпионата), cl: [[класс, название, кругов, км, победитель, марка, марка 2-го, марка 3-го]], src}
Чемпионы мира: MOTO_CH80[год][класс] = [гонщик, марка].
Гонки без даты ставятся в месяц по обычаю серии (TT — июнь, Ульстер — август и т. п.) с пометкой «день — оценка» (поле e:1).
"""
import glob, json, os, re

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'research/0.80/moto')
OUT = os.path.join(ROOT, 'game/src/js/02h-moto80-data.js')
# обычный месяц серии (0–11) — где в источнике даты нет
MON = {'tt': 5, 'ulster': 7, 'dutchtt': 6, 'belgium': 6, 'germany': 6, 'france': 6, 'italy': 8, 'nations': 8, 'switzerland': 7, 'europe': 6}
RU = {'tt': 'Турист Трофи', 'wc': 'Гран-при', 'ulster': 'Гран-при Ольстера', 'dutchtt': 'Dutch TT (Ассен)', 'belgium': 'Гран-при Бельгии (мото)',
      'germany': 'Гран-при Германии (мото)', 'france': 'Гран-при Франции (мото)', 'italy': 'Гран-при наций (Монца)', 'nations': 'Гран-при наций (Монца)',
      'switzerland': 'Гран-при Швейцарии (мото)', 'europe': 'Гран-при Европы (мото)'}
CRU = {'im': 'острова Мэн', 'gb': 'Великобритании', 'nl': 'Нидерландов', 'be': 'Бельгии', 'de': 'Германии', 'fr': 'Франции', 'it': 'Италии', 'ch': 'Швейцарии',
       'es': 'Испании', 'se': 'Швеции', 'fi': 'Финляндии', 'cs': 'Чехословакии', 'cz': 'Чехословакии', 'at': 'Австрии', 'jp': 'Японии', 'us': 'США', 'ar': 'Аргентины',
       'ca': 'Канады', 'yu': 'Югославии', 'ie': 'Ирландии', 've': 'Венесуэлы', 'br': 'Бразилии', 'pt': 'Португалии', 'za': 'ЮАР', 'my': 'Малайзии', 'au': 'Австралии',
       'hu': 'Венгрии', 'sm': 'Сан-Марино', 'ru': 'России', 'id': 'Индонезии', 'dd': 'ГДР', 'su': 'СССР'}


def short(s, n):
    s = re.sub(r'\s+', ' ', str(s or '')).strip()
    return s if len(s) <= n else s[:n - 1] + '…'


def main():
    out, ch = [], {}
    for fn in sorted(glob.glob(os.path.join(SRC, '*.jsonl'))):
        for line in open(fn, encoding='utf-8'):
            if not line.strip(): continue
            x = json.loads(line); k = x.get('key', '')
            if k.endswith('-champ'):
                y = int(re.findall(r'\d{4}', k)[0]); C = x.get('champ') or {}
                ch[y] = {c: [short((v or {}).get('rider'), 40), short((v or {}).get('make'), 24)] for c, v in C.items() if v}
                continue
            y = int(re.findall(r'(\d{4})', k)[-1]); d = (x.get('date') or {})
            ser = x.get('series') or k.split('-')[0]; c = (x.get('country') or '').lower()
            sub = k.split('-')[1] if ser == 'nat' else ser
            r = {'k': k, 'y': y, 's': ser}
            if d.get('from'):
                r['d'] = d['from'][:10]; r['m'] = int(d['from'][5:7]) - 1
                if d.get('to') and d['to'] != d['from']: r['d2'] = d['to'][:10]
            else:
                r['m'] = MON.get(sub, 6); r['e'] = 1
            nm = (x.get('name') or {}).get('ru')
            if not nm:
                if ser == 'tt': nm = 'Турист Трофи'
                elif ser == 'wc': nm = 'Турист Трофи' if c == 'im' else 'Гран-при Ольстера' if (c == 'gb' and y < 1977) else 'Гран-при ' + CRU.get(c, c.upper()) + ' (мото)'
                elif ser == 'jp': nm = short((x.get('name') or {}).get('orig'), 50)
                else: nm = RU.get(sub, short((x.get('name') or {}).get('orig'), 50))
            r['n'] = nm; r['c'] = c
            v = x.get('venue') or {}
            if v.get('name'): r['v'] = short(v['name'], 50)
            if v.get('lap_km'): r['lap'] = round(float(v['lap_km']), 3)
            if x.get('round'): r['r'] = str(x['round'])
            cl = []
            for q in x.get('classes') or []:
                if not q.get('winner') and not q.get('make'): continue
                cl.append([str(q.get('cls') or q.get('cc') or ''), short(q.get('name'), 24), q.get('laps'), q.get('dist_km'),
                           short(q.get('winner'), 40), short(q.get('make'), 24), short(q.get('p2'), 24), short(q.get('p3'), 24)])
            if not cl: continue
            r['cl'] = cl
            S = x.get('sources') or {}
            u = next((s.get('url') for s in S.values() if isinstance(s, dict) and s.get('url')), None)
            if u: r['src'] = u
            out.append(r)
    # Турист Трофи 1949–1976 — этап чемпионата мира: одна гонка (TT с полной таблицей классов), с номером этапа
    tt = {r['y']: r for r in out if r['s'] == 'tt'}
    drop = set()
    for r in out:
        if r['s'] == 'wc' and r['c'] == 'im' and r['y'] in tt:
            T = tt[r['y']]; T['r'] = r.get('r'); T['wc'] = 1; drop.add(r['k'])
            if not T.get('d') and r.get('d'): T['d'] = r['d']; T['m'] = r['m']; T.pop('e', None)
    out = [r for r in out if r['k'] not in drop]
    out.sort(key=lambda r: (r['y'], r['m'], r['k']))
    js = ('/* 0.80, блок 7 (ТЗ 4.17, 8.7, 8.24): мотогонки — сгенерировано tools/gen_moto80.py из research/0.80/moto. Не править руками. */\n'
          'const MRACES80=' + json.dumps(out, ensure_ascii=False, separators=(',', ':')) + ';\n'
          'const MOTO_CH80=' + json.dumps(ch, ensure_ascii=False, separators=(',', ':')) + ';\n')
    open(OUT, 'w', encoding='utf-8').write(js)
    print(f'{len(out)} гонок, чемпионов {len(ch)} лет, {len(js)//1024} КБ; без даты {sum(1 for r in out if r.get("e"))}')


if __name__ == '__main__':
    main()
