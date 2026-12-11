# Приёмка 0.60 (30 ноября): сравнение классов помощником не идёт при отрисовке — экран не замирает; расчёт запускает кнопка.
# python3 game/test/ui_accept60.py
from playwright.sync_api import sync_playwright
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from _paths import GAME_URL
import os, sys
ROOT=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
ok=0;bad=0
def CK(c,m):
    global ok,bad
    if c: ok+=1;print('  ok ',m)
    else: bad+=1;print('  FAIL',m)
with sync_playwright() as p:
    b=p.chromium.launch(args=['--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--use-gl=angle','--use-angle=swiftshader'])
    pg=b.new_page(viewport={'width':412,'height':860},device_scale_factor=1)
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.add_init_script("localStorage.setItem('avt-audio',JSON.stringify({music:false,sfx:false,demo:false}));localStorage.setItem('avt-film','9');localStorage.setItem('avt-tips3d','9')")
    pg.goto(GAME_URL);pg.wait_for_timeout(500)
    pg.click('[data-act=newgame]');pg.click('[data-act=ngDir][data-v=car]');pg.click('[data-act=country][data-v=de]');pg.click('[data-act=pion][data-v=custom]');pg.wait_for_timeout(100)
    pg.click('[data-act=syear][data-v="1924"]');pg.wait_for_timeout(100);pg.click('[data-act=startgame]');pg.wait_for_timeout(1200)
    # восемь месяцев игры, затем полгода убытка в отчётах
    r=pg.evaluate("""()=>{let e='';try{for(let i=0;i<40&&G.y*12+G.m<1924*12+8&&!G.over;i++){let g=0;while(G.pending.length&&g++<30){const P=G.pending[0],K=(P.choices||[]).map(x=>x[1]),C=[K.find(x=>/(No|Skip|skip|Ok|ok)$/.test(x)),...K.filter(x=>!/^reel:|Drive|Yes$|saga/.test(x)).reverse(),...K,'ok'].filter(Boolean);
            for(const k of C){resolve(k);if(G.pending[0]!==P)break;}if(G.pending[0]===P)G.pending.shift();}if(G.cash<20000)G.cash+=200000;step();}
          try{closePaper();}catch(_){}try{closeSheet();}catch(_){}
          G.hist.profit=G.hist.profit.slice(0,-6).concat([-900,-900,-900,-900,-900,-900]);G.models.forEach(m=>{if(m.status==='dev')m.status='prod';if(m.status==='prod')m.launched=Math.min(m.launched||0,mi(G)-7);});
          tab='plant';const t0=performance.now();render();const dt=performance.now()-t0;
          return {e,dt,lazy:CT_LAZY,due:!!classTrapDue(G),txt:document.body.innerText,y:G.y,m:G.m};}catch(er){return {e:er.message+' '+String(er.stack).split(String.fromCharCode(10))[1]};}}""")
    CK(not r.get('e') and r.get('lazy') and r.get('due'),'партия 1924 года, полгода убытка: условие совета выполнено'+((' — '+r['e'][:200]) if r.get('e') else ''))
    CK(r.get('dt',9e9)<2500,'вкладка завода рисуется без расчёта классов: %d мс'%round(r.get('dt',-1)))
    CK('Сравнить классы' in r.get('txt','') and 'Машины не окупаются' in r.get('txt',''),'помощник предлагает сравнить классы кнопкой')
    # нажать кнопку совета и дождаться расчёта
    idx=pg.evaluate("()=>TIPS.findIndex(t=>t&&t.btn==='Сравнить классы')")
    CK(idx>=0,'у совета есть кнопка')
    if idx>=0:
        pg.evaluate("(i)=>{const el=document.querySelector('[data-act=tip][data-k=\"'+i+'\"]');if(el)el.click();else{TIPS[i].run();}}",idx)
        done=False;secs=0
        for i in range(120):
            pg.wait_for_timeout(1000);secs+=1
            st=pg.evaluate("()=>({fresh:!!(classTrapDue(G)&&classTrapFresh(classTrapDue(G))),txt:document.body.innerText})")
            if st['fresh']: done=True;break
        CK(done,'расчёт по кнопке завершился (%d с)'%secs)
        st=pg.evaluate("()=>{tab='plant';const t0=performance.now();render();return {dt:performance.now()-t0,txt:document.body.innerText,r:CT_CACHE&&CT_CACHE.r?CT_CACHE.r.k:null};}")
        CK('Сравнить классы' not in st['txt'] and st['dt']<2500 and (st['r'] is None or 'Самая прибыльная машина сейчас' in st['txt']),'после расчёта кнопка исчезла, итог — %s; отрисовка %d мс'%(('класс «%s»'%st['r']) if st['r'] else 'дело не в классе',round(st['dt'])))
    CK(not errs,'ошибок страницы нет'+((' — '+' | '.join(errs)[:300]) if errs else ''))
    b.close()
print(('FAILED %d'%bad) if bad else ('ok %d'%ok))
sys.exit(1 if bad else 0)
