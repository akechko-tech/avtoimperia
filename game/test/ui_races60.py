# 0.60, этап 9: вкладка «Гонки» в 1935 и 1955 годах — чемпионаты Европы и мира, Ле-Ман 1955 года. python3 game/test/ui_races60.py
from playwright.sync_api import sync_playwright
import os
out = '/home/claude/work/ui_races60/'
os.makedirs(out, exist_ok=True)
fails = 0
def ok(c, m):
    global fails
    print(('  ok  ' if c else '  FAIL ') + m, flush=True)
    if not c: fails += 1
with sync_playwright() as p:
    b = p.chromium.launch(args=['--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--use-angle=swiftshader'])
    pg = b.new_page(viewport={'width': 412, 'height': 915}, device_scale_factor=1)
    pg.set_default_timeout(240000)
    errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.route(lambda u: not u.startswith('file:'), lambda r: r.abort())
    pg.goto('file:///home/claude/avtoimperia/docs/index.html'); pg.wait_for_timeout(1500)
    js = lambda s, a=None: pg.evaluate(s, a) if a is not None else pg.evaluate(s)
    js("demoStop();hideMainMenu();newGame('custom','fr','Тест','normal','Модель');try{sagaStop();}catch(_){}")
    js("()=>{G.pending=[];G.y=1935;G.m=3;G.cash=5e6;G.rdept=3;['it','de','uk','us'].forEach(c=>G.dealers[c]=5);tab='race';render();}")
    pg.wait_for_timeout(400); pg.screenshot(path=out + 'race1935.png', full_page=True)
    t = js("()=>document.body.textContent")
    ok('Чемпионат Европы' in t and 'Штраф' in t, 'вкладка «Гонки», 1935 год: блок «Чемпионат Европы», столбец «Штраф»')
    js("()=>{G.pending=[];G.y=1955;G.m=4;render();}")
    pg.wait_for_timeout(400); pg.screenshot(path=out + 'race1955.png', full_page=True)
    t = js("()=>document.body.textContent")
    ok('Чемпионат мира' in t and 'Монако' in t, 'вкладка «Гонки», 1955 год: блок «Чемпионат мира», Гран-при Монако в календаре')
    r = js("()=>{G.m=5;G.pending=[];G.wseen={};worldCheck(G);render();return G.pending.map(e=>e.title);}")
    pg.wait_for_timeout(400); pg.screenshot(path=out + 'lm55.png')
    ok('Катастрофа в Ле-Мане' in r, 'июнь 1955 года: газета «Катастрофа в Ле-Мане»: %s' % r)
    ok(js("()=>[...document.querySelectorAll('button')].some(b=>/Закрыть гоночный отдел/.test(b.textContent))"), 'на экране — выбор «Закрыть гоночный отдел до конца года»')
    ok(not errs, 'ошибок страницы нет: %s' % errs[:3])
    b.close()
print('всё в порядке' if not fails else 'ОШИБОК: %d' % fails)
