#!/usr/bin/env python3
"""Сборка «Автоимперии»: src/* -> единый HTML для артефакта, Android и iPhone (PWA).
Фото-текстуры гонок (game/tex, Poly Haven, CC0) упаковываются в tex/tex.js: цвет (с затенением щелей)
и «данные» (нормаль XY + шероховатость) для каждого материала, небо и атлас листвы."""
import os, glob, sys, json, base64, subprocess
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
TEX = os.path.join(HERE, 'tex')
PACK = os.path.join(TEX, 'pack')
def rd(p): return open(os.path.join(HERE, p), encoding='utf-8').read()

def manifest():
    """Манифест Poly Haven (обновляет сборка «Текстуры») + свои материалы (game/tex/extra.json: луг из фото-травинок)."""
    man = json.load(open(os.path.join(TEX, 'manifest.json'), encoding='utf-8'))
    ex = os.path.join(TEX, 'extra.json')
    if os.path.exists(ex):
        for k, v in json.load(open(ex, encoding='utf-8')).get('mat', {}).items(): man['mat'][k] = v
    return man

def pack_textures():
    """Цвет × затенение (AO) и «данные» (нормаль XY + шероховатость) — по одной картинке на слой массива текстур."""
    try:
        from PIL import Image, ImageChops
    except Exception:
        print('PIL нет — беру готовые game/tex/pack'); return
    man = manifest()
    os.makedirs(PACK, exist_ok=True)
    for slot, m in man['mat'].items():
        if not m: continue
        c, n, r = [os.path.join(TEX, slot + s) for s in ('_c.jpg', '_n.jpg', '_r.jpg')]
        oa, od = os.path.join(PACK, slot + '_a.jpg'), os.path.join(PACK, slot + '_d.jpg')
        src = [p for p in (c, n, r) if os.path.exists(p)]
        if os.path.exists(oa) and os.path.exists(od) and all(os.path.getmtime(oa) >= os.path.getmtime(p) for p in src): continue
        col = Image.open(c).convert('RGB'); S = col.size
        if os.path.exists(r):
            arm = Image.open(r).convert('RGB').resize(S); ao, rough, _ = arm.split()
        else:
            ao, rough = Image.new('L', S, 255), Image.new('L', S, 205)
        ao = ao.point(lambda v: int(255 * (0.35 + 0.65 * v / 255)))
        a = ImageChops.multiply(col, Image.merge('RGB', (ao, ao, ao)))
        a.save(oa, 'JPEG', quality=88, optimize=True)
        if os.path.exists(n):
            nr, ng, _ = Image.open(n).convert('RGB').resize(S).split()
        else:
            nr, ng = Image.new('L', S, 128), Image.new('L', S, 128)
        Image.merge('RGB', (nr, ng, rough)).save(od, 'JPEG', quality=90, optimize=True, subsampling=0)
        print('pack', slot)

def tex_js():
    man = manifest()
    img, lay = {}, []
    def put(key, path):
        with open(path, 'rb') as f: img[key] = 'data:image/jpeg;base64,' + base64.b64encode(f.read()).decode('ascii')
    for slot, m in man['mat'].items():
        a, d = os.path.join(PACK, slot + '_a.jpg'), os.path.join(PACK, slot + '_d.jpg')
        if not m or not os.path.exists(a) or not os.path.exists(d): continue
        put(slot + '_a', a); put(slot + '_d', d)
        lay.append({'k': slot, 'm': m.get('m', 2.5), 'id': m.get('id', '')})
    sky = {}
    for mood, s in man.get('sky', {}).items():
        p = os.path.join(TEX, 'sky_' + mood + '.jpg')
        if os.path.exists(p): put('sky_' + mood, p); sky[mood] = {'sun': s['sun'], 'hz': s['hz'], 'ze': s['ze'], 'id': s['id']}
    for k in ('foliage_c', 'foliage_a'):
        p = os.path.join(TEX, k + '.jpg')
        if os.path.exists(p): put(k, p)
    data = {'lay': lay, 'sky': sky, 'lic': man.get('license', ''), 'img': img}
    js = '/* Фото-текстуры гонок: Poly Haven (polyhaven.com), CC0 1.0 — общественное достояние */\nwindow.TEX_DATA=' + json.dumps(data, ensure_ascii=False, separators=(',', ':')) + ';\n'
    for d in (os.path.join(HERE, 'dist', 'tex'), os.path.join(ROOT, 'docs', 'tex'), os.path.join(ROOT, 'app', 'src', 'main', 'assets', 'tex')):
        os.makedirs(d, exist_ok=True)
        p = os.path.join(d, 'tex.js')
        if not os.path.exists(p) or open(p, encoding='utf-8').read() != js:
            open(p, 'w', encoding='utf-8').write(js)
    print('tex.js', round(len(js) / 1e6, 2), 'MB,', len(lay), 'materials,', len(sky), 'skies')

def lang_conf():
    """0.88 (88.9): game/i18n/config.json — {"enabled": true}: выбор языка виден игроку и рядом с русской страницей лежит английская (en.html)."""
    p = os.path.join(HERE, 'i18n', 'config.json')
    return json.load(open(p, encoding='utf-8')) if os.path.exists(p) else {}

# в шапке русской страницы, пока выбран английский, — сразу переход на en.html, до разбора 20 МБ скрипта
LANG_HEAD = "<script>window.LANG88='ru';try{if(localStorage.getItem('avt-lang88')==='en'&&!/[?&]ru\\b/.test(location.search))location.replace('en.html'+location.hash);}catch(e){}</script>\n"

def build_en(pseudo=False, strict=False):
    """Английская страница: tools/i18n/build.js (node) собирает скрипт — та же игра с метками происхождения строк и словарём.
    Кладётся рядом с русской (docs/en.html, assets/en.html): все относительные пути, сохранения и кэш — общие."""
    os.makedirs(os.path.join(HERE, 'dist'), exist_ok=True)
    js = os.path.join(HERE, 'dist', 'game-en.js')
    parts = {'head': rd('src/head.html'), 'body': rd('src/body.html'), 'ah': rd('wrap/android_head.html'), 'at': rd('wrap/android_tail.html'), 'dh': rd('wrap/docs_head.html'), 'dt': rd('wrap/docs_tail.html')}
    json.dump(parts, open(js + '.page.json', 'w', encoding='utf-8'), ensure_ascii=False)
    subprocess.run(['node', '--max-old-space-size=2500', os.path.join(ROOT, 'tools/i18n/build.js'), js, '--page'] + (['--pseudo'] if pseudo else []) + (['--strict'] if strict else []), check=True)
    P = json.load(open(js + '.page.json', encoding='utf-8')); os.remove(js + '.page.json')
    page = "<script>window.LANG88='en';</script>\n" + P['head'] + '<style>\n' + rd('src/style.css') + '</style>\n' + P['body'] + '<script>\n' + open(js, encoding='utf-8').read() + '</script>\n'
    open(os.path.join(HERE, 'dist/avtoimperia-en.html'), 'w', encoding='utf-8').write(page)
    open(os.path.join(ROOT, 'app/src/main/assets/en.html'), 'w', encoding='utf-8').write(P['ah'] + page + P['at'])
    open(os.path.join(ROOT, 'docs/en.html'), 'w', encoding='utf-8').write(P['dh'] + page + P['dt'])
    print('built en', len(page), 'chars')

def build():
    js = '\n'.join(open(f, encoding='utf-8').read() for f in sorted(glob.glob(os.path.join(HERE, 'src/js/*.js'))))
    page = rd('src/head.html') + '<style>\n' + rd('src/style.css') + '</style>\n' + rd('src/body.html') + '<script>\n' + js + '</script>\n'
    if lang_conf().get('enabled') or '--lang-ui' in sys.argv: page = LANG_HEAD + page   # 0.88 (88.9)
    os.makedirs(os.path.join(HERE, 'dist'), exist_ok=True)
    open(os.path.join(HERE, 'dist/avtoimperia.html'), 'w', encoding='utf-8').write(page)
    open(os.path.join(HERE, 'dist/game.js'), 'w', encoding='utf-8').write(js)
    open(os.path.join(ROOT, 'app/src/main/assets/index.html'), 'w', encoding='utf-8').write(rd('wrap/android_head.html') + page + rd('wrap/android_tail.html'))
    open(os.path.join(ROOT, 'docs/index.html'), 'w', encoding='utf-8').write(rd('wrap/docs_head.html') + page + rd('wrap/docs_tail.html'))
    print('built', len(page), 'bytes')
    # 0.72 (замечание независимого аудита): ключ кеша service worker — от версии игры. Раньше он стоял «v52» с версии 0.52:
    # текстуры и звуки отдаются из кеша первыми, и без смены ключа обновлённые файлы могли не дойти до игрока.
    try:
        import re
        ver = re.search(r"GAME_VER='([^']*)'", rd('src/js/32-menu.js')).group(1)
        swp = os.path.join(ROOT, 'docs/sw.js'); sw = open(swp, encoding='utf-8').read()
        sw2 = re.sub(r"^const CACHE='[^']*';", "const CACHE='avtoimperia-v%s';" % re.sub(r'[^0-9A-Za-z]', '', ver), sw, count=1, flags=re.M)
        if sw2 != sw: open(swp, 'w', encoding='utf-8').write(sw2)
    except Exception as e:
        print('sw cache key not updated:', e)
    if os.path.exists(os.path.join(TEX, 'manifest.json')):
        pack_textures(); tex_js()
    media_links()

def media_links():
    """Живые инструменты, кинохроника и голос лежат в docs/ (их забирает tools/sync_media.py из ветки media).
    Для проверки из game/dist — ссылки на них; в APK их копирует сборка на GitHub."""
    for d in ('samples', 'film', 'voice', 'terrain'):
        src = os.path.join(ROOT, 'docs', d); dst = os.path.join(HERE, 'dist', d)
        if not os.path.isdir(src) or os.path.lexists(dst): continue
        try: os.symlink(src, dst)
        except Exception as e: print('link', d, e)
    # 0.89 (89.18): щиты достижений — только своя папка (docs/img целиком подключать нельзя: проверки из dist рассчитаны на игру без фото)
    src = os.path.join(ROOT, 'docs', 'img', 'shield'); dst = os.path.join(HERE, 'dist', 'img', 'shield')
    if os.path.isdir(src) and not os.path.lexists(dst):
        os.makedirs(os.path.dirname(dst), exist_ok=True)
        try: os.symlink(src, dst)
        except Exception as e: print('link', 'shield', e)
if __name__ == '__main__':
    # python3 game/build.py                — русская (и английская, если game/i18n/config.json её включает)
    # python3 game/build.py --lang en      — только английская: docs/en.html и assets/en.html; --pseudo — метки вместо перевода; --strict — без перевода не собирать
    # python3 game/build.py --lang-ui      — русская с выбором языка (проверка до включения)
    a = sys.argv[1:]
    if '--lang' in a and a[a.index('--lang') + 1:][:1] == ['en']: build_en('--pseudo' in a, '--strict' in a)
    else:
        build()
        if lang_conf().get('enabled'): build_en(strict=True)
