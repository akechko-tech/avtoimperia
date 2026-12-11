"""0.80, блок 11: копия оркестровщика из ветки media (tools/media/anthem.py) с дополнениями — инструменты страны (подмена тембров по стилю),
бас, слышный на телефоне, звук записи своего десятилетия; пьесы страны × десятилетия — render80() ниже.

Свои мелодии «Автоимперии» в оркестровке (0.22) — задание anthem в media CI.
Марш «Автоимперия» — для военного духового оркестра (корнеты, кларнеты, флейты и пикколо, валторны, тромбоны,
эуфониум, туба, малый и большой барабаны, тарелки, колокольчики): вступление, первая часть дважды, трио,
«перепалка» медных, торжественное трио и финальный удар — как у марша Сузы. Регтайм — для оркестра регтайма
(фортепиано «страйд», банджо, кларнет, корнет с сурдиной, тромбон, туба, ударные), вальс — для салонного оркестра
(струнные, флейта, кларнет, валторны, арфа, треугольник), танго — для оркестра с бандонеоном.
Ноты и аккорды — из игры (own_tunes.json, тот же текст, что в 50-audio.js). Партитура — MIDI из многих дорожек,
звук — FluidSynth с тембрами MuseScore General (MIT; без сети — FluidR3_GM), с реверберацией зала; громкость выравнена
по EBU R128, сжатие — AAC. Результат: media/music/own/<id>.m4a и index.json."""
import json, os, math, random, subprocess, urllib.request

HERE = os.path.dirname(os.path.abspath(__file__))
NOTE = {'C': 0, 'D': 2, 'E': 4, 'F': 5, 'G': 7, 'A': 9, 'B': 11}
CH = {'M': [0, 4, 7], 'D': [0, 4, 7, 10], 'm': [0, 3, 7], 'm7': [0, 3, 7, 10], 'M6': [0, 4, 7, 9]}
LOG = print
OVR = {}

def midi_of(tok):
    n = NOTE[tok[0]]; i = 1
    if tok[i:i + 1] == '#': n += 1; i += 1
    elif tok[i:i + 1] == 'b': n -= 1; i += 1
    return n + (int(tok[i:]) + 1) * 12

def chord_of(tok):
    pc = NOTE[tok[0]]; i = 1
    if tok[i:i + 1] == '#': pc += 1; i += 1
    elif tok[i:i + 1] == 'b': pc -= 1; i += 1
    q = {'': 'M', 'm': 'm', '7': 'D', 'm7': 'm7', '6': 'M6'}.get(tok[i:], 'M')
    return pc % 12, q

def tones(ch, lo, hi):
    pc, q = ch; return [n for n in range(lo, hi + 1) if (n - pc) % 12 in CH[q]]

def nearest(prev, cands):
    return min(cands, key=lambda n: (abs(n - prev), n)) if cands else prev

def vlq(n):
    b = [n & 0x7F]; n >>= 7
    while n: b.append(0x80 | (n & 0x7F)); n >>= 7
    return bytes(reversed(b))

class Score:
    """Партитура: время — в долях (четвертях), дорожка на канал; humanize — живое исполнение (разброс силы и времени)."""
    def __init__(s, bpm, seed=1, tpq=480):
        s.tpq = tpq; s.bpm = bpm; s.ev = {}; s.meta = []; s.rnd = random.Random(seed); s.tempo = [(0, bpm)]
    def setup(s, ch, prog, vol=100, pan=64, rev=50, cho=10):
        if ch != 9: prog = OVR.get(prog, prog)   # 0.80: инструменты страны вместо прежних (стиль страны — см. STYLE80)
        e = s.ev.setdefault(ch, [])
        e += [(0, 0, bytes([0xB0 | ch, 0, 0])), (0, 0, bytes([0xB0 | ch, 32, 0])), (0, 1, bytes([0xC0 | ch, prog])), (0, 2, bytes([0xB0 | ch, 7, vol])),
              (0, 2, bytes([0xB0 | ch, 10, pan])), (0, 2, bytes([0xB0 | ch, 91, rev])), (0, 2, bytes([0xB0 | ch, 93, cho])), (0, 2, bytes([0xB0 | ch, 64, 0]))]
    def tempo_at(s, beat, bpm): s.tempo.append((beat, bpm))
    def note(s, ch, beat, dur, pitch, vel, hum=True):
        if pitch < 12 or pitch > 115 or dur <= 0: return
        j = s.rnd.gauss(0, 0.006) if hum else 0.0
        v = int(max(8, min(127, vel + (s.rnd.gauss(0, 4) if hum else 0))))
        t0 = max(0.0, beat + j); t1 = t0 + max(0.03, dur)
        e = s.ev.setdefault(ch, []); e.append((t0, 4, bytes([0x90 | ch, pitch, v]))); e.append((t1, 3, bytes([0x80 | ch, pitch, 0])))
    def cc(s, ch, beat, num, val): s.ev.setdefault(ch, []).append((beat, 2, bytes([0xB0 | ch, num, max(0, min(127, int(val)))])))
    def write(s, path):
        tpq = s.tpq
        def trk(events):
            out = bytearray(); last = 0
            for t, _, msg in sorted(events, key=lambda e: (e[0], e[1])):
                tick = int(round(t * tpq)); out += vlq(max(0, tick - last)) + msg; last = tick
            out += vlq(0) + bytes([0xFF, 0x2F, 0x00]); return bytes(out)
        t0 = [(b, 0, bytes([0xFF, 0x51, 0x03]) + int(60e6 / bpm).to_bytes(3, 'big')) for b, bpm in s.tempo]
        t0.append((s.length() + 6, 1, bytes([0xFF, 0x01, 0x03]) + b'end'))  # хвост реверберации зала
        tracks = [trk(t0)] + [trk(e) for ch, e in sorted(s.ev.items())]
        data = b'MThd' + (6).to_bytes(4, 'big') + (1).to_bytes(2, 'big') + len(tracks).to_bytes(2, 'big') + tpq.to_bytes(2, 'big')
        for t in tracks: data += b'MTrk' + len(t).to_bytes(4, 'big') + t
        open(path, 'wb').write(data)
    def length(s):
        return max(t for e in s.ev.values() for t, _, _ in e)
    def seconds(s, beat):
        """Время в секундах до доли beat по карте темпа."""
        T = sorted(s.tempo); sec = 0.0
        for k, (b0, bpm) in enumerate(T):
            b1 = T[k + 1][0] if k + 1 < len(T) else 1e18
            if beat <= b0: break
            sec += (min(beat, b1) - b0) * 60.0 / bpm
        return sec

def parse(T):
    toks = T['mel'].replace('|', ' ').split(); div, beats = T['div'], T['beats']; sub = 1.0 / div
    mel = []; i = 0
    while i < len(toks):
        t = toks[i]
        if t not in ('-', '.'):
            d = 1
            while i + d < len(toks) and toks[i + d] == '-': d += 1
            mel.append((i * sub, d * sub, midi_of(t)))
        i += 1
    bars = len(toks) // (div * beats)
    chords = [chord_of(c) for c in T['ch'].split()]
    return mel, chords, bars, beats

def shift(mel, at, tr=0): return [(b + at, d, p + tr) for b, d, p in mel]

def tr_ch(ch, k): return ((ch[0] + k) % 12, ch[1])

# ---------- марш: военный духовой оркестр ----------
# 0.23: «пискляво» было от регистра: мелодия у корнетов доходила до ми третьей октавы, флейты играли октавой, пикколо — двумя выше.
# Теперь марш в фа мажоре (на кварту ниже, как пишут марши для духовых): мелодия корнетов и кларнетов — в середине,
# тенор-саксофон и эуфониум дают тёплый низ, флейты — только в повторе и тихо, пикколо — лишь узор в торжественном трио;
# верх оркестра — не выше фа третьей октавы. Литавры — во вступлении и в финале.
def fold(p, hi):
    while p > hi: p -= 12
    return p

def march(T, seed=7):
    mel, chords, bars, beats = parse(T); bpm = T['bpm']; S = Score(bpm, seed); B = beats
    K = -7; mel = [(b, d, p + K) for b, d, p in mel]; chords = [tr_ch(c, K) for c in chords]
    PIC, FL, CL1, CL2, CRN, HRN, TBN, EUP, TUBA, DR, GLK, TSX, ASX, TIMP = 0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13
    S.setup(PIC, 72, 66, 52, 40); S.setup(FL, 73, 80, 50, 46); S.setup(CL1, 71, 98, 44, 48); S.setup(CL2, 71, 88, 40, 48)
    S.setup(CRN, 56, 102, 70, 42, 4); S.setup(HRN, 60, 102, 86, 56); S.setup(TBN, 57, 108, 84, 50); S.setup(EUP, 58, 100, 74, 50)
    S.setup(TUBA, 58, 118, 64, 40); S.setup(DR, 0, 100, 64, 40, 0); S.setup(GLK, 9, 50, 58, 50)
    S.setup(TSX, 66, 94, 58, 46); S.setup(ASX, 65, 82, 52, 46); S.setup(TIMP, 47, 104, 64, 52)
    CAP = {PIC: 91, FL: 88, CL1: 86, CL2: 81, CRN: 86, GLK: 96, ASX: 76, TSX: 76, HRN: 74}
    def harm_below(p, ch):
        c = [n for n in tones(ch, p - 9, p - 3)]; return max(c) if c else p - 4
    def drums(b0, nb, lvl, cym=True, snare=True, rolls=(7, 15)):
        for k in range(nb):
            t = b0 + k * B
            S.note(DR, t, 0.4, 36, 72 * lvl); S.note(DR, t + 2, 0.4, 36, 64 * lvl)
            if cym: S.note(DR, t, 0.6, 49, 24 * lvl); S.note(DR, t + 2, 0.6, 49, 20 * lvl)
            if snare:
                S.note(DR, t + 1, 0.2, 38, 60 * lvl); S.note(DR, t + 3, 0.2, 38, 58 * lvl)
                for e in (0.5, 1.5, 2.5, 3.5): S.note(DR, t + e, 0.1, 38, 28 * lvl)
            if k in rolls:  # дробь на последней доле фразы
                for r in range(8): S.note(DR, t + 3 + r / 8, 0.08, 38, (32 + r * 4) * lvl)
    def bass_and_afterbeats(b0, chs, lvl, horns=True, walk=False):
        for k, ch in enumerate(chs):
            t = b0 + k * B; root = nearest(40, [n for n in range(33, 46) if (n - ch[0]) % 12 == 0]); fifth = root + 7 if root + 7 <= 47 else root - 5
            S.note(TUBA, t, 0.85, root, 88 * lvl); S.note(TUBA, t + 2, 0.85, fifth, 80 * lvl)
            if walk and k + 1 < len(chs):  # проходящие к следующему аккорду
                nr = nearest(root, [n for n in range(31, 48) if (n - chs[k + 1][0]) % 12 == 0]); st = 1 if nr > fifth else -1
                S.note(TUBA, t + 3, 0.45, fifth + st * (2 if abs(nr - fifth) > 2 else 1), 72 * lvl); S.note(TUBA, t + 3.5, 0.45, nr - st, 68 * lvl)
            if horns:
                v = sorted(set(nearest(p, tones(ch, 53, 70)) for p in (57, 60, 64)))
                for a in (1, 3):
                    for p in v: S.note(HRN, t + a, 0.42, p, 58 * lvl)
            pads = sorted(set(nearest(p, tones(ch, 45, 60)) for p in (48, 53)))
            for p in pads: S.note(TBN, t, 1.8, p, 48 * lvl); S.note(TBN, t + 2, 1.8, p, 44 * lvl)
    def counter(b0, chs, lvl, ch_=EUP, lo=48, hi=62):
        prev = 53
        for k, ch in enumerate(chs):
            t = b0 + k * B; c = tones(ch, lo, hi); a = nearest(prev, c); S.note(ch_, t, 1.9, a, 74 * lvl)
            nxt = tones(chs[k + 1], lo, hi) if k + 1 < len(chs) else c
            b = nearest(a + (2 if (k % 2 == 0) else -2), c); S.note(ch_, t + 2, 0.95, b, 70 * lvl)
            g = nearest(b, nxt); pas = b + (1 if g > b else -1) * (1 if abs(g - b) <= 2 else 2)
            S.note(ch_, t + 3, 0.95, pas if lo <= pas <= hi else b, 66 * lvl); prev = g
    def melody(b0, M, chs, insts, tr=0):
        for b, d, p in M:
            bar = int(b // B); ch = chs[min(bar, len(chs) - 1)]
            for inst, dv, vel, mode in insts:
                q = p + tr + dv
                if mode == 'harm': q = harm_below(p + tr, ch) + dv
                if inst in CAP: q = fold(q, CAP[inst])
                S.note(inst, b0 + b, d * 0.92, q, vel)
    def timp(at, p, vel, roll=0.0):
        if roll > 0:
            n = int(roll * 8)
            for r in range(n): S.note(TIMP, at - roll + r / 8, 0.1, p, 40 + r * 40 // max(1, n))
        S.note(TIMP, at, 0.9, p, vel)
    t = 0.0
    # вступление: фанфара медных, удар по доминанте (до-септаккорд), дробь литавр и спуск басов
    for (b, d, p) in [(0, 1, 55), (1, 0.5, 55), (1.5, 0.5, 55), (2, 1, 60), (3, 1, 64), (4, 3, 67), (7, 1, 67)]:
        S.note(CRN, t + b, d * 0.9, p + K + 12, 98); S.note(TBN, t + b, d * 0.9, p + K, 90); S.note(CL1, t + b, d * 0.9, p + K + 12, 78); S.note(TSX, t + b, d * 0.9, p + K, 70)
    for b in (8, 10):
        for p in (36, 48, 55, 58, 64, 67, 70, 72):
            S.note(TUBA if p < 44 else TBN if p < 56 else HRN if p < 66 else CRN, t + b, 1.2, p, 94)
        S.note(TUBA, t + b, 1.2, 36, 100); S.note(DR, t + b, 0.5, 36, 96); S.note(DR, t + b, 1.0, 49, 70); timp(t + b, 36, 100)
    for r in range(16): S.note(TIMP, t + 12 + r / 4, 0.12, 36, 44 + r * 3)
    for k, p in enumerate((36, 34, 33, 31)): S.note(TUBA, t + 12 + k, 0.9, p, 92); S.note(TBN, t + 12 + k, 0.9, p + 12, 82)
    t += 4 * B
    # первая часть: мелодия у корнетов и кларнетов, вторые кларнеты — терцией ниже
    A = chords[:bars]
    melody(t, mel, A, [(CRN, 0, 88, ''), (CL1, 0, 74, ''), (CL2, 0, 62, 'harm')])
    bass_and_afterbeats(t, A, 1.0); drums(t, bars, 0.92); S.note(DR, t, 1, 57, 70); S.note(DR, t + 8 * B, 1, 57, 58)
    t += bars * B
    # повтор: тенор-саксофон октавой ниже, флейты — в унисон, тихо; эуфониум ведёт контрмелодию
    melody(t, mel, A, [(CRN, 0, 94, ''), (CL1, 0, 80, ''), (CL2, 0, 66, 'harm'), (TSX, -12, 72, ''), (FL, 0, 58, '')])
    bass_and_afterbeats(t, A, 1.08, walk=True); counter(t, A, 1.0); drums(t, bars, 1.05); S.note(DR, t, 1, 57, 78); S.note(DR, t + 8 * B, 1, 57, 66)
    t += bars * B
    # трио в субдоминанте (си-бемоль мажор): тихо, мелодия у кларнетов, эуфониума и альт-саксофона
    F = [tr_ch(c, 5) for c in A]
    melody(t, mel, F, [(CL1, 5, 76, ''), (EUP, -7, 66, ''), (ASX, -7, 54, ''), (CL2, 5, 56, 'harm')])
    for k, ch in enumerate(F):
        tt = t + k * B; root = nearest(41, [n for n in range(33, 46) if (n - ch[0]) % 12 == 0])
        S.note(TUBA, tt, 0.8, root, 64); S.note(TUBA, tt + 2, 0.8, root + 7 if root + 7 <= 47 else root - 5, 58)
        for p in sorted(set(nearest(q, tones(ch, 53, 70)) for q in (57, 62, 65))):
            S.note(HRN, tt + 1, 0.4, p, 44); S.note(HRN, tt + 3, 0.4, p, 42)
        S.note(DR, tt, 0.3, 36, 44); S.note(DR, tt + 1, 0.1, 37, 30); S.note(DR, tt + 3, 0.1, 37, 28)
    t += bars * B
    # «перепалка»: хроматический спуск медных и ответ деревянных, тутти на доминанте си-бемоль мажора
    for k in range(8):
        for inst, o, v in ((TBN, 0, 100), (EUP, 0, 92), (TUBA, -12, 100)): S.note(inst, t + k * 0.5, 0.45, 53 - k + o, v)
    S.note(DR, t, 0.5, 36, 100); S.note(DR, t, 1.2, 57, 84); timp(t, 41, 96)
    for k in range(8):
        p = [65, 68, 71, 74][k % 4]
        for inst, o, v in ((FL, 12, 66), (CL1, 0, 80), (ASX, 0, 60)): S.note(inst, t + B + k * 0.5, 0.42, fold(p + o, CAP.get(inst, 96)), v)
    for r in range(16): S.note(DR, t + B + r / 4, 0.1, 38, 46 + r * 2)
    for k in range(8):
        for inst, o, v in ((TBN, 0, 104), (EUP, 0, 96), (TUBA, -12, 104)): S.note(inst, t + 2 * B + k * 0.5, 0.45, 51 - k + o, v)
    S.note(DR, t + 2 * B, 0.5, 36, 104); S.note(DR, t + 2 * B, 1.2, 57, 88); timp(t + 2 * B, 36, 100)
    for b in (0, 1, 2):
        for p in (29, 41, 48, 51, 57, 60, 63, 69, 72, 75):
            inst = TUBA if p < 40 else TBN if p < 54 else HRN if p < 64 else CRN
            S.note(inst, t + 3 * B + b, 0.6, p, 102)
        S.note(DR, t + 3 * B + b, 0.4, 36, 100); timp(t + 3 * B + b, 41, 92)
    S.note(DR, t + 3 * B, 1.2, 49, 84)
    for r in range(8): S.note(DR, t + 3 * B + 3 + r / 8, 0.08, 38, 54 + r * 6)
    t += 4 * B
    # торжественное трио: мелодия у тромбонов, эуфониума и тенор-саксофона, корнеты и флейты — в унисон выше,
    # пикколо пишет тихий узор, колокольчики — на сильных долях
    melody(t, mel, F, [(TBN, -7, 104, ''), (EUP, -7, 98, ''), (TSX, -7, 82, ''), (CRN, 5, 90, ''), (CL1, 5, 84, ''), (FL, 5, 68, ''), (CL2, 5, 70, 'harm')])
    for b, d, p in mel:
        if d >= 1 and abs(b % 2) < 1e-6: S.note(GLK, t + b, 0.8, fold(p + 5 + 12, CAP[GLK]), 30)
    for k, ch in enumerate(F):
        if k % 2: continue
        tt = t + k * B; arp = tones(ch, 77, 91)
        if arp:
            seq = (arp + arp[::-1][1:-1]) * 4
            for e in range(8): S.note(PIC, tt + e * 0.5, 0.42, seq[e % len(seq)], 46)
    bass_and_afterbeats(t, F, 1.18, walk=True); drums(t, bars, 1.15); S.note(DR, t, 1.4, 57, 92); S.note(DR, t + 8 * B, 1.4, 57, 84)
    t += bars * B
    # финал: аккорд — пауза — тихий «бом» — громкий «БОМ» (си-бемоль мажор, верх — не выше фа)
    def tutti(at, dur, vel):
        for p in (34, 46, 53, 58, 62, 65, 70, 74, 77):
            inst = TUBA if p < 44 else TBN if p < 56 else HRN if p < 64 else CRN
            S.note(inst, at, dur, p, vel)
            if 58 <= p <= 77: S.note(CL1, at, dur, p, vel - 12)
            if 46 <= p <= 65: S.note(TSX if p < 60 else ASX, at, dur, p, vel - 16)
        S.note(DR, at, 0.5, 36, vel); S.note(DR, at, 1.5, 49, vel - 30); timp(at, 34, vel)
    tutti(t, 1.6, 108); S.note(TUBA, t + B + 2, 0.4, 34, 64); S.note(TBN, t + B + 2, 0.4, 46, 60); timp(t + B + 2, 34, 60); tutti(t + B + 3, 0.7, 118)
    S.tempo_at(t + B, bpm * 0.97)
    return S

# ---------- регтайм: фортепиано «страйд», банджо, кларнет, корнет с сурдиной, тромбон, туба ----------
def rag(T, seed=11):
    # 0.23: на кварту ниже (до мажор): мелодия кларнета и корнета — в середине, фортепиано октавой выше — не выше ми третьей,
    # корнет открытый (сурдина в General MIDI гнусавит), банджо и коробочка тише
    mel, chords, bars, beats = parse(T); bpm = T['bpm']; S = Score(bpm, seed); B = beats
    K = -5; mel = [(b, d, p + K) for b, d, p in mel]; chords = [tr_ch(c, K) for c in chords]
    PNO, CL, CRN, TBN, BJO, TUBA, DR = 0, 1, 2, 3, 4, 5, 9
    S.setup(PNO, 0, 98, 60, 40); S.setup(CL, 71, 96, 46, 44); S.setup(CRN, 56, 90, 76, 40); S.setup(TBN, 57, 94, 86, 44)
    S.setup(BJO, 105, 66, 30, 30); S.setup(TUBA, 58, 104, 64, 36); S.setup(DR, 0, 80, 64, 40)
    CAP = {PNO: 88, CL: 84, CRN: 84, TBN: 66}
    def stride(b0, chs, lvl):
        for k, ch in enumerate(chs):
            t = b0 + k * B; root = nearest(43, [n for n in range(36, 48) if (n - ch[0]) % 12 == 0]); fifth = root + 7 if root + 7 <= 50 else root - 5
            v = sorted(set(nearest(q, tones(ch, 55, 70)) for q in (58, 62, 65)))
            S.note(PNO, t, 0.45, root, 74 * lvl); S.note(PNO, t, 0.45, root - 12, 60 * lvl)
            for p in v: S.note(PNO, t + 0.5, 0.35, p, 58 * lvl)
            S.note(PNO, t + 1, 0.45, fifth, 70 * lvl)
            for p in v: S.note(PNO, t + 1.5, 0.35, p, 56 * lvl)
            S.note(TUBA, t, 0.45, root - 12 if root - 12 >= 31 else root, 74 * lvl); S.note(TUBA, t + 1, 0.45, fifth - 12 if fifth - 12 >= 31 else fifth, 68 * lvl)
            for e in (0.5, 1.5):
                for p in sorted(set(nearest(q, tones(ch, 57, 72)) for q in (60, 64, 67))): S.note(BJO, t + e, 0.2, p, 44 * lvl)
            S.note(DR, t, 0.2, 36, 50 * lvl); S.note(DR, t + 0.5, 0.1, 38, 26 * lvl); S.note(DR, t + 1.5, 0.1, 38, 30 * lvl); S.note(DR, t + 1.25, 0.1, 77, 22 * lvl)
    def counter(b0, chs, lvl):
        prev = 55
        for k, ch in enumerate(chs):
            t = b0 + k * B; c = tones(ch, 48, 62); a = nearest(prev - 1, c); S.note(TBN, t, 0.9, a, 64 * lvl); b = nearest(a + 3, c); S.note(TBN, t + 1, 0.9, b, 60 * lvl); prev = b
    def melody(b0, M, insts):
        for b, d, p in M:
            for inst, dv, vel in insts: S.note(inst, b0 + b, d * 0.85, fold(p + dv, CAP.get(inst, 96)), vel)
    t = 0.0
    I = [tr_ch(chord_of(c), K) for c in ('C7', 'C7', 'F', 'C7')]
    stride(t, I, 0.9); t += 4 * B
    A = chords[:bars]
    melody(t, mel, [(CL, 0, 80), (PNO, 12, 52)]); stride(t, A, 1.0); t += bars * B
    melody(t, mel, [(CRN, 0, 84), (CL, -12, 60), (PNO, 12, 54)]); stride(t, A, 1.05); counter(t, A, 1.0); t += bars * B
    Bb = [tr_ch(c, 5) for c in A]  # вторая часть — в си-бемоль мажоре, «стоп-тайм» в каждом четвёртом такте
    melody(t, mel, [(CL, -7, 78), (PNO, 5, 56)])
    for k, ch in enumerate(Bb):
        if k % 4 == 3:
            tt = t + k * B; root = nearest(43, [n for n in range(36, 48) if (n - ch[0]) % 12 == 0])
            S.note(PNO, tt, 0.3, root, 80); S.note(TUBA, tt, 0.3, root - 12 if root - 12 >= 31 else root, 80); S.note(DR, tt, 0.2, 38, 70)
        else: stride(t + k * B, [ch], 0.95)
    t += bars * B
    melody(t, mel, [(CRN, 0, 88), (CL, -12, 62), (PNO, 12, 56)]); stride(t, A, 1.1); counter(t, A, 0.9); t += bars * B
    melody(t, mel, [(CRN, -7, 84), (PNO, 5, 58)]); stride(t, Bb, 1.0); t += bars * B
    melody(t, mel, [(CRN, 0, 92), (CL, 0, 74), (PNO, 12, 60), (TBN, -12, 72)]); stride(t, A, 1.15); t += bars * B
    for p in (36, 48, 52, 55, 60, 64, 67, 72): S.note(PNO if p > 45 else TUBA, t + 0, 0.4, p, 96); S.note(CRN, t, 0.4, 72, 90); S.note(CL, t, 0.4, 76, 80)
    S.note(DR, t, 0.3, 36, 90); S.note(DR, t, 0.6, 49, 80)
    return S

# ---------- вальс: салонный оркестр ----------
def waltz(T, seed=13):
    mel, chords, bars, beats = parse(T); bpm = T['bpm']; S = Score(bpm, seed); B = beats
    VLN, FL, CL, HRN, HARP, VLA, VC, DR = 0, 1, 2, 3, 4, 5, 6, 9
    S.setup(VLN, 48, 108, 46, 62, 14); S.setup(FL, 73, 90, 54, 56); S.setup(CL, 71, 86, 60, 56); S.setup(HRN, 60, 84, 84, 60)
    S.setup(HARP, 46, 90, 72, 60); S.setup(VLA, 45, 92, 80, 54); S.setup(VC, 42, 100, 70, 54); S.setup(DR, 0, 70, 64, 50)
    def accomp(b0, chs, lvl):
        for k, ch in enumerate(chs):
            t = b0 + k * B; root = nearest(41, [n for n in range(36, 50) if (n - ch[0]) % 12 == 0])
            S.note(VC, t, 0.9, root, 76 * lvl); S.note(VC, t, 0.9, root - 12 if root - 12 >= 28 else root, 58 * lvl)
            v = sorted(set(nearest(q, tones(ch, 55, 72)) for q in (60, 64, 67)))
            for a in (1, 2):
                for p in v: S.note(VLA, t + a, 0.32, p, 52 * lvl)
            for p in sorted(set(nearest(q, tones(ch, 53, 70)) for q in (57, 62))): S.note(HRN, t, 2.9, p, 40 * lvl)
            arp = tones(ch, 60, 84)
            for e, p in enumerate(arp[:6]): S.note(HARP, t + e * 0.25, 0.9, p, 46 * lvl)
    def melody(b0, M, insts):
        for b, d, p in M:
            for inst, dv, vel in insts: S.note(inst, b0 + b, d * 0.95, fold(p + dv, 90 if inst == FL else 96), vel)
    t = 0.0
    # 0.60: у минорного вальса вступление — на его доминанте (было ля-септаккорд у всех)
    I = [((chords[0][0] + 7) % 12, 'D')] * 4 if chords[0][1] == 'm' else [chord_of(c) for c in ('A7', 'A7', 'A7', 'A7')]
    accomp(t, I, 0.8); S.note(DR, t, 1, 81, 50); t += 4 * B
    A = chords[:bars]
    melody(t, mel, [(VLN, 0, 82)]); accomp(t, A, 1.0); S.note(DR, t, 1, 81, 56); t += bars * B
    melody(t, mel, [(VLN, 0, 82), (CL, -12, 58)]); accomp(t, A, 1.0); S.note(DR, t, 1, 81, 60); S.note(DR, t + 8 * B, 1, 81, 56); t += bars * B
    G = [tr_ch(c, 5) for c in A]
    melody(t, mel, [(CL, 5 - 12, 78), (FL, 5, 64)]); accomp(t, G, 0.9); t += bars * B
    melody(t, mel, [(VLN, 0, 84), (CL, -12, 60)]); accomp(t, A, 1.02); S.note(DR, t, 1, 81, 58); t += bars * B
    melody(t, mel, [(VLN, 5 - 12, 80), (CL, 5, 66)]); accomp(t, G, 0.95); t += bars * B
    melody(t, mel, [(VLN, 0, 86), (CL, -12, 60), (HRN, -12, 58)]); accomp(t, A, 1.05)
    for k in range(0, bars, 4): S.note(DR, t + k * B, 1, 81, 62)
    S.tempo_at(t + (bars - 3) * B, bpm * 0.94); S.tempo_at(t + (bars - 1) * B, bpm * 0.85); t += bars * B
    for p in (38, 50, 57, 62, 66, 69, 74, 78, 81):
        inst = VC if p < 52 else VLA if p < 64 else VLN; S.note(inst, t, 2.6, p, 84)
    S.note(HARP, t, 2.5, 74, 70); S.note(FL, t, 2.5, 74, 60); S.note(DR, t, 2, 81, 50)
    return S

# ---------- танго: бандонеон, скрипка, фортепиано, контрабас ----------
def tango(T, seed=17):
    # 0.23: на кварту ниже (ми минор): бандонеон и скрипка в середине, скрипка октавой выше — не выше ми третьей
    mel, chords, bars, beats = parse(T); bpm = T['bpm']; S = Score(bpm, seed); B = beats
    K = -5; mel = [(b, d, p + K) for b, d, p in mel]; chords = [tr_ch(c, K) for c in chords]
    BAN, VLN, PNO, CB, STR = 0, 1, 2, 3, 4
    S.setup(BAN, 23, 108, 52, 40); S.setup(VLN, 40, 100, 76, 46); S.setup(PNO, 0, 92, 64, 36); S.setup(CB, 43, 104, 64, 32); S.setup(STR, 48, 70, 70, 50)
    def marcato(b0, chs, lvl, hab=True):
        for k, ch in enumerate(chs):
            t = b0 + k * B; root = nearest(40, [n for n in range(33, 46) if (n - ch[0]) % 12 == 0]); fifth = root + 7 if root + 7 <= 47 else root - 5
            if hab:  # хабанера: «та — та-та-та»
                S.note(CB, t, 0.7, root, 86 * lvl); S.note(CB, t + 0.75, 0.22, fifth, 70 * lvl); S.note(CB, t + 1, 0.45, root + 12 if root + 12 <= 52 else root, 76 * lvl); S.note(CB, t + 1.5, 0.45, fifth, 70 * lvl)
            else:
                S.note(CB, t, 0.4, root, 90 * lvl); S.note(CB, t + 1, 0.4, root, 82 * lvl)
            v = sorted(set(nearest(q, tones(ch, 55, 72)) for q in (60, 64, 67)))
            for a in ((0, 1.0), (0.75, 0.6), (1, 0.8), (1.5, 0.6)) if hab else ((0, 1.0), (0.5, 0.7), (1, 0.9), (1.5, 0.7)):
                for p in v: S.note(PNO, t + a[0], 0.2, p, 62 * lvl * a[1])
            for p in sorted(set(nearest(q, tones(ch, 52, 67)) for q in (55, 60))): S.note(STR, t, 1.9, p, 40 * lvl)
    def melody(b0, M, insts):
        for b, d, p in M:
            for inst, dv, vel in insts: S.note(inst, b0 + b, d * 0.9, fold(p + dv, 88), vel)
    t = 0.0
    I = [tr_ch(chord_of(c), K) for c in ('E7', 'E7', 'E7', 'E7')]
    marcato(t, I, 0.9, hab=False); t += 4 * B
    A = chords[:bars]
    melody(t, mel, [(BAN, 0, 88)]); marcato(t, A, 1.0); t += bars * B
    melody(t, mel, [(VLN, 0, 86), (BAN, -12, 72)]); marcato(t, A, 1.05); t += bars * B
    D = [tr_ch(c, 5) for c in A]
    melody(t, mel, [(VLN, 5 - 12, 80), (BAN, 5 - 12, 64)]); marcato(t, D, 0.95, hab=False); t += bars * B
    melody(t, mel, [(BAN, 0, 90), (VLN, -12, 74)]); marcato(t, A, 1.08); t += bars * B
    melody(t, mel, [(VLN, 5, 84), (BAN, 5 - 12, 66)]); marcato(t, D, 1.0); t += bars * B
    melody(t, mel, [(BAN, 0, 88), (VLN, 0, 66), (STR, -12, 58)]); marcato(t, A, 1.05); t += bars * B
    # «чан-чан»: доминанта — тоника, коротко
    for at, ch in ((t, tr_ch(chord_of('E7'), K)), (t + 1, tr_ch(chord_of('Am'), K))):
        root = nearest(40, [n for n in range(33, 46) if (n - ch[0]) % 12 == 0])
        for p in [root] + sorted(set(nearest(q, tones(ch, 55, 76)) for q in (57, 60, 64, 69, 72))):
            S.note(PNO if p > 50 else CB, at, 0.25, p, 100); S.note(BAN, at, 0.25, p + 12 if p < 60 else p, 96)
    return S

# ---------- 0.24: джаз, кекуок, фокстрот и чарльстон — живыми оркестрами вместо «оркестриона» ----------
# Общие помощники: свинг (восьмые вразвалку), аккорд рядом с серединой, бас по аккорду, подголосок по звукам аккорда.
def swing_mel(M, amt):
    out = []
    for b, d, p in M:
        e = b + d; nb = b + (amt if abs((b % 1) - 0.5) < 1e-6 else 0); ne = e + (amt if abs((e % 1) - 0.5) < 1e-6 else 0)
        out.append((nb, max(0.1, ne - nb), p))
    return out

def voicing(ch, lo, hi, n=3, center=None):
    c = center if center is not None else (lo + hi) // 2; T = tones(ch, lo, hi)
    T = sorted(T, key=lambda q: (abs(q - c), q))[:n]; return sorted(T)

def root_of(ch, lo=33, hi=46):
    return nearest((lo + hi) // 2, [n for n in range(lo, hi + 1) if (n - ch[0]) % 12 == 0])

def fifth_of(r, hi=47):
    return r + 7 if r + 7 <= hi else r - 5

def below(p, ch, mn=3, mx=9):
    c = [q for q in tones(ch, p - mx, p - mn)]; return max(c) if c else p - 4

def obbligato(S, inst, b0, chs, B, lo, hi, vel, rnd, step=0.5, rest=0.25, sw=0.0):
    """Подголосок кларнета: бегущие восьмые по звукам аккорда и проходящим, волной вверх-вниз, с паузами на вдох."""
    prev = (lo + hi) // 2; up = True
    for k, ch in enumerate(chs):
        T = tones(ch, lo, hi)
        if not T: continue
        n = int(B / step)
        for e in range(n):
            if rnd.random() < rest and e % 2 == 1: continue
            cand = [q for q in T if (q > prev if up else q < prev)]
            if not cand: up = not up; cand = [q for q in T if (q > prev if up else q < prev)] or T
            q = min(cand, key=lambda x: abs(x - prev))
            if rnd.random() < 0.3 and e % 2 == 1:  # проходящий полутон к следующему звуку
                q = q + (-1 if up else 1)
            t = b0 + k * B + e * step; t += sw if abs((e * step) % 1 - 0.5) < 1e-6 else 0
            S.note(inst, t, step * 0.9, q, vel + (6 if e % 2 == 0 else 0)); prev = q
            if q >= hi - 1: up = False
            if q <= lo + 1: up = True

def jazz(T, seed=31):
    """Диксиленд 1917 года: корнет ведёт мелодию, кларнет вьётся над ней, тромбон отвечает внизу; фортепиано, банджо, туба,
    ударные с дробью на 2 и 4; брейки в конце фраз; четыре квадрата — ансамбль, соло кларнета, ансамбль, финальный — громче."""
    mel, chords, bars, beats = parse(T); bpm = T['bpm']; S = Score(bpm, seed); B = beats; R = random.Random(seed)
    M = swing_mel(mel, 0.16)
    CRN, CL, TBN, PNO, BJO, TUBA, MUT, DR = 0, 1, 2, 3, 4, 5, 6, 9
    S.setup(CRN, 56, 100, 60, 34, 4); S.setup(CL, 71, 92, 74, 36); S.setup(TBN, 57, 96, 52, 34); S.setup(PNO, 0, 82, 44, 30)
    S.setup(BJO, 105, 64, 84, 26); S.setup(TUBA, 58, 104, 64, 26); S.setup(MUT, 59, 70, 54, 34); S.setup(DR, 0, 84, 64, 30, 0)
    def rhythm(b0, chs, lvl, breaks=True, light=False):
        for k, ch in enumerate(chs):
            t = b0 + k * B; brk = breaks and k in (7, 15); r = root_of(ch); f = fifth_of(r)
            S.note(TUBA, t, 0.9, r, (64 if light else 82) * lvl)
            if not brk: S.note(TUBA, t + 2, 0.9, f, (58 if light else 76) * lvl)
            V = voicing(ch, 55, 70, 3, 62)
            for a in ((0, 1, 2, 3) if not brk else (0,)):
                for q in V: S.note(BJO, t + a, 0.22, q, (40 + (8 if a % 2 else 0)) * lvl)
                if a % 2 == 1:
                    for q in V: S.note(PNO, t + a, 0.3, q, 48 * lvl)
                else: S.note(PNO, t + a, 0.4, r + 12, 46 * lvl)
            # ударные: бочка на 1 и 3, дробь щёток на 2 и 4, «хлопок» тарелки в конце фразы
            if brk:
                S.note(DR, t, 0.3, 36, 70 * lvl); S.note(DR, t, 0.25, 49, 54 * lvl)
            else:
                for a in (0, 2): S.note(DR, t + a, 0.3, 36, 52 * lvl)
                for a in (1, 3):
                    for r_ in range(5): S.note(DR, t + a + r_ * 0.06, 0.05, 38, (34 - r_ * 3) * lvl)
                if light:
                    for a in (0.5, 1.5, 2.5, 3.5): S.note(DR, t + a + 0.16, 0.05, 77, 26 * lvl)
    def tailgate(b0, chs, lvl):
        prev = 50
        for k, ch in enumerate(chs):
            t = b0 + k * B
            if k in (7, 15): S.note(TBN, t, 0.9, root_of(ch, 46, 58), 80 * lvl); continue
            a = nearest(prev, tones(ch, 46, 60)); S.note(TBN, t, 1.8, a, 74 * lvl)
            nxt = chs[k + 1] if k + 1 < len(chs) else ch; g = nearest(a, tones(nxt, 46, 60))
            b = nearest(a + (3 if g >= a else -3), tones(ch, 46, 60)); S.note(TBN, t + 2, 1.3, b, 70 * lvl)
            S.note(TBN, t + 3.5, 0.45, g + (1 if g < b else -1), 64 * lvl); prev = g
    def lead(b0, inst, vel, tr=0):
        for b, d, p in M: S.note(inst, b0 + b, d * 0.9, p + tr, vel)
    t = 0.0
    # вступление: вамп на доминанте, корнет — призыв
    I = [chord_of('C7')] * 4; rhythm(t, I, 0.9, breaks=False)
    for b, d, p in [(0, 0.66, 60), (0.66, 0.34, 64), (1, 0.66, 67), (1.66, 0.34, 70), (2, 1.5, 72), (4, 0.66, 70), (4.66, 0.34, 67), (5, 0.66, 64), (5.66, 0.34, 60), (6, 1.5, 67),
                    (8, 1, 72), (9, 1, 70), (10, 1, 69), (11, 1, 67), (12, 3, 64)]:
        S.note(CRN, t + b, d * 0.9, p, 92); S.note(TBN, t + b, d * 0.9, p - 12, 74)
    t += 4 * B
    A = chords[:bars]
    # 1) ансамбль
    lead(t, CRN, 92); obbligato(S, CL, t, A, B, 72, 86, 58, R, sw=0.16); tailgate(t, A, 1.0); rhythm(t, A, 1.0); t += bars * B
    # 2) соло кларнета: мелодия с украшениями, сурдина корнета — долгими нотами аккорда, ритм тише
    for b, d, p in M:
        S.note(CL, t + b, d * 0.9, p + 7 if p + 7 <= 84 else p - 5, 80)
        if d >= 1.0 and R.random() < 0.5: S.note(CL, t + b + d * 0.55, d * 0.4, (p + 7 if p + 7 <= 84 else p - 5) + 2, 64)
    for k, ch in enumerate(A):
        for q in voicing(ch, 58, 70, 2, 64): S.note(MUT, t + k * B, 3.6, q, 44)
    rhythm(t, A, 0.85, light=True); t += bars * B
    # 3) ансамбль громче, тромбон активнее
    lead(t, CRN, 98); obbligato(S, CL, t, A, B, 74, 86, 62, R, rest=0.15, sw=0.16); tailgate(t, A, 1.1); rhythm(t, A, 1.05); t += bars * B
    # 4) финальный квадрат: корнет и кларнет в унисон с подголоском, всё громче, тарелки
    lead(t, CRN, 104); lead(t, CL, 70, 0); obbligato(S, CL, t, A, B, 76, 86, 56, R, rest=0.3, sw=0.16); tailgate(t, A, 1.2); rhythm(t, A, 1.15)
    for k in range(0, bars, 4): S.note(DR, t + k * B, 0.6, 49, 64)
    t += bars * B
    # кода: «шейв-энд-э-хэркат» — стоп-аккорды
    for at, ch, v in ((0, chord_of('C7'), 96), (0.66, chord_of('C7'), 90), (1, chord_of('C7'), 92), (2, chord_of('F6'), 104)):
        r = root_of(ch); S.note(TUBA, t + at, 0.3, r, v)
        for q in voicing(ch, 55, 72, 4, 64): S.note(PNO, t + at, 0.3, q, v - 20); S.note(BJO, t + at, 0.2, q, v - 40)
        S.note(CRN, t + at, 0.3 if at < 2 else 1.6, voicing(ch, 69, 79, 1, 77)[0], v); S.note(TBN, t + at, 0.3 if at < 2 else 1.6, voicing(ch, 48, 58, 1, 53)[0], v - 10)
        S.note(CL, t + at, 0.3 if at < 2 else 1.6, voicing(ch, 74, 84, 1, 81)[0], v - 16); S.note(DR, t + at, 0.3, 36, v - 20)
    S.note(DR, t + 2, 1.4, 49, 80)
    return S

def cake(T, seed=37):
    """Кекуок 1898 года: духовой оркестр с банджо — «ум-па» на две доли, синкопа «коротко-длинно-коротко» в мелодии;
    первая часть дважды, трио в до мажоре тише, трио ещё раз — во всю силу."""
    mel, chords, bars, beats = parse(T); bpm = T['bpm']; S = Score(bpm, seed); B = beats
    CRN, CL, CL2, HRN, TBN, EUP, TUBA, BJO, DR = 0, 1, 2, 3, 4, 5, 6, 7, 9
    S.setup(CRN, 56, 98, 62, 40, 4); S.setup(CL, 71, 92, 46, 42); S.setup(CL2, 71, 80, 40, 42); S.setup(HRN, 60, 90, 86, 50); S.setup(TBN, 57, 92, 80, 44)
    S.setup(EUP, 58, 90, 70, 44); S.setup(TUBA, 58, 108, 64, 36); S.setup(BJO, 105, 70, 34, 30); S.setup(DR, 0, 88, 64, 36, 0)
    def oompah(b0, chs, lvl):
        for k, ch in enumerate(chs):
            t = b0 + k * B; r = root_of(ch); f = fifth_of(r)
            S.note(TUBA, t, 0.45, r, 84 * lvl); S.note(TUBA, t + 1, 0.45, f, 76 * lvl)
            V = voicing(ch, 55, 67, 3, 60)
            for a in (0.5, 1.5):
                for q in V: S.note(HRN, t + a, 0.3, q, 54 * lvl); S.note(BJO, t + a, 0.2, q, 46 * lvl)
            for q in voicing(ch, 46, 57, 2, 50): S.note(TBN, t + 0.5, 0.3, q, 44 * lvl); S.note(TBN, t + 1.5, 0.3, q, 42 * lvl)
            S.note(DR, t, 0.3, 36, 62 * lvl); S.note(DR, t + 1, 0.2, 38, 48 * lvl); S.note(DR, t + 1.75, 0.1, 38, 34 * lvl)
            if k % 4 == 0: S.note(DR, t, 0.6, 49, 40 * lvl)
    def lead(b0, M, insts):
        for b, d, p in M:
            bar = int(b // B)
            for inst, dv, vel, mode in insts:
                q = p + dv
                if mode == 'harm': q = below(q, chords[min(bar, len(chords) - 1)] if dv == 0 else tr_ch(chords[min(bar, len(chords) - 1)], 5))
                S.note(inst, b0 + b, d * 0.88, fold(q, 86), vel)
    t = 0.0
    I = [chord_of('D7'), chord_of('D7'), chord_of('G'), chord_of('D7')]
    oompah(t, I, 0.85)
    for b, d, p in [(0, 0.25, 62), (0.25, 0.5, 66), (0.75, 0.25, 69), (1, 1, 74), (2, 0.25, 72), (2.25, 0.5, 69), (2.75, 0.25, 66), (3, 1, 62), (6, 0.5, 74), (6.5, 0.5, 72), (7, 1, 66)]:
        S.note(CRN, t + b, d * 0.9, p, 88); S.note(CL, t + b, d * 0.9, p, 70)
    t += 4 * B
    A = chords[:bars]
    lead(t, mel, [(CRN, 0, 88, ''), (CL, 0, 74, ''), (CL2, 0, 60, 'harm')]); oompah(t, A, 1.0); t += bars * B
    lead(t, mel, [(CRN, 0, 94, ''), (CL, 12, 56, ''), (CL2, 0, 64, 'harm'), (EUP, -12, 60, '')]); oompah(t, A, 1.08); t += bars * B
    C = [tr_ch(c, 5) for c in A]
    lead(t, mel, [(CL, 5, 76, ''), (EUP, -7, 66, ''), (CL2, 5, 56, 'harm')]); oompah(t, C, 0.8); t += bars * B
    lead(t, mel, [(CRN, 5, 96, ''), (CL, 5, 80, ''), (TBN, -7, 84, ''), (EUP, -7, 80, ''), (CL2, 5, 66, 'harm')]); oompah(t, C, 1.15); t += bars * B
    for at, v in ((0, 104), (1, 110)):
        ch = chord_of('C')
        for q in (36, 48, 55, 60, 64, 67, 72, 76):
            inst = TUBA if q < 44 else TBN if q < 56 else HRN if q < 66 else CRN
            S.note(inst, t + at, 0.5 if at == 0 else 1.2, q, v)
        S.note(CL, t + at, 0.5 if at == 0 else 1.2, 79, v - 20); S.note(DR, t + at, 0.3, 36, v - 10); S.note(DR, t + at, 0.8, 49, v - 40)
    return S

def fox(T, seed=41):
    """Фокстрот 1914–1925: танцевальный оркестр в зале — группа саксофонов, труба с сурдиной, скрипки, фортепиано, гитара,
    контрабас щипком, щётки; «воздух» зала — тянущиеся струнные, арфа и челеста, большая реверберация, мягкий свинг."""
    mel, chords, bars, beats = parse(T); bpm = T['bpm']; S = Score(bpm, seed); B = beats; R = random.Random(seed)
    M = swing_mel(mel, 0.1)
    AS1, AS2, TS, MUT, VLN, PAD, HARP, CEL, PNO, GTR, BASS, DR = 0, 1, 2, 3, 4, 5, 6, 7, 8, 10, 11, 9
    S.setup(AS1, 65, 90, 44, 64, 18); S.setup(AS2, 65, 78, 52, 64, 18); S.setup(TS, 66, 80, 76, 64, 18); S.setup(MUT, 59, 82, 60, 66, 16)
    S.setup(VLN, 48, 96, 70, 76, 30); S.setup(PAD, 49, 70, 64, 90, 40); S.setup(HARP, 46, 80, 36, 76, 20); S.setup(CEL, 8, 62, 92, 80, 30)
    S.setup(PNO, 0, 70, 50, 56, 10); S.setup(GTR, 24, 66, 88, 50, 10); S.setup(BASS, 32, 96, 64, 40, 0); S.setup(DR, 0, 60, 64, 50, 0)
    def rhythm(b0, chs, lvl):
        for k, ch in enumerate(chs):
            t = b0 + k * B; r = root_of(ch, 36, 48); f = fifth_of(r, 50)
            S.note(BASS, t, 0.9, r, 78 * lvl); S.note(BASS, t + 2, 0.9, f, 72 * lvl)
            V = voicing(ch, 55, 70, 4, 63)
            for a in (1, 3):
                for q in V: S.note(PNO, t + a, 0.35, q, 40 * lvl); S.note(GTR, t + a, 0.3, q, 38 * lvl)
            for a in (1, 3): S.note(DR, t + a, 0.4, 38, 20 * lvl); S.note(DR, t + a, 0.2, 44, 26 * lvl)
            for e in range(8): S.note(DR, t + e * 0.5 + (0.1 if e % 2 else 0), 0.3, 51, (16 if e % 2 else 22) * lvl)
    def pads(b0, chs, lvl):
        for k, ch in enumerate(chs):
            for q in voicing(ch, 52, 72, 4, 62): S.note(PAD, b0 + k * B, B * 0.98, q, 42 * lvl)
    def saxes(b0, lvl):
        for b, d, p in M:
            bar = min(int(b // B), len(chords) - 1); ch = chords[bar]
            S.note(AS1, b0 + b, d * 0.92, p, 80 * lvl); h = below(p, ch, 3, 8); S.note(AS2, b0 + b, d * 0.92, h, 66 * lvl)
            S.note(TS, b0 + b, d * 0.92, below(h, ch, 3, 9), 62 * lvl)
    def harp_arp(at, ch, up=True, vel=50):
        T_ = tones(ch, 55, 86)
        for e, q in enumerate(T_ if up else T_[::-1]): S.note(HARP, at + e * 0.09, 1.6, q, vel)
    def celesta(b0, chs, vel=38):
        for k in (3, 7, 11, 15):
            if k < len(chs):
                for e, q in enumerate(voicing(chs[k], 79, 91, 3, 84)): S.note(CEL, b0 + k * B + 2 + e * 0.33, 0.9, q, vel)
    t = 0.0
    # вступление: струнные и арфа, челеста — вечер в зале на набережной
    I = [chord_of('C6'), chord_of('Am7'), chord_of('Dm7'), chord_of('G7')]
    pads(t, I, 1.0)
    for k, ch in enumerate(I): harp_arp(t + k * B, ch, k % 2 == 0, 46)
    for b, d, p in [(0, 1.5, 76), (1.5, 0.5, 74), (2, 2, 72), (4, 1.5, 69), (5.5, 0.5, 72), (6, 2, 76), (8, 3, 74), (12, 2, 71), (14, 2, 67)]: S.note(VLN, t + b, d * 0.95, p, 70)
    for q in (79, 84, 88): S.note(CEL, t + 14 + (q - 79) * 0.05, 1.5, q, 40)
    t += 4 * B
    A = chords[:bars]
    # 1) саксофоны в три голоса
    saxes(t, 1.0); rhythm(t, A, 0.95); pads(t, A, 0.8); celesta(t, A); harp_arp(t, A[0], True, 40); t += bars * B
    # 2) труба с сурдиной ведёт, скрипки — долгий подголосок
    for b, d, p in M: S.note(MUT, t + b, d * 0.9, p, 84)
    prev = 64
    for k, ch in enumerate(A):
        a = nearest(prev, tones(ch, 60, 72)); S.note(VLN, t + k * B, 1.9, a + 12 if a + 12 <= 84 else a, 54); b = nearest(a + 2, tones(ch, 60, 72)); S.note(VLN, t + k * B + 2, 1.9, b + 12 if b + 12 <= 84 else b, 50); prev = b
    rhythm(t, A, 1.0); pads(t, A, 0.7); celesta(t, A, 34); t += bars * B
    # 3) скрипки поют мелодию, саксофоны — аккорды «подушкой»
    for b, d, p in M: S.note(VLN, t + b, d * 0.98, p, 84)
    for k, ch in enumerate(A):
        for q, inst in zip(voicing(ch, 55, 70, 3, 62), (TS, AS2, AS1)): S.note(inst, t + k * B, 3.8, q, 50)
    rhythm(t, A, 1.0); harp_arp(t + 8 * B, A[8], True, 44); t += bars * B
    # 4) полквадрата всем оркестром и кода с замедлением
    half = 8
    for b, d, p in M:
        if b >= half * B + 4: continue
        S.note(AS1, t + b, d * 0.92, p, 86); S.note(VLN, t + b, d * 0.95, p, 80); S.note(MUT, t + b, d * 0.9, p, 64)
    rhythm(t, A[:half], 1.05); pads(t, A[:half], 0.9)
    S.tempo_at(t + (half - 2) * B, bpm * 0.92); S.tempo_at(t + (half - 1) * B, bpm * 0.82)
    t += half * B
    ch = chord_of('C6')
    for q in voicing(ch, 48, 79, 7, 64): S.note(PAD, t, 6, q, 60); S.note(VLN if q >= 60 else TS, t, 5, q, 58)
    S.note(BASS, t, 4, 36, 70); harp_arp(t, ch, True, 56)
    for e, q in enumerate((84, 88, 91)): S.note(CEL, t + 0.6 + e * 0.25, 2.5, q, 42)
    S.note(DR, t, 3, 51, 30)
    return S

def charl(T, seed=43):
    """Чарльстон 1923–1929: «горячий» оркестр — труба, кларнет, тромбон, саксофоны, фортепиано, банджо, туба, ударные.
    Фирменный ритм «раз — и-два» в фортепиано и банджо; квадрат саксофонов, квадрат трубы, «стоп-тайм» с кларнетом, финал всем."""
    mel, chords, bars, beats = parse(T); bpm = T['bpm']; S = Score(bpm, seed); B = beats; R = random.Random(seed)
    M = swing_mel(mel, 0.12)
    TRP, CL, TBN, AS, TS, PNO, BJO, TUBA, DR = 0, 1, 2, 3, 4, 5, 6, 7, 9
    S.setup(TRP, 56, 100, 60, 38, 4); S.setup(CL, 71, 90, 76, 40); S.setup(TBN, 57, 94, 50, 38); S.setup(AS, 65, 90, 44, 40); S.setup(TS, 66, 86, 84, 40)
    S.setup(PNO, 0, 84, 64, 34); S.setup(BJO, 105, 72, 30, 30); S.setup(TUBA, 58, 104, 64, 30); S.setup(DR, 0, 86, 64, 34, 0)
    def charleston(b0, chs, lvl, stop=False):
        for k, ch in enumerate(chs):
            t = b0 + k * B; r = root_of(ch); V = voicing(ch, 55, 70, 3, 63)
            for a, v in ((0, 1.0), (1.5, 0.92)):
                for q in V: S.note(PNO, t + a, 0.35, q, 58 * lvl * v); S.note(BJO, t + a, 0.25, q, 54 * lvl * v)
                S.note(DR, t + a, 0.2, 36 if a == 0 else 38, 60 * lvl * v)
            if stop: S.note(TUBA, t, 0.4, r, 86 * lvl); continue
            S.note(TUBA, t, 0.8, r, 86 * lvl); S.note(TUBA, t + 2, 0.8, fifth_of(r), 78 * lvl)
            for a in (2, 3):
                for q in V: S.note(BJO, t + a, 0.2, q, 44 * lvl)
                S.note(DR, t + a, 0.15, 42, 34 * lvl)
            S.note(DR, t + 3, 0.15, 38, 42 * lvl)
            if k % 8 == 7: S.note(DR, t + 3.5, 0.3, 49, 54 * lvl)
    def sax_lead(b0, lvl):
        for b, d, p in M:
            bar = min(int(b // B), len(chords) - 1); ch = chords[bar]
            S.note(AS, b0 + b, d * 0.88, p, 82 * lvl); S.note(TS, b0 + b, d * 0.88, below(p, ch, 3, 9), 70 * lvl)
    def brass_riffs(b0, chs, lvl):
        for k, ch in enumerate(chs):
            if k % 2: continue
            V = voicing(ch, 55, 72, 2, 64)
            for a in (1.5, 3.5):
                for q in V: S.note(TBN if q < 60 else TRP, b0 + k * B + a, 0.3, q, 58 * lvl)
    t = 0.0
    I = [chord_of('G7')] * 4
    charleston(t, I, 0.9)
    for b, d, p in [(0, 1.5, 67), (1.5, 1, 71), (4, 1.5, 74), (5.5, 1, 77), (8, 0.5, 79), (8.5, 0.5, 77), (9, 0.5, 74), (9.5, 0.5, 71), (10, 1, 67), (12, 2, 71)]:
        S.note(TRP, t + b, d * 0.9, p, 94); S.note(CL, t + b, d * 0.9, p + 5 if p + 5 <= 84 else p, 70)
    t += 4 * B
    A = chords[:bars]
    sax_lead(t, 1.0); brass_riffs(t, A, 0.9); charleston(t, A, 1.0); t += bars * B
    for b, d, p in M: S.note(TRP, t + b, d * 0.85, p, 96)
    obbligato(S, CL, t, A, B, 74, 86, 52, R, rest=0.35, sw=0.12)
    for k, ch in enumerate(A):
        for q in voicing(ch, 55, 67, 2, 60): S.note(AS if q > 58 else TS, t + k * B, 3.6, q, 50)
    charleston(t, A, 1.05); t += bars * B
    # стоп-тайм: оркестр бьёт только «раз — и-два», кларнет играет мелодию с украшениями
    for b, d, p in M:
        q = p + 5 if p + 5 <= 84 else p - 7; S.note(CL, t + b, d * 0.85, q, 86)
        if d >= 1 and R.random() < 0.6: S.note(CL, t + b + d * 0.5, d * 0.35, q - 2 if R.random() < 0.5 else q + 2, 66)
    charleston(t, A, 0.95, stop=True); t += bars * B
    # финал: труба и саксофоны в унисон, тромбон «смазывает» снизу, кларнет сверху, тарелки
    for b, d, p in M:
        bar = min(int(b // B), len(chords) - 1); ch = chords[bar]
        S.note(TRP, t + b, d * 0.85, p, 104); S.note(AS, t + b, d * 0.85, p, 76); S.note(TS, t + b, d * 0.85, below(p, ch, 3, 9), 74)
    obbligato(S, CL, t, A, B, 76, 86, 58, R, rest=0.25, sw=0.12)
    prev = 50
    for k, ch in enumerate(A):
        a = nearest(prev, tones(ch, 46, 60)); S.note(TBN, t + k * B, 1.8, a - 1, 60); S.note(TBN, t + k * B + 0.12, 1.6, a, 82); prev = a
    charleston(t, A, 1.15)
    for k in range(0, bars, 4): S.note(DR, t + k * B, 0.8, 49, 66)
    t += bars * B
    # «ду-да»: два коротких аккорда — и всё
    for at, v in ((0, 100), (1.5, 112)):
        ch = chord_of('C6')
        S.note(TUBA, t + at, 0.3, 36, v)
        for q in voicing(ch, 55, 72, 4, 64): S.note(PNO, t + at, 0.3, q, v - 20); S.note(BJO, t + at, 0.2, q, v - 40)
        S.note(TRP, t + at, 0.3 if at == 0 else 0.9, 76, v); S.note(AS, t + at, 0.3 if at == 0 else 0.9, 72, v - 20); S.note(TS, t + at, 0.3 if at == 0 else 0.9, 64, v - 20)
        S.note(TBN, t + at, 0.3 if at == 0 else 0.9, 55, v - 10); S.note(CL, t + at, 0.3 if at == 0 else 0.9, 81, v - 24); S.note(DR, t + at, 0.3, 36, v - 10)
    S.note(DR, t + 1.5, 1.2, 49, 86)
    return S

# ---------- 0.23: короткие оркестровые темы для игры: фанфара кинохроники и праздника, темы соперников в пари ----------
# Раньше они звучали одиночными семплами и синтезатором — теперь тот же оркестр, что и марш. Ноты — из игры (43d-duel.js):
# [нота, начало (с), длина (с)]. «l» — соперник торжествует (вы проиграли), «w» — тема сникла (вы выиграли): на кварту ниже,
# мажорная терция и секста — вниз на полтона, медленнее.
CUE_DUEL = {
    'proud': {'mel': [[72, 0, .3], [72, .3, .15], [72, .45, .15], [76, .6, .45], [72, 1.05, .3], [76, 1.35, .3], [79, 1.65, .9], [84, 2.6, .35], [83, 2.95, .35], [84, 3.3, 1.3]],
              'bass': [[60, 0, .6], [55, 1.05, .6], [60, 1.65, .9], [48, 3.3, 1.3]]},
    'biz': {'mel': [[60, 0, .2], [64, .22, .2], [67, .44, .2], [72, .66, .4], [71, 1.1, .2], [72, 1.32, .2], [74, 1.54, .2], [76, 1.76, .5], [74, 2.3, .2], [72, 2.52, .2], [71, 2.74, .2], [72, 2.96, .2], [67, 3.2, .2], [72, 3.45, 1]],
            'bass': [[48, 0, .4], [55, .66, .4], [53, 1.54, .4], [48, 2.52, .4], [48, 3.45, 1]]},
    'aristo': {'mel': [[67, 0, .6], [71, .6, .3], [74, .9, .3], [79, 1.2, .9], [78, 2.1, .3], [76, 2.4, .3], [74, 2.7, .6], [72, 3.3, .3], [71, 3.6, .3], [67, 3.9, 1.1]],
               'bass': [[43, 0, .9], [43, .9, .9], [50, 1.8, .9], [50, 2.7, .9], [43, 3.6, 1.4]]},
    'sharp': {'mel': [[76, 0, .12], [77, .12, .12], [76, .24, .12], [77, .36, .12], [74, .6, .3], [73, .95, .3], [72, 1.3, .3], [71, 1.65, .5], [79, 2.3, .12], [78, 2.42, .12], [77, 2.54, .12], [76, 2.66, .12], [75, 2.9, .25], [74, 3.2, .25], [67, 3.55, .9]],
              'bass': [[43, .6, .25], [42, .95, .25], [41, 1.3, .25], [40, 1.65, .4], [43, 3.55, .9]]}}

def deflate(N):
    return [[n - 5 - (1 if n % 12 in (4, 9, 11) else 0), d * 1.15, l * 1.15] for n, d, l in N]

def cue_duel(kind, win, seed=23):
    D = CUE_DUEL[kind]; S = Score(60, seed); M = D['mel']; Bs = D['bass']
    if win: M = deflate(M); Bs = deflate(Bs)
    else: M = [[n, d * 0.92, l * 0.92] for n, d, l in M]; Bs = [[n, d * 0.92, l * 0.92] for n, d, l in Bs]
    end = max(d + l for n, d, l in M + Bs)
    if kind == 'proud':  # фанфара: трубы, валторны терцией ниже, тромбоны и туба, литавры; сникшая — труба с сурдиной и фагот
        TR, HR, TB, TU, TI, DR = 0, 1, 2, 3, 4, 9; K = -5
        S.setup(TR, 59 if win else 56, 96, 62, 40); S.setup(HR, 60, 90, 74, 46); S.setup(TB, 70 if win else 57, 96, 70, 40); S.setup(TU, 58, 100, 64, 36); S.setup(TI, 47, 96, 64, 46); S.setup(DR, 0, 80, 64, 44)
        for n, d, l in M:
            p = n + K; S.note(TR, d, l * 0.95, p, 70 if win else 98)
            h = [q for q in range(p - 9, p - 2) if (q - (67 if not win else 62)) % 12 in (0, 4, 7)]
            if not win: S.note(HR, d, l * 0.95, max(h) if h else p - 4, 76)
        for n, d, l in Bs:
            p = n + K; S.note(TB, d, l * 0.9, p, 62 if win else 88)
            if not win: S.note(TU, d, l * 0.9, p - 12, 84); S.note(TI, d, 0.5, p - 12 if p - 12 >= 36 else p, 84)
        if not win:
            for r in range(6): S.note(TI, M[-1][1] - 0.36 + r * 0.06, 0.06, 43, 50 + r * 6)
            S.note(DR, M[-1][1], 1.6, 49, 62)
        else: S.note(TI, M[-1][1], 0.8, 38, 48)
    elif kind == 'biz':  # бойкое фортепиано, контрабас щипком, щётки; сникшая — медленнее и тише
        PN, CB, CL, DR = 0, 1, 2, 9
        S.setup(PN, 0, 100, 60, 34); S.setup(CB, 32, 100, 64, 30); S.setup(CL, 71, 70, 70, 40); S.setup(DR, 0, 64, 64, 36)
        for n, d, l in M: S.note(PN, d, l * 0.9, n + 12, 66 if win else 86); S.note(CL, d, l * 0.9, n, 40 if win else 52)
        for n, d, l in Bs: S.note(PN, d, l * 0.9, n + 12, 56 if win else 68); S.note(CB, d, l * 0.9, n - 12 if n - 12 >= 28 else n, 58 if win else 72)
        if not win:
            for k in range(int(end / 0.22)): S.note(DR, k * 0.22, 0.1, 38 if k % 2 else 42, 20 if k % 2 else 26)
    elif kind == 'aristo':  # струнный вальс: скрипки, альты щипком на 2-ю и 3-ю долю, виолончели, арфа; сникшая — альты и виолончели
        VN, VA, VC, HP, SV = 0, 1, 2, 3, 4
        S.setup(VN, 48, 100, 70, 56, 12); S.setup(VA, 45, 80, 76, 50); S.setup(VC, 42, 96, 66, 50); S.setup(HP, 46, 84, 60, 54); S.setup(SV, 40, 70, 64, 56)
        for n, d, l in M:
            S.note(VN, d, l * 0.98, n - (12 if win else 0), 72 if win else 84)
            if not win: S.note(SV, d, l * 0.95, n, 52)
        for n, d, l in Bs:
            S.note(VC, d, l * 0.9, n, 68 if win else 82)
            tri = [q for q in range(n + 7, n + 20) if (q - n) % 12 in ((0, 3, 7) if win else (0, 4, 7))]
            for a in (0.3, 0.6):
                for q in tri[:3]: S.note(VA, d + a * (1.15 if win else 0.92), 0.2, q, 46 if win else 56)
        if not win:
            for e, q in enumerate((55, 59, 62, 67, 71, 74)): S.note(HP, e * 0.06, 1.2, q, 50)
    else:  # sharp: кларнет с насмешкой, фагот, струнные щипком, коробочка
        CLR, BSN, PZ, DR = 0, 1, 2, 9
        S.setup(CLR, 71, 100, 60, 42); S.setup(BSN, 70, 96, 70, 40); S.setup(PZ, 45, 80, 64, 42); S.setup(DR, 0, 60, 64, 36)
        for n, d, l in M:
            S.note(BSN if win else CLR, d, l * 0.95, n - (12 if win else 0), 76 if win else 88)
            if l <= 0.13 and not win: S.note(DR, d, 0.05, 77, 30)
        for n, d, l in Bs: S.note(BSN, d, l * 0.9, n + (0 if n >= 40 else 12), 70); S.note(PZ, d, 0.2, n + 12, 50)
    return S, end

def cue_fanfare(seed=29):
    """Фанфара кинохроники и праздника: трубы, валторны, тромбоны, туба, литавры и тарелки — фа мажор, полторы секунды до аккорда."""
    S = Score(60, seed); TR1, TR2, HR, TB, TU, TI, DR = 0, 1, 2, 3, 4, 5, 9
    S.setup(TR1, 56, 100, 56, 40); S.setup(TR2, 56, 90, 72, 40); S.setup(HR, 60, 96, 80, 48); S.setup(TB, 57, 100, 70, 40); S.setup(TU, 58, 104, 64, 36); S.setup(TI, 47, 100, 64, 48); S.setup(DR, 0, 84, 64, 44)
    M = [[60, 0, .18], [65, .2, .18], [69, .4, .18], [72, .6, .5], [69, 1.15, .16], [72, 1.35, 1.3]]
    for n, d, l in M: S.note(TR1, d, l * 0.95, n, 100); S.note(TR2, d, l * 0.95, {60: 57, 65: 60, 69: 65, 72: 69}[n], 86)
    for q in (57, 60, 65): S.note(HR, 0.6, 0.5, q, 80); S.note(HR, 1.35, 1.3, q, 88)
    for q, at, l in ((41, 0.6, 0.5), (48, 0.6, 0.5), (41, 1.35, 1.3), (48, 1.35, 1.3)): S.note(TB, at, l, q, 92)
    S.note(TU, 1.35, 1.3, 29, 96)
    for r in range(7): S.note(TI, 0.85 + r * 0.07, 0.06, 41, 46 + r * 7)
    S.note(TI, 1.35, 0.9, 41, 104); S.note(DR, 1.35, 1.6, 49, 66)
    return S, 1.35 + 1.3

def cue_win(seed=31):
    """0.25: победа в пари — свои фанфары, до мажор: взлёт труб по аккорду, «та-та-та-там» всем оркестром, дробь литавр и тарелки.
    Раньше при победе звучала «сникшая» тема соперника — игроку казалось, что музыка грустная."""
    S = Score(60, seed); TR1, TR2, HR, TB, TU, TI, DR, ST = 0, 1, 2, 3, 4, 5, 9, 6
    S.setup(TR1, 56, 104, 54, 40); S.setup(TR2, 56, 92, 74, 40); S.setup(HR, 60, 96, 82, 48); S.setup(TB, 57, 100, 70, 40); S.setup(TU, 58, 104, 64, 36)
    S.setup(TI, 47, 104, 64, 50); S.setup(DR, 0, 88, 64, 44); S.setup(ST, 48, 84, 64, 56, 12)
    # взлёт: соль — до — ми — соль (триоли), удержать до
    run = [[67, 0, .11], [72, .12, .11], [76, .24, .11], [79, .36, .3]]
    for n, d, l in run: S.note(TR1, d, l, n, 96); S.note(TR2, d, l, n - (3 if n in (79, 72) else 4), 84)
    for q in (55, 60, 64, 67): S.note(ST, 0, 0.66, q, 50)
    # «та-та-та-там»
    hits = [[79, .72, .14], [79, .9, .14], [79, 1.08, .14], [84, 1.26, 1.5]]
    for n, d, l in hits:
        S.note(TR1, d, l * 0.95, n, 104); S.note(TR2, d, l * 0.95, 76 if n == 79 else 79, 94)
        for q in ((64, 67) if n == 79 else (64, 67, 72)): S.note(HR, d, l * 0.95, q, 86)
        S.note(TB, d, l * 0.9, 48 if n == 79 else 43, 90); S.note(TB, d, l * 0.9, 55, 84)
    S.note(TU, 1.26, 1.5, 36, 100); S.note(TU, 0.72, 0.14, 43, 80); S.note(TU, 0.9, 0.14, 43, 80); S.note(TU, 1.08, 0.14, 43, 84)
    for q in (60, 64, 67, 72, 76): S.note(ST, 1.26, 1.5, q, 70)
    for r in range(8): S.note(TI, 0.72 + r * 0.065, 0.06, 43, 50 + r * 6)
    S.note(TI, 1.26, 1.1, 36, 106); S.note(DR, 1.26, 1.8, 49, 74); S.note(DR, 1.26, 0.3, 36, 90)
    for r in range(6): S.note(DR, 0.72 + r * 0.09, 0.06, 38, 40 + r * 8)
    return S, 1.26 + 1.5


# ---------- 0.29: «мягче, без писка» — салонный оркестр и фортепиано ----------
# Отзыв о 0.28: свои мелодии всё ещё «дешёвые и писклявые». Духовой оркестр General MIDI ярок по природе (корнеты, кларнеты, пикколо),
# поэтому марш теперь играет салонный оркестр: скрипки ведут мелодию в середине (не выше ля второй октавы), альты и виолончели — октавой ниже,
# валторны и кларнеты — тёплый подголосок, контрабасы и виолончели пиццикато — «ум-па», арфа — аккорды на слабые доли, литавры — тихо.
# Регтайм и кекуок — фортепиано (это и есть музыка для фортепиано), кекуоку — тихое банджо. Тембры струнных и рояля в звуковых шрифтах
# гораздо мягче медных; громкость ниже, темп чуть медленнее, зал больше и «темнее».
def march_salon(T, seed=7):
    mel, chords, bars, beats = parse(T); bpm = int(T['bpm'] * 0.93); S = Score(bpm, seed); B = beats
    K = -7; mel = [(b, d, p + K) for b, d, p in mel]; chords = [tr_ch(c, K) for c in chords]
    VN1, VN2, VLA, VC, CB, HRN, CL, BSN, HARP, PZ, TIMP, DR = 0, 1, 2, 3, 4, 5, 6, 7, 8, 10, 11, 9
    S.setup(VN1, 48, 104, 44, 68, 16); S.setup(VN2, 49, 84, 54, 66, 16); S.setup(VLA, 41, 86, 74, 64, 10); S.setup(VC, 42, 96, 84, 60, 8)
    S.setup(CB, 43, 92, 70, 56); S.setup(HRN, 60, 82, 90, 66); S.setup(CL, 71, 76, 38, 60); S.setup(BSN, 70, 80, 76, 56)
    S.setup(HARP, 46, 84, 30, 64); S.setup(PZ, 45, 88, 64, 54); S.setup(TIMP, 47, 80, 64, 60); S.setup(DR, 0, 56, 64, 50, 0)
    CAP = {VN1: 81, VN2: 77, CL: 76, HRN: 70, VLA: 69, VC: 60}
    def harm_below(p, ch):
        c = [n for n in tones(ch, p - 9, p - 3)]; return max(c) if c else p - 4
    def oompah(b0, chs, lvl):
        for k, ch in enumerate(chs):
            t = b0 + k * B; root = nearest(40, [n for n in range(33, 46) if (n - ch[0]) % 12 == 0]); fifth = root + 7 if root + 7 <= 47 else root - 5
            S.note(PZ, t, 0.5, root, 70 * lvl); S.note(PZ, t + 2, 0.5, fifth, 64 * lvl)
            S.note(CB, t, 0.6, root - 12 if root - 12 >= 28 else root, 56 * lvl); S.note(CB, t + 2, 0.6, fifth - 12 if fifth - 12 >= 28 else fifth, 50 * lvl)
            v = sorted(set(nearest(q, tones(ch, 55, 69)) for q in (57, 60, 64)))
            for a in (1, 3):
                for q in v: S.note(HARP, t + a, 0.6, q, 40 * lvl)
            for q in sorted(set(nearest(q, tones(ch, 50, 64)) for q in (53, 57))): S.note(VLA, t, 3.9, q, 34 * lvl)
            S.note(DR, t, 0.4, 36, 34 * lvl); S.note(DR, t + 2, 0.4, 36, 30 * lvl)
    def counter(b0, chs, lvl, inst=HRN, lo=50, hi=64):
        prev = 55
        for k, ch in enumerate(chs):
            t = b0 + k * B; c = tones(ch, lo, hi); a = nearest(prev, c); S.note(inst, t, 1.9, a, 60 * lvl)
            b = nearest(a + (2 if k % 2 == 0 else -2), c); S.note(inst, t + 2, 1.9, b, 56 * lvl); prev = b
    def melody(b0, M, chs, insts):
        for b, d, p in M:
            bar = int(b // B); ch = chs[min(bar, len(chs) - 1)]
            for inst, dv, vel, mode in insts:
                q = (harm_below(p, ch) if mode == 'harm' else p) + dv
                if inst in CAP: q = fold(q, CAP[inst])
                S.note(inst, b0 + b, d * 0.97, q, vel)
    t = 0.0
    # вступление: валторны и струнные — мягкий призыв, тихая дробь литавр
    for (b, d, p) in [(0, 1, 55), (1, 0.5, 55), (1.5, 0.5, 55), (2, 1, 60), (3, 1, 64), (4, 3, 67), (7, 1, 67)]:
        S.note(HRN, t + b, d * 0.95, fold(p + K + 12, 70), 70); S.note(VN1, t + b, d * 0.95, p + K + 12, 64); S.note(VC, t + b, d * 0.95, p + K, 62)
    for r in range(16): S.note(TIMP, t + 8 + r / 4, 0.12, 36, 30 + r * 2)
    for k, p in enumerate((48, 46, 45, 43)): S.note(VC, t + 12 + k, 0.95, p, 64); S.note(CB, t + 12 + k, 0.95, p - 12, 56)
    t += 4 * B
    A = chords[:bars]
    melody(t, mel, A, [(VN1, 0, 74, ''), (CL, 0, 46, '')]); oompah(t, A, 1.0); t += bars * B
    melody(t, mel, A, [(VN1, 0, 78, ''), (VN2, 0, 56, 'harm'), (VC, -12, 58, '')]); oompah(t, A, 1.05); counter(t, A, 0.9); t += bars * B
    F = [tr_ch(c, 5) for c in A]
    melody(t, mel, F, [(CL, 5 - 12, 62, ''), (VLA, 5 - 12, 50, '')]); oompah(t, F, 0.8)
    for k, ch in enumerate(F):
        if k % 2 == 0:
            arp = tones(ch, 55, 76)
            for e, q in enumerate(arp[:8]): S.note(HARP, t + k * B + e * 0.25, 0.9, q, 34)
    t += bars * B
    # переход: струнные тремоло нарастают, виолончели спускаются
    for k in range(8):
        for inst, o, v in ((VC, 0, 64), (BSN, 0, 56), (CB, -12, 58)): S.note(inst, t + k * 0.5, 0.48, 53 - k + o, v)
    for q in (60, 65, 69): S.note(VN2, t, 4 * B - 0.5, q, 44); S.note(VLA, t, 4 * B - 0.5, q - 12, 40)
    for r in range(24): S.note(TIMP, t + 2 * B + r / 6, 0.1, 41, 30 + r)
    t += 4 * B
    # торжественное трио: скрипки и виолончели в октаву, валторны — подголосок, арфа
    melody(t, mel, F, [(VN1, 5 - 12, 80, ''), (VC, 5 - 24, 64, ''), (VN2, 5 - 12, 58, 'harm'), (CL, 5 - 12, 48, '')]); oompah(t, F, 1.12); counter(t, F, 1.0)
    t += bars * B
    # финал: аккорд струнных и валторн, тихий удар литавр
    for p in (34, 46, 53, 58, 62, 65, 70, 74):
        inst = CB if p < 44 else VC if p < 56 else VLA if p < 64 else VN1
        S.note(inst, t, 2.4, p, 74)
        if 53 <= p <= 70: S.note(HRN, t, 2.4, p, 58)
    S.note(TIMP, t, 1.2, 34, 70); S.note(HARP, t, 2.0, 58, 50); S.note(HARP, t + 0.12, 2.0, 62, 46); S.note(HARP, t + 0.24, 2.0, 65, 44)
    S.tempo_at(t - B, bpm * 0.95)
    return S

def piano_rag(T, seed=11, banjo=False):
    """Регтайм и кекуок на фортепиано: левая рука «страйд» (бас — аккорд), правая — мелодия и октава в припеве; банджо — тихо."""
    mel, chords, bars, beats = parse(T); bpm = int(T['bpm'] * 0.95); S = Score(bpm, seed); B = beats
    K = -5; mel = [(b, d, p + K) for b, d, p in mel]; chords = [tr_ch(c, K) for c in chords]
    PNO, BJO, CB = 0, 1, 2
    S.setup(PNO, 0, 100, 64, 46, 0); S.setup(BJO, 105, 54, 40, 36); S.setup(CB, 32, 70, 70, 36)
    def stride(b0, chs, lvl):
        for k, ch in enumerate(chs):
            t = b0 + k * B; root = nearest(43, [n for n in range(36, 48) if (n - ch[0]) % 12 == 0]); fifth = root + 7 if root + 7 <= 50 else root - 5
            v = sorted(set(nearest(q, tones(ch, 53, 67)) for q in (57, 60, 64)))
            S.note(PNO, t, 0.45, root, 70 * lvl); S.note(PNO, t, 0.45, root - 12, 54 * lvl)
            for q in v: S.note(PNO, t + 0.5, 0.3, q, 48 * lvl)
            S.note(PNO, t + 1, 0.45, fifth, 64 * lvl)
            for q in v: S.note(PNO, t + 1.5, 0.3, q, 46 * lvl)
            if banjo:
                for e in (0.5, 1.5):
                    for q in sorted(set(nearest(q, tones(ch, 55, 67)) for q in (59, 62))): S.note(BJO, t + e, 0.18, q, 34 * lvl)
                S.note(CB, t, 0.45, root - 12 if root - 12 >= 28 else root, 50 * lvl); S.note(CB, t + 1, 0.45, fifth - 12 if fifth - 12 >= 28 else fifth, 46 * lvl)
    def melody(b0, M, oct_=False, dv=0, vel=74):
        for b, d, p in M:
            q = fold(p + dv, 81); S.note(PNO, b0 + b, d * 0.9, q, vel)
            if oct_: S.note(PNO, b0 + b, d * 0.9, q - 12, vel - 16)
    t = 0.0
    I = [tr_ch(chords[-1], 0), tr_ch(chords[-1], 0), chords[0], chords[-1]]
    stride(t, I, 0.85); t += 4 * B
    A = chords[:bars]
    melody(t, mel, False, 0, 72); stride(t, A, 1.0); t += bars * B
    melody(t, mel, True, 0, 76); stride(t, A, 1.05); t += bars * B
    Bb = [tr_ch(c, 5) for c in A]
    melody(t, mel, False, -7, 70)
    for k, ch in enumerate(Bb):
        if k % 4 == 3:
            tt = t + k * B; root = nearest(43, [n for n in range(36, 48) if (n - ch[0]) % 12 == 0])
            S.note(PNO, tt, 0.3, root, 72); S.note(PNO, tt, 0.3, root - 12, 60)
        else: stride(t + k * B, [ch], 0.95)
    t += bars * B
    melody(t, mel, True, 0, 80); stride(t, A, 1.1); t += bars * B
    for q in (36, 48, 52, 55, 60, 64, 67): S.note(PNO, t, 1.6, q, 78)
    return S

def piano_cake(T, seed=37): return piano_rag(T, seed, banjo=True)


# ---------- 0.38: марш «Автоимперия» заново (отзыв: «титульная мелодия так себе, какофония из звуков») ----------
# Новая мелодия (пунктирный ритм, ясная линия с кульминацией) и своё напевное трио; оркестр — военный духовой, но слоёв мало:
# мелодия у корнетов (во втором проведении — кларнеты октавой выше, тихо), бас-аккорды (туба — валторны), лёгкий малый барабан,
# контрмелодия тромбонов и эуфониума только в торжественном трио — диатоническая, по ступеням гаммы; никаких хроматических
# «перепалок» и арфовых пассажей. Фа мажор, трио — си-бемоль мажор.
SCALE_MAJ = [0, 2, 4, 5, 7, 9, 11]

def parse_trio(T):
    if not T.get('trio'): return None
    T2 = dict(T); T2['mel'] = T['trio']; T2['ch'] = T['tch']
    mel, chords, bars, beats = parse(T2); return mel, chords, bars

def march_band2(T, seed=7):
    mel, chords, bars, beats = parse(T); bpm = T['bpm']; S = Score(bpm, seed); B = beats
    K = -7; mel = [(b, d, p + K) for b, d, p in mel]; chords = [tr_ch(c, K) for c in chords]   # фа мажор, трио — си-бемоль мажор: регистр корнетов не выше до третьей октавы
    tr = parse_trio(T); tmel, tch = (([(b, d, p + K) for b, d, p in tr[0]], [tr_ch(c, K) for c in tr[1]]) if tr else ([(b, d, p + K + 5) for b, d, p in mel], [tr_ch(c, 5) for c in chords]))
    PIC, CL, CRN, CRN2, HRN, TBN, EUP, TUBA, GLK, DR = 0, 1, 2, 3, 4, 5, 6, 7, 8, 9
    S.setup(PIC, 72, 60, 50, 36); S.setup(CL, 71, 92, 46, 40); S.setup(CRN, 56, 106, 66, 34, 2); S.setup(CRN2, 56, 90, 60, 34, 2)
    S.setup(HRN, 60, 94, 80, 44); S.setup(TBN, 57, 100, 78, 40); S.setup(EUP, 57, 96, 70, 40); S.setup(TUBA, 58, 112, 64, 34)
    S.setup(GLK, 9, 46, 56, 44); S.setup(DR, 0, 96, 64, 30, 0)
    CAP = {PIC: 94, CL: 86, CRN: 84, CRN2: 80, HRN: 72, GLK: 96}
    key_pc = (0 + K) % 12
    def scale(pc0): return [(pc0 + x) % 12 for x in SCALE_MAJ]
    def harm_below(p, ch):
        c = [n for n in tones(ch, p - 9, p - 3)]
        return max(c) if c else p - 4
    def drums(b0, nb, lvl, snare=True, crash=True, roll_last=True):
        for k in range(nb):
            t = b0 + k * B
            S.note(DR, t, 0.4, 36, 78 * lvl); S.note(DR, t + 2, 0.4, 36, 62 * lvl)
            if crash and k == 0: S.note(DR, t, 1.2, 49, 54 * lvl)
            if snare:
                S.note(DR, t + 1, 0.2, 38, 54 * lvl); S.note(DR, t + 3, 0.2, 38, 50 * lvl)
                S.note(DR, t + 2.5, 0.1, 38, 26 * lvl); S.note(DR, t + 3.5, 0.1, 38, 30 * lvl)
            if roll_last and (k % 8 == 7):
                for r in range(8): S.note(DR, t + 3 + r / 8, 0.08, 38, (30 + r * 5) * lvl)
    def oompah(b0, chs, lvl, horns=True, tbn=False):
        for k, ch in enumerate(chs):
            t = b0 + k * B; root = nearest(40, [n for n in range(34, 46) if (n - ch[0]) % 12 == 0]); fifth = root + 7 if root + 7 <= 46 else root - 5
            S.note(TUBA, t, 0.8, root, 92 * lvl); S.note(TUBA, t + 2, 0.8, fifth, 82 * lvl)
            if horns:
                v = sorted(set(nearest(q, tones(ch, 55, 69)) for q in (58, 62, 65)))
                for a in (1, 3):
                    for q in v: S.note(HRN, t + a, 0.38, q, 56 * lvl)
            if tbn:
                for q in sorted(set(nearest(q, [n for n in range(46, 59) if (n - ch[0]) % 12 in (0, 7)]) for q in (50, 53))): S.note(TBN, t, 1.7, q, 50 * lvl); S.note(TBN, t + 2, 1.7, q, 46 * lvl)
    def melody(b0, M, chs, insts):
        for b, d, p in M:
            bar = int(b // B); ch = chs[min(bar, len(chs) - 1)]
            for inst, dv, vel, mode in insts:
                q = (harm_below(p, ch) if mode == 'harm' else p) + dv
                if inst in CAP: q = fold(q, CAP[inst])
                S.note(inst, b0 + b, d * (0.9 if d <= 0.5 else 0.95), q, vel)
    def counter(b0, M, chs, pc0, insts, lo=50, hi=62):
        """контрмелодия: по половинкам и четвертям, аккордовые звуки, проходящие — по гамме; ни одна нота не трётся полутоном с мелодией"""
        sc = scale(pc0); prev = 55
        def mel_pcs(x0, x1): return set(p % 12 for bb, d, p in M if bb < x1 and bb + d > x0)
        def pick(near, cands, span):
            mp = mel_pcs(*span); good = [n for n in cands if not any((n - q) % 12 in (1, 11) for q in mp)]
            return nearest(near, good or cands)
        for k, ch in enumerate(chs):
            t = b0 + k * B; c = [n for n in tones(ch, lo, hi)]
            a = pick(prev, c, (k * B, k * B + 2))
            nxt = chs[k + 1] if k + 1 < len(chs) else ch; cn = tones(nxt, lo, hi); goal = nearest(a, cn)
            b_ = pick(a + (3 if goal > a else -3), [n for n in c if n != a] or c, (k * B + 2, k * B + 3))
            # проходящий звук к следующему аккорду — только если не трётся ни с аккордом (валторны), ни с мелодией
            mp = mel_pcs(k * B + 3, k * B + 4); clash = lambda n: any((n - q) % 12 in (1, 11) for q in [p % 12 for p in c] + list(mp))
            steps = [n for n in range(min(b_, goal), max(b_, goal) + 1) if n % 12 in sc and n != b_ and n != goal and not clash(n)]
            pas = (steps[0] if goal > b_ else steps[-1]) if steps else b_
            if abs(pas - b_) > 2: pas = b_
            for inst, dv, vel in insts:
                S.note(inst, t, 1.95, a + dv, vel); S.note(inst, t + 2, 0.95, b_ + dv, vel - 4); S.note(inst, t + 3, 0.95, pas + dv, vel - 8)
            prev = goal
    t = 0.0
    # вступление (4 такта): фанфара медных на доминанте — пунктиром, и удар на тонику; дробь на последней доле
    dom = (key_pc + 7) % 12
    fan = [(0, 0.75, 0), (0.75, 0.25, 0), (1, 0.75, 4), (1.75, 0.25, 4), (2, 1, 7), (3, 1, 12), (4, 2, 7), (6, 1, 4), (7, 1, 0)]
    for b, d, iv in fan:
        p = 65 + ((dom - 65) % 12) - 12 + iv   # от фа первой октавы вверх по аккорду доминанты
        S.note(CRN, t + b, d * 0.9, p + 12 if p + 12 <= 84 else p, 100); S.note(CRN2, t + b, d * 0.9, p, 86); S.note(TBN, t + b, d * 0.9, p - 12, 88); S.note(TUBA, t + b, d * 0.9, p - 12 if p - 12 <= 46 else p - 24, 92)
        S.note(HRN, t + b, d * 0.9, p, 70)
    for r in range(16): S.note(DR, t + 8 + r / 4, 0.1, 38, 34 + r * 3)
    for k, iv in enumerate((7, 5, 4, 2)):
        p = 46 + ((key_pc - 46) % 12) + iv - 12
        S.note(TUBA, t + 8 + k, 0.9, p, 90); S.note(TBN, t + 8 + k, 0.9, p + 12, 84); S.note(EUP, t + 8 + k, 0.9, p + 12, 78)
    S.note(DR, t + 8, 0.5, 36, 96); S.note(DR, t + 8, 1.0, 49, 64)
    for b in range(12, 16): S.note(TUBA, t + b, 0.45, 46 + ((key_pc - 46) % 12) - 12 + 7, 86); S.note(DR, t + b, 0.15, 38, 60 + (b - 12) * 8)
    t += 4 * B
    # первая часть: корнеты (мелодия), бас — валторны, малый барабан
    A = chords[:bars]
    melody(t, mel, A, [(CRN, 0, 92, '')]); oompah(t, A, 1.0); drums(t, bars, 0.95)
    t += bars * B
    # повтор: кларнеты октавой выше (тихо), вторые корнеты — терцией ниже, контрмелодия эуфониума
    melody(t, mel, A, [(CRN, 0, 96, ''), (CL, 0, 62, ''), (CRN2, 0, 70, 'harm')]); oompah(t, A, 1.05, tbn=True); counter(t, mel, A, key_pc, [(EUP, 0, 72)], 48, 60); drums(t, bars, 1.05)
    t += bars * B
    # трио (ми-бемоль мажор), тихо: кларнеты и эуфониум октавой ниже, валторны держат аккорд, туба — только на первую долю
    tb = len(tch); tpc = (key_pc + 5) % 12
    melody(t, tmel, tch, [(CL, 0, 70, ''), (EUP, -12, 66, ''), (CRN2, 0, 46, 'harm')])
    for k, ch in enumerate(tch):
        tt = t + k * B; root = nearest(41, [n for n in range(34, 46) if (n - ch[0]) % 12 == 0])
        S.note(TUBA, tt, 1.6, root, 66); S.note(TUBA, tt + 2, 0.8, root + 7 if root + 7 <= 46 else root - 5, 56)
        for q in sorted(set(nearest(q, tones(ch, 53, 67)) for q in (58, 62, 65))): S.note(HRN, tt + 1, 0.4, q, 40); S.note(HRN, tt + 3, 0.4, q, 38)
        S.note(DR, tt, 0.3, 36, 40); S.note(DR, tt + 2, 0.3, 36, 32)
    t += tb * B
    # «разговор» медных и деревянных (8 тактов): низкая медь — ритм «та-та-та—» на тонике и доминанте, деревянные отвечают гаммой вниз
    dpc = (tpc + 7) % 12; sc = scale(tpc)
    for k in range(8):
        tt = t + k * B; pc = tpc if k % 2 == 0 else dpc; root = nearest(41, [n for n in range(34, 46) if (n - pc) % 12 == 0])
        for b in (0, 0.5, 1.0):
            S.note(TBN, tt + b, 0.4, root + 12, 96); S.note(EUP, tt + b, 0.4, root + 7, 90); S.note(TUBA, tt + b, 0.4, root, 98); S.note(DR, tt + b, 0.15, 38, 70)
        S.note(DR, tt, 0.4, 36, 90)
        top = nearest(79, [n for n in range(72, 86) if (n - pc) % 12 in (0, 4, 7)])
        run = [n for n in range(top - 12, top + 1) if n % 12 in sc][::-1][:4]
        for e, q in enumerate(run):
            S.note(CL, tt + 2 + e * 0.5, 0.45, q, 76); S.note(CRN, tt + 2 + e * 0.5, 0.45, fold(q - 12, CAP[CRN]), 72)
            if not T.get('soft'): S.note(PIC, tt + 2 + e * 0.5, 0.45, fold(q + 12, CAP[PIC]), 52)
        if k >= 6:
            for r in range(8): S.note(DR, tt + r / 2, 0.08, 38, 50 + r * 5 + (k - 6) * 10)
    S.note(DR, t + 8 * B - 0.5, 0.5, 36, 100); S.note(DR, t + 8 * B - 0.5, 1.0, 49, 70)
    t += 8 * B
    # торжественное трио: корнеты и кларнеты в унисон, пикколо октавой выше (тихо), вторые корнеты терцией ниже, контрмелодия тромбонов и эуфониума, колокольчики на сильных долях
    # 0.48: отзыв «авиационный марш — пищалка» — без пикколо октавой выше (soft), кларнеты и колокольчики тише
    soft = bool(T.get('soft'))
    melody(t, tmel, tch, [(CRN, 0, 104, ''), (CL, 0, 70 if soft else 84, ''), (CRN2, 0, 78, 'harm')] + ([] if soft else [(PIC, 12, 56, '')]))
    counter(t, tmel, tch, tpc, [(TBN, 0, 94), (EUP, 0, 88)], 50, 62)
    for b, d, p in tmel:
        if d >= 1 and abs(b % 2) < 1e-6: S.note(GLK, t + b, 0.6, fold(p + (0 if soft else 12), CAP[GLK]), 22 if soft else 34)
    oompah(t, tch, 1.15); drums(t, tb, 1.15)
    t += tb * B
    # финал: два аккорда тутти — пауза — короткий удар
    def tutti(at, dur, vel):
        root = 46 + ((tpc - 46) % 12) - 12
        for p in (root, root + 12, root + 19, root + 24, root + 28, root + 31, root + 36):
            inst = TUBA if p < 44 else TBN if p < 56 else HRN if p < 64 else CRN
            S.note(inst, at, dur, p, vel)
            if p >= 56: S.note(CL, at, dur, fold(p + 12, CAP[CL]), vel - 18)
        S.note(EUP, at, dur, root + 12, vel - 6); S.note(DR, at, 0.5, 36, vel); S.note(DR, at, 1.4, 49, vel - 36)
    tutti(t, 1.4, 108); tutti(t + 2, 1.4, 110); tutti(t + B + 1, 0.6, 118)
    S.tempo_at(t - 2, bpm * 0.94)
    return S


# ---------- гимн на церемонии вручения приза (0.48): духовой оркестр, торжественно ----------
# Отзыв 0.47: «Марсельеза — очень противная пищалка»: в игре гимны играл синтезатор из нарезок (50-audio.js, труба до до третьей
# октавы). Теперь — запись: корнеты ведут мелодию в середине регистра (гимн на тон ниже — фа мажор / ля-бемоль мажор, верх не выше
# си-бемоль второй октавы), вторые корнеты терцией ниже, эуфониум октавой ниже, валторны и тромбоны держат аккорды, туба — бас,
# литавры и малый барабан — дробь на вступлении и на последней фразе, тарелка — в начале и в конце; последние два такта медленнее,
# последний аккорд — фермата. Ни пикколо, ни колокольчиков.
def hymn(T, seed=19):
    mel, chords, bars, beats = parse(T); bpm = T['bpm']; S = Score(bpm, seed); B = beats
    K = T.get('k', -2); mel = [(b, d, p + K) for b, d, p in mel]; chords = [tr_ch(c, K) for c in chords]
    CRN, CRN2, HRN, TBN, EUP, TUBA, TIMP, DR = 0, 1, 2, 3, 4, 5, 6, 9
    S.setup(CRN, 56, 100, 60, 56, 4); S.setup(CRN2, 56, 86, 66, 56, 4); S.setup(HRN, 60, 94, 80, 62); S.setup(TBN, 57, 96, 72, 58); S.setup(EUP, 58, 96, 70, 58)
    S.setup(TUBA, 58, 108, 64, 50); S.setup(TIMP, 47, 92, 64, 56); S.setup(DR, 0, 84, 64, 36, 0)
    CAP = {CRN: 82, CRN2: 77, HRN: 71, EUP: 67}
    tonic = chords[-1][0]; dom = (tonic + 7) % 12
    def harm_below(p, ch):
        c = [n for n in tones(ch, p - 9, p - 3)]; return max(c) if c else p - 4
    intro = B  # один такт: дробь на доминанте
    t = 0.0
    droot = nearest(40, [n for n in range(33, 46) if (n - dom) % 12 == 0])
    for r in range(int(B * 4)): S.note(TIMP, t + r / 4, 0.12, droot, 30 + r * (60 // max(1, int(B * 4)))); S.note(DR, t + r / 4, 0.08, 38, 24 + r * (44 // max(1, int(B * 4))))
    S.note(TIMP, t + B - 0.02, 0.6, droot, 90)
    t += intro
    S.note(DR, t, 1.6, 49, 62); S.note(TIMP, t, 0.9, nearest(40, [n for n in range(33, 46) if (n - tonic) % 12 == 0]), 84)
    # мелодия: корнеты, вторые корнеты терцией ниже, эуфониум октавой ниже
    last_end = 0.0
    for i, (b, d, p) in enumerate(mel):
        bar = int(b // B); ch = chords[min(bar, len(chords) - 1)]
        is_last = (i == len(mel) - 1); dd = d * (1.55 if is_last else (0.92 if d <= 0.5 else 0.97))
        S.note(CRN, t + b, dd, fold(p, CAP[CRN]), 96 if d >= 1 else 90)
        S.note(CRN2, t + b, dd, fold(harm_below(p, ch), CAP[CRN2]), 72)
        S.note(EUP, t + b, dd, fold(p - 12, CAP[EUP]) if p - 12 >= 46 else p, 70)
        last_end = max(last_end, b + dd)
    # аккорды: валторны (три голоса, целый такт), тромбоны (два голоса), туба — бас на сильных долях
    for k, ch in enumerate(chords[:bars]):
        tt = t + k * B; root = nearest(40, [n for n in range(33, 46) if (n - ch[0]) % 12 == 0]); fifth = root + 7 if root + 7 <= 47 else root - 5
        if not any(bb < (k + 1) * B and bb + d > k * B for bb, d, _ in mel): continue  # такт без мелодии (затакт) — тишина
        for q in sorted(set(nearest(q, tones(ch, 53, 68)) for q in (57, 60, 64))): S.note(HRN, tt, B * 0.96, q, 56)
        for q in sorted(set(nearest(q, tones(ch, 45, 58)) for q in (48, 53))): S.note(TBN, tt, B * 0.96, q, 58)
        S.note(TUBA, tt, (B / 2 if B >= 4 else B) * 0.95, root, 86)
        if B >= 4: S.note(TUBA, tt + 2, (B / 2) * 0.95, fifth, 76)
        S.note(DR, tt, 0.4, 36, 46)
        if (k + 1) % 4 == 0 and k + 1 < bars:  # дробь на последней доле фразы
            for r in range(8): S.note(DR, tt + B - 1 + r / 8, 0.08, 38, 28 + r * 4)
    # последняя фраза — шире, последний аккорд — фермата с литаврами и тарелкой
    end_b = t + max(bb + d for bb, d, _ in mel)
    S.tempo_at(end_b - 2 * B, bpm * 0.9); S.tempo_at(end_b - B, bpm * 0.78)
    fin = t + mel[-1][0]; ch = chords[-1]; root = nearest(40, [n for n in range(33, 46) if (n - ch[0]) % 12 == 0])
    for r in range(12): S.note(TIMP, fin - 1.5 + r / 8, 0.1, root, 40 + r * 4)
    S.note(TIMP, fin, 2.2, root, 96); S.note(DR, fin, 2.4, 49, 70); S.note(TUBA, fin, 2.2, root, 92); S.note(TUBA, fin, 2.2, root - 12 if root - 12 >= 28 else root, 80)
    for q in sorted(set(nearest(q, tones(ch, 45, 58)) for q in (48, 53))): S.note(TBN, fin, 2.2, q, 70)
    for q in sorted(set(nearest(q, tones(ch, 53, 68)) for q in (57, 60, 64))): S.note(HRN, fin, 2.2, q, 66)
    return S

# ---------- 0.60, этап 12: пьесы 1930–1960 годов — свинг, буги-вуги, мюзет, баллада, рок-н-ролл ----------
# Общие помощники: шагающий бас (четверти по аккорду с подходом к следующему корню), «тарелка» свинга, блок-гармония секции.
def walk(S, inst, b0, chs, B, lvl, lo=33, hi=50, vel=80):
    prev = None
    for k, ch in enumerate(chs):
        t = b0 + k * B; r = root_of(ch, lo + 3, lo + 15) if prev is None else nearest(prev, [n for n in range(lo, hi + 1) if (n - ch[0]) % 12 == 0])
        nxt = chs[k + 1] if k + 1 < len(chs) else chs[0]; rn = nearest(r, [n for n in range(lo, hi + 1) if (n - nxt[0]) % 12 == 0])
        T_ = [n for n in tones(ch, lo, hi) if n != r]
        a = nearest(r + 4, T_) if T_ else r + 7; b = nearest(a + (3 if rn >= a else -3), [n for n in T_ if n != a] or T_ or [r + 7])
        appr = rn - 1 if rn > b else rn + 1
        seq = [r, a, b, appr] if B == 4 else ([r, a, appr] if B == 3 else [r, appr])
        for e, q in enumerate(seq): S.note(inst, t + e, 0.85, q, (vel if e == 0 else vel - 8) * lvl)
        prev = rn

def ride(S, DR, b0, nb, B, lvl, sw=0.16, hat=True, kick=True, brush=False):
    for k in range(nb):
        t = b0 + k * B
        for a in range(B):
            S.note(DR, t + a, 0.3, 51, (46 if a % 2 else 40) * lvl)
            if a % 2 == 1: S.note(DR, t + a + 0.5 + sw, 0.2, 51, 30 * lvl)
            if hat and a % 2 == 1: S.note(DR, t + a, 0.2, 44, 40 * lvl)
            if kick: S.note(DR, t + a, 0.2, 36, 26 * lvl)
            if brush and a % 2 == 1: S.note(DR, t + a, 0.3, 38, 18 * lvl)

def block(S, b0, M, chords, B, parts, lead_dv=0):
    """Секция в четыре голоса плотно (как пишут для саксофонов и медных): ведёт мелодия, ниже — ближайшие звуки аккорда."""
    for b, d, p in M:
        bar = min(int(b // B), len(chords) - 1); ch = chords[bar]; q = p + lead_dv; v = [q]
        for _ in range(len(parts) - 1): v.append(below(v[-1], ch, 2, 6))
        for (inst, vel), x in zip(parts, v): S.note(inst, b0 + b, d * 0.9, x, vel)

def swing(T, seed=47):
    """Свинг 1935–1945: биг-бэнд — две трубы, два тромбона, пять саксофонов (два альта, два тенора, баритон), фортепиано,
    гитара «четыре на такт», контрабас шагом, ударные на тарелке; квадрат саксофонов, квадрат труб, соло тенора, «шаут» всем оркестром."""
    mel, chords, bars, beats = parse(T); bpm = T['bpm']; S = Score(bpm, seed); B = beats; R = random.Random(seed)
    M = swing_mel(mel, 0.16)
    TP1, TP2, TB1, TB2, AS1, AS2, TS1, TS2, BS, PNO, GTR, BASS, DR = 0, 1, 2, 3, 4, 5, 6, 7, 8, 10, 11, 12, 9
    S.setup(TP1, 56, 100, 58, 40, 6); S.setup(TP2, 56, 86, 70, 40, 6); S.setup(TB1, 57, 92, 50, 40); S.setup(TB2, 57, 84, 80, 40)
    S.setup(AS1, 65, 96, 46, 42, 10); S.setup(AS2, 65, 84, 54, 42, 10); S.setup(TS1, 66, 86, 74, 42, 10); S.setup(TS2, 66, 80, 82, 42, 10); S.setup(BS, 67, 84, 64, 40)
    S.setup(PNO, 0, 72, 40, 36); S.setup(GTR, 25, 62, 90, 30); S.setup(BASS, 32, 104, 64, 28, 0); S.setup(DR, 0, 82, 64, 34, 0)
    def rhythm(b0, chs, lvl, comp=True):
        walk(S, BASS, b0, chs, B, lvl)
        ride(S, DR, b0, len(chs), B, lvl)
        for k, ch in enumerate(chs):
            t = b0 + k * B; V = voicing(ch, 52, 64, 3, 58)
            for a in range(B):
                for q in V: S.note(GTR, t + a, 0.32, q, (40 if a % 2 else 34) * lvl)
            if comp:
                for a in ((1.66, 3) if k % 2 == 0 else (0.66, 2.66)):
                    for q in voicing(ch, 58, 72, 4, 65): S.note(PNO, t + a, 0.25, q, 40 * lvl)
    def saxes(b0, lvl, dv=0):
        block(S, b0, M, chords, B, [(AS1, 84 * lvl), (AS2, 70 * lvl), (TS1, 68 * lvl), (TS2, 64 * lvl)], dv)
        for b, d, p in M:
            ch = chords[min(int(b // B), len(chords) - 1)]; S.note(BS, b0 + b, d * 0.9, root_of(ch, 38, 50), 64 * lvl)
    def brass_pads(b0, chs, lvl):
        for k, ch in enumerate(chs):
            for q, inst in zip(voicing(ch, 50, 66, 2, 58), (TB2, TB1)): S.note(inst, b0 + k * B, B * 0.9, q, 50 * lvl)
    def riffs(b0, chs, lvl, insts):
        # фигура фона: «ду-ба — ду-ба» на «и» второй и на четвёртую долю
        for k, ch in enumerate(chs):
            V = voicing(ch, 60, 76, len(insts), 68)
            for a, d in ((1.66, 0.3), (3, 0.6)):
                for q, inst in zip(V, insts): S.note(inst, b0 + k * B + a, d, q, 56 * lvl)
    def solo(b0, chs, lvl):
        # соло тенора: восьмые по аккорду и проходящим, фраза — два такта, вдох — полтакта
        prev = 62; up = True
        for k, ch in enumerate(chs):
            T_ = tones(ch, 53, 74)
            for e in range(8):
                if k % 2 == 1 and e >= 5: continue
                cand = [q for q in T_ if (q > prev if up else q < prev)] or T_
                q = min(cand, key=lambda x: abs(x - prev))
                if e % 2 == 1 and R.random() < 0.35: q += (-1 if up else 1)
                t = b0 + k * B + e * 0.5 + (0.16 if e % 2 else 0)
                S.note(TS1, t, 0.4, q, (82 if e % 2 == 0 else 70) * lvl); prev = q
                if q >= 72: up = False
                if q <= 55: up = True
            if k % 2 == 1: up = R.random() < 0.5
    t = 0.0
    # вступление: медь бьёт «кики» на доминанте, барабан — брейк
    I = [chord_of('C7')] * 4
    walk(S, BASS, t, I, B, 0.9); ride(S, DR, t, 4, B, 0.9)
    for k in range(4):
        for a in (0, 1.66) if k < 3 else (0,):
            for q, inst in zip(voicing(I[0], 60, 79, 4, 70), (TB1, TP2, TP1, TP1)): S.note(inst, t + k * B + a, 0.45 if a else 0.9, q, 88)
    for r in range(6): S.note(DR, t + 3 * B + 2 + r / 3, 0.15, 38, 50 + r * 8)
    t += 4 * B
    A = chords[:bars]
    # 1) саксофоны, тромбоны держат аккорды
    saxes(t, 1.0); brass_pads(t, A, 0.9); rhythm(t, A, 1.0); t += bars * B
    # 2) трубы в три голоса, саксофоны — фон
    block(S, t, M, chords, B, [(TP1, 92), (TP2, 76), (TB1, 70)]); riffs(t, A, 0.9, (TS2, TS1, AS2, AS1)); rhythm(t, A, 1.0); t += bars * B
    # 3) соло тенор-саксофона, медь — фон, ритм легче
    solo(t, A, 1.0); riffs(t, A, 0.7, (TB2, TB1, TP2)); rhythm(t, A, 0.92, comp=False); t += bars * B
    # 4) «шаут»: трубы октавой выше в унисон с саксофонами, тромбоны — гармония, тарелки
    block(S, t, M, chords, B, [(TP1, 100), (TP2, 84), (TB1, 82), (TB2, 78)]); saxes(t, 0.95, 0); rhythm(t, A, 1.12)
    for k in range(0, bars, 4): S.note(DR, t + k * B, 0.8, 49, 70)
    t += bars * B
    # кода: последний такт трижды («тэг») и аккорд фа с секстой; медь — «шейк», барабан — тарелка
    last = [x for x in M if x[0] >= (bars - 2) * B and x[0] < (bars - 1) * B]
    for rep in range(2):
        for b, d, p in last:
            bb = b - (bars - 2) * B; ch = chords[bars - 2]
            for inst, x, v in ((TP1, p, 94), (AS1, p, 80), (TB1, below(p, ch, 3, 8), 76)): S.note(inst, t + bb, d * 0.9, x, v)
        walk(S, BASS, t, [chords[bars - 2]], B, 1.0); ride(S, DR, t, 1, B, 1.0); t += B
    ch = chord_of('F6')
    for q in voicing(ch, 41, 84, 9, 62):
        inst = BS if q < 48 else TB2 if q < 55 else TB1 if q < 60 else TS1 if q < 65 else AS2 if q < 70 else AS1 if q < 74 else TP2 if q < 79 else TP1
        S.note(inst, t, 3.5, q, 96)
    S.note(BASS, t, 2.5, 41, 90); S.note(DR, t, 3, 49, 84); S.note(DR, t, 0.4, 36, 90)
    for r in range(10): S.note(DR, t + 1 + r * 0.2, 0.15, 51, 40)
    return S

def boogie(T, seed=53):
    """Буги-вуги 1938–1945: фортепиано — левая рука «бегущим» басом восьмыми (основной тон — терция — квинта — секста — септима),
    правая — риффы с блюзовыми нотами и тремоло; потом вступают контрабас и ударные, тенор-саксофон отвечает риффом; ход вниз в конце."""
    mel, chords, bars, beats = parse(T); bpm = T['bpm']; S = Score(bpm, seed); B = beats; R = random.Random(seed)
    M = swing_mel(mel, 0.14)
    PNO, PNL, BASS, TS, DR = 0, 1, 2, 3, 9
    S.setup(PNO, 0, 104, 70, 30); S.setup(PNL, 0, 100, 54, 28); S.setup(BASS, 32, 92, 64, 24, 0); S.setup(TS, 66, 90, 84, 40, 8); S.setup(DR, 0, 78, 64, 30, 0)
    PAT = [0, 4, 7, 9, 10, 9, 7, 4]
    def left(b0, chs, lvl):
        for k, ch in enumerate(chs):
            t = b0 + k * B; r = nearest(41, [n for n in range(36, 48) if (n - ch[0]) % 12 == 0])
            for e, iv in enumerate(PAT):
                q = r + iv; tt = t + e * 0.5 + (0.14 if e % 2 else 0)
                S.note(PNL, tt, 0.42, q, (74 if e % 2 == 0 else 62) * lvl)
                if e % 2 == 0: S.note(PNL, tt, 0.42, r - 12 if r - 12 >= 29 else r, 46 * lvl)
    def right(b0, lvl, oct_=False, trem=False):
        for b, d, p in M:
            q = fold(p, 86); S.note(PNO, b0 + b, d * 0.9, q, 80 * lvl)
            if oct_: S.note(PNO, b0 + b, d * 0.9, q - 12, 64 * lvl)
            if trem and d >= 1.0:   # тремоло: долгая нота дрожит с терцией ниже
                ch = chords[min(int(b // B), len(chords) - 1)]; lo = below(q, ch, 3, 5)
                n = int(d / 0.125)
                for e in range(1, n): S.note(PNO, b0 + b + e * 0.125, 0.11, lo if e % 2 else q, 54 * lvl)
    def drums(b0, nb, lvl):
        for k in range(nb):
            t = b0 + k * B
            for a in range(B):
                S.note(DR, t + a, 0.2, 36, (52 if a % 2 == 0 else 34) * lvl); S.note(DR, t + a + 0.64, 0.12, 42, 28 * lvl); S.note(DR, t + a, 0.15, 42, 40 * lvl)
                if a % 2 == 1: S.note(DR, t + a, 0.2, 38, 50 * lvl)
    def sax_riff(b0, chs, lvl):
        for k, ch in enumerate(chs):
            if k % 2: continue
            r = nearest(60, [n for n in range(55, 67) if (n - ch[0]) % 12 == 0])
            for a, iv, d in ((0, 7, 0.4), (0.64, 9, 0.3), (1, 10, 0.4), (1.64, 9, 0.3), (2, 7, 1.4)): S.note(TS, b0 + k * B + a, d, r + iv - 12, 74 * lvl)
    t = 0.0
    I = [chord_of('C7')] * 4
    left(t, I, 0.9); t += 4 * B
    A = chords[:bars]
    right(t, 0.95); left(t, A, 1.0); t += bars * B
    right(t, 1.0, trem=True); left(t, A, 1.0); t += bars * B
    right(t, 1.0, oct_=True); left(t, A, 1.0); walk(S, BASS, t, A, B, 0.8, 28, 43); drums(t, bars, 0.9); t += bars * B
    # квадрат «вопрос — ответ»: фортепиано дважды по такту, тенор отвечает
    for b, d, p in M:
        if int(b // B) % 2 == 0: S.note(PNO, t + b, d * 0.9, fold(p, 86), 82)
    sax_riff(t, A, 1.0); left(t, A, 1.0); walk(S, BASS, t, A, B, 0.85, 28, 43); drums(t, bars, 0.95); t += bars * B
    right(t, 1.08, oct_=True, trem=True); sax_riff(t, A, 0.8); left(t, A, 1.05); walk(S, BASS, t, A, B, 0.9, 28, 43); drums(t, bars, 1.05)
    for k in range(0, bars, 4): S.note(DR, t + k * B, 0.8, 49, 64)
    t += bars * B
    # конец: ход вниз полутонами в октаву и аккорд до с секстой и септимой
    for e, q in enumerate((79, 78, 77, 76, 75, 74, 73, 72)):
        S.note(PNO, t + e * 0.25, 0.22, q, 84); S.note(PNO, t + e * 0.25, 0.22, q - 12, 70); S.note(PNL, t + e * 0.25, 0.22, 48 - e, 70)
    for q in (36, 48, 52, 57, 58, 64, 67, 72): S.note(PNO if q >= 52 else PNL, t + 2.2, 2.4, q, 92)
    S.note(BASS, t + 2.2, 1.8, 36, 84); S.note(TS, t + 2.2, 1.8, 58, 70); S.note(DR, t + 2.2, 2, 49, 76); S.note(DR, t + 2.2, 0.3, 36, 84)
    return S

def musette(T, seed=59):
    """Вальс-мюзет 1930-х: аккордеон ведёт мелодию бегущими восьмыми, банджо и гитара — «пум-ча-ча» на вторую и третью доли,
    контрабас — на первую, щётки; во втором куплете скрипка вторит, в третьем — в субдоминанте, в конце — замедление и аккорд."""
    mel, chords, bars, beats = parse(T); bpm = T['bpm']; S = Score(bpm, seed); B = beats
    ACC, ACC2, BJO, GTR, BASS, VLN, DR = 0, 1, 2, 3, 4, 5, 9
    S.setup(ACC, 21, 104, 56, 44, 14); S.setup(ACC2, 21, 70, 74, 44, 14); S.setup(BJO, 105, 60, 30, 34); S.setup(GTR, 24, 66, 92, 34)
    S.setup(BASS, 32, 96, 64, 30, 0); S.setup(VLN, 40, 86, 78, 50); S.setup(DR, 0, 54, 64, 36, 0)
    def accomp(b0, chs, lvl):
        for k, ch in enumerate(chs):
            t = b0 + k * B; r = nearest(43, [n for n in range(36, 50) if (n - ch[0]) % 12 == 0]); f = r + 7 if r + 7 <= 50 else r - 5
            S.note(BASS, t, 0.8, r if k % 2 == 0 else f, 80 * lvl)
            V = voicing(ch, 55, 67, 3, 61)
            for a in (1, 2):
                for q in V: S.note(GTR, t + a, 0.3, q, 44 * lvl); S.note(BJO, t + a, 0.18, q, 36 * lvl)
                S.note(DR, t + a, 0.2, 38, 16 * lvl)
            S.note(DR, t, 0.2, 36, 30 * lvl)
    def melody(b0, M, insts):
        for b, d, p in M:
            for inst, dv, vel in insts: S.note(inst, b0 + b, d * 0.92, fold(p + dv, 91), vel)
    t = 0.0
    # вступление: аккордеон арпеджио по доминанте
    dom = ((chords[0][0] + 7) % 12, 'D'); I = [dom] * 4
    accomp(t, I, 0.85)
    for k in range(4):
        for e, q in enumerate(tones(dom, 62, 79)[:6] if k % 2 == 0 else tones(dom, 62, 79)[:6][::-1]): S.note(ACC, t + k * B + e * 0.5, 0.45, q, 70)
    t += 4 * B
    A = chords[:bars]
    melody(t, mel, [(ACC, 0, 88)]); accomp(t, A, 1.0); t += bars * B
    melody(t, mel, [(ACC, 0, 90), (VLN, -12, 60)]); accomp(t, A, 1.0); t += bars * B
    D = [tr_ch(c, 5) for c in A]
    melody(t, mel, [(VLN, 5 - 12, 80), (ACC2, 5 - 12, 54)]); accomp(t, D, 0.92); t += bars * B
    melody(t, mel, [(ACC, 0, 88), (BJO, -12, 50)]); accomp(t, A, 1.0); t += bars * B
    melody(t, mel, [(ACC, 0, 92), (ACC2, -12, 62)]); accomp(t, A, 1.05)
    S.tempo_at(t + (bars - 3) * B, bpm * 0.93); S.tempo_at(t + (bars - 1) * B, bpm * 0.82); t += bars * B
    ch = A[-1]; r = nearest(43, [n for n in range(36, 50) if (n - ch[0]) % 12 == 0])
    S.note(BASS, t, 2.4, r, 86)
    for q in voicing(ch, 55, 79, 6, 67): S.note(ACC, t, 2.6, q, 84)
    for e, q in enumerate(tones(ch, 55, 79)): S.note(GTR, t + e * 0.06, 2.2, q, 54)
    return S

def ballad(T, seed=61):
    """Баллада 1945–1955: тенор-саксофон поёт, как певец у микрофона; струнные — «подушкой», фортепиано — триолями,
    контрабас на первую и третью, щётки и тарелка тихо, вибрафон в концах фраз; во втором куплете мелодию берут струнные."""
    mel, chords, bars, beats = parse(T); bpm = T['bpm']; S = Score(bpm, seed); B = beats; R = random.Random(seed)
    TS, STR, STR2, PNO, VIB, BASS, HRN, DR = 0, 1, 2, 3, 4, 5, 6, 9
    S.setup(TS, 66, 100, 60, 58, 14); S.setup(STR, 48, 92, 70, 76, 30); S.setup(STR2, 49, 72, 54, 80, 34); S.setup(PNO, 0, 70, 44, 50)
    S.setup(VIB, 11, 60, 84, 64, 20); S.setup(BASS, 32, 96, 64, 36, 0); S.setup(HRN, 60, 64, 76, 60); S.setup(DR, 0, 50, 64, 50, 0)
    def rhythm(b0, chs, lvl):
        for k, ch in enumerate(chs):
            t = b0 + k * B; r = root_of(ch, 36, 48); S.note(BASS, t, 1.8, r, 76 * lvl); S.note(BASS, t + 2, 1.8, fifth_of(r, 50), 68 * lvl)
            V = tones(ch, 55, 74)
            for a in range(B):
                for e in range(3):
                    q = V[(a * 3 + e) % len(V)] if V else 60; S.note(PNO, t + a + e / 3, 0.3, q, (34 if e else 40) * lvl)
            for a in range(B):
                S.note(DR, t + a, 0.4, 51, 26 * lvl)
                if a % 2 == 1: S.note(DR, t + a, 0.3, 38, 14 * lvl); S.note(DR, t + a, 0.2, 44, 24 * lvl)
    def pads(b0, chs, lvl, inst=STR2):
        for k, ch in enumerate(chs):
            for q in voicing(ch, 50, 70, 4, 60): S.note(inst, b0 + k * B, B * 0.98, q, 46 * lvl)
    def vib(b0, chs):
        for k in (3, 7, 11, 15):
            if k < len(chs):
                for e, q in enumerate(voicing(chs[k], 72, 86, 3, 79)): S.note(VIB, b0 + k * B + 2 + e * 0.33, 1.4, q, 46)
    t = 0.0
    A = chords[:bars]
    # вступление: два такта струнных и фортепиано
    I = [A[-2], A[-1]]
    pads(t, I, 1.0); rhythm(t, I, 0.8)
    for e, q in enumerate(tones(I[-1], 60, 84)): S.note(VIB, t + B + e * 0.25, 1.6, q, 44)
    t += 2 * B
    # 1) тенор-саксофон октавой ниже записи — голос «у микрофона»
    for b, d, p in mel: S.note(TS, t + b, d * 0.96, p - 12, 84)
    pads(t, A, 0.9); rhythm(t, A, 1.0); vib(t, A); t += bars * B
    # 2) струнные поют мелодию, тенор — подголосок долгими нотами, валторна держит
    for b, d, p in mel: S.note(STR, t + b, d * 0.98, p, 80)
    for k, ch in enumerate(A):
        a = nearest(60, tones(ch, 55, 67)); S.note(TS, t + k * B, 1.9, a, 58); S.note(TS, t + k * B + 2, 1.9, nearest(a + 2, tones(ch, 55, 67)), 54)
        S.note(HRN, t + k * B, B * 0.95, nearest(55, tones(ch, 50, 60)), 44)
    pads(t, A, 0.8); rhythm(t, A, 1.0); t += bars * B
    # 3) полкуплета: тенор снова, струнные — октавой выше тихо; в конце замедление
    half = 8
    for b, d, p in mel:
        if b >= half * B: continue
        S.note(TS, t + b, d * 0.96, p - 12, 88); S.note(STR, t + b, d * 0.98, p, 54)
    pads(t, A[:half], 1.0); rhythm(t, A[:half], 1.0)
    S.tempo_at(t + (half - 2) * B, bpm * 0.9); S.tempo_at(t + (half - 1) * B, bpm * 0.78); t += half * B
    ch = chords[-1]
    for q in voicing(ch, 48, 79, 7, 62): S.note(STR2, t, 6, q, 60)
    S.note(TS, t, 5, voicing(ch, 58, 67, 1, 63)[0], 70); S.note(BASS, t, 4, root_of(ch, 36, 48), 70)
    for e, q in enumerate(tones(ch, 60, 88)): S.note(VIB, t + 0.4 + e * 0.2, 3, q, 46); S.note(PNO, t + e * 0.12, 3, q, 40)
    S.note(DR, t, 3, 51, 30)
    return S

def rock(T, seed=67):
    """Рок-н-ролл 1954–1959: тенор-саксофон «рычит» мелодию, электрогитара — «буги» на корне, квинте и сексте, фортепиано бьёт
    восьмые аккордами, контрабас — шагом буги, барабан — «бэкбит» на две и четыре; квадрат соло гитары, «стоп-тайм», финал."""
    mel, chords, bars, beats = parse(T); bpm = T['bpm']; S = Score(bpm, seed); B = beats; R = random.Random(seed)
    M = swing_mel(mel, 0.12)
    TS, TS2, GTR, GLD, PNO, BASS, DR = 0, 1, 2, 3, 4, 5, 9
    S.setup(TS, 66, 104, 58, 30, 6); S.setup(TS2, 66, 84, 74, 30, 6); S.setup(GTR, 27, 84, 84, 28, 12); S.setup(GLD, 29, 82, 40, 34, 10)
    S.setup(PNO, 0, 84, 50, 26); S.setup(BASS, 32, 104, 64, 20, 0); S.setup(DR, 0, 92, 64, 26, 0)
    def rhythm(b0, chs, lvl, stop=False):
        for k, ch in enumerate(chs):
            t = b0 + k * B; r = nearest(45, [n for n in range(40, 52) if (n - ch[0]) % 12 == 0])
            if stop:
                for q in [r] + voicing(ch, 55, 70, 3, 62): S.note(GTR if q < 54 else PNO, t, 0.3, q, 90 * lvl)
                S.note(BASS, t, 0.4, r - 12, 96 * lvl); S.note(DR, t, 0.3, 36, 90 * lvl); S.note(DR, t, 0.6, 49, 60 * lvl); continue
            for e, iv in enumerate((0, 0, 7, 7, 9, 9, 7, 7)):   # гитарное «буги» на двух струнах
                tt = t + e * 0.5 + (0.12 if e % 2 else 0); S.note(GTR, tt, 0.4, r, 70 * lvl); S.note(GTR, tt, 0.4, r + iv, 64 * lvl)
            for e in range(8):
                tt = t + e * 0.5 + (0.12 if e % 2 else 0)
                for q in voicing(ch, 60, 74, 3, 67): S.note(PNO, tt, 0.3, q, (46 if e % 2 == 0 else 38) * lvl)
            for e, iv in enumerate((0, 4, 7, 9)): S.note(BASS, t + e, 0.8, r - 12 + iv, 84 * lvl)
            for a in range(B):
                S.note(DR, t + a, 0.2, 42, 44 * lvl); S.note(DR, t + a + 0.62, 0.12, 42, 34 * lvl)
                S.note(DR, t + a, 0.2, 36, (70 if a % 2 == 0 else 40) * lvl)
                if a % 2 == 1: S.note(DR, t + a, 0.25, 38, 88 * lvl)
            if k % 4 == 3: S.note(DR, t + 3.5, 0.3, 38, 70 * lvl)
    def lead(b0, inst, dv, vel):
        for b, d, p in M: S.note(inst, b0 + b, d * 0.88, p + dv, vel)
    def gsolo(b0, chs, lvl):
        # соло гитары: блюзовый лад, двойные ноты и повторы
        for k, ch in enumerate(chs):
            r = nearest(67, [n for n in range(62, 74) if (n - ch[0]) % 12 == 0]); BL = [0, 3, 5, 6, 7, 10, 12]
            for e in range(8):
                if k % 4 == 3 and e > 3: continue
                iv = BL[(e * 2 + k) % len(BL)] if e % 4 != 3 else BL[R.randrange(len(BL))]
                tt = b0 + k * B + e * 0.5 + (0.12 if e % 2 else 0); q = r + iv
                S.note(GLD, tt, 0.42, q, (88 if e % 2 == 0 else 76) * lvl)
                if e % 4 == 0: S.note(GLD, tt, 0.42, q - 5 if q - 5 >= 58 else q + 4, 66 * lvl)
    t = 0.0
    I = chords[:1] * 4
    # вступление: барабан — брейк, гитара — «буги» на тонике
    rhythm(t, I[:3], 0.9)
    for r in range(8): S.note(DR, t + 3 * B + r * 0.5, 0.2, 38 if r % 2 == 0 else 45, 70 + r * 4)
    S.note(DR, t + 4 * B - 0.5, 0.3, 49, 70)
    t += 4 * B
    A = chords[:bars]
    lead(t, TS, -12, 92); rhythm(t, A, 1.0); t += bars * B
    lead(t, TS, -12, 96); lead(t, TS2, -24 + 12, 62); rhythm(t, A, 1.05); t += bars * B
    gsolo(t, A, 1.0); rhythm(t, A, 1.0)
    for k, ch in enumerate(A):
        for q, inst in zip(voicing(ch, 55, 67, 2, 60), (TS2, TS)): S.note(inst, t + k * B, B * 0.9, q, 50)
    t += bars * B
    # «стоп-тайм»: ансамбль бьёт раз в такт, саксофон рычит повторами
    rhythm(t, A, 1.0, stop=True)
    for k, ch in enumerate(A):
        r = nearest(55, [n for n in range(50, 62) if (n - ch[0]) % 12 == 0])
        for e in range(1, 8): S.note(TS, t + k * B + e * 0.5 + (0.12 if e % 2 else 0), 0.35, r + (7 if e in (3, 6) else 0), 86 if e % 2 else 94)
    t += bars * B
    lead(t, TS, -12, 100); lead(t, GLD, 0, 66); rhythm(t, A, 1.1)
    for k in range(0, bars, 4): S.note(DR, t + k * B, 0.8, 49, 74)
    t += bars * B
    # конец: «та-да-да — дам!» и долгий аккорд с дрожащей гитарой
    tonic = chords[0]; r = nearest(45, [n for n in range(40, 52) if (n - tonic[0]) % 12 == 0])
    for at in (0, 0.62, 1.24):
        for q in [r, r + 7, r + 12]: S.note(GTR, t + at, 0.3, q, 92)
        S.note(DR, t + at, 0.2, 38, 96)
    for q in [r - 12, r] + voicing(tonic, 55, 74, 4, 64):
        S.note(PNO if q >= 52 else BASS, t + 2, 3, q, 96)
    for e in range(20): S.note(GLD, t + 2 + e * 0.15, 0.13, r + 12 + (4 if e % 2 else 0), 70)
    S.note(TS, t + 2, 3, r + 10, 84); S.note(DR, t + 2, 3, 49, 90); S.note(DR, t + 2, 0.3, 36, 96)
    return S


# ---------- 0.75: шестидесятые — девяностые (слово автора 8 декабря 2026: «доделай версию 2000… музыка?») ----------
# Двенадцать пьес своего сочинения: твист, босса-нова, бит, соул, хард-рок, ВИА, диско, тема автогонок, синти-поп,
# рок-баллада, танцевальная девяностых и медленная «ночная». Ансамбли — как их собирали в те годы: электрогитары и
# бас-гитара, орган, медная группа соула, струнные диско, синтезаторы и ритм-машина восьмидесятых.
def root_in(ch, lo, hi):
    return nearest((lo + hi) // 2, [n for n in range(lo, hi + 1) if (n - ch[0]) % 12 == 0])

def third_of(ch): return 3 if ch[1] in ('m', 'm7') else 4

def band(T, seed, insts, kit=0, sw=0.0, dvol=96, drev=22):
    mel, chords, bars, beats = parse(T); S = Score(T['bpm'], seed)
    for c, (prog, vol, pan, rev, cho) in insts.items(): S.setup(c, prog, vol, pan, rev, cho)
    S.setup(9, kit, dvol, 64, drev, 0)
    M = swing_mel(mel, sw) if sw else mel
    return S, M, chords[:bars], bars, beats, random.Random(seed)

def dr(S, t, pat, lvl=1.0, hum=True):
    """Такт ударных: {нота: [(доля, сила), …]}."""
    for n, hits in pat.items():
        for b, v in hits: S.note(9, t + b, 0.2, n, v * lvl, hum)

def hit(S, inst, t, d, notes, vel, spread=0.0, hum=True):
    for i, q in enumerate(notes): S.note(inst, t + i * spread, d, q, vel - i * 2, hum)

def line(S, inst, b0, M, dv, vel, leg=0.9, hum=True):
    for b, d, p in M: S.note(inst, b0 + b, d * leg, p + dv, vel, hum)

def harm(S, inst, b0, M, A, B, vel, dv=0, mn=3, mx=9, leg=0.9):
    for b, d, p in M: S.note(inst, b0 + b, d * leg, below(p + dv, A[min(int(b // B), len(A) - 1)], mn, mx), vel)

def cut(M, b0, b1): return [(b - b0, d, p) for b, d, p in M if b0 <= b < b1]

def fill(S, t, lvl=1.0, start=2.0, toms=(50, 48, 47, 45, 43, 41), hum=True):
    n = int(round((4 - start) * 4))
    for e in range(n): S.note(9, t + start + e * 0.25, 0.2, toms[min(len(toms) - 1, e * len(toms) // max(1, n))], (70 + e * 4) * lvl, hum)

def scale_solo(S, inst, b0, A, B, R, scale, lo, hi, vel, step=0.5, sw=0.0, rest=0.18):
    """Соло по ладу: волной вверх-вниз, длинные ноты на сильных долях, паузы на вдох."""
    k0 = A[0][0]; P = [n for n in range(lo, hi + 1) if (n - k0) % 12 in scale]; i = len(P) // 2; up = True
    for k in range(len(A)):
        e = 0.0
        while e < B - 1e-6:
            d = step * (2 if R.random() < 0.25 and e % 1 == 0 else 1)
            if R.random() < rest and e % 1 != 0: e += step; continue
            j = R.choice((1, 1, 1, 2)); i = i + j if up else i - j
            if i >= len(P) - 1: i = len(P) - 1; up = False
            if i <= 0: i = 0; up = True
            if R.random() < 0.15: up = not up
            tt = b0 + k * B + e + (sw if abs(e % 1 - 0.5) < 1e-6 else 0)
            S.note(inst, tt, d * 0.9, P[i], vel + (8 if e % 1 == 0 else 0)); e += d

def gaps(M, B, bar, a=2.0, b=4.0):
    """В такте bar мелодия молчит на долях [a, b)?"""
    t0, t1 = bar * B + a, bar * B + b
    return not any(x < t1 - 1e-6 and x + d * 0.95 > t0 + 1e-6 for x, d, _ in M)

# ---------- твист, 1961: тенор-саксофон и орган, гитара «в долю», бас восьмыми ----------
def twist(T, seed=71):
    TS, ORG, GTR, PNO, BASS, GLD = 0, 1, 2, 3, 4, 5
    S, M, A, bars, B, R = band(T, seed, {TS: (66, 104, 56, 30, 6), ORG: (17, 84, 78, 30, 14), GTR: (27, 84, 88, 26, 10), PNO: (0, 80, 46, 24, 0), BASS: (33, 106, 64, 16, 0), GLD: (27, 86, 36, 44, 16)})
    def rhythm(b0, chs, lvl, org=False, stop=False):
        for k, ch in enumerate(chs):
            t = b0 + k * B; r = root_in(ch, 36, 47); th = third_of(ch)
            if stop:
                hit(S, GTR, t, 0.3, voicing(ch, 52, 67, 4, 60), 92 * lvl, 0.01); S.note(BASS, t, 0.4, r, 98 * lvl); dr(S, t, {36: [(0, 96)], 49: [(0, 60)], 38: [(3, 70), (3.5, 80)]}, lvl); continue
            for e, iv in enumerate((0, 0, th, th, 7, 7, 9, 7)): S.note(BASS, t + e * 0.5, 0.42, r + iv, (90 if e % 2 == 0 else 78) * lvl)
            for at in (1, 3): hit(S, GTR, t + at, 0.22, voicing(ch, 55, 67, 3, 61), 84 * lvl, 0.008)
            for e in range(8): hit(S, PNO, t + e * 0.5, 0.25, voicing(ch, 62, 76, 3, 69), (44 if e % 2 == 0 else 34) * lvl)
            if org: hit(S, ORG, t, B * 0.96, voicing(ch, 57, 69, 3, 63), 40 * lvl)
            dr(S, t, {42: [(e * 0.5, 48 if e % 2 == 0 else 36) for e in range(8)], 36: [(0, 88), (2, 84), (2.5, 56)], 38: [(1, 92), (3, 94), (3.5, 54)]}, lvl)
            if k % 4 == 3: dr(S, t, {45: [(3, 70), (3.25, 66)], 41: [(3.5, 76), (3.75, 80)]}, lvl)
    t = 0.0
    dr(S, t, {38: [(e * 0.5, 60 + e * 4) for e in range(8)]}); rhythm(t + B, A[:1] * 3, 0.92); t += 4 * B
    line(S, TS, t, M, -12, 94); rhythm(t, A, 1.0); t += bars * B
    line(S, TS, t, M, -12, 98); line(S, ORG, t, M, 0, 62); rhythm(t, A, 1.04); t += bars * B
    scale_solo(S, ORG, t, A, B, R, (0, 3, 4, 7, 9, 10), 67, 86, 78); rhythm(t, A, 1.0)
    for k, ch in enumerate(A): hit(S, TS, t + k * B, B * 0.9, voicing(ch, 53, 62, 1, 58), 54)
    t += bars * B
    rhythm(t, A[:4], 1.0, stop=True); rhythm(t + 4 * B, A[4:], 1.06, org=True); line(S, TS, t, M, -12, 100); line(S, GLD, t + 4 * B, cut(M, 4 * B, bars * B), 0, 66); t += bars * B
    line(S, TS, t, M, -12, 102); line(S, GLD, t, M, 0, 68); rhythm(t, A, 1.1, org=True); S.note(9, t, 0.8, 49, 76); t += bars * B
    tonic = A[0]; r = root_in(tonic, 36, 47)
    for at in (0, 0.5, 1):
        hit(S, GTR, t + at, 0.25, [r + 12, r + 19, r + 24], 94); S.note(BASS, t + at, 0.3, r, 96); S.note(9, t + at, 0.2, 38, 98)
    hit(S, PNO, t + 2, 3, [r + 12] + voicing((tonic[0], 'D'), 60, 76, 4, 67), 92); S.note(BASS, t + 2, 3, r, 98); hit(S, ORG, t + 2, 3, voicing((tonic[0], 'D'), 57, 72, 4), 60)
    S.note(TS, t + 2, 3, r + 22, 86); dr(S, t + 2, {49: [(0, 92)], 36: [(0, 98)]})
    return S

# ---------- босса-нова, 1963: флейта, вибрафон, гитара с нейлоновыми струнами, контрабас ----------
def bossa(T, seed=73):
    FL, VIB, GTR, BASS, STR, GL = 0, 1, 2, 3, 4, 5
    S, M, A, bars, B, R = band(T, seed, {FL: (73, 96, 54, 46, 8), VIB: (11, 88, 80, 44, 10), GTR: (24, 96, 44, 34, 6), BASS: (32, 86, 64, 18, 0), STR: (49, 70, 70, 56, 10), GL: (24, 104, 86, 38, 6)}, dvol=78)
    def rhythm(b0, chs, lvl, k0=0):
        for k, ch in enumerate(chs):
            t = b0 + k * B; r = root_in(ch, 33, 44); f = r + 7 if r + 7 <= 45 else r - 5; odd = (k + k0) % 2 == 0
            for at, d, q in ((0, 1.4, r), (1.5, 0.42, r), (2, 1.4, f), (3.5, 0.42, f)): S.note(BASS, t + at, d, q, 82 * lvl)
            for at in ((0, 1.5, 3) if odd else (0.5, 2, 3.5)): hit(S, GTR, t + at, 0.7, voicing(ch, 55, 68, 3, 62), 58 * lvl, 0.012)
            S.note(GTR, t, 0.9, r + 12, 50 * lvl); S.note(GTR, t + 2, 0.9, f + 12, 44 * lvl)
            dr(S, t, {42: [(e * 0.5, 30 if e % 2 == 0 else 22) for e in range(8)], 37: [(a, 52) for a in ((0, 1.5, 3) if odd else (1, 2.5))], 36: [(0, 38), (1.5, 24), (2, 34), (3.5, 22)]}, lvl)
    t = 0.0
    rhythm(t, A[:4], 0.9); t += 4 * B
    line(S, FL, t, M, 0, 80, 0.95); rhythm(t, A, 1.0); t += bars * B
    line(S, VIB, t, M, 0, 82, 1.0); rhythm(t, A, 1.0)
    for k, ch in enumerate(A): hit(S, STR, t + k * B, B * 0.98, voicing(ch, 60, 74, 3, 67), 34)
    t += bars * B
    h = bars // 2
    line(S, GL, t, cut(M, 0, h * B), -12, 86, 0.95); rhythm(t, A[:h], 0.95)
    line(S, FL, t + h * B, cut(M, h * B, bars * B), 0, 84, 0.95); harm(S, VIB, t + h * B, cut(M, h * B, bars * B), A[h:], B, 64, 0, 3, 9, 1.0); rhythm(t + h * B, A[h:], 1.02, h)
    for k, ch in enumerate(A[h:]): hit(S, STR, t + (h + k) * B, B * 0.98, voicing(ch, 60, 74, 3, 67), 38)
    t += bars * B
    tonic = A[0]; r = root_in(tonic, 33, 44); S.tempo_at(t, T['bpm'] * 0.8)
    for i, q in enumerate([r + 12] + voicing(tonic, 55, 74, 5, 64)): S.note(GTR, t + i * 0.16, 4, q, 64)
    S.note(BASS, t, 4, r, 80); hit(S, VIB, t + 1, 3.5, voicing(tonic, 65, 81, 3, 72), 60, 0.2); S.note(FL, t + 1, 3.2, nearest(79, tones(tonic, 72, 86)), 62); hit(S, STR, t, 4.5, voicing(tonic, 58, 72, 3), 36)
    return S

# ---------- бит, 1965: две гитары, бас-гитара, барабаны, губная гармоника ----------
def beat(T, seed=79):
    LG, V2, RG, BASS, HRM = 0, 1, 2, 3, 4
    S, M, A, bars, B, R = band(T, seed, {LG: (27, 100, 48, 34, 14), V2: (27, 88, 82, 34, 14), RG: (25, 84, 30, 26, 8), BASS: (33, 106, 64, 16, 0), HRM: (22, 84, 70, 40, 8)})
    def rhythm(b0, chs, lvl, tamb=False):
        for k, ch in enumerate(chs):
            t = b0 + k * B; r = root_in(ch, 33, 44); f = r + 7 if r + 7 <= 47 else r - 5
            for e in range(8): hit(S, RG, t + e * 0.5, 0.4, voicing(ch, 52, 67, 4, 60) if e % 2 == 0 else voicing(ch, 57, 69, 3, 64), (64 if e in (2, 6) else 54 if e % 2 == 0 else 40) * lvl, 0.012)
            for at, d, q in ((0, 0.9, r), (1, 0.9, r), (2, 0.9, f), (3, 0.45, f), (3.5, 0.42, r)): S.note(BASS, t + at, d, q, 86 * lvl)
            pat = {42: [(e * 0.5, 50 if e % 2 == 0 else 38) for e in range(8)], 36: [(0, 90), (2, 86), (2.5, 62)], 38: [(1, 92), (3, 94)]}
            if tamb: pat[54] = [(1, 52), (3, 56)]
            dr(S, t, pat, lvl)
            if k % 8 == 7: dr(S, t, {38: [(3.25, 64), (3.5, 74), (3.75, 84)]}, lvl)
    t = 0.0
    line(S, HRM, t, cut(M, 0, 4 * B), 0, 84); rhythm(t, A[:4], 0.94); t += 4 * B
    line(S, LG, t, M, 0, 90); rhythm(t, A, 1.0); S.note(9, t, 0.8, 49, 70); t += bars * B
    line(S, LG, t, M, 0, 92); harm(S, V2, t, M, A, B, 74, 0, 3, 5); rhythm(t, A, 1.04, True); t += bars * B
    h = bars // 2
    line(S, HRM, t, cut(M, h * B, bars * B), 0, 88); rhythm(t, A[h:], 1.0, True); t += (bars - h) * B
    line(S, LG, t, M, 0, 96); harm(S, V2, t, M, A, B, 78, 0, 3, 5); line(S, HRM, t + h * B, cut(M, h * B, bars * B), 0, 48); rhythm(t, A, 1.1, True); S.note(9, t, 0.8, 49, 78); t += bars * B
    tonic = (A[0][0], 'M6'); r = root_in(tonic, 33, 44)
    hit(S, RG, t, 4, voicing(tonic, 52, 69, 5, 60), 86, 0.03); hit(S, LG, t + 0.1, 4, voicing(tonic, 64, 79, 3, 71), 70, 0.04); S.note(BASS, t, 4, r, 96); dr(S, t, {49: [(0, 90)], 36: [(0, 96)], 38: [(0, 80)]})
    return S

# ---------- соул, 1967: тенор-саксофон, медная группа отвечает, бас «поёт», бубен ----------
def soul(T, seed=83):
    TS, BR, TP, ORG, GTR, BASS, PNO = 0, 1, 2, 3, 4, 5, 6
    S, M, A, bars, B, R = band(T, seed, {TS: (66, 104, 56, 32, 6), BR: (61, 92, 78, 34, 8), TP: (56, 84, 70, 34, 6), ORG: (16, 76, 40, 30, 16), GTR: (27, 82, 88, 24, 8), BASS: (33, 110, 64, 14, 0), PNO: (0, 78, 50, 24, 0)})
    def rhythm(b0, chs, lvl, full=True, claps=False):
        for k, ch in enumerate(chs):
            t = b0 + k * B; r = root_in(ch, 33, 44); six = 10 if ch[1] in ('m', 'm7', 'D') else 9
            for at, d, iv, v in ((0, 0.9, 0, 94), (1.5, 0.4, 0, 72), (2, 0.42, 7, 82), (2.5, 0.42, six, 72), (3, 0.42, 7, 78), (3.5, 0.4, 12 if k % 2 else 5, 66)): S.note(BASS, t + at, d, r + iv, v * lvl)
            hit(S, ORG, t, B * 0.96, voicing(ch, 55, 67, 3, 61), 40 * lvl)
            if full:
                for at in (1, 3): hit(S, GTR, t + at, 0.2, voicing(ch, 60, 72, 3, 66), 80 * lvl, 0.008)
                for a in range(B): hit(S, PNO, t + a, 0.4, voicing(ch, 57, 72, 3, 64), 40 * lvl)
            pat = {42: [(e * 0.5, 46 if e % 2 == 0 else 34) for e in range(8)], 36: [(0, 92), (2, 84), (2.5, 60)], 38: [(1, 94), (3, 96)], 54: [(1, 58), (3, 60), (1.5, 30), (3.5, 30)]}
            if claps: pat[39] = [(1, 70), (3, 72)]
            dr(S, t, pat, lvl)
            if k % 8 == 7: dr(S, t, {38: [(3.5, 70), (3.75, 82)]}, lvl)
    def answers(b0, lvl):
        for k, ch in enumerate(A):
            if gaps(M, B, k):
                for at, d in ((2.5, 0.22), (3, 0.5)): hit(S, BR, b0 + k * B + at, d, voicing(ch, 60, 76, 3, 68), 86 * lvl)
    t = 0.0
    for k in range(4):
        for at, d in ((0, 0.3), (1.5, 0.3), (2.5, 0.8)): hit(S, BR, t + k * B + at, d, voicing(A[0], 60, 76, 3, 68), 82)
    rhythm(t, A[:1] * 4, 0.94); t += 4 * B
    line(S, TS, t, M, -12, 94); answers(t, 0.9); rhythm(t, A, 1.0); t += bars * B
    line(S, TS, t, M, -12, 98); line(S, TP, t, M, 0, 66); answers(t, 1.0); rhythm(t, A, 1.05); t += bars * B
    h = bars // 2
    rhythm(t, A[:h], 0.96, full=False, claps=True); scale_solo(S, TS, t, A[:h], B, R, (0, 2, 4, 7, 9), 55, 72, 84, 0.5, 0.0, 0.3); t += h * B
    line(S, TS, t, M, -12, 102); line(S, TP, t, M, 0, 72); harm(S, BR, t, M, A, B, 60, 0, 3, 7); answers(t, 1.05); rhythm(t, A, 1.1, True, True); S.note(9, t, 0.8, 49, 80); t += bars * B
    tonic = A[0]; r = root_in(tonic, 33, 44)
    for at in (0, 0.75, 1.5): hit(S, BR, t + at, 0.3, voicing(tonic, 60, 76, 3, 68), 92); S.note(BASS, t + at, 0.3, r, 96); S.note(9, t + at, 0.2, 38, 96)
    hit(S, BR, t + 2.5, 3.2, voicing(tonic, 58, 77, 4, 68), 90); S.note(TS, t + 2.5, 3.2, nearest(60, tones(tonic, 55, 67)), 86); S.note(BASS, t + 2.5, 3.2, r, 98); hit(S, ORG, t + 2.5, 3.2, voicing(tonic, 55, 70, 4), 56); dr(S, t + 2.5, {49: [(0, 92)], 36: [(0, 98)]})
    return S

# ---------- хард-рок, 1972: две гитары с перегрузом квинтами, соло, орган ----------
def hard(T, seed=89):
    LD, RG, RG2, BASS, ORG, LD2 = 0, 1, 2, 3, 4, 5
    S, M, A, bars, B, R = band(T, seed, {LD: (29, 100, 60, 36, 12), RG: (30, 78, 24, 22, 4), RG2: (30, 78, 104, 22, 4), BASS: (34, 98, 64, 12, 0), ORG: (18, 70, 64, 30, 20), LD2: (29, 88, 74, 36, 12)}, kit=16, dvol=100)
    def rhythm(b0, chs, lvl, org=False, drums=True):
        for k, ch in enumerate(chs):
            t = b0 + k * B; r = root_in(ch, 40, 51)
            for e in range(8):
                v = (92 if e in (0, 3, 6) else 68) * lvl
                for g in (RG, RG2): hit(S, g, t + e * 0.5, 0.44 if e in (0, 3, 6) else 0.3, [r, r + 7, r + 12], v)
                S.note(BASS, t + e * 0.5, 0.42, r - 12, (90 if e % 2 == 0 else 76) * lvl)
            if org: hit(S, ORG, t, B * 0.96, voicing(ch, 55, 67, 3, 60), 46 * lvl)
            if drums:
                dr(S, t, {42: [(e * 0.5, 58 if e % 2 == 0 else 44) for e in range(8)], 36: [(0, 104), (1.5, 70), (2, 96), (2.5, 78)], 38: [(1, 104), (3, 106)]}, lvl)
                if k % 4 == 0: S.note(9, t, 0.8, 49, 84 * lvl)
                if k % 4 == 3: fill(S, t, lvl, 3.0)
    t = 0.0
    rhythm(t, A[:1] * 2, 0.9, drums=False); dr(S, t + B, {36: [(a, 80 + a * 6) for a in range(4)]}); rhythm(t + 2 * B, A[:1] * 2, 1.0); t += 4 * B
    line(S, LD, t, M, 0, 96, 0.94); rhythm(t, A, 1.0); t += bars * B
    line(S, LD, t, M, 0, 98, 0.94); harm(S, LD2, t, M, A, B, 80, 0, 3, 5, 0.94); rhythm(t, A, 1.04, True); t += bars * B
    scale_solo(S, LD, t, A, B, R, (0, 3, 5, 7, 10), 64, 83, 92, 0.5, 0.0, 0.14); rhythm(t, A, 1.0, True); t += bars * B
    line(S, LD, t, M, 0, 102, 0.94); harm(S, LD2, t, M, A, B, 84, 0, 3, 5, 0.94); rhythm(t, A, 1.1, True); t += bars * B
    tonic = A[0]; r = root_in(tonic, 40, 51)
    for g in (RG, RG2):
        for e in range(16): hit(S, g, t + e * 0.25, 0.22, [r, r + 7, r + 12], 80 + e)
    for e in range(16): S.note(9, t + e * 0.25, 0.2, 38 if e % 2 == 0 else 45, 70 + e * 2)
    S.note(BASS, t, 8, r - 12, 100); S.note(LD, t, 8, r + 24, 96); hit(S, ORG, t, 8, voicing(tonic, 55, 70, 4), 60)
    for g in (RG, RG2): hit(S, g, t + 4, 4.5, [r, r + 7, r + 12, r + 19], 100)
    dr(S, t + 4, {49: [(0, 100)], 57: [(0, 90)], 36: [(0, 110)]})
    return S

# ---------- ВИА, 1975: флейта, электроорган, гитары, струнные ----------
def via(T, seed=97):
    FL, ORG, GTR, LG, BASS, STR = 0, 1, 2, 3, 4, 5
    S, M, A, bars, B, R = band(T, seed, {FL: (73, 96, 54, 44, 8), ORG: (16, 82, 80, 36, 22), GTR: (27, 80, 34, 26, 10), LG: (27, 98, 70, 36, 14), BASS: (33, 104, 64, 16, 0), STR: (48, 74, 60, 52, 8)}, dvol=88)
    def rhythm(b0, chs, lvl, strs=False):
        for k, ch in enumerate(chs):
            t = b0 + k * B; r = root_in(ch, 33, 44)
            for at, iv in ((0, 0), (1, 7), (2, 12), (3, 7)): S.note(BASS, t + at, 0.85, r + iv, (88 if at == 0 else 76) * lvl)
            for e in range(8): hit(S, GTR, t + e * 0.5, 0.3, voicing(ch, 55, 69, 3, 62), (36 if e % 2 == 0 else 58) * lvl, 0.01)
            hit(S, ORG, t, B * 0.96, voicing(ch, 57, 69, 3, 63), 36 * lvl)
            if strs: hit(S, STR, t, B * 0.98, voicing(ch, 62, 77, 3, 70), 40 * lvl)
            dr(S, t, {42: [(e * 0.5, 44 if e % 2 == 0 else 34) for e in range(8)], 36: [(0, 84), (2, 80), (2.5, 54)], 38: [(1, 82), (3, 84)], 54: [(1, 40), (3, 42)]}, lvl)
            if k % 8 == 7: dr(S, t, {45: [(3, 66), (3.5, 72)], 38: [(3.25, 60), (3.75, 76)]}, lvl)
    t = 0.0
    line(S, ORG, t, cut(M, (bars - 4) * B, bars * B), 0, 78); rhythm(t, A[-4:], 0.92); t += 4 * B
    line(S, LG, t, M, 0, 88); rhythm(t, A, 1.0); t += bars * B
    line(S, FL, t, M, 0, 84, 0.95); harm(S, ORG, t, M, A, B, 60, 0, 3, 7); rhythm(t, A, 1.03); t += bars * B
    h = bars // 2
    line(S, ORG, t, cut(M, 0, h * B), 0, 84); rhythm(t, A[:h], 1.0, True); t += h * B
    line(S, FL, t, M, 0, 88, 0.95); line(S, LG, t, M, -12, 70); rhythm(t, A, 1.08, True); S.note(9, t, 0.8, 49, 70); t += bars * B
    tonic = A[0]; r = root_in(tonic, 33, 44)
    hit(S, GTR, t, 4, voicing(tonic, 52, 69, 5, 60), 76, 0.03); hit(S, ORG, t, 4, voicing(tonic, 57, 72, 4), 56); hit(S, STR, t, 4.4, voicing(tonic, 60, 79, 4), 48); S.note(BASS, t, 4, r, 92); S.note(FL, t, 3.6, nearest(76, tones(tonic, 70, 84)), 70); dr(S, t, {49: [(0, 80)], 36: [(0, 90)]})
    return S

# ---------- диско, 1977: струнные в октаву, бас октавами, «бочка» на каждую долю ----------
def disco(T, seed=101):
    STR, STR2, BR, EP, GTR, BASS, CLV = 0, 1, 2, 3, 4, 5, 6
    S, M, A, bars, B, R = band(T, seed, {STR: (48, 100, 50, 50, 10), STR2: (48, 86, 78, 50, 10), BR: (61, 86, 70, 30, 6), EP: (4, 84, 40, 28, 20), GTR: (28, 80, 92, 20, 6), BASS: (33, 110, 64, 12, 0), CLV: (7, 72, 28, 20, 6)})
    def rhythm(b0, chs, lvl, parts='gebd', k0=0):
        for k, ch in enumerate(chs):
            t = b0 + k * B; r = root_in(ch, 33, 44); nxt = chs[k + 1] if k + 1 < len(chs) else A[0]
            if 'b' in parts:
                for e in range(8):
                    q = r if e % 2 == 0 else r + 12
                    if (k + k0) % 4 == 3 and e >= 6: q = root_in(nxt, 33, 44) + (-2 if e == 6 else -1)
                    S.note(BASS, t + e * 0.5, 0.4, q, (94 if e % 2 == 0 else 80) * lvl)
            if 'g' in parts:
                for at in (0.5, 0.75, 1.5, 1.75, 2.5, 2.75, 3.5, 3.75): hit(S, GTR, t + at, 0.1, voicing(ch, 62, 74, 3, 68), 46 * lvl)
            if 'e' in parts:
                for at, d in ((0, 0.9), (1.5, 0.4), (2.5, 1.2)): hit(S, EP, t + at, d, voicing(ch, 55, 70, 4, 62), 54 * lvl)
            if 'c' in parts:
                for at in (0, 0.75, 1.5, 2, 2.75, 3.5): S.note(CLV, t + at, 0.2, r + 24 + (0 if at in (0, 2) else 7 if at in (0.75, 2.75) else 10 if ch[1] != 'M6' else 9), 60 * lvl)
            if 'd' in parts:
                pat = {36: [(a, 98) for a in range(4)], 38: [(1, 86), (3, 88)], 39: [(1, 56), (3, 58)], 42: [(a, 44) for a in range(4)] + [(a + 0.25, 24) for a in range(4)] + [(a + 0.75, 26) for a in range(4)], 46: [(a + 0.5, 58) for a in range(4)]}
                dr(S, t, pat, lvl)
                if (k + k0) % 8 == 7: dr(S, t, {38: [(3.5, 70), (3.75, 84)]}, lvl)
    def hits(b0, lvl):
        for k, ch in enumerate(A):
            if k % 2 == 1: hit(S, BR, b0 + k * B + 3.5, 0.45, voicing(ch, 62, 77, 3, 70), 88 * lvl)
            if k % 4 == 0: hit(S, BR, b0 + k * B, 0.3, voicing(ch, 62, 77, 3, 70), 84 * lvl)
    t = 0.0
    dr(S, t, {36: [(a, 96) for a in range(4)]}); dr(S, t + B, {36: [(a, 96) for a in range(4)], 46: [(a + 0.5, 56) for a in range(4)], 39: [(1, 56), (3, 58)]}); rhythm(t + 2 * B, A[:1] * 2, 0.96); t += 4 * B
    line(S, STR, t, M, 0, 86, 0.98); line(S, STR2, t, M, -12, 70, 0.98); rhythm(t, A, 1.0); S.note(9, t, 0.8, 49, 70); t += bars * B
    line(S, STR, t, M, 0, 90, 0.98); line(S, STR2, t, M, -12, 74, 0.98); hits(t, 1.0); rhythm(t, A, 1.04, 'gebdc'); t += bars * B
    h = bars // 2
    rhythm(t, A[:h], 1.0, 'bdc')
    for k, ch in enumerate(A[:h]):
        for q in voicing(ch, 60, 76, 3, 67): S.note(STR2, t + k * B, B * 0.98, q, 36 + k * 3)
    t += h * B
    line(S, STR, t, M, 0, 94, 0.98); line(S, STR2, t, M, -12, 78, 0.98); line(S, BR, t, [(b, d, p) for b, d, p in M if b % B == 0], -12, 70, 0.6); hits(t, 1.05); rhythm(t, A, 1.08, 'gebdc'); S.note(9, t, 0.8, 49, 80); t += bars * B
    tonic = A[0]; r = root_in(tonic, 33, 44)
    rhythm(t, [tonic] * 2, 1.05, 'gebdc', 4); hit(S, STR, t, 2 * B, voicing(tonic, 69, 84, 3, 76), 70); t += 2 * B
    hit(S, STR, t, 3, voicing(tonic, 64, 84, 4, 74), 88); hit(S, BR, t, 0.5, voicing(tonic, 62, 77, 3, 70), 96); S.note(BASS, t, 2.5, r, 100); hit(S, EP, t, 3, voicing(tonic, 55, 70, 4), 70); dr(S, t, {36: [(0, 104)], 49: [(0, 92)], 39: [(0, 70)]})
    return S

# ---------- тема автогонок, 1982: трубы и медь, литавры, рок-группа; последний куплет — на тон выше ----------
def theme(T, seed=103):
    TP, BR, SBR, STR, GTR, BASS, TIMP = 0, 1, 2, 3, 4, 5, 6
    S, M, A, bars, B, R = band(T, seed, {TP: (56, 100, 56, 40, 6), BR: (61, 96, 74, 40, 8), SBR: (62, 78, 40, 34, 14), STR: (48, 84, 64, 52, 10), GTR: (30, 64, 96, 20, 4), BASS: (34, 106, 64, 12, 0), TIMP: (47, 96, 30, 50, 0)}, kit=16)
    def rhythm(b0, chs, lvl, k0=0):
        for k, ch in enumerate(chs):
            t = b0 + k * B; r = root_in(ch, 36, 47)
            for e in range(8): S.note(BASS, t + e * 0.5, 0.42, r - 12 + (12 if e == 7 else 0), (90 if e % 2 == 0 else 76) * lvl)
            for at, d in ((0, 2.3), (2.5, 1.4)): hit(S, GTR, t + at, d, [r, r + 7, r + 12], 72 * lvl)
            hit(S, STR, t, B * 0.98, voicing(ch, 60, 76, 3, 68), 48 * lvl)
            dr(S, t, {51: [(e * 0.5, 50 if e % 2 == 0 else 38) for e in range(8)], 36: [(0, 100), (2, 92), (2.5, 70)], 38: [(1, 98), (3, 100)]}, lvl)
            if (k + k0) % 4 == 0: S.note(9, t, 0.8, 49, 80 * lvl); S.note(TIMP, t, 1.5, r, 80 * lvl)
            if (k + k0) % 8 == 7: fill(S, t, lvl, 2.0)
    t = 0.0
    for k, ch in enumerate([A[0], A[0], A[3], A[3]]):
        for at, d in ((0, 0.3), (0.5, 0.3), (1, 0.8), (2, 1.8)):
            hit(S, BR, t + k * B + at, d, voicing(ch, 60, 76, 3, 68), 90); hit(S, SBR, t + k * B + at, d, voicing(ch, 55, 67, 3, 60), 64)
        S.note(TIMP, t + k * B, 0.9, root_in(ch, 41, 52), 84); S.note(TIMP, t + k * B + 2, 1.8, root_in(ch, 41, 52), 78)
    for e in range(8): S.note(9, t + 3 * B + 2 + e * 0.25, 0.2, 38, 60 + e * 5)
    t += 4 * B
    line(S, TP, t, M, -12, 94); rhythm(t, A, 1.0); t += bars * B
    line(S, TP, t, M, -12, 96); harm(S, BR, t, M, A, B, 76, -12, 3, 7); line(S, STR, t, M, 0, 60, 0.96); rhythm(t, A, 1.04); t += bars * B
    # перебивка: барабаны и литавры, медь тянет доминанту — и на тон выше
    dom = ((A[0][0] + 9) % 12, 'D'); up = lambda ch: tr_ch(ch, 2); A2 = [up(c) for c in A]
    for k in range(2):
        dr(S, t + k * B, {36: [(a, 96) for a in range(4)], 38: [(a + 0.5, 70 + a * 6) for a in range(4)]}); hit(S, BR, t + k * B, B * 0.96, voicing(dom, 60, 76, 3, 68), 70 + k * 14); S.note(TIMP, t + k * B, 3.8, root_in(dom, 41, 52), 80)
    fill(S, t + B, 1.0, 2.0); t += 2 * B
    line(S, TP, t, M, -10, 100); harm(S, BR, t, [(b, d, p + 2) for b, d, p in M], A2, B, 80, -12, 3, 7); line(S, SBR, t, M, 2, 54); line(S, STR, t, M, 2, 62, 0.96); rhythm(t, A2, 1.1); t += bars * B
    tonic = A2[0]; r = root_in(tonic, 36, 47)
    for at in (0, 0.5, 1):
        hit(S, BR, t + at, 0.3, voicing(tonic, 60, 77, 3, 68), 96); S.note(9, t + at, 0.2, 38, 100); S.note(BASS, t + at, 0.3, r - 12, 98)
    hit(S, BR, t + 2, 4, voicing(tonic, 58, 77, 4, 68), 98); S.note(TP, t + 2, 4, nearest(72, tones(tonic, 67, 77)), 98); hit(S, STR, t + 2, 4.4, voicing(tonic, 60, 84, 4, 74), 70); hit(S, GTR, t + 2, 4, [r, r + 7, r + 12], 84); S.note(BASS, t + 2, 4, r - 12, 100)
    for e in range(16): S.note(TIMP, t + 2 + e * 0.25, 0.3, root_in(tonic, 41, 52), 60 + e * 3)
    dr(S, t + 2, {49: [(0, 100)], 57: [(0, 86)], 36: [(0, 108)]})
    return S

# ---------- синти-поп, 1984: соло-синтезатор, арпеджио, синтезаторный бас, ритм-машина ----------
def synth(T, seed=107):
    LD, ARP, PAD, SB, BELL, STR = 0, 1, 2, 3, 4, 5
    S, M, A, bars, B, R = band(T, seed, {LD: (81, 88, 60, 40, 24), ARP: (80, 58, 100, 30, 10), PAD: (89, 84, 40, 56, 30), SB: (38, 98, 64, 8, 0), BELL: (5, 80, 30, 44, 24), STR: (50, 80, 84, 52, 24)}, kit=24, drev=30)
    def rhythm(b0, chs, lvl, parts='apbd', four=False):
        for k, ch in enumerate(chs):
            t = b0 + k * B; r = root_in(ch, 36, 47); V = voicing(ch, 60, 79, 4, 69)
            if 'b' in parts:
                for e, iv in enumerate((0, 0, 12, 0, 0, 12, 0, 7)): S.note(SB, t + e * 0.5, 0.38, r + iv, 96 * lvl, False)
            if 'a' in parts:
                for e in range(16): S.note(ARP, t + e * 0.25, 0.2, V[(0, 1, 2, 1, 3, 2, 1, 2)[e % 8] % len(V)], (50 if e % 4 == 0 else 38) * lvl, False)
            if 'p' in parts: hit(S, PAD, t, B * 0.99, voicing(ch, 52, 67, 4, 60), 52 * lvl)
            if 'd' in parts:
                pat = {36: [(a, 104) for a in range(4)] if four else [(0, 106), (2, 100), (2.5, 72)], 38: [(1, 104), (3, 106)], 42: [(e * 0.25, (44, 24, 34, 24)[e % 4]) for e in range(16)]}
                if four: pat[39] = [(1, 66), (3, 68)]
                dr(S, t, pat, lvl, False)
                if k % 8 == 7: fill(S, t, lvl, 2.0, (50, 48, 47, 45, 43, 41), False)
    t = 0.0
    rhythm(t, A[:1] * 2, 0.95, 'ap'); rhythm(t + 2 * B, A[:1] * 2, 0.98, 'apbd'); t += 4 * B
    line(S, LD, t, M, 0, 90, 0.92); rhythm(t, A, 1.0); S.note(9, t, 0.8, 49, 70); t += bars * B
    line(S, LD, t, M, 0, 92, 0.92); line(S, BELL, t, [(b, d, fold(p + 12, 93)) for b, d, p in M], 0, 54); rhythm(t, A, 1.03)
    for k, ch in enumerate(A): hit(S, STR, t + k * B, B * 0.98, voicing(ch, 64, 79, 3, 72), 40)
    t += bars * B
    h = bars // 2
    line(S, BELL, t, cut(M, h * B, bars * B), 0, 76, 1.0); rhythm(t, A[h:], 0.95, 'ap'); dr(S, t + (bars - h - 2) * B, {36: [(a * 0.5, 70 + a * 3) for a in range(16)]}, 1.0, False); fill(S, t + (bars - h - 1) * B, 1.0, 2.0, (50, 48, 47, 45, 43, 41), False); t += (bars - h) * B
    line(S, LD, t, M, 0, 96, 0.92); line(S, BELL, t, [(b, d, fold(p + 12, 93)) for b, d, p in M], 0, 56); harm(S, STR, t, M, A, B, 52, 0, 3, 7, 1.0); rhythm(t, A, 1.08, 'apbd', True); S.note(9, t, 0.8, 49, 84); t += bars * B
    tonic = A[0]; r = root_in(tonic, 36, 47)
    hit(S, PAD, t, 6, voicing(tonic, 52, 72, 5, 62), 64); S.note(SB, t, 3, r, 100, False); S.note(LD, t, 4, nearest(74, tones(tonic, 69, 81)), 86); V = voicing(tonic, 60, 84, 5, 72)
    for e in range(12): S.note(ARP, t + e * 0.25, 0.3, V[e % len(V)], 50 - e * 2, False)
    dr(S, t, {36: [(0, 110)], 49: [(0, 90)], 38: [(0, 90)]}, 1.0, False)
    return S

# ---------- рок-баллада, 1987: электропиано, саксофон, потом гитара с перегрузом и струнные ----------
def pballad(T, seed=109):
    EP, STR, SAX, LG, BASS, PAD, AG = 0, 1, 2, 3, 4, 5, 6
    S, M, A, bars, B, R = band(T, seed, {EP: (4, 96, 44, 44, 30), STR: (49, 86, 80, 56, 10), SAX: (65, 100, 58, 46, 8), LG: (29, 96, 62, 48, 16), BASS: (33, 106, 64, 14, 0), PAD: (89, 70, 64, 56, 24), AG: (27, 72, 96, 40, 20)}, kit=16, drev=40)
    def rhythm(b0, chs, lvl, full=False, k0=0):
        for k, ch in enumerate(chs):
            t = b0 + k * B; r = root_in(ch, 33, 44); V = voicing(ch, 57, 74, 4, 65)
            for e, i in enumerate((0, 1, 2, 1, 3, 2, 1, 2)): S.note(EP, t + e * 0.5, 0.95, (r + 12) if e == 0 else V[i % len(V)], (60 if e % 2 == 0 else 48) * lvl)
            for at, d in ((0, 1.4), (1.5, 0.42), (2, 1.9)): S.note(BASS, t + at, d, r, 82 * lvl)
            if full or k >= len(chs) // 2: hit(S, STR, t, B * 0.99, voicing(ch, 57, 74, 4, 66), (56 if full else 40) * lvl)
            if full:
                hit(S, PAD, t, B * 0.99, voicing(ch, 52, 64, 3, 58), 44 * lvl)
                for e in range(8): S.note(AG, t + e * 0.5, 0.6, V[(e * 3) % len(V)] + 12, 40 * lvl)
                dr(S, t, {42: [(e * 0.5, 46 if e % 2 == 0 else 34) for e in range(8)], 36: [(0, 100), (1.5, 62), (2.5, 84)], 38: [(1, 104), (3, 108)]}, lvl)
                if (k + k0) % 4 == 3: fill(S, t, lvl, 3.0)
                if (k + k0) % 8 == 0: S.note(9, t, 0.8, 49, 80 * lvl)
            else:
                dr(S, t, {42: [(e * 0.5, 30 if e % 2 == 0 else 22) for e in range(8)], 36: [(0, 70), (2.5, 52)], 37: [(1, 54), (3, 56)]}, lvl)
    t = 0.0
    for k, ch in enumerate(A[:2]):
        r = root_in(ch, 33, 44); V = voicing(ch, 57, 74, 4, 65)
        for e, i in enumerate((0, 1, 2, 1, 3, 2, 1, 2)): S.note(EP, t + k * B + e * 0.5, 0.95, (r + 12) if e == 0 else V[i % len(V)], 56)
        S.note(BASS, t + k * B, 3.6, r, 70)
    t += 2 * B
    line(S, SAX, t, M, -12, 88, 0.96); rhythm(t, A, 1.0); fill(S, t + (bars - 1) * B, 1.0, 2.0); t += bars * B
    line(S, LG, t, M, 0, 98, 0.98); line(S, STR, t, M, 0, 50, 0.98); rhythm(t, A, 1.06, True); t += bars * B
    tonic = A[0]; r = root_in(tonic, 33, 44); S.tempo_at(t, T['bpm'] * 0.82)
    V = voicing(tonic, 57, 81, 6, 68)
    for i, q in enumerate([r + 12] + V): S.note(EP, t + i * 0.3, 6, q, 64)
    S.note(BASS, t, 6, r, 86); hit(S, STR, t, 6.4, voicing(tonic, 57, 79, 4, 67), 58); S.note(LG, t, 5, nearest(76, tones(tonic, 69, 81)), 84); dr(S, t, {49: [(0, 84)], 36: [(0, 96)]})
    return S

# ---------- танцевальная, 1993: «бочка» на каждую долю, бас в слабую долю, фортепиано «хаус» ----------
def dance(T, seed=113):
    LD, PNO, SB, PAD, HIT, CH = 0, 1, 2, 3, 4, 5
    S, M, A, bars, B, R = band(T, seed, {LD: (81, 84, 60, 40, 24), PNO: (1, 92, 36, 30, 8), SB: (39, 98, 64, 6, 0), PAD: (50, 82, 90, 54, 24), HIT: (55, 84, 64, 30, 0), CH: (52, 70, 50, 56, 16)}, kit=25, dvol=104, drev=24)
    def rhythm(b0, chs, lvl, parts='pbdk'):
        for k, ch in enumerate(chs):
            t = b0 + k * B; r = root_in(ch, 36, 47)
            if 'b' in parts:
                for a in range(4): S.note(SB, t + a + 0.5, 0.4, r, 100 * lvl, False)
                S.note(SB, t + 3.75, 0.2, r + 12, 80 * lvl, False)
            if 'p' in parts:
                for at in (0, 0.75, 1.5, 2.5, 3.25): hit(S, PNO, t + at, 0.3, voicing(ch, 60, 77, 4, 68), 80 * lvl, 0.0, False)
            if 's' in parts: hit(S, PAD, t, B * 0.99, voicing(ch, 55, 72, 4, 64), 46 * lvl)
            pat = {}
            if 'k' in parts: pat[36] = [(a, 102) for a in range(4)]
            if 'd' in parts: pat.update({39: [(1, 90), (3, 92)], 46: [(a + 0.5, 70) for a in range(4)], 42: [(a + 0.25, 30) for a in range(4)] + [(a + 0.75, 32) for a in range(4)]})
            dr(S, t, pat, lvl, False)
    t = 0.0
    rhythm(t, A[:2], 0.96, 'kd'); rhythm(t + 2 * B, A[2:4], 1.0, 'pbdk'); t += 4 * B
    line(S, LD, t, M, 0, 94, 0.9, False); rhythm(t, A, 1.0, 'pbdks'); S.note(9, t, 0.8, 49, 80, False); t += bars * B
    h = bars // 2
    rhythm(t, A[:h], 0.95, 'ps'); line(S, PNO, t, cut(M, 0, h * B), -12, 70, 0.9, False)
    for k, ch in enumerate(A[:h]): hit(S, CH, t + k * B, B * 0.99, voicing(ch, 60, 76, 3, 68), 44 + k * 2)
    for e in range(32): S.note(9, t + (h - 2) * B + e * 0.25, 0.15, 40, 44 + e * 2, False)
    t += h * B
    for rep in range(2):
        line(S, LD, t, M, 0, 96 + rep * 2, 0.9, False); rhythm(t, A, 1.04 + rep * 0.04, 'pbdks'); S.note(9, t, 0.8, 49, 86, False)
        for k, ch in enumerate(A):
            if k % 4 == 0: hit(S, HIT, t + k * B, 0.5, voicing(ch, 55, 72, 3, 62), 84 + rep * 6, 0.0, False)
            if rep: hit(S, CH, t + k * B, B * 0.99, voicing(ch, 60, 76, 3, 68), 52)
        t += bars * B
    tonic = A[0]; r = root_in(tonic, 36, 47)
    hit(S, HIT, t, 1.2, voicing(tonic, 55, 72, 3, 62), 100, 0.0, False); hit(S, PAD, t, 5, voicing(tonic, 55, 76, 5, 65), 60); S.note(SB, t, 2, r, 104, False); S.note(LD, t, 3, nearest(81, tones(tonic, 76, 88)), 84, False); dr(S, t, {36: [(0, 116)], 49: [(0, 96)], 39: [(0, 80)]}, 1.0, False)
    return S

# ---------- «ночная», 1996: труба с сурдиной, электропиано, медленный ломаный ритм ----------
def chill(T, seed=127):
    MT, EP, BASS, STR, VIB = 0, 1, 2, 3, 4
    S, M, A, bars, B, R = band(T, seed, {MT: (59, 100, 56, 52, 10), EP: (4, 94, 40, 46, 34), BASS: (35, 94, 64, 14, 0), STR: (49, 80, 84, 58, 12), VIB: (11, 84, 82, 50, 14)}, dvol=86, drev=30)
    def rhythm(b0, chs, lvl, strs=False):
        for k, ch in enumerate(chs):
            t = b0 + k * B; r = root_in(ch, 33, 44); nxt = chs[k + 1] if k + 1 < len(chs) else A[0]; rn = root_in(nxt, 33, 44)
            for at, d, q in ((0, 1.6, r), (2.5, 0.42, r), (3, 0.9, r + 7 if rn == r else (rn + 1 if rn < r else rn - 1))): S.note(BASS, t + at, d, q, 86 * lvl)
            V = voicing(ch, 53, 70, 4, 62); hit(S, EP, t, 2.2, V, 54 * lvl, 0.02); hit(S, EP, t + 2.5, 1.4, V, 44 * lvl, 0.02)
            if strs: hit(S, STR, t, B * 0.99, voicing(ch, 67, 82, 3, 74), 36 * lvl)
            dr(S, t, {42: [(e * 0.5, 46 if e % 2 == 0 else 32) for e in range(8)], 36: [(0, 84), (0.75, 40), (2.5, 72)], 38: [(1, 86), (3, 88), (1.75, 26), (3.75, 30)]}, lvl)
    t = 0.0
    rhythm(t, A[:2], 0.95); t += 2 * B
    line(S, MT, t, M, -12, 82, 0.96); rhythm(t, A, 1.0); t += bars * B
    h = bars // 2
    line(S, EP, t, cut(M, h * B, bars * B), 0, 70, 1.0); rhythm(t, A[h:], 0.96, True); t += (bars - h) * B
    line(S, VIB, t, cut(M, 0, h * B), 0, 74, 1.0); line(S, MT, t + h * B, cut(M, h * B, bars * B), -12, 86, 0.96); harm(S, VIB, t + h * B, cut(M, h * B, bars * B), A[h:], B, 56, 0, 3, 9, 1.0); rhythm(t, A, 1.03, True); t += bars * B
    tonic = A[0]; r = root_in(tonic, 33, 44); S.tempo_at(t, T['bpm'] * 0.85)
    hit(S, EP, t, 6, voicing(tonic, 53, 74, 5, 63), 60, 0.12); S.note(BASS, t, 6, r, 84); hit(S, STR, t, 6.4, voicing(tonic, 65, 82, 3, 74), 40); S.note(MT, t + 0.5, 4.5, nearest(69, tones(tonic, 62, 74)), 70); hit(S, VIB, t + 1, 5, voicing(tonic, 69, 86, 3, 77), 50, 0.25); dr(S, t, {49: [(0, 60)], 36: [(0, 84)]})
    return S

STYLE2000 = {'twist': twist, 'bossa': bossa, 'beat': beat, 'soul': soul, 'hard': hard, 'via': via, 'disco': disco, 'theme': theme, 'synth': synth, 'pballad': pballad, 'dance': dance, 'chill': chill}
META2000 = {'twist': ('twist', 'lively', 'ансамбль с саксофоном и органом'), 'bossa': ('bossa', 'calm', 'флейта, вибрафон и гитара'), 'beat': ('beat', 'lively', 'бит-квартет'), 'soul': ('soul', 'lively', 'соул-оркестр с медной группой'),
            'hard': ('hard', 'drama', 'рок-группа'), 'via': ('via', 'lively', 'вокально-инструментальный ансамбль'), 'disco': ('disco', 'lively', 'диско-оркестр со струнными'), 'theme': ('theme', 'triumph', 'медь, литавры и рок-группа'),
            'synth': ('synth', 'lively', 'синтезаторы и ритм-машина'), 'pballad': ('pballad', 'sad', 'саксофон, гитара и струнные'), 'dance': ('dance', 'lively', 'синтезаторы и ритм-машина'), 'chill': ('chill', 'calm', 'труба с сурдиной и электропиано')}
BAND2000 = {'twist': 'саксофон и орган', 'bossa': 'флейта и гитара', 'beat': 'бит-квартет', 'soul': 'соул-оркестр', 'hard': 'рок-группа', 'via': 'ВИА', 'disco': 'диско-оркестр', 'theme': 'медь и рок-группа', 'synth': 'синтезаторы', 'pballad': 'саксофон, гитара и струнные', 'dance': 'синтезаторы', 'chill': 'труба с сурдиной и электропиано'}


STYLE = {'march': march_band2, 'rag': piano_rag, 'waltz': waltz, 'tango': tango, 'jazz': jazz, 'cake': piano_cake, 'fox': fox, 'charl': charl, 'hymn': hymn, 'swing': swing, 'boogie': boogie, 'musette': musette, 'ballad': ballad, 'rock': rock}
META = {'avto': ('march', 'triumph', 'духовой оркестр'), 'aero': ('march', 'lively', 'духовой оркестр'), 'hymn_uk': ('hymn', 'triumph', 'духовой оркестр'), 'hymn_fr': ('hymn', 'triumph', 'духовой оркестр'), 'hymn_us': ('hymn', 'triumph', 'духовой оркестр'), 'pole': ('waltz', 'calm', 'салонный оркестр'), 'polka': ('march', 'lively', 'духовой оркестр'), 'vals_se': ('waltz', 'calm', 'салонный оркестр'), 'march_jp': ('march', 'lively', 'духовой оркестр'), 'reel': ('rag', 'lively', 'фортепиано'), 'valse': ('waltz', 'calm', 'салонный оркестр'), 'tango': ('tango', 'drama', 'оркестр танго'),
        'jazz': ('jazz', 'lively', 'джаз-бэнд'), 'cake': ('cake', 'lively', 'фортепиано и банджо'), 'fox': ('fox', 'calm', 'танцевальный оркестр'), 'charl': ('charl', 'lively', 'горячий джаз-оркестр'),
        'swing': ('swing', 'lively', 'биг-бэнд'), 'boogie': ('boogie', 'lively', 'фортепиано буги-вуги'), 'musette': ('musette', 'calm', 'оркестр мюзет'),
        'ballad': ('ballad', 'calm', 'танцевальный оркестр'), 'rock': ('rock', 'lively', 'рок-н-ролльный ансамбль'), 'march_su': ('march', 'triumph', 'духовой оркестр'),
        'vals_war': ('waltz', 'sad', 'салонный оркестр')}
STYLE.update(STYLE2000); META.update(META2000)
SF2_URLS = ['https://ftp.osuosl.org/pub/musescore/soundfont/MuseScore_General/MuseScore_General.sf2']

def sh(cmd):
    r = subprocess.run(cmd, stdout=subprocess.PIPE, stderr=subprocess.PIPE)
    if r.returncode != 0: raise RuntimeError(' '.join(cmd[:3]) + ': ' + r.stderr.decode()[-400:])
    return r.stdout.decode()

def soundfont(tmp):
    p = os.path.join(tmp, 'MuseScore_General.sf2')
    if not os.path.exists(p):
        for u in SF2_URLS:
            try:
                LOG('anthem: download', u)
                req = urllib.request.Request(u, headers={'User-Agent': 'AvtoimperiaBuild/1.0'})
                with urllib.request.urlopen(req, timeout=600) as r, open(p + '.part', 'wb') as f:
                    while True:
                        b = r.read(1 << 20)
                        if not b: break
                        f.write(b)
                os.replace(p + '.part', p); break
            except Exception as e: LOG('anthem: sf2 fail', repr(e)[:200])
    if os.path.exists(p) and os.path.getsize(p) > 50e6: return p, 'MuseScore General (S. Christian Collins, MIT)'
    return '/usr/share/sounds/sf2/FluidR3_GM.sf2', 'FluidR3_GM (Frank Wen, MIT)'

def run(media, log=print):
    global LOG; LOG = log
    tunes = json.load(open(os.path.join(HERE, 'own_tunes.json'), encoding='utf-8'))
    D = os.path.join(media, 'music', 'own'); tmp = os.path.join(os.environ.get('RUNNER_TEMP') or '/tmp', 'anthem'); os.makedirs(D, exist_ok=True); os.makedirs(tmp, exist_ok=True)  # шрифт тембров и wav — не в коммит
    sf2, sfname = soundfont(tmp); LOG('anthem: soundfont', sf2, sfname)
    idx = {}
    for tid, T in tunes.items():
        st, mood, band = META.get(tid, (T['sty'], 'lively', 'оркестр'))
        S = STYLE[st](T); mid = os.path.join(tmp, tid + '.mid'); wav = os.path.join(tmp, tid + '.wav'); out = os.path.join(D, 'own_' + tid + '.m4a')
        S.write(mid); open(os.path.join(D, 'own_' + tid + '.mid'), 'wb').write(open(mid, 'rb').read())
        # 0.38: марш — суше и тише (плац, а не зал: большая реверберация размазывала медь в «какофонию»); остальные пьесы — как были
        hall = ['-g', '0.5', '-C', '0', '-o', 'synth.reverb.room-size=0.62', '-o', 'synth.reverb.level=0.38'] if st == 'march' else ['-g', '0.52', '-C', '0', '-o', 'synth.reverb.room-size=0.72', '-o', 'synth.reverb.level=0.5'] if st == 'hymn' else ['-g', '0.55', '-C', '1', '-o', 'synth.reverb.room-size=0.84', '-o', 'synth.reverb.level=0.66']
        if st in STYLE2000: hall = ['-g', '0.55', '-C', '1', '-o', 'synth.reverb.room-size=0.5', '-o', 'synth.reverb.level=0.32']   # 0.75: студия, а не зал
        sh(['fluidsynth', '-ni', '-q', '-r', '44100', '-R', '1'] + hall + ['-o', 'synth.reverb.width=1.0', '-o', 'synth.reverb.damp=0.6', '-o', 'synth.polyphony=512', '-F', wav, sf2, mid])
        # ровная громкость (как у остальных записей) и мягкая «плёнка» зала; хвост реверберации не обрезать
        end = S.seconds(S.length())
        # 0.48: гимны и «мягкие» марши — верх ещё мягче (телефонный динамик свистит на 3–6 кГц)
        eq = 'highpass=f=35,equalizer=f=210:t=q:w=1.0:g=2.5,equalizer=f=2600:t=q:w=1.3:g=-5,treble=g=-7:f=5200,lowpass=f=9000' if not (st == 'hymn' or T.get('soft')) else 'highpass=f=40,equalizer=f=220:t=q:w=1.0:g=2.5,equalizer=f=2400:t=q:w=1.2:g=-6,equalizer=f=4200:t=q:w=1.4:g=-4,treble=g=-9:f=5000,lowpass=f=8000'
        if st in STYLE2000: eq = 'highpass=f=35,equalizer=f=2800:t=q:w=1.3:g=-3,treble=g=-4:f=6000,lowpass=f=11000'
        sh(['ffmpeg', '-y', '-loglevel', 'error', '-i', wav, '-t', '%.2f' % (end + 4.0), '-af', eq + ',loudnorm=I=-19:TP=-2:LRA=11,afade=t=out:st=%.2f:d=3' % (end + 1.0),
            '-c:a', 'aac', '-b:a', '112k', '-ar', '44100', out])
        dur = float(sh(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'default=nw=1:nk=1', out]).strip() or 0)
        idx['own_' + tid] = {'cap': T['name'] + ' (' + ({'reel': 'фортепиано', 'cake': 'фортепиано и банджо', 'avto': 'духовой оркестр', 'aero': 'духовой оркестр', 'polka': 'духовой оркестр', 'march_jp': 'духовой оркестр', 'march_su': 'духовой оркестр', 'swing': 'биг-бэнд', 'boogie': 'фортепиано', 'musette': 'аккордеон', 'ballad': 'тенор-саксофон и струнные', 'rock': 'ансамбль'}.get(tid, BAND2000.get(tid, 'духовой оркестр' if st == 'hymn' else 'оркестр'))) + ')', 'st': st, 'y': T['y'], 'mood': mood, 'd': round(dur, 1), 'lic': 'общественное достояние — народная мелодия, оркестровка для игры' if st == 'hymn' else 'CC0 — сочинено для игры',
                             'page': '', 'by': ('Гимн по нотам, ' if st == 'hymn' else 'Мелодия «Автоимперии», ') + band + ' (тембры ' + sfname.split(' (')[0] + ')'}
        if T.get('cue'): idx['own_' + tid]['cue'] = 1   # 0.48: гимн — только церемония, не плейлист граммофона
        LOG('anthem:', tid, st, round(dur, 1), 's', round(os.path.getsize(out) / 1024), 'KB')
    # короткие темы игры: фанфара и темы соперников (в плейлист не идут — пометка cue)
    jobs = [('fanfare', cue_fanfare), ('win', cue_win)] + [('duel_%s_%s' % (k, 'w' if w else 'l'), (lambda k=k, w=w: cue_duel(k, w))) for k in CUE_DUEL for w in (False, True)]
    for cid, fn in jobs:
        S, end = fn(); mid = os.path.join(tmp, 'cue_' + cid + '.mid'); wav = os.path.join(tmp, 'cue_' + cid + '.wav'); out = os.path.join(D, 'own_cue_' + cid + '.m4a')
        S.write(mid)
        sh(['fluidsynth', '-ni', '-q', '-g', '0.6', '-r', '44100', '-R', '1', '-C', '0', '-o', 'synth.reverb.room-size=0.6', '-o', 'synth.reverb.level=0.45',
            '-o', 'synth.reverb.width=0.8', '-o', 'synth.polyphony=256', '-F', wav, sf2, mid])
        sh(['ffmpeg', '-y', '-loglevel', 'error', '-i', wav, '-t', '%.2f' % (end + 1.6), '-af', 'highpass=f=40,treble=g=-3:f=5000,loudnorm=I=-16:TP=-1.5:LRA=9,afade=t=out:st=%.2f:d=0.6' % (end + 1.0),
            '-c:a', 'aac', '-b:a', '96k', '-ar', '44100', out])
        idx['own_cue_' + cid] = {'cue': 1, 'd': round(end + 1.6, 1), 'lic': 'CC0 — сочинено для игры', 'by': 'Тема «Автоимперии», оркестр (тембры ' + sfname.split(' (')[0] + ')'}
        LOG('anthem: cue', cid, round(end, 1), 's', round(os.path.getsize(out) / 1024), 'KB')
    json.dump(idx, open(os.path.join(D, 'index.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)

if __name__ == '__main__':
    import sys
    run(sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(os.path.dirname(HERE)), 'media'))


# ================= 0.80, блок 11: пьесы страны и десятилетия =================
# Стиль страны = прежняя оркестровка + подмена тембров (номера General MIDI): сякухати 77, кото 107, сямисэн 106, ситар 104,
# фидл (как эрху и шведская скрипка) 110, аккордеон и баян 21, фисгармония 20, гитары 24–25, скрипка 40.
STYLE80 = {
    'jp_fox': ('fox', {65: 77, 24: 107, 46: 107}), 'jp_ondo': ('cake', {56: 77, 71: 106, 105: 106}), 'jp_enka': ('ballad', {66: 77, 11: 107}),
    'jp_mambo': ('soul', {}), 'jp_kayo': ('via', {73: 77, 16: 107}), 'jp_gs': ('beat', {22: 17}), 'jp_citypop': ('chill', {59: 65, 35: 36}),
    'jp_jpop': ('dance', {}), 'uk_skiffle': ('rock', {66: 25}), 'fr_chanson': ('ballad', {66: 21, 11: 24}),
    'fr_manouche': ('swing', {56: 40, 57: 40, 65: 24, 66: 24, 67: 32}), 'de_schlager': ('cake', {56: 21, 105: 21}),
    'it_canzone': ('ballad', {66: 40, 11: 25}), 'it_tarant': ('cake', {56: 21, 71: 73, 105: 25}), 'it_sanremo': ('pballad', {65: 48, 29: 25}),
    'ru_romance': ('ballad', {66: 21, 11: 24}), 'ru_estrada': ('fox', {65: 21, 66: 21}), 'ru_waltz': ('waltz', {73: 21}),
    'se_hambo': ('musette', {21: 110, 105: 21}), 'se_dansband': ('twist', {}), 'cz_polka': ('cake', {105: 21}),
    'kr_trot': ('fox', {24: 107, 46: 107}), 'cn_shidai': ('fox', {65: 110, 46: 107}), 'cn_folk': ('ballad', {66: 110, 11: 107}),
    'kr_waltz': ('waltz', {73: 107, 71: 77}), 'in_filmi': ('ballad', {66: 104, 0: 20, 11: 104}), 'in_ghazal': ('ballad', {66: 20, 11: 104}), 'in_disco': ('disco', {7: 104}),
}
BAND80 = {'jp_fox': 'танцевальный оркестр с сякухати и кото', 'jp_ondo': 'сямисэн, сякухати и духовые', 'jp_enka': 'сякухати, кото и струнные',
          'jp_mambo': 'оркестр мамбо', 'jp_kayo': 'эстрадный ансамбль с сякухати и кото', 'jp_gs': 'бит-группа', 'jp_citypop': 'саксофон, электропиано и бас',
          'jp_jpop': 'синтезаторы', 'uk_skiffle': 'скиффл-группа', 'fr_chanson': 'аккордеон и гитара', 'fr_manouche': 'скрипка и гитары',
          'de_schlager': 'аккордеон и духовые', 'it_canzone': 'скрипка, гитара и струнные', 'it_tarant': 'аккордеон, флейта и гитара',
          'it_sanremo': 'оркестр и гитара', 'ru_romance': 'баян и гитара', 'ru_estrada': 'эстрадный оркестр с баяном', 'ru_waltz': 'оркестр с баяном',
          'se_hambo': 'скрипки и гармоника', 'se_dansband': 'данс-бэнд', 'cz_polka': 'духовой оркестр с аккордеоном', 'kr_trot': 'оркестр с каягымом',
          'cn_shidai': 'оркестр с эрху и гучжэном', 'cn_folk': 'эрху, гучжэн и струнные', 'in_filmi': 'ситар, фисгармония и струнные',
          'in_ghazal': 'фисгармония и ситар', 'kr_waltz': 'оркестр с каягымом и тэгымом', 'in_disco': 'диско-оркестр с ситаром'}

def era_chain(y):
    """звук записи своего десятилетия — без треска: только полоса и мягкость старой записи"""
    if y < 1930: return 'highpass=f=110,lowpass=f=6500,'
    if y < 1946: return 'highpass=f=80,lowpass=f=8000,'
    if y < 1960: return 'highpass=f=50,lowpass=f=10500,'
    return ''

# бас для телефона: из баса до 160 Гц — обертоны 180–600 Гц (динамик телефона ниже 200 Гц почти не играет)
BASS_EXC = 'asplit=2[a][b];[b]lowpass=f=160,asoftclip=type=tanh:param=3,highpass=f=180,lowpass=f=600,volume=0.55[h];[a][h]amix=inputs=2:normalize=0'

def render80(tunes_path, out_dir, log=print, published=()):
    global OVR, LOG; LOG = log
    tunes = json.load(open(tunes_path, encoding='utf-8'))
    tmp = os.path.join(os.environ.get('RUNNER_TEMP') or '/tmp', 'anthem80'); os.makedirs(tmp, exist_ok=True); os.makedirs(out_dir, exist_ok=True)
    sf2, sfname = soundfont(tmp); LOG('anthem80: soundfont', sf2, sfname)
    idxp = os.path.join(out_dir, 'index.json'); idx = json.load(open(idxp, encoding='utf-8')) if os.path.exists(idxp) else {}
    for tid, T in tunes.items():
        key = json.dumps([T['mel'], T['ch'], T['bpm'], T['sty'], 'r2'])
        out = os.path.join(out_dir, tid + '.m4a')
        if idx.get(tid, {}).get('key') == key and (os.path.exists(out) or (tid + '.m4a') in published): continue
        base, ovr = STYLE80.get(T['sty'], (T['sty'], {}))
        OVR = dict(ovr)
        try:
            S = STYLE[base](T)
        finally:
            pass
        mid = os.path.join(tmp, tid + '.mid'); wav = os.path.join(tmp, tid + '.wav'); S.write(mid); OVR = {}
        hall = ['-g', '0.55', '-C', '1', '-o', 'synth.reverb.room-size=0.6', '-o', 'synth.reverb.level=0.4']
        sh(['fluidsynth', '-ni', '-q', '-r', '44100', '-R', '1'] + hall + ['-o', 'synth.reverb.width=1.0', '-o', 'synth.reverb.damp=0.6', '-o', 'synth.polyphony=512', '-F', wav, sf2, mid])
        end = S.seconds(S.length())
        eq = 'highpass=f=35,equalizer=f=2700:t=q:w=1.3:g=-4,' + ('treble=g=-5:f=5500,lowpass=f=11000,' if T['y'] < 1950 else 'equalizer=f=4500:t=q:w=1.0:g=1.5,')
        af = BASS_EXC + ',' + eq + era_chain(T['y']) + 'loudnorm=I=-18:TP=-2.5:LRA=11,afade=t=out:st=%.2f:d=3' % (end + 1.0)
        sh(['ffmpeg', '-y', '-loglevel', 'error', '-i', wav, '-t', '%.2f' % (end + 4.0), '-filter_complex', af, '-c:a', 'aac', '-b:a', '112k', '-ar', '44100', out])
        dur = float(sh(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'default=nw=1:nk=1', out]).strip() or 0)
        idx[tid] = {'key': key, 'cap': T['name'] + ' (' + BAND80.get(T['sty'], BAND2000.get(T['sty'], 'оркестр')) + ')', 'st': T.get('st') or base, 'y': T['y'], 'mood': T.get('mood', 'lively'),
                    'c': T.get('c', ''), 'd': round(dur, 1), 'lic': 'CC0 — сочинено для игры', 'page': '',
                    'by': ('Народная мелодия, ' if T.get('kind') == 'orch' else 'Мелодия «Автоимперии», ') + BAND80.get(T['sty'], 'оркестр') + ' (тембры ' + sfname.split(' (')[0] + ')', 'size': os.path.getsize(out),
                    'kind': T.get('kind', 'own'), 'src': T.get('src', '')}
        if T.get('kind') == 'orch': idx[tid]['lic'] = 'мелодия — общественное достояние; оркестровка — CC0, сделана для игры'
        LOG('anthem80:', tid, T['sty'], round(dur, 1), 's', round(os.path.getsize(out) / 1024), 'KB')
        json.dump(idx, open(idxp, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    return idx
