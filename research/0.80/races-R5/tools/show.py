#!/usr/bin/env python3
"""Печать статьи без сносок, картинок и служебных шаблонов (для чтения): show.py lang "Title" [начало] [длина]"""
import sys, re
import r5
def lean(t):
    t = re.sub(r'<ref[^>]*/>|<ref[^>]*>.*?</ref>', '', t, flags=re.S)
    t = re.sub(r'<!--.*?-->', '', t, flags=re.S)
    t = re.sub(r'\[\[(?:Image|Fichier|File|Datei|Bild|Файл|ファイル):[^\n]*\n', '', t)
    t = re.sub(r'\{\{(?:[Cc]ite|[Ss]fn|[Rr]eflist|[Cc]ommons|[Ww]ebarchive|[Ss]hort description|[Uu]se |[Mm]ore citations|[Ii]nternetquelle|[Ll]iteratur|[Ll]ien web|[Oo]uvrage)[^{}]*\}\}', '', t)
    t = re.sub(r'\{\{(?:convert|cvt)\|([\d.,]+)\|([^|}]+)[^}]*\}\}', r'\1 \2', t)
    t = re.sub(r'\{\{(?:flagicon|flag|flagcountry)\|([^|}]+)[^}]*\}\}', r'\1', t)
    t = re.sub(r'\[\[(?:[^\]|]*\|)?([^\]]*)\]\]', r'\1', t)
    t = re.sub(r"'{2,}", '', t)
    t = re.sub(r'\n{3,}', '\n\n', t)
    t = re.sub(r'(style|align|width|bgcolor|scope|class)="[^"]*"\s*\|?', '', t)
    return t
if __name__ == '__main__':
    t = lean(r5.get(sys.argv[1], sys.argv[2]))
    a = int(sys.argv[3]) if len(sys.argv) > 3 else 0
    n = int(sys.argv[4]) if len(sys.argv) > 4 else 6000
    print(len(t)); print(t[a:a + n])
