#!/usr/bin/env python3
"""Список заездов R1 и названия статей (en и ru). Сети не касается."""
import csv

LIST = '/home/claude/avtoimperia/research/0.80/lists/races-R1.tsv'

GP = {
    'bgp': 'British Grand Prix', 'itgp': 'Italian Grand Prix', 'gpacf': 'French Grand Prix',
    'degp': 'German Grand Prix', 'monaco': 'Monaco Grand Prix', 'begp': 'Belgian Grand Prix',
    'usgp': 'United States Grand Prix', 'jpgp': 'Japanese Grand Prix', 'brgp': 'Brazilian Grand Prix',
    'nlgp': 'Dutch Grand Prix', 'argp': 'Argentine Grand Prix', 'swissgp': 'Swiss Grand Prix',
    'ptgp': 'Portuguese Grand Prix', 'esgp': 'Spanish Grand Prix', 'magp': 'Moroccan Grand Prix',
}
GP_RU = {
    'bgp': 'Гран-при Великобритании', 'itgp': 'Гран-при Италии', 'gpacf': 'Гран-при Франции',
    'degp': 'Гран-при Германии', 'monaco': 'Гран-при Монако', 'begp': 'Гран-при Бельгии',
    'usgp': 'Гран-при США', 'jpgp': 'Гран-при Японии', 'brgp': 'Гран-при Бразилии',
    'nlgp': 'Гран-при Нидерландов', 'argp': 'Гран-при Аргентины', 'swissgp': 'Гран-при Швейцарии',
    'ptgp': 'Гран-при Португалии', 'esgp': 'Гран-при Испании', 'magp': 'Гран-при Марокко',
}


def rows():
    return list(csv.DictReader(open(LIST, encoding='utf-8'), delimiter='\t'))


def title(r):
    return '%s %s' % (r['year'], GP[r['id']])


def title_ru(r):
    """Название статьи в русском разделе (по образцу раздела; существование проверяется загрузкой)."""
    return '%s %s года' % (GP_RU[r['id']], r['year'])


def season_title(year):
    y = int(year)
    return '%d Formula One season' % y


GP_FR = {
    'bgp': 'de Grande-Bretagne', 'itgp': "d'Italie", 'gpacf': 'de France', 'degp': "d'Allemagne", 'monaco': 'de Monaco', 'begp': 'de Belgique',
    'usgp': 'des États-Unis', 'jpgp': 'du Japon', 'brgp': 'du Brésil', 'nlgp': 'des Pays-Bas', 'argp': "d'Argentine", 'swissgp': 'de Suisse',
    'ptgp': 'du Portugal', 'esgp': "d'Espagne", 'magp': 'du Maroc',
}


def title_fr(r):
    """Название статьи во французском разделе (образец — ссылки «grand prix précédent/suivant» в карточках fr-статей)."""
    return 'Grand Prix automobile %s %s' % (GP_FR[r['id']], r['year'])
