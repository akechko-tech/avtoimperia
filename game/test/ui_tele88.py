# 0.88: сведения автору — экран согласия, выключатель, отправка; новая сборка в меню.   python3 game/test/ui_tele88.py
from playwright.sync_api import sync_playwright
import sys, os, json
from urllib.parse import parse_qs
FORMS = []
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
            elif 'formResponse' in r.request.url: FORMS.append((r.request.url, r.request.method, r.request.post_data or '', r.request.headers.get('content-type', ''))); r.fulfill(status=200, content_type='text/html', body='ok')
            elif 'api.github.com' in r.request.url: r.fulfill(status=200, content_type='application/json', body=json.dumps({'body': 'Сборка №999 от коммита x', 'assets': [{'browser_download_url': 'https://github.com/akechko-tech/avtoimperia/releases/download/proba/avtoimperia-proba.apk', 'size': 320000000}]}))
            else: r.continue_()
        pg.route('**/*', route); pg.goto(DIST_URL); return pg, er, posts
    # 1. ключа нет — вопроса нет даже по принуждению
    pg, er, posts = page("window.TELE88_FORCE=1;"); pg.evaluate("()=>{TELE88.key='';TELE88.form='';}"); pg.wait_for_timeout(2600)
    CK(pg.evaluate("()=>!document.getElementById('tele88')&&!tele88Can()"), 'без ключа проекта экрана согласия нет')
    pg.evaluate("()=>openSettings()"); pg.wait_for_timeout(300); CK(pg.evaluate("()=>!document.querySelector('#sheet [data-act=teleSet88]')"), 'без ключа выключателя нет'); pg.context.close()
    # 2. под автопроверкой вопрос сам не выскакивает
    pg, er, posts = page(""); pg.evaluate("()=>{TELE88.key='phc_test';TELE88.form='';showMainMenu();}"); pg.wait_for_timeout(2600)
    CK(pg.evaluate("()=>!document.getElementById('tele88')"), 'автопроверкам экран не мешает'); pg.context.close()
    # 3. вопрос, «Да», отправка
    pg, er, posts = page("window.TELE88_FORCE=1;"); pg.evaluate("()=>{TELE88.key='phc_test';TELE88.form='';showMainMenu();}"); pg.wait_for_timeout(2600)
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
    # на медленной машине часть событий к этому мигу уже ушла — смотрим и очередь, и отправленное
    Q = pg.evaluate("()=>tele88Q()") + [e for P in posts for e in P.get('batch', [])]; firm = pg.evaluate("()=>G.company")
    CK(any(e['event'] == 'vm_newgame' and e['properties'].get('country') == 'us' for e in Q) and any(e['event'] == '$exception' for e in Q), 'новая игра и ошибка — в очереди или отправлены')
    CK(not (len(firm) > 3 and firm in json.dumps(Q, ensure_ascii=False)), 'названия фирмы в событиях нет')
    # 5. выключатель
    pg.evaluate("()=>{showMainMenu();openSettings();}"); pg.wait_for_timeout(300); CK(pg.evaluate("()=>/вкл/.test((document.querySelector('#sheet [data-act=teleSet88]')||{}).textContent||'')"), 'выключатель в «Звук и графика»: вкл')
    pg.click('#sheet [data-act=teleSet88]'); pg.wait_for_timeout(300)
    CK(pg.evaluate("()=>tele88Ans()==='no'&&tele88Q().length===0&&/выкл/.test(document.querySelector('#sheet [data-act=teleSet88]').textContent)"), 'выключил — очередь стёрта')
    CK(not er, 'ошибок страницы нет %s' % er[:2]); pg.context.close()
    # 6. «Нет»
    pg, er, posts = page("window.TELE88_FORCE=1;"); pg.evaluate("()=>{TELE88.key='phc_test';TELE88.form='';showMainMenu();}"); pg.wait_for_timeout(2600); pg.click('#tele88 [data-act=tele88][data-v="0"]'); pg.wait_for_timeout(300)
    pg.evaluate("()=>{errNote(new Error('x'),'y');tele88('z');}"); pg.wait_for_timeout(300); CK(pg.evaluate("()=>tele88Ans()==='no'&&tele88Q().length===0") and not posts, '«Нет»: ничего не копится и не уходит'); pg.context.close()
    # 7. новая сборка: строка в меню у APK со старым номером
    pg, er, posts = page(""); pg.evaluate("()=>{upd88Mine=()=>129;showMainMenu();}"); pg.wait_for_timeout(1200)
    CK(pg.evaluate("()=>{const a=document.querySelector('#menuScreen .upd88');return !!a&&/№999/.test(a.textContent)&&/avtoimperia-proba\\.apk$/.test(a.href);}"), 'в меню — «Вышла новая сборка №999» со ссылкой')
    if out: pg.screenshot(path=out + '/tele88-upd.png')
    pg.evaluate("()=>{upd88Mine=()=>0;showMainMenu();}"); pg.wait_for_timeout(500); CK(pg.evaluate("()=>!document.querySelector('#menuScreen .upd88')"), 'у веб-версии строки нет'); CK(not er, 'ошибок страницы нет %s' % er[:2])
    # 7а. 0.89 (89.20): в веб-версии — «Скачать для Android»; в приложении строки нет
    AP = "()=>{const a=document.querySelector('#menuScreen .apk89');return a?[a.href,a.className,a.innerText,a.getBoundingClientRect().height,document.documentElement.scrollWidth<=innerWidth&&a.scrollWidth<=a.clientWidth+1]:null;}"
    pg, er, posts = page("window.APK89_FORCE=1;"); pg.evaluate("()=>{apk89Os=()=>'android';showMainMenu();}"); pg.wait_for_timeout(900); r = pg.evaluate(AP)
    CK(r and r[0].startswith('https://github.com/akechko-tech/avtoimperia/releases/download/proba/') and 'gold' in r[1] and 'Скачать для Android' in r[2] and r[3] >= 44 and r[4], 'веб: «Скачать для Android» %s' % r)
    if out: pg.screenshot(path=out + '/apk89.png')
    pg.evaluate("()=>{apk89Os=()=>'ios';showMainMenu();}"); pg.wait_for_timeout(300); r = pg.evaluate(AP); CK(r and 'mini' in r[1], 'iPhone: мелкая ссылка %s' % r)
    pg.evaluate("()=>{tele88Plat=()=>'apk';showMainMenu();}"); pg.wait_for_timeout(300); CK(pg.evaluate(AP) is None, 'в приложении строки нет'); CK(not er, 'ошибок страницы нет %s' % er[:2]); pg.context.close()
    # 8. свой сборщик: настоящий браузер шлёт пачку в форму Google (адрес перехвачен), ответ прочесть нельзя — очередь всё равно очищается
    FORM = 'https://docs.google.com/forms/d/e/1FAIpQLtest_-x/formResponse'
    pg, er, posts = page("window.TELE88_FORCE=1;"); pg.evaluate("(f)=>{TELE88.key='';TELE88.form=f;TELE88.ent='entry.12345';showMainMenu();}", FORM); pg.wait_for_timeout(2600)
    CK(pg.evaluate("()=>!!document.getElementById('tele88')"), 'форма задана, ключа нет — вопрос задаётся')
    pg.click('#tele88 [data-act=tele88][data-v="1"]'); pg.wait_for_timeout(300); pg.evaluate("()=>{errNote(new RangeError('проба формы'),'проверка');}")
    r = pg.evaluate("()=>tele88Flush(true).then(ok=>[ok,tele88Q().length,TELE88.sent,TELE88.fail])"); pg.wait_for_timeout(300)
    CK(r[0] is True and r[1] == 0 and r[2] >= 2 and r[3] == 0, 'форма: пачка ушла, очередь пуста %s' % r)
    CK(1 <= len(FORMS) <= 2 and all(f[0] == FORM and f[1] == 'POST' and 'application/x-www-form-urlencoded' in f[3] for f in FORMS) and not posts, 'форма: запросы только на адрес формы, в PostHog ничего %s' % [f[:2] for f in FORMS])
    H = {}; EV = []; L = ['']; n = 0
    try:
        for f in FORMS: L = (parse_qs(f[2]).get('entry.12345') or [''])[0].split('\n'); H = json.loads(L[1]); n += H.get('n', 0); EV += [json.loads(x) for x in L[2:]]
    except Exception as e: CK(False, 'форма: ячейка разбирается — %s' % e)
    CK(n == len(EV) >= 2 and str(H.get('id', '')).startswith('vm-') and any(e['e'] == 'vm_start' for e in EV) and any(e['e'] == '$exception' and e.get('etype') == 'RangeError' and 'проба формы' in e.get('msg', '') for e in EV), 'форма: в ячейке запуск и ошибка — %s' % L[0])
    CK(not er, 'ошибок страницы нет %s' % er[:2]); pg.context.close()
    b.close()
print('ui_tele88: ' + ('ПРОВАЛОВ: %d, ' % bad if bad else '') + 'ok %d' % ok); sys.exit(1 if bad else 0)
