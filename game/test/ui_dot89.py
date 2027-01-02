# 0.89 (89.13): значок на экране — список заявленных, табло, итоги, таблицы сезона; 360×740 и раскрытый Fold. python3 game/test/ui_dot89.py [папка]
import sys;sys.path.insert(0,__file__.rsplit('/',1)[0])
from playwright.sync_api import sync_playwright
from _ui88 import *
t=T('ui_dot89');ck=t.ck
# левый край имени в каждой строке таблицы: значок и знак игрока не должны его сдвигать
LEFT="""(q)=>[...document.querySelectorAll(q)].map(td=>{const n=[...td.childNodes].find(n=>(n.nodeType===3&&n.textContent.trim())||n.nodeName==='BUTTON');if(!n)return null;const r=document.createRange();r.selectNodeContents(n);return Math.round(r.getBoundingClientRect().left);}).filter(x=>x!==null)"""
POP="()=>{const p=document.getElementById('pop89');return p&&!p.hidden?p.innerText.trim():''}"
HIDE="()=>{const p=document.getElementById('pop89');if(p)p.hidden=true}"
with sync_playwright() as p:
    b=p.chromium.launch(args=ARGS)
    for w,h in ((360,740),(884,1104)):
        pg=t.page(b,w,'duryea-1908-10',h);js=pg.evaluate;tag=f'{w}'
        # список заявленных
        js("()=>{G.y=1909;const rc=RACES.find(r=>r.id==='vanderbilt'&&r.y===1909);G.m=rc.m;G.cash=1e9;G.pending=[];tab='race';render();closeSheet();openRaceSetup(rc.key||rc.id+'-1909');}")
        pg.wait_for_timeout(600);ck(js("()=>!!document.querySelector('#sheet .d89-list')"),tag+': в заявке есть «Кто на старте»')
        pg.click('#sheet .d89-list summary');pg.wait_for_timeout(300)
        n=js("()=>[document.querySelectorAll('#sheet .d89-list tr').length,document.querySelectorAll('#sheet .d89-list tr .d89').length]");ck(n[0]>=6 and n[0]==n[1],f'{tag}: значок у всех заявленных {n}')
        L=js(LEFT,'#sheet .d89-list td');ck(max(L)-min(L)<=1,f'{tag}: имена заявленных на одной вертикали {sorted(set(L))}')
        pg.locator('#sheet .d89-list tr').nth(2).scroll_into_view_if_needed();pg.locator('#sheet .d89-list tr').nth(2).click();pg.wait_for_timeout(200)
        s=js(POP);ck(len(s)>8,f'{tag}: нажатие по строке заявленных — фраза «{s}»');t.shot(pg,tag+'-1-spisok',300);js(HIDE)
        listed=js("()=>[...document.querySelectorAll('#sheet .d89-list .d89')].map(e=>e.dataset.d89.split('~')[0]).sort()")
        # заезд и табло
        js("()=>{RS.mode='drive';ACT.raceGo?ACT.raceGo():RACE_ACT.raceGo();}")
        pg.wait_for_function("()=>R&&R.cars&&R.cars.length",timeout=90000)
        grid=js("()=>R.cars.map(c=>String(c.spec3.color).toLowerCase()).sort()");ck(grid==listed,f'{tag}: список и поле на старте — {len(listed)} и {len(grid)} машин тех же цветов')
        pg.wait_for_timeout(3000);js("()=>{try{if(R.film)filmEnd();}catch(e){}const q=document.getElementById('rTips');if(q)q.hidden=true;R.hold=false;}")
        pg.wait_for_function("()=>document.querySelectorAll('#rBoard .d89').length>0",timeout=120000)
        q=js("()=>{const r=[...document.querySelectorAll('#rBoard>div')].filter(d=>!/sep|foot/.test(d.className));return [r.length,r.filter(d=>d.querySelector('.d89')).length]}");ck(q[0]==q[1] and q[0]>=3,f'{tag}: значок в каждой строке табло {q}')
        hh=js("()=>[...document.querySelectorAll('#rBoard>div')].filter(d=>!/sep|foot/.test(d.className)).map(d=>Math.round(d.getBoundingClientRect().height))");ck(max(hh)<=22 and js("()=>[...document.querySelectorAll('#rBoard>div')].some(d=>d.querySelector('.tyd89'))"),f'{tag}: строка табло — в одну линию, с точкой шин {hh}')
        wd=js("()=>[...document.querySelectorAll('#rBoard .d89')].map(e=>Math.round(e.getBoundingClientRect().width))");ck(max(wd)<=10,f'{tag}: значки табло одной ширины {wd}')
        bb=pg.locator('#rBoard .d89').first.bounding_box();pg.mouse.click(bb['x']+bb['width']/2,bb['y']+bb['height']/2);pg.wait_for_timeout(200)
        s=js(POP);ck(len(s)>8,f'{tag}: касание значка в табло — фраза «{s}»');ck(js("()=>!document.querySelector('.ord83')"),tag+': касание значка не открывает приказы');t.shot(pg,tag+'-2-tablo',200);js(HIDE)
        # итоги: половина — сход
        cars=js("()=>{R.cars.forEach((c,i)=>{if(i%3===1){c.dnf='мотор';c.fin=null;c.prog=100;}else{c.fin=1000+i;c.prog=1e9;}});const o=R.cars.map(c=>[c.drvName,String(c.spec3.color).toLowerCase(),c.you?1:0]);finishRace(false);return o;}")
        pg.wait_for_timeout(1500);js("()=>{try{closePaper()}catch(e){}}");pg.wait_for_timeout(6500)
        r=js("()=>[...document.querySelectorAll('#sheet table.pl.res tr')].filter(tr=>tr.querySelector('td')).map(tr=>{const e=tr.querySelector('.d89'),td=tr.children[1],n=[...td.childNodes].find(n=>n.nodeType===3&&n.textContent.trim());return [n?n.textContent:'',e?e.dataset.d89.split('~')[0]:'',tr.className,tr.children[0].textContent]})")
        ck(len(r)>=8 and all(x[1] for x in r),f'{tag}: значок у каждой строки итогов ({len(r)})');ck(any(x[3]=='—' for x in r),tag+': в таблице есть сошедшие')
        col={x[0]:x[1] for x in cars};bad=[x for x in r if x[2]!='you' and col.get(x[0])!=x[1]];ck(not bad,f'{tag}: цвет строки = цвет кузова в заезде {bad[:3]}')
        L=js(LEFT,'#sheet table.pl.res td:nth-child(2)');ck(max(L)-min(L)<=1,f'{tag}: имена в итогах на одной вертикали {sorted(set(L))}')
        js("()=>{const e=document.querySelector('#sheet table.pl.res');e.scrollIntoView({block:'start'});}");pg.wait_for_timeout(200)
        pg.locator('#sheet table.pl.res tr').nth(2).click();pg.wait_for_timeout(200);s=js(POP);ck(len(s)>8,f'{tag}: нажатие по строке итогов — фраза «{s}»');t.shot(pg,tag+'-3-itogi',200);js(HIDE)
        # таблицы сезона
        js("()=>{closeSheet();const ch=champsOf(1909);G.pending=[];tab='race';render();const d=document.createElement('div');d.id='ss89';d.style.cssText='position:fixed;inset:0;z-index:50;overflow:auto;padding:8px;background:var(--bg,#14161b)';d.innerHTML=ch.map(id=>champBlock(G,id,1909)).join('')+dchBlock(G,1909);document.body.appendChild(d);}")
        q=js("()=>{const r=[...document.querySelectorAll('#ss89 table.pl tr')].filter(tr=>tr.querySelector('td'));return [r.length,r.filter(tr=>tr.querySelector('.d89')).length]}");ck(q[0]>=3 and q[0]==q[1],f'{tag}: значок у каждой строки таблиц сезона {q}')
        t.shot(pg,tag+'-4-sezon',300)
        er=js("()=>ERRLOG.list.map(x=>x.msg).concat(ERRLOG.quiet.map(q=>q.msg+' '+q.st)).filter(x=>/d89|77j/.test(x)).slice(0,4)");ck(not er,f'{tag}: тихие ошибки раздела: {str(er)[:400]}')
        pg.context.close()
    b.close()
t.end()
