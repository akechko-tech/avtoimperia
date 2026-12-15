# 0.81 · трассы, 81.Т23: снимки пит-лейна в 3D — дорожка, стенка, боксы команд, машины в очереди и у боксов.
# python3 game/test/pitlane81snap.py [ключи через запятую] ; OUT=папка (по умолчанию /tmp/pitlane81)
from playwright.sync_api import sync_playwright
from _paths import DIST_URL
import sys, os
keys = sys.argv[1].split(',') if len(sys.argv) > 1 and sys.argv[1] else ['indy-1974', 'itgp-1995', 'monaco-1990', 'indy-1950']
OUT = os.environ.get('OUT', '/tmp/pitlane81'); os.makedirs(OUT, exist_ok=True)
VIEWS = [('air', 0.55, 70, 48), ('tv', 1.0, 34, 9), ('back', 0.08, 16, 4)]   # угол — от трассы к боксам (знак по стороне боксов)
with sync_playwright() as p:
    b = p.chromium.launch(args=['--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--allow-file-access-from-files'])
    pg = b.new_page(viewport={'width': 400, 'height': 600}, device_scale_factor=1)
    errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.add_init_script("localStorage.setItem('avt-audio',JSON.stringify({music:false,sfx:false,demo:false,demoV:36}))")
    pg.goto(DIST_URL); pg.wait_for_timeout(400)
    HIDE = "body *{visibility:hidden!important} canvas{visibility:visible!important}"
    pg.click('[data-act=newgame]'); pg.click('[data-act=ngDir][data-v=car]'); pg.click('[data-act=country][data-v=fr]'); pg.click('[data-act=pion][data-v=renault]'); pg.click('[data-act=startgame]'); pg.wait_for_timeout(300)
    for key in keys:
        ok = pg.evaluate("k=>{window.__rl=0;const rc=RACES.find(r=>r.key===k)||(typeof SER81_R!=='undefined'?(()=>{for(let i=0;i<SER81_R.length;i++){if(!ser81Play(SER81_R[i],i))continue;const q=ser81Race(SER81_R[i],i);if(q.key===k)return q;}return null;})():null);if(!rc)return false;window.__rc=rc;realLoad(rc,()=>{window.__rl=1;});return true;}", key)
        if not ok: print(key, 'нет гонки'); continue
        pg.wait_for_function('window.__rl===1', timeout=15000)
        pg.evaluate("""()=>{localStorage.setItem('avt-tips3d','9');window.SCN_OFF=true;const rc=window.__rc;G.pending=[];G.y=rc.y;G.m=rc.m;G.cash=1e6;const md=G.models[0];{const a=aiCarMd(rc.y);['e','g','c','k','w'].forEach(q=>md[q]=a[q]);}
          startRace({rc,mode:'drive',entries:[{drv:'me',md,prep:2,tyre:'soft',gear:0}]});}""")
        pg.wait_for_function('typeof R3!=="undefined"&&R3.order&&R3.order.length>0', timeout=90000)
        info = pg.evaluate("""()=>{try{filmSkip();}catch(_){};R.me.player=false;R.t=1;const T=R.trk,P=T.pl;if(!P)return 'нет схемы';
          // шесть машин: четыре у своих боксов, две едут по быстрой полосе; остальные — далеко на трассе
          const L=R.cars.filter(c=>!c.player).slice(0,6);L.forEach((c,q)=>{c.lap=1;c.fuel=20;c.tw=[85,85,85,85];c.wantPit=true;c.pitRail=1;const b=plBox81(c,T);
            if(q<4){c.pS=b.s-30;c.pLat=plFast81(P,c.pS,T.W);c.vx=10;}else{c.pS=P.sIn+5+(q-4)*14;c.pLat=plFast81(P,c.pS,T.W);c.vx=14;}});
          for(let f=0;f<60*7;f++){R.time+=1/60;for(const c of L)if(c.pitRail)pitTick(c,T,1/60);}
          const F=L.find(c=>c.pitRail===2)||L[0];R.follow=F;R3.view=3;R3.cam=null;
          return P.src+' · '+(P.form==='lane'?'пит-лейн за стенкой':'стоянка у обочины')+' · '+Math.round(P.s1-P.s0)+' м · бокс '+(P.slotUse||P.slot).toFixed(1)+' м · '+L.map(c=>c.pitRail).join('');}""")
        pg.wait_for_function('R3.next>=R3.order.length', timeout=120000)
        for nm, a, d, h in VIEWS:
            pg.evaluate("([a,d,h])=>{const sd=R.trk.pl?R.trk.pl.sd:1;R3.orbA=-sd*a;R.msg='';R.msgT=0;R3.orbD=d;R3.orbH=h;R3.cam=null;for(let f=0;f<3;f++)r3dRender(1/30);}", [a, d, h])
            pg.wait_for_timeout(200)
            st = pg.add_style_tag(content=HIDE); pg.screenshot(path=os.path.join(OUT, '%s_%s.png' % (key, nm))); st.evaluate('e=>e.remove()')
        print(key, info)
        pg.evaluate("try{if(R)finishRace(true);}catch(_){R=null;}try{closeSheet();closePaper();}catch(_){}G.pending=[];")
    print('errors', errs[:6])
    b.close()
