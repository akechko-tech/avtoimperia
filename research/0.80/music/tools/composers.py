#!/usr/bin/env python3
"""composers.py: годы жизни из статей Википедии (tools/wp_people.tsv, уже загруженных mu.pages) -> composers.json; печать таблицы."""
import sys, os, re, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import mu
out, miss = {}, []
for l in open(mu.D + '/tools/wp_people.tsv', encoding='utf-8'):
    l = l.rstrip('\n')
    if not l or l.startswith('#'): continue
    c, lang, t = l.split('\t')
    tx = mu.page_cached(lang, t)
    if tx is None: continue
    m = re.match(r'#REDIRECT \[\[([^\]]+)\]\]\n', tx)
    real = m.group(1) if m else t
    if m: tx = tx[m.end():]
    if not tx.strip():
        miss.append((c, lang, t)); continue
    b = d = None
    if lang == 'en':
        mb = re.search(r'\[\[Category:(\d{4}) births', tx); md = re.search(r'\[\[Category:(\d{4}) deaths', tx)
        b = int(mb.group(1)) if mb else None; d = int(md.group(1)) if md else None
        if not md and re.search(r'\[\[Category:Living people', tx): d = 'living'
    if b is None or d is None:
        lead = re.sub(r'<ref[^>]*>.*?</ref>|<ref[^>]*/>', '', tx[:6000], flags=re.S)
        mm = re.search(r'\{\{[Bb]irth[ _]date(?: and age)?\|(?:[a-z]+=\w+\|)*(\d{4})', tx)
        if b is None and mm: b = int(mm.group(1))
        mm = re.search(r'\{\{[Dd]eath[ _]date(?: and age)?\|(?:[a-z]+=\w+\|)*(\d{4})', tx)
        if d is None and mm: d = int(mm.group(1))
        if lang == 'ru':
            mb = re.search(r'[Дд]ата рождения\s*=\s*[^\n]*?(\d{4})', tx); md = re.search(r'[Дд]ата смерти\s*=\s*[^\n]*?(\d{4})', tx)
            if b is None and mb: b = int(mb.group(1))
            if d is None and md: d = int(md.group(1))
            if b is None or d is None:
                mm = re.search(r"\(.{0,200}?(\d{4}).{0,200}?[—–-].{0,200}?(\d{4})", lead, re.S)
                if mm:
                    b = b or int(mm.group(1)); d = d or int(mm.group(2))
    s = mu.src(lang, t)
    out[real] = {'article': real, 'lang': lang, 'born': b, 'died': d if d != 'living' else None, 'living': d == 'living', 'country': c, 'source': s}
    if real != t: out[t] = out[real]
json.dump(out, open(mu.D + '/composers.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
if '-q' not in sys.argv:
    seen = set()
    print(' ; '.join('%s %s–%s' % (k, v['born'], 'жив' if v['living'] else v['died']) for k, v in out.items() if not (id(v) in seen or seen.add(id(v)))))
print('нет статьи:', miss)
