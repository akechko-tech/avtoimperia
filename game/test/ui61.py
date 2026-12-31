# 0.61 (отзыв автора 5 декабря 2026): интерфейс — полоса империи только на «Заводе», действия сверху, планшет на боку, меню без старого рисунка.
# python3 game/test/ui61.py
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
RUN="""(n)=>{let e='';try{const t0=G.y*12+G.m;for(let i=0;i<n*3&&G.y*12+G.m<t0+n&&!G.over;i++){let g=0;while(G.pending.length&&g++<30){const P=G.pending[0],K=(P.choices||[]).map(x=>x[1]),C=[K.find(x=>/(No|Skip|skip|Ok|ok)$/.test(x)),...K.filter(x=>!/^reel:|Drive|drive|Fly|fly/.test(x)),...K];
 for(const k of C){if(!k)continue;resolve(k);if(G.pending[0]!==P)break;}if(G.pending[0]===P)G.pending.shift();}if(G.cash<20000)G.cash+=200000;step();}
 try{closePaper();}catch(_){}try{closeSheet();}catch(_){}try{sagaClose();}catch(_){}try{document.getElementById('sagaScreen').hidden=true;}catch(_){}G.models.forEach(m=>{if(m.status==='dev'){m.status='prod';m.launched=mi(G)-3;}});}catch(er){e=er.message;}return e;}"""
with sync_playwright() as p:
    b=p.chromium.launch(args=['--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--use-gl=angle','--use-angle=swiftshader'])
    pg=b.new_page(viewport={'width':412,'height':860},device_scale_factor=1)
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.add_init_script("localStorage.setItem('avt-audio',JSON.stringify({music:false,sfx:false,demo:false,gfx:'2d'}));localStorage.setItem('avt-film','9');localStorage.setItem('avt-tips3d','9')")
    pg.goto(GAME_URL);pg.wait_for_timeout(600)
    # меню: старого рисунка нет
    m=pg.evaluate("()=>({hero:!!document.querySelector('.menu-hero'),art:typeof menuArt,svg:document.querySelectorAll('#menuScreen svg:not(.ng88-x svg)').length,ver:GAME_VER,title:(document.querySelector('.menu-title')||{}).textContent})")
    CK(not m['hero'] and m['art']=='undefined' and m['svg']==0 and m['title']=='Век моторов','меню: старой картинки с дорогой нет, заголовок на месте (версия %s)'%m['ver'])
    pg.click('[data-act=newgame]');pg.click('[data-act=ngDir][data-v=car]');pg.click('[data-act=country][data-v=us]');pg.click('[data-act=pion][data-v=custom]');pg.wait_for_timeout(100)
    pg.click('[data-act=syear][data-v="1924"]');pg.wait_for_timeout(100);pg.click('[data-act=startgame]');pg.wait_for_timeout(1200)
    e=pg.evaluate(RUN,12);CK(not e,'партия 1924 года, год игры'+((' — '+e) if e else ''))
    def tabst(t):
        return pg.evaluate("(t)=>{tab=t;render();const es=document.getElementById('empStrip'),v=document.getElementById('view');return {hid:es.hidden,vis:es.offsetHeight>0,first:(v.querySelector(':scope > section:not([hidden]), :scope > article:not([hidden]), :scope > div:not([hidden])')||{}).className||'',txt:v.innerText.slice(0,160)};}",t)
    P=tabst('plant');CK(not P['hid'] and P['vis'],'«Завод»: полоса империи на месте')
    for t,nm in [('models','Модели'),('market','Рынок'),('race','Гонки'),('log','Империя')]:
        S=tabst(t);CK(S['hid'] and not S['vis'],'«%s»: полосы империи нет'%nm)
    # «Модели»: кнопки цен и короткая карточка
    r=pg.evaluate("()=>{tab='models';render();const q=document.getElementById('sec-priceq');return {q:!!q,b:q?q.querySelectorAll('button[data-act=priceAll]').length:0,top:q?q.getBoundingClientRect().top:9e9,card:(document.querySelector('.mcard')||{getBoundingClientRect(){return {top:-1}}}).getBoundingClientRect().top};}")
    CK(r['q'] and r['b']==2 and r['top']<r['card'],'«Модели»: «Максимальные продажи» и «Максимальная прибыль» — над карточками')
    pg.evaluate("()=>document.querySelector('button[data-act=priceAll][data-k=profit]').click()");pg.wait_for_timeout(1500)
    r=pg.evaluate("()=>{const q=document.getElementById('sec-priceq');return {t:q?q.innerText:'',pq:!!(G.ui&&G.ui.pq)};}")
    CK(r['pq'] and ('Цены на наибольшую прибыль' in r['t']),'кнопка «Максимальная прибыль» сработала: '+r['t'].replace('\n',' ')[-150:])
    if 'вернуть прежние цены' in r['t']:
        pg.evaluate("()=>document.querySelector('button[data-act=priceUndo]').click()");pg.wait_for_timeout(300);CK(not pg.evaluate("()=>!!(G.ui&&G.ui.pq)"),'«вернуть прежние цены» работает')
    # «Рынок»: действия сверху
    r=pg.evaluate("()=>{G.cash=5e7;tab='market';mk9Set(G,G.country);render();const top=id=>{const e=document.getElementById(id);return e&&!e.hidden?e.getBoundingClientRect().top:null;};return {q:top('fc-netq'),d:top('fc-dealers'),b:top('fc-deals'),h:top('fc-mkhome'),sh:(document.getElementById('fc-shares')||{classList:{contains(){return false}}}).classList.contains('folded')};}")
    CK(r['d'] is not None and r['h'] is not None and r['d']<r['h'] and (r['b'] is None or r['b']<r['h']),'«Рынок»: «Нанять дилеров» и «Купить марку» выше таблицы страны')
    CK(r['q'] is None or r['q']<r['d'],'полоса сети — над дилерами (если есть что нанимать)')
    CK(r['sh'],'«Доли рынка» свёрнуты')
    if r['q'] is not None:
        n0=pg.evaluate("()=>dealerCount(G,G.country)");btn=pg.query_selector('#fc-netq button[data-act=netOpt], #fc-netq button[data-act=netMax]')
        if btn:
            pg.evaluate("()=>document.querySelector('#fc-netq button[data-act=netOpt], #fc-netq button[data-act=netMax]').click()");pg.wait_for_timeout(400);n1=pg.evaluate("()=>dealerCount(G,G.country)");CK(n1>n0,'кнопка сети наняла дилеров: %d → %d'%(n0,n1))
    # планшет на боку: нижняя панель одной строкой, лист во всю ширину
    pg.set_viewport_size({'width':1280,'height':800});pg.wait_for_timeout(300)
    r=pg.evaluate("()=>{tab='market';render();const nav=document.querySelector('.bar-nav'),v=document.getElementById('view'),w=document.querySelector('.wrap');const pl=document.querySelector('.bar-nav .player').getBoundingClientRect(),tb=document.querySelector('.bar-nav .tabs').getBoundingClientRect();return {navH:nav.offsetHeight,vw:v.offsetWidth,ww:w.clientWidth,row:Math.abs(pl.top-tb.top)<40,over:document.documentElement.scrollWidth>window.innerWidth+2};}")
    CK(r['navH']<=96 and r['row'],'на боку нижняя панель — одной строкой (%d px)'%r['navH'])
    CK(r['vw']>r['ww']*0.9 and not r['over'],'«Рынок» на боку занимает всю ширину, без прокрутки вбок (%d из %d)'%(r['vw'],r['ww']))
    r=pg.evaluate("()=>{tab='plant';render();const es=document.getElementById('empStrip'),v=document.getElementById('view');return {vis:es.offsetHeight>0,side:es.getBoundingClientRect().left>v.getBoundingClientRect().right-5};}")
    CK(r['vis'] and r['side'],'«Завод» на боку: полоса империи справа от листа')
    CK(not errs,'ошибок страницы нет'+((' — '+' | '.join(errs)[:300]) if errs else ''))
    b.close()
print(('FAILED %d'%bad) if bad else ('ok %d'%ok))
sys.exit(1 if bad else 0)
