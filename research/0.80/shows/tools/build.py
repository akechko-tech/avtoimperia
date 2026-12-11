#!/usr/bin/env python3
"""Сборка passports.jsonl из частей parts/*.jsonl и списка игры. Сеть не трогает (снимки — только из кэша).
Запуск: python3 tools/build.py"""
import json, os, re, sys, glob, time, hashlib, collections
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import lib
from lib import wk
from makes import maker_of, clean_car

ROOT = lib.ROOT
GV = {  # место в игре → ключ площадки для сравнения с источником
 'Гран-Пале': 'grand palais', 'Порт-де-Версаль': 'porte de versailles', 'сад Тюильри': 'tuileries', 'Эрлс-Корт': 'earls court', 'зал «Олимпия»': 'olympia',
 'Бирмингем, Национальный выставочный центр': 'national exhibition centre', 'Хрустальный дворец': 'crystal palace', 'Имперский институт, Южный Кенсингтон': 'imperial institute',
 'Харуми': 'harumi', 'Макухари': 'makuhari', 'парк Хибия': 'hibiya', '«Маккормик-плейс»': 'mccormick', 'Международный амфитеатр': 'amphitheatre', '«Колизей», Чикаго': 'coliseum',
 '«Колизей»': 'coliseum', 'Мэдисон-сквер-гарден': 'madison square garden', 'Центр Джейкоба Джавица': 'javits', 'Гранд-Сентрал-Палас': 'grand central palace',
 'зал на Кайзердамм': 'kaiserdamm', 'новый зал на Кайзердамм': 'kaiserdamm', 'отель «Бристоль» на Унтер-ден-Линден': 'bristol', 'выставочный парк у Лертерского вокзала': 'landesausstellungs',
 'замок Валентино': 'valentino', 'Михайловский манеж': 'михайловск', 'стадион «Коракуэн»': 'korakuen', 'велотрек «Коракуэн»': 'korakuen'}
GC = {'Турин': 'torino', 'Милан': 'milano', 'Рим': 'roma', 'Франкфурт': 'frankfurt', 'Франкфурт-на-Майне': 'frankfurt', 'Берлин': 'berlin', 'Чикаго': 'chicago', 'Нью-Йорк': 'new york', 'Одесса': 'одесс', 'Венсенн': 'vincennes'}
MAIN = ['date', 'venue', 'organizer', 'visitors', 'exhibitors', 'debuts', 'facts', 'stand_price', 'image']
MRU = ['', 'январь', 'февраль', 'март', 'апрель', 'май', 'июнь', 'июль', 'август', 'сентябрь', 'октябрь', 'ноябрь', 'декабрь']


def cached_commons(name):
    u = wk._url('commons', name, action='raw')
    k = os.path.join(wk.CACHE, hashlib.sha1(u.encode()).hexdigest())
    if os.path.exists(k + '.txt'):
        return open(k + '.txt', encoding='utf-8').read()
    return '' if os.path.exists(k + '.404') else None


def lic_of(desc):
    """Автор и лицензия со страницы файла Commons (вики-текст)."""
    T = wk.templates(desc, r'Information|Artwork|Photograph')
    author = None
    if T:
        a = T[0][1].get('author') or T[0][1].get('Author') or T[0][1].get('artist') or T[0][1].get('photographer')
        if a:
            a = re.sub(r'\{\{(?:creator|Creator):([^}|]+)[^}]*\}\}', r'\1', a)
            a = re.sub(r'\{\{[Uu]ser\|([^}|]+)[^}]*\}\}', r'\1', a)
            a = re.sub(r'\[https?://\S+\s+([^\]]+)\]', r'\1', a)
            a = re.sub(r'\[\[(?:[^\]|]*\|)?([^\]]*)\]\]', r'\1', a)
            a = re.sub(r'\{\{[^{}]*\}\}', '', a)
            author = wk.plain(a).strip() or None
    lic = None
    m = re.search(r'\{\{\s*((?:PD|Cc|cc|CC|GFDL|Attribution|FAL|Nationaal Archief|Anefo|Copyrighted free use|[Ss]elf\s*\||KOGL|GODL|OGL|Licensed-PD|Flickr-no known|Bundesarchiv-License|Mindef|Agência Brasil|Gov\.uk)[^{}]*)\}\}', desc)
    if m:
        lic = re.sub(r'\s*\|\s*', ' | ', m.group(1).strip())[:90]
    if re.search(r'\{\{\s*Bild-Bundesarchiv|\{\{\s*Bundesarchiv', desc) and not lic:
        lic = 'cc-by-sa-3.0-de (Bundesarchiv)'
    if not lic:
        m = re.search(r'\|\s*License\s*=\s*([^\n|}]+)', desc)            # {{Credit line |License = CC-BY-SA-2.0}}
        if m:
            lic = m.group(1).strip()
    if not lic:
        # лицензия задана особым шаблоном источника ({{Geograph}}, {{LABW}}, {{RalfManteufel}}…): условия — на странице шаблона
        STD = r'int:|Information|Photograph|Artwork|Creator|en$|de$|fr$|it$|nl$|ru$|ja$|es$|zh|nan$|Object location|Location|Camera location|Credit line|Gallery|original|transferred|Information field|Landesarchiv-bw-image|Check categories|Uncategorized|DEFAULTSORT|Extracted|Image extracted|Retouched|Assessments|QualityImage|Flickr|User|uv$|Taken on|Other date|ISOdate|date|Unknown|anonymous|LangSwitch|Institution|Wikidata|ID-|Kit|other versions|Derived|Detail|mld|Multilingual|Size|Technique|Inscription|Commonscat|Remove|rotate|igen|Convert|Bad|Should|Personality|Trademark|Insignia|FoP|De minimis'
        cand = [t.strip() for t in re.findall(r'\{\{\s*([^|{}\n:]{2,40})\s*(?:\}\}|\|)', desc) if not re.match(STD, t.strip(), re.I)]
        if cand:
            lic = 'шаблон {{%s}} — условия на странице шаблона, не раскрыты' % cand[-1]
    if author and len(author) > 120:
        author = author[:117] + '…'
    return author, lic


def main():
    rows = lib.game_rows()
    parts, sources = collections.defaultdict(list), {}
    for f in sorted(glob.glob(os.path.join(ROOT, 'parts', '*.jsonl'))):
        sources.update(json.load(open(f[:-6] + '.sources.json', encoding='utf-8')))
        for n, l in enumerate(open(f, encoding='utf-8')):
            r = json.loads(l)
            r['_f'] = os.path.basename(f)
            parts[(r['h'], r['year'])].append(r)
    by_year = collections.defaultdict(list)
    for r in rows:
        by_year[(r['h'], int(r['y']))].append(r)
    # перенос: премьеры «italy» и «turin» в год, когда выставка шла в Милане/Риме
    for (h, y), L in list(parts.items()):
        if h == 'italy' or (h == 'turin' and (h, y) not in by_year):
            tgt = next((hh for hh in ('turin', 'milan', 'rome') if (hh, y) in by_year), None)
            if tgt and tgt != h:
                for r in L:
                    if r['add'].get('debuts') or h == 'italy':
                        r2 = dict(r, h=tgt, set={}, add={k: v for k, v in r['add'].items() if k in ('debuts', 'images')})
                        if h == 'turin':
                            r2['_moved'] = 'en-статья о Туринской выставке; по it-таблице выставка года шла в другом городе'
                        parts[(tgt, y)].append(r2)
    out, nf, extra = [], [], []
    used = set()
    # авиасалоны: записи не из игры — по одной на (салон, год) из частей
    air = sorted({k for k, L in parts.items() if k[0].startswith('air-') and any(r.get('kind') != 'air-extra' for r in L)}, key=lambda k: (k[1], k[0]))     # находки поиска сами салон не создают
    rows = rows + [{'id': '%s-%d' % k, 'h': k[0], 'y': str(k[1]), 'm': None, 'venue': '', 'facts': '', 'img': '', 'air': True} for k in air]
    for k in air:
        by_year[k].append({'m': 0})
    for g in rows:
        h, y, m = g['h'], int(g['y']), (int(g['m']) if g['m'] is not None else None)
        key = g['id']
        P = {'key': key, 'h': h, 'year': y, 'held': None, 'name': {'orig': None, 'ru': None}, 'date': {'from': None, 'to': None},
             'venue': {'name': None, 'city': None, 'country': None}, 'organizer': None, 'visitors': None, 'exhibitors': None, 'debuts': [], 'facts': [],
             'stand_price': {'value': None, 'unit': None, 'note': None}, 'awards': [], 'image': None,
             'game': ({'month': m + 1, 'month_index': m, 'venue': g['venue'], 'facts': g['facts'], 'img': g['img']} if m is not None else None), 'diff': [], 'missing': [], 'conflict': [], 'more': {}, 'src': {}, 'sources': {}}
        L = parts.get((h, y), [])
        used.add((h, y))
        twin = len(by_year[(h, y)]) > 1
        # несколько изданий в год у одного источника: берём ближайшее к месяцу игры
        chosen = []
        bysrc = collections.defaultdict(list)
        for r in L:
            d = (r['set'].get('date') or {})
            mm = int(d['from'][5:7]) if d.get('from') else d.get('month')
            bysrc[r['src']].append((mm, r))
        myslot = 'ab'[sorted(int(x['m']) for x in by_year[(h, y)]).index(m)] if twin else None
        for s in list(bysrc):
            if twin:
                bysrc[s] = [(mm, r) for mm, r in bysrc[s] if {'early': 'a'}.get(r['set'].get('_slot'), r['set'].get('_slot')) in (None, myslot)]
        for s, lst in bysrc.items():
            dated = sorted({mm for mm, r in lst if mm})
            if len(dated) > 1 or twin:
                best = min(dated, key=lambda a: min(abs(a - ((m or 0) + 1)), 12 - abs(a - ((m or 0) + 1)))) if dated else None
                for mm, r in lst:
                    if mm and mm != best:
                        P['more'].setdefault('other_editions_same_year', []).append({'date': r['set'].get('date'), 'name': r['set'].get('name'), 'venue': r['set'].get('venue'), 'src': s})
                        continue
                    chosen.append(r)
            else:
                chosen += [r for mm, r in lst]
        chosen.sort(key=lambda r: r['_f'])
        vals = collections.defaultdict(list)
        imgs = []
        for r in chosen:
            s = r['src']
            P['sources'][s] = sources[s]
            for k, v in r['set'].items():
                if v is None or v == '' or v == {}:
                    continue
                if k == 'date':
                    for kk in ('from', 'to', 'month'):
                        if v.get(kk):
                            vals['date.' + kk].append((v[kk], s))
                elif k == 'venue':
                    for kk in ('name', 'city', 'country'):
                        if v.get(kk):
                            vals['venue.' + kk].append((v[kk], s))
                elif k == 'name':
                    for kk in ('orig', 'ru'):
                        if v.get(kk):
                            vals['name.' + kk].append((v[kk], s))
                else:
                    vals[k].append((v if not isinstance(v, (dict, list)) else json.dumps(v, ensure_ascii=False, sort_keys=True), s))
            for k, v in r['add'].items():
                if k == 'debuts':
                    for d in v:
                        car, note = (d['car'], None) if 'maker' in d else clean_car(d['car'])     # ручные выписки не чистим
                        if not car:
                            continue
                        e = {'car': car, 'maker': d.get('maker') if 'maker' in d else maker_of(car), 'note': d.get('note') or note, 'commons': d.get('commons'), 'src': s}
                        if d.get('kind') == 'concept' and not e['note']:
                            e['note'] = 'концепт'
                        if d.get('kind') == 'na':
                            e['note'] = (e['note'] + '; ' if e['note'] else '') + 'североамериканская премьера'
                        if d.get('kind') == 'race':
                            e['note'] = (e['note'] + '; ' if e['note'] else '') + 'гоночная'
                        if r.get('_moved'):
                            e['note'] = (e['note'] + '; ' if e['note'] else '') + 'источник называет Туринскую выставку этого года'
                        for a in ('article', 'article_de', 'article_it', 'article_fr', 'article_ja', 'article_ru'):
                            if d.get(a):
                                e[a] = d[a]
                        old = next((o for o in P['debuts'] if o['car'].lower() == car.lower() or (o.get('article') and o.get('article') == e.get('article') and len(v) == 1)), None)
                        if old:
                            if s not in old['src'].split(' | '):
                                old['src'] += ' | ' + s
                            old['note'] = old['note'] or e['note']
                        else:
                            P['debuts'].append(e)
                    P['src'].setdefault('debuts', [])
                    if s not in P['src']['debuts']:
                        P['src']['debuts'].append(s)
                elif k == 'facts':
                    for f in v:
                        if f not in [x['text'] for x in P['facts']]:
                            P['facts'].append({'text': f, 'src': s})
                elif k == 'awards':
                    P['awards'] += [dict(a, src=s) for a in v]
                elif k == 'images':
                    imgs += [dict(i, src=s, _hand=r['_f'].startswith('20-hand'), _cimg=r['_f'].startswith('19-cimg')) for i in v]
                elif k in ('incidents', 'orders', 'air_display'):
                    P['more'].setdefault(k, [])
                    P['more'][k] += [dict(i, src=s) for i in v]
                elif k == 'diff':
                    P['diff'] += [x for x in v if x not in P['diff']]
                elif k == 'side_shows':
                    P['more'].setdefault('side_shows', []) 
                    P['more']['side_shows'] += [dict(i, src=s) for i in v]
        # скалярные поля и расхождения источников
        def pick(field):
            v = vals.get(field)
            if not v:
                return None
            distinct = []
            for a, s in v:
                if a not in [d[0] for d in distinct]:
                    distinct.append((a, s))
            if len(distinct) > 1:
                P['conflict'].append({'field': field, 'values': [{'value': a, 'src': s} for a, s in distinct]})
            P['src'].setdefault(field.split('.')[0], [])
            for a, s in v:
                if a == distinct[0][0] and s not in P['src'][field.split('.')[0]]:
                    P['src'][field.split('.')[0]].append(s)
            return distinct[0][0]
        P['held'] = pick('held')
        P['date']['from'], P['date']['to'] = pick('date.from'), pick('date.to')
        dm = pick('date.month')
        if dm and not P['date']['from']:
            P['date']['month'] = dm
        P['venue'] = {'name': pick('venue.name'), 'city': pick('venue.city'), 'country': pick('venue.country')}
        P['name'] = {'orig': pick('name.orig'), 'ru': pick('name.ru')}
        P['organizer'] = pick('organizer')
        for k in ('visitors', 'exhibitors'):
            P[k] = pick(k)
            if P[k] is None and vals.get(k + '_about'):
                P[k] = pick(k + '_about')
                P['more'][k + '_note'] = 'округлённо, как в источнике'
        why = pick('_why')
        for k in list(vals):
            if k.split('.')[0] in ('held', 'date', 'venue', 'name', 'organizer', 'visitors', 'exhibitors', 'visitors_about', 'exhibitors_about', '_why') or k.startswith('_'):
                continue
            v = pick(k)
            try:
                v = json.loads(v) if isinstance(v, str) and v[:1] in '{[' else v
            except ValueError:
                pass
            P['more'][k] = v
        sp = P['more'].pop('stand_price', None)
        if isinstance(sp, dict):
            P['stand_price'] = sp
        mn = pick('_month_note')
        if mn and not P['date']['from'] and P['date'].get('month'):
            P['more']['month_note'] = mn
        dn = pick('_date_note')
        if dn:
            P['more']['date_note'] = dn
        # снимок: первый из снимков источника, у которого на Commons свободная лицензия (страница файла — из кэша)
        # порядок: снимок самой выставки (ручные выписки), затем машина, объявленная в месяц выставки этого года, затем прочие
        EN = ['', 'January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
        smon = int(P['date']['from'][5:7]) if P['date']['from'] else (P['date'].get('month') or 0)
        def rank(i):
            w = i.get('what') or ''
            return (0 if i.get('_hand') else 0.5 if i.get('_cimg') else 1 if smon and ('%s %d' % (EN[smon], y)) in w else 2 if str(y) in w else 3)
        imgs.sort(key=rank)
        for i in imgs:
            desc = cached_commons(i['commons'])
            cand = {'commons': i['commons'], 'what': i.get('what'), 'license': None, 'author': None, 'src': i['src'], 'checked': desc is not None}
            if desc:
                cand['author'], cand['license'] = lic_of(desc)
                cand['page'] = 'https://commons.wikimedia.org/wiki/' + i['commons'].replace(' ', '_')
            if P['image'] is None or (cand['license'] and not P['image'].get('license')):
                P['image'] = cand
        P['more']['image_candidates'] = [i['commons'] for i in imgs][:6] if len(imgs) > 1 else None
        for d in P['debuts']:
            for i in imgs:
                w = (i.get('what') or '').lower()
                if not d['commons'] and w and (d['car'].lower() in w or w.split(' – ')[0].strip() in d['car'].lower()):
                    d['commons'] = i['commons']
        # расхождения с игрой
        if P['held'] is False:
            P['diff'].append('в игре выставка есть, по источнику в этом году её не было' + (': ' + why if why else ''))
        sm = int(P['date']['from'][5:7]) if P['date']['from'] else P['date'].get('month')
        em = int(P['date']['to'][5:7]) if P['date']['to'] else sm
        if m is None:
            P['in_game'] = False
            P['diff'].append('авиасалона в игре нет')
        elif sm and not (sm <= m + 1 <= (em or sm)):
            P['diff'].append('месяц: в игре %s, по источнику %s%s%s' % (MRU[m + 1], MRU[sm], (' — ' + P['date']['from'] if P['date']['from'] else ''), (' (слабое свидетельство: ' + P['more']['month_note'] + ')' if P['more'].get('month_note') else '')))
        gk, sv = GV.get(g['venue']), ((P['venue']['name'] or '') + ' ' + (P['venue']['city'] or '')).lower()
        if gk and P['venue']['name'] and gk not in sv:
            P['diff'].append('место: в игре «%s», по источнику %s' % (g['venue'], P['venue']['name']))
        gc = GC.get(g['venue'])
        if gc and P['venue']['city'] and gc not in sv:
            P['diff'].append('город: в игре «%s», по источнику %s' % (g['venue'], P['venue']['city']))
        for k in MAIN:
            v = P[k]
            empty = v in (None, [], '') or (k == 'date' and not v['from'] and not v.get('month')) or (k == 'venue' and not v['name'] and not v['city']) or (k == 'stand_price' and v['value'] is None and not v.get('note')) or (k == 'image' and (not v or not v.get('license')))
            if empty and P['held'] is not False:
                P['missing'].append(k)
        if P['held'] is None:
            P['missing'].insert(0, 'held')
        P['more'] = {k: v for k, v in P['more'].items() if v is not None}
        if not P['conflict']:
            del P['conflict']
        P['level'] = 'нет данных' if not chosen else ('полный' if not [x for x in P['missing'] if x not in ('stand_price', 'organizer', 'visitors', 'exhibitors')] else 'частичный')
        out.append(P)
    airs = [P for P in out if P['h'].startswith('air-')]
    out = [P for P in out if not P['h'].startswith('air-')]
    for name, lst in (('passports.jsonl', out), ('airshows.jsonl', airs)):
        with open(os.path.join(ROOT, name + '.tmp'), 'w', encoding='utf-8') as f:
            for P in lst:
                f.write(json.dumps(P, ensure_ascii=False) + '\n')
        os.replace(os.path.join(ROOT, name + '.tmp'), os.path.join(ROOT, name))
    # чего нет
    looked = collections.defaultdict(set)
    for (h, y), L in parts.items():
        for r in L:
            if not r['_f'].startswith(('30-search', '18-names')):      # статьи о моделях из поиска сюда не пишем
                looked[h].add(r['src'])
    for h in list(looked):
        if any(r['_f'].startswith('30-search') for (hh, y), L in parts.items() if hh == h for r in L):
            looked[h].add('поиск en.wikipedia.org «выставка + год»')
    with open(os.path.join(ROOT, 'not-found.tsv'), 'w', encoding='utf-8') as f:
        f.write('key\tfield\twhere\n')
        for P in out:
            for k in P['missing']:
                f.write('%s\t%s\t%s\n' % (P['key'], k, '; '.join(sorted(looked.get(P['h'], []))) or 'источник по площадке не найден'))
        for A in airs:
            for k in A.get('missing', []):
                f.write('%s\t%s\t%s\n' % (A['key'], k, '; '.join(sorted(A.get('sources', {})))))
    # в источниках есть, в игре нет
    with open(os.path.join(ROOT, 'extra-in-sources.tsv'), 'w', encoding='utf-8') as f:
        f.write('h\tyear\twhat\tsrc\n')
        for (h, y), L in sorted(parts.items()):
            if (h, y) in used or h == 'italy' or h.startswith('air-'):
                continue
            for r in L:
                st = r['set']
                if st.get('_era') or r['_f'].startswith(('18-names', '30-search')) or (h == 'turin' and any((hh, y) in used for hh in ('milan', 'rome'))) or y > 1999:
                    continue
                if st.get('held') is False:
                    f.write('%s\t%d\tвыставки не было (и в игре её нет)%s\t%s\n' % (h, y, ': ' + st['_why'] if st.get('_why') else '', r['src']))
                elif st.get('date') or r['add'].get('debuts') or st.get('held'):
                    f.write('%s\t%d\t%s\t%s\n' % (h, y, json.dumps({'date': st.get('date'), 'venue': st.get('venue'), 'debuts': [d['car'] for d in r['add'].get('debuts', [])][:8]}, ensure_ascii=False), r['src']))
    stat = collections.Counter()
    per = collections.defaultdict(collections.Counter)
    for P in out:
        stat['всего'] += 1
        per[P['h']]['всего'] += 1
        for k in ('held',):
            if P['held'] is not None:
                stat['held известно'] += 1
        if P['held'] is False:
            stat['не проводилась'] += 1
        if P['image'] and (P['image'].get('license') or '').startswith('шаблон'):
            stat['снимок: лицензия — особый шаблон, проверить'] += 1
        if P['debuts'] and P['image'] and P['image'].get('license'):
            stat['с премьерами и снимком'] += 1
        if P['debuts']:
            stat['с премьерами'] += 1; per[P['h']]['с премьерами'] += 1
        if P['facts']:
            stat['с фактами'] += 1; per[P['h']]['с фактами'] += 1
        if P['image'] and P['image'].get('license'):
            stat['со снимком (лицензия проверена)'] += 1; per[P['h']]['со снимком'] += 1
        elif P['image']:
            stat['снимок без проверенной лицензии'] += 1
        if P['date']['from']:
            stat['с датой'] += 1; per[P['h']]['с датой'] += 1
        if P['diff']:
            stat['с расхождениями'] += 1
        for k in P['missing']:
            stat['нет: ' + k] += 1
    sp = os.path.join(ROOT, 'state.json')
    state = json.load(open(sp, encoding='utf-8')) if os.path.exists(sp) else {}
    ast = collections.Counter()
    for A in airs:
        ast['всего'] += 1; ast[A['h']] += 1
        ast['с датой'] += bool(A['date']['from']); ast['с премьерами'] += bool(A['debuts']); ast['с фактами'] += bool(A['facts'])
        ast['со снимком (лицензия проверена)'] += bool(A['image'] and A['image'].get('license'))
    state.update({'updated': time.strftime('%Y-%m-%d %H:%M:%S'), 'passports': dict(stat), 'by_host': {h: dict(c) for h, c in per.items()}, 'airshows': dict(ast)})
    json.dump(state, open(sp, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    print(json.dumps(dict(stat), ensure_ascii=False)); print('авиасалоны', json.dumps(dict(ast), ensure_ascii=False))


if __name__ == '__main__':
    main()
