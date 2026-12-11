#!/usr/bin/env python3
"""songs.py [страна]: сводка статей о песнях (tools/wp_songs.tsv) -> songs.json; краткая печать: карточка, годы в начале, есть ли ноты (<score>) и звуковые файлы."""
import sys, os, re, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import mu, wk
only = sys.argv[1] if len(sys.argv) > 1 else None
out = json.load(open(mu.D + '/songs.json', encoding='utf-8')) if os.path.exists(mu.D + '/songs.json') else {}
miss = []
for l in open(mu.D + '/tools/wp_songs.tsv', encoding='utf-8'):
    l = l.rstrip('\n')
    if not l or l.startswith('#'): continue
    c, lang, t = l.split('\t')
    tx = mu.page_cached(lang, t)
    if tx is None: continue
    m = re.match(r'#REDIRECT \[\[([^\]]+)\]\]\n', tx)
    real = m.group(1) if m else t
    if m: tx = tx[m.end():]
    if not tx.strip():
        miss.append(lang + ':' + t); continue
    box = wk.infobox(tx)
    g = lambda *ks: next((wk.plain(box[k])[:90] for k in ks if box.get(k)), None)
    i = tx.find("'''")
    lead = re.sub(r'\s+', ' ', wk.plain(re.sub(r'\{\{[^{}]*\}\}', '', tx[max(i, 0):max(i, 0) + 900])))[:330]
    files = [f for f in re.findall(r'(?:File|Файл|Datei|Fichier|Soubor|Fil|filename)\s*[:=]\s*([^|\]\n}]+\.(?:ogg|oga|opus|flac|wav|mp3|mid|midi))', tx, re.I)]
    sheet = [f for f in re.findall(r'(?:File|Файл|Datei|Fichier|Soubor|Fil|Image)\s*:\s*([^|\]\n}]+\.(?:pdf|djvu))', tx, re.I)]
    r = {'country': c, 'lang': lang, 'article': real, 'published': g('published', 'Published', 'released', 'Released', 'year', 'composed', 'written', 'Written', 'premiere', 'date'),
         'written': g('written', 'Written', 'composed'), 'composer': g('composer', 'Composer', 'music', 'writer', 'Writer', 'music_date'), 'lyricist': g('lyricist', 'Lyricist', 'lyrics', 'author'),
         'genre': g('genre', 'Genre', 'form'), 'score_in_article': '<score' in tx, 'audio_files': files[:6], 'sheet_files': sheet[:3], 'lead': lead, 'source': mu.src(lang, t)}
    out[lang + ':' + t] = r
    if only in (None, c) and '-q' not in sys.argv:
        print('%s:%s | pub=%s | wr=%s | comp=%s | lyr=%s | score=%s | aud=%s | %s' % (lang, t[:34], r['published'], r['written'], (r['composer'] or '')[:40], (r['lyricist'] or '')[:30], int(r['score_in_article']), ','.join(x[:40] for x in files[:2]), lead[:120]))
json.dump(out, open(mu.D + '/songs.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
print('нет статьи:', [m for m in miss if only is None or True])
