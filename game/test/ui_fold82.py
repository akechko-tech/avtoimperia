# 0.82 (ТЗ 82.18): раскрыть, сложить, повернуть — меню, разделы и заезд во всю ширину, без лишней прокрутки вбок; холст гонки меняет размер
from playwright.sync_api import sync_playwright
from _paths import GAME_URL, OUT, save_code
import sys
out = OUT('fold82'); ok = bad = 0
def CK(c, m):
    global ok, bad
    if c: ok += 1; print('  ok  ', m)
    else: bad += 1; print('  FAIL', m)
INIT = "localStorage.setItem('avt-audio',JSON.stringify({music:false,sfx:false,demo:false,gfx:'3d',gq:'eco'}));localStorage.setItem('avt-film','9');localStorage.setItem('avt-tips3d','9')"
Q = """()=>{const b=q=>{const e=document.querySelector(q),r=e&&e.getBoundingClientRect();return r&&r.width?[Math.round(r.left),Math.round(r.width)]:null;};const c=document.getElementById('rgl');return {W:innerWidth,sw:document.documentElement.scrollWidth,menu:b('#menuScreen'),wrap:b('.wrap'),race:b('#raceScreen'),cv:c?[c.width,c.height]:0,cw:c?c.clientWidth/Math.max(1,c.clientHeight):0,tab,date:document.querySelectorAll('.date').length,n:FOLD82.n};}"""
S = [(390, 900), (768, 884), (884, 768), (390, 900)]
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={'width': 390, 'height': 900}); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
    pg.add_init_script(INIT); pg.goto(GAME_URL); pg.wait_for_timeout(700)
    def each(f, name):
        for w, h in S:
            pg.set_viewport_size({'width': w, 'height': h}); pg.wait_for_timeout(700); r = pg.evaluate(Q)
            CK(r['sw'] <= w and f(r, w), '%s · %d×%d: %s' % (name, w, h, {k: r[k] for k in ('menu', 'wrap', 'race', 'cv') if r[k]}))
    each(lambda r, w: r['menu'] == [0, w], 'меню')
    pg.evaluate("async c=>{await loadCode(c);closeSheet();hideMainMenu();G.pending=[];tab='market';render();}", save_code('ford-gt40-1966-05'))
    for t in ('plant', 'models', 'fin', 'market', 'race', 'log'):
        pg.evaluate("t=>{G.pending=[];closeSheet();closePaper();tab=t;render();}", t); each(lambda r, w: r['wrap'] and r['wrap'][1] >= min(w, 700) and r['date'] == 1 and r['tab'] == t, t)
    CK(pg.evaluate("()=>FOLD82.n") >= 10, 'раздел строится заново при смене размера')
    pg.evaluate("()=>{G.pending=[];const rc=RACES.find(r=>r.y===G.y&&!r.match&&r.t==='circuit'),md=G.models.find(m=>m.status==='prod'&&!isMoto(m));startRace({rc,mode:'drive',entries:[{drv:'me',md,prep:0,tyre:'hard',gear:0}]});}")
    pg.wait_for_function("()=>R&&R.gl&&!R.loading", timeout=90000); pg.wait_for_timeout(2500)
    each(lambda r, w: r['race'] == [0, w] and abs(r['cv'][0] / max(1, r['cv'][1]) - r['cw']) < 0.12, 'заезд')
    CK(not errs, 'ошибок страницы нет %s' % errs[:2]); b.close()
print('ui_fold82: ok %d, ошибок: %d' % (ok, bad)); sys.exit(1 if bad else 0)
