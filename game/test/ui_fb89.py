# 0.89 (89.4, 89.5, 89.10): звёзды и отзыв, «Сообщить об ошибке», окно «Выйти из заезда?», мастерство рядом со снимком.   python3 game/test/ui_fb89.py [папка]
from playwright.sync_api import sync_playwright
from urllib.parse import parse_qs
import sys, json
from _paths import DIST_URL, save_code
out = sys.argv[1] if len(sys.argv) > 1 else ''
ok = bad = 0
def CK(c, t):
    global ok, bad
    if c: ok += 1
    else: bad += 1; print('ПРОВАЛ:', t, flush=True)
FORM = 'https://docs.google.com/forms/d/e/1FAIpQLtest_-x/formResponse'
INIT = "window.FB89_FORCE=1;window.NG88_FORCE=0;localStorage.setItem('avt-audio',JSON.stringify({music:false,sfx:false,demo:false,gfx:'2d'}));localStorage.setItem('avt-tips3d','9');localStorage.setItem('avt-film','9');"
with sync_playwright() as p:
    b = p.chromium.launch(args=['--allow-file-access-from-files'])
    FORMS = []
    def page(w, h, save, st):
        cx = b.new_context(viewport={'width': w, 'height': h}); pg = cx.new_page(); er = []; pg.on('pageerror', lambda e: er.append(str(e)[:200]))
        pg.add_init_script(INIT + "if(!localStorage.getItem('avt-fb89'))localStorage.setItem('avt-fb89',JSON.stringify(%s));" % json.dumps(st))
        # настоящая форма недостижима: любой запрос на docs.google.com перехвачен
        def route(r):
            if 'docs.google.com' in r.request.url: FORMS.append((r.request.url, r.request.post_data or '')); r.fulfill(status=200, content_type='text/html', body='ok')
            else: r.continue_()
        pg.route('**/*', route); pg.goto(DIST_URL); pg.evaluate("f=>{TELE88.key='';TELE88.form=f;TELE88.ent='entry.12345';SCN_OFF=true;}", FORM); pg.wait_for_timeout(600)
        pg.evaluate("async c=>{await loadCode(c);try{closeSheet();closePaper();}catch(e){}hideMainMenu();G.pending=[];tab='race';render();}", save_code(save)); pg.wait_for_timeout(300)
        return pg, er
    def shot(pg, n):
        if out: pg.screenshot(path=f'{out}/{n}.png')
    def cells(): return [(parse_qs(f[1]).get('entry.12345') or [''])[0] for f in FORMS]
    READY = {'ver': '0', 'runs': 5, 'yr': 1}
    for w, h in ((360, 740), (600, 900), (884, 1104)):
        pg, er = page(w, h, 'duryea-1908-10', READY); nm = f'{w}x{h}'
        pg.evaluate("()=>{TELE88_A=tele88Ans();}"); CK(pg.evaluate("()=>TELE88_A!=='yes'"), nm + ': общий сбор не включён')
        # ---------- 89.10 ----------
        pg.evaluate("""()=>{pic88=()=>'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///ywAAAAAAQABAAACAUwAOw==';ownX88=ownX88;const d=document.createElement('div');openSheet('<div class="chips"><button class="chip on" data-act="rset" data-v="me">Вы за рулём<small>Александр Константинопольский · мастерство 77</small></button><button class="chip" data-act="rset" data-v="me">Вы за рулём<small>Пётр · мастерство 77</small></button></div>');}""")
        r = pg.evaluate("""()=>[...document.querySelectorAll('#sheet .me89')].map(c=>{const i=c.querySelector('img').getBoundingClientRect(),t=c.querySelector('.me89t').getBoundingClientRect(),s=c.querySelector('small'),R=document.createRange(),n=s.firstChild,k=n.data.indexOf('77');R.setStart(n,k);R.setEnd(n,k+2);const q=R.getBoundingClientRect(),C=c.getBoundingClientRect();return [q.left>=i.right,t.left>=i.right,C.right<=innerWidth,q.bottom<=C.bottom];})""")
        CK(len(r) == 2 and all(all(x) for x in r), nm + ': «77» — в своей колонке, не под снимком %s' % r); shot(pg, 'chip-' + nm); pg.evaluate("()=>closeSheet()")
        # то же — в настоящей заявке
        r = pg.evaluate("""()=>{const rc=RACES.filter(r=>r.y===G.y&&r.m>=G.m&&!r.moto).concat(RACES.filter(r=>r.y===G.y)).find(r=>{try{openRaceSetup(r.key);}catch(e){return 0;}return document.querySelector('#sheet .chip[data-v=me]');});const c=document.querySelector('#sheet .chip.me89');if(!c)return [!!rc];c.scrollIntoView({block:'center'});const i=c.querySelector('img').getBoundingClientRect(),C=c.getBoundingClientRect(),s=c.querySelector('small'),R=document.createRange();R.selectNodeContents(s);return [/мастерство \\d+/.test(s.textContent),[...R.getClientRects()].every(q=>q.left>=i.right&&q.right<=C.right+1),C.right<=innerWidth,document.documentElement.scrollWidth<=innerWidth];}""")
        CK(len(r) == 4 and all(r), nm + ': в заявке на гонку мастерство рядом со снимком %s' % r); shot(pg, 'entry-' + nm); pg.evaluate("()=>{closeSheet();RS=null;}")
        # ---------- заезд ----------
        pg.evaluate("""()=>{const rc=RACES.find(r=>r.y===G.y&&!r.moto&&r.km)||RACES.find(r=>r.y===G.y),md=G.models.find(m=>!isMoto(m)&&!isTruck(m)&&m.status==='prod')||G.models[0];G.pending=[];startRace({rc,mode:'drive',entries:[{drv:'me',md,prep:2,tyre:'soft',gear:0}]});}""")
        pg.wait_for_function("()=>R&&!R.loading", timeout=90000); pg.wait_for_timeout(500)
        pg.evaluate("()=>{const t=document.getElementById('rTips');t.hidden=true;R.hold=false;document.getElementById('rReset').hidden=false;document.getElementById('rSvc').hidden=false;}")
        pg.click('#rQuit'); pg.evaluate("()=>{document.getElementById('rReset').hidden=false;}"); pg.wait_for_timeout(200)
        r = pg.evaluate("()=>{const a=document.getElementById('rAsk83');const B=[...a.querySelectorAll('.btn')].map(x=>{x.scrollIntoView({block:'nearest'});const q=x.getBoundingClientRect(),e=document.elementFromPoint(q.left+q.width/2,q.top+q.height/2);return [x.textContent.slice(0,40),x===e||x.contains(e),q.height>=40];});return {v:getComputedStyle(document.getElementById('rReset')).visibility,s:getComputedStyle(document.getElementById('rSvc')).visibility,B};}")
        CK(r['v'] == 'hidden' and r['s'] == 'hidden' and all(x[1] and x[2] for x in r['B']), nm + ': под окном кнопок заезда нет, все кнопки окна нажимаются %s' % r)
        t = pg.inner_text('#rAsk83'); CK('Доехать без показа' in t and 'Вы доедет' not in t and 'Сойти с гонки' in t and 'Сообщить об ошибке' in t, nm + ': надписи окна: ' + t.replace('\n', ' | ')); shot(pg, 'exit-' + nm)
        # ---------- сообщить об ошибке ----------
        n0 = len(FORMS); pg.click('#rAsk83 [data-bug89]'); pg.fill('#rBug89 textarea', ''); pg.click('#rBug89 textarea'); pg.keyboard.type('Wasd ad: машина провалилась под дорогу')
        CK(pg.input_value('#rBug89 textarea') == 'Wasd ad: машина провалилась под дорогу', nm + ': буквы идут в поле'); shot(pg, 'bug-' + nm); pg.click('#rBug89 [data-b=send]'); pg.wait_for_timeout(900)
        C = cells()[n0:]; CK(len(C) == 1 and C[0].startswith('ОШИБКА · Wasd ad: машина провалилась') and FORMS[-1][0] == FORM, nm + ': сообщение ушло при выключенном сборе %s' % [c[:60] for c in C])
        e = json.loads(C[0].split('\n')[2]) if C else {}; CK(e.get('kind') == 'bug' and e.get('race') and e.get('ry') and 'pct' in e and 'lap' in e and 'errs' in e and 'firm' not in e, nm + ': гонка, год, круг и журнал приложены, фирма — нет %s' % e)
        CK(pg.evaluate("()=>!document.getElementById('rAsk83').hidden&&R.hold"), nm + ': после письма — то же окно, заезд стоит')
        pg.click('#rAsk83 [data-x=go]'); pg.wait_for_timeout(200); CK(pg.evaluate("()=>getComputedStyle(document.getElementById('rReset')).visibility==='visible'&&!R.hold"), nm + ': «Продолжить» — кнопки заезда вернулись')
        pg.click('#rHelp'); pg.wait_for_timeout(150); CK(pg.evaluate("()=>!!document.querySelector('#rTips [data-bug89]')"), nm + ': «Сообщить об ошибке» — и в подсказке «?»'); pg.evaluate("()=>{document.getElementById('rTipsGo').click();}")
        CK(pg.evaluate("()=>!document.querySelector('.fb89')"), nm + ': во время гонки звёзд нет')
        # ---------- звёзды в итогах гонки ----------
        pg.evaluate("()=>{FB89.errAt=0;R.me.fin=R.time+1;R.cars.forEach((c,i)=>{if(c.fin===null&&!c.dnf)c.fin=R.time+2+i;});finishRace(false);}"); pg.wait_for_timeout(1400); pg.evaluate("()=>{const c=document.getElementById('cel');document.querySelectorAll('.cel,#celebrate').forEach(e=>e.remove());if(!PW.hidden){closePaper();G.pending=[];openRaceResult();}}"); pg.wait_for_timeout(1000)
        CK(pg.evaluate("()=>!sheet.hidden&&!!document.querySelector('#sheetBody .fb89')&&/Как вам заезд/.test(document.querySelector('.fb89').textContent)"), nm + ': в итогах гонки — одна строка со звёздами')
        q = pg.evaluate("()=>{const e=document.querySelector('.fb89');if(!e)return null;e.scrollIntoView();const B=[...e.querySelectorAll('button')].map(x=>x.getBoundingClientRect());return [B.length,B.every(r=>r.width>=44&&r.height>=44&&r.right<=innerWidth),document.documentElement.scrollWidth<=innerWidth];}"); CK(q == [5, True, True], nm + ': пять звёзд не мельче 44, экран не шире %s' % q); shot(pg, 'stars-' + nm)
        n0 = len(FORMS)
        if w == 360:
            pg.click('.fb89 [data-v="2"]'); pg.wait_for_timeout(200); CK('Что мешало?' in pg.inner_text('.fb89') and len(FORMS) == n0, '2 звезды — поле для слов'); shot(pg, 'stars-words'); pg.fill('.fb89 textarea', 'Заносит на прямой'); pg.click('[data-act=fbText89]'); pg.wait_for_timeout(700)
            C = cells()[n0:]; CK(len(C) == 1 and C[0].startswith('★★☆☆☆ 2/5 · Заносит на прямой · race'), 'оценка со словами ушла: %s' % [c[:70] for c in C])
        else:
            pg.click('.fb89 [data-v="5"]'); pg.wait_for_timeout(700); C = cells()[n0:]; CK(len(C) == 1 and C[0].startswith('★★★★★ 5/5 · race') and 'Спасибо' in pg.inner_text('.fb89'), nm + ': 5 звёзд — ушло сразу'); pg.wait_for_timeout(1500); CK(pg.evaluate("()=>!document.querySelector('.fb89')"), nm + ': строка исчезла')
        pg.evaluate("()=>{closeSheet();G.pending=[];showPaper({title:'1908 год: «Duryea» на 3-м месте',text:'Проба',kicker:'Итоги года',own:1});}"); pg.wait_for_timeout(1000); CK(pg.evaluate("()=>!document.querySelector('.fb89')"), nm + ': второй строки за сеанс нет')
        # ---------- итоги года и новая модель (новый сеанс) ----------
        pg.evaluate("()=>{closePaper();FB89.shown=0;FB89.errAt=0;showPaper({title:'1908 год: «Duryea» на 3-м месте',text:'Проба',kicker:'Итоги года',own:1});}"); pg.wait_for_timeout(1000); CK(pg.evaluate("()=>/ведение фирмы/.test((document.querySelector('#paperWrap .fb89')||{}).textContent||'')"), nm + ': итоги года — «Как вам ведение фирмы?»')
        pg.evaluate("()=>{const e=document.querySelector('.fb89');e&&e.scrollIntoView();}"); shot(pg, 'year-' + nm)
        pg.evaluate("()=>{closePaper();closeSheet();FB89.shown=0;FB89.errAt=0;G.pending=[];const m=G.models.find(m=>m.status==='prod');m.launched=mi(G);m.devLeft=0;window.__m=m.id;tab='models';render();render();}"); pg.wait_for_timeout(300)
        CK(pg.evaluate("()=>document.querySelectorAll('.fb89').length===1&&/конструктор/.test((document.querySelector('#mdc'+__m+' .fb89')||{}).textContent||'')"), nm + ': новая модель — «Как вам конструктор?» в её карточке, одна'); pg.evaluate("()=>document.getElementById('mdc'+__m).scrollIntoView({block:'center'})"); shot(pg, 'model-' + nm)
        pg.click('.fb89 [data-v="5"]'); pg.wait_for_timeout(200); pg.evaluate("()=>render()"); CK(pg.evaluate("()=>!document.querySelector('.fb89')"), nm + ': ответил — больше не спрашивает'); pg.wait_for_timeout(700); pg.evaluate("()=>{tab='race';render();}")
        # ---------- «Отзыв автору» в настройках ----------
        pg.evaluate("()=>openSettings()"); pg.wait_for_timeout(200); n0 = len(FORMS); pg.click('[data-act=fbOpen89]'); pg.wait_for_timeout(200); pg.click('.cur89 [data-v="4"]'); T = 'Ёлки — здорово! ' + 'ж' * 900; pg.fill('#fbAll89', T); shot(pg, 'all-' + nm); pg.click('[data-act=fbAll89]'); pg.wait_for_timeout(700)
        C = cells()[n0:]; CK(len(C) == 1 and C[0].startswith('★★★★☆ 4/5 · Ёлки — здорово!') and json.loads(C[0].split('\n')[2]).get('text') == T, nm + ': отзыв из настроек ушёл целиком')
        CK(all('Duryea' not in c and '"hero"' not in c for c in cells()) and pg.evaluate("()=>tele88Q().length===0&&tele88Ans()!=='yes'"), nm + ': кроме отзывов, ничего не собрано')
        CK(not er, nm + ': ошибок страницы нет %s' % er[:2]); pg.context.close()
    # новый игрок: строки нет
    pg, er = page(360, 740, 'duryea-1908-10', {'ver': '0', 'runs': 0}); CK(pg.evaluate("()=>fbSt89().runs===1&&!fbMay89('race')"), 'первый запуск — звёзд нет'); pg.context.close()
    # 89.6: зеркало записей недоступно — вторая попытка той же фразы идёт в релиз
    pg, er = page(360, 740, 'duryea-1908-10', READY); U = []
    def media(r): U.append(r.request.url); r.abort()
    pg.route('**/*.mp3', media); pg.evaluate("()=>{MEDIA89.voice='https://mirror.example/voice/';VOICE81.retry=200;reelVoiceOn=()=>true;VOICE.idx=Object.assign({},VOICE.idx);VOICE.idx[voiceHash('Проба','aidar')]=1;ttsSay=()=>false;voiceSay('Проба','aidar',null);}"); pg.wait_for_timeout(1800)
    CK(len(U) >= 2 and U[0].startswith('https://mirror.example/voice/') and '/releases/download/voice-' in U[-1], 'запись: сперва зеркало, потом релиз %s' % U); CK(not er, 'ошибок страницы нет %s' % er[:2]); pg.context.close()
    CK(all(f[0] == FORM for f in FORMS), 'все запросы — только на пробный адрес'); b.close()
print('ui_fb89: ' + ('ПРОВАЛОВ: %d, ' % bad if bad else '') + 'ok %d' % ok); sys.exit(1 if bad else 0)
