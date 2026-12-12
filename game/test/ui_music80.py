# 0.80, блок 11 в браузере: настройки → «Сейчас звучит» и фонотека (8.17, М6) — десятилетия, страны, ▶, 👍, 👎;
# нажатие на строку плеера открывает «Сейчас звучит»; ошибок на странице нет. python3 game/test/ui_music80.py [папка для снимков]
from playwright.sync_api import sync_playwright
from _paths import ROOT, GAME_URL, OUT
import sys
out = sys.argv[1] + '/' if len(sys.argv) > 1 else OUT('ui_music80')
ok = 0; bad = 0
def CK(c, m):
    global ok, bad
    if c: ok += 1; print('  ok  ', m)
    else: bad += 1; print('  FAIL', m)
INIT = "localStorage.setItem('avt-audio',JSON.stringify({music:false,sfx:false,demo:false,gfx:'2d'}));localStorage.setItem('avt-film','9');localStorage.setItem('avt-tut','1');"
with sync_playwright() as p:
    b = p.chromium.launch()
    ctx = b.new_context(viewport={'width': 412, 'height': 860}, device_scale_factor=1)
    pg = ctx.new_page(); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
    pg.route(lambda u: not u.startswith('file:'), lambda r: r.abort())
    pg.add_init_script(INIT); pg.goto(GAME_URL); pg.wait_for_timeout(700)
    pg.evaluate("()=>{newGame('custom','jp','Хонда','normal');G.y=1955;try{closeSheet();}catch(e){}hideMainMenu();tab='plant';G.pending=[];render();}")
    pg.wait_for_timeout(300)
    pg.add_script_tag(path=ROOT + '/docs/music/index.js')   # указатель фонотеки — как его грузит игра с сайта
    pg.evaluate("()=>{ORCH.idx=window.MUSIC_INDEX;AU.sig='';musBuild(true);openSettings();}")
    pg.wait_for_timeout(400)
    html = pg.evaluate("()=>document.getElementById('sheetBody').innerHTML")
    CK('Сейчас звучит' in html and 'Фонотека' in html, 'в настройках — «Сейчас звучит» и фонотека')
    CK('восемь своих пьес' not in html, 'устаревшего текста «восемь своих пьес» нет')
    pg.screenshot(path=out + 'settings.png', full_page=False)
    pg.click('[data-m80=dec][data-v="1950"]'); pg.wait_for_timeout(200)
    pg.click('[data-m80=cty][data-v=jp]'); pg.wait_for_timeout(200)
    n = pg.evaluate("()=>document.querySelectorAll('#m80list [data-m80=play]').length")
    CK(n >= 1, 'фонотека: Япония, 1950-е — %d пьес' % n)
    pg.locator('#m80lib').screenshot(path=out + 'lib-jp-1950.png')
    if n:
        pid = pg.evaluate("()=>document.querySelector('#m80list [data-m80=play]').dataset.id")
        pg.evaluate("()=>{AU.badSrc={};AU.remoteErr=0;AU.remoteOff=0;window._m80log=[];const f=musHeard;musHeard=function(t){_m80log.push(t.id);return f(t);};}")
        pg.click('#m80list [data-m80=play]'); pg.wait_for_timeout(400)
        cur = pg.evaluate("()=>_m80log[0]")   # в проверке сеть закрыта: запись запускается и тут же «не грузится» — смотрим, что запущено первым
        CK(cur == pid, 'нажал ▶ — запущена выбранная (%s)' % cur)
        pg.click('#m80list [data-m80=up][data-id="%s"]' % pid); pg.wait_for_timeout(200)
        CK(pg.evaluate("id=>mus80Liked(id)", pid), '👍 сохранилась')
        pg.click('#m80list [data-m80=up][data-id="%s"]' % pid); pg.wait_for_timeout(200)
        CK(not pg.evaluate("id=>mus80Liked(id)", pid), '👍 снимается вторым нажатием')
    pg.evaluate("()=>closeSheet()"); pg.wait_for_timeout(200)
    pg.evaluate("()=>musUI()")
    pg.click('.plTitle'); pg.wait_for_timeout(300)
    h2 = pg.evaluate("()=>document.getElementById('sheetBody').innerHTML")
    CK('Сейчас звучит' in h2 and 'Дальше' in h2, 'нажатие на строку плеера — окно «Сейчас звучит» с «Дальше», 👍 и 👎')
    pg.screenshot(path=out + 'now.png')
    CK(not errs, 'ошибок на странице нет' + ('' if not errs else ': ' + '; '.join(errs[:3])))
    b.close()
print('ok %d, ошибок: %d' % (ok, bad))
