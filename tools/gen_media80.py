#!/usr/bin/env python3
"""0.80, медиа-сессия: исследования помощников (research/0.80/media/) → данные игры.

  clips/<герой>.json   → game/src/js/25y2-clip80-data.js   (погружение-клип, ТЗ 8.21)
  reels/<событие>.json → game/src/js/24n2-reels80-data.js  (кинохроника 1957–1999, ТЗ 4.18)
  films/<герой>.json + films/fx.json → game/src/js/25r-saga80-heroes.js (свои фильмы Таты, Жао Биня, Ламборгини, Чона; ТЗ 8.41)

Правило 0.80: фраза без источника в игру не идёт — такие кадры выбрасываются и попадают в отчёт research/0.80/media/gen-report.md.
Все источники кадров — research/0.80/media/sources.tsv (вид, ролик, кадр, текст, адреса).
Запуск: python3 tools/gen_media80.py"""
import glob, json, os, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MED = os.path.join(ROOT, 'research', '0.80', 'media')
JS = os.path.join(ROOT, 'game', 'src', 'js')
REPORT, SRC_ROWS, PHOTOS = [], [], {}

def J(x):
    return json.dumps(x, ensure_ascii=False, separators=(',', ':'))

def clean(t):
    t = re.sub(r'\s+', ' ', str(t or '')).strip()
    return t.replace('{', '(').replace('}', ')')

PICK = {}
for _p in glob.glob(os.path.join(MED, 'img-pick*.json')):
    try: PICK.update(json.load(open(_p, encoding='utf-8')))
    except Exception as _e: print('img-pick', _p, _e)

CHECK = {}
for _p in glob.glob(os.path.join(MED, 'img-check*.json')):
    try: CHECK.update(json.load(open(_p, encoding='utf-8')))
    except Exception as _e: print('img-check', _p, _e)

def img(x, where):
    f = x.get('img')
    if isinstance(f, str) and f.startswith('wiki:') and (CHECK.get(f) or {}).get('ok') is False:
        REPORT.append(f'{where}: «{f}» — главное фото статьи не подходит ({(CHECK.get(f) or {}).get("why", "")}), убран'); f = None
    f = f or PICK.get(clean(x.get('say') or x.get('line') or ''))
    if not f or not isinstance(f, str): return None
    if f.startswith('wiki:'): return f[5:]   # главная иллюстрация статьи Википедии (как у прежних кадров)
    f = re.sub(r'^(File|Файл):', '', f.strip()).replace('_', ' ')
    if re.search(r'logo|coat[_ ]of[_ ]arms|flag[_ ]of|\.svg$', f, re.I):
        REPORT.append(f'{where}: кадр «{f}» — логотип, флаг или схема, убран'); return None
    PHOTOS[f] = f
    return 'c80:' + f

def srcs(x):
    s = x.get('src') or []
    if isinstance(s, str): s = [s]
    return [u for u in s if isinstance(u, str) and u.startswith('http')]

def keep(x, kind, rid, n, text, lim=None):
    """фраза идёт в игру, если у неё есть источник; длинная — с пометкой в отчёте"""
    S = srcs(x)
    if not text: return False
    if not S and not x.get('alt'):
        REPORT.append(f'{kind} {rid}, кадр {n}: нет источника — убран: «{text[:80]}»'); return False
    if lim and len(text) > lim: REPORT.append(f'{kind} {rid}, кадр {n}: {len(text)} знаков (предел {lim})')
    SRC_ROWS.append([kind, rid, str(n), text, ' '.join(S)])
    return True

# ---------- клипы ----------
def gen_clips():
    out = {}
    for p in sorted(glob.glob(os.path.join(MED, 'clips', '*.json'))):
        try: d = json.load(open(p, encoding='utf-8'))
        except Exception as e: REPORT.append(f'клип {p}: не читается ({e})'); continue
        h = d.get('hero') or os.path.basename(p)[:-5]; P = d.get('parts') or {}; R = {}; n = 0
        for part in ('situation', 'who', 'challenge'):
            L = []
            for x in P.get(part) or []:
                n += 1; t = clean(x.get('say'))
                if keep(x, 'клип', h, n, t, 110): L.append({'say': t, 'img': img(x, f'клип {h}')})
            R[part] = L
        L = []
        for x in P.get('paths') or []:
            n += 1; t = clean(x.get('say')); tt = clean(x.get('t'))
            if tt and keep(x, 'клип', h, n, t, 110): L.append({'t': tt, 'say': t, 'img': img(x, f'клип {h}'), 'hist': bool(x.get('hist'))})
        R['paths'] = L
        A = P.get('ambition'); R['ambition'] = None
        if isinstance(A, list): A = A[0] if A else None
        if A:
            n += 1
            if A.get('line'):
                t = clean(A.get('line'))
                if A.get('orig') and keep(A, 'клип', h, n, t, 200):
                    R['ambition'] = {'who': clean(A.get('who')), 'line': t, 'when': clean(A.get('when')), 'img': img(A, f'клип {h}')}
                elif not A.get('orig'): REPORT.append(f'клип {h}: цитата без подлинника — убрана')
            elif A.get('say'):
                t = clean(A.get('say'))
                if keep(A, 'клип', h, n, t, 110): R['ambition'] = {'say': t, 'img': img(A, f'клип {h}')}
        frames = sum(len(R[k]) for k in ('situation', 'who', 'challenge', 'paths')) + (1 if R['ambition'] else 0)
        if frames < 8: REPORT.append(f'клип {h}: всего {frames} кадров (нужно 11–15)')
        out[h] = {'y': d.get('y'), 'm': d.get('m'), 'parts': R}
    body = '/* Сгенерировано tools/gen_media80.py из research/0.80/media/clips/*.json — не править руками (источники — research/0.80/media/sources.tsv) */\n'
    body += 'Object.assign(CLIP80,' + J(out) + ');\n'
    open(os.path.join(JS, '25y2-clip80-data.js'), 'w', encoding='utf-8').write(body)
    return len(out)

# ---------- кинохроника ----------
def gen_reels():
    out, worlds = {}, []
    for p in sorted(glob.glob(os.path.join(MED, 'reels', '*.json'))):
        rid = os.path.basename(p)[:-5]
        if rid == 'world-events': continue
        try: d = json.load(open(p, encoding='utf-8'))
        except Exception as e: REPORT.append(f'ролик {p}: не читается ({e})'); continue
        rid = d.get('id') or rid; SH = []; n = 0
        T = d.get('title') or {}
        SH.append({'c': clean(T.get('c') or d.get('t')), 's': clean(T.get('s'))})
        for x in d.get('sh') or []:
            n += 1
            if x.get('plant'):
                if x.get('say'): d['plant'] = {'say': x.get('say')}
                continue
            t = clean(x.get('say'))
            Qx = x.get('quote') or {}
            if Qx.get('orig') and Qx.get('line') and x.get('c') is not None and not x.get('img') and keep(x, 'хроника', rid, n, t, 260):
                # титр-кадр с настоящей цитатой: сначала фраза диктора, потом карточка цитаты (q, who)
                o = {'c': clean(x.get('c')), 's': clean(x.get('s')), 'say': t}; SH.append(o)
                qt = clean(Qx.get('line')); SRC_ROWS.append(['хроника', rid, str(n) + 'q', qt, ' '.join(srcs(Qx) or srcs(x))])
                SH.append({'q': qt, 'who': clean(Qx.get('who')) + (', ' + clean(Qx.get('when')) if Qx.get('when') else ''), 'say': qt}); continue
            if x.get('c') is not None and not x.get('img'):
                o = {'c': clean(x.get('c')), 's': clean(x.get('s'))}
                t = clean(x.get('say'))
                if t:
                    if not keep(x, 'хроника', rid, n, t, 260): continue
                    o['say'] = t
                SH.append(o); continue
            t = clean(x.get('say'))
            if not keep(x, 'хроника', rid, n, t, 260): continue
            o = {'say': t}
            k = img(x, f'хроника {rid}')
            if k: o['i'] = k
            else: o['c'] = clean(x.get('cap') or ''); o['s'] = ''
            if x.get('cap'): o['cap'] = clean(x.get('cap'))
            SH.append(o)
        pl = d.get('plant') or {}
        if pl.get('say'): SH.append({'plant': 1, 'say': clean(pl.get('say'))})
        if len(SH) < 5: REPORT.append(f'ролик {rid}: {len(SH)} кадров — мало')
        out['w:' + rid] = {'t': clean(d.get('t')), 'y': d.get('y'), 'm80': 1, 'sh': SH}
        worlds.append(rid)
    body = '/* Сгенерировано tools/gen_media80.py из research/0.80/media/reels/*.json — не править руками (источники — research/0.80/media/sources.tsv) */\n'
    body += 'Object.assign(REELS,' + J(out) + ');\n'
    body += 'if(typeof WORLD!==\'undefined\')' + J(worlds) + '.forEach(id=>{const W=WORLD.find(w=>w.id===id);if(W&&REELS[\'w:\'+id]&&!W.reel)W.reel=\'w:\'+id;});\n'
    open(os.path.join(JS, '24n2-reels80-data.js'), 'w', encoding='utf-8').write(body)
    return len(out)

# ---------- фильмы ----------
def gen_films():
    fxp = os.path.join(MED, 'films', 'fx.json')
    FX = json.load(open(fxp, encoding='utf-8')) if os.path.exists(fxp) else {}
    out = {}
    for p in sorted(glob.glob(os.path.join(MED, 'films', '*.json'))):
        h = os.path.basename(p)[:-5]
        if h == 'fx': continue
        try: d = json.load(open(p, encoding='utf-8'))
        except Exception as e: REPORT.append(f'фильм {p}: не читается ({e})'); continue
        h = d.get('hero') or h; L = []
        for ch in d.get('chapters') or []:
            cid = ch.get('id'); SC = []; n = 0
            for x in ch.get('sc') or []:
                n += 1
                if x.get('line'):
                    t = clean(x.get('line'))
                    if not x.get('orig'): REPORT.append(f'фильм {cid}, кадр {n}: цитата без подлинника — убрана'); continue
                    if keep(x, 'фильм', cid, n, t, 260): SC.append({'who': clean(x.get('who')), 'line': t, 'img': img(x, f'фильм {cid}')})
                else:
                    t = clean(x.get('say'))
                    if keep(x, 'фильм', cid, n, t, 260): SC.append({'say': t, 'img': img(x, f'фильм {cid}')})
            for o in SC:
                if not o.get('img'): o.pop('img', None)
            fx = FX.get(cid)
            O = []
            for i, o in enumerate(ch.get('o') or []):
                res = clean(o.get('res'))
                if o.get('hist') and not srcs(o): REPORT.append(f'фильм {cid}: исторический выбор без источника')
                f = (fx[i] if fx and i < len(fx) else None)
                if f is None: REPORT.append(f'фильм {cid}: у выбора {i + 1} нет последствий (films/fx.json)'); f = {'rep': 1}
                O.append({'t': clean(o.get('t')), 'fx': f, 'res': res})
            if len(SC) < 3: REPORT.append(f'фильм {cid}: {len(SC)} кадра — глава убрана'); continue
            c = {'id': cid, 't': clean(ch.get('t')), 'y': ch.get('y'), 'when': ch.get('when') or ('y:%s' % ch.get('y')), 'sc': SC, 'q': clean(ch.get('q')), 'o': O}
            if isinstance(c['when'], str) and ',' in c['when']: c['when'] = [w.strip() for w in c['when'].split(',')]
            L.append(c)
        if L: out[h] = L
    body = '/* ================= 0.80, медиа-сессия (ТЗ 8.41, п. 1–3; 8.48, п. 1 и 3): СВОИ ФИЛЬМЫ ТАТЫ, ЖАО БИНЯ, ЛАМБОРГИНИ И ЧОНА =================\n'
    body += '   Сгенерировано tools/gen_media80.py: тексты и кадры — research/0.80/media/films/<герой>.json (помощники на Sonnet, у каждой фразы адрес;\n'
    body += '   сверка — основной чат медиа-сессии), последствия выборов — research/0.80/media/films/fx.json. Не править руками. */\n'
    for h, L in out.items(): body += f'SAGA.{h}=' + J(L) + ';\n'
    open(os.path.join(JS, '25r-saga80-heroes.js'), 'w', encoding='utf-8').write(body)
    return {h: len(L) for h, L in out.items()}

if __name__ == '__main__':
    nc = gen_clips(); nr = gen_reels(); nf = gen_films()
    ph = '/* Сгенерировано tools/gen_media80.py — кадры 0.80 (файлы Wikimedia Commons) */\nObject.assign(MEDIA80_PHOTO,' + J(dict(sorted(PHOTOS.items()))) + ');\n'
    open(os.path.join(JS, '24n3-media80-photos.js'), 'w', encoding='utf-8').write(ph)
    with open(os.path.join(MED, 'sources.tsv'), 'w', encoding='utf-8') as f:
        f.write('вид\tролик\tкадр\tтекст\tисточники\n')
        for r in SRC_ROWS: f.write('\t'.join(x.replace('\t', ' ') for x in r) + '\n')
    with open(os.path.join(MED, 'gen-report.md'), 'w', encoding='utf-8') as f:
        f.write(f'# Сведение медиа 0.80\n\nКлипов: {nc}; роликов кинохроники: {nr}; фильмов: {nf}; кадров Commons: {len(PHOTOS)}; фраз с источником: {len(SRC_ROWS)}.\n\n')
        f.write('\n'.join('- ' + r for r in REPORT) + '\n')
    print('клипы', nc, 'ролики', nr, 'фильмы', nf, 'кадры', len(PHOTOS), 'фраз', len(SRC_ROWS), 'замечаний', len(REPORT))
