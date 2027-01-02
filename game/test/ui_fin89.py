# 0.89 (89.6, п. 7): дуэль на овале 1909 года до финиша в 3D — повтор финиша кончается без ошибок.   python3 game/test/ui_fin89.py [папка]
# OLD=1 — прежнее поведение (повтор закрывает заезд посреди кадра): проверка обязана покраснеть.
from playwright.sync_api import sync_playwright
import sys, os
from _paths import DIST_URL, save_code
out = sys.argv[1] if len(sys.argv) > 1 else ''
ok = bad = 0
def CK(c, t):
    global ok, bad
    if c: ok += 1
    else: bad += 1; print('ПРОВАЛ:', t, flush=True)
def wait(pg, js, ms=240000):
    try: pg.wait_for_function(js, timeout=ms); return True
    except Exception: return False
INIT = "localStorage.setItem('avt-audio',JSON.stringify({music:false,sfx:false,demo:false,gfx:'3d',gq:'eco',plgHint:1}));localStorage.setItem('avt-tips3d','9');localStorage.setItem('avt-film','9');"
with sync_playwright() as p:
    b = p.chromium.launch(args=['--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--use-gl=angle', '--use-angle=swiftshader', '--allow-file-access-from-files'])
    pg = b.new_context(viewport={'width': 360, 'height': 740}).new_page(); er = []; con = []
    pg.on('pageerror', lambda e: er.append(str(e)[:200])); pg.on('console', lambda m: con.append(m.text[:300]) if m.type == 'error' and 'TypeError' in m.text else None)
    pg.add_init_script(INIT); pg.goto(DIST_URL); pg.wait_for_timeout(700)
    pg.evaluate("async c=>{SCN_OFF=true;await loadCode(c);try{closeSheet();closePaper();}catch(e){}hideMainMenu();G.pending=[];tab='race';render();errClear();}", save_code('duryea-1908-10'))
    r = pg.evaluate("""()=>{const s=G;s.y=1909;s.m=5;const V=MATCH_VENUES.filter(v=>v.id==='m_indy');MATCH_VENUES.length=0;MATCH_VENUES.push(...V);let o=null;for(let i=0;i<40&&!o;i++){s.m=3+i%7;o=offerMatch(s,'race');}if(!o)return null;s.chal=Object.assign({stake:o.stake},o.C);s.m=o.C.rc.m;s.y=o.C.rc.y;
      const md=s.models.find(m=>!isMoto(m)&&!isTruck(m)&&m.status==='prod');s.pending=[];startRace({rc:o.C.rc,mode:'drive',entries:[{drv:'me',md,prep:2,tyre:'soft',gear:0}]});return [o.C.rc.key,R.cars.length];}""")
    CK(r and r[0].startswith('match-m_indy') and r[1] == 2, 'дуэль на овале заявлена: %s' % r)
    CK(wait(pg, "()=>R&&R.gl&&!R.loading&&R3.ready"), 'заезд в 3D')
    if os.environ.get('OLD'): pg.evaluate("()=>{const f0=replayCam;replayCam=function(dt){const P=R.replay;if(P&&P.t+dt>=P.t1){replayEnd();return;}return f0.apply(this,arguments);};}")
    pg.evaluate("()=>{try{if(R.film)filmEnd();}catch(e){}const t=document.getElementById('rTips');if(t)t.hidden=true;R.hold=false;}")
    CK(wait(pg, "()=>R&&R.rpl&&R.rpl.n>=RPL_HZ*4+5", 420000), 'запись для повтора идёт')
    pg.evaluate("()=>{R.me.fin=R.time;R.cars.forEach(c=>{if(!c.me&&c!==R.me&&c.fin===null)c.fin=R.time+1;});R.endT=.05;}")
    CK(wait(pg, "()=>R&&R.replay", 60000), 'начался повтор финиша')
    if out: pg.wait_for_timeout(600); pg.screenshot(path=out + '/fin-replay.png')
    pg.evaluate("()=>{if(R&&R.replay)R.replay.t=Math.max(R.replay.t,R.replay.t1-.4);}")
    CK(wait(pg, "()=>!R", 120000), 'повтор кончился — заезд закрыт'); pg.wait_for_timeout(1500)
    CK(pg.evaluate("()=>document.getElementById('raceScreen').hidden&&(!sheet.hidden||!PW.hidden||G.pending.length>0)"), 'на экране итог дуэли')
    L = pg.evaluate("()=>ERRLOG.list.map(r=>r.where+': '+r.msg+' '+r.st).concat(ERRLOG.quiet.map(q=>q.msg+' '+q.st))"); CK(not L and not er and not con, 'в журнале и консоли чисто: %s %s %s' % (L[:3], er[:2], con[:2]))
    CK(pg.evaluate("()=>{try{r3dFail('error');return true;}catch(e){return false;}}"), 'r3dFail после закрытого заезда не падает')
    if out: pg.screenshot(path=out + '/fin-end.png')
    b.close()
print('ui_fin89: ' + ('ПРОВАЛОВ: %d, ' % bad if bad else '') + 'ok %d' % ok); sys.exit(1 if bad else 0)
