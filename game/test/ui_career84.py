# 0.84: карьера гонщика с 1950 года — экраны телефона. python3 game/test/ui_career84.py [папка для снимков]
import sys;sys.path.insert(0,__file__.rsplit('/',1)[0])
from playwright.sync_api import sync_playwright
from _paths import DIST_URL
out=sys.argv[1] if len(sys.argv)>1 else ''
bad=[];n=0
def ck(v,t):
    global n
    if v:n+=1
    else:bad.append(t);print('ПРОВАЛ:',t)
with sync_playwright() as p:
    b=p.chromium.launch(args=['--allow-file-access-from-files']);pg=b.new_page(viewport={'width':390,'height':844},device_scale_factor=1.5);er=[];pg.on('pageerror',lambda e:er.append(str(e)[:300]))
    pg.add_init_script("localStorage.setItem('avt-audio',JSON.stringify({music:false,sfx:false,demo:false}));localStorage.setItem('avt-tips3d','9')")
    pg.goto(DIST_URL);pg.wait_for_timeout(700);js=pg.evaluate;k=[0]
    def shot(nm):
        pg.wait_for_timeout(250)
        if out:pg.screenshot(path=f'{out}/{nm}.png')
        w=js("()=>[document.documentElement.scrollWidth,innerWidth]");ck(w[0]<=w[1]+1,f'{nm}: шире экрана {w}')
    js("()=>{Math.random=(()=>{let a=4242;return()=>{a=(a*16807)%2147483647;return a/2147483647;};})();}")
    pg.mouse.click(10,10);pg.wait_for_timeout(300);pg.click('[data-act=newgame]');pg.wait_for_timeout(200)
    pg.evaluate("document.querySelector('[data-act=ngDir][data-v=race]').click()");pg.wait_for_timeout(150)
    pg.evaluate("document.querySelector('[data-act=country][data-v=uk]').click()");pg.evaluate("document.querySelector('[data-act=rpick][data-v=custom]').click()");pg.wait_for_timeout(150)
    ck(js("!!document.querySelector('[data-act=ryear][data-v=\"1960\"]')"),'в новой игре есть дебют 1960 года');pg.evaluate("document.querySelector('[data-act=ryear][data-v=\"1960\"]').click()");pg.wait_for_timeout(100)
    pg.evaluate("document.querySelector('[data-act=ryear][data-v=\"1960\"]').scrollIntoView({block:'center'})");shot('1-start')
    pg.evaluate("document.querySelector('[data-act=startracer]').click()");pg.wait_for_timeout(500);shot('2-offer')
    ck(js("on84(G)&&G.pending.length&&/выходит на старт/.test(G.pending[0].title)"),'первое событие — выбор команды')
    js("()=>{const e=G.pending[0];resolve(e.choices[0][1]);closePaper&&closePaper();closeSheet();render();}");shot('3-me')
    for i in range(3):
        js("()=>{window.scrollBy(0,700)}");shot(f'3-me-{i}')
    ck(js("!!ct84(G)&&rounds84(ct84(G).ser,1960).length>=5"),'договор и этапы в календаре')
    pg.click('.tab[data-t=race]');js("scrollTo(0,0)");shot('4-race');ck(js("/Рассчитать|Скоро/i.test(document.getElementById('view').innerText)"),'на вкладке «Гонки» — этапы своей серии')
    js("()=>{while(!RACES.some(r=>deal84(G,r)&&racerStatus(r,G)[2])){step();while(G.pending.length)resolve(G.pending[0].choices.slice(-1)[0][1]);}tab='race';closePaper&&closePaper();closeSheet();render();scrollTo(0,0);}");shot('5-race-open')
    ck(js("!!document.querySelector('[data-act=rxCalc]')&&!!document.querySelector('[data-act=rxRace]')"),'две кнопки: за руль и рассчитать')
    js("document.querySelector('[data-act=rxRace]').click()");shot('6-sheet');js("closeSheet()")
    js("document.querySelector('[data-act=rxCalc]').click()");pg.wait_for_timeout(400);shot('7-result');ck(js("G.racer.starts===1&&/ждали/.test(document.body.innerText)"),'итог: место против ожидания')
    js("()=>{evHold=0;for(let i=0;i<9;i++)try{closePaper();}catch(_){}closeSheet();G.pending=[];for(let i=0;i<30;i++){while(G.pending.length)resolve(G.pending[0].choices[0][1]);step();}while(G.pending.length)resolve(G.pending[0].choices[0][1]);tab='plant';closePaper&&closePaper();closeSheet();render();scrollTo(0,0);}");shot('8-later')
    js("scrollBy(0,650)");shot('8-later-b');js("()=>{tab='race';render();scrollTo(0,0)}");shot('9-later-race');js("()=>{tab='market';render();scrollTo(0,0)}");shot('9-rank');js("()=>{tab='models';render();scrollTo(0,0)}");shot('9-garage');js("()=>{tab='log';render();scrollTo(0,0)}");shot('9-own')
    js("()=>{G.pending=[];racerFinal(G,true);G.over=true;render();}");pg.wait_for_timeout(300);shot('10-final')
    ck(not er,'ошибки страницы: '+' | '.join(er[:3]));b.close()
print('ui_career84: '+(f'ПРОВАЛОВ: {len(bad)}, ' if bad else '')+f'ok {n}');sys.exit(1 if bad else 0)
