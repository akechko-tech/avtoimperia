#!/usr/bin/env python3
"""Названия статей года по ключу заезда (en и разделы страны гонки). Сети не касается."""
import csv
LIST = '/home/claude/avtoimperia/research/0.80/lists/races-R4.tsv'

def rows():
    return list(csv.DictReader(open(LIST, encoding='utf-8'), delimiter='\t'))

EN = {
    'targa': '{y} Targa Florio', 'lemans': '{y} 24 Hours of Le Mans', 'daytona24': '{y} 24 Hours of Daytona',
    'mille': '{y} Mille Miglia', 'nurb1000': '{y} 1000 km Nürburgring', 'sebring': '{y} 12 Hours of Sebring',
    'spa24': '{y} 24 Hours of Spa', 'acerbo': '{y} Coppa Acerbo', 'acerbo1924': '{y} Coppa Acerbo',
    'panam': '{y} Carrera Panamericana', 'sewinter': '{y} Swedish Winter Grand Prix', 'segp': '{y} Swedish Grand Prix',
    'x79977': 'British Double 12 Hour Race',
}
EN_FIX = {'acerbo-1957': '1957 Pescara Grand Prix', 'nurb1000-1953': '1953 1000 km of Nürburgring',
          'nurb1000-1956': '1956 1000 km of Nürburgring', 'nurb1000-1957': '1957 1000 km of Nürburgring'}
# статьи серии (общие), когда статьи года нет
EN_MAIN = {'targa': 'Targa Florio', 'lemans': '24 Hours of Le Mans', 'daytona24': '24 Hours of Daytona', 'mille': 'Mille Miglia',
           'nurb1000': '6 Hours of Nürburgring', 'sebring': '12 Hours of Sebring', 'spa24': '24 Hours of Spa', 'acerbo': 'Coppa Acerbo',
           'acerbo1924': 'Coppa Acerbo', 'panam': 'Carrera Panamericana', 'sewinter': 'Swedish Winter Grand Prix',
           'segp': 'Swedish Grand Prix', 'x79977': 'British Double 12 Hour Race'}
OTHER = {
    'fr': {'lemans': '24 Heures du Mans {y}', 'spa24': '24 Heures de Spa {y}', 'targa': 'Targa Florio {y}', 'mille': 'Mille Miglia {y}',
           'daytona24': '24 Heures de Daytona {y}', 'sebring': '12 Heures de Sebring {y}', 'nurb1000': '1 000 kilomètres du Nürburgring {y}',
           'panam': 'Carrera Panamericana {y}', 'segp': 'Grand Prix de Suède {y}'},
    'it': {'targa': 'Targa Florio {y}', 'mille': 'Mille Miglia {y}', 'acerbo': 'Coppa Acerbo {y}', 'acerbo1924': 'Coppa Acerbo {y}',
           'lemans': '24 Ore di Le Mans {y}', 'daytona24': '24 Ore di Daytona {y}', 'sebring': '12 Ore di Sebring {y}',
           'nurb1000': '1000 km del Nürburgring {y}', 'panam': 'Carrera Panamericana {y}', 'spa24': '24 Ore di Spa {y}'},
    'de': {'lemans': '24-Stunden-Rennen von Le Mans {y}', 'nurb1000': '1000-km-Rennen auf dem Nürburgring {y}', 'targa': 'Targa Florio {y}',
           'mille': 'Mille Miglia {y}', 'daytona24': '24-Stunden-Rennen von Daytona {y}', 'sebring': '12-Stunden-Rennen von Sebring {y}',
           'spa24': '24-Stunden-Rennen von Spa-Francorchamps {y}', 'panam': 'Carrera Panamericana {y}', 'acerbo': 'Coppa Acerbo {y}',
           'acerbo1924': 'Coppa Acerbo {y}', 'segp': '1000-km-Rennen von Kristianstad {y}'},
    'es': {'panam': 'Carrera Panamericana de {y}', 'lemans': '24 Horas de Le Mans {y}', 'daytona24': '24 Horas de Daytona {y}',
           'targa': 'Targa Florio de {y}', 'mille': 'Mille Miglia de {y}', 'sebring': '12 Horas de Sebring {y}'},
}

def en_title(r):
    return EN_FIX.get(r['key']) or EN[r['id']].format(y=r['year'])

def other_title(lang, r):
    t = OTHER.get(lang, {}).get(r['id'])
    return t.format(y=r['year']) if t else None
