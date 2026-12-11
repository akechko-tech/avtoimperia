#!/usr/bin/env python3
"""Веб-проба рядом с основной игрой (docs/proba): своя база сохранений, свои ключи localStorage, своя версия.
   python3 tools/make_proba.py <вход index.html> <выход index.html> <версия>   — например 0.80
   Правила — те же, что у пробы 0.77 (main, 7e65682): проверено сравнением с её index.html."""
import re, sys
src, dst, ver = sys.argv[1], sys.argv[2], sys.argv[3]
s = open(src, encoding='utf-8').read()
n0 = len(s)
R = [
  ('<meta name="apple-mobile-web-app-title" content="Автоимперия">', f'<meta name="apple-mobile-web-app-title" content="Проба {ver}">'),
  ('<title>Автоимперия</title>', f'<title>Автоимперия · проба {ver}</title>'),
  ("const SAVE_PREFIX='avt8-'", "const SAVE_PREFIX='avt8p-'"),
  ("indexedDB.open('avtoimperia-saves'", "indexedDB.open('avtoimperia-proba-saves'"),
  ("localStorage.getItem('avtoimperia-v3')", "localStorage.getItem('avtoimperia-proba-v3')"),
]
for a, b in R:
    if a not in s: sys.exit('нет строки: ' + a)
    s = s.replace(a, b)
s = s.replace("'avtoimperia-v3'", "'avtoimperia-proba-v3'")
s, k = re.subn(r"(['\"`])avt-(?!engine)", r"\1avtp-", s)   # звуковой процессор мотора — не ключ хранилища
s, g = re.subn(r"const GAME_VER='[^']*'", f"const GAME_VER='{ver} · проба (веб)'", s)
if g != 1: sys.exit('GAME_VER: %d' % g)
open(dst, 'w', encoding='utf-8').write(s)
print('ключей avt- → avtp-:', k, '· размер', n0, '→', len(s))
