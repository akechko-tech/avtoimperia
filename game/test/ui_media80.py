# 0.80, медиа-сессия, в браузере: погружение-клип (8.21) — кадры с подписью, части, пауза, выбор пути, амбиция; свой фильм героя (8.41);
# кинохроника 1956–1999 (4.18); голос с первого кадра — титр ждёт список записей (8.48, п. 1). Снимки — в папку.
#   python3 game/test/ui_media80.py [папка для снимков]
from playwright.sync_api import sync_playwright
from _paths import ROOT, GAME_URL, OUT
import sys
out = sys.argv[1] + '/' if len(sys.argv) > 1 else OUT('ui_media80')
ok = 0; bad = 0
def CK(c, m):
    global ok, bad
    if c: ok += 1; print('  ok  ', m)
    else: bad += 1; print('  FAIL', m)
INIT = "localStorage.setItem('avt-audio',JSON.stringify({music:false,sfx:false,demo:false,gfx:'2d'}));localStorage.setItem('avt-film','9');localStorage.setItem('avt-tut','1');"
NEW = "h=>{START1895=false;newGame(h,PIONEERS[h].c,PIONEERS[h].co||'Т','normal');try{closeSheet();}catch(e){}hideMainMenu();G.pending=[];render();return G.y;}"
with sync_playwright() as p:
    b = p.chromium.launch(args=['--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--use-gl=angle', '--use-angle=swiftshader'])
    ctx = b.new_context(viewport={'width': 412, 'height': 860}, device_scale_factor=1)
    pg = ctx.new_page(); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
    pg.add_init_script(INIT); pg.goto(GAME_URL); pg.wait_for_timeout(800)
    # ---------- клип «Вольво» ----------
    y = pg.evaluate(NEW, 'volvo'); CK(y == 1927, 'партия «Вольво» — с 1927 года')
    pg.evaluate("()=>{const L=sagaList(G);G.saga={seen:[L[0].id],pick:{},last:mi(G),t0:mi(G)};clipPlay(false);}")
    pg.wait_for_timeout(400)
    try: pg.wait_for_function("()=>{const e=document.querySelector('#sagaScreen .sg-t');return e&&/\\d{4}/.test(e.textContent)}", timeout=8000)   # 0.81: в CI титр рисуется позже 400 мс
    except Exception: pass
    pg.screenshot(path=out + 'clip-0-title.png')
    t = pg.evaluate("()=>document.querySelector('#sagaScreen .sg-t')?document.querySelector('#sagaScreen .sg-t').textContent:''")
    CK('1927' in t, 'титр клипа: «Начало партии», год ' + t)
    parts = []
    for i in range(14):
        pg.evaluate("i=>clip80Go(i)", i); pg.wait_for_timeout(250)
        r = pg.evaluate("()=>{const e=document.querySelector('#sagaScreen .sg-part');const c=document.querySelector('#sagaScreen .sg-cap,#sagaScreen .sg-line p');return {p:e?e.textContent:'',c:c?c.textContent:''};}")
        if not r['c']: break
        parts.append(r['p'])
        if i in (0, 3, 8, 11): pg.screenshot(path=out + 'clip-%d.png' % (i + 1))
    names = set(p.split('как было')[0].split('другой')[0] for p in parts)
    CK(all(any(n.startswith(x) for n in names) for x in ['Ситуация', 'Кто есть кто', 'Вызов', 'Пути', 'Амбиция']), 'пять частей на экране: ' + ', '.join(sorted(names)))
    pg.evaluate("()=>clip80Go(1)"); pg.click('#sagaScreen [data-sg=pause]'); pg.wait_for_timeout(150)
    CK(pg.evaluate("()=>SAGAP&&SAGAP.paused===true&&document.querySelector('#sagaScreen [data-sg=pause]').textContent==='▶'"), 'пауза ❚❚ → ▶')
    pg.click('#sagaScreen [data-sg=pause]')
    pg.click('#sagaScreen .sg-skip'); pg.wait_for_timeout(300); pg.screenshot(path=out + 'clip-paths.png')
    n = pg.evaluate("()=>document.querySelectorAll('#sagaScreen .sg-o').length")
    CK(n >= 3, '«К выбору ▸▸» — экран путей, кнопок: %d' % n)
    pg.click('#sagaScreen .sg-o >> nth=0'); pg.wait_for_timeout(300); pg.screenshot(path=out + 'clip-amb.png')
    CK(pg.evaluate("()=>/К чему стремитесь вы/.test(document.querySelector('#sagaScreen').textContent)"), 'после пути — «К чему стремитесь вы?»')
    pg.click('#sagaScreen [data-amb=beat]'); pg.wait_for_timeout(500)
    st = pg.evaluate("()=>JSON.stringify(G.clip80)")
    CK('"amb":"beat"' in st and '"path":0' in st and '"seen":1' in st, 'выбор сохранён: ' + st[:120])
    pg.evaluate("()=>{tab='empire';render();}"); pg.wait_for_timeout(300)
    CK(pg.evaluate("()=>/Начало партии/.test(document.body.textContent)&&/Ваша амбиция/.test(document.body.textContent)"), '«Империя»: «Начало партии» и амбиция с вехами')
    # ---------- свой фильм Таты ----------
    pg.evaluate(NEW, 'tata'); pg.evaluate("()=>sagaPlay('tata1')"); pg.wait_for_timeout(300); pg.screenshot(path=out + 'film-tata-title.png')
    CK(pg.evaluate("()=>/Паровозы или грузовики/.test(document.querySelector('#sagaScreen').textContent)"), 'фильм Таты, глава 1 — «Паровозы или грузовики»')
    CK(pg.evaluate("()=>SAGAP&&SAGAP.i===-1"), 'титр главы стоит, пока не пришли список записей и первая запись')
    pg.evaluate("()=>sagaGo(0)"); pg.wait_for_timeout(300); pg.screenshot(path=out + 'film-tata-1.png')
    CK(pg.evaluate("()=>/Джамшедпур, 1945/.test(document.querySelector('#sagaScreen').textContent)"), 'первый кадр — Джамшедпур')
    pg.evaluate("()=>sagaStop()")
    # ---------- кинохроника ----------
    for rid in ['w:wall89', 'w:plaza85', 'w:oil73']:
        has = pg.evaluate("id=>!!REELS[id]", rid)
        if not has: continue
        pg.evaluate("id=>{REEL&&reelClose();playReel(id);}", rid); pg.wait_for_timeout(4500)
        pg.evaluate("()=>reelGo(2)"); pg.wait_for_timeout(400); pg.screenshot(path=out + 'reel-' + rid[2:] + '.png')
        CK(pg.evaluate("()=>!!REEL&&REEL.i===2"), 'кинохроника ' + rid + ' открылась')
        pg.evaluate("()=>reelClose()"); pg.wait_for_timeout(400)
    CK(not errs, 'без ошибок страницы' + (': ' + '; '.join(errs[:3]) if errs else ''))
    b.close()
print(out)
print('ОШИБОК: %d' % bad if bad else 'всё в порядке', '(%d проверок)' % (ok + bad))
