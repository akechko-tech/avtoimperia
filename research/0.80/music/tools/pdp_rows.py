#!/usr/bin/env python3
"""pdp_rows.py: строки разметки для записей Public Domain Project (PDP-CH, CC0-CH и файлы с именами по этикетке) -> ann/<страна>-pdp.tsv.
Название, композитор с годами жизни, исполнитель, даты записи и выпуска берутся со страницы файла (разобраны в fileinfo.jsonl, поле pdp);
страна, жанр по-русски и отметка «чисто» — из таблицы MAP ниже (начало имени файла -> значения)."""
import sys, os, re, json, collections
D = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MAP = [
 # начало имени файла, страна, жанр, чисто, почему, примечание, вид
 ('PDP-CH - Marek Weber and his Orchestra - Wien bei Nacht', 'de', 'попурри венских песен, салонный оркестр', 1, 'берлинский танцевальный оркестр Марека Вебера (по статье, в конце 1932 года уехал из Германии); запись до 1933 года', '', 'instrumental'),
 ('PDP-CH - Marek Weber and his Orchestra - Marek Weber - Mondnacht', 'de', 'вальс, салонный оркестр', 1, 'вальс гамбургского композитора; запись до 1933 года', '', 'instrumental'),
 ('PDP-CH - Dajos Bela with Odeon', 'de', 'вальс-интермеццо, салонный оркестр', 1, 'берлинский оркестр Дайоша Белы, запись 1927 года (до 1933-го)', '', 'instrumental'),
 ('Odeon-o6680', 'de', 'венский вальс, танцевальный оркестр', 1, 'вальс Иоганна Штрауса в берлинской записи 1928 года (до 1933-го)', '', 'instrumental'),
 ('Polydor-20403', 'de', 'венский вальс, оркестр отеля «Адлон»', 1, 'вальс Йозефа Штрауса; берлинская запись 1929 года', '', 'instrumental'),
 ('Dacapo-lyrophon-2058', 'de', 'оперетта Вальтера Колло, оркестр', 1, 'берлинская оперетта 1917 года (до 1933-го)', '', 'instrumental'),
 ('Anker-5387-10819', 'de', 'марш духового оркестра', 1, 'марш XIX века; запись кайзеровского времени', '', 'instrumental'),
 ('Anker-01210-3067', 'de', 'полька, соло на трубе с оркестром', 1, 'полька; запись кайзеровского времени', '', 'instrumental'),
 ('Parlophon-p1923', 'de', 'оперетта, салонный оркестр Эдит Лоранд', 1, 'оперетта Зуппе; берлинская запись 1925 года', '', 'instrumental'),
 ('Parlophon-b6408-34655', 'de', 'австрийский марш, духовой оркестр', 1, 'марш «Hoch Habsburg» XIX века; запись 1928 года', 'монархический австрийский марш — на усмотрение автора', 'instrumental'),
 ('Anker-01210-3068', 'fr', 'марш, соло на трубе с оркестром', 1, '«Марш Буланже» французского композитора в немецкой записи', 'по названию — марш в честь генерала Буланже (французская политика 1880-х) — на усмотрение автора', 'instrumental'),
 ('PDP-CH - London Palladi', 'uk', 'попурри из маршей, театральный оркестр', 1, 'попурри из старых маршей; запись 1936 года', 'состав попурри — на странице файла', 'instrumental'),
 ('Doris Vane - ', 'uk', 'салонная баллада, сопрано с фортепиано', 1, 'салонная баллада', '', 'song'),
 ('Dominion-a160', 'uk', 'песня с фортепиано', 1, 'песня о графстве Девон', '', 'song'),
 ('Ruth Vincent - Villanelle', 'uk', 'концертная песня, сопрано', 1, 'концертная песня', '', 'song'),
 ('PDP-CH - Jelly Roll Mor', 'us', 'новоорлеанский джаз', 1, 'инструментальный джаз', '', 'instrumental'),
 ('Jelly Roll', 'us', 'новоорлеанский джаз', 1, 'инструментальный джаз', '', 'instrumental'),
 ('Vocalion-v1019', 'us', 'джаз, фортепиано соло', 1, 'инструментальный джаз', '', 'instrumental'),
 ('Vocalion-b14287', 'us', 'вальс, танцевальный оркестр', 1, 'популярный вальс начала 1920-х', '', 'instrumental'),
 ('Busy-bee-d47', 'us', 'марш духового оркестра', 1, 'американский марш', '', 'instrumental'),
 ('Victor-18241', 'us', 'марш духового оркестра', 1, 'американский марш', '', 'instrumental'),
]
def year(s):
    m = re.findall(r'(1[89]\d\d)', s or ''); return m[-1] if m else ''
def comp(s):
    if not s or re.search(r'unknown|traditional', s, re.I): return 'trad_or_unknown'
    m = re.match(r'\s*([^()]+?)\s*\((\d{4})\s*[–-]\s*(\d{4})\)', s)
    if m and ',' not in s[m.end():][:3]: return '%s [%s–%s]' % (m.group(1).strip(), m.group(2), m.group(3))
    return re.sub(r'\s+', ' ', s)[:80]
rows = collections.defaultdict(list)
for l in open(D + '/fileinfo.jsonl', encoding='utf-8'):
    r = json.loads(l); p = r.get('pdp')
    if not p: continue
    for pre, cc, genre, ok, why, note, kind in MAP:
        if r['file'][5:].startswith(pre):
            ry = year(p.get('recorded')) or year(p.get('released'))
            c = comp(p.get('composer'))
            cy = 'trad' if c == 'trad_or_unknown' and re.search(r'traditional', p.get('composer') or '', re.I) else ''
            n2 = '; '.join(x for x in [note, ('дата записи: %s' % p['recorded']) if p.get('recorded') else '', ('первый выпуск: %s' % p['released']) if p.get('released') else '', ('жанр на странице: %s' % p['genre']) if p.get('genre') else ''] if x)
            dec = str(int(ry) // 10 * 10) if ry else 'nd'
            rows[cc].append('\t'.join([r['file'][5:], dec, p.get('title') or '', '' if c == 'trad_or_unknown' else c, cy, re.sub(r'\s+', ' ', r.get('performer') or '')[:160], ry, kind, '', genre, str(ok), why, '', n2]))
            break
for cc, L in rows.items():
    open(D + '/ann/%s-pdp.tsv' % cc, 'w', encoding='utf-8').write('\n'.join(L) + '\n'); print(cc, len(L))
