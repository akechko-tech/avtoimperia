# 0.88: сведения автору — экран согласия, выключатель, отправка; новая сборка в меню.   python3 game/test/ui_tele88.py
from playwright.sync_api import sync_playwright
import sys, os, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from _paths import DIST_URL
ok = bad = 0
def CK(c, t):
    global ok, bad
    if c: ok += 1
    else: bad += 1; print('ПРОВАЛ:', t)
INIT = "window.NG88_FORCE=0;localStorage.setItem('avt-audio',JSON.stringify({music:false,sfx:false,demo:false,gfx:'2d'}));localStorage.setItem('avt-tips3d','2');"
with sync_playwright() as p:
    b = p.chromium.launch(args=['--allow-file-access-from-files'])
    def page(init, w=360, h=740):
        cx = b.new_context(viewport={'width': w, 'height': h}); pg = cx.new_page(); er = []; pg.on('pageerror', lambda e: er.append(str(e)[:200])); pg.add_init_script(INIT + init)
        posts = []
        def route(r):
            if '/batch/' in r.request.url: posts.append(json.loads(r.request.post_data or '{}')); r.fulfill(status=200, content_type='application/json', body='{"status":1}')
            elif 'api.github.com' in r.request.url: r.fulfill(status=200, content_type='application/json', body=json.dumps({'body': 'Сборка №999 от коммита x', 'assets': [{'browser_download_url': 'https://github.com/akechko-tech/avtoimperia/releases/download/proba/avtoimperia-proba.apk', 'size': 320000000}]}))
            else: r.continue_()
        pg.route('**/*', route); pg.goto(DIST_URL); return pg, er, posts
    # 1. ключа нет — вопроса нет даже по принуждению
    pg, er, posts = page("window.TELE88_FORCE=1;"); pg.evaluate("()=>{TELE88.key='';}"); pg.wait_for_timeout(2600)
    CK(pg.evaluate("()=>!document.getElementById('tele88')&&!tele88Can()"), 'без ключа проекта экрана согласия нет')
    pg.evaluate("()=>openSettings()"); pg.wait_for_timeout(300); CK(pg.evaluate("()=>!document.querySelector('#sheet [data-act=teleSet88]')"), 'без ключа выключателя нет'); pg.context.close()
    # 2. под автопроверкой вопрос сам не выскакивает
    pg, er, posts = page(""); pg.evaluate("()=>{TELE88.key='phc_test';showMainMenu();}"); pg.wait_for_timeout(2600)
    CK(pg.evaluate("()=>!document.getElementById('tele88')"), 'автопроверкам экран не мешает'); pg.context.close()
    # 3. вопрос, «Да», отправка
    pg, er, posts = page("window.TELE88_FORCE=1;"); pg.evaluate("()=>{TELE88.key='phc_test';showMainMenu();}"); pg.wait_for_timeout(2600)
    CK(pg.evaluate("()=>!!document.getElementById('tele88')&&document.querySelectorAll('#tele88 [data-act=tele88]').length===2"), 'экран согласия с двумя кнопками')
    w = pg.evaluate("()=>{const r=document.querySelector('#tele88 .in').getBoundingClientRect();return [r.left>=0&&r.right<=innerWidth&&r.bottom<=innerHeight,[...document.querySelectorAll('#tele88 .btn')].every(e=>e.getBoundingClientRect().height>=44)];}")
    CK(w[0] and w[1], 'экран согласия влезает на 360×740, кнопки не ниже 44'); out = os.environ.get('SHOTS');
    if out: pg.screenshot(path=out + '/tele88-ask.png')
    CK(pg.evaluate("()=>tele88Q().length===0"), 'до ответа очередь пуста')
    pg.click('#tele88 [data-act=tele88][data-v="1"]'); pg.wait_for_timeout(300)
    CK(pg.evaluate("()=>!document.getElementById('tele88')&&tele88Ans()==='yes'&&(tele88Q().some(e=>e.event==='vm_start')||TELE88.sent>0)"), '«Да»: экран закрыт, событие запуска в очереди')
    pg.evaluate("()=>tele88Flush(true)"); pg.wait_for_timeout(500)
    CK(len(posts) == 1 and posts[0].get('api_key') == 'phc_test' and any(e['event'] == 'vm_start' for e in posts[0]['batch']), 'пачка ушла: %s' % len(posts))
    pg.evaluate("()=>showMainMenu()"); pg.wait_for_timeout(2400); CK(pg.evaluate("()=>!document.getElementById('tele88')"), 'второй раз не спрашивает')
    # 4. новая игра и ошибка попадают в очередь
    pg.click('[data-act=newgame]'); pg.wait_for_timeout(200)
    for q in ('[data-act=ngDir][data-v=car]', '[data-act=country][data-v=us]', '[data-act=pion][data-v=custom]', '[data-act=startgame]'): pg.evaluate("(q)=>{const e=document.querySelector(q);e&&e.click()}", q); pg.wait_for_timeout(250)
    pg.wait_for_timeout(600); pg.evaluate("()=>{try{closePaper()}catch(e){}errNote(new RangeError('проба экрана'),'проверка');}")
    r = pg.evaluate("()=>{const Q=tele88Q();return [Q.some(e=>e.event==='vm_newgame'&&e.properties.country==='us'),Q.some(e=>e.event==='$exception'),JSON.stringify(Q).includes(G.company)&&G.company.length>3];}")
    CK(r[0] and r[1], 'новая игра и ошибка — в очереди'); CK(not r[2], 'названия фирмы в очереди нет')
    # 5. выключатель
    pg.evaluate("()=>{showMainMenu();openSettings();}"); pg.wait_for_timeout(300); CK(pg.evaluate("()=>/вкл/.test((document.querySelector('#sheet [data-act=teleSet88]')||{}).textContent||'')"), 'выключатель в «Звук и графика»: вкл')
    pg.click('#sheet [data-act=teleSet88]'); pg.wait_for_timeout(300)
    CK(pg.evaluate("()=>tele88Ans()==='no'&&tele88Q().length===0&&/выкл/.test(document.querySelector('#sheet [data-act=teleSet88]').textContent)"), 'выключил — очередь стёрта')
    CK(not er, 'ошибок страницы нет %s' % er[:2]); pg.context.close()
    # 6. «Нет»
    pg, er, posts = page("window.TELE88_FORCE=1;"); pg.evaluate("()=>{TELE88.key='phc_test';showMainMenu();}"); pg.wait_for_timeout(2600); pg.click('#tele88 [data-act=tele88][data-v="0"]'); pg.wait_for_timeout(300)
    pg.evaluate("()=>{errNote(new Error('x'),'y');tele88('z');}"); pg.wait_for_timeout(300); CK(pg.evaluate("()=>tele88Ans()==='no'&&tele88Q().length===0") and not posts, '«Нет»: ничего не копится и не уходит'); pg.context.close()
    # 7. новая сборка: строка в меню у APK со старым номером
    pg, er, posts = page(""); pg.evaluate("()=>{upd88Mine=()=>129;showMainMenu();}"); pg.wait_for_timeout(1200)
    CK(pg.evaluate("()=>{const a=document.querySelector('#menuScreen .upd88');return !!a&&/№999/.test(a.textContent)&&/avtoimperia-proba\\.apk$/.test(a.href);}"), 'в меню — «Вышла новая сборка №999» со ссылкой')
    if out: pg.screenshot(path=out + '/tele88-upd.png')
    pg.evaluate("()=>{upd88Mine=()=>0;showMainMenu();}"); pg.wait_for_timeout(500); CK(pg.evaluate("()=>!document.querySelector('#menuScreen .upd88')"), 'у веб-версии строки нет'); CK(not er, 'ошибок страницы нет %s' % er[:2])
    b.close()
print('ui_tele88: ' + ('ПРОВАЛОВ: %d, ' % bad if bad else '') + 'ok %d' % ok); sys.exit(1 if bad else 0)
