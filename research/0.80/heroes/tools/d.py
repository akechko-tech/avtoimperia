#!/usr/bin/env python3
"""Выжимка из статьи (через общий wk, из кэша): карточка, начало, оглавление, разделы, фразы с годами и словами.
  d.py LANG "Title" [--lead N] [--nobox] [--notoc] [--sec RE] [--grep RE] [--years A-B] [--max N] [--boxall]
Несколько статей: d.py LANG "T1" опции // LANG "T2" опции …"""
import sys, re, html
sys.path.insert(0, "/home/claude/avtoimperia/research/0.80/tools"); import wk
sys.path.insert(0, "/home/claude/avtoimperia/research/0.80/heroes/tools"); import hw

def strip_tpl(v):
    v = re.sub(r'<ref[^>/]*/>', '', v)
    v = re.sub(r'<ref[^>]*>.*?</ref>', '', v, flags=re.S)
    v = re.sub(r'<!--.*?-->', '', v, flags=re.S)
    v = re.sub(r'\{\{\s*(?:convert|cvt)\s*\|([^|{}]+)\|([^|{}]+)[^{}]*\}\}', r'\1 \2', v, flags=re.I)
    v = re.sub(r'\{\{\s*(?:nihongo|ill|illm|interlanguage link|lang-[a-z]+|transl\|[a-z\-]+|nowrap|small|abbr|nobr|unité|unite|formatnum:?|nombre|nb|num|s-|date-|date|siècle|circa|c\.|ca\.)\s*\|?([^|{}]*)[^{}]*\}\}', r'\1', v, flags=re.I)
    v = re.sub(r'\{\{\s*lang\s*\|[a-z\-]+\|([^|{}]*)[^{}]*\}\}', r'\1', v, flags=re.I)
    v = re.sub(r'\{\{\s*(?:birth date and age|birth date|death date and age|death date|start date and age|start date|end date|дата рождения|дата смерти|Date de naissance|Date de décès)\s*\|([^{}]*)\}\}', lambda m: '-'.join(x for x in m.group(1).split('|') if re.match(r'^\s*\d+\s*$', x)), v, flags=re.I)
    v = re.sub(r'\{\{\s*(?:US\$|USD|£|GBP|€|JPY|¥|INRConvert|currency)\s*\|([^|{}]*)[^{}]*\}\}', r'$\1', v, flags=re.I)
    for _ in range(6):
        n = re.sub(r'\{\{[^{}]*\}\}', '', v)
        if n == v: break
        v = n
    return v

def clean(t):
    t = strip_tpl(t)
    t = re.sub(r'\[\[(?:File|Image|Datei|Fichier|Файл|Изображение|ファイル|画像|Soubor|Fil|Bild|파일|Immagine)\s*:(?:[^\[\]]|\[\[[^\]]*\]\])*\]\]', '', t, flags=re.I)
    t = re.sub(r'<gallery.*?</gallery>', '', t, flags=re.S | re.I)
    t = re.sub(r'\[\[(?:Category|Kategorie|Catégorie|Категория|Categoria|カテゴリ|Kategorie|Kategori|분류)\s*:[^\]]*\]\]', '', t, flags=re.I)
    t = re.sub(r'\[\[(?:[^\]|]*\|)?([^\]]*)\]\]', r'\1', t)
    t = re.sub(r'\[https?://\S+\s*([^\]]*)\]', r'\1', t)
    t = re.sub(r"'{2,}", '', t)
    # таблицы: строки ячеек в одну строку
    out = []
    row = []
    intab = 0
    for ln in t.split('\n'):
        s = ln.strip()
        if s.startswith('{|'): intab += 1; row = []; continue
        if intab:
            if s.startswith('|}'):
                intab -= 1
                if row: out.append(' | '.join(row)); row = []
                continue
            if s.startswith('|-'):
                if row: out.append(' | '.join(row)); row = []
                continue
            if s.startswith('|+'): out.append('[табл.] ' + s[2:].strip()); continue
            if s.startswith('|') or s.startswith('!'):
                for c in re.split(r'\|\||!!', s[1:]):
                    c = re.sub(r'^[^|\[\]]*\|(?!\|)', '', c).strip()   # атрибуты ячейки
                    if c: row.append(c)
                continue
            if s: row.append(s)
            continue
        out.append(ln)
    t = '\n'.join(out)
    t = re.sub(r'<br\s*/?>', '; ', t, flags=re.I)
    t = re.sub(r'<[^>]+>', '', t)
    t = html.unescape(t)
    t = re.sub(r'[ \t]+', ' ', t)
    t = re.sub(r'\n{3,}', '\n\n', t)
    return t

def sections(t):
    """[(уровень, заголовок, текст)] — первый с заголовком ''."""
    parts = re.split(r'^(={2,5})\s*(.*?)\s*=+\s*$', t, flags=re.M)
    out = [(1, '', parts[0])]
    for i in range(1, len(parts), 3):
        out.append((len(parts[i]), parts[i + 1], parts[i + 2]))
    return out

def sents(t):
    t = re.sub(r'\n+', '\n', t)
    out = []
    for ln in t.split('\n'):
        ln = ln.strip()
        if not ln: continue
        if len(ln) < 320: out.append(ln); continue
        out += [x.strip() for x in re.split(r'(?<=[.!?。])\s+(?=[A-ZА-ЯÀ-ÝČŠŽ0-9«"„(])|(?<=。)', ln) if x.strip()]
    return out

BOXKEYS = re.compile(r'birth|death|born|died|naiss|décès|deces|geburt|sterb|nascita|morte|рожд|смерт|生|没|found|gründ|fond|основ|設立|創業|defunct|fate|successor|predecessor|parent|key_?people|key people|production|output|employees|num_?emp|revenue|products|industry|hq|headquarters|location|sitz|siège|sede|owner|image|bild|изображ|фото|画像|name|titel|title|narozen|úmrtí|zalo|född|död|grund|출생|사망|설립|occupation|known', re.I)

def run(a):
    lang, title = a[0], a[1]
    o = {'lead': 900, 'max': 3500, 'box': 1, 'toc': 1, 'sec': [], 'grep': [], 'years': None, 'boxall': 0}
    i = 2
    while i < len(a):
        k = a[i]
        if k == '--nobox': o['box'] = 0; i += 1
        elif k == '--notoc': o['toc'] = 0; i += 1
        elif k == '--boxall': o['boxall'] = 1; i += 1
        elif k in ('--lead', '--max'): o[k[2:]] = int(a[i + 1]); i += 2
        elif k in ('--sec', '--grep'): o[k[2:]].append(a[i + 1]); i += 2
        elif k == '--years': x, y = a[i + 1].split('-'); o['years'] = (int(x), int(y)); i += 2
        else: i += 1
    raw = hw.raw(lang, title)
    print('#### %s:%s  (%d зн.)' % (lang, title, len(raw)))
    if not raw: print('  НЕТ СТАТЬИ'); return
    if o['box']:
        T = wk.templates(raw, r'(?:Infobox|Infobox[^|}\n]*|Infokasten[^|}\n]*|Infobox Unternehmen|Карточка[^|}\n]*|Персона|Учёный|Предприниматель|Государственный деятель|Компания|基礎情報[^|}\n]*|Infobox [^|}\n]*|Azienda|Bio|Personendaten|Faktamall[^|}\n]*|Infobox - [^|}\n]*|인물 정보|기업 정보|회사 정보)')
        seen = 0
        for nm, f in T[:3]:
            kv = []
            for k, v in f.items():
                if not (o['boxall'] or BOXKEYS.search(k)): continue
                v = clean(v).replace('\n', '; ').strip()
                if v: kv.append('%s=%s' % (k, v[:260]))
            if kv:
                print('[' + nm + '] ' + ' ¦ '.join(kv)); seen += 1
    body = clean(raw)
    S = sections(body)
    if o['lead']:
        ld = re.sub(r'\n+', ' ', S[0][2]).strip()
        print('LEAD: ' + ld[:o['lead']])
    if o['toc']:
        print('TOC: ' + ' / '.join('%s%s(%d)' % ('·' * (lv - 2), h, len(tx)) for lv, h, tx in S[1:]))
    for rx in o['sec']:
        r = re.compile(rx, re.I)
        got = 0
        for idx, (lv, h, tx) in enumerate(S):
            if h and r.search(h):
                # вместе с подразделами
                txt = tx
                j = idx + 1
                while j < len(S) and S[j][0] > lv:
                    txt += '\n== ' + S[j][1] + ' ==\n' + S[j][2]; j += 1
                txt = re.sub(r'\n+', '\n', txt).strip()
                print('== SEC %s ==\n%s' % (h, txt[:o['max']]) + (' …[обрезано, всего %d]' % len(txt) if len(txt) > o['max'] else ''))
                got += 1
        if not got: print('  (раздела /%s/ нет)' % rx)
    if o['grep'] or o['years']:
        rs = [re.compile(x, re.I) for x in o['grep']]
        yr = None
        if o['years']:
            yr = re.compile(r'(?<!\d)(' + '|'.join(str(y) for y in range(o['years'][0], o['years'][1] + 1)) + r')(?!\d)')
        n = 0
        cur = ''
        print('== ФРАЗЫ ==')
        for lv, h, tx in S:
            if re.search(r'^(References|Notes|External links|Further reading|See also|Bibliography|Sources|Einzelnachweise|Literatur|Weblinks|Notes et références|Bibliographie|Liens externes|Note|Bibliografia|Collegamenti esterni|Примечания|Литература|Ссылки|脚注|参考文献|外部リンク|Reference|Externí odkazy|Källor|Noter)', h, re.I): continue
            for s in sents(tx):
                if (yr and yr.search(s)) or any(r.search(s) for r in rs):
                    if h != cur: print('·[' + h + ']'); cur = h; n += len(h) + 4
                    s = s[:600]
                    print('- ' + s); n += len(s) + 3
                    if n > o['max']: print('…[лимит]'); return

if __name__ == '__main__':
    args = sys.argv[1:]
    grp = []
    for x in args + ['//']:
        if x == '//':
            if grp: run(grp)
            grp = []
        else: grp.append(x)
