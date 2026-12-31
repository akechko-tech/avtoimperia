# 88.1, 88.7, 88.8: экраны на телефоне — название фирмы при покупке и позже, страница гонщика-владельца, торги. python3 game/test/ui_firm88.py [папка]
import sys;sys.path.insert(0,__file__.rsplit('/',1)[0])
from playwright.sync_api import sync_playwright
from _paths import DIST_URL
import gzip,base64
out=sys.argv[1] if len(sys.argv)>1 else ''
bad=[];n=0
def ck(v,t):
    global n
    if v:n+=1
    else:bad.append(t);print('ПРОВАЛ:',t)
def save(nm):
    t=open(__file__.rsplit('/',1)[0]+f'/saves/{nm}.txt',encoding='utf8').read().strip();return gzip.decompress(base64.b64decode(''.join(t.split(':')[1].split()))).decode('utf8')
MS,DU=save('ms-1906-05'),save('duryea-1908-10')
with sync_playwright() as p:
    b=p.chromium.launch(args=['--allow-file-access-from-files']);pg=b.new_page(viewport={'width':360,'height':800},device_scale_factor=1.5);er=[];pg.on('pageerror',lambda e:er.append(str(e)[:300]))
    pg.add_init_script("localStorage.setItem('avt-audio',JSON.stringify({music:false,sfx:false,demo:false}));localStorage.setItem('avt-tips3d','9')")
    pg.goto(DIST_URL);pg.wait_for_timeout(700);js=pg.evaluate;pg.mouse.click(10,10);pg.wait_for_timeout(300);pg.click('[data-act=newgame]');pg.wait_for_timeout(200)
    for q in ('[data-act=ngDir][data-v=race]','[data-act=country][data-v=fr]','[data-act=rpick][data-v=custom]','[data-act=startracer]'):js("(q)=>document.querySelector(q).click()",q);pg.wait_for_timeout(200)
    def shot(nm):
        pg.wait_for_timeout(600)
        if out:pg.screenshot(path=f'{out}/{nm}.png')
        w=js("()=>[document.documentElement.scrollWidth,innerWidth]");ck(w[0]<=w[1]+1,f'{nm}: шире экрана {w}');t=js("()=>document.body.innerText");ck('undefined' not in t and 'NaN' not in t and 'Гонщик-основатель' not in t,f'{nm}: undefined на экране');return t
    load="(t)=>{G=migrate(JSON.parse(t));G.pending=[];evHold=0;closeSheet();try{closePaper()}catch(_){}tab='log';render();scrollTo(0,0)}"
    clear="()=>{G.pending=[];try{closePaper()}catch(_){}render()}"
    # покупка под своим именем
    js(load,MS);js("()=>{G.cash=3e5;tab='log';render();const o=bizList87(G,'car','us').find(x=>x.key==='Duryea');ACT.biz87({v:'buy',k:'car',c:'us',i:String(o.i)})}");t=shot('1-buy');ck('Название фирмы'.lower() in t.lower() and pg.input_value('#coNm88')=='Duryea','поле с историческим именем')
    pg.fill('#coNm88','Ford');pg.click('[data-act=biz87][data-v=lead]');pg.wait_for_timeout(300);ck(js("()=>isRacer(G)&&!!document.querySelector('[data-act=biz87][data-v=lead]')"),'«Ford» не проходит');shot('1-ford')
    pg.fill('#coNm88','MS Motors');pg.click('[data-act=biz87][data-v=lead]');pg.wait_for_timeout(300);ck(pg.input_value('#coNm88')=='MS Motors','имя перешло в следующий лист');shot('2-lead');pg.click('[data-act=bizgo87]');pg.wait_for_timeout(900);ck(js("()=>G.company")=='MS Motors','во главе «MS Motors»');shot('2-paper');js(clear);ck('ms motors' in pg.inner_text('#co').lower(),'шапка: новое имя')
    # переименование
    js(load,DU);js("()=>document.getElementById('fc-co88')&&document.getElementById('fc-co88').scrollIntoView({block:'center'})");shot('3-emp');ck(js("()=>{const e=document.getElementById('fc-co88');return !!e&&e.getBoundingClientRect().height>40}"),'карточка фирмы видна в «Империи»')
    js("()=>document.querySelector('#fc-co88 [data-act=coEd88]').click()");shot('3-ren');pg.fill('#coNm88','MS Motors');pg.click('[data-act=coGo88]');pg.wait_for_timeout(700);shot('3-paper');js(clear);ck(js("()=>G.company")=='MS Motors' and 'ms motors' in pg.inner_text('#co').lower(),'переименована');js("()=>document.getElementById('fc-co88').scrollIntoView({block:'center'})");ck('Бывшая «Duryea»' in shot('3-after'),'«бывшая» — в карточке')
    # гонщик-владелец
    js("()=>{tab='plant';render();document.getElementById('fc-own88').scrollIntoView({block:'center'})}");shot('4-plant');pg.click('#fc-own88 .btn');t=shot('4-me');ck('послужной список' in t.lower() and 'способности' in t.lower(),'страница гонщика');js("()=>document.getElementById('sheetBody').scrollTo(0,9e3)");shot('4-me-b')
    js("()=>{closeSheet();G.y=1909;G.m=0;const k=RACES.find(r=>r.y===1909&&r.m>=0&&raceStatus(r,G)[2]);if(!k){for(const r of RACES){if(r.y<1909||r.y>1911)continue;G.y=r.y;G.m=r.m;if(raceStatus(r,G)[2]){openRaceSetup(r.key);break;}}}else openRaceSetup(k.key);if(RS){RS.entries[0].drv='me';RS.open=0;renderRaceSetup();}}");js("()=>{const e=document.querySelector('[data-act=ownMe88]');e&&e.scrollIntoView({block:'center'})}");shot('5-entry');ck(js("()=>!!document.querySelector('[data-act=ownMe88]')"),'строка в заявке ведёт к способностям')
    js("()=>document.querySelector('[data-act=ownMe88]').click()");pg.wait_for_timeout(300);js("()=>document.querySelector('[data-act=ownBack88]').click()");pg.wait_for_timeout(300);ck(js("()=>!!document.querySelector('[data-act=raceGo]')"),'назад к заявке')
    js("()=>{RS.mode='sim';const rc=raceByKey(RS.key);RS=null;closeSheet();const md=G.models.find(m=>!isMoto(m)),r=(o)=>Object.assign({you:true,cls:'car',dnf:null,pos:1,name:G.company,label:md.name,drv:'MS',drvId:'me',md,prep:2,fin:100},o);raceResults(rc,[r({}),{cls:'car',pos:2,name:'Fiat',drv:'А',fin:110},{cls:'car',pos:3,name:'Benz',drv:'Б',fin:120}],'sim',{});}");pg.wait_for_timeout(900);js("()=>{try{closePaper()}catch(_){}document.querySelectorAll('.cel,#cel').forEach(e=>e.hidden=true);const e=document.getElementById('own88');e&&e.scrollIntoView({block:'center'})}");shot('6-res');ck(js("()=>{const e=document.getElementById('own88');return !!e&&/Для гонщика/i.test(e.innerText)&&/Счёт гонщика: 74/.test(e.innerText)}"),'в итогах — «Для гонщика»')
    # торги
    js(load,MS);js("()=>{G.y=1925;G.m=4;G.cash=4e5;G.racer.nat='us';G.racer.car=null;G.racer.team=null;G.pending=[];aucRacer88(Object.assign(G,{m:5}));render()}");pg.wait_for_timeout(700);shot('7-event');js("()=>{const e=G.pending.find(x=>/Mercer/.test(x.title));G.pending=[];try{closePaper()}catch(_){}render();aucSheet88()}");t=shot('7-bid');ck('Mercer' in t and 'шанс' in t,'лист ставки');pg.click('[data-act=au88mode][data-v=lead]');shot('7-lead');js("()=>{closeSheet();tab='fin';render();scrollTo(0,0)}");ck('Идут торги'.lower() in shot('7-fin').lower(),'карточка торгов')
    ck(not er,'ошибки страницы: '+' | '.join(er[:3]));b.close()
print('ui_firm88: '+(f'ПРОВАЛОВ: {len(bad)}, ' if bad else '')+f'ok {n}');sys.exit(1 if bad else 0)
