# 0.82: тексты в разделах не наезжают друг на друга и не выходят из кнопок и карточек — 360 и 412 px, сохранения автора и новая партия
import sys
from playwright.sync_api import sync_playwright
from _paths import GAME_URL, save_code
INIT="localStorage.setItem('avt-audio',JSON.stringify({music:false,sfx:false,demo:false,gfx:'2d'}));localStorage.setItem('avt-film','9');localStorage.setItem('avt-tips3d','9')"
JS="""()=>{const out=[],V=document.getElementById('view');const tw=document.createTreeWalker(V,NodeFilter.SHOW_TEXT);const L=[];let n;while(n=tw.nextNode()){if(!n.textContent.trim())continue;const e=n.parentElement;const dt=e.closest('details:not([open])');if(dt&&!e.closest('summary'))continue;if(!e.offsetWidth||e.closest('svg,canvas,option,select'))continue;const r=document.createRange();r.selectNodeContents(n);const c=getComputedStyle(e);if(c.visibility==='hidden')continue;let cl=null;for(let z=e;z&&z!==V;z=z.parentElement)if(getComputedStyle(z).overflowX!=='visible'){cl=z.getBoundingClientRect();break;}[...r.getClientRects()].forEach(q=>{if(cl)q={left:Math.max(q.left,cl.left),right:Math.min(q.right,cl.right),top:Math.max(q.top,cl.top),bottom:Math.min(q.bottom,cl.bottom)};if(q.right-q.left>2&&q.bottom-q.top>4)L.push([q,e,n.textContent.trim().slice(0,40)]);});}
 L.sort((a,b)=>a[0].top-b[0].top);const card=e=>e.closest('.card')||e;
 for(let i=0;i<L.length;i++){const [a,ea,ta]=L[i];const cb=card(ea).getBoundingClientRect();let clip=ea;while(clip&&clip!==V&&getComputedStyle(clip).overflowX==='visible')clip=clip.parentElement;if((a.right>cb.right+1)&&(!clip||clip===V))out.push(['за край',ta]);
  const btn=ea.closest('button,.pill,.chip');if(btn&&ta.length>1){const b=btn.getBoundingClientRect();if((a.right>b.right+1||a.left<b.left-1)&&getComputedStyle(btn).overflow==='visible')out.push(['из кнопки',ta]);}
  for(let j=i+1;j<L.length&&L[j][0].top<a.bottom-4;j++){const [b,eb,tb]=L[j];if(ea===eb||ea.contains(eb)&&0)continue;if(a.right>b.left+2&&a.left<b.right-2&&Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>5){const pa=ea.closest('[style*=absolute],.cup,.bn'),x=getComputedStyle(ea).position,y=getComputedStyle(eb).position;out.push(['наложение',ta+' ✕ '+tb]);}}}
 return out;}"""
seen={}; cnt=0
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_page(viewport={'width':390,'height':844}); pg.on('pageerror',lambda e:print('ERR',str(e)[:200])); pg.add_init_script(INIT); pg.goto(GAME_URL); pg.wait_for_timeout(700)
    for sv in ('lamborghini-1980-04','ford-gt40-1966-05-after-lemans','honda-1971-04','volvo-1931-12','faw-1962-05','toyoda-1961-06'):
        pg.evaluate("async c=>{await loadCode(c);closeSheet();hideMainMenu();G.pending=[];tab='market';render();}",save_code(sv))
        for w in (360,412):
            pg.set_viewport_size({'width':w,'height':844})
            for t in ('plant','models','fin','market','race','log'):
                pg.evaluate("t=>{G.pending=[];closeSheet();closePaper();tab=t;render();}",t); pg.wait_for_timeout(200)
                N=pg.evaluate("()=>[...document.querySelectorAll('#view .subbar button')].length")
                for k in (range(max(1,N)) if N<9 else (0,1,N-1)):   # «Рынок»: дом, вторая страна, обзор
                    if N: pg.evaluate("k=>{const b=[...document.querySelectorAll('#view .subbar button')][k];b&&b.click();G.pending=[];closeSheet();}",k); pg.wait_for_timeout(150)
                    cnt+=1
                    for x in pg.evaluate(JS): seen.setdefault((x[0],x[1]),set()).add(f'{sv[:6]}/{w}/{t}')
    b.close()
for k,v in sorted(seen.items()): print('  FAIL',k[0],'|',k[1],'|',sorted(v)[:3],len(v))
print('ui_ovl82: разделов %d, нарушений %d'%(cnt,len(seen))); sys.exit(1 if seen else 0)
