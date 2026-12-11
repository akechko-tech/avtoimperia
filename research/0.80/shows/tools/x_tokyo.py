#!/usr/bin/env python3
"""Токио: таблицы и списки по годам из en «Tokyo Motor Show», сверка с таблицей ja «東京モーターショー»."""
import re, sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import lib
from lib import wk

P = lib.Parts('10-tokyo')
VEN = {'Hibiya': ('Hibiya Park', 'Tokyo'), 'Korakuen': ('Korakuen Velodrome', 'Tokyo'), 'Harumi': ('Tokyo International Trade Fair grounds, Harumi', 'Tokyo'),
       'Makuhari': ('Makuhari Messe', 'Chiba')}
en = lib.strip_refs(wk.raw('en', 'Tokyo Motor Show'))
S = P.src('en', 'Tokyo Motor Show')
# таблицы: строка «! N !! {{slink||1954}}» и далее ячейки
for m in re.finditer(r'!\s*(\d+)\s*!!\s*\{\{slink\|\|(\d{4})\}\}(.*?)(?=\n\|-|\n\|\})', en, re.S):
    no, y, body = int(m.group(1)), int(m.group(2)), m.group(3)
    if y > 1999:
        continue
    d = re.findall(r'\{\{dts\|(\d{4})\|(\d+)\|(\d+)', body)
    cells = [c.strip() for c in re.split(r'\n\|', body) if c.strip()]
    ven = next((c for c in cells if c.split('<')[0].strip() in VEN), None)
    fee = re.search(r'\{\{JPY\|([\d,]+)\}\}\s*([^\n|]*)', body)
    nums = [re.sub(r'.*\|\s*', '', c).replace(',', '').strip() for c in cells if 'text-align:right' in c and 'convert' not in c]
    area = re.findall(r'\{\{convert\|(\d+)\|m2', body)
    st = {'held': True, 'name': {'orig': ('%d%s All Japan Motor Show' if y < 1964 else '%d%s Tokyo Motor Show') % (no, {1: 'st', 2: 'nd', 3: 'rd'}.get(no % 10 if no % 100 not in (11, 12, 13) else 0, 'th')), 'ru': None},
          'number': no}
    if len(d) >= 2:
        st['date'] = {'from': lib.iso(*d[0]), 'to': lib.iso(*d[1])}
    if ven:
        v = VEN[ven.split('<')[0].strip()]
        st['venue'] = {'name': v[0], 'city': v[1], 'country': 'JP'}
    if len(nums) >= 3 and all(n.isdigit() for n in nums[:3]):
        st['exhibitors'], st['vehicles'], st['visitors'] = int(nums[0]), int(nums[1]), int(nums[2])
    if fee:
        note = re.sub(r'\{\{JPY\|([\d,]+)\}\}', r'¥\1', body[fee.end(1) + 2:].split('\n')[0]).strip()
        st['admission'] = {'value': int(fee.group(1).replace(',', '')), 'unit': 'JPY', 'note': note or None}
    if len(area) >= 2:
        st['area_m2'] = {'site': int(area[0]), 'exhibits': int(area[1])}
    P.add('tokyo', y, S, set=st)
# списки премьер по годам
for m in re.finditer(r'\n====\s*(\d{4})\s*====\n(.*?)(?=\n===)', en + '\n===', re.S):
    y, body = int(m.group(1)), m.group(2)
    if y > 1999:
        continue
    deb = []
    for line in re.findall(r'^\*+\s*(.+)$', body, re.M):
        L, txt = lib.links(line)
        deb.append({'car': txt, 'article': L[0][0] if L else None})
    if deb:
        P.add('tokyo', y, S, add={'debuts': deb})
# ja: сверка дат, фирм, машин, посетителей
ja = lib.strip_refs(wk.raw('ja', '東京モーターショー'))
SJ = P.src('ja', '東京モーターショー')
i = ja.find('== 実績')
for row in ja[i:].split('\n|-')[1:]:
    m = re.search(r'第(\d+)回', row)
    y = re.search(r'\[\[(\d{4})年\]\]', row)
    if not m or not y or int(y.group(1)) > 1999:
        continue
    y = int(y.group(1))
    txt = wk.plain(row)
    dd = re.search(r'）\s*(\d+)月(\d+)日\s*-\s*(?:(\d+)月)?(\d+)日', txt)
    st = {}
    if dd:
        st['date'] = {'from': lib.iso(y, dd.group(1), dd.group(2)), 'to': lib.iso(y, dd.group(3) or dd.group(1), dd.group(4))}
    ex = re.search(r'(\d[\d,]*)社', txt)
    ve = re.search(r'([\d,]+)台', txt)
    vi = re.search(r'(?:(\d+)万)?([\d,]+)人', txt)
    if ex:
        st['exhibitors'] = int(ex.group(1).replace(',', ''))
    if ve:
        st['vehicles'] = int(ve.group(1).replace(',', ''))
    if vi:
        st['visitors'] = int(vi.group(1) or 0) * 10000 + int(vi.group(2).replace(',', ''))
    P.add('tokyo', y, SJ, set=st)
P.save()
