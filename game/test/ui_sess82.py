# 0.82 (ТЗ 82.39): перезапуск страницы посреди партии — игра открывается на том же месте; оборванная гонка не пропадает;
# журнал запусков; «Назад» не выбрасывает из гонки и в меню с первого раза.
#   python3 game/test/ui_sess82.py
from playwright.sync_api import sync_playwright
from _paths import GAME_URL, OUT, save_code
import sys, functools, http.server, threading, os
out = OUT('sess82')
ok = bad = 0
def CK(c, m):
    global ok, bad
    if c: ok += 1; print('  ok  ', m)
    else: bad += 1; print('  FAIL', m)
INIT = "if(!localStorage.getItem('avt-audio')){localStorage.setItem('avt-audio',JSON.stringify({music:false,sfx:false,demo:false,gfx:'3d',gq:'eco',plantImg:true}));localStorage.setItem('avt-film','9');localStorage.setItem('avt-tips3d','9')}"
LOAD = "async c=>{const ok=await loadCode(c);if(!ok)return false;try{closeSheet();}catch(e){}hideMainMenu();G.pending=[];G.pending=(G.pending||[]).filter(e=>!(e.choices||[]).some(c=>c[1]==='tl83ok'));tab='plant';shownCash=null;lastDate='';render();save();return true;}"
WH = "()=>({menu:!MS.hidden,tab:typeof tab!=='undefined'?tab:'',g:!!G,co:G&&G.company,d:G&&G.y+'-'+G.m,note:(document.querySelector('.sess82')||{}).textContent||'',how:SESS82.how,n:SESS82.cur.n,res:SESS82.resume,prev:JSON.stringify(SESS82.prev),auto:(localStorage.getItem('avt8-slot-auto')||'').length,err:ERRLOG.list.slice(-2).map(x=>x.msg),nav:(performance.getEntriesByType('navigation')[0]||{}).type,cut:SESS82.cur.cut,R:!!R&&R.mode,pend:G?G.pending.map(p=>p.title):[]})"
def crash(ctx, pg, tap=1):
    """вкладку выгрузил браузер: события «закрыта» не было (pagehide не доходит) — затем игра открыта заново"""
    pg.wait_for_timeout(400)
    pg.evaluate("()=>{const c=SESS82.cur;c.tap=%d;Object.defineProperty(c,'closed',{get:()=>0,set(){},enumerable:true});sess82Beat();}" % tap)
    pg.goto('about:blank'); pg.goto(URL); pg.wait_for_timeout(900); return pg   # та же вкладка: записи прежней страницы дошли до хранилища
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
with sync_playwright() as p:
    b = p.chromium.launch()
    root = os.path.dirname(GAME_URL.replace('file://', '')); srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(H, directory=root)); threading.Thread(target=srv.serve_forever, daemon=True).start()
    URL = 'http://127.0.0.1:%d/%s' % (srv.server_port, os.path.basename(GAME_URL))
    ctx = b.new_context(viewport={'width': 390, 'height': 844}, service_workers='block'); pg = ctx.new_page(); pg.add_init_script(INIT); pg.goto(URL); pg.wait_for_timeout(700)
    r = pg.evaluate(WH); CK(r['menu'] and r['how'] == 'first', 'первый запуск — главное меню')
    CK(pg.evaluate(LOAD, save_code('ford-gt40-1966-05')), 'сохранение «Форд Мотор» 1966 загружено')
    pg.evaluate("()=>{tab='race';render();window.scrollTo(0,300);}"); pg.wait_for_timeout(300)
    # обновление страницы
    pg.reload(); pg.wait_for_timeout(900); r = pg.evaluate(WH)
    CK(not r['menu'] and r['tab'] == 'race' and r['d'] == '1966-4' and 'обновилась' in r['note'], 'обновление страницы: та же партия, вкладка «Гонки», плашка — %s' % (r['note'][:60] or r))
    # падение вкладки
    pg = crash(ctx, pg); r = pg.evaluate(WH)
    CK(not r['menu'] and r['tab'] == 'race' and r['how'] == 'broken' and 'перезапущена' in r['note'], 'вкладка упала: та же партия и вкладка, плашка «%s»' % (r['note'][:60] or r))
    pg.screenshot(path=out + 'resume.png')
    # гонка: заявка — падение посреди заезда — вопрос — расчёт без второго взноса
    r = pg.evaluate("""()=>{G.pending=[];const L=RACES.filter(rc=>rc.y===G.y&&(rc.m===G.m||rc.m===G.m+1)&&!rc.match&&G.raceDone[rc.key]===undefined);for(const rc of L){let st;try{st=raceStatus(rc,G);}catch(e){continue;}if(!st||!st[2])continue;openRaceSetup(rc.key);if(!RS||!RS.entries.length)continue;
       if(RS.entries.some(e=>!e.drv||!e.car))continue;RS.mode='drive';const c0=G.cash,t=setupTotal(rc,G).total;RACE_ACT.raceGo();if(G.cash===c0&&t>0)continue;return {key:rc.key,name:rc.name,c0,c1:G.cash,t};}return null;}""")
    CK(bool(r), 'заявка на гонку подана: %s' % r)
    key = r and r['key']
    pg.wait_for_function("()=>R&&R.mode==='drive'", timeout=60000); pg.wait_for_timeout(1500)
    cash = pg.evaluate("()=>G.cash")
    # «Назад» из гонки — только вторым нажатием
    r = pg.evaluate("()=>{const a=androidBack();const e=document.getElementById('rAsk83'),q=!!(e&&!e.hidden&&/Продолжить/.test(e.textContent));if(q)exitGo83('go');return {a,R:!!R,msg:q?'Ещё раз: вопрос':''};}"); CK(r['a'] and r['R'] and 'Ещё раз' in (r['msg'] or ''), '«Назад» в заезде: гонка идёт дальше, надпись «%s»' % r['msg'])
    pg = crash(ctx, pg); r = pg.evaluate(WH)
    CK(not r['menu'] and 'Гонка прервалась' in r['pend'], 'падение посреди заезда: событие «Гонка прервалась» — %s' % r['pend'])
    pg.screenshot(path=out + 'race_lost.png')
    pg.evaluate("()=>resolve('rz82:drive')"); pg.wait_for_function("()=>R&&R.mode==='drive'", timeout=60000)
    CK(pg.evaluate("()=>G.cash") == cash, '«Проехать заново»: заезд идёт, второй раз взнос не списан')
    pg.wait_for_timeout(1000); pg = crash(ctx, pg); r = pg.evaluate(WH)
    CK('Гонка прервалась' in r['pend'] and r['pend'].count('Гонка прервалась') == 1, 'второе падение: вопрос снова один')
    r = pg.evaluate("()=>{const k=%r;resolve('rz82:calc');return {done:G.raceDone[k],mark:localStorage.getItem('avt-race82'),R:!!R};}" % key)
    CK(r['done'] is not None and r['mark'] is None and not r['R'], '«Посчитать»: гонка засчитана (место %s), метка снята' % r['done'])
    pg.evaluate("()=>{G.pending=[];closeSheet();closePaper();save();}")
    # три обрыва сразу после возврата — меню, а не круг падений
    for i in range(3): pg = crash(ctx, pg, 0)
    r = pg.evaluate(WH); CK(r['menu'], 'обрывы сразу после возврата подряд — открыто меню, партия по «Продолжить»')
    # журнал
    t = pg.evaluate("()=>errText()"); CK('Запуски игры' in t and 'оборвана' in t and 'гонка' in t, 'журнал запусков — в «Скопировать всё»')
    pg.evaluate("()=>openAbout()"); CK('Запусков игры' in pg.evaluate("()=>sb.textContent"), '«Об игре»: строка о запусках и «Скопировать журнал»')
    pg.screenshot(path=out + 'about.png'); pg.evaluate("()=>{closeSheet();openSettings();}"); CK('Запусков игры' in pg.evaluate("()=>sb.textContent"), '«Настройки»: та же строка')
    # «Назад» с «Завода»
    r = pg.evaluate("()=>{closeSheet();ACT.continue();G.pending=[];closePaper();closeSheet();tab='plant';render();SESS82.back=0;const a=androidBack(),m1=!MS.hidden,b=androidBack(),m2=!MS.hidden;return {a,m1,b,m2};}")
    CK(r['a'] and not r['m1'] and r['m2'], '«Назад» на «Заводе»: первое нажатие — подсказка, второе — меню')
    # выход в меню, потом закрытие — в следующий раз меню
    pg.close(); pg = ctx.new_page(); pg.goto(URL); pg.wait_for_timeout(700); r = pg.evaluate(WH); CK(r['menu'] and r['how'] == 'closed', 'игра закрыта из меню — открывается меню')
    ctx.close()
    # по http: жест «Назад» браузера закрывает лист, а не страницу; вторая вкладка не считает первую оборванной
    ctx = b.new_context(viewport={'width': 390, 'height': 844}, service_workers='block'); pg = ctx.new_page(); pg.add_init_script(INIT); pg.goto(URL); pg.wait_for_timeout(700)
    pg.evaluate(LOAD, save_code('ford-gt40-1966-05')); pg.click('.tab[data-t=market]'); pg.wait_for_timeout(200); pg.evaluate("()=>{G.pending=[];openAbout();}")
    pg.evaluate("()=>history.back()"); pg.wait_for_timeout(500); r = pg.evaluate("()=>({sh:sheet.hidden,tab,g:!!G,u:location.href})")
    CK(r['sh'] and r['g'] and r['tab'] == 'market', '«Назад» браузера: закрыт лист, партия на месте %s' % r)
    pg.evaluate("()=>history.back()"); pg.wait_for_timeout(500); r = pg.evaluate("()=>({tab,m:!MS.hidden})"); CK(r['tab'] == 'plant' and not r['m'], '«Назад» ещё раз: вкладка «Завод» %s' % r)
    p2 = ctx.new_page(); p2.goto(URL); p2.wait_for_timeout(900); r = p2.evaluate(WH); CK(r['menu'], 'вторая вкладка с игрой открывается с меню')
    b.close(); srv.shutdown()
print('ui_sess82: ok %d, ошибок: %d' % (ok, bad)); sys.exit(1 if bad else 0)
