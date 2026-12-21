# 0.82 (82.39): живой 3D-завод возвращается сам — потеря видеокарты с возвратом и без, сбои, плашка; память после гонок не растёт
#   python3 game/test/ui_gl82.py [папка для снимков]
from playwright.sync_api import sync_playwright
from _paths import GAME_URL, OUT, save_code
import sys
out = sys.argv[1] + '/' if len(sys.argv) > 1 else OUT('ui_gl82')
ok = 0; bad = 0
def CK(c, m):
    global ok, bad
    if c: ok += 1; print('  ok  ', m)
    else: bad += 1; print('  FAIL', m)
INIT = """localStorage.setItem('avt-audio',JSON.stringify({music:false,sfx:false,demo:false,gfx:'3d',plgHint:1}));localStorage.setItem('avt-film','9');localStorage.setItem('avt-tips3d','9');
(()=>{const P=WebGL2RenderingContext.prototype,W=window.__gl={tex:0,buf:0,rb:0};for(const [k,c] of [['Texture','tex'],['Buffer','buf'],['Renderbuffer','rb']]){const a=P['create'+k],d=P['delete'+k];
  P['create'+k]=function(){W[c]++;return a.apply(this,arguments);};P['delete'+k]=function(x){if(x)W[c]--;return d.apply(this,arguments);};}})();"""
LIVE = "()=>!!(document.querySelector('.plant3d.live')&&PLG.sc&&PLG.ready&&!document.querySelector('.pl-note82'))"
def live(pg, ms, what):
    try: pg.wait_for_function(LIVE, timeout=ms); r = True
    except Exception: r = False
    if not r: print('     ', pg.evaluate("()=>({fail:PLG.fail,stu:STU.fail,lost:G3.lost,ok:G3.ok,busy:PLG.busy,sc:!!PLG.sc,ready:PLG.ready,note:(document.querySelector('.pl-note82')||{}).textContent,st:GL82.stat,box:!!document.getElementById('plantBox')})"))
    CK(r, what); return r
with sync_playwright() as p:
    b = p.chromium.launch(args=['--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--use-gl=angle', '--use-angle=swiftshader'])
    ctx = b.new_context(viewport={'width': 412, 'height': 860}, device_scale_factor=1)
    pg = ctx.new_page(); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
    pg.add_init_script(INIT); pg.goto(GAME_URL); pg.wait_for_timeout(800)
    r = pg.evaluate("async c=>{const ok=await loadCode(c);try{closeSheet();}catch(e){}hideMainMenu();G.pending=[];tab='plant';render();errClear();return ok;}", save_code('toyoda-1960-04'))
    CK(r, 'сохранение загрузилось')
    live(pg, 90000, 'живой завод на экране')
    frames = pg.evaluate("()=>PLG.frames")
    # 1) видеокарту отобрали и вернули
    pg.evaluate("()=>{window.__lc=G3.gl.getExtension('WEBGL_lose_context');__lc.loseContext();}"); pg.wait_for_timeout(700)
    CK(pg.evaluate("()=>/Упрощённый вид завода/.test((document.querySelector('.pl-note82')||{}).textContent||'')&&!!document.querySelector('[data-act=plg82]')"), 'видеокарты нет — плашка с причиной и кнопкой «Повторить»')
    pg.locator('#plantWrap82').screenshot(path=out + 'note.png')
    CK(pg.evaluate("()=>ERRLOG.list.some(r=>/видеокарт/.test(r.msg))"), 'причина — в журнале ошибок')
    pg.evaluate("()=>__lc.restoreContext()")
    live(pg, 90000, 'видеокарта вернулась — завод снова живой сам')
    try: pg.wait_for_function("f=>PLG.frames>f", arg=frames, timeout=60000)   # в CI без видеокарты кадр завода — секунды
    except Exception: pass
    CK(pg.evaluate("f=>PLG.frames>f", frames), 'кадры идут')
    # 2) отобрали и не вернули — новый холст
    pg.evaluate("()=>{window.__cv=document.getElementById('rgl');G3.gl.getExtension('WEBGL_lose_context').loseContext();}")
    pg.wait_for_function("()=>GL82.stat.fresh>0", timeout=20000)
    live(pg, 90000, 'не вернулась — новый холст, завод живой')
    CK(pg.evaluate("()=>document.getElementById('rgl')!==__cv&&document.querySelectorAll('#rgl').length===1"), 'холст гонки заменён, он один')
    # 3) три сбоя сцены — плашка; новый вход на «Завод» — сцена снова пробует
    pg.evaluate("()=>{PLG.fail=3;render();}"); pg.wait_for_timeout(200)
    CK(pg.evaluate("()=>/сцена не собралась/.test((document.querySelector('.pl-note82')||{}).textContent||'')"), 'сцена не собралась — плашка с причиной')
    pg.evaluate("()=>document.querySelector('[data-act=plg82]').click()"); live(pg, 60000, '«Повторить» возвращает живой завод')
    pg.evaluate("()=>{PLG.fail=3;STU.fail=9;tab='models';render();}"); pg.wait_for_timeout(150); pg.evaluate("()=>{tab='plant';render();}")
    live(pg, 60000, 'новый вход на «Завод» — счётчики сбоев с начала')
    # 4) ложное «браузер не умеет 3D»
    pg.evaluate("()=>{G3.ok=false;render();}"); pg.wait_for_timeout(150)
    CK(pg.evaluate("()=>!!document.querySelector('.pl-note82')"), 'ответ «3D нет» — не молча'); pg.evaluate("()=>document.querySelector('[data-act=plg82]').click()"); live(pg, 60000, 'повторная проверка браузера — завод живой')
    # 5) память: гонка за гонкой — число текстур и буферов не растёт
    seq = []
    for k in range(4):
        pg.evaluate("""()=>{const rc=RACES.find(r=>r.y===1960&&!r.moto&&!isBalloon(r))||RACES.find(r=>r.y===1960);G.pending=[];const md=G.models.find(m=>!isMoto(m)&&!isTruck(m)&&m.status==='prod')||G.models[0];
          startRace({rc,mode:'drive',entries:[{drv:'me',md,prep:2,tyre:'soft',gear:0}]});}""" if pg.evaluate("()=>typeof isBalloon==='function'") else
          """()=>{const rc=RACES.find(r=>r.y===1960&&!r.moto);G.pending=[];const md=G.models.find(m=>!isMoto(m)&&!isTruck(m)&&m.status==='prod')||G.models[0];startRace({rc,mode:'drive',entries:[{drv:'me',md,prep:2,tyre:'soft',gear:0}]});}""")
        try: pg.wait_for_function("()=>R&&R.gl&&R3.ready", timeout=240000); r3 = True
        except Exception: r3 = False
        if not r3: print('      гонка', k + 1, pg.evaluate("()=>({R:!!R,gl:R&&R.gl,ready:R3.ready,ls:(document.getElementById('rLoad')||{}).textContent})"))
        inrace = pg.evaluate("()=>Object.assign({},__gl)")
        pg.evaluate("()=>{finishRace(true);closeSheet();try{closePaper();}catch(e){}G.pending=[];tab='plant';render();}")
        L = live(pg, 90000, 'гонка %d пройдена — завод живой' % (k + 1)); pg.wait_for_timeout(300)
        seq.append(pg.evaluate("()=>Object.assign({cache:Object.keys(G3.cache).join(','),freed:GL82.stat.freed},__gl)")); print('      в гонке', inrace, '· после', seq[-1])
    CK(seq[-1]['tex'] <= seq[1]['tex'] + 1 and seq[-1]['buf'] <= seq[1]['buf'] * 1.05 + 6 and seq[-1]['rb'] <= seq[1]['rb'] + 1, 'после четырёх гонок текстур, буферов и кадров не больше, чем после двух')
    CK('atlas' not in seq[-1]['cache'] and 'p3d' not in seq[-1]['cache'], 'люди и реквизит гонки освобождены: ' + seq[-1]['cache'])
    pg.screenshot(path=out + 'after.png', clip={'x': 0, 'y': 0, 'width': 412, 'height': 420})
    CK(not errs, 'ошибок страницы нет ' + '; '.join(errs[:3]))
    b.close()
print('ui_gl82: %d ok, %d fail' % (ok, bad)); sys.exit(1 if bad else 0)
