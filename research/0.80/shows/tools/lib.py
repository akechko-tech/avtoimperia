#!/usr/bin/env python3
"""Общие функции паспортов выставок 0.80. Сеть — только через общий research/0.80/tools/wk.py."""
import csv, json, os, re, sys, urllib.parse
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)                      # research/0.80/shows
sys.path.insert(0, os.path.join(os.path.dirname(ROOT), 'tools'))
import wk  # noqa: E402

LIST = os.path.join(os.path.dirname(ROOT), 'lists', 'shows.tsv')
PARTS = os.path.join(ROOT, 'parts')


def game_rows():
    return list(csv.DictReader(open(LIST, encoding='utf-8'), delimiter='\t'))


def strip_refs(x):
    x = re.sub(r'<ref[^>]*/>', '', x)
    x = re.sub(r'<ref[^>]*>.*?</ref>', '', x, flags=re.S)
    return re.sub(r'<!--.*?-->', '', x, flags=re.S)


def sid(lang, title):
    return lang + ':' + title


def search_url(lang, q, n, ns=0):
    """Тот же адрес, что строит wk.search (для чтения страницы поиска из общего кэша)."""
    return 'https://' + wk._host(lang) + '/w/index.php?' + urllib.parse.urlencode({'search': q, 'ns%d' % ns: '1', 'fulltext': '1', 'limit': str(n)})


def search_hits(lang, q, n=60, net=True, ns=0):
    """[(название, текст выдержки)] со страницы поиска. net=False — только из кэша."""
    import hashlib, html
    u = search_url(lang, q, n, ns)
    key = os.path.join(wk.CACHE, hashlib.sha1(u.encode()).hexdigest())
    if not os.path.exists(key + '.txt'):
        if not net:
            return None
        wk.search(lang, q, n, ns)
        if not os.path.exists(key + '.txt'):
            return None
    h = open(key + '.txt', encoding='utf-8').read()
    out = []
    for m in re.finditer(r'<div class="mw-search-result-heading">\s*<a href="[^"]*" title="([^"]+)".*?<div class="searchresult">(.*?)</div>', h, re.S):
        t = html.unescape(m.group(1))
        s = html.unescape(re.sub(r'<[^>]+>', '', m.group(2)))
        out.append((t, re.sub(r'\s+', ' ', s).strip()))
    return out


class Parts:
    """Накопитель частей: одна запись — один источник о выставке года."""
    def __init__(self, name):
        self.name, self.rows, self.sources = name, [], {}

    def src(self, lang, title):
        k = sid(lang, title)
        if k not in self.sources:
            self.sources[k] = wk.source(lang, title)
        return k

    def add(self, h, year, src, set=None, add=None, kind='show'):
        self.rows.append({'h': h, 'year': year, 'kind': kind, 'src': src, 'set': set or {}, 'add': add or {}})

    def save(self):
        os.makedirs(PARTS, exist_ok=True)
        with open(os.path.join(PARTS, self.name + '.jsonl'), 'w', encoding='utf-8') as f:
            for r in self.rows:
                f.write(json.dumps(r, ensure_ascii=False) + '\n')
        json.dump(self.sources, open(os.path.join(PARTS, self.name + '.sources.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
        print(self.name, len(self.rows), 'частей')


MON = {'january': 1, 'february': 2, 'march': 3, 'april': 4, 'may': 5, 'june': 6, 'july': 7, 'august': 8, 'september': 9, 'october': 10, 'november': 11, 'december': 12,
       'jan': 1, 'feb': 2, 'mar': 3, 'apr': 4, 'jun': 6, 'jul': 7, 'aug': 8, 'sep': 9, 'sept': 9, 'oct': 10, 'nov': 11, 'dec': 12,
       'gennaio': 1, 'febbraio': 2, 'marzo': 3, 'aprile': 4, 'maggio': 5, 'giugno': 6, 'luglio': 7, 'agosto': 8, 'settembre': 9, 'ottobre': 10, 'novembre': 11, 'dicembre': 12,
       'januar': 1, 'februar': 2, 'märz': 3, 'mai': 5, 'juni': 6, 'juli': 7, 'oktober': 10, 'dezember': 12,
       'janvier': 1, 'février': 2, 'mars': 3, 'avril': 4, 'juin': 6, 'juillet': 7, 'août': 8, 'septembre': 9, 'octobre': 10, 'novembre ': 11, 'décembre': 12}


def iso(y, m, d):
    return '%04d-%02d-%02d' % (int(y), int(m), int(d))


def links(line):
    """Из строки списка: [(цель ссылки, подпись)] и текст без разметки."""
    L = [(a.split('#')[0].strip(), (b or a).strip()) for a, b in re.findall(r'\[\[([^\]|]+)(?:\|([^\]]*))?\]\]', line)]
    return L, wk.plain(line)
