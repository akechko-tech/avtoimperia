#!/usr/bin/env python3
"""build_comp.py: ann/comp.tsv + composers.json + songs.json -> compositions.jsonl; сверка: статья загружена, год и название встречаются в тексте статьи.
Колонки: страна | десятилетие | название | композитор (ключ composers.json | «Имя [р–у]» | trad) | год | жанр | статьи (lang:Название;…) | чисто 1/0 | почему | примечание | искать (что должно встретиться в статье, если название записано иначе)"""
import sys, os, re, json, collections
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import mu
D = mu.D
COMP = json.load(open(D + '/composers.json', encoding='utf-8'))
SONGS = json.load(open(D + '/songs.json', encoding='utf-8')) if os.path.exists(D + '/songs.json') else {}
CUR = 2026
def art(lang, t):
    tx = mu.page_cached(lang, t)
    if tx is None: return None
    return re.sub(r'^#REDIRECT[^\n]*\n', '', tx)
def norm(s): return re.sub(r"[\W_]+", ' ', s.lower()).strip()
out, nf, warn = [], [], []
for ln, l in enumerate(open(D + '/ann/comp.tsv', encoding='utf-8'), 1):
    l = l.rstrip('\n')
    if not l.strip() or l.startswith('#'): continue
    c = l.split('\t'); c += [''] * (11 - len(c))
    country, dec, title, comp, year, genre, wsrc, ok, why, note, find = [x.strip() for x in c[:11]]
    key = country + '|' + title
    ci = None; trad = comp == 'trad'
    m = re.search(r'\s*\[(\d{4}|\?)[–-](\d{4})\]', comp)
    life_src = None
    if m:
        ci = {'born': int(m.group(1)) if m.group(1) != '?' else None, 'died': int(m.group(2))}; comp = (comp[:m.start()] + comp[m.end():]).strip(); life_src = 'статья из sources'
    elif comp in COMP and COMP[comp].get('died'):
        ci = COMP[comp]; life_src = ci['source']['url']
    elif not trad:
        nf.append((key, 'composer_life', 'статья о композиторе не найдена или без дат: ' + comp))
    arts = []; texts = []
    for w in [x for x in wsrc.split(';') if ':' in x]:
        lg, t = w.split(':', 1); tx = art(lg, t)
        if tx: arts.append(mu.src(lg, t)); texts.append(tx)
        else: nf.append((key, 'статья', w + ' — нет'))
    if ci and life_src and life_src.startswith('http') and not any(a['url'] == life_src for a in arts):
        arts.append(dict(COMP[comp]['source'], fields='composer life'))
    big = '\n'.join(texts)
    y = int(year) if year.isdigit() else None
    y_ok = bool(y and re.search(r'(?<!\d)%d(?!\d)' % y, big))
    if y and not y_ok:
        warn.append('год %s не найден в статьях: %s' % (y, key)); nf.append((key, 'year', 'год %d в статьях %s не встречается' % (y, wsrc))); y = None
    needle = find or re.sub(r'\s*\(.*?\)', '', title)
    t_ok = norm(needle) in norm(big) if big else False
    if not t_ok:
        warn.append('название не найдено в статьях: %s [%s]' % (key, needle)); nf.append((key, 'title', 'в статьях %s название «%s» не встречается' % (wsrc, needle)))
    if not texts:
        continue
    r = {'died': ci.get('died') if ci else None}
    pma = (ci['died'] + 71) if ci and ci.get('died') else None
    score = {'in_article': [k for k in wsrc.split(';') if k in SONGS and SONGS[k].get('score_in_article')],
             'commons_audio': sorted({f for k in wsrc.split(';') if k in SONGS for f in SONGS[k].get('audio_files', [])})[:5],
             'commons_sheet': sorted({f for k in wsrc.split(';') if k in SONGS for f in SONGS[k].get('sheet_files', [])})[:3],
             'imslp': None}
    free_now = True if trad else (pma <= CUR if pma else None)
    rec = {'country': country, 'decade': int(dec) if dec.isdigit() else None, 'fit': None if dec.isdigit() else 'trad',
           'title': {'orig': title, 'ru': None}, 'composer': None if trad else comp, 'traditional': trad,
           'composer_life': [ci.get('born'), ci.get('died')] if ci else None, 'year': y, 'genre': genre or None,
           'free': {'pma70_from': None if trad else pma, 'pma70_now': free_now, 'us_published_by_1930': (y <= 1930) if y else None,
                    'why': ('народная мелодия без автора' if trad else ('автор умер в %d году — 70 лет истекли 1 января %d года' % (ci['died'], pma) if pma and pma <= CUR else ('автор умер в %d году — свободно с 1 января %d года' % (ci['died'], pma) if pma else 'годы жизни автора не найдены — права не проверены')))},
           'score': score, 'clean': {'ok': ok == '1', 'why': why}, 'title_checked_in_article': t_ok, 'note': note or None, 'sources': arts}
    out.append(rec)
with open(D + '/compositions.jsonl', 'w', encoding='utf-8') as o:
    for r in out: o.write(json.dumps(r, ensure_ascii=False) + '\n')
with open(D + '/not-found-compositions.tsv', 'w', encoding='utf-8') as o:
    o.write('key\tfield\twhere\n')
    for k, f, w in nf: o.write('%s\t%s\t%s\n' % (k, f, w))
for w in warn: print('!', w)
tab = collections.Counter((r['country'], r['decade'] or 'trad') for r in out)
cols = [1890, 1900, 1910, 1920, 1930, 1940, 1950, 'trad']
print('      ' + ' '.join('%5s' % c for c in cols) + '  всего  своб.сейчас')
for c in ['us', 'uk', 'fr', 'de', 'it', 'ru', 'jp', 'se', 'cz', 'kr', 'cn', 'in']:
    print('%-5s ' % c + ' '.join('%5d' % tab.get((c, d), 0) for d in cols) + '  %5d  %5d' % (sum(1 for r in out if r['country'] == c), sum(1 for r in out if r['country'] == c and r['free']['pma70_now'])))
print('сочинений', len(out), '| не найдено', len(nf))
