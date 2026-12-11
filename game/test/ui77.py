# 0.77: экран новой игры — «Откуда пришла фирма» у своего героя с 1960 года; старт с выбранным происхождением.
# python3 game/test/ui77.py [папка для снимков]
from playwright.sync_api import sync_playwright
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from _paths import GAME_URL
import os, sys
ROOT=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
OUT=sys.argv[1] if len(sys.argv)>1 else '/tmp/ui77'
os.makedirs(OUT,exist_ok=True)
ok=0;bad=0
def CK(c,m):
    global ok,bad
    if c: ok+=1;print('  ok ',m)
    else: bad+=1;print('  FAIL',m)
with sync_playwright() as p:
    b=p.chromium.launch(args=['--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--use-gl=angle','--use-angle=swiftshader'])
    pg=b.new_page(viewport={'width':412,'height':860},device_scale_factor=2)
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.add_init_script("localStorage.setItem('avt-audio',JSON.stringify({music:false,sfx:false,demo:false,gfx:'2d'}));localStorage.setItem('avt-film','9');localStorage.setItem('avt-tips3d','9')")
    pg.goto(GAME_URL);pg.wait_for_timeout(600)
    CK(pg.evaluate("()=>GAME_VER").startswith(('0.7','0.8')),'игра открылась')
    pg.click('[data-act=newgame]');pg.click('[data-act=ngDir][data-v=car]');pg.click('[data-act=country][data-v=de]');pg.click('[data-act=pion][data-v=custom]');pg.wait_for_timeout(100)
    CK(pg.locator('[data-act=sorigin]').count()==0,'1895 год: выбора происхождения нет')
    pg.click('[data-act=syear][data-v="1946"]');pg.wait_for_timeout(100)
    CK(pg.locator('[data-act=sorigin]').count()==0,'1946 год: выбора происхождения нет')
    pg.click('[data-act=syear][data-v="1960"]');pg.wait_for_timeout(100)
    r=pg.evaluate("()=>{const L=[...document.querySelectorAll('[data-act=sorigin]')];return {n:L.length,on:L.filter(x=>x.classList.contains('on')).map(x=>x.dataset.v).join(),w:Math.max(...L.map(x=>x.getBoundingClientRect().right)),txt:document.getElementById('sheetBody')?document.getElementById('sheetBody').innerText:document.body.innerText};}")
    print('   ', r['n'], r['on'], r['w'])
    CK(r['n']>=4 and r['on'] and r['w']<=412,'1960 год, Германия: кнопки происхождения (0.80: пять, с мастерской основателя), один выбран, не вылезают за экран')
    CK('Есть:' in r['txt'] and 'Нет:' in r['txt'],'рассказ, «есть» и «нет» — на экране (0.80: пример — победитель пути, а не NSU)')
    pg.locator('[data-act=sorigin][data-v=moto]').scroll_into_view_if_needed();pg.screenshot(path=OUT+'/origin_moto.png')
    pg.click('[data-act=sorigin][data-v=air]');pg.wait_for_timeout(100)
    r=pg.evaluate("()=>({on:[...document.querySelectorAll('[data-act=sorigin].on')].map(x=>x.dataset.v).join(),t:document.body.innerText})")
    CK(r['on']=='air' and 'Subaru' in r['t'] and 'аэродинамической трубой' in r['t'],'выбран авиазавод — рассказ сменился')
    pg.locator('[data-act=sorigin][data-v=air]').scroll_into_view_if_needed();pg.screenshot(path=OUT+'/origin_air.png')
    pg.click('[data-act=country][data-v=us]');pg.wait_for_timeout(100)
    CK(pg.evaluate("()=>[...document.querySelectorAll('[data-act=sorigin].on')].map(x=>x.dataset.v).join()")=='lic','в другой стране — её путь по умолчанию (США: завод по лицензии)')
    pg.click('[data-act=country][data-v=de]');pg.wait_for_timeout(100)
    CK(pg.evaluate("()=>[...document.querySelectorAll('[data-act=sorigin].on')].map(x=>x.dataset.v).join()")=='air','вернулись в Германию — выбор игрока на месте')
    pg.click('[data-act=sorigin][data-v=truck]');pg.wait_for_timeout(100);pg.click('[data-act=startgame]');pg.wait_for_timeout(15000)
    r=pg.evaluate("()=>({o:G&&G.origin,y:G&&G.y,n:G&&G.models.length,p:G&&(G.partners||[]).length,ev:(G.pending||[]).map(x=>x.kicker).join('|'),seg:G&&G.models.map(m=>segOf(m)).join()})")
    CK(r['o']=='truck' and r['y']==1960 and r['n']==2 and r['p']==0 and 'truck' in r['seg'],'игра началась: завод грузовиков, грузовик в производстве, пайщиков нет (%s)'%r['seg'])
    CK('Откуда пришла фирма' in r['ev'],'газета первого дня о происхождении — в очереди')
    pg.screenshot(path=OUT+'/start_truck.png')
    CK(not errs,'ошибок на странице нет: '+'; '.join(errs)[:200])
    b.close()
print(('ПРОВАЛ' if bad else 'OK')+': %d из %d'%(ok,ok+bad))
sys.exit(1 if bad else 0)
