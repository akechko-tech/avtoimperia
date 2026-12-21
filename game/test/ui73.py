# 0.73: патенты внизу «Моделей» и свёрнуты; карточки гонок (Себринг, Индианаполис, Тарга, Ле-Ман) — снимки для проверки подписей на карте.
# python3 game/test/ui73.py [папка для снимков]
from playwright.sync_api import sync_playwright
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from _paths import GAME_URL
import os, sys
ROOT=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
OUT=sys.argv[1] if len(sys.argv)>1 else '/tmp/ui73'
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
    CK(pg.evaluate("()=>GAME_VER").startswith(('0.73','0.74','0.75','0.76','0.77','0.8')),'версия 0.73 и новее')
    pg.click('[data-act=newgame]');pg.click('[data-act=ngDir][data-v=car]');pg.click('[data-act=country][data-v=us]');pg.click('[data-act=pion][data-v=custom]');pg.wait_for_timeout(100)
    pg.click('[data-act=syear][data-v="1924"]');pg.wait_for_timeout(100);pg.click('[data-act=startgame]');pg.wait_for_timeout(1200)
    pg.evaluate("()=>{try{closePaper();}catch(_){}try{closeSheet();}catch(_){}try{sagaClose();}catch(_){}try{document.getElementById('sagaScreen').hidden=true;}catch(_){}G.pending=[];G.cash=5e8;G.rdept=2;G.y=1950;G.m=2;render();}")
    # патенты: двенадцать своих — карточка всё равно свёрнута и стоит ниже моделей и КБ
    # 0.80 (ТЗ 8.1): патенты — внутри «КБ» (отдельная кнопка вверху «Моделей»); на «Автомобилях» их не видно
    r=pg.evaluate("""()=>{const s=G,P=patInit(s),ids=[];for(const k of ['e','c','k','g'])OWN_CAT[k].arr().forEach(x=>{if(ids.length<12&&!x.moto&&!x.own&&x.y<=s.y&&x.y>1930)ids.push(x.id);});
      ids.forEach(id=>{P.me[id]={t:mi(s),until:mi(s)+120,mode:'open',first:1,acc:0};});tab='models';s.ui=s.ui||{};s.ui.sub=s.ui.sub||{};s.ui.sub.models='car';render();
      const hiddenOnCar=document.getElementById('fc-pat')?document.getElementById('fc-pat').offsetHeight===0:true;
      s.ui.sub.models='kb';render();
      const pc=document.getElementById('fc-pat'),rd=document.getElementById('fc-rdcard');
      return {n:ids.length,hiddenOnCar,pc:!!pc,folded:pc&&pc.classList.contains('folded'),h:pc?pc.offsetHeight:0,below:pc&&rd?pc.getBoundingClientRect().top>=rd.getBoundingClientRect().bottom-1:false,inRd:rd?/Патенты/.test(rd.innerText):null,old:!!document.getElementById('sec-pat')};}""")
    CK(r['hiddenOnCar'] and r['pc'] and r['folded'] and 0<r['h']<130 and r['below'] and not r['inRd'] and not r['old'],'патенты (своих %d): в «КБ» свёрнутая карточка высотой %d px, ниже карточки КБ; на «Автомобилях» её нет; в карточке КБ их нет'%(r['n'],r['h']))
    pg.evaluate("()=>{document.querySelector('#fc-pat .card-h').click();}");pg.wait_for_timeout(200)
    r=pg.evaluate("()=>{const pc=document.getElementById('fc-pat');return {open:!pc.classList.contains('folded'),rows:pc.querySelectorAll('[data-act=patMode]').length,more:/показать все 12/.test(pc.innerText)};}")
    CK(r['open'] and r['rows']==8 and r['more'],'раскрыта по нажатию: 8 строк и «показать все 12»')
    pg.evaluate("()=>{document.getElementById('fc-pat').scrollIntoView();}");pg.wait_for_timeout(150);pg.screenshot(path=OUT+'/pat_open.png')
    pg.evaluate("()=>{render();}");r=pg.evaluate("()=>!document.getElementById('fc-pat').classList.contains('folded')");CK(r,'после перерисовки остаётся как оставил игрок (раскрытой)')
    pg.evaluate("()=>{document.querySelector('#fc-pat .card-h').click();render();}");CK(pg.evaluate("()=>document.getElementById('fc-pat').classList.contains('folded')"),'свернул — и после перерисовки свёрнута (сама не раскрывается)')
    # карточки гонок (0.81 · трассы, 81.Т10: «Инди» 1938–1996 — только одноместные своей формулы, поэтому игроку даём формульные машины)
    def race(key,name,wait=2600):
        pg.evaluate("(k)=>{try{closeSheet();}catch(_){}G.pending=[];const rc=RACES.find(r=>r.key===k);G.y=rc.y;G.m=rc.m;G.models.forEach(m=>{m.launched=(rc.y-2-1895)*12;});G.cash=5e8;G.rdept=2;if(typeof ser81==='function'&&ser81(rc)&&ser81(rc).k==='formula'){G.formula={};FORMULAS.forEach(f=>G.formula[f.id]={n:'x',lv:0});}tab='race';render();openRaceSetup(k);}",key)
        pg.wait_for_timeout(wait)
        t=pg.evaluate("()=>{const e=document.getElementById('sheet')||document.querySelector('.sheet');return e?e.innerText:document.body.innerText;}")
        try:
            pg.evaluate("()=>{const m=document.querySelector('svg.smap');if(m)m.scrollIntoView({block:'center'});}");pg.wait_for_timeout(200)
        except Exception: pass
        pg.screenshot(path=OUT+'/'+name+'.png');return t.replace('\u00a0',' ').replace('\u202f',' ')
    t=race('sebring-1952','sebring52');CK('1 213 км' in t and 'бетон' in t and '~12 ч' in t and '~24 ч' not in t,'Себринг 1952: 1 213 км, бетон, ~12 ч')
    t=race('indy-1952','indy52');CK('асфальт' in t and 'Фишер' not in t and '~4 ч' in t and 'Круг 4,0 км' in t,'Индианаполис 1952: асфальт, ~4 ч, без Карла Фишера, круг 4,0 км')
    t=race('targa-1952','targa52');CK('576 км' in t and 'семьдесят два' in t and 'участок круга (весь круг в 1952 году — 72 км)' in t and t.count('мост через реку')<=2,'Тарга 1952: 576 км, круг 72 км, заезд — участок круга; мосты одной строкой')
    t=race('lemans-1949','lemans49');CK('3 178 км' in t and 'участок круга' not in t and 'бегом к машинам' in t,'Ле-Ман 1949: 3 178 км, заезд — весь круг Сарты (решение автора 14.12: замкнутый круг 1932–1971)')
    t=race('mille-1952','mille52');CK('~12 ч' in t and '1 574 км' in t and 'Дистанция: 1 574 км' in t and 'участок маршрута (вся гонка — 1 574 км)' in t,'Милле Милья 1952: паспорт (дистанция 1 574 км), ~12 ч, заезд — участок маршрута')
    CK(not errs,'ошибок страницы нет'+((': '+'; '.join(errs[:3])) if errs else ''))
    b.close()
print('FAILED %d'%bad if bad else 'ok %d'%ok)
sys.exit(1 if bad else 0)
