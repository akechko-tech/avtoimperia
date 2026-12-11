"""Паспорт каждой записи фонотеки (ТЗ 8.15, п. 1) → game/src/js/50zm-music80-data.js.

Источники: вики-текст страниц файлов Commons (media80/wikitext/<id>.txt — задание wikitext), сведения о новых записях
(new.json), свои пьесы (own80.json), что выложено в релиз (published.json), сверка со списком Минюста (minjust.json),
правки руками (fix80.json — год, исполнитель, решение «закрыть» с причиной; у каждой правки источник).

Год записи (ry) — по порядку: правка руками; «1st recording date»; performance_date / «Date» страницы; «1st release date»;
год в подписи игры после исполнителя («— Генри Бёрр, 1905»). Не нашёлся — запись закрыта (без года записи не проверить права).
Права записи (rl): gov — работа ведомства США; lic — свободная лицензия правообладателя (CC0, CC BY, CC BY-SA, Musikverket);
year — свободна в США по году (по 1922 — с 2022; 1923–1946 — через 100 лет после выпуска; 1947–1956 — через 110; позже — нет).
gate — первый год, когда запись свободна (если он ещё впереди — запись не звучит до 1 января этого года).
"""
import json, os, re, sys, glob

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(HERE)))
M80 = os.path.join(ROOT, 'media80')
WT = [os.path.join(M80, 'wikitext'), '/home/claude/work/raw']
OUTJS = os.path.join(ROOT, 'game/src/js/50zm-music80-data.js')

def wikitext(cid):
    for d in WT:
        p = os.path.join(d, cid + '.txt')
        if os.path.exists(p) and os.path.getsize(p) > 0: return open(p, encoding='utf-8').read()
    return None

Y = r'(1[89]\d\d|20[0-2]\d)'
def first_year(txt, pats):
    for pat in pats:
        m = re.search(pat, txt, re.I | re.S)
        if m:
            y = re.search(Y, m.group(1))
            if y: return int(y.group(1)), pat
    return None, None

def rec_year(txt, cap):
    pats = [r'1st recording date:\s*([^\n|]{0,40})', r'recorded (?:on |in )?([^\n|.]{0,40})', r'\|\s*performance_date\s*=\s*([^\n|]{0,40})',
            r'\|\s*date\s*=\s*([^\n|]{0,60})', r'1st release date:\s*([^\n|]{0,40})']
    y, how = first_year(txt or '', pats)
    if y: return y, how
    m = re.search(r',\s*(1[89]\d\d)\s*$', cap or '')
    if m: return int(m.group(1)), 'подпись игры'
    return None, None

def rights_kind(txt, lic):
    t = (txt or '') + ' ' + (lic or '')
    if re.search(r'PD-USGov', t, re.I): return 'gov'
    if re.search(r'\{\{\s*(cc-zero|cc0|cc-by|Cc-zero-Musikverket|Musopen)', t, re.I) or re.search(r'^CC', lic or ''): return 'lic'
    return 'year'

def us_gate(ry):
    if ry is None: return 9999
    if ry <= 1922: return 2022
    if ry <= 1946: return ry + 101
    if ry <= 1956: return ry + 111
    return 2067

def performer(txt):
    for pat in [r'Performer\(s\):\s*([^\n]+)', r'\|\s*performer\s*=\s*([^\n|]+)', r'\|\s*Author\s*=\s*([^\n|]+)']:
        m = re.search(pat, txt or '', re.I)
        if m:
            v = re.sub(r'\[\[(?:[^|\]]*\|)?([^\]]+)\]\]', r'\1', m.group(1)); v = re.sub(r'\{\{[^}]*\}\}|<[^>]+>|\'\'+', '', v).strip(' .;')
            if v and not re.match(r'^(unknown|anonymous)', v, re.I): return v[:120]
    return ''

def main():
    sys.path.insert(0, os.path.join(ROOT, 'game'))
    idx = {}
    src = open(os.path.join(ROOT, 'docs/music/index.js'), encoding='utf-8').read()
    idx = json.loads(src[src.index('{'):src.rindex('}') + 1])
    fix = json.load(open(os.path.join(HERE, 'fix80.json'), encoding='utf-8')) if os.path.exists(os.path.join(HERE, 'fix80.json')) else {}
    for k, v in json.load(open(os.path.join(HERE, 'fix80-manual.json'), encoding='utf-8')).items():
        if k != '_': fix.setdefault(k, {}).update(v)
    mj = json.load(open(os.path.join(M80, 'minjust.json'), encoding='utf-8')) if os.path.exists(os.path.join(M80, 'minjust.json')) else {}
    mj_date = mj.get('fetched', '')[:10] if mj.get('ok') else ''
    mj_hits = set((mj.get('hits') or {}).keys())
    # выборочная сверка по одному названию через поиск (список целиком из рабочей среды и CI не открывается): minjust80.json
    MJ = json.load(open(os.path.join(HERE, 'minjust80.json'), encoding='utf-8')) if os.path.exists(os.path.join(HERE, 'minjust80.json')) else {}
    MJN = MJ.get('names', {})
    def mj_ok(names):
        names = [n for n in names if n and len(n) >= 4]
        if not names or not MJ: return ''
        if all(MJN.get(n, {}).get('verified') and not MJN.get(n, {}).get('hit') for n in names): return MJ.get('checked', '')
        return ''
    T80 = json.load(open(os.path.join(HERE, 'tunes80.json'), encoding='utf-8'))
    pub = json.load(open(os.path.join(M80, 'published.json'), encoding='utf-8')) if os.path.exists(os.path.join(M80, 'published.json')) else {}
    try:   # опись выложенного — по самому релизу (GitHub API без ключа), если он доступен
        import urllib.request
        rel = json.loads(urllib.request.urlopen(urllib.request.Request('https://api.github.com/repos/akechko-tech/avtoimperia/releases/tags/music', headers={'User-Agent': 'avtoimperia-gen'}), timeout=30).read())
        pub = {a['name']: a['size'] for a in rel.get('assets', []) if a['name'].startswith('m80_')}
    except Exception as ex:
        print('релиз не прочитан, опись из published.json:', repr(ex)[:80])
    meta, add, ban, report = {}, {}, {}, []
    for cid, m in idx.items():
        if cid.startswith('own_') or m.get('cue'): continue
        txt = wikitext(cid); f = fix.get(cid, {})
        ry, how = (f['ry'], 'паспорт: ' + str(f.get('src', ''))[:80]) if f.get('ry') else rec_year(txt, m.get('cap'))
        rl = f['rl'] if 'rl' in f else rights_kind(txt, m.get('lic'))
        if not rl:
            ban[cid] = 'права записи на странице не указаны (воспроизведение нот программой)'
        gate = 0 if rl in ('gov', 'lic') else us_gate(ry)
        rl = rl or 'none'
        e = {'ry': ry, 'rl': rl, 'pf': f.get('pf') or performer(txt) or m.get('by', ''), 'lic': m.get('lic', ''), 'src': m.get('page', ''),
             'kind': f.get('kind') or ('mod' if ry and m.get('y') and ry - m['y'] > 40 and ry >= 1960 else 'rec')}
        if f.get('c') is not None and f.get('c') != '': e['c'] = f['c']
        if gate > 2026: e['gate'] = gate
        if f.get('cgate'): e['cgate'] = f['cgate']
        if f.get('nt'): e['nt'] = f['nt']
        if mj_date and cid not in mj_hits: e['mj'] = mj_date
        if f.get('ban'): ban[cid] = f['ban']
        if f.get('hold'): e['hold'] = 1; e['lyr'] = f.get('lyr')
        if txt is None: e['nowt'] = 1
        meta[cid] = e
        report.append((cid, ry, how, rl, gate, txt is not None))
    for n in json.load(open(os.path.join(HERE, 'new.json'), encoding='utf-8')):
        cid = n['id']
        if (cid + '.m4a') not in pub: continue
        lic = n['lic']; rl = 'gov' if re.search('USGov', lic, re.I) else 'lic' if re.search(r'cc|musikverket', lic, re.I) else 'year'
        gate = 0 if rl != 'year' else us_gate(n.get('ry'))
        add[cid] = {'cap': n['cap'], 'st': n['st'], 'y': n['y'], 'mood': n['mood'], 'c': n['c'], 'lic': lic, 'page': 'https://commons.wikimedia.org/wiki/' + n['title'].replace(' ', '_'), 'by': n['perf']}
        e = {'ry': n.get('ry'), 'rl': rl, 'pf': n['perf'], 'lic': lic, 'src': add[cid]['page'], 'c': n['c'], 'kind': 'mod' if (n.get('ry') or 0) >= 1960 and n['y'] < 1950 else 'rec'}
        if gate > 2026: e['gate'] = gate
        if n.get('hold'): e['hold'] = 1; e['lyr'] = n.get('lyr')
        if mj_date and cid not in mj_hits: e['mj'] = mj_date
        else:
            d = mj_ok(re.findall(r'«([^»]+)»', n['cap']) + [n['perf'].split('(')[0].split(',')[0].strip()])
            if d: e['mj'] = d
        meta[cid] = e
    o80 = os.path.join(M80, 'own80.json')
    if os.path.exists(o80):
        for cid, v in json.load(open(o80, encoding='utf-8')).items():
            if (cid + '.m4a') not in pub: continue
            if cid in T80: v = dict(v, cap=T80[cid]['name'] + v['cap'][v['cap'].find(' ('):] if ' (' in v['cap'] else T80[cid]['name'])
            add[cid] = {'cap': v['cap'], 'st': v['st'], 'y': v['y'], 'mood': v['mood'], 'c': v['c'], 'lic': v['lic'], 'page': (v.get('src') or '').split(' ')[0], 'by': v['by']}
            meta[cid] = {'ry': None, 'rl': 'own', 'pf': v['by'], 'lic': v['lic'], 'src': v.get('src', ''), 'c': v['c'], 'kind': v.get('kind', 'own')}
            if mj_date and cid not in mj_hits: meta[cid]['mj'] = mj_date
            elif mj_ok(re.findall(r'«([^»]+)»', v['cap'])): meta[cid]['mj'] = mj_ok(re.findall(r'«([^»]+)»', v['cap']))
    js = ('/* 0.80, блок 11: паспорт записей фонотеки — собирает tools/media/music80/gen_data.py; руками не править */\n'
          'var MUS80=' + json.dumps({'meta': meta, 'add': add, 'ban': ban, 'mj': mj_date}, ensure_ascii=False, separators=(',', ':')) + ';\n')
    open(OUTJS, 'w', encoding='utf-8').write(js)
    rep = os.path.join(HERE, 'passport-report.tsv')
    with open(rep, 'w', encoding='utf-8') as f:
        f.write('id\tгод записи\tоткуда\tправа\tсвободна с\tвики-текст\n')
        for r in report: f.write('\t'.join('' if x is None else str(x) for x in r) + '\n')
    print('meta', len(meta), 'add', len(add), 'ban', len(ban), 'без года', sum(1 for r in report if r[1] is None),
          'закрыто', sum(1 for r in report if r[4] > 2026))

if __name__ == '__main__':
    main()
