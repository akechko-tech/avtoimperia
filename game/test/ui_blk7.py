# 0.80, блок 7 в браузере: «Гонки» — четыре кнопки (8.7), паспорт гонки на карточке (1.3.1), хозяин за рулём (8.7, 8.50)
#   python3 game/test/ui_blk7.py [папка для снимков]
from playwright.sync_api import sync_playwright
from _paths import ROOT, GAME_URL, OUT, save_code
import sys
out = sys.argv[1] + '/' if len(sys.argv) > 1 else OUT('ui_blk7')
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
    # ---------- 8.7: четыре кнопки ----------
    CK(load(pg, 'honda-1971-04'), 'сохранение Хонды 1971 года загрузилось')
    pg.click('.tab[data-t=race]'); pg.wait_for_timeout(300)
    bar = pg.evaluate("()=>[...document.querySelectorAll('#subbar [data-act=sub]')].map(b=>b.dataset.k).join(',')")
    CK(bar.startswith('team,car,moto'), '8.7: наверху «Гонок» — команда, авто, мото (авиа — если есть): ' + bar)
    v = pg.evaluate(VIS); CK('fc-rcal' in v and 'sec-team' not in v and 'sec-moto80' not in v, '«Авто» открыто сразу: календарь, без команды и мотогонок')
    CK('sec-recs' in v and 'sec-recm80' not in v, 'в «Авто» — рекорды на суше, без рекорда мотоцикла')
    pg.screenshot(path=out + 'race_car.png')
    pg.click('#subbar [data-k=moto]'); pg.wait_for_timeout(250)
    v = pg.evaluate(VIS); CK('sec-moto80' in v and 'sec-recm80' in v and 'fc-rcal' not in v, '«Мото» — мотогонки и рекорд мотоцикла'); pg.screenshot(path=out + 'race_moto.png')
    pg.click('#subbar [data-k=team]'); pg.wait_for_timeout(250)
    v = pg.evaluate(VIS); CK('sec-team' in v and 'fc-trophy' in v and 'fc-rcal' not in v, '«Команда» — отдел, пилоты, трофеи'); pg.screenshot(path=out + 'race_team.png')
    CK(not errs and pg.evaluate("()=>ERRLOG.list.length") == 0, 'без ошибок страницы и журнала: ' + '; '.join(errs[:2]))
    # ---------- 1.3.1: паспорт гонки на карточке заявки ----------
    CK(load(pg, 'ford-1957-06'), 'сохранение Форда 1957 года загрузилось')
    k = pg.evaluate("()=>{const r=RACES.find(x=>x.y===G.y&&x.m>=G.m&&x.p80&&raceStatus(x,G)[2])||RACES.find(x=>x.y===G.y&&x.p80);return r?r.key:''}")
    CK(bool(k), 'есть гонка года с паспортом: ' + k)
    pg.evaluate("k=>{openRaceSetup(k)}", k); pg.wait_for_timeout(400)
    t = pg.evaluate("()=>{const e=document.querySelector('#sheet .pass80')||document.querySelector('.pass80');return e?e.textContent:''}")
    CK('Паспорт гонки' in t and 'Гонка —' in t and 'года' in t, 'на карточке — паспорт и настоящая дата: ' + t[:120])
    lab = pg.evaluate("()=>{const e=document.querySelector('.sheet .label')||document.querySelector('[class*=sheet] .label');return e?e.textContent:''}")
    CK('года' in lab, 'вверху карточки — дата гонки, а не месяц хода: ' + lab[:60])
    pg.screenshot(path=out + 'race_pass.png')
    CK(not errs and pg.evaluate("()=>ERRLOG.list.length") == 0, 'без ошибок: ' + '; '.join(errs[:2]))
    # ---------- 8.50, п. 1: Ламборгини не в формульной машине ----------
    CK(load(pg, 'lamborghini-1968-05'), 'сохранение Ламборгини 1968 года загрузилось')
    r = pg.evaluate("()=>{const rc=RACES.find(x=>x.y===G.y&&formulaRace(x));if(!rc)return 'нет';return meAllowed80(G,rc).ok?'можно':'нельзя'}")
    CK(r == 'нельзя', '8.50: хозяину-любителю в Гран-при за руль нельзя: ' + r)
    ctx.close(); b.close()
print(f'{"OK" if not bad else "ПРОВАЛ"}: {ok} из {ok + bad}')
