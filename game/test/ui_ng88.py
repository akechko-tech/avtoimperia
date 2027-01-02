# 0.88, праздник: меню, открытка раз в год, выключатель, колпаки, салют, завод; вне праздника — ничего. python3 game/test/ui_ng88.py [папка]
import sys;sys.path.insert(0,__file__.rsplit('/',1)[0])
from playwright.sync_api import sync_playwright
from _paths import DIST_URL
from _ui88 import T,ARGS,raw
t=T('ui_ng88');ck=t.ck
def page(b,force,w=360,h=640,tips='9',extra='',demo='false',music='false'):
    cx=b.new_context(viewport={'width':w,'height':h},device_scale_factor=1.5);pg=cx.new_page();pg.on('pageerror',lambda e:t.er.append(str(e)[:300]))
    pg.add_init_script("window.NG88_FORCE=%s;if(!localStorage.getItem('avt-audio'))localStorage.setItem('avt-audio',JSON.stringify({music:%s,sfx:false,demo:%s,demoV:36,plgHint:1}));%s%s"%(force,music,demo,"localStorage.setItem('avt-tips3d','%s');"%tips if tips else '',extra))
    pg.goto(DIST_URL);pg.wait_for_timeout(900);return cx,pg
# перекрытия: видимые надписи и кнопки меню не ложатся друг на друга и не выходят за край
OVER="""()=>{const L=[...document.querySelectorAll('#menuScreen .menu-kick,#menuScreen .menu-title,#menuScreen .menu-sub,#menuScreen .ng88-hi,#menuScreen .menu-author,#menuScreen .btn,#menuScreen .mus82,#menuScreen .menu-foot,#menuScreen .menu-logo88')].filter(e=>e.offsetParent).map(e=>({e,r:e.getBoundingClientRect(),n:(e.className+' '+e.textContent).slice(0,30)})),bad=[];
 L.forEach((a,i)=>{if(a.r.left<-1||a.r.right>innerWidth+1)bad.push('край: '+a.n);if(a.e.scrollWidth>a.e.clientWidth+1&&!/mus82/.test(a.e.className))bad.push('не влезло: '+a.n);L.slice(i+1).forEach(b=>{const x=Math.min(a.r.right,b.r.right)-Math.max(a.r.left,b.r.left),y=Math.min(a.r.bottom,b.r.bottom)-Math.max(a.r.top,b.r.top);if(x>2&&y>4)bad.push(a.n+' × '+b.n);});});
 const lr=document.querySelector('.menu-logo88').getBoundingClientRect();document.querySelectorAll('.ng88-br svg').forEach(e=>{const r=e.getBoundingClientRect(),x=Math.min(r.right,lr.right)-Math.max(r.left,lr.left);if(x>10)bad.push('ветка на логотипе '+Math.round(x));const k=document.querySelector('.menu-kick').getBoundingClientRect(),h=document.querySelector('.menu-title').getBoundingClientRect();if(r.bottom>h.top+8)bad.push('ветка на названии '+Math.round(r.bottom-h.top));});return bad;}"""
FIT="""()=>{const c=document.querySelector('.ng88-card').getBoundingClientRect(),h=document.querySelector('.ng88-t h2');return c.left>=0&&c.right<=innerWidth&&h.scrollWidth<=h.clientWidth+1&&[...document.querySelectorAll('.ng88-b .btn')].every(b=>b.getBoundingClientRect().height>=44);}"""
with sync_playwright() as p:
    b=p.chromium.launch(args=ARGS)
    for w,h in ((360,640),(412,915)):
        cx,pg=page(b,'1',w,h);r=pg.evaluate(OVER);ck(not r,f'меню {w}×{h}: {r[:5]}')
        ck(pg.evaluate("()=>MS.querySelectorAll('.ng88-gar,.ng88-br,.ng88-hi,.ng88-snow').length")==5,f'меню {w}: гирлянда, две ветки, строка, снег');ck('С Новым 20' in pg.inner_text('.ng88-hi'),'поздравление с годом')
        ck(not pg.query_selector('#ng88card'),'проверкам (avt-tips3d=9) открытка не мешает');t.shot(pg,f'menu-{w}',300)
        f0=pg.evaluate("()=>NG88.snow.frames");pg.wait_for_timeout(700);ck(pg.evaluate("()=>NG88.snow.frames")>f0,'снег идёт')
        pg.click('.ng88-hi');pg.wait_for_timeout(500);ck(pg.evaluate(FIT),f'открытка {w}: всё влезает');ck(pg.evaluate("()=>document.querySelector('.ng88-t small').textContent.includes(GAME_NAME88)"),'имя игры — из константы');t.shot(pg,f'card-{w}',300)
        pg.evaluate("()=>{document.querySelector('.ng88-t h2').textContent='Happy New Year '+ngYear88()+'!'}");ck(pg.evaluate(FIT),f'открытка {w}: по-английски влезает')
        f1=pg.evaluate("()=>NG88.snow.frames");pg.wait_for_timeout(1300);ck(pg.evaluate("()=>NG88.snow.frames")-f1<=2,'снег меню стоит под открыткой')
        pg.click('[data-act=ngClose88]');ck(not pg.query_selector('#ng88card'),'«Поехали!» закрывает');cx.close()
    # первый запуск игрока: открытка сама, один раз на год; «Назад» закрывает
    cx,pg=page(b,'1',tips='');pg.wait_for_timeout(700);ck(bool(pg.query_selector('#ng88card')),'первый запуск — открытка');ck(pg.evaluate("()=>androidBack()===true&&!document.getElementById('ng88card')"),'«Назад» закрывает открытку')
    pg.reload();pg.wait_for_timeout(1600);ck(not pg.query_selector('#ng88card'),'второй запуск — без открытки');pg.evaluate("()=>localStorage.setItem('avt-ng88',String(ngYear88()-1))");pg.reload();pg.wait_for_timeout(1600);ck(bool(pg.query_selector('#ng88card')),'через год — снова');pg.click('[data-act=ngClose88]')
    # выключатель: гаснет сразу и помнится
    pg.evaluate("()=>openSettings()");pg.wait_for_timeout(200);ck('вкл' in pg.inner_text('[data-act=ngSet88]'),'выключатель: вкл');pg.evaluate("()=>document.querySelector('[data-act=ngSet88]').click()");pg.wait_for_timeout(200)
    ck('выкл' in pg.inner_text('[data-act=ngSet88]') and pg.evaluate("()=>!ngOn88()&&!MS.querySelector('.ng88-x')&&!MS.classList.contains('ng88')"),'выключили — меню обычное');t.shot(pg,'settings',200);pg.reload();pg.wait_for_timeout(900);ck(pg.evaluate("()=>!ngOn88()&&!MS.querySelector('.ng88-x')"),'помнит после перезапуска');cx.close()
    # вне дат: меню буква в букву без праздничных узлов, модели без колпаков, сцена завода как была
    cx,pg=page(b,'0',tips='');pg.wait_for_timeout(800);ck(pg.evaluate("()=>!document.querySelector('.ng88-x,#ng88card,.ng88-snow')&&!MS.classList.contains('ng88')"),'вне праздника — ни снега, ни открытки')
    CAR="""()=>{const o=[];for(const [y,st,bd] of [[1906,'gp1901','b1'],[1914,'gp1912','b1'],[1955,'gp1925','b1']]){for(const lod of ['hi','lo'])o.push(carModel({key:'t'+y+lod,style:st,color:'#8a1f1a',y,wheel:'wire',mech:y<1920,num:3,b:bd,mq:'T',strip:0,hp:3,lod,crew:1}).F.length);}return o;}"""
    n0=pg.evaluate(CAR);pg.evaluate("()=>{window.NG88_FORCE=1}");n1=pg.evaluate(CAR);ck(all(1<=y-x<=900 for x,y in zip(n0,n1)),f'колпаки: граней было {n0}, стало {n1}');ck(all(y-x<=100 for x,y in zip(n0[1::2],n1[1::2])),'вдали колпак — не больше 50 граней на голову');pg.evaluate("()=>{window.NG88_FORCE=0}");ck(pg.evaluate(CAR)==n0,'праздник кончился — модели прежние')
    ck(pg.evaluate("()=>ngSalute88(1)===false&&!document.querySelector('.ng88-sal')"),'вне праздника салюта нет');cx.close()
    # завод: игровой июль при праздничной дате, игровой декабрь без праздника, выключенный праздник; состояние партии не тронуто
    cx,pg=page(b,'1',412,800);pg.evaluate("t=>{SCN_OFF=true;G=migrate(JSON.parse(t));G.pending=[];hideMainMenu();closeSheet();closePaper();tab='plant';render()}",raw('duryea-1908-10'))
    r=pg.evaluate("""()=>{const j=JSON.stringify(G),a=plantState(G),m=G.m;G.m=6;const b=plantState(G);NG88_FORCE=null;const real=ngDate88();G.m=11;const c=plantState(G);NG88_FORCE=0;const d=plantState(G);NG88_FORCE=1;G.country='in';const e=plantState(G);const g=JSON.parse(j);G.country=g.country;G.m=m;return {jul:[b.sea,b.ng],dec:[c.sea,c.ng],off:d.ng,ind:[e.sea,e.ng],same:JSON.stringify(G)===j};}""")
    ck(r['jul']==['w',1],f'праздник: снег и ёлка в любой месяц партии {r}');ck(r['dec']==['w',1],'декабрь партии — ёлка');ck(r['off'] is None,'выключено — без ёлки');ck(r['ind']==['s',1],'Индия — ёлка без снега');ck(r['same'],'партия не изменилась')
    ck(pg.evaluate("()=>{const L=plgLayout(plantState(G));return !!L.ng&&L.ng.l.length>60&&L.it.some(x=>x.k==='ng88')}"),'ёлка и огни построены')
    try:pg.wait_for_function("()=>PLG.ready&&PLG.frames>3&&PLG.sc.S.ng",timeout=120000);ok=1
    except Exception:ok=0
    ck(ok,'живая сцена завода с ёлкой рисуется');pg.evaluate("()=>document.getElementById('plantBox').scrollIntoView({block:'center'})");t.shot(pg,'plant',1200);ck(pg.evaluate("()=>PLG.fail")==0,'сбоев сцены нет')
    # салют
    ck(pg.evaluate("()=>{celebrate('Победа!','Проверка','🏁');return !!document.querySelector('.ng88-sal')}"),'победа — салют');t.shot(pg,'salute',1500);pg.wait_for_timeout(4200);ck(not pg.query_selector('.ng88-sal'),'салют убирает себя');cx.close()
    # новогодний заезд: из меню, с партией в памяти и записанной; ничего не меняет и возвращает в меню
    cx,pg=page(b,'1',360,640,extra="localStorage.setItem('avt-film','9');");pg.evaluate("t=>{SCN_OFF=true;G=migrate(JSON.parse(t));G.pending=[];save();hideMainMenu();render();showMainMenu();window.J0=JSON.stringify(G);window.K0=JSON.stringify(Object.keys(localStorage).filter(k=>!/sess82|perf83|tips|film|avt-audio|fb89/.test(k)).sort().map(k=>[k,localStorage.getItem(k)]))}",raw('duryea-1908-10'))
    ck(pg.evaluate("()=>{const e=MS.querySelector('.ng88-go');return !!e&&e.getBoundingClientRect().height>=40}"),'кнопка заезда в меню');pg.click('.ng88-go')
    try:pg.wait_for_function("()=>R&&!R.demo&&R.gl&&!R.loading&&(R.film?(filmEnd(),true):true)",timeout=100000);ok=1
    except Exception:ok=0
    ck(ok,'заезд начался');r=pg.evaluate("()=>({n:R.cars.length,len:R.trk.raceLen,terr:R.trk.cfg.terr,me:!!R.me,v:R.me.vtop/Math.max(...R.cars.map(c=>c.vtop)),snow:!!document.querySelector('.ng88-rs')})");ck(r['n']>=5 and 3000<r['len']<4500 and r['terr']=='snow' and r['me'] and r['snow'],f'снежная дорога, соперники: {r}');ck(r['v']>.95,'машина игрока не медленнее соперников')
    pg.wait_for_timeout(1500);t.shot(pg,'race',100);pg.evaluate("()=>{save();resPut83({v:1,key:'x'});R.t=Math.max(R.t,1);R.me.fin=1}")
    try:pg.wait_for_function("()=>!NGR88.on&&!MS.hidden&&!sheet.hidden",timeout=90000);ok=1
    except Exception:ok=0
    ck(ok and 'Победа' in pg.inner_text('#sheet h2').capitalize(),'финиш первым — итог поверх меню');t.shot(pg,'race-end',300)
    ck(pg.evaluate("()=>JSON.stringify(G)===J0"),'партия в памяти — та же');r=pg.evaluate("()=>{const a=Object.fromEntries(JSON.parse(K0)),o=[];Object.keys(localStorage).filter(k=>!/sess82|perf83|tips|film|avt-audio|fb89/.test(k)).forEach(k=>{if(a[k]!==localStorage.getItem(k))o.push(k+': '+String(a[k]).slice(0,60)+' → '+localStorage.getItem(k).slice(0,60));delete a[k];});return o.concat(Object.keys(a));}");ck(not r,f'записи на устройстве — те же {r}');ck(pg.evaluate("()=>ERRLOG.list.length")==0,'журнал ошибок пуст');cx.close()
    b.close()
t.end()
