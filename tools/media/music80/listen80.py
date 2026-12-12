"""Список «Новая музыка для прослушивания» (журнал блока 11): новые записи 0.80 и свои пьесы, что выложено в релиз.
python3 tools/media/music80/listen80.py > media80/listen80.md"""
import json, os
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(os.path.dirname(HERE)))
M80 = os.path.join(ROOT, 'media80'); REL = 'https://github.com/akechko-tech/avtoimperia/releases/download/music/'
pub = json.load(open(os.path.join(M80, 'published.json'))) if os.path.exists(os.path.join(M80, 'published.json')) else {}
try:
    import urllib.request
    rel = json.loads(urllib.request.urlopen(urllib.request.Request('https://api.github.com/repos/akechko-tech/avtoimperia/releases/tags/music', headers={'User-Agent': 'avtoimperia-gen'}), timeout=30).read())
    pub = {a['name']: a['size'] for a in rel.get('assets', []) if a['name'].startswith('m80_')}
except Exception: pass
CN = {'us': 'США', 'uk': 'Британия', 'fr': 'Франция', 'de': 'Германия', 'it': 'Италия', 'se': 'Швеция', 'cz': 'Чехословакия', 'ru': 'Россия', 'jp': 'Япония', 'kr': 'Корея', 'cn': 'Китай', 'in': 'Индия'}
new = json.load(open(os.path.join(HERE, 'new.json'), encoding='utf-8'))
print('### Песни со словами — ждут решения автора (Р1; до прослушивания не звучат)\n')
print('| № | Запись | Страна | Язык | Слушать |\n|---|---|---|---|---|')
i = 0
for n in new:
    if not n.get('hold'): continue
    i += 1; f = n['id'] + '.m4a'
    print('| %d | %s | %s | %s | %s |' % (i, n['cap'], CN.get(n['c'], n['c']), n.get('lyr') or '', '[слушать](%s%s)' % (REL, f) if f in pub else 'не выложено'))
print('\nДальше файл каждой записи — %s<код>.m4a (код — в первом столбце).' % REL)
print('\n### Новые записи эпохи и современные исполнения (звучат в сборке)\n')
print('| Код | Запись | Страна | Лицензия |\n|---|---|---|---|')
i = 0
for n in new:
    if n.get('hold'): continue
    i += 1; f = n['id'] + '.m4a'
    print('| %s | %s | %s | %s%s |' % (n['id'], n['cap'], CN.get(n['c'], n['c']), n['lic'], '' if f in pub else ' · не выложено'))
o = os.path.join(M80, 'own80.json')
if os.path.exists(o):
    print('\n### Свои пьесы 0.80 — страна × десятилетие (звучат в сборке)\n')
    print('| Код | Пьеса | Страна | Год | Состав |\n|---|---|---|---|---|')
    T80 = json.load(open(os.path.join(HERE, 'tunes80.json'), encoding='utf-8'))
    for i, (k, v) in enumerate(sorted(json.load(open(o, encoding='utf-8')).items(), key=lambda kv: (kv[1]['c'], kv[1]['y'])), 1):
        if k in T80: v = dict(v, cap=T80[k]['name'] + (v['cap'][v['cap'].find(' ('):] if ' (' in v['cap'] else ''))
        f = k + '.m4a'
        print('| %s | %s | %s | %s | %s%s |' % (k, v['cap'].split(' (')[0], CN.get(v['c'], v['c']), v['y'], v['by'].replace('Мелодия «Автоимперии», ', '').replace('Народная мелодия, ', 'народная мелодия, ').split(' (тембры')[0], '' if f in pub else ' · не выложено'))
