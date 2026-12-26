# 0.83: снимки живого заезда. python3 game/test/snap83.py ПАПКА ключ[:сек[:вид]] …  (сек — сколько проехать роботу; JS=код перед кадром; UI=1 — с кнопками; W,H; SAVE=имя сохранения)
from playwright.sync_api import sync_playwright
from _paths import DIST_URL
import sys, os
OUT = sys.argv[1]; os.makedirs(OUT, exist_ok=True); W = int(os.environ.get('W', 420)); H = int(os.environ.get('H', 760)); JS = os.environ.get('JS', ''); UI = os.environ.get('UI')
START = """()=>{try{localStorage.setItem('avt-tips3d','9');}catch(_){}const rc=window.__rc;G.pending=[];G.y=rc.y;G.m=rc.m;G.cash=1e9;const md=G.models[0],a=aiCarMd(rc.y,rc);['e','g','c','k','w','b','t'].forEach(q=>{if(a[q])md[q]=a[q];});
 startRace({rc,mode:'drive',entries:[{drv:'me',md,prep:3,tyre:'hard',gear:0}]});}"""
with sync_playwright() as p:
    b = p.chromium.launch(args=['--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--allow-file-access-from-files'])
    pg = b.new_page(viewport={'width': W, 'height': H}, device_scale_factor=1); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.add_init_script("localStorage.setItem('avt-audio',JSON.stringify({music:false,sfx:false,demo:false,demoV:36}))")
    pg.goto(DIST_URL); pg.wait_for_timeout(400)
    pg.evaluate("()=>{newGame('ford','us','T','normal');G.pending=[];render();}")
    for a in sys.argv[2:]:
        key, sec, view = (a.split(':') + ['', ''])[:3]
        ok = pg.evaluate("k=>{window.__rl=0;let rc=RACES.find(r=>r.key===k);if(!rc)for(let i=0;i<SER81_R.length&&!rc;i++){if(!ser81Play(SER81_R[i],i))continue;const q=ser81Race(SER81_R[i],i);if(q.key===k)rc=q;}if(!rc)return false;window.__rc=rc;realLoad(rc,()=>{window.__rl=1;});return true;}", key)
        if not ok: print(key, 'нет гонки'); continue
        pg.wait_for_function('window.__rl===1', timeout=20000); pg.evaluate(START)
        pg.wait_for_function('typeof R3!=="undefined"&&R3.order&&R3.order.length>0', timeout=120000)
        info = pg.evaluate("""([sec,view,js])=>{try{filmSkip();}catch(_){}R.hold=true;window.__cars=R.cars;
          const dt=1/30,n=Math.round((+sec||0)/dt);if(sec!==''&&R.t<0&&+sec>0)R.t=0;const M=R.mode;for(let i=0;i<n;i++){R.time+=dt;R.t+=dt;const me=R.me;if(me){R.mode='watch';}raceTick(dt);R.mode=M;if(R.endT!==undefined)R.endT=99;}
          if(view!=='')R3.view=+view;if(js)(new Function(js))();return R.trk.len|0;}""", [sec, view, JS])
        try: pg.wait_for_function('R3.next>=R3.order.length', timeout=150000)
        except Exception: print('недостроен')
        pg.evaluate("()=>{R3.cam=null;for(let f=0;f<40;f++){r3dCamera(1/30,innerWidth,innerHeight);}try{for(let f=0;f<2;f++)r3dRender(1/30);}catch(e){console.log(e);}}")
        pg.wait_for_timeout(150)
        st = None if UI else pg.add_style_tag(content="body *{visibility:hidden!important} canvas{visibility:visible!important}")
        f = os.path.join(OUT, '%s_%s%s.png' % (key, sec or '0', '_v' + view if view else '')); pg.screenshot(path=f); print(f, info)
        if st: st.evaluate('e=>e.remove()')
        pg.evaluate("try{if(R)finishRace(true);}catch(_){R=null;}try{closeSheet();closePaper();}catch(_){}G.pending=[];")
    print('errors', errs[:6]); b.close()
