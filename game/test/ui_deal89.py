# 89.17: экран покупки марки — блок «Что вы получите» без прокрутки, карточка модели, узлы, список с метками, торги; 360×740 и раскрытый Fold. python3 game/test/ui_deal89.py [папка]
import sys;sys.path.insert(0,__file__.rsplit('/',1)[0])
from playwright.sync_api import sync_playwright
from _ui88 import *
t=T('ui_deal89');ck=t.ck
IX="(n)=>COMPS.us.findIndex(x=>x.n===n)"
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=ARGS)
    for w,h in ((360,740),(884,1104)):
        pg=t.page(b,w,'duryea-1908-10',h);js=pg.evaluate;tg=f'{w}'
        js("()=>{G.y=1909;G.m=9;G.pending=[];render();}");i=js(IX,'Pierce-Arrow')
        js("(i)=>{openDeal('us',i,{st:1,mode:'int'});}",i);pg.wait_for_function("()=>/За первый год/.test(document.getElementById('sheetBody').innerText)",timeout=30000)
        r=js("()=>{const g=document.querySelector('.get89').getBoundingClientRect(),b=document.getElementById('sheetBody');return [g.top,g.bottom,innerHeight,b.scrollTop,b.scrollWidth,b.clientWidth]}")
        ck(r[0]>=0 and r[1]<=r[2] and r[3]==0,f'{tg}: «Что вы получите» видно без прокрутки {r}');ck(r[4]<=r[5]+1,f'{tg}: лист без прокрутки вбок {r}')
        t.shot(pg,f'{tg}-1-blok');t.taps(pg,tg,'#sheetBody .btn')
        pg.wait_for_timeout(1500);ck(js("()=>[...document.querySelectorAll('.pair89 img')].filter(e=>e.src.length>5000).length")==2,f'{tg}: нарисованы обе машины — марки и ваша')
        js("()=>{document.querySelector('.pair89').scrollIntoView();}");t.shot(pg,f'{tg}-2-model')
        js("()=>document.querySelector('#sheetBody [data-k=nd89]').click()");pg.wait_for_timeout(300);n=js("()=>[document.querySelectorAll('#sheetBody .nd83').length,document.getElementById('sheetBody').scrollTop]");ck(n[0]==6 and n[1]>0,f'{tg}: узлы раскрылись, прокрутка на месте {n}');t.shot(pg,f'{tg}-3-uzly')
        js("()=>{const e=[...document.querySelectorAll('#sheetBody .label')].find(x=>/О марке/.test(x.textContent));e.scrollIntoView();}");t.shot(pg,f'{tg}-4-marka')
        js("()=>document.querySelector('#sheetBody [data-k=mode][data-v=sub]').click()");pg.wait_for_timeout(500);ck('Дивиденды:' in js("()=>document.querySelector('.get89').innerText"),f'{tg}: переключатель сразу меняет блок');js("()=>{document.getElementById('sheetBody').scrollTop=0}");t.shot(pg,f'{tg}-5-dochernyaya')
        # сделка: всё, что обещано, — в партии, новый мотор — в конструкторе
        v=js("()=>[coBlock80(G,'int'),document.getElementById('sheetBody').innerText.length]")
        js("()=>document.querySelector('#sheetBody [data-k=mode][data-v=int]').click()");pg.wait_for_timeout(900);ck(bool(v[0]) and js("()=>/Совладельцы \\(\\d+ %\\) против/.test(document.querySelector('.warn89').innerText)&&document.querySelector('#sheetBody [data-act=negGo]').disabled"),f'{tg}: вето совладельцев видно до нажатия')
        js("()=>{G.partners=[];G.investor=null;G.cash=2e7;document.querySelector('#sheetBody [data-k=mode][data-v=int]').click();}");pg.wait_for_timeout(1500);js("()=>{document.querySelector('#sheetBody [data-act=negK][data-v=\"1.4\"]').click();}");pg.wait_for_timeout(500)
        js("()=>document.querySelector('#sheetBody [data-act=negGo]').click()");pg.wait_for_timeout(600);js("()=>{const e=document.querySelector('#sheetBody [data-act=negAsk]');e&&e.click();}");pg.wait_for_timeout(600);x=js("()=>[NEG&&NEG.done,G.models[G.models.length-1].name,(G.custom||[]).map(c=>c.name)]");ck(x[0]=='yes' and 'Pierce' in x[1] and len(x[2])>0,f'{tg}: сделка закрыта, модель и узел пришли {x}');t.shot(pg,f'{tg}-6-zakryta')
        js("()=>{negEnd();G.pending=[];openDesigner('lux');}")
        pg.wait_for_timeout(700);y=js("()=>document.body.innerText.includes('Pierce-Arrow')||document.body.innerHTML.includes('m89e')");ck(y,f'{tg}: новый узел виден в конструкторе');t.shot(pg,f'{tg}-7-konstruktor')
        js("()=>{closeSheet();draft=null;jumpTo(G,'market','deals');}");pg.wait_for_timeout(500);js("()=>{const e=document.querySelector('[data-act=dealOpen]');e&&e.scrollIntoView({block:'center'});}")
        ok=js("()=>!!document.querySelector('[data-act=dealOpen]')");ck(ok,f'{tg}: список марок открыт')
        if ok:
            pg.wait_for_function("()=>/Сверху — выгоднее/.test(document.body.innerText)",timeout=60000);t.shot(pg,f'{tg}-8-spisok')
        js("(i)=>{G.pending=[];aucStart(G,'us',i,{who:'кредиторы',kind:'bankrupt',txt:'Winton закрывает дело.'});G.pending=[];openAuction();}",js(IX,'Winton'));pg.wait_for_timeout(1500);ck('Что вы получите' in js("()=>document.getElementById('sheetBody').innerText"),f'{tg}: на торгах — тот же блок');t.shot(pg,f'{tg}-9-torgi')
        pg.context.close()
    b.close()
t.end()
