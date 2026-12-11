#!/usr/bin/env python3
"""Общие вещи скриптов R2: список заездов, кандидаты названий статей года (en), загрузка через общий wk."""
import sys, csv, json, os
sys.path.insert(0, '/home/claude/avtoimperia/research/0.80/tools')
import wk
BASE = '/home/claude/avtoimperia/research/0.80/races-R2'
LIST = '/home/claude/avtoimperia/research/0.80/lists/races-R2.tsv'

def rows():
    return list(csv.DictReader(open(LIST, encoding='utf-8'), delimiter='\t'))

# кандидаты названий статьи года в en-вики (по порядку)
PAT = {
 'gpacf': ['{y} French Grand Prix'], 'dieppe': ['{y} French Grand Prix'], 'lyon1914': ['{y} French Grand Prix'],
 'lm1921': ['{y} French Grand Prix'], 'europe1924': ['{y} French Grand Prix'],
 'itgp': ['{y} Italian Grand Prix'], 'brescia': ['{y} Italian Grand Prix'], 'monza1922': ['{y} Italian Grand Prix'],
 'degp': ['{y} German Grand Prix'], 'nurb1927': ['{y} German Grand Prix'], 'monaco': ['{y} Monaco Grand Prix'],
 'begp': ['{y} Belgian Grand Prix'], 'x80394': ['{y} Belgian Grand Prix'], 'swissgp': ['{y} Swiss Grand Prix'],
 'czgp': ['{y} Masaryk Circuit', '{y} Czechoslovakian Grand Prix'],
 'tripoli': ['{y} Tripoli Grand Prix'], 'x38768': ['{y} Tripoli Grand Prix'],
 'tt': ['{y} RAC Tourist Trophy', '{y} International Tourist Trophy'], 'eifel': ['{y} Eifelrennen'],
 'gb1903': ['{y} Gordon Bennett Cup'], 'gb1904': ['{y} Gordon Bennett Cup'], 'gb1905': ['{y} Gordon Bennett Cup'],
 'kaiser': ['{y} Kaiserpreis', 'Kaiserpreis'], 'ardennes': ['{y} Circuit des Ardennes'],
 'x24910': ['{y} Coppa Florio'], 'x69903': ['{y} Coppa della Velocità', '{y} Coppa della Velocita'],
 'x38020': ['{y} Grand Prix de France', '{y} French Grand Prix'], 'x13597': ['{y} Coupe de la Sarthe'],
 'x87929': ['{y} Spanish Grand Prix'], 'x2844': ['{y} Russian Grand Prix'], 'x44688': ['{y} Circuito del Mugello'],
 'x15626': ['{y} Gran Premio delle Vetturette', '{y} Italian Voiturette Grand Prix'], 'x59677': ['{y} JCC 200', '{y} Junior Car Club 200'],
 'x95919': ['{y} Circuito del Savio', '{y} Savio Circuit'],
 'x79680': ['{y} San Sebastián Grand Prix'], 'x81442': ['{y} San Sebastián Grand Prix', '{y} European Grand Prix'],
 'x42022': ['{y} Rome Grand Prix'], 'x30443': ['{y} British Grand Prix'], 'x18018': ['{y} Marne Grand Prix', '{y} Grand Prix de la Marne'],
 'x6663': ['{y} Monza Grand Prix'], 'x22765': ['{y} Irish Grand Prix', '{y} Irish International Grand Prix'],
 'segp': ['{y} Swedish Summer Grand Prix', '{y} Swedish Grand Prix'], 'nlgp': ['{y} Zandvoort Grand Prix', '{y} Dutch Grand Prix'],
 'bgp': ['{y} British Grand Prix'],
}
# статья-обзор серии (список победителей), en
SERIES = {
 'gpacf': 'French Grand Prix', 'dieppe': 'French Grand Prix', 'lyon1914': 'French Grand Prix', 'lm1921': 'French Grand Prix', 'europe1924': 'French Grand Prix',
 'itgp': 'Italian Grand Prix', 'brescia': 'Italian Grand Prix', 'monza1922': 'Italian Grand Prix',
 'degp': 'German Grand Prix', 'nurb1927': 'German Grand Prix', 'monaco': 'Monaco Grand Prix', 'begp': 'Belgian Grand Prix', 'x80394': 'Belgian Grand Prix',
 'swissgp': 'Swiss Grand Prix', 'czgp': 'Czechoslovakian Grand Prix', 'tripoli': 'Tripoli Grand Prix', 'x38768': 'Tripoli Grand Prix',
 'tt': 'RAC Tourist Trophy', 'eifel': 'Eifelrennen', 'gb1903': 'Gordon Bennett Cup (auto racing)', 'gb1904': 'Gordon Bennett Cup (auto racing)', 'gb1905': 'Gordon Bennett Cup (auto racing)',
 'kaiser': 'Kaiserpreis', 'ardennes': 'Circuit des Ardennes', 'x24910': 'Coppa Florio', 'x69903': 'Coppa Florio',
 'x38020': 'French Grand Prix', 'x13597': 'Coupe de la Sarthe', 'x87929': 'Spanish Grand Prix', 'x2844': 'Russian Grand Prix',
 'x44688': 'Mugello Circuit', 'x15626': 'Italian Grand Prix', 'x59677': 'Junior Car Club 200', 'x95919': 'Circuito del Savio',
 'x79680': 'San Sebastián Grand Prix', 'x81442': 'San Sebastián Grand Prix', 'x42022': 'Rome Grand Prix', 'x30443': 'British Grand Prix',
 'x18018': 'Grand Prix de la Marne', 'x6663': 'Monza Grand Prix', 'x22765': 'Irish Grand Prix', 'segp': 'Swedish Grand Prix', 'nlgp': 'Dutch Grand Prix', 'bgp': 'British Grand Prix',
}

def year_article(r):
    """(название, текст) первой найденной статьи года или ('', '')."""
    for p in PAT[r['id']]:
        t = p.format(y=r['year'])
        x = wk.raw('en', t)
        if x:
            return t, x
    return '', ''
