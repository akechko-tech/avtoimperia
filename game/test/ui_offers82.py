# 0.82 (ТЗ 82.16): предложение решается в окне одним нажатием; «Подумать» — строка в «Делах» с кнопками.
from playwright.sync_api import sync_playwright
from _paths import GAME_URL, OUT, save_code
import sys
out = OUT('offers82'); ok = bad = 0
def CK(c, m):
    global ok, bad
    if c: ok += 1; print('  ok  ', m)
    else: bad += 1; print('  FAIL', m)
INIT = "localStorage.setItem('avt-audio',JSON.stringify({music:false,sfx:false,demo:false,gfx:'2d'}));localStorage.setItem('avt-film','9')"
SET = """()=>{G.pending=[];G.offers=[];G.rh80={};G.spon80=null;G.sponOff80={n:'Marlboro',sum:3000000,starts:12,y:G.y,title:true,t:mi(G)};offer82(G,'spon');tab='plant';render();}"""
SETR = """()=>{G.pending=[];G.rkbOf80={u:'g',who:'Lotus',y:G.y,price:84300,t:mi(G)};offer82(G,'rkb');render();}"""
SETC = """()=>{G.pending=[];G.rdeal80={k:'car',who:'Rob Walker Racing',price:120000,t:mi(G)};offer82(G,'car');render();}"""
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={'width': 390, 'height': 844}); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
    pg.add_init_script(INIT); pg.goto(GAME_URL); pg.wait_for_timeout(700)
    pg.evaluate("async c=>{await loadCode(c);closeSheet();hideMainMenu();G.pending=[];render();}", save_code('lamborghini-1980-04'))
    pg.evaluate(SET); pg.wait_for_timeout(300); pg.screenshot(path=out + 'window.png')
    r = pg.evaluate("()=>({t:sb.innerText,b:[...sb.querySelectorAll('button')].map(b=>b.innerText),w:document.documentElement.scrollWidth})")
    CK(any('Подписать · +$3' in x for x in r['b']) and 'Подумать' in r['b'] and r['w'] <= 390, 'окно спонсора: %s' % r['b'])
    pg.click("#sheetBody [data-k='of82:spon:wait']"); pg.wait_for_timeout(400); pg.evaluate("()=>{const e=document.querySelector('.of82-b');if(e)e.scrollIntoView({block:'center'});}"); pg.wait_for_timeout(200); pg.screenshot(path=out + 'dela.png')
    r = pg.evaluate("()=>{const e=document.querySelector('.of82-b');return e?{t:e.innerText,row:e.closest('.tip').innerText,w:e.getBoundingClientRect().width}:null;}")
    CK(r and 'Принять · +$3' in r['t'] and 'Отказать' in r['t'] and 'до конца июня 1980' in r['row'], '«Подумать»: строка в «Делах» с кнопками: %s' % (r and r['row'].replace('\n', ' ')))
    pg.click(".of82-b [data-v='ok']"); pg.wait_for_timeout(300); r = pg.evaluate("()=>({s:G.spon80&&G.spon80.n,row:!!document.querySelector('.of82-b')})"); CK(r['s'] == 'Marlboro' and not r['row'], 'принято из «Дел» одним нажатием')
    for st, k in ((SETR, 'rkb'), (SETC, 'car')):
        pg.evaluate(st); pg.wait_for_timeout(200); c = pg.evaluate("()=>G.cash"); pg.screenshot(path=out + k + '.png'); pg.click("#sheetBody [data-k='of82:%s:ok']" % k); pg.wait_for_timeout(300); r = pg.evaluate("()=>G.cash"); CK(r > c, '%s: продано в окне одним нажатием, касса +%d' % (k, r - c))
    r = pg.evaluate("()=>{G.pending=[];render();const e=document.getElementById('cashLbl');return [e&&e.textContent,document.querySelector('.top').getBoundingClientRect().right];}"); CK(r[0] and 'млрд' in r[0] and r[1] <= 390, 'долг в шапке (82.12 п. 3): %s' % r[0])
    CK(not errs, 'ошибок страницы нет %s' % errs[:2]); b.close()
print('ui_offers82: ok %d, ошибок: %d' % (ok, bad)); sys.exit(1 if bad else 0)
