# 0.82 · экономика: 82.11 (облигации), 82.12 (долг в шапке, рестайлинг), 82.22 (суд), 82.29 (минивэн), 82.6 (формульная машина) — экраны на сохранении автора.
from playwright.sync_api import sync_playwright
from _paths import GAME_URL, OUT, save_code
import sys
out = OUT('econ82'); ok = bad = 0
def CK(c, m):
    global ok, bad
    if c: ok += 1; print('  ok  ', m)
    else: bad += 1; print('  FAIL', m)
INIT = "localStorage.setItem('avt-audio',JSON.stringify({music:false,sfx:false,demo:false,gfx:'2d'}));localStorage.setItem('avt-film','9')"
W = "document.documentElement.scrollWidth"
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={'width': 390, 'height': 844}); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
    pg.add_init_script(INIT); pg.goto(GAME_URL); pg.wait_for_timeout(700)
    pg.evaluate("async c=>{await loadCode(c);closeSheet();hideMainMenu();G.pending=[];tab='fin';render();}", save_code('lamborghini-1980-04')); pg.wait_for_timeout(400)
    r = pg.evaluate("()=>{const l=document.getElementById('cashLbl');return {t:l.innerText,h:l.getBoundingClientRect().height,w:%s,b:document.querySelectorAll('[data-act=bondCall82],[data-act=bondBuy82]').length}}" % W)
    CK('долг' in r['t'].lower() and '5,05' in r['t'] and r['h'] < 24 and r['w'] <= 390, 'шапка: «%s»' % r['t']); CK(r['b'] == 10, 'облигации: две кнопки у каждого из пяти выпусков')
    pg.screenshot(path=out + 'fin.png'); pg.evaluate("()=>document.getElementById('fc-finbonds82').scrollIntoView()"); pg.wait_for_timeout(200); pg.screenshot(path=out + 'bonds.png')
    k0 = pg.evaluate("()=>[G.bonds80.length,G.cash]"); bt = pg.locator('[data-act=bondBuy82]').nth(1); bt.click(); pg.wait_for_timeout(150); pg.locator('[data-act=bondBuy82]').nth(1).click(); pg.wait_for_timeout(300)
    k1 = pg.evaluate("()=>[G.bonds80.length,G.cash]"); CK(k1[0] == k0[0] - 1 and k1[1] < k0[1], 'выкуп двумя нажатиями: выпусков %d → %d' % (k0[0], k1[0]))
    pg.evaluate("()=>{tab='models';render();openDesigner('mvn');}"); pg.evaluate("()=>{G.y=1985;openDesigner('mvn');}"); pg.wait_for_timeout(300); r = pg.evaluate("()=>({t:sb.innerText,w:%s})" % W)
    CK('Класс по кузову: Минивэн' in r['t'] and 'Роскошный' in r['t'] and r['w'] <= 390, 'конструктор: строка класса и уровни'); pg.screenshot(path=out + 'mvn.png')
    pg.evaluate("()=>{G.y=1980;closeSheet();G.age82=0;const m=G.models.find(x=>x.name==='350 GT');G.pending=[];tab='models';setOpen('md'+m.id,true);render();closeSheet();}"); pg.wait_for_timeout(500); pg.evaluate("()=>{const e=document.querySelector('[data-act=restyle82]');if(e)e.scrollIntoView({block:'center'});}"); pg.wait_for_timeout(200)
    r = pg.evaluate("()=>({n:document.querySelectorAll('[data-act=restyle82]').length,w:%s,t:document.body.innerText.includes('В глазах покупателя')})" % W); CK(r['n'] >= 1 and r['t'] and r['w'] <= 390, 'карточка модели: возраст и «Рестайлинг» %s' % ('' if r['n'] else r)); pg.screenshot(path=out + 'restyle.png')
    pg.evaluate("()=>{const x=G.custom.find(z=>z.name==='Break 110'),F=G.firms['jp:13'],g=Object.keys(firmCp(F).mix)[0];G.pending=[];delete x.cp['jp:13'];x.ser=mi(G)-20;const m=G.models.find(q=>q.k===x.id&&!isMoto(q));const R=Math.random;Math.random=()=>0.001;ownCopied(G,{},F,segOf(m));Math.random=R;render();}"); pg.wait_for_timeout(300)
    r = pg.evaluate("()=>({t:document.body.innerText,b:[...document.querySelectorAll('button')].filter(b=>b.offsetParent&&/Иск|лиценз|замеч/.test(b.innerText)).map(b=>b.innerText),w:%s})" % W); CK('За вас' in r['t'] and 'Против' in r['t'] and any('шанс' in x for x in r['b']) and r['w'] <= 390, 'окно «скопировала»: доводы и шанс на кнопке: %s' % r['b']); pg.screenshot(path=out + 'suit.png')
    pg.evaluate("()=>{G.pending=[];closeSheet();tab='race';render();const e=document.getElementById('sec-formula');if(e)e.scrollIntoView();}"); pg.wait_for_timeout(300)
    r = pg.evaluate("()=>{const e=document.getElementById('sec-formula');return {t:e?e.innerText:'',w:%s}}" % W); CK('лучшие соперники' in r['t'] and r['w'] <= 390, 'формульная машина: соперники года'); pg.screenshot(path=out + 'formula.png')
    CK(not errs, 'ошибок страницы нет %s' % errs[:2]); b.close()
print('ui_econ82: ok %d, ошибок: %d' % (ok, bad)); sys.exit(1 if bad else 0)
