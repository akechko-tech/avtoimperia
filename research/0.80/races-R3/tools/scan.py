#!/usr/bin/env python3
"""Печать предложений-кандидатов (правила / погода / старт / призы) из статей года. python3 scan.py rules 1911 1933"""
import sys, re, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import indy, wk
KW = {'rules': r'cubic|cu\.? ?in|cuin|displacement|lit(?:re|er)s?\b|supercharg|turbo|boost|riding mechanics? (?:were|was|became|are)|mechanics were|minimum weight|gallon|fuel (?:limit|allot|consumption)|formula|stock.block|pop-off|per manufacturer|maximum of \d+ cars|field (?:was|of) \d+|33 cars|rule change|mandatory|banned|were required|were allowed',
      'weather': r'\brain|weather|temperature|degrees|°F|sunny|overcast|cloud|humid|\bhot\b|\bcold\b|\bwind|drizzle|shower|\bfog',
      'start': r'rolling start|flying start|rows? of (?:three|four|five)|a\.m\.|p\.m\.|green flag|pace car|start(?:ed)? (?:time|at)|command',
      'prize': r'purse|\$[\d,]+|trophy|Trophy|award|prize|Rookie of the Year|Borg',
      'track': r'brick|asphalt|resurfac|repav|paved|apron|wall|banking|warm-up lane|pit lane|pit road|track surface',
      'fast': r'[Ff]astest (?:race |lead )?lap|race lap record'}
kind, y0, y1 = sys.argv[1], int(sys.argv[2]), int(sys.argv[3])
mx = int(sys.argv[4]) if len(sys.argv) > 4 else 8
for y in range(y0, y1 + 1):
    t = indy.cached('en', '%d Indianapolis 500' % y)
    if not t: continue
    t = re.sub(r'\{\{Infobox.*?\n\}\}', '', t, flags=re.S)
    t = re.sub(r'\{\|.*?\|\}', ' ', t, flags=re.S)
    i = t.find('==Broadcasting'); j = t.find('== Broadcasting')
    cut = min([x for x in (i, j) if x > 0] or [len(t)])
    p = wk.plain(t[:cut])
    seen = []; n = 0
    print('==', y)
    for m in re.finditer(r'[^.\n]*(?:' + KW[kind] + r')[^.\n]*(?:\.\d[^.\n]*)*\.', p):
        s = m.group(0).strip(' *')
        if s in seen or len(s) < 25: continue
        seen.append(s); n += 1
        print('  -', s[:330])
        if n >= mx: break
