# 0.89 (89.9, 89.11, 89.18): коллекция достижений в «Империи», лестница показателя, раскрытие щита, лицензия, уровни на карточках гонок
#   python3 game/test/ui_ach89.py [папка снимков]
from _ui88 import *
import _ui88
from _paths import GAME_URL
_ui88.DIST_URL=GAME_URL   # щиты и шрифты лежат рядом со страницей docs
from playwright.sync_api import sync_playwright
t=T('ui_ach89')
# картина в щите: сцена нарисована вместе с машиной (sh89Scene ставит cv.ok), а не один фон
CAR="(q)=>{const L=[...document.querySelectorAll(q+' .sh89-pic')].filter(e=>e.querySelector('canvas,img'));return L.length>1&&[...SC89.cache.values()].length>0&&[...SC89.cache.values()].every(c=>c.ok);}"
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=ARGS)
    for w,h in((360,740),(884,1104)):
        pg=t.page(b,w,'duryea-1908-10',h)
        pg.evaluate("()=>{tab='log';render();const e=document.getElementById('fc-ach80');if(e&&e.classList.contains('folded'))e.querySelector('.f81-h').click();const q=document.getElementById('fc-ach80');q&&scrollTo(0,q.getBoundingClientRect().top+scrollY-80);}");pg.wait_for_timeout(400)
        t.ck(pg.evaluate("()=>!document.querySelector('#fc-ach80 .off89')&&document.querySelectorAll('#fc-ach80 .on89').length===8"),f'{w}: сначала — только взятые, не больше восьми')
        t.shot(pg,f'ach0-{w}',2500);pg.click('#fc-ach80 [data-k=ach89all]');pg.wait_for_timeout(400)
        r=pg.evaluate("()=>{const e=document.getElementById('fc-ach80');return e?{n:e.querySelectorAll('[data-act=ach89s]').length,off:e.querySelectorAll('.off89').length,t:e.innerText}:null}")
        t.ck(r and r['n']>=7 and r['off']>=4,f'{w}: щиты взятые и не взятые {r and (r["n"],r["off"])}');t.ck(r and '— 48' in r['t'] and '— 4:' in r['t'],f'{w}: счёт фирмы и гонщика')
        t.shot(pg,f'ach-{w}',2500)
        t.taps(pg,f'ach-{w}','#fc-ach80 button,#fc-ach80 summary')
        pg.evaluate("()=>document.querySelector('#fc-ach80').scrollIntoView()");pg.wait_for_timeout(1500)
        t.ck(pg.evaluate(CAR,'#fc-ach80 .on89'),f'{w}: в щитах коллекции видна машина')
        over=pg.evaluate("()=>[...document.querySelectorAll('#fc-ach80 *')].filter(e=>e.scrollWidth>e.clientWidth+2&&getComputedStyle(e).overflowX==='visible'&&e.clientWidth>0&&!e.closest('svg')&&!e.closest('.sh89')).map(e=>e.className+':'+e.innerText.slice(0,30)).slice(0,4)")
        t.ck(not over,f'{w}: текст не вылезает {over}')
        for k in('me:club','me:world','cars'):
            pg.evaluate("(k)=>ACT.ach89({k})",k);t.shot(pg,f'lad-{k.replace(":","-")}-{w}',500);t.taps(pg,f'lad-{k}-{w}','#sheet .lad89 button,#sheet .lad89 summary');pg.evaluate("()=>closeSheet()")
        pg.evaluate("()=>ACT.ach89s({k:'me:club',v:'3'})");t.shot(pg,f'shield-{w}',2500)
        pg.evaluate("()=>{const x=document.querySelector('.sh89-o [data-s=x]');if(x)x.click();closeSheet();ownSheet88();}");t.shot(pg,f'lic-{w}',600)
        t.ck(pg.evaluate("()=>/мировых 4/.test(document.querySelector('#sheet').innerText)"),f'{w}: лицензия с разбивкой');pg.evaluate("()=>closeSheet()")
        pg.evaluate("()=>{closeSheet();tab='race';render();const q=document.querySelector('.lv89');q&&q.scrollIntoView({block:'center'});}");t.shot(pg,f'race-{w}',500);t.ck(pg.evaluate("()=>document.querySelectorAll('.lv89').length")>0,f'{w}: уровень на карточках гонок')
        # новая ступень — раскрывается сама
        pg.evaluate("()=>{G.pending=[];tab='log';for(let i=0;i<2;i++)G.raceLog.push({y:1908,key:'vanderbilt-190'+(4+i)+'z',name:'Кубок Вандербильта',model:'MSM 20',place:1,drv:'MS',team:[1]});achCheck80(G);render();}")
        t.shot(pg,f'new-{w}',2500);t.ck(pg.evaluate("()=>!!document.querySelector('.sh89-o')||/Достижение/.test((document.querySelector('#sheet')||{}).innerText||'')"),f'{w}: поздравление показано')
        # окна — по очереди: пока открыты газета или лист, щит ждёт
        r=pg.evaluate("()=>{while(sh89Close());G.achShow89=[['cars',0]];const w=document.getElementById('paperWrap');w.hidden=false;achShow89();const a=!!document.querySelector('.sh89-o');w.hidden=true;openSheet('<p>x</p>');achShow89();const b=!!document.querySelector('.sh89-o');closeSheet();achShow89();return [a,b,!!document.querySelector('.sh89-o')];}")
        t.ck(r==[False,False,True],f'{w}: щит ждёт газету и лист {r}')
        pg.context.close()
    b.close()
t.end()
