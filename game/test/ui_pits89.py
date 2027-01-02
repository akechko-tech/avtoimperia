# 0.89 (89.2 п. 2, 89.3 п. 3): на экране — черта предела и знак перед ней, надписи «СЪЕЗД В БОКСЫ · тормозите до N» и «ПИТ-ЛЕЙН · не больше N»,
# указатель топлива «ВПРИТЫК». Два размера: 360×740 и 884×1104.   python3 game/test/ui_pits89.py [папка снимков]
from playwright.sync_api import sync_playwright
from _paths import DIST_URL
import sys, os
OUT = sys.argv[1] if len(sys.argv) > 1 else ''
bad = []; n = 0
def ck(v, t):
    global n
    if v: n += 1
    else: bad.append(t); print('ПРОВАЛ:', t, flush=True)
with sync_playwright() as p:
    b = p.chromium.launch(args=['--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--allow-file-access-from-files'])
    for w, h in ((360, 740), (884, 1104)):
        pg = b.new_page(viewport={'width': w, 'height': h}, device_scale_factor=1)
        errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
        pg.add_init_script("localStorage.setItem('avt-audio',JSON.stringify({music:false,sfx:false,demo:false,demoV:36}));localStorage.setItem('avt-tips3d','9')")
        pg.goto(DIST_URL); pg.wait_for_timeout(500)
        pg.click('[data-act=newgame]'); pg.click('[data-act=ngDir][data-v=car]'); pg.click('[data-act=country][data-v=fr]'); pg.click('[data-act=pion][data-v=renault]'); pg.click('[data-act=startgame]'); pg.wait_for_timeout(300)
        pg.evaluate("()=>{window.__rl=0;const rc=RACES.find(r=>r.key==='monaco-1994');window.__rc=rc;realLoad(rc,()=>{window.__rl=1;});}")
        pg.wait_for_function('window.__rl===1', timeout=20000)
        pg.evaluate("""()=>{window.SCN_OFF=true;const rc=window.__rc;G.pending=[];G.y=rc.y;G.m=rc.m;G.cash=1e6;const md=G.models[0];{const a=aiCarMd(rc.y);['e','g','c','k','w'].forEach(q=>md[q]=a[q]);}
          startRace({rc,mode:'drive',entries:[{drv:'me',md,prep:2,tyre:'soft',gear:0}]});}""")
        pg.wait_for_function('typeof R3!=="undefined"&&R3.order&&R3.order.length>0', timeout=90000)
        pg.evaluate("""()=>{try{filmSkip();}catch(_){};R.t=5;R.hold=true;const T=R.trk,P=T.pl,c=R.me;R.cars=[c];c.lap=0;c.wait=false;c.pitRail=1;c.autoPit=true;c.apit=2;c.pS=plZone89(T).a-42;c.pLat=plFast81(P,c.pS,T.W);c.vx=25;c.fuel=40;c.ln89=0;
          for(let f=0;f<8;f++){R.time+=1/60;pitTick(c,T,1/60);}R.msg='';R.msgT=0;}""")
        pg.wait_for_function('R3.next>=R3.order.length', timeout=150000)
        pg.evaluate("()=>{for(let f=0;f<3;f++)r3dRender(1/30);updateRaceHUD();}"); pg.wait_for_timeout(300)
        ck(pg.evaluate('()=>R3.pl89||0') >= 12, f'{w}: черта въезда и выезда и знак нарисованы')
        t1 = pg.evaluate("()=>document.getElementById('rPit').textContent")
        ck(t1 == 'СЪЕЗД В БОКСЫ · тормозите до 80 км/ч', f'{w}: до черты — «{t1}»')
        if OUT: pg.screenshot(path=os.path.join(OUT, f'pits89_{w}_do-cherty.png'))
        pg.evaluate("()=>{const T=R.trk,c=R.me;for(let f=0;f<60*3&&c.pS<plZone89(T).a+12;f++){R.time+=1/60;pitTick(c,T,1/60);}R.msg='';R.msgT=0;c.fuel=fuelNeed(c,T)*1.02;for(let f=0;f<3;f++)r3dRender(1/30);updateRaceHUD();}"); pg.wait_for_timeout(300)
        t2 = pg.evaluate("()=>[document.getElementById('rPit').textContent,Math.round(R.me.vx*3.6),document.getElementById('fuelBox').firstChild.nodeValue,document.documentElement.scrollWidth,innerWidth]")
        ck(t2[0] == 'ПИТ-ЛЕЙН · не больше 80 км/ч' and t2[1] <= 82, f'{w}: после черты — «{t2[0]}», {t2[1]} км/ч')
        ck(t2[2] == 'ВПРИТЫК', f'{w}: указатель при запасе 2 % — «{t2[2]}»'); ck(t2[3] <= t2[4] + 1, f'{w}: шире экрана {t2[3:]}')
        if OUT: pg.screenshot(path=os.path.join(OUT, f'pits89_{w}_posle-cherty.png'))
        ck(not errs, f'{w}: ошибки страницы: ' + ' | '.join(errs[:3])); pg.close()
    b.close()
print('ui_pits89: ' + (f'ПРОВАЛОВ: {len(bad)}, ' if bad else '') + f'ok {n}'); sys.exit(1 if bad else 0)
