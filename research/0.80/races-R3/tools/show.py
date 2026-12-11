#!/usr/bin/env python3
"""Печать статьи из кэша без сносок: python3 show.py lang "Title" [с_символа] [сколько]"""
import sys, re, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import indy, wk
lang, title = sys.argv[1], sys.argv[2]
a = int(sys.argv[3]) if len(sys.argv) > 3 else 0
n = int(sys.argv[4]) if len(sys.argv) > 4 else 8000
t = indy.cached(lang, title)
if not t: print('— нет в кэше или нет статьи'); sys.exit()
b = re.sub(r'<ref[^>]*/>|<ref[^>]*>.*?</ref>', '', t, flags=re.S)
b = re.sub(r'<!--.*?-->', '', b, flags=re.S)
b = re.sub(r'\[\[(?:File|Image|Файл|Datei|Fichier):[^\]]*\]\]', '', b)
b = re.sub(r'\{\{(?:cite|Cite|citation|Citation)[^{}]*\}\}', '', b)
b = re.sub(r'\n\s*\n+', '\n', b)
for stop in ('==References', '== References', '==Notes', '== Notes', '==External links', '== External links', '==Einzelnachweise', '== Einzelnachweise'):
    i = b.find(stop)
    if i > 0: b = b[:i]
print(len(t), len(b)); print(b[a:a + n])
