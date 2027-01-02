# 0.89 (89.15): чемпион на экране — вручение на весь экран, экстренный выпуск, кабинет, таблица личного зачёта, карьера; 360×740 и 884×1104
import sys
sys.path.insert(0,__file__.rsplit('/',1)[0])
from _ui88 import *
from playwright.sync_api import sync_playwright
t=T('ui_champ89')
SEAS="""([id,y,who])=>{const s=G;s.y=y;evHold=0;G.pending=[];const me={n:who==='me'?meName(s):'Спенсер Уишарт',id:who==='me'?meKey(s):'',mq:s.company,mine:1};const A=who==='riv'?{n:'Барни Олдфилд',mq:'Stutz'}:me,R=[{n:'Ральф Де Пальма',mq:'Mercer'},{n:'Барни Олдфилд',mq:'Stutz'},{n:'Гарри Грант',mq:'Alco'},{n:'Луис Странг',mq:'Buick'},{n:'Джордж Робертсон',mq:'Simplex'}];
 champRaces(id,y).forEach((rc,i)=>{s.m=rc.m;if(id==='wc'&&who==='drv'){s.formula=s.formula||{};const F=formulaAt(y);if(F&&!s.formula[F.id])s.formula[F.id]={lv:3};}const L=(i%4===2?[R[0],me,...R.slice(1)]:[me,...R]);const md=s.models.find(m=>m.status==='prod'&&!isMoto(m)&&!isTruck(m));const res=L.map((o,j)=>({pos:j+1,name:o.mq,drv:o.n,you:o===me,fin:100+j*.4,dnf:null}));gap89(s,rc,res,{len:rc.km*1000/90});champRecord(s,rc,L.map(o=>({name:o.mq})));dchRecord(s,rc,L);s.raceLog.push({y,key:rc.key,name:rc.name,model:md.name,place:L.indexOf(me)+1,drv:me.n,major:!!rc.major,team:[L.indexOf(me)+1]});s.cres[rc.key]={w:L[0].mq,d:L[0].n,me:1,c:''};});
 champFinish(s,id,y);tab='plant';render();return [G.pending.length,G.pending.map(p=>p.title)];}"""
STU="()=>[...document.querySelectorAll('.cer89 img.car3d,.x89 img.car3d')].every(i=>i.classList.contains('ready'))"
def wait(pg,n=60):
    for _ in range(n):
        if pg.evaluate(STU):return True
        pg.wait_for_timeout(300)
    return False
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=ARGS)
    for w,h in ((360,740),(884,1104)):
        pg=t.page(b,w,'duryea-1908-10',h);pg.evaluate("()=>{window.NG88_FORCE=1}")
        r=pg.evaluate(SEAS,['aaa',1909,'me']);t.ck(r[0]==1,f'{w}: одно событие {r}')
        t.ck(pg.evaluate("()=>!!document.querySelector('.cer89')&&!!document.querySelector('.paper.x89')"),f'{w}: вручение поверх выпуска')
        t.ck(wait(pg),f'{w}: снимок машины готов');pg.wait_for_timeout(1500);t.shot(pg,f'cer-{w}')
        o=pg.evaluate("()=>{const e=document.querySelector('.cer89'),b=document.querySelector('.cer-btn').getBoundingClientRect();return [e.scrollWidth<=innerWidth,b.bottom<=innerHeight+1,b.height]}");t.ck(o[0],f'{w}: вручение не шире экрана');t.ck(o[1],f'{w}: кнопка видна без прокрутки {o}');t.ck(o[2]>=44,f'{w}: кнопка крупная')
        pg.mouse.click(w/2,h/2);[pg.wait_for_timeout(300) for _ in range(20) if pg.evaluate("()=>!!document.querySelector('.cer89')")];t.ck(pg.evaluate("()=>!document.querySelector('.cer89')"),f'{w}: касание закрывает вручение')
        t.ck(wait(pg),f'{w}: снимок в газете');t.shot(pg,f'paper-{w}')
        q=pg.evaluate("()=>{const a=document.querySelector('.paper.x89');return [a.scrollWidth-a.clientWidth,a.scrollHeight,a.clientHeight,[...a.querySelectorAll('*')].filter(e=>!e.closest('.ph89')&&e.getBoundingClientRect().right>a.getBoundingClientRect().right+1).length]}");t.ck(q[0]<=1,f'{w}: газета не листается вбок {q}');t.ck(q[3]==0,f'{w}: ничего не вылезает {q}')
        for i in range(1,5):
            if q[1]>q[2]*i:pg.evaluate("(y)=>{document.querySelector('.paper.x89').scrollTop=y}",q[2]*i*.93);t.shot(pg,f'paper-{w}-{i}',300)
        t.taps(pg,f'газета {w}','.paper.x89 .p-btns button')
        pg.evaluate("()=>document.querySelector('.paper.x89 .p-btns button').click()");pg.wait_for_timeout(500);t.ck(pg.evaluate("()=>!G.pending.length&&document.getElementById('paperWrap').hidden"),f'{w}: выпуск закрыт')
        pg.evaluate("()=>{render()}");pg.wait_for_timeout(300);t.ck(pg.evaluate("()=>!document.querySelector('.cer89')"),f'{w}: праздник — один раз')
        # кабинет, повтор, архив
        pg.evaluate("()=>{const d=document.createElement('div');d.id='t89';openSheet(trophyCabinetCard(G))}");t.shot(pg,f'cab-{w}');t.ck(pg.evaluate("()=>document.querySelectorAll('.tro89-row button').length")==2,f'{w}: на верхней полке два кубка')
        pg.evaluate("()=>document.querySelector('.tro89-row button').click()");pg.wait_for_timeout(900);t.ck(pg.evaluate("()=>!!document.querySelector('.cer89')"),f'{w}: повтор вручения из кабинета');pg.evaluate("()=>document.querySelector('.cer-btn').click()");pg.wait_for_timeout(600);t.shot(pg,f'cup-{w}')
        t.ck(pg.evaluate("()=>{closeSheet();const i=G.papers.findIndex(p=>p.ch89);ACT.reopenPaper({k:i});const ok=!!document.querySelector('.paper.x89');closePaper();return ok}"),f'{w}: выпуск открывается из архива')
        pg.evaluate("()=>{openSheet(champBlock(G,'aaa',1909))}");t.shot(pg,f'table-{w}');pg.evaluate("()=>closeSheet()")
        # только гонщик (нанятый пилот), третий титул подряд, мировой титул
        pg.evaluate(SEAS,['aaa',1910,'drv']);wait(pg);pg.evaluate("()=>document.querySelector('.cer-btn').click()");pg.wait_for_timeout(700);t.shot(pg,f'paper2-{w}');pg.evaluate("()=>{G.pending=[];closePaper()}")
        t.load(pg,raw('ford-1970-03'));pg.evaluate(SEAS,['wc',1971,'drv']);wait(pg);pg.wait_for_timeout(800);t.shot(pg,f'cer-wc-{w}');pg.evaluate("()=>document.querySelector('.cer-btn').click()");pg.wait_for_timeout(700);t.shot(pg,f'paper-wc-{w}')
        # карьера: чемпион серии
        pg.evaluate("""()=>{G.pending=[];closePaper();racerNew('custom','uk',1965,'Тест','normal');const s=G;G.pending=[];const o=seats84('f1',1965)[0];s.racer.team=Object.assign({},o,{y0:1965,yTo:1966,sal:100,sh:.4,bonus:0,lead:1});delete s.racer.team.y;inject84(s);rounds84('f1',1965).forEach((rc,i)=>{s.y=1965;s.m=rc.m;const me={n:s.racer.name,id:'me',mq:o.n,mine:1},r={n:'Джеки Стюарт',mq:'BRM'};dchRecord(s,rc,i%3?[me,r]:[r,me]);s.raceLog.push({y:1965,key:rc.key,name:rc.name,place:i%3?1:2,drv:s.racer.name,team:[1]});});s.y=1966;s.m=0;G.pending=[];year84(s,1965);tab='plant';render();}""")
        wait(pg);pg.wait_for_timeout(600);t.ck(pg.evaluate("()=>!!document.querySelector('.cer89')"),f'{w}: вручение в карьере');t.shot(pg,f'cer-rx-{w}');pg.evaluate("()=>document.querySelector('.cer-btn').click()");pg.wait_for_timeout(700);t.shot(pg,f'paper-rx-{w}')
        pg.close()
    b.close()
t.end()
