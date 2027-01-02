# 89.7: заявка фирмы на телефоне и раскрытом Fold — кнопки машин с итогом, таблица сравнения и причина, скорость на покрытии. python3 game/test/ui_pace89.py [папка]
import sys;sys.path.insert(0,__file__.rsplit('/',1)[0])
from playwright.sync_api import sync_playwright
from _ui88 import T,ARGS
t=T('ui_pace89')
OPEN="""()=>{G.y=1909;G.m=10;G.pending=[];const rc=RACES.find(r=>r.key==='vanderbilt-1909');G.raceDone={};const A=G.models.find(m=>/MSM 20/.test(m.name));RS={key:rc.key,entries:[{drv:'me',car:A.id,prep:2,tyre:'hard',gear:0}],open:0,mode:'drive',more:false};renderRaceSetup();return document.querySelector('.sheet,#sheet').innerText}"""
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=ARGS)
    for w,h in ((360,740),(884,1104)):
        pg=t.page(b,w,'duryea-1908-10',h);tx=pg.evaluate(OPEN)
        # проверка 2 января: лист открывается сразу, вместо скорости — «…», множитель дороги считается после показа и число дорисовывается
        t.ck('… км/ч' in tx and pg.evaluate("()=>!PACE89.job"),f'{w}: лист открыт до счёта множителя дороги — вместо скорости «…»')
        pg.wait_for_function("()=>PACE89.job&&!document.querySelector('#sheet').innerText.includes('… км/ч')",timeout=60000);tx=pg.evaluate("()=>document.querySelector('.sheet,#sheet').innerText")
        t.ck('… км/ч' not in tx and ' км/ч' in tx,f'{w}: число скорости дорисовано');t.shot(pg,f'{w}-1-zayavka')
        t.ck('быстрее всех здесь' in tx and 'медленнее на' in tx,f'{w}: итог на кнопках машин')
        t.ck('Сравнить машины' in tx,f'{w}: кнопка сравнения')
        pg.evaluate("()=>{const e=document.querySelector('[data-act=rCmp89]');e.scrollIntoView({block:'center'});e.click()}");pg.wait_for_timeout(300)
        tx=pg.evaluate("()=>document.querySelector('.sheet,#sheet').innerText");pg.evaluate("()=>document.querySelector('[data-act=rCmp89]').scrollIntoView({block:'start'})");t.shot(pg,f'{w}-2-sravnenie')
        t.ck('Скорость здесь' in tx and 'Итог здесь' in tx and 'Коробка' in tx,f'{w}: таблица сравнения')
        t.ck('на 212 кг' in tx and 'две передачи' in tx and 'Итог на этой трассе' in tx,f'{w}: причина словами')
        t.ck('две передачи, между ними мотор теряет тягу' in tx,f'{w}: совет про коробку')
        v=pg.evaluate("()=>{const rc=RACES.find(r=>r.key==='vanderbilt-1909'),B=G.models.find(m=>/MSL 16/.test(m.name)),st=carStats(B,2,1909);return [vSurf89(st,rc),Math.round(st.vmax*3.6)]}")
        t.ck(v[0]<v[1]-5 and (str(v[0])+' км/ч') in tx,f'{w}: скорость для покрытия гонки {v}')
        pg.context.close()
    # замирания нет и на медленном телефоне: процессор ×4 — ни один шаг счёта не дольше 150 мс, трасса второй раз не строится
    pg=t.page(b,360,'duryea-1908-10',740);cdp=pg.context.new_cdp_session(pg);cdp.send('Emulation.setCPUThrottlingRate',{'rate':4})
    for key in ('vanderbilt-1909','gpacf-1908'):
        pg.evaluate(OPEN.replace('vanderbilt-1909',key).replace('G.y=1909','G.y='+key[-4:]));pg.wait_for_function("()=>PACE89.job&&!document.querySelector('#sheet').innerText.includes('… км/ч')",timeout=90000)
        j=pg.evaluate("()=>[PACE89.job.n,Math.round(PACE89.job.max),PACE89.job.mx.map(Math.round)]");print(f'  ×4 {key}: шагов {j[0]}, длиннейший {j[1]} мс, по видам (поле/трасса/линия/машины/оценки) {j[2]}',flush=True)
        t.ck(j[1]<150 and j[2][1]==0,f'×4 {key}: длиннейший шаг счёта {j[1]} мс, трасса взята у схемы: {j[2]}');pg.evaluate("()=>closeSheet()")
    pg.context.close()
    b.close()
t.end()
