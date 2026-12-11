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
    r = pg.evaluate("async c=>{const ok=await loadCode(c);if(!ok)return false;try{closeSheet();}catch(e){}hideMainMenu();tab='plant';shownCash=null;lastDate='';render();errClear();return true;}", save_code(name))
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
    for word in ('Подробнее', 'Устройство'):
        if n: break
        pg.evaluate("([id,w])=>{const b=[...document.querySelectorAll('#mdc'+id+' button')].find(x=>x.textContent.trim().startsWith(w));if(b)b.click();}", [mid, word]); pg.wait_for_timeout(300)
        n = pg.evaluate("id=>document.querySelectorAll('#mdc'+id+' [data-act=swap83]').length", mid)
    CK(n == 5, '8.3: в «Устройстве» — «Заменить» у пяти узлов (кузов — новой моделью): %d' % n)
    pg.evaluate("id=>document.querySelector('#mdc'+id+' [data-act=swap83][data-k=e]').click()", mid); pg.wait_for_timeout(300)
    sh = pg.evaluate("()=>sheet.hidden?'':sb.innerText")
    CK('недел' in sh and 'Поставить' in sh, 'лист замены мотора: простой, потеря выпуска, «Поставить»')
    pg.screenshot(path=out + 'swap_engine.png')
    pg.evaluate("()=>sb.querySelector('[data-act=swap83do]:not([disabled])').click()"); pg.wait_for_timeout(300)
    CK(pg.evaluate("id=>G.models.find(x=>x.id===id).halt>0", mid), '«Поставить» — линия встала на переналадку')
    CK(not errs and pg.evaluate("()=>ERRLOG.list.length") == 0, 'без ошибок страницы и журнала (8.3): ' + '; '.join(errs[:2]))
    ctx.close(); b.close()
print(('OK' if not bad else 'ОШИБКИ') + ': %d из %d' % (ok, ok + bad))
sys.exit(1 if bad else 0)
