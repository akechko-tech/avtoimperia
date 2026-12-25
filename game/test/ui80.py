# 0.80, блоки 1–2 в браузере: «Рынок» и «Модели» на сохранении автора (8.37, 8.18), сломанная карточка и сломанный раздел,
# журнал ошибок, код любого сохранения, слот с подтверждением базы, кольцо автосохранений, тестовые сценарии (8.53).
#   python3 game/test/ui80.py [папка для снимков]
from playwright.sync_api import sync_playwright
from _paths import ROOT, GAME_URL, OUT, save_code
import sys
out = sys.argv[1] + '/' if len(sys.argv) > 1 else OUT('ui80')
ok = 0; bad = 0
def CK(c, m):
    global ok, bad
    if c: ok += 1; print('  ok  ', m)
    else: bad += 1; print('  FAIL', m)
INIT = "localStorage.setItem('avt-audio',JSON.stringify({music:false,sfx:false,demo:false,gfx:'2d'}));localStorage.setItem('avt-film','9');localStorage.setItem('avt-tips3d','9')"
def page(b):
    ctx = b.new_context(viewport={'width': 412, 'height': 860}, device_scale_factor=2)
    pg = ctx.new_page(); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
    pg.add_init_script(INIT); pg.goto(GAME_URL); pg.wait_for_timeout(700)
    return ctx, pg, errs
def load(pg, name):
    r = pg.evaluate("async c=>{const ok=await loadCode(c);if(!ok)return false;try{closeSheet();}catch(e){}hideMainMenu();G.pending=(G.pending||[]).filter(e=>!(e.choices||[]).some(c=>c[1]==='tl83ok'));tab='plant';shownCash=null;lastDate='';render();errClear();return true;}", save_code(name))
    pg.wait_for_timeout(300); return r
with sync_playwright() as p:
    b = p.chromium.launch(args=['--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--use-gl=angle', '--use-angle=swiftshader'])
    # ---------- 8.37, 8.18: сохранение Форда после раздела компании ----------
    ctx, pg, errs = page(b)
    CK(pg.evaluate("()=>GAME_VER").startswith('0.'), 'игра открылась')
    CK(pg.locator('[data-act=scenOpen]').count() == 1 and 'проба' not in pg.evaluate("()=>GAME_VER"), '«Тестовые сценарии» в главном меню сборки без слова «проба»')
    CK(load(pg, 'ford-1957-06'), 'код сохранения автора (Форд, июнь 1957, версия 0.77) загрузился')
    for t, nm in (('models', 'Модели'), ('market', 'Рынок'), ('race', 'Гонки'), ('log', 'Империя'), ('plant', 'Завод')):
        pg.click('.tab[data-t=%s]' % t); pg.wait_for_timeout(250)
        r = pg.evaluate("()=>({on:(document.querySelector('.tab.on')||{dataset:{}}).dataset.t,len:document.getElementById('view').innerHTML.length,stub:/не открыл/.test(document.getElementById('view').innerHTML),log:ERRLOG.list.length})")
        CK(r['on'] == t and r['len'] > 1500 and not r['stub'] and r['log'] == 0, 'Форд-1957: «%s» открывается с первого нажатия, журнал ошибок пуст (%d знаков)' % (nm, r['len']))
    pg.click('.tab[data-t=market]'); pg.wait_for_timeout(200); pg.screenshot(path=out + 'ford57_market.png')
    r = pg.evaluate("()=>{const out=[];for(const [k,nm,mk] of JUMP60.find(x=>x[0]==='market')[2]){document.getElementById('view').innerHTML='';jumpTo(G,'market',k,mk);out.push([nm,tab,document.getElementById('view').innerHTML.length]);}return out;}")
    CK(len(r) == 7 and all(x[1] == 'market' and x[2] > 1500 for x in r), 'все семь пунктов быстрого перехода группы «Рынок» открывают раздел')
    # нарочно сломанная карточка
    pg.evaluate("()=>{window.__f0=firmClassLines;firmClassLines=function(){throw new Error('нарочно сломано');};mk9Set(G,'us');tab='market';render();}"); pg.wait_for_timeout(200)
    r = pg.evaluate("()=>{const v=document.getElementById('view');return {stub:v.querySelectorAll('.errstub').length,cards:v.querySelectorAll('section.card').length,txt:(v.querySelector('.errstub')||{innerText:''}).innerText,log:ERRLOG.list.length,on:(document.querySelector('.tab.on')||{dataset:{}}).dataset.t};}")
    CK(r['stub'] >= 1 and r['cards'] >= 3 and 'не открылась' in r['txt'] and r['log'] >= 1 and r['on'] == 'market', 'сломанная карточка: на её месте строка «не открылась» (%d), остальные карточки раздела на месте (%d)' % (r['stub'], r['cards']))
    pg.locator('.errstub').first.scroll_into_view_if_needed(); pg.screenshot(path=out + 'broken_card.png')
    ctx.grant_permissions(['clipboard-read', 'clipboard-write'])
    pg.locator('.errstub [data-act=errcopy]').first.click(); pg.wait_for_timeout(400)
    clip = pg.evaluate("()=>navigator.clipboard.readText().catch(()=>'')")
    CK('нарочно сломано' in clip and 'Форд Мотор' in clip and 'версия' in clip, '«Скопировать ошибку» кладёт в буфер текст с ошибкой, фирмой, месяцем и версией')
    pg.evaluate("()=>{firmClassLines=window.__f0;errClear();}")
    # нарочно сломанный раздел целиком
    pg.evaluate("()=>{window.__v0=vMarket;vMarket=function(){throw new Error('весь раздел сломан');};}")
    pg.click('.tab[data-t=plant]'); pg.wait_for_timeout(150); pg.click('.tab[data-t=market]'); pg.wait_for_timeout(250)
    r = pg.evaluate("()=>{const v=document.getElementById('view'),nb=document.getElementById('nextBtn');return {on:(document.querySelector('.tab.on')||{dataset:{}}).dataset.t,txt:v.textContent,btn:!!v.querySelector('[data-act=errcopy]'),next:nb.textContent,dis:nb.disabled,pend:G.pending.length,date:document.getElementById('date').innerText};}")
    CK(r['on'] == 'market' and 'Раздел «Рынок» не открылся' in r['txt'] and r['btn'], 'раздел упал целиком: вкладка подсвечена, на экране «Раздел „Рынок“ не открылся» и «Скопировать ошибку»')
    CK(('Следующий месяц' in r['next'] and not r['dis']) or r['pend'] > 0, 'кнопка хода и шапка живы при сломанном разделе («%s», %s)' % (r['next'], r['date']))
    pg.screenshot(path=out + 'broken_tab.png')
    d0 = pg.evaluate("()=>G.y*12+G.m")
    pg.evaluate("()=>{for(let i=0;i<8&&G.y*12+G.m===%d&&!G.over;i++){let g=0;while(G.pending.length&&g++<40){const P=G.pending[0],K=(P.choices||[]).map(x=>x[1]);try{resolve(K[K.length-1]);}catch(e){}if(G.pending[0]===P)G.pending.shift();}try{closeSheet();}catch(e){}doStep();}}" % d0); pg.wait_for_timeout(600)
    r = pg.evaluate("()=>({t:G.y*12+G.m,date:document.getElementById('date').innerText,y:G.y})")
    CK(r['t'] == d0 + 1 and str(r['y']) in r['date'], 'месяц проходит и при сломанном разделе; шапка показывает новый месяц (%s)' % r['date'].replace('\n', ' '))
    pg.evaluate("()=>{vMarket=window.__v0;errClear();try{closeSheet();}catch(e){}for(let i=0;i<4;i++)try{closePaper();}catch(e){}G.pending=[];render();}")   # газета месяца не должна закрывать «Об игре»
    # ---------- журнал ошибок в «Об игре» ----------
    pg.evaluate("()=>{errNote(new Error('проверочная запись'),'проверка листа');openAbout();}"); pg.wait_for_timeout(200)
    CK(pg.locator('[data-act=errlog]').count() == 1 and '1' in pg.locator('[data-act=errlog]').inner_text(), '«Об игре»: кнопка «Журнал ошибок» со счётчиком')
    pg.click('[data-act=errlog]'); pg.wait_for_timeout(200)
    t = pg.evaluate("()=>document.body.textContent")
    CK('проверочная запись' in t and 'Скопировать всё' in t, 'журнал ошибок открывается листом: запись и «Скопировать всё»')
    pg.screenshot(path=out + 'errlog.png'); pg.evaluate("()=>{errClear();closeSheet();}")
    # ---------- 8.53: слот с подтверждением базы, код слота без загрузки ----------
    pg.evaluate("()=>openSlots('save')"); pg.wait_for_timeout(200)
    pg.click('[data-act=saveSlot][data-k="3"]'); pg.wait_for_timeout(900)
    r = pg.evaluate("async()=>{const db=await slotDb();const got=await new Promise(ok=>{const rq=db.transaction('slots','readonly').objectStore('slots').get('3');rq.onsuccess=()=>ok(rq.result);rq.onerror=()=>ok(null);});return {mem:!!SLOT_MEM['3'],db:!!got&&got.length>1000,info:slotInfo('3')};}")
    CK(r['mem'] and r['db'] and r['info'] and r['info']['company'] == 'Форд Мотор', 'слот 3 записан: в базе лежит партия, «Сохранено» — после ответа базы')
    code3 = pg.evaluate("()=>slotCode('3')")
    CK(isinstance(code3, str) and code3.startswith('AVTZ:') and len(code3) > 100000, 'код слота 3 взят без загрузки (%d тыс. знаков)' % (len(code3) // 1000))
    pg.evaluate("()=>openSlots('load')"); pg.wait_for_timeout(200)
    CK(pg.locator('[data-act=slotCode][data-k="3"]').count() == 1 and pg.locator('[data-act=slotCode][data-k="auto"]').count() == 1 and pg.locator('[data-act=loadFile]').count() == 1, 'на листе «Загрузить»: кнопка «Код» у слота и у автосохранения, «Из файла»')
    pg.click('[data-act=slotCode][data-k="3"]'); pg.wait_for_timeout(700)
    t = pg.evaluate("()=>document.body.textContent")
    CK('Код сохранения' in t and 'тыс. знаков' in t and 'не влезет' in t and 'Поделиться файлом' in t and 'Слот 3' in t, 'лист кода: размер, подсказка «в мессенджер не влезет», «Поделиться файлом» и «Скопировать текст»')
    pg.screenshot(path=out + 'code_sheet.png')
    with pg.expect_download(timeout=8000) as dl:
        pg.click('[data-act=codeShare]')
    f = dl.value; fn = f.suggested_filename; fpath = out + 'code.txt'; f.save_as(fpath); body = open(fpath, encoding='utf-8').read()
    CK(fn == 'avtoimperia-Форд-Мотор-1957-07.txt' and body == code3, 'код уходит файлом «%s», в файле — тот же код' % fn)
    pg.click('[data-act=codeCopy]'); pg.wait_for_timeout(400)
    CK(pg.evaluate("()=>navigator.clipboard.readText().catch(()=>'')") == code3, '«Скопировать текст» кладёт в буфер тот же код')
    ctx.close()
    # «другое устройство»: чистый браузер, вставка кода и загрузка из файла
    ctx, pg, errs2 = page(b)
    pg.evaluate("()=>openSlots('load')"); pg.wait_for_timeout(200)
    pg.fill('#saveCodeIn', code3); pg.click('[data-act=loadCode]'); pg.wait_for_timeout(1500)
    r = pg.evaluate("()=>G&&({co:G.company,y:G.y,m:G.m,spun:(G.models||[]).some(m=>m.spun)})")
    CK(r and r['co'] == 'Форд Мотор' and r['y'] == 1957 and r['m'] == 6, 'на другом устройстве вставленный код слота даёт ту же партию (Форд, июль 1957)')
    ctx.close()
    ctx, pg, errs3 = page(b)
    pg.evaluate("()=>openSlots('load')"); pg.wait_for_timeout(200)
    with pg.expect_file_chooser(timeout=8000) as fc:
        pg.click('[data-act=loadFile]')
    fc.value.set_files(fpath); pg.wait_for_timeout(1800)
    r = pg.evaluate("()=>G&&({co:G.company,y:G.y,m:G.m})")
    CK(r and r['co'] == 'Форд Мотор' and r['y'] == 1957, 'код загружается и из файла')
    # ---------- кольцо автосохранений ----------
    pg.evaluate("()=>{try{closeSheet();}catch(e){}G.pending=[];render();}")
    for i in range(2):
        t0 = pg.evaluate("()=>G.y*12+G.m")
        pg.evaluate("()=>{const t0=G.y*12+G.m;for(let i=0;i<8&&G.y*12+G.m===t0&&!G.over;i++){let g=0;while(G.pending.length&&g++<40){const P=G.pending[0],K=(P.choices||[]).map(x=>x[1]);try{resolve(K[K.length-1]);}catch(e){}if(G.pending[0]===P)G.pending.shift();}try{closeSheet();}catch(e){}doStep();}}")
        try: pg.wait_for_function("()=>{const t=G.y*12+G.m;return ringList().some(x=>x.t===t)&&!!SLOT_MEM['ring-'+t];}", timeout=20000)   # 0.81: ждать запись кольца, а не 2,5 с (в CI под нагрузкой дольше)
        except Exception: pass
        pg.wait_for_timeout(300)
    r = pg.evaluate("()=>({n:ringList().length,mem:ringList().filter(x=>SLOT_MEM['ring-'+x.t]).length,first:ringList()[0],now:G.y*12+G.m})")
    CK(r['n'] >= 2 and r['mem'] >= 2 and r['first']['t'] == r['now'], 'кольцо автосохранений: после двух ходов — два месяца, последний — текущий')
    pg.evaluate("()=>{try{closeSheet();}catch(e){}G.pending=[];openSlots('load');}"); pg.wait_for_timeout(300)
    t = pg.evaluate("()=>document.body.textContent")
    CK('Автосохранения по месяцам' in t and pg.locator('[data-act=ringLoad]').count() >= 2, 'лист «Загрузить»: «Автосохранения по месяцам» с кнопками месяцев и кодов')
    pg.locator('[data-act=ringLoad]').first.scroll_into_view_if_needed(); pg.screenshot(path=out + 'ring.png')
    older = pg.evaluate("()=>ringList()[1].t")
    pg.evaluate("k=>{G.over=true;const b=document.querySelector('[data-act=ringLoad][data-k=\"ring-'+k+'\"]');b.click();}", older); pg.wait_for_timeout(1500)
    CK(pg.evaluate("()=>G.y*12+G.m") == older and not pg.evaluate("()=>!!G.over"), 'возврат в прошлый месяц из кольца')
    ctx.close()
    # ---------- оконченная партия: код с итогового экрана и из газеты банкротства; шесть тестовых сценариев ----------
    ctx, pg, errs4 = page(b)
    CK(load(pg, 'lamborghini-1968-05'), 'сохранение «Ламборгини» (май 1968, партия окончена, код 0.77) загрузилось')
    r = pg.evaluate("()=>{const out={over:!!G.over};try{if(G.pending.length){showEvent();out.ev=!!document.querySelector('[data-act=slotCode][data-k=cur]');closeSheet();}}catch(e){out.e1=e.message;}try{openFinal();out.fin=!!document.querySelector('[data-act=slotCode][data-k=cur]');}catch(e){out.e2=e.message;}return out;}")
    CK(r['over'] and r.get('fin') and (r.get('ev') or 'ev' not in r), 'оконченная партия: «Скопировать код партии» на итоговом экране%s' % (' и в газете банкротства' if r.get('ev') else ''))
    pg.screenshot(path=out + 'final_code.png')
    pg.evaluate("()=>{try{closeSheet();}catch(e){}showMainMenu();}"); pg.wait_for_timeout(300)
    CK(pg.locator('[data-act=slotCode][data-k=auto]').count() >= 0 and pg.locator('[data-act=scenOpen]').count() == 1, 'главное меню после партии: «Тестовые сценарии» на месте')
    ids = pg.evaluate("()=>SCEN_LIST.map(x=>x.id)")
    okn = 0
    for sid in ids:
        pg.evaluate("id=>{try{closeSheet();}catch(e){}scenStart(id);}", sid); pg.wait_for_timeout(2500)
        g = pg.evaluate("()=>G&&G.scen&&({id:G.scen.id,y:G.y,co:G.company})")
        if g and g['id'] == sid: okn += 1
        else: print('     сценарий', sid, '→', g)
    CK(len(ids) >= 6 and okn == len(ids), 'все тестовые сценарии грузятся (%d из %d)' % (okn, len(ids)))
    allerr = errs + errs2 + errs3 + errs4
    CK(not [e for e in allerr if 'нарочно' not in e and 'весь раздел' not in e], 'ошибок на страницах нет: ' + '; '.join(allerr)[:300])
    b.close()
print(('ПРОВАЛ' if bad else 'OK') + ': %d из %d' % (ok, ok + bad))
sys.exit(1 if bad else 0)
