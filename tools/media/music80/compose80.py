"""Свои пьесы 0.80 «в духе страны и десятилетия» (ТЗ 8.15, п. 3; 8.35, п. 3) — сочинитель мелодий.

Мелодия своя: она строится из коротких мотивов по правилам стиля (лад, ритм, гармония, форма), а не из чужих песен.
Правила стиля (лады и обороты страны и десятилетия) — общие для жанра: йонануки (пентатоника без IV и VII ступени) у
японской эстрады, пентатоника у китайской, мажор и гармонический минор у европейской, хамбу и полска у шведской…
Форма — 16 тактов: A (4) A' (4) B (4) A'' (4); A' повторяет начало A и меняет каденцию, B — в другом регистре и ритме.
На сильных долях — звуки аккорда, между ними — ступени лада; скачки больше сексты сразу заполняются ходом назад.
Проверка «не копия» — check80.py (совпадения с мелодиями других пьес и со списком начальных фраз известных песен).

Результат — tools/media/music80/tunes80.json в формате нот игры (как own_tunes.json): mel — по шагу на ячейку
(div шагов в доле), «-» — тянуть, «.» — пауза, «|» — такт; ch — по аккорду на такт.
"""
import json, os, random

HERE = os.path.dirname(os.path.abspath(__file__))
PC = {'C': 0, 'C#': 1, 'Db': 1, 'D': 2, 'Eb': 3, 'E': 4, 'F': 5, 'F#': 6, 'Gb': 6, 'G': 7, 'Ab': 8, 'A': 9, 'Bb': 10, 'B': 11}
NAMES = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B']
NAMES_SH = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']

# лады: ступени от тоники
SCALES = {
    'major': [0, 2, 4, 5, 7, 9, 11], 'minor': [0, 2, 3, 5, 7, 8, 10], 'harm': [0, 2, 3, 5, 7, 8, 11],
    'penta': [0, 2, 4, 7, 9], 'yona_maj': [0, 2, 4, 7, 9], 'yona_min': [0, 2, 3, 7, 8],   # йонануки: мажорная и минорная
    'miyako': [0, 1, 5, 7, 8], 'penta_min': [0, 3, 5, 7, 10], 'blues': [0, 3, 5, 6, 7, 10],
    'dorian': [0, 2, 3, 5, 7, 9, 10], 'mixo': [0, 2, 4, 5, 7, 9, 10], 'kafi': [0, 2, 3, 5, 7, 9, 10], 'bhairavi': [0, 1, 3, 5, 7, 8, 10],
}
# аккорды по ступеням: (смещение корня, качество в нотах игры: '', 'm', '7', 'm7', '6')
def chord(key_pc, deg, q):
    return NAMES[(key_pc + deg) % 12] + q

# гармонические обороты (по 4 такта) — общие для жанров; I=0, ii=2, iii=4, IV=5, V=7, vi=9; в миноре i=0, iv=5, V=7, VI=8, III=3
PROG = {
    'pop_maj': [[(0, ''), (9, 'm'), (5, ''), (7, '7')], [(0, ''), (5, ''), (7, '7'), (0, '')], [(5, ''), (7, ''), (4, 'm'), (9, 'm')], [(2, 'm7'), (7, '7'), (0, '6'), (0, '6')]],
    'pop_min': [[(0, 'm'), (5, 'm'), (7, '7'), (0, 'm')], [(0, 'm'), (8, ''), (5, 'm'), (7, '7')], [(8, ''), (3, ''), (5, 'm'), (7, '7')], [(5, 'm'), (0, 'm'), (7, '7'), (0, 'm')]],
    'enka': [[(0, 'm'), (0, 'm'), (5, 'm'), (0, 'm')], [(8, ''), (8, ''), (7, '7'), (7, '7')], [(5, 'm'), (5, 'm'), (0, 'm'), (8, '')], [(5, 'm'), (7, '7'), (0, 'm'), (0, 'm')]],
    'march': [[(0, ''), (0, ''), (7, '7'), (7, '7')], [(7, '7'), (7, '7'), (0, ''), (0, '')], [(5, ''), (5, ''), (0, ''), (0, '')], [(2, 'm'), (7, '7'), (0, ''), (0, '')]],
    'waltz': [[(0, ''), (0, ''), (7, '7'), (7, '7')], [(7, '7'), (7, '7'), (0, ''), (0, '')], [(9, 'm'), (2, 'm'), (7, '7'), (0, '')], [(5, ''), (7, '7'), (0, ''), (0, '')]],
    'waltz_min': [[(0, 'm'), (0, 'm'), (7, '7'), (7, '7')], [(7, '7'), (7, '7'), (0, 'm'), (0, 'm')], [(5, 'm'), (0, 'm'), (7, '7'), (0, 'm')], [(8, ''), (7, '7'), (0, 'm'), (0, 'm')]],
    'jazz': [[(0, '6'), (9, '7'), (2, 'm7'), (7, '7')], [(4, 'm7'), (9, '7'), (2, 'm7'), (7, '7')], [(5, '6'), (5, 'm'), (0, '6'), (9, '7')], [(2, 'm7'), (7, '7'), (0, '6'), (0, '6')]],
    'blues': [[(0, '7'), (0, '7'), (0, '7'), (0, '7')], [(5, '7'), (5, '7'), (0, '7'), (0, '7')], [(7, '7'), (5, '7'), (0, '7'), (7, '7')], [(0, '7'), (5, '7'), (0, '7'), (0, '7')]],
    'penta': [[(0, ''), (9, 'm'), (0, ''), (7, '')], [(5, ''), (0, ''), (9, 'm'), (7, '')], [(9, 'm'), (4, 'm'), (5, ''), (7, '')], [(9, 'm'), (7, ''), (0, ''), (0, '')]],
    'modal': [[(0, 'm'), (10, ''), (0, 'm'), (10, '')], [(8, ''), (10, ''), (0, 'm'), (0, 'm')], [(5, 'm'), (10, ''), (3, ''), (8, '')], [(5, 'm'), (7, 'm'), (0, 'm'), (0, 'm')]],
    'romance': [[(0, 'm'), (0, 'm'), (5, 'm'), (5, 'm')], [(7, '7'), (7, '7'), (0, 'm'), (0, 'm')], [(3, ''), (8, ''), (5, 'm'), (0, 'm')], [(2, '7'), (7, '7'), (0, 'm'), (0, 'm')]],
    'rock': [[(0, ''), (5, ''), (0, ''), (7, '')], [(0, ''), (10, ''), (5, ''), (0, '')], [(9, 'm'), (5, ''), (0, ''), (7, '')], [(5, ''), (7, ''), (0, ''), (0, '')]],
    'disco': [[(9, 'm7'), (2, 'm7'), (9, 'm7'), (2, 'm7')], [(5, ''), (7, ''), (0, ''), (9, 'm')], [(2, 'm7'), (7, '7'), (0, '6'), (9, 'm7')], [(5, ''), (4, 'm7'), (2, 'm7'), (7, '7')]],
    'citypop': [[(5, '6'), (4, 'm7'), (2, 'm7'), (0, '6')], [(5, '6'), (7, '7'), (4, 'm7'), (9, 'm7')], [(2, 'm7'), (7, '7'), (0, '6'), (9, 'm7')], [(2, 'm7'), (7, '7'), (0, '6'), (0, '6')]],
}

# ритмические ячейки такта (доли 0/1 по восьмым): 4/4 — 8 ячеек, 3/4 — 6; 1 — звук, 0 — тянуть предыдущий, '.' — пауза
CELLS = {
    4: {
        'even': ['10101010', '11101010', '10101110', '10111010', '10100010'],
        'dotted': ['10011010', '10010110', '10011001', '11011000'],
        'syncop': ['10010010', '10110100', '01011010', '10100101', '00101101'],
        'long': ['10001000', '10000000', '10001010', '10000010'],
        'march': ['10101010', '10001000', '11101000', '10101000'],
        'run': ['11111111', '11110000', '11111010', '10111111'],
    },
    3: {
        'waltz': ['100000', '100010', '101010', '100110', '101000'],
        'polska': ['111010', '101110', '110101', '111111'],
        'musette': ['111111', '101111', '100000', '111010'],
    },
}

# жанры: лад, обороты, ячейки, такт, темп, стиль оркестровки (anthem80), диапазон мелодии
IDIOM = {
    # Япония
    'jp_ryukoka':  dict(scale='yona_min', prog='enka', cells=['even', 'dotted', 'long'], beats=4, bpm=(92, 112), sty='jp_fox', lo=64, hi=81),
    'jp_ondo':     dict(scale='yona_maj', prog='penta', cells=['even', 'dotted'], beats=4, bpm=(112, 126), sty='jp_ondo', lo=64, hi=81),
    'jp_enka':     dict(scale='yona_min', prog='enka', cells=['long', 'dotted', 'even'], beats=4, bpm=(66, 80), sty='jp_enka', lo=62, hi=79),
    'jp_mambo':    dict(scale='yona_maj', prog='pop_maj', cells=['syncop', 'even'], beats=4, bpm=(132, 150), sty='jp_mambo', lo=64, hi=81),
    'jp_kayo':     dict(scale='yona_min', prog='pop_min', cells=['even', 'syncop', 'dotted'], beats=4, bpm=(118, 136), sty='jp_kayo', lo=64, hi=81),
    'jp_gs':       dict(scale='yona_min', prog='rock', cells=['even', 'syncop'], beats=4, bpm=(136, 152), sty='jp_gs', lo=64, hi=81),
    'jp_citypop':  dict(scale='major', prog='citypop', cells=['syncop', 'even', 'long'], beats=4, bpm=(104, 120), sty='jp_citypop', lo=64, hi=83),
    'jp_jpop':     dict(scale='major', prog='pop_maj', cells=['syncop', 'even', 'run'], beats=4, bpm=(126, 144), sty='jp_jpop', lo=64, hi=83),
    # США
    'us_fox':      dict(scale='major', prog='jazz', cells=['dotted', 'even', 'syncop'], beats=4, bpm=(150, 172), sty='fox', lo=62, hi=81),
    'us_swing':    dict(scale='major', prog='jazz', cells=['syncop', 'dotted', 'long'], beats=4, bpm=(150, 176), sty='swing', lo=60, hi=81),
    'us_croon':    dict(scale='major', prog='jazz', cells=['long', 'dotted'], beats=4, bpm=(68, 80), sty='ballad', lo=60, hi=79),
    'us_rnr':      dict(scale='major', prog='blues', cells=['even', 'syncop'], beats=4, bpm=(160, 176), sty='rock', lo=60, hi=79),
    'us_soul':     dict(scale='mixo', prog='rock', cells=['syncop', 'even'], beats=4, bpm=(112, 124), sty='soul', lo=62, hi=81),
    'us_disco':    dict(scale='minor', prog='disco', cells=['syncop', 'even'], beats=4, bpm=(118, 124), sty='disco', lo=64, hi=83),
    'us_rock80':   dict(scale='mixo', prog='rock', cells=['even', 'syncop', 'long'], beats=4, bpm=(126, 140), sty='hard', lo=62, hi=81),
    'us_rnb90':    dict(scale='dorian', prog='citypop', cells=['syncop', 'long'], beats=4, bpm=(88, 98), sty='chill', lo=62, hi=81),
    # Британия
    'uk_hall':     dict(scale='major', prog='waltz', cells=['waltz'], beats=3, bpm=(150, 168), sty='waltz', lo=62, hi=81),
    'uk_dance':    dict(scale='major', prog='jazz', cells=['dotted', 'even'], beats=4, bpm=(140, 160), sty='fox', lo=62, hi=81),
    'uk_skiffle':  dict(scale='major', prog='blues', cells=['even', 'syncop'], beats=4, bpm=(156, 172), sty='uk_skiffle', lo=62, hi=79),
    'uk_beat':     dict(scale='major', prog='rock', cells=['even', 'syncop'], beats=4, bpm=(136, 150), sty='beat', lo=64, hi=81),
    'uk_glam':     dict(scale='mixo', prog='rock', cells=['even', 'march'], beats=4, bpm=(124, 136), sty='hard', lo=62, hi=79),
    'uk_synth':    dict(scale='minor', prog='pop_min', cells=['even', 'long'], beats=4, bpm=(116, 128), sty='synth', lo=64, hi=81),
    'uk_brit':     dict(scale='mixo', prog='rock', cells=['even', 'syncop', 'long'], beats=4, bpm=(120, 132), sty='beat', lo=62, hi=81),
    # Франция
    'fr_musette':  dict(scale='harm', prog='waltz_min', cells=['musette', 'waltz'], beats=3, bpm=(168, 184), sty='musette', lo=62, hi=86),
    'fr_chanson':  dict(scale='minor', prog='romance', cells=['dotted', 'even', 'long'], beats=4, bpm=(96, 112), sty='fr_chanson', lo=62, hi=81),
    'fr_jazz':     dict(scale='minor', prog='jazz', cells=['syncop', 'even', 'run'], beats=4, bpm=(170, 190), sty='fr_manouche', lo=62, hi=83),
    'fr_yeye':     dict(scale='major', prog='pop_maj', cells=['even', 'syncop'], beats=4, bpm=(130, 146), sty='beat', lo=64, hi=81),
    'fr_varietes': dict(scale='minor', prog='pop_min', cells=['long', 'dotted', 'even'], beats=4, bpm=(100, 116), sty='pballad', lo=62, hi=81),
    'fr_synth':    dict(scale='minor', prog='disco', cells=['syncop', 'even'], beats=4, bpm=(118, 126), sty='synth', lo=64, hi=81),
    # Германия
    'de_schlager': dict(scale='major', prog='march', cells=['march', 'even', 'dotted'], beats=4, bpm=(116, 128), sty='de_schlager', lo=62, hi=81),
    'de_walzer':   dict(scale='major', prog='waltz', cells=['waltz'], beats=3, bpm=(160, 176), sty='waltz', lo=62, hi=81),
    'de_operette': dict(scale='major', prog='jazz', cells=['dotted', 'even'], beats=4, bpm=(132, 148), sty='fox', lo=62, hi=81),
    'de_beat':     dict(scale='major', prog='pop_maj', cells=['even', 'syncop'], beats=4, bpm=(132, 146), sty='beat', lo=64, hi=81),
    'de_disco':    dict(scale='minor', prog='disco', cells=['syncop', 'even'], beats=4, bpm=(120, 128), sty='disco', lo=64, hi=81),
    'de_ndw':      dict(scale='minor', prog='pop_min', cells=['even', 'run'], beats=4, bpm=(130, 142), sty='synth', lo=64, hi=81),
    'de_techno':   dict(scale='minor', prog='modal', cells=['even', 'syncop'], beats=4, bpm=(132, 138), sty='dance', lo=64, hi=81),
    # Италия
    'it_canzone':  dict(scale='minor', prog='romance', cells=['dotted', 'long', 'even'], beats=4, bpm=(84, 100), sty='it_canzone', lo=62, hi=81),
    'it_tarant':   dict(scale='harm', prog='pop_min', cells=['run', 'even'], beats=4, bpm=(150, 168), sty='it_tarant', lo=62, hi=83),
    'it_swing':    dict(scale='major', prog='jazz', cells=['syncop', 'dotted'], beats=4, bpm=(150, 170), sty='swing', lo=62, hi=81),
    'it_sanremo':  dict(scale='major', prog='pop_maj', cells=['long', 'dotted', 'even'], beats=4, bpm=(92, 108), sty='it_sanremo', lo=62, hi=83),
    'it_italo':    dict(scale='minor', prog='disco', cells=['syncop', 'even'], beats=4, bpm=(118, 126), sty='synth', lo=64, hi=81),
    'it_pop90':    dict(scale='major', prog='pop_maj', cells=['long', 'syncop'], beats=4, bpm=(96, 108), sty='pballad', lo=62, hi=81),
    # СССР / Россия
    'ru_romance':  dict(scale='harm', prog='romance', cells=['long', 'dotted', 'even'], beats=4, bpm=(84, 100), sty='ru_romance', lo=62, hi=81),
    'ru_march':    dict(scale='major', prog='march', cells=['march', 'dotted'], beats=4, bpm=(112, 120), sty='march', lo=62, hi=79),
    'ru_estrada':  dict(scale='minor', prog='romance', cells=['dotted', 'even'], beats=4, bpm=(120, 136), sty='ru_estrada', lo=62, hi=81),
    'ru_waltz':    dict(scale='minor', prog='waltz_min', cells=['waltz'], beats=3, bpm=(150, 168), sty='ru_waltz', lo=62, hi=81),
    'ru_via':      dict(scale='minor', prog='pop_min', cells=['even', 'dotted'], beats=4, bpm=(120, 132), sty='via', lo=62, hi=81),
    'ru_synth':    dict(scale='minor', prog='pop_min', cells=['even', 'syncop'], beats=4, bpm=(124, 134), sty='synth', lo=64, hi=81),
    # Швеция, Чехословакия
    'se_hambo':    dict(scale='major', prog='waltz', cells=['polska', 'waltz'], beats=3, bpm=(132, 148), sty='se_hambo', lo=62, hi=83),
    'se_schlager': dict(scale='major', prog='pop_maj', cells=['even', 'dotted'], beats=4, bpm=(120, 136), sty='se_dansband', lo=64, hi=81),
    'se_pop':      dict(scale='major', prog='pop_maj', cells=['syncop', 'even'], beats=4, bpm=(124, 136), sty='disco', lo=64, hi=83),
    'cz_polka':    dict(scale='major', prog='march', cells=['even', 'march'], beats=4, bpm=(120, 132), sty='cz_polka', lo=62, hi=81),
    'cz_swing':    dict(scale='major', prog='jazz', cells=['syncop', 'dotted'], beats=4, bpm=(150, 170), sty='swing', lo=62, hi=81),
    'cz_big':      dict(scale='major', prog='pop_maj', cells=['even', 'syncop', 'long'], beats=4, bpm=(116, 130), sty='beat', lo=62, hi=81),
    # Корея, Китай, Индия
    'kr_trot':     dict(scale='yona_min', prog='enka', cells=['dotted', 'even'], beats=4, bpm=(112, 128), sty='kr_trot', lo=62, hi=81),
    'kr_ballad':   dict(scale='major', prog='pop_maj', cells=['long', 'dotted'], beats=4, bpm=(72, 84), sty='pballad', lo=62, hi=81),
    'kr_dance':    dict(scale='minor', prog='pop_min', cells=['syncop', 'even'], beats=4, bpm=(124, 132), sty='dance', lo=64, hi=81),
    'cn_shidai':   dict(scale='penta', prog='penta', cells=['dotted', 'even', 'long'], beats=4, bpm=(96, 112), sty='cn_shidai', lo=64, hi=81),
    'cn_folk':     dict(scale='penta', prog='penta', cells=['even', 'long'], beats=4, bpm=(76, 92), sty='cn_folk', lo=64, hi=83),
    'cn_march':    dict(scale='penta', prog='march', cells=['march', 'even'], beats=4, bpm=(112, 120), sty='march', lo=62, hi=79),
    'cn_pop':      dict(scale='penta', prog='pop_maj', cells=['long', 'dotted', 'syncop'], beats=4, bpm=(84, 100), sty='pballad', lo=64, hi=81),
    'in_filmi':    dict(scale='kafi', prog='modal', cells=['dotted', 'even', 'syncop'], beats=4, bpm=(100, 118), sty='in_filmi', lo=62, hi=81),
    'in_ghazal':   dict(scale='bhairavi', prog='modal', cells=['long', 'dotted'], beats=4, bpm=(72, 86), sty='in_ghazal', lo=62, hi=79),
    'in_disco':    dict(scale='minor', prog='disco', cells=['syncop', 'even'], beats=4, bpm=(118, 126), sty='in_disco', lo=64, hi=81),
}

def deg_to_pitch(scale, key_pc, i):
    """i — номер ступени лада (может быть отрицательным/большим), → MIDI-нота от C4 (60)."""
    n = len(scale); o, k = divmod(i, n)
    return 60 + key_pc + scale[k] + 12 * o

def pitches_in(scale, key_pc, lo, hi):
    out = []
    for i in range(-20, 30):
        p = deg_to_pitch(scale, key_pc, i)
        if lo <= p <= hi: out.append(p)
    return sorted(set(out))

def chord_tones(name):
    import re
    m = re.match(r'([A-G][b#]?)(.*)', name); r = PC[m.group(1)]; q = m.group(2)
    iv = {'': [0, 4, 7], 'm': [0, 3, 7], '7': [0, 4, 7, 10], 'm7': [0, 3, 7, 10], '6': [0, 4, 7, 9]}[q]
    return {(r + x) % 12 for x in iv}

def tok(p, flats):
    return (NAMES if flats else NAMES_SH)[p % 12] + str(p // 12 - 1)

def compose(idiom, seed, key=None):
    I = IDIOM[idiom]; R = random.Random(seed)
    scale = SCALES[I['scale']]; beats = I['beats']; div = 2; steps = beats * div
    key_pc = key if key is not None else R.randrange(12)
    flats = key_pc in (5, 10, 3, 8, 1)
    prog = PROG[I['prog']]; P = [R.choice(prog) for _ in range(4)]
    starts = [ph for ph in prog if ph[0][0] == 0] or prog
    P[0] = R.choice(starts); P[2] = R.choice([ph for ph in prog if ph is not P[0]] or prog)
    P[3] = prog[-1] if R.random() < 0.6 else P[3]      # последняя фраза — каденция к тонике
    P[1] = P[0][:2] + prog[1][2:] if R.random() < 0.5 else P[1]
    chords = [chord(key_pc, d, q) for ph in P for d, q in ph]
    if I['beats'] == 3 and I['prog'] in ('waltz', 'waltz_min'):
        pass
    # тоника внизу аккорда: в миноре и ладах с малой терцией — минорная тоника
    LO, HI = I['lo'] + 5, I['hi'] + 5          # регистр мелодии — как у прежних пьес игры (оркестровка сама опускает ведущий голос)
    pool = pitches_in(scale, key_pc, LO, HI)
    cellset = CELLS[beats]
    kinds = I['cells']
    def bar_rhythm(k):
        return R.choice(cellset[kinds[k % len(kinds)]] if kinds[k % len(kinds)] in cellset else cellset[list(cellset)[0]])
    # мотивы: ритм тактов фразы A и фразы B
    rA = [bar_rhythm(0), bar_rhythm(1), bar_rhythm(0), cellset[kinds[-1]][0] if kinds[-1] in cellset else bar_rhythm(2)]
    rB = [bar_rhythm(1), bar_rhythm(2 if len(kinds) > 2 else 0), bar_rhythm(1), bar_rhythm(0)]
    mid = (LO + HI) // 2
    import math
    prev = [None, 0]
    def pick(target_set, target, strong):
        cands = [p for p in pool if (p % 12) in target_set] if strong else pool
        if not cands: cands = pool
        p0 = prev[0] if prev[0] is not None else target
        def score(p):
            d = abs(p - p0)
            s = (0 if d in (1, 2) else 0.6 if d in (3, 4) else 2.4 if d == 0 else 1.8 if d <= 7 else 5) + abs(p - target) * 0.32
            if prev[1] and (p - p0) * prev[1] > 0 and abs(prev[1]) > 5: s += 4   # после большого скачка — назад
            return s + R.random() * 2.6
        q = min(cands, key=score)
        prev[1] = q - p0
        prev[0] = q
        return q
    shape = [R.randrange(4)]
    def phrase(rhythm, ch4, center, cadence, amp=5):
        shape[0] = R.randrange(4) if not cadence else shape[0]
        out = []
        n_on = sum(1 for b in range(4) for c in rhythm[b] if c == '1'); k_on = 0
        for b in range(4):
            cs = chord_tones(ch4[b]); rr = rhythm[b]
            for s in range(steps):
                c = rr[s] if s < len(rr) else '0'
                if c == '1':
                    strong = s % div == 0 and (s // div) % (2 if beats == 4 else 3) == 0
                    pos = k_on / max(1, n_on - 1); k_on += 1
                    sh = shape[0]
                    curve = math.sin(math.pi * min(1.0, pos * 1.15)) if sh == 0 else (pos - 0.5) * 1.6 if sh == 1 else (0.5 - pos) * 1.6 if sh == 2 else -math.sin(math.pi * pos)
                    target = center + amp * curve - (3 if cadence and pos > 0.8 else 0)
                    p = pick(cs, target, strong or s == 0)
                    if cadence and b == 3 and s == 0:
                        tonic = [x for x in pool if x % 12 == key_pc]
                        p = min(tonic, key=lambda x: abs(x - (prev[0] or center))) if tonic else p
                        prev[0] = p
                    out.append(tok(p, flats))
                elif c == '.':
                    out.append('.')
                else:
                    out.append('-' if out and out[-1] != '.' else '.')
            out.append('|')
        return out, [ch4[b] for b in range(4)]
    mA, cA = phrase(rA, chords[0:4], mid - 2, False)
    # A' — первые два такта как в A, вторая половина новая
    keep = mA[:2 * (steps + 1)]
    prev[0] = None
    mA2b, cA2 = phrase(rA[2:] + rA[2:], chords[4:8][2:] + chords[4:8][2:], mid - 1, True)
    mA2 = keep + mA2b[:2 * (steps + 1)]
    cA2 = chords[4:6] + chords[6:8]
    mB, cB = phrase(rB, chords[8:12], mid + 2, False, amp=7)
    mA3b, cA3 = phrase(rA[2:] + [rA[2], cellset[kinds[-1]][-1] if kinds[-1] in cellset else rA[3]], chords[12:16], mid - 2, True)
    mA3 = mA[:2 * (steps + 1)] + mA3b[2 * (steps + 1):]
    mel = mA + mA2 + mB + mA3
    # в последнем такте — тоника долгой нотой
    last = []
    tonic = [x for x in pool if x % 12 == key_pc]
    t0 = min(tonic, key=lambda x: abs(x - mid)) if tonic else pool[len(pool) // 2]
    last = [tok(t0, flats)] + ['-'] * (steps - 3) + ['.', '.', '|']
    bars = ' '.join(mel).split('|')[:-1]
    bars = [b.strip() for b in bars]
    bars[-1] = ' '.join(last[:-1])
    ch = chords[0:4] + chords[4:6] + chords[6:8] + chords[8:12] + chords[12:15] + [chord(key_pc, 0, 'm' if scale[2] == 3 else '')]
    # тоника финала совпадает с аккордом первого такта
    bpm = R.randint(*I['bpm'])
    return {'bpm': bpm, 'div': div, 'beats': beats, 'mel': ' | '.join(bars), 'ch': ' '.join(ch), 'key': NAMES[key_pc]}

if __name__ == '__main__':
    import sys
    for idi in (sys.argv[1:] or ['jp_enka', 'fr_musette', 'us_swing']):
        print(idi, json.dumps(compose(idi, 7), ensure_ascii=False))
