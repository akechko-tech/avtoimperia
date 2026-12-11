#!/usr/bin/env python3
"""Разбор французской статьи о Гран-при: карточка «Infobox Course de Formule 1» (погода, время и средняя скорость победителя),
таблица заявок «Coureurs inscrits» (модель и номер шасси), час старта из текста."""
import re, sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import parse, wk
from parse import clean

NUMW = {'midi': 12, 'treize': 13, 'quatorze': 14, 'quinze': 15, 'seize': 16, 'dix-sept': 17, 'dix-huit': 18, 'onze': 11, 'dix': 10, 'neuf': 9}
MINW = {'trente': 30, 'quinze': 15, 'quarante-cinq': 45, 'et demie': 30, 'quarante': 40, 'vingt': 20, 'dix': 10, 'cinq': 5}


def fnum(v):
    v = clean(v).replace(' ', '').replace('\xa0', '').replace(' ', '').replace(',', '.')
    m = re.search(r'\d+(?:\.\d+)?', v)
    return float(m.group(0)) if m else None


def heure(v):
    """{{heure|2|58|09|7}} → ('2:58:09.7', секунды)."""
    m = re.search(r'\{\{heure\|(\d*)\|(\d*)\|(\d*)\|?(\d*)', v or '', re.I)
    if not m:
        return None, None
    h, mi, s, f = (m.group(1) or '0'), (m.group(2) or '0'), (m.group(3) or '0'), m.group(4) or ''
    t = '%d:%02d:%02d' % (int(h), int(mi), int(s)) + ('.' + f if f else '')
    return t, int(h) * 3600 + int(mi) * 60 + float(s + ('.' + f if f else ''))


def frclean(v):
    v = re.sub(r'\{\{[A-ZÉ]{3}(?: \([^)]*\))?-d\}\}|\{\{drapeau\|[^}]*\}\}', '', v or '')
    v = re.sub(r'\{\{Note\|.*?\}\}(?!\})', '', v, flags=re.S)
    v = re.sub(r'\{\{n°\|?\}\}', '№', v)
    return clean(v)


def parse_fr(text, winner):
    o = {}
    box = wk.infobox(text, r'Infobox Course de Formule 1')
    if not box:
        return o
    o['nom'] = clean(box.get('nom')) or None
    o['meteo'] = clean(box.get('météo')) or None
    o['laps'] = fnum(box.get('nombre de tours')) if box.get('nombre de tours', '').strip() else None
    o['lap_km'] = fnum(box.get('longueur du circuit km')) if box.get('longueur du circuit km', '').strip() else None
    o['dist_km'] = fnum(box.get('distance de course km')) if box.get('distance de course km', '').strip() else None
    tv = box.get('temps total vainqueur', '')
    o['time'], o['secs'] = heure(tv)
    m = re.search(r'vitesse moyenne\s*:\s*([\d\s,. \xa0]+)\s*km/h', clean(tv))
    o['avg_kmh'] = fnum(m.group(1)) if m else None
    o['winner'] = frclean(box.get('pilote vainqueur')) or None
    o['affluence'] = clean(box.get('affluence') or box.get('spectateurs')) or None
    # заявки
    if winner:
        last = winner.split(' / ')[0].split()[-1]
        for pos, rows in parse.tables(text):
            hdr = None
            for i, r in enumerate(rows[:3]):
                h = [frclean(c.lstrip('!')).lower() for c in r]
                if any(x.startswith('mod') for x in h) and any(x.startswith('pilote') for x in h):
                    hdr = (h, i)
                    break
            if not hdr:
                continue
            h, i = hdr
            ip, im = parse.col(h, 'pilote'), parse.col(h, 'mod')
            ic = next((k for k, x in enumerate(h) if 'châssis' in x or 'chassis' in x), None)
            imo, ipn, ico = parse.col(h, 'moteur'), parse.col(h, 'pneu'), parse.col(h, 'constructeur')
            for r in rows[i + 1:]:
                c = [frclean(x.lstrip('!')) for x in r]
                if len(c) == len(h) and last in c[ip]:
                    o['entry'] = {'model': c[im] or None, 'chassis_no': c[ic] if ic is not None else None, 'engine': c[imo] if imo is not None else None,
                                  'tyres': (re.findall(r'\{\{(\w+)\}\}', r[ipn]) or [c[ipn]])[0] if ipn is not None else None,
                                  'constructor': c[ico] if ico is not None else None}
                    break
            if o.get('entry'):
                break
    # час старта: фразы о старте с указанием часа
    body = re.sub(r'<ref[^>]*/>|<ref[^>]*>.*?</ref>', '', text, flags=re.S)
    i = body.find('roulement de la course')
    seg = clean(body[i:i + 6000]) if i > 0 else ''
    st = None
    for sent in re.split(r'(?<=[.!?])\s+', seg):
        if not re.search(r'd[ée]part|libère|lâche|abaisse|drapeau|s\'élance|feu vert|feux', sent, re.I):
            continue
        m = re.search(r"\bà\s+(\d{1,2})\s*(?:h|heures?)\s*(\d{2})?\b", sent)
        if m and 9 <= int(m.group(1)) <= 18:
            st = ('%02d:%s' % (int(m.group(1)), m.group(2) or '00'), sent, m.start(), m.end())
            break
        m = re.search(r"\bà\s+(midi|treize|quatorze|quinze|seize|dix-sept|onze)(?:\s+heures?)?(?:\s+(trente|quinze|quarante-cinq|et demie|vingt|quarante|dix|cinq))?\b", sent)
        if m:
            st = ('%02d:%02d' % (NUMW[m.group(1)], MINW.get(m.group(2) or '', 0)), sent, m.start(), m.end())
            break
    if st:
        o['start_time'] = st[0]
        # короткий фрагмент фразы вокруг названного часа (не длиннее одной короткой фразы)
        a = max(0, st[2] - 60)
        frag = st[1][a:st[3] + 15]
        frag = re.sub(r'^\S*\s', '', frag) if a > 0 else frag
        frag = re.sub(r'^.*==\s*', '', frag)
        o['start_quote'] = ('…' if a > 0 else '') + frag.strip() + ('…' if st[3] + 15 < len(st[1]) else '')
    # погода из текста, если в карточке нет
    if not o.get('meteo') and seg:
        for sent in re.split(r'(?<=[.!?])\s+', seg[:2500]):
            if re.search(r"\b(il fait|il pleut|pluie|temps (?:est|était)|soleil|ensoleillé|brouillard|averse|piste (?:est )?(?:sèche|humide|mouillée|détrempée)|ciel)\b", sent, re.I):
                o['meteo_text'] = re.sub(r'^.*==\s*', '', sent)[:120]
                break
    return o


if __name__ == '__main__':
    import pages, json
    for t in sys.argv[1:]:
        x, s = pages.get('fr', t)
        print(json.dumps(parse_fr(x, 'Maurice Trintignant' if '1955' in t else 'Jean-Pierre Jabouille'), ensure_ascii=False, indent=1))
