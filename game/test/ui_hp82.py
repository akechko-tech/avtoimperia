# 0.82: цены помощника — после хода, по модели за раз: квартальный ход «Ламборгини» 1980 года не стоит по 2–3 с, а цены — те же, что при расчёте сразу
from playwright.sync_api import sync_playwright
from _paths import GAME_URL, save_code
import sys
ok = bad = 0
def CK(c, m):
    global ok, bad
    if c: ok += 1; print('  ok  ', m)
    else: bad += 1; print('  FAIL', m)
INIT = "localStorage.setItem('avt-audio',JSON.stringify({music:false,sfx:false,demo:false,gfx:'2d'}));localStorage.setItem('avt-film','9');localStorage.setItem('avt-tips3d','9')"
STEP = "()=>{G.pending=[];closeSheet();closePaper();const t=performance.now();step();return performance.now()-t;}"
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={'width': 390, 'height': 844}); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:200])); pg.add_init_script(INIT); pg.goto(GAME_URL); pg.wait_for_timeout(700)
    def load(lazy):
        pg.evaluate("async a=>{await loadCode(a[0]);closeSheet();hideMainMenu();G.pending=[];CT_LAZY=a[1];G.helper={on:1};tab='market';render();}", [save_code('lamborghini-1980-04'), lazy])
    load(False); a = [pg.evaluate(STEP) for _ in range(4)]
    load(True); c = []
    for i in range(4):
        c.append(pg.evaluate(STEP)); q = pg.evaluate("()=>(G.hp82||[]).length")
        if q:
            pg.wait_for_function("()=>{G.pending=[];closeSheet();closePaper();return !(G.hp82||[]).length;}", timeout=60000); print('    очередь', q, '— разобрана')
            CK(q >= 3, 'в очереди все модели выпуска: %d' % q)
    print('    ходы сразу %s, с очередью %s мс' % ([round(x) for x in a], [round(x) for x in c]))
    CK(max(c[1:]) < max(a[1:]) * 0.6, 'самый долгий ход короче')
    # быстрая смена месяцев: очередь разбирается самими ходами
    load(True); r = pg.evaluate("()=>{const L=[];for(let i=0;i<6;i++){G.pending=[];step();L.push((G.hp82||[]).length);}return L;}")
    CK(max(r) > 0 and any(r[i] == 0 or r[i] < r[i - 1] for i in range(1, 6)), 'подряд: очередь убывает %s' % r)
    CK(not errs, 'ошибок страницы нет %s' % errs[:2]); b.close()
print('ui_hp82: ok %d, ошибок: %d' % (ok, bad)); sys.exit(1 if bad else 0)
