#!/usr/bin/env python3
"""build.py: ann/<страна>.tsv + fileinfo.jsonl + composers.json -> recordings.jsonl, not-found.tsv (часть записей), сводка.
Колонки ann: файл | десятилетие (число | trad | nd) | название | композитор | год сочинения (число | trad | пусто) | исполнитель | год записи | вид | язык слов | жанр | чисто (1/0) | почему | статьи-источники (lang:Название;…) | примечание"""
import sys, os, json, re, time, collections, urllib.parse
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import mu
D = mu.D
FI = {}
for l in open(D + '/fileinfo.jsonl', encoding='utf-8'):
    j = json.loads(l); FI[j['file']] = j
COMP = json.load(open(D + '/composers.json', encoding='utf-8')) if os.path.exists(D + '/composers.json') else {}
GAME = {urllib.parse.unquote(f['page'].split('/wiki/')[-1]).replace('_', ' ') for f in json.load(open(D + '/game-inventory.json'))['files'] if f.get('page')}
CUR = 2026


def rights(lic, rec_year, comp, comp_year):
    r = {}
    L = ' '.join(lic)
    if re.search(r'USGov|PD-USN', L): r['recording'] = 'запись ведомства США — общественное достояние'
    elif re.search(r'(?i)cc-zero|cc0|PD-self', L): r['recording'] = 'запись отдана в общественное достояние автором записи'
    elif re.search(r'(?i)cc-by', L): r['recording'] = 'свободная лицензия — указывать автора записи'
    elif isinstance(rec_year, int):
        r['recording'] = 'старая запись — общественное достояние по шаблонам страницы файла'
    if isinstance(rec_year, int) and not re.search(r'(?i)USGov|PD-USN|cc-', L):
        r['rec_us_free_from'] = 2022 if rec_year < 1923 else (rec_year + 101 if rec_year <= 1946 else None)   # правило из ТЗ 8.15: с 1.01.2026 — записи по 1925 год, каждый январь +1 год
        r['rec_us_free_now'] = bool(r['rec_us_free_from'] and r['rec_us_free_from'] <= CUR)
    if comp and comp.get('died'):
        r['comp_pma70_from'] = comp['died'] + 71
        r['comp_pma70_now'] = comp['died'] + 71 <= CUR
    if isinstance(comp_year, int):
        r['comp_us_free_now'] = comp_year <= 1930          # ТЗ 8.15: в США свободны сочинения по 1930 год включительно (на 2026 год)
    return r


def main():
    out, nf, seen = [], [], set()
    for fn in sorted(os.listdir(D + '/ann')):
        if not fn.endswith('.tsv') or fn.startswith(('excl', 'comp', 'styles')): continue
        country = fn[:2]
        for ln, l in enumerate(open(D + '/ann/' + fn, encoding='utf-8'), 1):
            l = l.rstrip('\n')
            if not l.strip() or l.startswith('#'): continue
            c = l.split('\t')
            c += [''] * (14 - len(c))
            f, dec, title, comp, cy, perf, ry, kind, lang, genre, ok, why, wsrc, note = [x.strip() for x in c[:14]]
            name = f if f.startswith('File:') else 'File:' + f
            fi = FI.get(name)
            if not fi and name.endswith('*'):
                cand = [k for k in FI if k.startswith(name[:-1])]
                if len(cand) == 1: name = cand[0]; fi = FI[name]
            if not fi or not fi.get('raw_len'):
                print('!! нет страницы файла:', fn, ln, name[:80]); continue
            if not fi['lic']:
                print('!! нет лицензии:', name[:80]); continue
            if fi.get('flag'):
                print('!! файл помечен:', fi['flag'], name[:80]); continue
            if (country, name) in seen: continue
            seen.add((country, name))
            trad = dec in ('trad', 'nd', 'old')
            decade = 1890 if dec == 'old' else (None if trad else int(dec))
            comp_year = int(cy) if cy.isdigit() else None
            rec_year = int(ry) if ry.isdigit() else (ry or None)
            ci = None
            mlife = re.search(r'\s*\[(\d{4}|\?)[–-](\d{4})\]', comp)
            if mlife:
                comp = (comp[:mlife.start()] + comp[mlife.end():]).strip()
                ci = {'born': int(mlife.group(1)) if mlife.group(1) != '?' else None, 'died': int(mlife.group(2)), 'from': 'страница файла или статья из sources'}
            comp_name = comp or None
            for k in [comp] + re.findall(r'\(([^)]+)\)', comp):
                if k in COMP and COMP[k].get('died'): ci = COMP[k]; break
            srcs = [{'url': fi['page'], 'lang': 'commons', 'title': name, 'fetched': fi.get('fetched'), 'fields': 'license, author_credit, performer, rec_year, description'},
                    {'url': 'https://commons.wikimedia.org/w/index.php?search=' + urllib.parse.quote(name[5:]) + '&ns6=1', 'lang': 'commons', 'title': 'результат поиска Commons (data-durationhint)', 'fetched': fi.get('fetched'), 'fields': 'duration_s'}]
            for w in [x for x in wsrc.split(';') if ':' in x]:
                lg, t = w.split(':', 1)
                if mu.page_cached(lg, t):
                    s = mu.src(lg, t); s['fields'] = 'composer, year, composer life'; srcs.append(s)
                else:
                    nf.append((country + '|' + name, 'статья-источник', lg + ':' + t + ' — статья не загружена или не существует'))
            rec = {'country': country, 'decade': decade, 'fit': ('trad' if dec == 'trad' else 'undated' if dec == 'nd' else 'older' if dec == 'old' else None),
                   'title': {'orig': title, 'ru': None},
                   'composer': comp_name, 'composer_life': ([ci.get('born'), ci.get('died')] if ci else None),
                   'year': comp_year, 'traditional': cy == 'trad',
                   'performer': perf or None, 'rec_year': rec_year,
                   'commons': name, 'license': ' / '.join(fi['lic']), 'author_credit': re.sub(r'\s+', ' ', fi.get('author') or '')[:300] or None,
                   'duration_s': fi.get('dur'), 'kind': kind or None, 'lyrics_lang': lang or None, 'genre': genre or None,
                   'clean': {'ok': ok == '1', 'why': why},
                   'rights': rights(fi['lic'], rec_year, ci, comp_year),
                   'in_game': name.replace('_', ' ') in GAME or name[5:] in {g[5:] for g in GAME},
                   'note': note or None, 'sources': srcs}
            for fld in ('composer', 'year', 'performer', 'rec_year', 'duration_s'):
                if rec[fld] is None and not (fld in ('composer', 'year') and rec['traditional']):
                    nf.append((country + '|' + name, fld, 'страница файла Commons' + ('; ' + wsrc if wsrc else '')))
            if comp_name and not rec['traditional'] and not ci:
                nf.append((country + '|' + name, 'composer_life', 'статья о композиторе не найдена: ' + comp_name))
            out.append(rec)
    with open(D + '/recordings.jsonl', 'w', encoding='utf-8') as o:
        for r in out: o.write(json.dumps(r, ensure_ascii=False) + '\n')
    with open(D + '/not-found-recordings.tsv', 'w', encoding='utf-8') as o:
        o.write('key\tfield\twhere\n')
        for k, f, w in nf: o.write('%s\t%s\t%s\n' % (k, f, w))
    tab = collections.Counter((r['country'], r['decade'] or r['fit']) for r in out)
    cols = [1890, 1900, 1910, 1920, 1930, 1940, 1950, 1960, 1970, 1980, 1990, 'trad', 'undated']
    print('      ' + ' '.join('%5s' % str(c)[:5] for c in cols) + '  всего')
    for c in ['us', 'uk', 'fr', 'de', 'it', 'ru', 'jp', 'se', 'cz', 'kr', 'cn', 'in']:
        print('%-5s ' % c + ' '.join('%5d' % tab.get((c, d), 0) for d in cols) + '  %5d' % sum(v for (cc, d), v in tab.items() if cc == c))
    print('записей', len(out), '| не найдено полей', len(nf))
    return tab


if __name__ == '__main__':
    main()
