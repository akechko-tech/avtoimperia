# 0.83 (83.38): цена кадра и разница картинки. python3 game/test/perf83.py [база.html] ; сцены: лес, открытое место, город, дождь
from playwright.sync_api import sync_playwright
from _paths import DIST_URL
import sys, os, base64, numpy as np, cv2
URLS = [('новая', DIST_URL)] + ([('база', 'file://' + os.path.abspath(sys.argv[1]))] if len(sys.argv) > 1 else [])
SC = [('лес', 'targa-1969', 0.32), ('открыто', 'itgp-1968', 0.05), ('город', 'monaco-1968', 0.3), ('дождь', 'degp-1968', 0.2)]; SHOT = {}
with sync_playwright() as p:
    b = p.chromium.launch(args=['--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--allow-file-access-from-files'])
    for nm, url in URLS:
        for sc, key, at in SC:
            pg = b.new_page(viewport={'width': 390, 'height': 700}, device_scale_factor=2); pg.add_init_script("localStorage.setItem('avt-audio',JSON.stringify({music:false,sfx:false,demo:false,demoV:36,gq:'hd'}));localStorage.setItem('avt-tips3d','9');Math.random=(()=>{let s=7;return()=>{s=(s*16807)%2147483647;return s/2147483647;};})();")
            pg.goto(url); pg.wait_for_timeout(300); pg.evaluate("()=>{newGame('ford','us','T','normal');G.pending=[];}")
            pg.evaluate("k=>{window.__rl=0;const rc=RACES.find(r=>r.key===k);window.__rc=rc;realLoad(rc,()=>{window.__rl=1;});}", key); pg.wait_for_function('window.__rl===1', timeout=20000)
            pg.evaluate("()=>{const rc=window.__rc;G.y=rc.y;G.m=rc.m;const md=G.models[0],a=aiCarMd(rc.y,rc);['e','g','c','k','w','b','t'].forEach(q=>{if(a[q])md[q]=a[q];});startRace({rc,mode:'drive',entries:[{drv:'me',md,prep:3,tyre:'hard',gear:0}]});R.hold=true;}")
            pg.wait_for_function('typeof R3!=="undefined"&&R3.order&&R3.order.length>0&&!R.loading', timeout=120000)
            pg.evaluate("at=>{try{filmSkip();}catch(_){}cancelAnimationFrame(rRaf);R.hold=true;const T=R.trk,me=R.me;const i=Math.floor(T.n*at),p=T.pts[i];for(const c of R.cars){c.x=9e4;c.z=9e4;c.wait=false;}me.idx=i;me.x=p[0];me.z=p[2];me.yaw=Math.atan2(T.T[i][0],T.T[i][1]);trackLocal(T,me);me.vx=0;R.t=5;R.time=5;R.mode='watch';}", at)
            pg.evaluate('()=>{while(R3.next<R3.order.length)r3dBuildStep();r3dTilesAround(R.follow.x,R.follow.z,600,1e6);}')
            r = pg.evaluate("""()=>{const gl=G3.gl,px=new Uint8Array(4),fr=()=>{const t=performance.now();r3dRender(0.0001);gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);return performance.now()-t;};R3.cam=null;R3.time=3;for(let i=0;i<30;i++)r3dCamera(1/30,390,700);R3.tilesOk=0;for(let i=0;i<4;i++)fr();const L=[];for(let i=0;i<9;i++)L.push(fr());L.sort((a,b)=>a-b);R3.time=9;fr();const s=G3.cv.toDataURL('image/png');return {ms:L[4],w:G3.cv.width,h:G3.cv.height,tri:G3.tri,dc:G3.dc,s};}""")
            im = cv2.imdecode(np.frombuffer(base64.b64decode(r['s'].split(',')[1]), np.uint8), 1); SHOT[(nm, sc)] = cv2.resize(im, (780, 1400), interpolation=cv2.INTER_LINEAR); cv2.imwrite('/tmp/perf83_%s_%s.png' % ('n' if nm == 'новая' else 'b', key), im)
            print(nm, sc, '%.0f мс' % r['ms'], '%d×%d' % (r['w'], r['h']), 'треугольников', r['tri'], 'вызовов', r['dc'], flush=True); pg.close()
    b.close()
for sc, _, _ in SC:
    if ('база', sc) in SHOT:
        d = cv2.absdiff(SHOT[('новая', sc)], SHOT[('база', sc)]); print('разница', sc, 'средняя %.2f из 255, точек больше 16 — %.2f %%' % (d.mean(), 100 * (d.max(axis=2) > 16).mean()))
