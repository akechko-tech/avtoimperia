# 0.82 (ТЗ 82.9): подсказки о графике — не с первой секунды и не поперёк дороги; раз за партию
from playwright.sync_api import sync_playwright
from _paths import GAME_URL, OUT, save_code
import sys
out = OUT('hints82'); ok = bad = 0
def CK(c, m):
    global ok, bad
    if c: ok += 1; print('  ok  ', m)
    else: bad += 1; print('  FAIL', m)
INIT = "localStorage.setItem('avt-audio',JSON.stringify({music:false,sfx:false,demo:false,gfx:'3d',gq:'hd',plantImg:true}));localStorage.setItem('avt-film','9');localStorage.setItem('avt-tips3d','9')"
START = """()=>{G.pending=[];const L=RACES.filter(rc=>rc.y===G.y&&rc.m>=G.m-1&&rc.m<=G.m+3&&!rc.match);for(const rc of L){const md=G.models.find(m=>!isMoto(m)&&m.status==='prod');if(!md)return 'нет машины';startRace({rc,mode:'drive',entries:[{drv:'me',md,prep:0,tyre:'hard',gear:0}]});return rc.name;}return null;}"""
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={'width': 390, 'height': 844}); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
    pg.add_init_script(INIT); pg.goto(GAME_URL); pg.wait_for_timeout(700)
    pg.evaluate("async c=>{await loadCode(c);closeSheet();hideMainMenu();G.pending=[];tab='race';render();}", save_code('lamborghini-1980-04'))
    print('  заезд:', pg.evaluate(START)); pg.wait_for_function("()=>R&&R.mode==='drive'", timeout=60000)
    # счётчик рывков: до старта и на заставке — не считает; 10 секунд по 100 мс — да; одна остановка на 12 с — нет
    r = pg.evaluate("""()=>{const o={};R.loading=false;R.film=null;const t0=R.t;R.t=-3;o.pre=fps81On();R.t=5;o.on=fps81On();FPS81.bad=0;o.stall=fps81Tick(12000);FPS81.bad=0;let n=0;while(!fps81Tick(100)&&n<400)n++;o.sec=n/10;FPS81.bad=0;for(let i=0;i<900;i++)if(fps81Tick(20))o.fast=1;R.t=t0;FPS81.bad=0;return o;}""")
    CK(not r['pre'] and r['on'], 'до старта рывки не считаются')
    CK(not r['stall'], 'одна долгая остановка кадра (постройка трассы) — не подсказка')
    CK(9.5 <= r['sec'] <= 11, 'подсказка — после %s с ниже 25 кадров в секунду' % r['sec'])
    CK(not r.get('fast'), 'при 50 кадрах в секунду — нет подсказки')
    r = pg.evaluate("()=>{G.low82=0;G.fps81=0;document.querySelectorAll('.fps81,.low82').forEach(e=>e.remove());R.msg='';low82Note();const d=document.querySelector('.low82'),q=d.getBoundingClientRect(),a={h:q.height,top:q.top,w:q.width,msg:R.msg,txt:d.textContent};d.remove();low82Note();a.again=!!document.querySelector('.low82');return a;}")
    CK(r['h'] < 30 and r['top'] < 130 and r['w'] <= 390 and not r['msg'], '«%s» — плашка сверху (%d px), не строка поперёк дороги' % (r['txt'], r['h']))
    CK(not r['again'], 'второй раз за партию плашки нет')
    pg.evaluate("()=>{G.low82=0;low82Note();}"); pg.screenshot(path=out + 'low.png')
    CK('Графика упрощена: в настройках' not in open(GAME_URL.replace('file://', ''), encoding='utf-8').read(), 'строки поперёк дороги в сборке нет'); CK(not errs, 'ошибок страницы нет %s' % errs[:2]); b.close()
print('ui_hints82: ok %d, ошибок: %d' % (ok, bad)); sys.exit(1 if bad else 0)
