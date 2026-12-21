# 0.82 · авиация (82.20, 82.23, 82.24): в браузере — раздел найма лётчиков в 1980 году; первый полёт «Ламборгини 1» и бомбардировщика:
# автопилот ведёт программу своего типа и сажает на полосу; кнопка «Сесть»; знаки полосы; сообщения о срыве не ложные.
# python3 game/test/ui_air82.py
from playwright.sync_api import sync_playwright
from _paths import GAME_URL, ROOT
import os, json
out = os.path.join(ROOT, 'game', 'test', 'out', 'air82') + '/'
os.makedirs(out, exist_ok=True)
fails = 0
def ok(c, m):
    global fails
    print(('  ok  ' if c else '  FAIL ') + m, flush=True)
    if not c: fails += 1
SAVE = open(os.path.join(ROOT, 'game', 'test', 'saves', 'lamborghini-1980-04.txt'), encoding='utf-8').read().strip()
with sync_playwright() as p:
    b = p.chromium.launch(args=['--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--use-angle=swiftshader'])
    pg = b.new_page(viewport={'width': 390, 'height': 844}, device_scale_factor=1)
    pg.set_default_timeout(180000)
    errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.route(lambda u: not u.startswith('file:'), lambda r: r.abort())
    pg.goto(GAME_URL); pg.wait_for_timeout(1500)
    js = lambda s, a=None: pg.evaluate(s, a)
    js("demoStop();hideMainMenu();")
    js("(c)=>loadCode(c)", SAVE); pg.wait_for_timeout(1500)
    js("try{sagaStop();}catch(_){};for(let i=0;i<8;i++)try{closePaper();}catch(_){};G.pending=[];AU.on.flyHelp=1;AU.on.frHelp51=1;try{hideMainMenu();}catch(_){}")
    ok(js("G.y") == 1980 and js("G.country") == 'it', 'сохранение «Ламборгини» апреля 1980 года открыто')
    # 1) найм: раздел виден, кандидаты есть, кнопка «Нанять» работает
    js("(()=>{airInit(G);const d=document.createElement('div');d.id='t82';d.innerHTML=airSkyHTML(G);const v=document.getElementById('view');v.innerHTML='';v.appendChild(d);})()"); pg.wait_for_timeout(300)
    t = js("document.getElementById('t82').textContent").replace('\xa0', ' ')
    ok('Можно нанять · у вас 0 из 4' in t and js("document.querySelectorAll('#t82 [data-act=airHire]').length") >= 3, 'в 1980 году «Можно нанять» — %s кнопок' % js("document.querySelectorAll('#t82 [data-act=airHire]').length"))
    js("[...document.querySelectorAll('#t82 h2')].find(h=>h.textContent==='Лётчики').scrollIntoView()"); pg.wait_for_timeout(300)
    pg.screenshot(path=out + '1_hire.png')
    ok(js("document.documentElement.scrollWidth<=innerWidth+1"), 'раздел найма не шире экрана')
    js("document.querySelector('#t82 [data-act=airHire]').click()"); pg.wait_for_timeout(500)
    ok(js("(G.air.pil||[]).length") == 1, 'кнопка «Нанять» нанимает: %s' % js("AIR_PILOTS.find(x=>x.id===G.air.pil[0].id).n"))
    js("tab='race';render()"); pg.wait_for_timeout(400)
    # 2) первый полёт
    RUN = """(o)=>{const M=FL.mi,me=FL.me;let n=0,stall=0,fl=0;FLY.auto=true;const dt=1/60;
      for(;n<60*o.sec&&!M.over&&!me.crash;n++){const p0=[...me.p];if(FLY.landing){const L=FLY.landing,st=flAutoLand(me,L.at,L.at[2],dt);if(st==='done'){FLY.landing=null;me.ld=null;if(!M.over)L.fin();}}else{FLY.auto=true;M.auto(dt);}
        flStep(me,dt);FL.t+=dt;if(!M.over)M.step(dt,p0);if(me.stT82>0.3)stall+=dt;if(o.until&&(new Function('M','me','return '+o.until))(M,me))break;}
      FLY.ce=null;FLY.hudT=0;const R=M.R82,q=R&&me.ld?rwPos82(R,me.p,me.ld.dir||1):null;
      return JSON.stringify({t:Math.round(FL.t),ph:M.phase,land:!!FLY.landing,st:me.ld?me.ld.st:'',h:Math.round(me.p[1]-FW.S.A.y),V:Math.round(me.V*3.6),q:q?[Math.round(q.st),Math.round(q.xt)]:null,crash:me.crash||null,over:!!M.over,stall:Math.round(stall*10)/10,td:M.td||null,lt:M.sc.lt||''});}"""
    def fly(tag, mk, n):
        r = js("(()=>{" + mk + "return flyTest(window.__md)?'ok':'не стартовал';})()")
        for i in range(400):
            pg.wait_for_timeout(500)
            if js("!!(FL.on&&FL.me&&document.getElementById('fLoad').hidden)") or not js('FL.on'): break
        ok(r == 'ok' and js('FL.on'), '%s: полёт загрузился (%.0f с)' % (tag, (i + 1) * 0.5))
        js("FL.paused=true;FL.wx.storm=null;FL.noFail=true"); pg.wait_for_timeout(800); pg.screenshot(path=out + n + '_a_start.png')
        s1 = json.loads(js(RUN, {'sec': 900, 'until': 'M.phase===M.phases82.length-1&&FLY.landing&&me.ld&&me.ld.st==="final"&&me.ld.rw82&&rwPos82(M.R82||rwAt82([M.A[0],M.A[1]]),me.p,me.ld.dir).st>-650'}))
        js("FL.mi.goal&&(document.getElementById('fGoal').innerHTML=FL.mi.goal())"); pg.wait_for_timeout(1500); pg.screenshot(path=out + n + '_b_final.png')
        g = js("document.getElementById('fGoal').textContent"); w = js("document.getElementById('fWarn').hidden?'':document.getElementById('fWarn').textContent")
        ok(s1['land'] and s1['st'] == 'final' and not s1['crash'], '%s: на прямой к полосе — %s' % (tag, s1))
        ok('глиссад' in g and w == '', '%s: строка захода «%s», предупреждений нет%s' % (tag, g[:110], ' — ' + w if w else ''))
        s2 = json.loads(js(RUN, {'sec': 200, 'until': 'me.gnd'})); pg.wait_for_timeout(1200); pg.screenshot(path=out + n + '_c_touch.png')
        s3 = json.loads(js(RUN, {'sec': 200})); 
        ok(s3['over'] and not s3['crash'] and 'посадка на полосу' in s3['lt'], '%s: %s; полёт %d с, срыв — %.1f с' % (tag, s3['lt'], s3['t'], s1['stall'] + s2['stall']))
        ok(s1['stall'] + s2['stall'] + s3['stall'] < 0.5, '%s: «СРЫВ!» не мигает' % tag)
        js("FL.paused=false")
        for i in range(30):
            pg.wait_for_timeout(500)
            if js("!document.getElementById('fEnd').hidden"): break
        txt = js("document.getElementById('fEnd').textContent"); pg.screenshot(path=out + n + '_d_end.png')
        ok('Оценка испытателя' in txt, '%s: %s' % (tag, txt[:330]))
        js("document.getElementById('fEndOk').click()"); pg.wait_for_timeout(1000)
        ok(not js('FL.on') and js('window.__md.flown'), '%s: облётан' % tag)
        js("for(let i=0;i<8;i++)try{closePaper();}catch(_){};G.pending=[];")
    fly('«Ламборгини 1»', "const m=G.air.models[0];m.status='proto';m.flown=0;window.__md=m;", '2')
    # газета о первом полёте — со снимком той же модели, что в воздухе
    js("(()=>{airFlightNews(G,G.air.models[0],{kind:'ok',text:'Полёт удался.'});const e=G.pending[0];showPaper({title:e.title,deck:e.deck,text:e.text,airId:e.airId,kicker:e.kicker,choices:e.choices});})()"); pg.wait_for_timeout(2500)
    ok(js("(()=>{const i=document.querySelector('.p-air img.airshot82');return !!i&&/^data:image\\/(webp|png)/.test(i.src)&&i.naturalWidth>300;})()"), 'в газете — снимок трёхмерной модели')
    pg.screenshot(path=out + '4_news.png'); js("for(let i=0;i<8;i++)try{closePaper();}catch(_){};G.pending=[];")
    fly('бомбардировщик', "G.air.rw80=3700;const m=airNewModel(G,{f:'fsw',m:'m5',e:'j5',n:2,c:'c5',g:'g6',p:'p5',a:'w13',k:'k1',w:'mid',role:'bomb',name:'Ламборгини 4 Вб'},{status:'proto'});m.flown=0;m.status='proto';window.__md=m;", '3')
    ok(not errs, 'без ошибок в консоли' + (': ' + ' | '.join(errs[:3]) if errs else ''))
    b.close()
print('ОШИБОК: %d' % fails if fails else 'всё в порядке')
