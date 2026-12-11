#!/usr/bin/env python3
"""build_styles.py: ann/styles.tsv -> styles.jsonl. Каждое имя-ориентир ищется в текстах указанных статей (любое из написаний через |);
не найденное — убирается из anchors и пишется в not-found-styles.tsv. Год ставится, только если он встречается рядом с именем (±400 знаков) в статье;
если год не задан — берётся ближайший к имени год нужного десятилетия из статьи (поле year_near), иначе null."""
import sys, os, re, json, collections
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import mu
D = mu.D
out, nf = [], []
for l in open(D + '/ann/styles.tsv', encoding='utf-8'):
    l = l.rstrip('\n')
    if not l.strip() or l.startswith('#'): continue
    c = l.split('\t'); c += [''] * (7 - len(c))
    country, dec, genres, text, anchors, wsrc, avoid = [x.strip() for x in c[:7]]
    dec = int(dec)
    arts, texts = [], {}
    for w in [x for x in wsrc.split(';') if ':' in x]:
        lg, t = w.split(':', 1); tx = mu.page_cached(lg, t)
        if tx and len(tx) > 300:
            tx = re.sub(r'^#REDIRECT[^\n]*\n', '', tx); texts[w] = tx; arts.append(mu.src(lg, t))
        else:
            nf.append(('%s|%d' % (country, dec), 'статья', w))
    A = []
    for a in [x.strip() for x in anchors.split(';') if x.strip()]:
        names, _, yr = a.partition('=')
        alts = [n.strip() for n in names.split('|')]
        found = None
        for w, tx in texts.items():
            for n in alts:
                for m in re.finditer(re.escape(n), tx):
                    ctx = tx[max(0, m.start() - 400):m.end() + 400]
                    ys = [int(y) for y in re.findall(r'(?<!\d)(19\d\d)(?!\d)', ctx)]
                    y_ok = yr.isdigit() and int(yr) in ys
                    near = sorted({y for y in ys if dec <= y <= dec + 9})
                    cand = {'name': alts[0], 'found_as': n, 'year': int(yr) if y_ok else None, 'years_near_in_article': near[:4], 'verified_in': w}
                    if found is None or (cand['year'] and not found['year']) or (not found['years_near_in_article'] and cand['years_near_in_article'] and not found['year']):
                        found = cand
                    if found['year']: break
                if found and found['year']: break
            if found and found['year']: break
        if not found:
            nf.append(('%s|%d' % (country, dec), 'ориентир', '%s — в статьях %s не встречается (убран)' % (alts[0], wsrc))); continue
        if yr.isdigit() and not found['year']:
            nf.append(('%s|%d' % (country, dec), 'год ориентира', '%s: год %s рядом с именем в статье %s не найден' % (alts[0], yr, found['verified_in'])))
        A.append(found)
    out.append({'country': country, 'decade': dec, 'genres': [g.strip() for g in genres.split(';')], 'text': text, 'anchors': A, 'avoid': avoid or None,
                'note': 'задание композитору: пьесы «в духе», не копии; описание состава и темпа — обобщение своими словами, имена и годы сверены со статьями из sources', 'sources': arts})
with open(D + '/styles.jsonl', 'w', encoding='utf-8') as o:
    for r in out: o.write(json.dumps(r, ensure_ascii=False) + '\n')
with open(D + '/not-found-styles.tsv', 'w', encoding='utf-8') as o:
    o.write('key\tfield\twhere\n')
    for k, f, w in nf: o.write('%s\t%s\t%s\n' % (k, f, w))
print('описаний', len(out), '| ориентиров', sum(len(r['anchors']) for r in out), '| с годом', sum(1 for r in out for a in r['anchors'] if a['year']), '| не найдено', len(nf))
few = [(r['country'], r['decade'], len(r['anchors'])) for r in out if len(r['anchors']) < 3]
print('меньше трёх ориентиров:', few)
print('убраны:', '; '.join(w.split(' — ')[0] + '(' + k + ')' for k, f, w in nf if f == 'ориентир'))
