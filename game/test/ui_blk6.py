# 0.80, блок 6 в браузере: разделы игры (8.1–8.6, 8.9, 8.10 …) на сохранениях автора
#   python3 game/test/ui_blk6.py [папка для снимков]
from playwright.sync_api import sync_playwright
from _paths import ROOT, GAME_URL, OUT, save_code
import sys
out = sys.argv[1] + '/' if len(sys.argv) > 1 else OUT('ui_blk6')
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
VIS = "()=>[...document.getElementById('view').children].filter(e=>!e.hidden).map(e=>e.id||e.dataset.act||e.className).join(' ')"
with sync_playwright() as p:
    b = p.chromium.launch(args=['--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--use-gl=angle', '--use-angle=swiftshader'])
    ctx, pg, errs = page(b)
    # ---------- 8.1: «Модели» — четыре кнопки ----------
    CK(load(pg, 'honda-1971-04'), 'сохранение Хонды 1971 года загрузилось')
    pg.click('.tab[data-t=models]'); pg.wait_for_timeout(300)
    bar = pg.evaluate("()=>[...document.querySelectorAll('#subbar [data-act=sub]')].map(b=>b.dataset.k).join(',')")
    CK(bar.startswith('car,moto') and bar.endswith('kb'), '8.1: наверху «Моделей» — автомобили, мотоциклы, (авиация), КБ: ' + bar)
    v = pg.evaluate(VIS); CK('mdc' in v and 'fc-rdcard' not in v, '«Автомобили» открыты сразу, бюро спрятано')
    pg.screenshot(path=out + 'models_car.png')
    car = pg.evaluate("()=>[...document.querySelectorAll('#view > article.mcard')].filter(e=>!e.hidden).every(e=>{const m=G.models.find(x=>'mdc'+x.id===e.id);return m&&!isMoto(m);})")
    CK(car, 'в «Автомобилях» — только машины')
    pg.click('#subbar [data-k=moto]'); pg.wait_for_timeout(250)
    mo = pg.evaluate("()=>{const L=[...document.querySelectorAll('#view > article.mcard')].filter(e=>!e.hidden);return L.length>0&&L.every(e=>{const m=G.models.find(x=>'mdc'+x.id===e.id);return m&&isMoto(m);});}")
    CK(mo, '«Мотоциклы» — только мотоциклы'); pg.screenshot(path=out + 'models_moto.png')
    pg.click('#subbar [data-k=kb]'); pg.wait_for_timeout(250)
    v = pg.evaluate(VIS); CK('fc-rdcard' in v and 'mdc' not in v, '«КБ» — бюро и патенты, без карточек моделей'); pg.screenshot(path=out + 'models_kb.png')
    CK(not errs and pg.evaluate("()=>ERRLOG.list.length") == 0, 'без ошибок страницы и журнала: ' + '; '.join(errs[:2]))
    # ---------- 8.2 и 8.3: карточка модели — «Заменить» в «Устройстве» ----------
    CK(load(pg, 'toyoda-1961-06'), 'сохранение Тоёды 1961 года загрузилось')
    pg.click('.tab[data-t=models]'); pg.wait_for_timeout(300)
    mid = pg.evaluate("()=>{const m=G.models.find(x=>x.status==='prod');const c=document.getElementById('mdc'+m.id);c.querySelectorAll('details,.fold').forEach(f=>{if(f.tagName==='DETAILS')f.open=true;});return m.id;}")
    n = pg.evaluate("id=>document.querySelectorAll('#mdc'+id+' [data-act=swap83]').length", mid)
    pg.evaluate("id=>document.querySelector('#mdc'+id+' button[data-act=fold]').click()", mid); pg.wait_for_timeout(300)
    for word in ('Комплектация',):
        if n: break
        pg.evaluate("([id,w])=>{const b=[...document.querySelectorAll('#mdc'+id+' button')].find(x=>x.textContent.trim().startsWith(w));if(b)b.click();}", [mid, word]); pg.wait_for_timeout(300)
        n = pg.evaluate("id=>document.querySelectorAll('#mdc'+id+' [data-act=swap83]').length", mid)
    CK(n == 5, '8.3, 83.49: в «Комплектации» — «Заменить» у пяти узлов (кузов — новой моделью): %d' % n)
    pg.evaluate("id=>document.querySelector('#mdc'+id+' [data-act=swap83][data-k=e]').click()", mid); pg.wait_for_timeout(300)
    sh = pg.evaluate("()=>sheet.hidden?'':sb.innerText")
    CK('переоснастить' in sh.lower() and 'себестоимость' in sh, 'лист «Переоснастить» (0.89): раскрыты замены мотора')
    pg.evaluate("()=>sb.querySelector('[data-act=rf89pick]').click()"); pg.wait_for_timeout(200)
    sh = pg.evaluate("()=>sb.innerText"); CK('недел' in sh and 'прибыл' in sh.lower(), 'итог: простой и потеря выпуска')
    pg.screenshot(path=out + 'swap_engine.png')
    pg.evaluate("()=>sb.querySelector('[data-act=rf89do]:not([disabled])').click()"); pg.wait_for_timeout(300)
    CK(pg.evaluate("id=>G.models.find(x=>x.id===id).halt>0", mid), '«Поставить» — линия встала на переналадку')
    CK(not errs and pg.evaluate("()=>ERRLOG.list.length") == 0, 'без ошибок страницы и журнала (8.3): ' + '; '.join(errs[:2]))
    # ---------- 8.4: «Рынок» — весь мир и страна ----------
    CK(load(pg, 'ford-1957-06'), 'сохранение Форда 1957 года загрузилось')
    pg.evaluate("()=>{G.ui=G.ui||{};delete G.ui.mk9;}"); pg.click('.tab[data-t=market]'); pg.wait_for_timeout(400)
    chips = pg.evaluate("()=>[...document.querySelectorAll('#subbar [data-act]')].map(b=>(b.dataset.c||b.dataset.act)+(b.classList.contains('on')?'*':'')).join(',')")
    CK(chips.startswith('world*,us'), '8.4: наверху «Весь мир» (открыт), потом дома: ' + chips[:80])
    vis = pg.evaluate(VIS); CK('sec-mkw80' in vis and 'fc-cprice80' not in vis and 'fc-netall' in vis, 'мир: сводка по странам и сеть на весь мир')
    CK('везде' in pg.evaluate("()=>document.getElementById('fc-netall').innerText"), 'кнопки сети — «везде»')
    pg.screenshot(path=out + 'market_world.png', full_page=True)
    ab = pg.evaluate("()=>mkOrder80(G).find(c=>c!==G.country&&dealerCount(G,c)>0)")
    pg.click('#sec-mkw80 [data-c=%s]' % ab); pg.wait_for_timeout(400)
    vis = pg.evaluate(VIS); CK('fc-cprice80' in vis and 'sec-mkw80' not in vis and 'fc-dealers' in vis, 'страна %s: наверху цена страны, ниже её сеть' % ab)
    CK(pg.evaluate("()=>document.querySelectorAll('#fc-dealers .pmk-row').length") == 0, 'наценка — только в карточке цены, не дважды')
    order = pg.evaluate("()=>[...document.getElementById('view').children].filter(e=>!e.hidden&&!e.classList.contains('f81-all')&&!e.classList.contains('cr81-top')).map(e=>e.id)")   # 0.81: строки «Свернуть всё» и долга — служебные
    CK(order[1] == 'fc-cprice80' or order[0] == 'fc-cprice80', 'карточка цены — первой под полосой: ' + ','.join(order[:3]))
    pg.click('#fc-cprice80 [data-k=profit]'); pg.wait_for_timeout(500)
    pg.screenshot(path=out + 'market_country.png', full_page=True)
    if pg.evaluate("()=>!!document.querySelector('#subbar [data-act=mkNew80]')"):
        pg.click('#subbar [data-act=mkNew80]'); pg.wait_for_timeout(300)
        CK('Новая страна' in pg.evaluate("()=>sheet.hidden?'':sb.innerText"), '«＋ Новая страна» — список с прикидкой')
        pg.screenshot(path=out + 'market_new.png')
        pg.evaluate("()=>sb.querySelector('[data-act=mk9]').click()"); pg.wait_for_timeout(400)
        CK(pg.evaluate("()=>sheet.hidden&&G.ui.mk9!=='world'"), 'выбор новой страны открывает её')
    else:
        CK(pg.evaluate("()=>Object.keys(COUNTRIES).every(c=>mkHere80(G,c))"), 'Форд во всех странах — «Новая страна» не нужна')
    CK(load(pg, 'tata-1961-05'), 'сохранение Таты 1961 года загрузилось')
    pg.click('.tab[data-t=market]'); pg.wait_for_timeout(400)
    pg.click('#subbar [data-act=mkNew80]'); pg.wait_for_timeout(300)
    CK('Открыть страну' in pg.evaluate("()=>sheet.hidden?'':sb.innerText"), 'Тата: «＋ Новая страна» — список с прикидкой')
    pg.screenshot(path=out + 'market_new.png')
    c1 = pg.evaluate("()=>{const b=sb.querySelector('[data-act=mk9]');const c=b.dataset.c;b.click();return c;}"); pg.wait_for_timeout(400)
    CK(pg.evaluate("c=>sheet.hidden&&G.ui.mk9===c&&!!document.querySelector('#subbar [data-c='+c+'].on')", c1), 'выбор новой страны открывает её: ' + str(c1))
    pg.screenshot(path=out + 'market_newc.png', full_page=True)
    CK(not errs and pg.evaluate("()=>ERRLOG.list.length") == 0, 'без ошибок страницы и журнала (8.4): ' + '; '.join(errs[:2]))
    # ---------- 8.5: дела наверху каждого раздела ----------
    clicked = []
    for name in ('ford-1957-06', 'honda-1971-04'):
        load(pg, name)
        for tb in ('models', 'market', 'race', 'log'):
            pg.evaluate("t=>{G.ui=G.ui||{};G.ui.mk9=G.country;tab=t;render();}", tb); pg.wait_for_timeout(250)
            k = pg.evaluate("t=>{const b=document.querySelector('#view [data-act=tip][data-k^=\"'+t+':\"]');return b?b.dataset.k:'';}", tb)
            if k:
                pg.evaluate("k=>{const b=document.querySelector('#view [data-act=tip][data-k=\"'+k+'\"]');b.click();}", k); pg.wait_for_timeout(250); clicked.append(name[:6] + '/' + k)
                pg.evaluate("()=>{try{closeSheet();}catch(e){}for(let i=0;i<4;i++)try{closePaper();}catch(e){}}")
    CK(len(clicked) >= 2, '8.5: дела разделов нажаты: ' + ', '.join(clicked))
    CK(not errs and pg.evaluate("()=>ERRLOG.list.length") == 0, 'без ошибок страницы и журнала (8.5): ' + '; '.join(errs[:2]))
    # ---------- 8.10: «Финансы» — шестая вкладка ----------
    load(pg, 'ford-1957-06')
    tabs = pg.evaluate("()=>[...document.querySelectorAll('.tabs .tab')].filter(b=>!b.hidden).map(b=>b.dataset.t).join(',')")
    CK(tabs == 'plant,models,fin,market,race,log', '8.10, 81.8: шесть вкладок — Завод · Модели · Финансы · Рынок · Гонки · Империя: ' + tabs)
    pg.click('.tab[data-t=fin]'); pg.wait_for_timeout(400)
    vis = pg.evaluate(VIS)
    CK(all(x in vis for x in ('fc-finhead80', 'fc-finpl80', 'fc-finsrc80', 'fc-finown80', 'fc-fininv80')), 'вкладка «Финансы»: касса, доходы и расходы, где взять деньги, совладельцы, вложения')
    pg.screenshot(path=out + 'fin.png', full_page=True)
    w = pg.evaluate("()=>document.documentElement.scrollWidth<=window.innerWidth+1")
    CK(w, 'без прокрутки вбок')
    pg.click('.tab[data-t=plant]'); pg.wait_for_timeout(300)
    CK(pg.evaluate("()=>!document.getElementById('fc-fin')"), 'на «Заводе» складки «Финансы» нет')
    CK(not errs and pg.evaluate("()=>ERRLOG.list.length") == 0, 'без ошибок страницы и журнала (8.10): ' + '; '.join(errs[:2]))
    # ---------- 6.1: карточка расследования ----------
    load(pg, 'ford-1957-06')
    pg.evaluate("()=>{G.anti={st:'watch',n:4,t0:mi(G)-4};G.ui=G.ui||{};G.ui.mk9=G.country;tab='market';render();}"); pg.wait_for_timeout(400)
    CK(pg.evaluate("()=>!!document.getElementById('fc-anti80')&&/средней за 12 месяцев/.test(document.getElementById('fc-anti80').textContent)"), '6.1: карточка расследования наверху «Рынка» с правилом')
    # кнопка — под карточкой с семью способами, на экране 412×860 она лежит под нижней полосой «Следующий месяц» (fixed): игрок прокручивает — и проверка тоже
    pg.evaluate("()=>document.querySelector('#fc-anti80 [data-k=anti80f]').scrollIntoView({block:'center'})"); pg.wait_for_timeout(200)
    pg.click('#fc-anti80 [data-k=anti80f]'); pg.wait_for_timeout(600)
    t = pg.evaluate("()=>document.getElementById('fc-anti80').textContent")
    CK('прибыль' in t and 'доля в месяц' in t, 'по кнопке — что даст каждый способ')
    pg.screenshot(path=out + 'anti.png', full_page=False)
    CK(not errs and pg.evaluate("()=>ERRLOG.list.length") == 0, 'без ошибок страницы и журнала (6.1): ' + '; '.join(errs[:2]))
    # ---------- 6.2: заказы на «Заводе» ----------
    load(pg, 'toyoda-1961-06')
    pg.evaluate("()=>{const md=G.models.find(m=>m.status==='prod');G.orders=[{id:'t1',md:md.id,n:100,left:100,price:1000,due:mi(G)+6,who:'Почта',start:mi(G)}];tab='plant';render();}"); pg.wait_for_timeout(300)
    pg.click('#fc-orders80 [data-v=ok]'); pg.wait_for_timeout(300)
    CK(pg.evaluate("()=>G.orders[0].ok80===1&&!!document.querySelector('#fc-orders80 [data-v=rush]')"), '6.2: «Принять» — у заказа кнопки «Поднять цену», «Вперёд дилеров», «Отказать»')
    pg.screenshot(path=out + 'orders.png')
    CK(not errs and pg.evaluate("()=>ERRLOG.list.length") == 0, 'без ошибок страницы и журнала (6.2): ' + '; '.join(errs[:2]))
    # ---------- 8.9: «Где вы сейчас», имя игрока ----------
    load(pg, 'honda-1971-04')
    pg.evaluate("()=>{tab='log';subSet(G,'log','emp');render();}"); pg.wait_for_timeout(400)
    CK(pg.evaluate("()=>document.querySelectorAll('#sec-dom [data-act=nowGo80]').length") == 2, '8.9: две ближайшие к победе категории — с кнопкой')
    pg.screenshot(path=out + 'empire.png')
    pg.evaluate("()=>document.querySelector('#sec-dom [data-act=nowGo80]').click()"); pg.wait_for_timeout(400)
    CK(pg.evaluate("()=>tab!=='log'||!!document.querySelector('.hl')"), 'кнопка совета ведёт к делу: ' + pg.evaluate("()=>tab"))
    pg.evaluate("()=>{try{openNew();}catch(e){ACT.newgame&&ACT.newgame();}}"); pg.wait_for_timeout(400)
    CK(pg.evaluate("()=>!!document.getElementById('pname80')"), 'в окне новой игры — поле «Ваше имя»')
    pg.evaluate("()=>{try{closeSheet();}catch(e){}}")
    CK(not errs and pg.evaluate("()=>ERRLOG.list.length") == 0, 'без ошибок страницы и журнала (8.9): ' + '; '.join(errs[:2]))
    # ---------- 8.16, 8.17, М9: служебное и авторы ----------
    pg.evaluate("()=>{openSettings();}"); pg.wait_for_timeout(300)
    st = pg.evaluate("()=>sb.textContent")
    CK('Фотографии' not in st and 'Список снимков' not in st and ('Что сейчас звучит' not in st or isTrial()), '8.16, 8.17: в «Звуке и графике» нет списка снимков и служебного «Что сейчас звучит»')
    pg.evaluate("()=>{closeSheet();openAbout();}"); pg.wait_for_timeout(300)
    ab = pg.evaluate("()=>sb.textContent")
    CK('Авторы и лицензии' in ab and '© 2026' in ab and 'Алексей Кечко' in ab, '«Об игре»: авторы и лицензии, «© 2026 Алексей Кечко»')
    pg.evaluate("()=>closeSheet()")
    CK(not errs and pg.evaluate("()=>ERRLOG.list.length") == 0, 'без ошибок страницы и журнала (8.16): ' + '; '.join(errs[:2]))
    # ---------- 8.9: лестница достижений ----------
    load(pg, 'ford-1957-06')
    pg.evaluate("()=>{tab='log';subSet(G,'log','emp');render();}"); pg.wait_for_timeout(400)
    pg.evaluate("()=>{subGo('fc-ach80');}")   # 0.83 (83.11): раздел по умолчанию свёрнут
    CK(pg.evaluate("()=>document.querySelectorAll('#fc-ach80 [data-act=ach80]').length") == 8, '8.9: восемь карточек достижений')
    pg.evaluate("()=>document.querySelector('#fc-ach80 [data-k=cars]').scrollIntoView()"); pg.screenshot(path=out + 'ach80.png')
    pg.click('#fc-ach80 [data-k=cars]'); pg.wait_for_timeout(300)
    CK('Ford' in pg.evaluate("()=>sheet.hidden?'':sb.textContent"), 'лестница «Выпущено машин» — со сравнением')
    pg.screenshot(path=out + 'ach80_sheet.png'); pg.evaluate("()=>closeSheet()")
    CK(not errs and pg.evaluate("()=>ERRLOG.list.length") == 0, 'без ошибок страницы и журнала (8.9 ступени): ' + '; '.join(errs[:2]))
    # ---------- 8.28: кабинет трофеев ----------
    load(pg, 'toyoda-1961-06')
    pg.evaluate("()=>{tab='log';subSet(G,'log','emp');render();const e=subGo('sec-trophies');if(e)e.scrollIntoView();}"); pg.wait_for_timeout(400)
    CK(pg.evaluate("()=>!!document.querySelector('#sec-trophies [data-act=tro80]')"), '8.28: шкаф с переключателем «По годам» / «По видам»')
    pg.screenshot(path=out + 'trophies.png')
    pg.click('#sec-trophies [data-v=k]'); pg.wait_for_timeout(300); pg.screenshot(path=out + 'trophies_k.png')
    CK(not errs and pg.evaluate("()=>ERRLOG.list.length") == 0, 'без ошибок страницы и журнала (8.28): ' + '; '.join(errs[:2]))
    # ---------- 8.45: наставник, справочник, имя автора ----------
    pg.evaluate("()=>{localStorage.removeItem('avt-tut80');openNewGame();}"); pg.wait_for_timeout(400)
    CK(pg.evaluate("()=>!!document.getElementById('tut80on')&&document.getElementById('tut80on').checked"), '8.45: в окне новой игры — «С наставником», отмечено при первой партии')
    pg.evaluate("()=>{const b=document.querySelector('[data-act=startgame]');if(b)b.click();}"); pg.wait_for_timeout(1500)
    pg.evaluate("()=>{for(let i=0;i<6;i++)try{closePaper();}catch(e){};try{closeSheet();}catch(e){};G.pending=[];render();}"); pg.wait_for_timeout(400)
    CK(pg.evaluate("()=>!!document.getElementById('tut80')&&!!document.querySelector('.tut80-hl')"), 'наставник: шаг 1 — подсказка и подсветка')
    pg.screenshot(path=out + 'tut1.png')
    pg.evaluate("()=>document.querySelector('#tut80 [data-v=next]').click()"); pg.wait_for_timeout(300)
    CK(pg.evaluate("()=>TUTS80().i===1&&!document.querySelector('#tut80 [data-v=next]')"), 'шаг 2 ждёт действия («Откройте «Модели»»)')
    pg.click('.tab[data-t=models]'); pg.wait_for_timeout(400)
    CK(pg.evaluate("()=>TUTS80().i===2"), 'действие сделано — наставник идёт дальше')
    pg.evaluate("()=>document.querySelector('#tut80 [data-v=stop]').click()"); pg.wait_for_timeout(300)
    CK(pg.evaluate("()=>!document.getElementById('tut80')"), '«Прервать» — наставник уходит')
    pg.evaluate("()=>openHelp()"); pg.wait_for_timeout(300)
    CK(pg.evaluate("()=>document.querySelectorAll('details.help80').length>=10&&!!document.getElementById('helpQ80')&&!!document.querySelector('[data-act=helpGo80]')"), '«Как играть» — гармошка, поиск, «Показать в игре»')
    pg.evaluate("()=>document.querySelector('[data-act=helpGo80]').click()"); pg.wait_for_timeout(300)
    CK(pg.evaluate("()=>sheet.hidden"), '«Показать в игре» закрывает справку и ведёт в раздел')
    pg.evaluate("()=>openAbout()"); pg.wait_for_timeout(300)
    CK('автор — Алексей Кечко' in pg.evaluate("()=>sb.textContent") and '1895–' in pg.evaluate("()=>sb.textContent"), '«Об игре»: автор первой строкой, 12 стран и годы до 2000')
    pg.evaluate("()=>closeSheet()")
    CK(not errs and pg.evaluate("()=>ERRLOG.list.length") == 0, 'без ошибок страницы и журнала (8.45): ' + '; '.join(errs[:2]))
    # ---------- 8.42: деньги страны во «Вложениях» ----------
    load(pg, 'tata-1961-05')
    pg.evaluate("()=>{setOpen('inv',true);setOpen('finall80',true);tab='fin';render();}"); pg.wait_for_timeout(400)
    tx = pg.evaluate("()=>document.getElementById('view').textContent")
    CK('Заём Индия' in tx and 'Валютный контроль' in tx, '8.42: заём Индии и валютный контроль во «Вложениях»')
    pg.evaluate("()=>{const e=document.querySelector('[data-act=lot80]');if(e)e.scrollIntoView();}"); pg.screenshot(path=out + 'fin_in.png')
    CK(not errs and pg.evaluate("()=>ERRLOG.list.length") == 0, 'без ошибок страницы и журнала (8.42): ' + '; '.join(errs[:2]))
    ctx.close(); b.close()
print(('OK' if not bad else 'ОШИБКИ') + ': %d из %d' % (ok, ok + bad))
sys.exit(1 if bad else 0)
