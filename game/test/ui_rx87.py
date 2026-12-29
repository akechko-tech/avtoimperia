# 0.86: экраны гонщика на телефоне — заявка с договором и сравнением машин, вложения, своё дело, дисциплины, репутация фирмы. python3 game/test/ui_rx87.py [папка]
import sys;sys.path.insert(0,__file__.rsplit('/',1)[0])
from playwright.sync_api import sync_playwright
from _paths import DIST_URL
out=sys.argv[1] if len(sys.argv)>1 else ''
bad=[];n=0
def ck(v,t):
    global n
    if v:n+=1
    else:bad.append(t);print('ПРОВАЛ:',t)
SAVE=open(__file__.rsplit('/',1)[0]+'/saves/ms-1903-08.txt',encoding='utf8').read().strip()
import gzip,base64
RAW=gzip.decompress(base64.b64decode(SAVE.split(':')[1])).decode('utf8') if SAVE.startswith('AVTZ:') else SAVE
with sync_playwright() as p:
    b=p.chromium.launch(args=['--allow-file-access-from-files']);pg=b.new_page(viewport={'width':390,'height':844},device_scale_factor=1.5);er=[];pg.on('pageerror',lambda e:er.append(str(e)[:300]))
    pg.add_init_script("localStorage.setItem('avt-audio',JSON.stringify({music:false,sfx:false,demo:false}));localStorage.setItem('avt-tips3d','9')")
    pg.goto(DIST_URL);pg.wait_for_timeout(700);js=pg.evaluate;pg.mouse.click(10,10);pg.wait_for_timeout(300);pg.click('[data-act=newgame]');pg.wait_for_timeout(200)
    for q in ('[data-act=ngDir][data-v=race]','[data-act=country][data-v=fr]','[data-act=rpick][data-v=custom]','[data-act=startracer]'):pg.evaluate("(q)=>document.querySelector(q).click()",q);pg.wait_for_timeout(200)
    def shot(nm):
        pg.wait_for_timeout(700)
        if out:pg.screenshot(path=f'{out}/{nm}.png')
        w=js("()=>[document.documentElement.scrollWidth,innerWidth]");ck(w[0]<=w[1]+1,f'{nm}: шире экрана {w}')
        t=js("()=>document.body.innerText");ck('undefined' not in t and 'NaN' not in t,f'{nm}: undefined на экране')
    js("()=>{Math.random=(()=>{let a=4242;return()=>{a=(a*16807)%2147483647;return a/2147483647;};})();}")
    js("(t)=>{G=migrate(JSON.parse(t));G.pending=[];evHold=0;closeSheet();try{closePaper()}catch(_){}jr84On();inject84(G);tab='plant';render();scrollTo(0,0)}",RAW)
    shot('1-me');js("()=>{const e=[...document.querySelectorAll('h2')].find(x=>x.textContent==='Дисциплины');e&&e.scrollIntoView({block:'center'})}");shot('1-disc');ck(js("/Дисциплины/i.test(document.body.innerText)"),'карточка дисциплин')
    # гонка команды: заявка
    js("()=>{const s=G,X=s.racer;if(!X.team)X.team={n:'Panhard et Levassor',c:'fr',sal:300,sh:.4,bonus:100,until:mi(s)+20,from:mi(s)};if(!X.car)racerBuy(0);G.pending=[];const y0=s.y,m0=s.m;for(const r of RACES){if(!(r.y>y0||r.y===y0&&r.m>=m0)||!racerPrivOk(r)||!dutyCt87(s,r))continue;s.y=r.y;s.m=r.m;if(racerStatus(r,s)[2]&&dutyDue87(s).length){racerOpenRace(r.key);break;}}}");shot('2-entry')
    js("()=>{const e=[...document.querySelectorAll('.label')].find(x=>x.textContent==='Сравнение машин');e&&e.scrollIntoView({block:'center'})}");shot('2-compare');ck(js("/на тонну/i.test(document.body.innerText)&&/По договору вы едете/i.test(document.body.innerText)"),'сравнение и обязанность')
    js("()=>{closeSheet();const s=G,rc=dutyDue87(s)[0];if(rc){dutyAsk87(s,rc);render();}}");shot('3-ask');js("()=>{G.pending=[];try{closePaper()}catch(_){}closeSheet();render();}")
    # вложения
    js("()=>{G.cash=52000;tab='fin';render();scrollTo(0,0)}");shot('4-fin');js("()=>{document.getElementById('sec-inv87').scrollIntoView({block:'start'})}");shot('4-inv')
    pg.click('[data-act=inv87][data-k=dep]');shot('4-dep');pg.click('[data-act=inv87b]');pg.wait_for_timeout(200);ck(js("G.inv.dep>1000"),'деньги на вкладе')
    js("()=>{invDo87(G,'st','buy',8000);render();document.getElementById('sec-inv87').scrollIntoView({block:'start'})}");shot('4-mine')
    # своё дело
    js("()=>{G.cash=60000;G.pending=[];tab='fin';render();scrollTo(0,0)}");shot('5-fin');pg.click('#sec-finbiz87 [data-act=biz87][data-v=buy]');shot('5-sheet');ck(js("()=>/гоняться дальше/i.test(document.body.innerText)"),'84.16: лист покупки из «Финансов»');js("()=>closeSheet()")
    js("()=>{G.cash=4500;G.pending=[];tab='plant';render();scrollTo(0,0)}");pg.wait_for_timeout(300)
    if js("()=>!!document.querySelector('[data-act=biz87go][data-k=buy]')"):
        pg.click('[data-act=biz87go][data-k=buy]');shot('5-go');ck(js("()=>{const e=document.getElementById('sec-biz87');return !!e&&tab==='log'&&Math.abs(e.getBoundingClientRect().top)<200&&/По карману/i.test(e.innerText)}"),'84.13: советник ведёт прямо к покупке, раздел раскрыт')
    else:ck(False,'84.13: у советника нет кнопки «Купить»')
    js("()=>{G.cash=900000;tab='log';render();const e=[...document.querySelectorAll('h2,summary')].find(x=>/Своё дело/.test(x.textContent));e&&e.scrollIntoView({block:'start'})}");shot('5-biz');js("()=>scrollBy(0,560)");shot('5-biz-b')
    js("()=>{const e=document.querySelector('[data-act=bizk87][data-v=moto]');e&&e.click();}");shot('5-moto');js("()=>document.querySelector('[data-act=bizm87][data-v=buy]').click()");js("()=>{const e=document.querySelector('[data-act=bizc87][data-v=it]');e&&e.click();const h=[...document.querySelectorAll('h3')].find(x=>/куп/i.test(x.textContent));h&&h.scrollIntoView({block:'start'})}");shot('5-buy-it')
    js("()=>{const o=bizList87(G,'moto','it')[0]||bizList87(G,'car','it')[0];ACT.biz87({v:'lead',k:o.kind,c:o.c,i:String(o.i)});}");shot('5-ask');js("()=>{closeSheet();const o=bizList87(G,'car','it')[0];firmBuy87(G,o);G.pending=[];step();G.pending=[];tab='log';render();scrollTo(0,0)}");shot('6-firms');ck(js("/Мои фирмы/i.test(document.body.innerText)"),'свои фирмы на экране')
    # фирма и её репутация
    js("()=>{bizFound87({kind:'car',opt:'scratch',name:'Проба'});G.pending=[];for(let i=0;i<9;i++){step();G.pending=[];}repHit87(G,4,'сорван заказ');try{closePaper()}catch(_){}closeSheet();tab='plant';render();scrollTo(0,0)}");shot('7-plant');js("()=>ACT.rep87()");shot('7-rep');ck(js("/Репутация \\d+ из 100/i.test(document.body.innerText)&&/Сняли/i.test(document.body.innerText)"),'список причин')
    js("()=>{closeSheet();const m=G.models[0];G.def87={id:m.id,n:m.name,what:'рулевая тяга ломается на ходу',c:'fr',all:5200,quiet:1800,dead:2,t:mi(G)};const f=repBig87;pushEvent({kicker:'Опасный дефект',own:1,noArt:1,sad:1,loud:1,title:`«${m.name}»: рулевая тяга ломается на ходу`,deck:'Франция: погибли 2 человека',text:'Машину не удержать: она уходит с дороги.',choices:[['Признать и отозвать все · $5 200','rep87:own'],['Тихо чинить у дилеров · $1 800','rep87:quiet'],['Отрицать','rep87:deny']]},true);render();}");shot('8-defect')
    # новая игра: мотоцикл с 1907 года
    js("()=>{G.pending=[];try{closePaper()}catch(_){}closeSheet();DISC85='moto';racerNew('custom','uk',1912,'Том Уилс','normal');racerIntro(G);DISC85='car';tab='plant';render();}");shot('9-moto1912');js("()=>{const e=G.pending[0];resolve(e.choices[0][1]);try{closePaper()}catch(_){}closeSheet();tab='race';render();scrollTo(0,0)}");shot('9-moto-race')
    ck(not er,'ошибки страницы: '+' | '.join(er[:3]));b.close()
print('ui_rx87: '+(f'ПРОВАЛОВ: {len(bad)}, ' if bad else '')+f'ok {n}');sys.exit(1 if bad else 0)
