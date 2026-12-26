# 0.84: своя гоночная команда — экраны телефона. python3 game/test/ui_team84.py [папка для снимков]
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
    pg.goto(DIST_URL);pg.wait_for_timeout(700);js=pg.evaluate
    def shot(nm,full=False):
        pg.wait_for_timeout(300)
        if out:pg.screenshot(path=f'{out}/{nm}.png',full_page=full)
        w=js("()=>[document.documentElement.scrollWidth,innerWidth]")
        ck(w[0]<=w[1]+1,f'{nm}: шире экрана {w}');ck(js("!/undefined|NaN|\\[object|раздел гонщика/.test(document.getElementById('view').innerText)"),nm+': чистый текст')
    cl="for(let i=0;i<9;i++)try{closePaper();}catch(_){}closeSheet();"
    js("()=>{Math.random=(()=>{let a=4242;return()=>{a=(a*16807)%2147483647;return a/2147483647;};})();SCN_OFF=true;racerNew('custom','uk',1972,'Алексей Кечко','normal');try{hideMainMenu();}catch(e){}G.pending=[];G.cash=900000;G.racer.fame=40;G.racer.rate=60;evHold=0;"+cl+"tab='log';render();scrollTo(0,0);}");shot('1-ask',True)
    js("()=>{TUI84.ser='f1';document.querySelector('#tmName84').value='Кечко Рейсинг';}");js("document.querySelector('[data-act=t84found]').click()");pg.wait_for_timeout(400);shot('2-event')
    js("()=>{G.pending=[];"+cl+"tab='models';render();scrollTo(0,0);}");shot('3-shop',True)
    js("document.querySelector('[data-act=t84get]').click()");js("document.querySelectorAll('[data-act=t84get]')[1].click()");js("scrollTo(0,0)");shot('4-cars',True)
    js("document.querySelector('[data-act=t84open]').click()");js("document.querySelector('[data-act=t84unit]').click()");js("document.querySelector('[data-act=t84col][data-k=col][data-v=\"#c9a227\"]').click()");js("document.querySelector('[data-act=t84col][data-k=col2][data-v=\"#9e2b25\"]').click()");shot('5-kb',True)
    ck(js("G.racer.tm.cars.length===2&&G.racer.tm.proj&&G.racer.tm.col==='#c9a227'&&G.racer.tm.col2==='#9e2b25'"),'машины, узел, раскраска');ck(js("(()=>{const c=document.querySelector('.tm-car');return c.getContext('2d').getImageData(0,0,c.width,c.height).data.some(v=>v>0);})()"),'портрет машины нарисован')
    js("()=>{tab='plant';setOpen84('drv84');render();}");shot('6-me',True)
    js("document.querySelector('[data-act=t84hire]').click()")
    ck(js('G.racer.tm.drv.length===1'),'пилот нанят')
    js("()=>{for(let i=0;i<8;i++){while(G.pending.length)resolve(G.pending[0].choices[0][1]);step();}while(G.pending.length)resolve(G.pending[0].choices[0][1]);"+cl+"tab='fin';render();}");shot('7-fin',True)
    js("()=>{tab='log';render();}");shot('8-hq',True);js("()=>{tab='race';render();}");shot('9-race',True)
    js("()=>{G.racer.tm.me=0;render();}");shot('10-owner',True)
    ck(js("/ведут ваши пилоты|Сезон окончен/.test(document.getElementById('view').innerText)"),'хозяин не за рулём: гонки ведут пилоты')
    js("()=>{tab='log';render();document.querySelector('[data-act=t84sell]').click();}");pg.wait_for_timeout(300);js("()=>{const e=G.pending[0];resolve(e.choices[1][1]);G.pending=[];render();}");ck(js('!G.racer.tm&&G.cash>0'),'команда продана')
    ck(not er,'ошибки страницы: '+' | '.join(er[:3]));b.close()
print('ui_team84: '+(f'ПРОВАЛОВ: {len(bad)}, ' if bad else '')+f'ok {n}');sys.exit(1 if bad else 0)
