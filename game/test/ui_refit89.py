# 89.8: лист «Переоснастить» — на 360×740 и 884×1104: узлы сверху, итог и кнопка закреплены внизу. python3 game/test/ui_refit89.py [папка снимков]
import sys,os
from playwright.sync_api import sync_playwright
from _ui88 import T,ARGS,raw
t=T('ui_refit89')
if t.out:os.makedirs(t.out,exist_ok=True)
FOOT="""()=>{const p=sb.getBoundingClientRect(),f=sb.querySelector('.rf89-f').getBoundingClientRect(),b=sb.querySelector('.rf89-f>.btn').getBoundingClientRect();
 return {vis:b.bottom<=innerHeight+1&&b.top>=0&&f.bottom<=p.bottom+1.5&&f.bottom>=p.bottom-3,fh:Math.round(f.height),ph:Math.round(p.height),rows:sb.querySelectorAll('.rf89-r').length,seen:[...sb.querySelectorAll('.rf89-r')].filter(e=>{const r=e.getBoundingClientRect();return r.top>=p.top-1&&r.bottom<=f.top+1;}).length,w:sb.scrollWidth<=sb.clientWidth+1};}"""
# лист выезжает снизу: на медленной машине (CI) полсекунды на это мало — ждём конца движения, а не время
STILL="()=>Promise.all([sheet,sb].flatMap(e=>e.getAnimations()).map(a=>a.finished.catch(()=>0))).then(()=>1)"
# нажатие как у игрока: по середине кнопки должна быть она сама, а не то, что её накрыло
TAP="""q=>{const e=document.querySelector(q),r=e.getBoundingClientRect(),h=document.elementFromPoint((r.left+r.right)/2,(r.top+r.bottom)/2);if(!(h&&(h===e||e.contains(h))))return 'накрыта: '+(h&&(h.id||h.className||h.tagName));e.click();return '';}"""
def tap(pg,w,q):pg.evaluate(STILL);r=pg.evaluate(TAP,q);t.ck(not r,f'{w}: кнопка {q} {r}')
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=ARGS)
    for w,h in ((360,740),(884,1104)):
        pg=t.page(b,w,'toyoda-1961-06',h)
        mid=pg.evaluate("()=>{G.cash=Math.max(G.cash,1e9);tab='models';const m=G.models.find(x=>x.status==='prod');setOpen('md'+m.id,true);setOpen('cfg83',true);render();return m.id;}");pg.wait_for_timeout(300)
        pg.evaluate("id=>document.querySelector('#mdc'+id+' [data-act=swap83][data-k=e]').click()",mid);pg.wait_for_timeout(500)
        r=(pg.evaluate(STILL),pg.evaluate(FOOT))[1];t.ck(r['vis'] and r['w'],f'{w}: список открыт — кнопка видна {r}');t.shot(pg,f'refit-list-{w}');t.taps(pg,f'{w}: список','#sheetBody .rf89-h:not(.lock),#sheetBody .rf89-x,#sheetBody .rf89-f>.btn')
        # мотор, которому нужна новая рама, и ещё коробка с шинами
        pg.evaluate("()=>[...sb.querySelectorAll('.rf89-x')].find(e=>/нужна рама прочнее/.test(e.innerText)).click()");pg.wait_for_timeout(200)
        t.ck('Эта рама держит до' in pg.evaluate("()=>sb.innerText") and 'рама не держит мотор' in pg.evaluate("()=>sb.innerText"),f'{w}: мотор не по раме — предупреждение');t.shot(pg,f'refit-frame-{w}')
        pg.evaluate("()=>sb.querySelector('.rf89-w .btn').click()");pg.wait_for_timeout(150)
        for k in ('g','w'):
            pg.evaluate("k=>sb.querySelector('.rf89-h[data-k='+k+']').click()",k);pg.wait_for_timeout(150);pg.evaluate("()=>sb.querySelector('.rf89-x').click()");pg.wait_for_timeout(150)
        r=(pg.evaluate(STILL),pg.evaluate(FOOT))[1];t.ck(r['vis'] and r['w'] and r['rows']==6,f'{w}: итог и кнопка закреплены {r}');t.ck(r['seen']>=(5 if w<500 else 6),f'{w}: узлы видны без прокрутки {r}')
        t.shot(pg,f'refit-total-{w}');t.taps(pg,f'{w}: итог','#sheetBody .rf89-h:not(.lock),#sheetBody .rf89-f>.btn')
        tx=pg.evaluate("()=>sb.innerText");t.ck('держит до' not in tx and 'Простой один на всех' in tx and 'Прибыль модели в месяц' in tx,f'{w}: рама в паре, один простой, прибыль')
        tap(pg,w,'#sheetBody [data-act=rf89do]');pg.wait_for_timeout(600)
        r=pg.evaluate("id=>{const m=G.models.find(x=>x.id===id);return {h:m.halt,n:(m.swaps||[]).length,shut:sheet.hidden};}",mid);t.ck(r['h']>0.9 and r['n']==4 and r['shut'],f'{w}: переоснащение одной кнопкой {r}')
        pg.evaluate("id=>document.querySelector('#mdc'+id+' [data-act=swap83][data-k=k]').click()",mid);pg.wait_for_timeout(300);pg.evaluate("()=>{const e=sb.querySelector('.rf89-x');if(e)e.click();}");pg.wait_for_timeout(150);t.shot(pg,f'refit-more-{w}')
        t.ck('Без простоя' in pg.evaluate("()=>sb.innerText"),f'{w}: линия стоит — тормоза всё равно можно');pg.evaluate("()=>closeSheet()")
        # газета о своём узле: «Заменить и другие узлы», закрыли лист — газета вернулась
        pg.evaluate("""()=>{const s=G,md=s.models.find(m=>m.status==='prod'&&m.halt>0);md.halt=0;const x=ownBuild(s,{k:'g',moto:false,base:md.g,tech:[],goal:'econ',gl:2});x.id='xg_u1';x.name='Своя коробка';x.made={y:s.y,m:s.m};(s.custom=s.custom||[]).push(x);ownSync(s);s.pending=[];swapOffer(s,md,x);render();}""");pg.wait_for_timeout(700);t.shot(pg,f'refit-news-{w}')
        pg.evaluate("()=>document.querySelector('[data-act=choose][data-k^=refit89]').click()");pg.wait_for_timeout(400);t.ck('Своя коробка' in pg.evaluate("()=>sheet.hidden?'':sb.innerText"),f'{w}: из газеты — лист с выбранным узлом')
        pg.evaluate("()=>sb.querySelector('[data-act=close]').click()");pg.wait_for_timeout(700);t.ck(pg.evaluate("()=>G.pending.length===1&&!!document.querySelector('[data-act=choose][data-k^=refit89]')"),f'{w}: лист закрыли — газета вернулась')
        pg.evaluate("()=>document.querySelector('[data-act=choose][data-k^=refit89]').click()");pg.wait_for_timeout(300);tap(pg,w,'#sheetBody [data-act=rf89do]');pg.wait_for_timeout(500);t.ck(pg.evaluate("()=>!G.pending.length&&sheet.hidden&&G.models.some(m=>m.g==='xg_u1')"),f'{w}: поставили из листа — газета разобрана')
        t.ck(pg.evaluate("()=>ERRLOG.list.length")==0,f'{w}: журнал ошибок пуст');pg.close()
    b.close()
t.end()
