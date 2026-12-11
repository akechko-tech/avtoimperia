#!/usr/bin/env python3
"""Премьеры из местных разделов Википедии (fr — Париж, it — Турин/Милан/Рим, de — Берлин/Франкфурт):
разбор страниц поиска из общего кэша, как в x_search.py. Источник записи — статья о модели в своём разделе."""
import re, sys, os, json, time, collections
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import lib
import fetch_search as fs
from makes import maker_of

DEB = {'fr': r'(présent|dévoil|lanc|révél|première|premier|apparaît|apparition|début|introdui)', 'it': r'(presentat|debutt|lanciat|svelat|esord|anteprima|introdott|prima volta|present[òo])',
       'de': r'(vorgestellt|präsentiert|premiere|debüt|erstmals|vorstellung|enthüllt|stellte .* vor)'}
SHOWN = {'fr': r'(expos|montr)', 'it': r'(espost|mostrat|esposizione)', 'de': r'(gezeigt|ausgestellt|zu sehen|stand)'}
OTHER = r'(Genève|Geneve|Genf|Bruxelles|Brüssel|Francfort|Londres|London|Tokyo|New York|Amsterdam|Chicago|Détroit|Detroit|Wien|Prag|Leipzig|Köln|Ginevra|Parigi|Paris\b|Pariser|Mailand|Turin\b|Bologna|Barcelona|Barcelone)'
SELF = {'paris': r'Paris', 'turin': r'Turin|Torino', 'milan': r'Mailand|Milano|Milan', 'rome': r'Rom|Roma', 'berlin': r'Berlin', 'frankfurt': r'Frankfurt|Francfort'}
P = lib.Parts('31-local')
day = time.strftime('%Y-%m-%d')
n_rows = n_hit = 0
skipped = collections.Counter()
for (lang, h), tpl in fs.QL.items():
    for g in lib.game_rows():
        if g['h'] != h:
            continue
        y = g['y']
        hits = lib.search_hits(lang, fs.lquery(lang, h, y), fs.N, net=False)
        if hits is None:
            continue
        n_rows += 1
        phrases = [p.format(y=y).lower() for p in tpl if '{y}' in p]
        found = False
        for title, snip in hits:
            low = snip.lower()
            pos = [low.find(p) for p in phrases if p in low]
            if not pos:
                continue
            i = min(pos)
            around = snip[max(0, i - 45):i + 70]
            oth = [m.group(1) for m in re.finditer(OTHER, around) if not re.fullmatch(SELF[h], m.group(1))]
            if oth:
                continue                                  # выставка другого города
            ctx = low[max(0, i - 170):i + 210]
            kind = 'премьера' if re.search(DEB[lang], ctx) else ('показана на выставке' if re.search(SHOWN[lang], ctx) else None)
            if not kind:
                continue
            base = re.sub(r'\s*\([^)]*\)$', '', title)
            mk = maker_of(base)
            if not mk or re.search(r'\((?:entreprise|azienda|Unternehmen|homonymie|disambigua|Begriffsklärung)\)$', title):
                skipped[title] += 1
                continue
            marque = mk.lower() == base.lower()
            sid = '%s:%s' % (lang, title)
            P.sources[sid] = {'url': 'https://%s.wikipedia.org/wiki/%s' % (lang, title.replace(' ', '_')), 'lang': lang, 'title': title, 'fetched': day,
                              'via': 'страница поиска %s.wikipedia.org (выдержка), текст статьи не загружался' % lang}
            P.add(h, int(y), sid, add={'debuts': [{'car': base, 'article_' + lang: title, 'note': ('марка; ' if marque else '') + kind + ' (по выдержке поиска, %s)' % lang, **({'maker': base} if marque else {})}]})
            found = True
        n_hit += found
P.save()
json.dump(dict(skipped.most_common()), open(os.path.join(lib.ROOT, 'parts', '31-local.skipped.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
print('местные разделы: выставок со страницей поиска', n_rows, 'с находками', n_hit)
