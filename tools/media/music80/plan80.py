"""План своих пьес 0.80: страна × десятилетие → жанры (ТЗ 8.35, п. 3: главным странам — не меньше трёх пьес в каждом
десятилетии с 1920-х; остальным — своя музыка в каждом десятилетии). Названия — свои, без чужих названий песен.
python3 tools/media/music80/plan80.py → tools/media/music80/tunes80.json"""
import json, os, random, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from compose80 import compose, IDIOM
from check80 import grams, pitches, REF, N

HERE = os.path.dirname(os.path.abspath(__file__))
MAIN = ['us', 'uk', 'fr', 'de', 'it', 'ru', 'jp']
GENRES = {
 'us': {1920: ['us_fox'], 1930: ['us_swing', 'us_fox'], 1940: ['us_swing', 'us_croon'], 1950: ['us_rnr', 'us_croon'], 1960: ['us_soul', 'us_rnr'], 1970: ['us_disco', 'us_soul'], 1980: ['us_rock80', 'us_disco'], 1990: ['us_rnb90', 'us_rock80']},
 'uk': {1920: ['uk_dance', 'uk_hall'], 1930: ['uk_dance', 'uk_hall'], 1940: ['uk_dance'], 1950: ['uk_skiffle', 'uk_dance'], 1960: ['uk_beat'], 1970: ['uk_glam', 'uk_beat'], 1980: ['uk_synth'], 1990: ['uk_brit']},
 'fr': {1920: ['fr_musette', 'fr_chanson'], 1930: ['fr_musette', 'fr_jazz'], 1940: ['fr_chanson', 'fr_jazz'], 1950: ['fr_chanson', 'fr_musette'], 1960: ['fr_yeye', 'fr_chanson'], 1970: ['fr_varietes'], 1980: ['fr_synth', 'fr_varietes'], 1990: ['fr_varietes', 'fr_synth']},
 'de': {1920: ['de_operette', 'de_walzer'], 1930: ['de_schlager', 'de_walzer'], 1940: ['de_walzer', 'de_schlager'], 1950: ['de_schlager', 'de_walzer'], 1960: ['de_beat', 'de_schlager'], 1970: ['de_disco', 'de_schlager'], 1980: ['de_ndw'], 1990: ['de_techno', 'de_ndw']},
 'it': {1920: ['it_canzone', 'it_tarant'], 1930: ['it_canzone', 'it_swing'], 1940: ['it_canzone', 'it_swing'], 1950: ['it_sanremo', 'it_tarant'], 1960: ['it_sanremo'], 1970: ['it_sanremo', 'it_canzone'], 1980: ['it_italo', 'it_sanremo'], 1990: ['it_pop90']},
 'ru': {1920: ['ru_romance', 'ru_march'], 1930: ['ru_march', 'ru_estrada'], 1940: ['ru_waltz', 'ru_romance'], 1950: ['ru_estrada', 'ru_waltz'], 1960: ['ru_estrada', 'ru_waltz'], 1970: ['ru_via'], 1980: ['ru_synth', 'ru_via'], 1990: ['ru_synth']},
 'jp': {1920: ['jp_ryukoka'], 1930: ['jp_ryukoka', 'jp_ondo'], 1940: ['jp_ryukoka', 'jp_ondo'], 1950: ['jp_mambo', 'jp_enka'], 1960: ['jp_gs', 'jp_kayo', 'jp_enka'], 1970: ['jp_kayo', 'jp_enka'], 1980: ['jp_citypop', 'jp_kayo'], 1990: ['jp_jpop', 'jp_citypop']},
 'se': {1920: ['se_hambo'], 1930: ['se_hambo'], 1940: ['se_hambo'], 1950: ['se_schlager'], 1960: ['se_schlager'], 1970: ['se_pop'], 1980: ['se_pop'], 1990: ['se_pop']},
 'cz': {1920: ['cz_polka'], 1930: ['cz_swing'], 1940: ['cz_polka'], 1950: ['cz_polka'], 1960: ['cz_big'], 1970: ['cz_big'], 1980: ['cz_big'], 1990: ['cz_big']},
 'kr': {1900: ['kr_trot'], 1910: ['kr_trot'], 1920: ['kr_trot'], 1930: ['kr_trot'], 1940: ['kr_trot'], 1950: ['kr_trot'], 1960: ['kr_trot'], 1970: ['kr_trot'], 1980: ['kr_ballad'], 1990: ['kr_dance']},
 'cn': {1920: ['cn_shidai'], 1930: ['cn_shidai'], 1940: ['cn_shidai'], 1950: ['cn_folk'], 1960: ['cn_folk'], 1970: ['cn_folk'], 1980: ['cn_pop'], 1990: ['cn_pop']},
 'in': {1910: ['in_ghazal'], 1920: ['in_ghazal'], 1930: ['in_filmi'], 1940: ['in_filmi'], 1950: ['in_ghazal', 'in_filmi'], 1960: ['in_filmi'], 1970: ['in_filmi'], 1980: ['in_disco'], 1990: ['in_filmi']},
}
# сколько пьес в десятилетии
def count(c, d): return 3 if c in MAIN and d >= 1920 else 1

TITLES = {
 'us': ['Бульвар Вудворд', 'Сухой закон и мокрый асфальт', 'Фары на Шестьдесят шестой', 'Ночь в Детройте', 'Конвейер в три смены', 'Кабриолет на Мейн-стрит',
        'Обеденный перерыв в Ривер-Руж', 'Танцы в гараже', 'Свинг на шоссе Линкольна', 'Бензин по десять центов', 'Хромированный бампер', 'Драйв-ин под звёздами',
        'Плавники и хвосты', 'Мотель у дороги', 'Хайвей на закат', 'Мощность под капотом', 'Ралли по пустыне', 'Пробка на Фривэе', 'Огни Лас-Вегаса',
        'Сделано в Детройте', 'Ночной диджей', 'Тюнинг на заднем дворе', 'Межштатная', 'Кассета в машине'],
 'uk': ['Утро в Ковентри', 'Чай на автодроме', 'Пикник у Бруклендса', 'Туман над Темзой', 'Дорога на Брайтон', 'Мотороллер в Сохо',
        'Мини на Карнаби-стрит', 'Двухэтажный автобус', 'Дождь в Бирмингеме', 'Рокеры у кафе', 'Чемпион Сильверстоуна', 'Лондонский таксист',
        'Ночной поезд на север', 'Шотландский серпантин', 'Задний ход', 'Гаражный бит', 'Синтетический рассвет', 'Кольцевая М25',
        'Ливерпульский причал', 'Блестящий кузов', 'Последний автобус', 'Мерсисайдский рок', 'Овальная трасса', 'Чайная остановка'],
 'fr': ['Набережная Сены', 'Бал на окраине', 'Маленький «Ситроен»', 'Дождь на Елисейских полях', 'Аккордеон у заставы', 'Вечер в Монмартре',
        'Дорога на Ле-Ман', 'Кафе у бензоколонки', 'Солнце Лазурного берега', 'Бульвар Распай', 'Шесть часов утра в Бийанкуре', 'Гонка через Альпы',
        'Ночной Париж', 'Мост Александра Третьего', 'Каникулы на трассе', 'Парижское кольцо', 'Улица без названия', 'Последний поезд в Лион',
        'Вальс на набережной', 'Кабриолет и шарф', 'Рыжие листья Булонского леса', 'Двигатель и сердце', 'Огни Пигаля', 'Свадьба в Провансе'],
 'de': ['Воскресенье в Штутгарте', 'Автобан на юг', 'Вальс над Рейном', 'Пивной сад', 'Утро на заводе', 'Голубой «Жук»',
        'Улыбка механика', 'Каникулы на Балтике', 'Сосны у дороги', 'Танец в Мюнхене', 'Ярмарка в Ганновере', 'Ночь на Нюрбургринге',
        'Кельнский карнавал', 'Пробег по Шварцвальду', 'Синий трамвай', 'Огни Гамбурга', 'Скорость и дождь', 'Гараж в Вольфсбурге',
        'Ночной поезд в Берлин', 'Тридцать километров тишины', 'Лето в Баварии', 'Стальной блеск', 'Шоссе в Альпах', 'Последний круг'],
 'it': ['Солнце над Монцей', 'Тарантелла механиков', 'Мандолина у гаража', 'Ночь в Турине', 'Миланский туман', 'Красный болид',
        'Дорога на Сорренто', 'Мотороллер и море', 'Площадь в Модене', 'Песня рыбаков Генуи', 'Серпантин Тарги', 'Луна над Неаполем',
        'Кофе на автостраде', 'Тысяча миль', 'Вечер в Маранелло', 'Сицилийский ветер', 'Фиат на пьяцце', 'Римские каникулы на трассе',
        'Свет Капри', 'Пыль Апеннин', 'Последний автобус на Палермо', 'Ночная Ривьера', 'Сердце мотора', 'Флорентийская серенада'],
 'ru': ['Утро на Волге', 'Шофёрский вальс', 'Дорога на Горький', 'Огни заводской проходной', 'Полуторка в степи', 'Весна на Тверской',
        'Песня о новом шоссе', 'Баян у гаража', 'Московские окна', 'Вальс над Невой', 'Ночь у переправы', 'Белые ночи',
        'Колонна идёт на север', 'Таёжный тракт', 'Поезд на юг', 'Огоньки «Москвича»', 'Летний дождь в Тольятти', 'Свидание у фонтана',
        'Синяя «Волга»', 'Город на Каме', 'Автомагистраль', 'Звёздный рейс', 'Последняя электричка', 'Ленинградский проспект'],
 'jp': ['Дождь в Иокогаме', 'Огни Гинзы', 'Сакура у завода', 'Ночной трамвай в Осаке', 'Праздник урожая', 'Порт Кобе',
        'Луна над Хамамацу', 'Мотоцикл до Киото', 'Синкансэн на рассвете', 'Неон Синдзюку', 'Горная дорога в Хаконэ', 'Чайный домик у трассы',
        'Прощание на причале', 'Городской ветер', 'Летний фестиваль', 'Дорога вдоль моря', 'Снег в Саппоро', 'Ночной экспресс',
        'Мост через Сумиду', 'Кофейня у станции', 'Шоссе Мэйсин', 'Огни Нагои', 'Красный фонарь', 'Улица Омотэсандо'],
 'se': ['Хамбу у озера', 'Вечер в Гётеборге', 'Летний танец в Даларне', 'Полька у бензоколонки', 'Шведский дансбэнд', 'Огни Мальмё',
        'Северное шоссе', 'Дорога на Тролльхеттан', 'Белая ночь в Стокгольме', 'Мидсоммар'],
 'cz': ['Полька из Млада-Болеслава', 'Пражский свинг', 'Мост через Влтаву', 'Брненская ярмарка', 'Вечер в Пльзене', 'Дорога через Шумаву',
        'Татра в горах', 'Огни Праги', 'Карловарский вальс'],
 'kr': ['Слёзы у Тэдонгана', 'Порт Пусан', 'Дорога в Сеул', 'Весна в Тэгу', 'Вечер у Ханган', 'Огни Мёндона', 'Синий автобус', 'Ночь в Ульсане',
        'Горная тропа', 'Последний поезд в Мокпхо'],
 'cn': ['Ночной Шанхай', 'Луна над Бунд', 'Цветы у реки', 'Весна в Чанчуне', 'Рассвет над Янцзы', 'Чайные холмы', 'Дорога в Пекин', 'Огни Гуанчжоу'],
 'in': ['Вечер в Бомбее', 'Сезон дождей', 'Дорога в Пуну', 'Огни Калькутты', 'Утро в Джамшедпуре', 'Песня рикши', 'Река Ганг', 'Базар в Дели',
        'Ночной поезд в Мадрас', 'Мотороллер на набережной'],
}
MOOD = {'enka': 'sad', 'ghazal': 'sad', 'romance': 'sad', 'croon': 'calm', 'citypop': 'calm', 'rnb90': 'calm', 'folk': 'calm', 'canzone': 'calm',
        'chanson': 'calm', 'waltz': 'calm', 'walzer': 'calm', 'march': 'triumph', 'hambo': 'lively'}
ST = {'us_fox': 'fox', 'us_swing': 'swing', 'us_croon': 'ballad', 'us_rnr': 'rock', 'us_soul': 'soul', 'us_disco': 'disco', 'us_rock80': 'hard', 'us_rnb90': 'chill',
      'uk_hall': 'waltz', 'uk_dance': 'fox', 'uk_skiffle': 'rock', 'uk_beat': 'beat', 'uk_glam': 'hard', 'uk_synth': 'synth', 'uk_brit': 'beat',
      'fr_musette': 'musette', 'fr_chanson': 'ballad', 'fr_jazz': 'swing', 'fr_yeye': 'beat', 'fr_varietes': 'pballad', 'fr_synth': 'synth',
      'de_schlager': 'polka', 'de_walzer': 'waltz', 'de_operette': 'fox', 'de_beat': 'beat', 'de_disco': 'disco', 'de_ndw': 'synth', 'de_techno': 'dance',
      'it_canzone': 'ballad', 'it_tarant': 'folk', 'it_swing': 'swing', 'it_sanremo': 'pballad', 'it_italo': 'synth', 'it_pop90': 'pballad',
      'ru_romance': 'ballad', 'ru_march': 'march', 'ru_estrada': 'fox', 'ru_waltz': 'waltz', 'ru_via': 'via', 'ru_synth': 'synth',
      'jp_ryukoka': 'fox', 'jp_ondo': 'folk', 'jp_enka': 'ballad', 'jp_mambo': 'soul', 'jp_kayo': 'beat', 'jp_gs': 'beat', 'jp_citypop': 'chill', 'jp_jpop': 'dance',
      'se_hambo': 'folk', 'se_schlager': 'twist', 'se_pop': 'disco', 'cz_polka': 'polka', 'cz_swing': 'swing', 'cz_big': 'beat',
      'kr_trot': 'fox', 'kr_ballad': 'pballad', 'kr_dance': 'dance', 'cn_shidai': 'fox', 'cn_folk': 'folk', 'cn_march': 'march', 'cn_pop': 'pballad',
      'in_filmi': 'ballad', 'in_ghazal': 'ballad', 'in_disco': 'disco'}

# 8.15, п. 2: свободные народные мелодии в своей оркестровке — ноты из статей Википедии (разметка <score>, источник у каждой)
FREE = {
 'm80_orch_kr_arirang': dict(name='«Ариран» (корейская народная песня)', c='kr', y=1926, st='folk', mood='sad', sty='kr_waltz', bpm=150, div=3, beats=3,
   src='https://en.wikipedia.org/wiki/Arirang (нотный пример в статье)',
   mel='C5 - - - - D5 C5 - D5 | F5 - - - - G5 F5 - G5 | A5 - - G5 A5 G5 F5 - D5 | C5 - - - - D5 C5 D5 . | F5 - - - - G5 F5 - G5 | A5 - G5 F5 - D5 C5 - D5 | F5 - - - - G5 F5 - - | F5 - - - - - . . . | '
       'C6 - - - - - C6 - - | C6 - - A5 - - G5 - - | A5 - - G5 - A5 F5 - D5 | C5 - - - - D5 C5 D5 . | F5 - - - - G5 F5 - G5 | A5 - G5 F5 - D5 C5 - D5 | F5 - - - - G5 F5 - - | F5 - - - - - . . .',
   ch='F F F C7 F Dm F F F F Dm C7 F Dm F F'),
 'm80_orch_ru_korobeiniki': dict(name='«Коробейники» (русская народная песня)', c='ru', y=1900, st='folk', mood='lively', sty='ru_estrada', bpm=132, div=2, beats=4,
   src='https://en.wikipedia.org/wiki/Korobeiniki (нотный пример в статье)',
   mel='E5 - - G#5 B5 - G#5 E5 | A5 - - C6 E6 - D6 C6 | B5 - - C6 D6 - E6 - | C6 - A5 - A5 - - - | E5 - - G#5 B5 - G#5 E5 | A5 - - C6 E6 - D6 C6 | B5 - - C6 D6 - E6 - | C6 - A5 - A5 - - - | '
       'F5 - - G5 A5 - G5 F5 | E5 - - F5 E5 - D5 C5 | B4 - - C5 D5 - E5 - | C5 - A4 - A4 - - - | F5 - - G5 A5 - G5 F5 | E5 - - F5 E5 - D5 C5 | B4 - - C5 D5 - E5 - | C5 - A4 - A4 - - -',
   ch='E7 Am E7 Am E7 Am E7 Am Dm Am E7 Am Dm Am E7 Am'),
 'm80_orch_jp_shabondama': dict(name='Накаяма Синпэй. «Мыльные пузыри» (1923)', c='jp', y=1923, st='folk', mood='calm', sty='jp_ondo', bpm=96, div=4, beats=4,
   src='https://en.wikipedia.org/wiki/Shabondama (нотный пример в статье); Накаяма умер в 1944 году, песня издана в 1923-м',
   mel='A4 - D5 D5 D5 - E5 - F#5 - A5 - A5 - . . | B5 - G5 - D6 - B5 - A5 - B5 - A5 - . . | F#5 - F#5 - E5 - D5 - E5 - A5 - A5 - . . | B5 - B5 - A5 - D5 - F#5 - E5 - D5 - . . | '
       'A4 - D5 D5 D5 - E5 - F#5 - A5 - A5 - . . | B5 - G5 - D6 - B5 - A5 - B5 - A5 - . . | F#5 - F#5 - E5 - D5 - E5 - A5 - A5 - . . | B5 - B5 - A5 - D5 - F#5 - E5 - D5 - . . | '
       'D6 - - D6 D6 - D6 - D6 - B5 - A5 - . . | D5 - D5 E5 F#5 - A5 - F#5 - E5 - D5 - . .',
   ch='D G D A7 D G D A7 D D'),
}
EXTRA = [('jp', 1910, 'jp_ryukoka', 'Фонари Асакусы'), ('se', 1900, 'se_hambo', 'Свадьба в Мура'), ('se', 1910, 'se_hambo', 'Ярмарка в Упсале'), ('in', 1900, 'in_ghazal', 'Сумерки в Лакхнау')]

def main():
    out = {}; R = random.Random(80)
    for c, by in GENRES.items():
        names = list(TITLES[c]); R.shuffle(names); k = 0
        for d in sorted(by):
            G = by[d]
            for j in range(count(c, d)):
                idi = G[j % len(G)]
                tid = 'm80_own_%s_%d_%d' % (c, d, j + 1)
                seed = sum(map(ord, tid)) * 7919
                old = json.load(open(os.path.join(HERE, 'own_tunes.json'), encoding='utf-8'))
                taken = set().union(*[grams(pitches(v['mel'])) for v in out.values()]) if out else set()
                taken |= set().union(*[grams(pitches(v['mel'])) for v in old.values() if 'mel' in v]) | {tuple(v[:N]) for v in REF.values()}
                taken |= set().union(*[grams(pitches(F['mel'])) for F in FREE.values()])
                for attempt in range(3000):
                    T = compose(idi, seed + attempt * 104729)
                    if not (grams(pitches(T['mel'])) & taken): break
                else:
                    print('не удалось без совпадений', tid)
                y = d + R.randint(1, 8)
                kind = idi.split('_', 1)[1]
                name = names[k % len(names)]; k += 1
                sty = IDIOM[idi]['sty']
                T.update({'name': '«%s»' % name, 'sty': sty, 'y': y, 'c': c, 'st': ST.get(idi, 'fox'), 'mood': MOOD.get(kind, 'lively'), 'idiom': idi})
                out[tid] = T
    # дополнения после первой выкладки — в конце, чтобы прежние пьесы не менялись
    for c, d, idi, name in EXTRA:
        tid = 'm80_own_%s_%d_x' % (c, d); seed = sum(map(ord, tid)) * 7919
        taken = set().union(*[grams(pitches(v['mel'])) for v in out.values()]) | {tuple(v[:N]) for v in REF.values()} | set().union(*[grams(pitches(F['mel'])) for F in FREE.values()])
        for attempt in range(3000):
            T = compose(idi, seed + attempt * 104729)
            if not (grams(pitches(T['mel'])) & taken): break
        T.update({'name': '«%s»' % name, 'sty': IDIOM[idi]['sty'], 'y': d + 5, 'c': c, 'st': ST.get(idi, 'fox'), 'mood': MOOD.get(idi.split('_', 1)[1], 'lively'), 'idiom': idi})
        out[tid] = T
    for tid, F in FREE.items():
        out[tid] = dict(F, kind='orch', idiom='free')
    json.dump(out, open(os.path.join(HERE, 'tunes80.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
    print('pieces', len(out))

if __name__ == '__main__':
    main()
