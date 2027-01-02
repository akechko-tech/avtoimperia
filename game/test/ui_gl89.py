# 0.89 (89.6, п. 2): потеря и возврат видеокарты (WEBGL_lose_context) — в гонке, в полёте и на заводе, в том числе после visibilitychange
#   python3 game/test/ui_gl89.py [папка для снимков]
from playwright.sync_api import sync_playwright
from _paths import DIST_URL, OUT, save_code
import sys
out = sys.argv[1] + '/' if len(sys.argv) > 1 else OUT('ui_gl89')
ok = 0; bad = 0
def CK(c, m):
    global ok, bad
    if c: ok += 1; print('  ok  ', m, flush=True)
    else: bad += 1; print('  ПРОВАЛ', m, flush=True)
INIT = """localStorage.setItem('avt-audio',JSON.stringify({music:false,sfx:false,demo:false,gfx:'3d',gq:'eco',plgHint:1,flyHelp:1,frHelp51:1}));localStorage.setItem('avt-film','9');localStorage.setItem('avt-tips3d','9');
window.__hid=false;Object.defineProperty(document,'hidden',{configurable:true,get:()=>window.__hid});Object.defineProperty(document,'visibilityState',{configurable:true,get:()=>window.__hid?'hidden':'visible'});
window.hide89=v=>{window.__hid=v;document.dispatchEvent(new Event('visibilitychange'));};
window.lose89=()=>{const g=G3.gl,x=window.__lc=g.getExtension('WEBGL_lose_context');x.loseContext();};
// сколько разных цветов в кадре: пустая или однотонная картинка — не сцена. Кадр читаем сразу после отрисовки
window.pix89=draw=>{draw();const gl=G3.gl,cv=G3.cv,w=cv.width,h=cv.height,b=new Uint8Array(w*h*4);gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,b);const S=new Set();for(let i=0;i<b.length;i+=4*37)S.add((b[i]>>4)+','+(b[i+1]>>4)+','+(b[i+2]>>4));return S.size;};"""
def wait(pg, js, ms=240000):
    try: pg.wait_for_function(js, timeout=ms); return True
    except Exception: return False
with sync_playwright() as p:
    b = p.chromium.launch(args=['--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--use-gl=angle', '--use-angle=swiftshader', '--allow-file-access-from-files'])
    ctx = b.new_context(viewport={'width': 360, 'height': 740}, device_scale_factor=1)
    pg = ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
    pg.add_init_script(INIT); pg.goto(DIST_URL); pg.wait_for_timeout(800)
    pg.evaluate("async c=>{await loadCode(c);try{closeSheet();}catch(e){}hideMainMenu();G.pending=[];tab='race';render();}", save_code('toyoda-1960-04'))
    # ---------- гонка ----------
    pg.evaluate("""()=>{const rc=RACES.find(r=>r.y===1960&&!r.moto),md=G.models.find(m=>!isMoto(m)&&!isTruck(m)&&m.status==='prod');startRace({rc,mode:'drive',entries:[{drv:'me',md,prep:2,tyre:'soft',gear:0}]});}""")
    CK(wait(pg, "()=>R&&R.gl&&!R.loading&&R3.ready"), 'гонка идёт в 3D')
    pg.evaluate("()=>{try{if(R.film)filmEnd();}catch(e){}const t=document.getElementById('rTips');if(t)t.hidden=true;R.hold=false;}")
    wait(pg, "()=>R.t>1", 90000)
    n0 = pg.evaluate("()=>pix89(()=>renderRace(.016))"); CK(n0 > 20, 'до потери в кадре сцена (%d цветов)' % n0)
    # 1) отобрали и вернули сразу
    t0 = pg.evaluate("()=>{lose89();return R.time;}"); pg.wait_for_timeout(700)
    s = pg.evaluate("()=>({rec:R.rec89,gl:R.gl,load:R.loading,n:!!document.getElementById('gl89'),t:R.time})")
    CK(s['rec'] == 1 and s['load'] and s['n'] and s['t'] - t0 < .5, 'видеокарты нет — заезд стоит, надпись на экране %s' % s); pg.screenshot(path=out + 'race-wait.png')
    pg.evaluate("()=>__lc.restoreContext()")
    CK(wait(pg, "()=>GL89.stat.race===1&&R.gl&&!R.loading&&R3.ready"), 'вернулась — гонка снова в 3D')
    n1 = pg.evaluate("()=>pix89(()=>renderRace(.016))"); CK(n1 > 20, 'в кадре снова сцена (%d цветов)' % n1)
    CK(pg.evaluate("()=>!document.getElementById('gl89')&&document.getElementById('rcv').hidden&&!document.getElementById('rgl').hidden"), 'надписи нет, упрощённой картинки нет')
    CK(wait(pg, "()=>R.time>%f" % (pg.evaluate("()=>R.time") + .2), 60000), 'время гонки снова идёт'); pg.screenshot(path=out + 'race-back.png')
    # 2) свернули, отобрали, не вернули: пока свёрнута — ждём, развернули — новый холст
    pg.evaluate("()=>{window.__cv=document.getElementById('rgl');hide89(true);lose89();}"); pg.wait_for_timeout(5000)
    CK(pg.evaluate("()=>document.getElementById('rgl')===__cv&&R.rec89===1"), 'свёрнутая игра холст не меняет и попыток не тратит')
    pg.evaluate("()=>hide89(false)")
    CK(wait(pg, "()=>GL89.stat.race===2&&R.gl&&!R.loading&&R3.ready"), 'развернули — гонка в 3D на новом холсте')
    CK(pg.evaluate("()=>document.getElementById('rgl')!==__cv&&document.querySelectorAll('#rgl').length===1"), 'холст заменён, он один')
    n2 = pg.evaluate("()=>pix89(()=>renderRace(.016))"); CK(n2 > 20, 'в кадре сцена (%d цветов)' % n2)
    # 3) свернули, отобрали и вернули ещё свёрнутой
    pg.evaluate("()=>{hide89(true);lose89();}"); pg.wait_for_timeout(500); pg.evaluate("()=>__lc.restoreContext()"); pg.wait_for_timeout(700); pg.evaluate("()=>hide89(false)")
    CK(wait(pg, "()=>GL89.stat.race===3&&R.gl&&!R.loading"), 'вернули свёрнутой — после разворота 3D')
    # 4) четвёртая потеря за гонку — упрощённая картинка, гонка не стоит
    pg.evaluate("()=>lose89()"); CK(wait(pg, "()=>!R.gl&&!R.loading&&!document.getElementById('rcv').hidden", 30000), 'четвёртая потеря за гонку — упрощённая картинка, заезд идёт')
    pg.evaluate("()=>{finishRace(true);closeSheet();try{closePaper();}catch(e){}G.pending=[];tab='plant';render();}")
    # ---------- завод: возврат той же видеокарты — в кадре сцена, а не пустое небо ----------
    LIVE = "()=>!!(document.querySelector('.plant3d.live')&&PLG.sc&&PLG.ready&&!PLG.busy&&PLG.sky&&G3.cache.tx)"
    CK(wait(pg, LIVE), 'после гонки завод живой')
    PL = "()=>{const c=PLG.cv,g=c.getContext('2d');const d=g?g.getImageData(0,Math.floor(c.height/2),c.width,Math.floor(c.height/2)).data:[];const S=new Set();for(let i=0;i<d.length;i+=4*13)S.add((d[i]>>4)+','+(d[i+1]>>4)+','+(d[i+2]>>4));return S.size;}"
    pg.wait_for_timeout(1500); a = pg.evaluate(PL); f = pg.evaluate("()=>{lose89();return PLG.frames;}"); pg.wait_for_timeout(500); pg.evaluate("()=>__lc.restoreContext()"); pg.wait_for_timeout(300)
    CK(wait(pg, LIVE) and wait(pg, "()=>PLG.frames>%d+3" % f, 90000), 'завод после возврата живой'); c = pg.evaluate(PL); CK(a > 20 and c > a * .6, 'нижняя половина кадра завода — постройки, как до потери (%d → %d цветов)' % (a, c))
    pg.locator('#plantWrap82').screenshot(path=out + 'plant-back.png')
    # ---------- полёт ----------
    r = pg.evaluate("""c=>{DISC85='air';racerNew('custom','fr',1912,'Анри Дюваль','normal');G.pending=[];sign85(G,offers85(G,1912)[0],1);G.pending=[];const e=evs85(G,1912).find(e=>e.kind==='speed'&&!e.sea)||evs85(G,1912)[0];G.m=e.m;window.__md=md85(G,e);return flyCan()&&flyStart({kind:e.kind,md:__md,pil:pil85(G),ev:e});}""", 0)
    CK(r and wait(pg, "()=>FL.on&&FW&&FL.me&&FL.meMesh&&document.getElementById('fLoad').hidden"), 'полёт идёт в 3D')
    pg.evaluate("()=>{const h=document.getElementById('fHelpBox');if(h)h.hidden=true;FL.paused=false;}"); pg.wait_for_timeout(1500)
    FP = "()=>pix89(()=>fwRender(flyCam(.016),flyItems(flyCam(.016)),.016))"; f0 = pg.evaluate(FP)
    F = pg.evaluate("()=>{const m=FL.mi;lose89();window.__mi=m;return {t:FL.t,x:FL.me.p[0],n:FW.objs.length,c:FW.col.length};}"); pg.wait_for_timeout(700)
    CK(pg.evaluate("()=>FL.on&&FL.mi===__mi&&FL.mi.rec89===1&&!FL.mi.applied&&!!document.getElementById('gl89')"), 'видеокарты нет — полёт ждёт, итога «по расчёту» нет'); pg.evaluate("()=>__lc.restoreContext()")
    CK(wait(pg, "()=>GL89.stat.fly===1&&FL.on&&!FL.mi.rec89"), 'вернулась — тот же полёт в 3D'); pg.wait_for_timeout(1500); f1 = pg.evaluate(FP)
    CK(f0 > 20 and f1 > f0 * .6, 'в кадре полёта сцена (%d → %d цветов)' % (f0, f1)); pg.screenshot(path=out + 'fly-back.png')
    Z = pg.evaluate("()=>({t:FL.t,x:FL.me.p[0],n:FW.objs.length,c:FW.col.length,same:FL.mi===__mi})"); CK(Z['same'] and Z['t'] >= F['t'] and Z['n'] == F['n'] and Z['c'] == F['c'], 'место, время и постройки те же %s → %s' % (F, Z))
    pg.evaluate("()=>{hide89(true);lose89();}"); pg.wait_for_timeout(3500); CK(pg.evaluate("()=>FL.on&&FL.mi===__mi"), 'свёрнутый полёт не обрывается'); pg.evaluate("()=>hide89(false)")
    CK(wait(pg, "()=>GL89.stat.fly===2&&FL.on&&!FL.mi.rec89"), 'развернули, видеокарта не вернулась — новый холст, полёт продолжается')
    pg.evaluate("()=>{flyClose();}"); CK(pg.evaluate("()=>document.querySelectorAll('#rgl').length===1&&document.getElementById('rgl').hidden"), 'после полёта холст на месте и скрыт')
    CK(not errs, 'ошибок страницы нет ' + '; '.join(errs[:3]))
    b.close()
print('ui_gl89: ' + ('ПРОВАЛОВ: %d, ' % bad if bad else '') + 'ok %d' % ok); sys.exit(1 if bad else 0)
