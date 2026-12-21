# 0.82 (ТЗ 82.13): заглавная мелодия в меню — с первого касания в браузере и сразу в приложении; гонка заставки её не глушит.
# Кодека AAC в проверочном Chromium нет — проигрыватель подменён (play, paused, ошибки загрузки), логика — настоящая.
from playwright.sync_api import sync_playwright
from _paths import serve, OUT, save_code
import sys
GAME_URL, _srv = serve()
out = OUT('title82'); ok = bad = 0
def CK(c, m):
    global ok, bad
    if c: ok += 1; print('  ok  ', m)
    else: bad += 1; print('  FAIL', m)
FAKE = """(()=>{window.__gest=%s;const P=HTMLMediaElement.prototype,pl=new WeakMap(),A=P.addEventListener;
 P.play=function(){if(!window.__gest)return Promise.reject(new DOMException('нет касания','NotAllowedError'));pl.set(this,1);window.__log=window.__log||[];const s=this.getAttribute('src');if(window.__log[window.__log.length-1]!==s)window.__log.push(s);return Promise.resolve();};
 P.pause=function(){pl.delete(this);};Object.defineProperty(P,'paused',{get(){return !pl.has(this);}});
 P.addEventListener=function(t,f,o){if(t==='error')return;return A.call(this,t,f,o);};
 ['touchend','click'].forEach(t=>document.addEventListener(t,()=>{window.__gest=1;},{capture:true}));})();"""
def INIT(gfx, extra=''): return "localStorage.setItem('avt-audio',JSON.stringify({music:true,sfx:false,gfx:'%s',gq:'eco',plantImg:true,demoV:36%s}));localStorage.setItem('avt-film','9');localStorage.setItem('avt-tips3d','9');" % (gfx, extra)
S = "()=>({src:AU.el&&AU.el.getAttribute('src'),play:!!AU.el&&!AU.el.paused,line:(document.getElementById('mus82')||{}).textContent||'',pl:(document.querySelector('.plTitle')||{}).textContent||'',menu:!MS.hidden,demo:!!R&&!!R.demo,on:TITLE82.on,log:window.__log||[]})"
with sync_playwright() as p:
    b = p.chromium.launch()
    # браузер: до касания — подсказка, после — марш
    ctx = b.new_context(service_workers='block', viewport={'width': 390, 'height': 844}, has_touch=True, is_mobile=True); pg = ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
    pg.add_init_script(INIT('3d') + FAKE % 0); pg.goto(GAME_URL); pg.wait_for_timeout(900)
    r = pg.evaluate(S); CK(r['menu'] and not r['play'] and 'Коснитесь' in r['line'], 'браузер, до касания: «%s»' % r['line'])
    pg.touchscreen.tap(195, 60)
    try: pg.wait_for_function("()=>AU.el&&!AU.el.paused&&/Автоимперия/.test(document.getElementById('mus82').textContent)", timeout=8000)
    except Exception: pass
    pg.wait_for_timeout(100); r = pg.evaluate(S)
    CK(r['play'] and r['src'] == 'music/own_avto.m4a' and 'Автоимперия' in r['line'], 'первое касание: играет марш — «%s»' % r['line'])
    try: pg.wait_for_function("()=>!!R&&!!R.demo", timeout=100000)
    except Exception: pass
    pg.wait_for_timeout(500); pg.evaluate("()=>musicPlay()"); r = pg.evaluate(S)
    CK(r['demo'] and r['play'] and r['src'] == 'music/own_avto.m4a', 'гонка за меню идёт (demo %s) — марш не замолчал' % r['demo'])
    pg.evaluate("()=>musBuild(true)"); r = pg.evaluate(S); CK(r['log'] == ['music/own_avto.m4a'] and r['play'], 'фонотека загрузилась — марш не начинается сначала и не сменяется')
    pg.screenshot(path=out + 'menu.png')
    pg.evaluate("()=>document.getElementById('mus82').click()"); pg.wait_for_timeout(1500); r = pg.evaluate(S); CK(not r['play'] and 'включить' in r['line'], 'строка меню выключает музыку: «%s»' % r['line'])
    pg.evaluate("()=>document.getElementById('mus82').click()"); pg.wait_for_timeout(1500); r = pg.evaluate(S); CK(r['play'], 'и включает снова')
    # первое касание — «Продолжить»: марш доигрывает в партии, строка плеера — его название; «Дальше» — плейлист эпохи
    pg.evaluate("async c=>{await loadCode(c);G.pending=[];save();G=null;}", save_code('honda-1971-04')); pg.wait_for_timeout(1200); pg.close()
    pg = ctx.new_page(); pg.add_init_script(INIT('2d') + FAKE % 0); pg.goto(GAME_URL); pg.wait_for_timeout(700)
    pg.tap('[data-act=continue]'); pg.wait_for_timeout(700); r = pg.evaluate(S)
    CK(not r['menu'] and r['play'] and r['src'] == 'music/own_avto.m4a' and 'Автоимперия' in r['pl'], '«Продолжить» первым касанием: марш звучит в партии, плеер — «%s»' % r['pl'])
    pg.evaluate("()=>musNext(1)"); r = pg.evaluate(S); CK(not r['on'] and r['src'] != 'music/own_avto.m4a', 'дальше — музыка эпохи: %s' % r['src'])
    pg.evaluate("()=>{G.pending=[];closeSheet();closePaper();ACT.toMenu();}"); pg.wait_for_timeout(500); r = pg.evaluate(S); CK(r['menu'] and r['src'] == 'music/own_avto.m4a', 'выход в меню — снова марш')
    pg.evaluate("()=>{ACT.continue();}"); pg.wait_for_timeout(400); r = pg.evaluate(S); CK(not r['on'] and r['src'] != 'music/own_avto.m4a', 'снова в партию — сразу музыка эпохи: %s' % r['src'])
    ctx.close()
    # приложение: звук разрешён без касания
    ctx = b.new_context(service_workers='block', viewport={'width': 390, 'height': 844}); pg = ctx.new_page(); pg.on('pageerror', lambda e: errs.append(str(e)[:200])); pg.add_init_script("window.AndroidTTS={ttsReady:()=>false,speak(){},stop(){},speaking:()=>false};" + INIT('2d') + FAKE % 1); pg.goto(GAME_URL); pg.wait_for_timeout(1000)
    r = pg.evaluate(S); CK(r['play'] and r['src'] == 'music/own_avto.m4a', 'приложение: марш звучит сразу, без касания')
    # музыка выключена в настройках — тишина и честная строка
    pg = ctx.new_page(); pg.add_init_script(INIT('2d').replace('music:true', 'music:false') + FAKE % 1); pg.goto(GAME_URL); pg.wait_for_timeout(700); r = pg.evaluate(S); CK(not r['play'] and 'выключена' in r['line'], 'музыка выключена: «%s»' % r['line'])
    CK(not errs, 'ошибок страницы нет %s' % errs[:3]); b.close()
print('ui_title82: ok %d, ошибок: %d' % (ok, bad)); sys.exit(1 if bad else 0)
