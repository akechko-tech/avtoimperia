# 0.80, блок 10 «Небо и война»: в браузере — театры операций (Корея, Вьетнам, океан с авианосцем, Фолкленды, пустыня, Кашмир, плотина),
# оружие эпохи (ракеты, ловушки, форсаж, щитки), своя база по эпохам (1915, 1935, 1955, 1975, 1995). Снимки — в папке ui_sky80.
#   python3 game/test/ui_sky80.py
from playwright.sync_api import sync_playwright
from _paths import ROOT, GAME_URL, OUT
import os, json, time
out = OUT('ui_sky80')
fails = 0
def ok(c, m):
    global fails
    print(('  ok  ' if c else '  FAIL ') + m, flush=True)
    if not c: fails += 1
OPS = [('k53a', 'us', 'fight'), ('k52a', 'us', 'bomb'), ('v65', 'us', 'bomb'), ('us42b', 'us', 'bomb'), ('f82b', 'uk', 'fight'), ('g91a', 'us', 'bomb'),
       ('i99', 'in', 'bomb'), ('uk43', 'uk', 'bomb'), ('jp41', 'jp', 'bomb'), ('it42', 'it', 'bomb'), ('v72a', 'us', 'fight'), ('d16a', 'de', 'fight')]
ONLY = os.environ.get('SKY_OPS')
if ONLY: OPS = [x for x in OPS if x[0] in ONLY.split(',')]
SET = os.environ.get('SKY_SET')   # 0.82: набор по частям (в CI целиком — 38 минут): 1–3 — операции, 4 — базы и завод
if SET: OPS = [] if SET == '4' else OPS[int(SET) - 1::3]
BASES = (1915, 1935, 1955, 1975, 1995) if not os.environ.get('SKY_NOBASE') and SET in (None, '4') else ()
def wait_load(pg, js):
    for i in range(240):
        pg.wait_for_timeout(500)
        if js("!!(FL.on&&FL.me&&document.getElementById('fLoad').hidden)"): return True
        if not js('FL.on'): return False
    return False
with sync_playwright() as p:
    b = p.chromium.launch(args=['--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--use-angle=swiftshader'])
    pg = b.new_page(viewport={'width': 844, 'height': 390}, device_scale_factor=1)
    pg.set_default_timeout(180000)
    errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.on('console', lambda m: errs.append('console:' + m.text) if m.type == 'error' and 'Failed to load' not in m.text and 'ERR_FAILED' not in m.text else None)
    pg.route(lambda u: not u.startswith('file:'), lambda r: r.abort())
    pg.goto(GAME_URL); pg.wait_for_timeout(1500)
    js = lambda s: pg.evaluate(s)
    js("demoStop();hideMainMenu();")
    for oid, c, role in OPS:
        e0 = len(errs)
        r = js("""(()=>{START1895=false;newGame('custom','%s','','normal','Т',{y0:1950});G.pending=[];try{sagaStop();}catch(_){};for(let i=0;i<8;i++)try{closePaper();}catch(_){};AU.on.flyHelp=1;AU.on.frHelp51=1;
          airInit(G);G.air.lv=1;G.air.cap=40;const h=FR_HIST.find(x=>x.id==='%s');G.y=h.y;G.m=h.m;const t=tNow(G);const d=airRefMd('%s',t);
          const md=airNewModel(G,{...d,role:'%s',name:'Наш'},{status:'prod',flown:1});md.flown=1;md.status='prod';const L=frMissions(G);const m=L.find(x=>x.h&&x.h.id==='%s');
          if(!m)return 'нет операции';return flyFront(m,md,airBestPilot(G))?'ok':'не стартовал';})()""" % (c, oid, role, role, oid))
        if r != 'ok' or not wait_load(pg, js):
            ok(False, '%s: не загрузился (%s) %s' % (oid, r, errs[e0:e0 + 2])); js("try{flyClose()}catch(_){}"); continue
        info = json.loads(js("""(()=>{const M=FL.mi,S=FW.S;let land=0,sea=0;for(let i=0;i<40;i++)for(let j=0;j<40;j++){const h=fwHgt(S,-10000+i*500,-2000+j*400);if(h>0)land++;else sea++;}
          const tg=M.tg?M.objs.find(o=>o.x===M.tg.x&&o.z===M.tg.z):null;return JSON.stringify({place:M.place,bio:S.bio,th:S.th||'',snow:S.snow||0,carrier:!!M.carrier,tgt:tg?tg.k:'',goal:(M.goalT?M.goalT():''),land,sea,mk:airMarkKey(G.country,tNow(G)),fmk:M.foes&&M.foes[0]?airMarkKey(M.foes[0].c,tNow(G)):'',
            k80:M.k80?arms80Line(M.k80):'',me:[Math.round(FL.me.p[1]),Math.round(FL.me.V)]});})()"""))
        pg.wait_for_timeout(2500); pg.screenshot(path=out + oid + '.png')
        # вид на цель: камеру — к цели
        if info['tgt']:
            js("""(()=>{const M=FL.mi,me=FL.me;me.p=[M.tg.x-900,Math.max(0,fwHgt(FW.S,M.tg.x,M.tg.z))+380,M.tg.z-1400];me.v=[0,0,me.V];FLY.cam=0;FLY.ce=null;})()""")
            pg.wait_for_timeout(3000); pg.screenshot(path=out + oid + '_target.png')
        print('   ', oid, json.dumps(info, ensure_ascii=False))
        ok(len(errs) == e0, '%s: без ошибок %s' % (oid, errs[e0:e0 + 2]))
        js("try{flyClose()}catch(_){}"); pg.wait_for_timeout(800)
    # своя база по эпохам
    for y in BASES:
        e0 = len(errs)
        r = js("""(()=>{START1895=false;newGame('custom','us','Небесный завод','normal','Т',{y0:1950});G.pending=[];try{sagaStop();}catch(_){};for(let i=0;i<8;i++)try{closePaper();}catch(_){};AU.on.flyHelp=1;
          airInit(G);const A=G.air;A.lv=1;A.cap=%d;A.line=3;A.made=400;A.tech={metal:1,allmet:1,jet:%d,swept:%d};G.y=%d;G.m=5;const t=tNow(G);if(G.y>=1950)G.al80={n:'Авиалинии «Небо»',cap:1e6,t:mi(G),pay:0.5,pr:0,tot:0};
          const d=airRefMd(G.y>=1960?'pax':'fight',t);const md=airNewModel(G,{...d,role:G.y>=1960?'pax':'fight',name:'Наш'},{status:'prod',flown:1});md.flown=1;md.status='prod';
          return flyTest(md)?'ok':'не стартовал';})()""" % (120 if y > 1930 else 25, 1 if y > 1950 else 0, 1 if y > 1950 else 0, y))
        if r != 'ok' or not wait_load(pg, js):
            ok(False, 'база %d: не загрузилась (%s) %s' % (y, r, errs[e0:e0 + 2])); js("try{flyClose()}catch(_){}"); continue
        js("""(()=>{const me=FL.me,S=FW.S,f=S.A;me.p=[f.x+f.r*0.4,f.y+160,f.z-f.r*1.1];me.v=[0,0,60];FLY.cam=2;FLY.ce=null;})()""")
        pg.wait_for_timeout(3500); pg.screenshot(path=out + 'base_%d.png' % y)
        ok(len(errs) == e0, 'база %d: без ошибок %s' % (y, errs[e0:e0 + 2]))
        js("try{flyClose()}catch(_){}"); pg.wait_for_timeout(800)
    # горы на горизонте у завода (8.22, п. 3): Хонда в Хамамацу 1949 — горы; Форд в Детройте — равнина
    for hero, c, y in (('honda', 'jp', 1949), ('ford', 'us', 1910), ('custom', 'it', 1925)) if SET in (None, '4') else ():
        e0 = len(errs)
        r = js("""(()=>{try{START1895=false;newGame('%s','%s','','normal','Т');G.pending=[];try{sagaStop();}catch(_){};for(let i=0;i<8;i++)try{closePaper();}catch(_){};G.y=%d;G.m=7;tab='plant';render();return cityOf(G)+' · '+JSON.stringify(hills80Of(G,G.country));}catch(e){return 'ошибка '+e.message;}})()""" % (hero, c, y))
        pg.wait_for_timeout(6000); pg.screenshot(path=out + 'plant_%s.png' % hero)
        print('    завод', hero, r)
        ok(len(errs) == e0 and not r.startswith('ошибка'), 'завод %s: горизонт без ошибок %s' % (hero, errs[e0:e0 + 2]))
    # суточный рекорд на кольце (6.9)
    if not os.environ.get('SKY_NORING') and SET in (None, '4'):
        e0 = len(errs)
        r = js("""(()=>{START1895=false;newGame('custom','us','Кольцо','normal','Т',{y0:1920});G.pending=[];try{sagaStop();}catch(_){};for(let i=0;i<8;i++)try{closePaper();}catch(_){};G.y=1938;G.m=7;G.cash=1e7;
          const why=recCan(G,'h24');if(why)return 'нельзя: '+why;return recDrive(G,'h24')?'ok':'не стартовал';})()""")
        pg.wait_for_timeout(9000)
        info = js("(()=>R&&R.rc?JSON.stringify({t:R.rc.t,ring:R.rc.ring80||'',closed:!!(R.trk&&R.trk.cfg&&R.trk.cfg.closed),laps:R.trk&&R.trk.cfg?R.trk.cfg.laps:0,hud:(document.getElementById('rRec')||{}).textContent||''}):'нет заезда')()")
        print('    h24', r, info)
        pg.screenshot(path=out + 'h24_ring.png')
        ok(r == 'ok' and '"oval"' in info and 'круг' in info and len(errs) == e0, 'суточный рекорд — на кольце, табло смены: %s %s' % (info, errs[e0:e0 + 2]))
        js("try{raceQuit&&raceQuit()}catch(_){}")
    b.close()
print('ui_sky80: %s' % ('всё в порядке' if not fails else 'ПРОВАЛОВ: %d' % fails))
raise SystemExit(1 if fails else 0)
