"""Список «Новая музыка для прослушивания» (журнал блока 11): новые записи 0.80 и свои пьесы, что выложено в релиз.
python3 tools/media/music80/listen80.py > media80/listen80.md"""
import json, os
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(os.path.dirname(HERE)))
M80 = os.path.join(ROOT, 'media80'); REL = 'https://github.com/akechko-tech/avtoimperia/releases/download/music/'
pub = json.load(open(os.path.join(M80, 'published.json'))) if os.path.exists(os.path.join(M80, 'published.json')) else {}
CN = {'us': 'США', 'uk': 'Британия', 'fr': 'Франция', 'de': 'Германия', 'it': 'Италия', 'se': 'Швеция', 'cz': 'Чехословакия', 'ru': 'Россия', 'jp': 'Япония', 'kr': 'Корея', 'cn': 'Китай', 'in': 'Индия'}
new = json.load(open(os.path.join(HERE, 'new.json'), encoding='utf-8'))
print('### Песни со словами — ждут решения автора (Р1; до прослушивания не звучат)\n')
print('| № | Запись | Страна | Язык | Слушать |\n|---|---|---|---|---|')
i = 0
for n in new:
    if not n.get('hold'): continue
    i += 1; f = n['id'] + '.m4a'
    print('| %d | %s | %s | %s | %s |' % (i, n['cap'], CN.get(n['c'], n['c']), n.get('lyr') or '', '[файл](%s%s)' % (REL, f) if f in pub else 'не выложено'))
print('\n### Новые записи эпохи и современные исполнения (звучат в сборке)\n')
print('| № | Запись | Страна | Лицензия | Слушать |\n|---|---|---|---|---|')
i = 0
for n in new:
    if n.get('hold'): continue
    i += 1; f = n['id'] + '.m4a'
    print('| %d | %s | %s | %s | %s |' % (i, n['cap'], CN.get(n['c'], n['c']), n['lic'], '[файл](%s%s)' % (REL, f) if f in pub else 'не выложено'))
o = os.path.join(M80, 'own80.json')
if os.path.exists(o):
    print('\n### Свои пьесы 0.80 — страна × десятилетие (звучат в сборке)\n')
    print('| № | Пьеса | Страна | Год | Состав | Слушать |\n|---|---|---|---|---|---|')
    for i, (k, v) in enumerate(sorted(json.load(open(o, encoding='utf-8')).items(), key=lambda kv: (kv[1]['c'], kv[1]['y'])), 1):
        f = k + '.m4a'
        print('| %d | %s | %s | %s | %s | %s |' % (i, v['cap'], CN.get(v['c'], v['c']), v['y'], v['by'].replace('Мелодия «Автоимперии», ', ''), '[файл](%s%s)' % (REL, f) if f in pub else 'не выложено'))
