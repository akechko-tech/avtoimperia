# 0.88 (88.5): цена — в краткой карточке модели; 88.11 — обрезанный код партии. python3 game/test/ui_price88.py [папка снимков]
from playwright.sync_api import sync_playwright
from _paths import GAME_URL, save_code
import sys, os
out = sys.argv[1] if len(sys.argv) > 1 else ''
if out: os.makedirs(out, exist_ok=True)
bad = n = 0
def CK(ok, t):
    global bad, n
    n += 1; bad += (not ok); print(('  ok  ' if ok else '  FAIL ') + t)
with sync_playwright() as p:
    b = p.chromium.launch()
    for W, H in ((360, 780), (900, 900)):
        pg = b.new_page(viewport={'width': W, 'height': H}, device_scale_factor=2); er = []; pg.on('pageerror', lambda e: er.append(str(e)[:200]))
        pg.add_init_script("localStorage.setItem('avt-audio',JSON.stringify({music:false,sfx:false,demo:false,gfx:'2d'}));localStorage.setItem('avt-film','9')"); pg.goto(GAME_URL); pg.wait_for_timeout(700)
        js = pg.evaluate; code = save_code('duryea-1908-10')
        js("async c=>{await loadCode(c);closeSheet();hideMainMenu();G.pending=[];G.wseen=new Proxy({},{get:()=>1});G.models.forEach(m=>setOpen('md'+m.id,false));tab='models';render();}", code); pg.wait_for_timeout(300)
        ST = "()=>{const m=G.models.find(x=>x.name==='F 0'),c=document.getElementById('mdc'+m.id),q=[...c.querySelectorAll('.q83>div')].map(e=>e.innerText.replace(/\\s+/g,' '));return {id:m.id,p:m.price,t:c.querySelector('.v88').textContent,q,pf:(c.querySelector('.pf83 b')||{}).textContent,open:!c.classList.contains('folded'),h:c.getBoundingClientRect().height};}"
        a = js(ST); sel = '#mdc%d ' % a['id']; pg.locator(sel).scroll_into_view_if_needed()
        if out: pg.screenshot(path='%s/%d-1.png' % (out, W))
        box = js("s=>[...document.querySelectorAll(s+'.st88 button')].map(e=>{const r=e.getBoundingClientRect();return [r.left,r.right,r.width,r.height];})", sel)
        CK(len(box) == 3 and all(x[2] >= 44 and x[3] >= 44 and x[0] >= 0 and x[1] <= W for x in box), '%d: кнопки не меньше 44 точек и в пределах экрана' % W)
        CK(js("()=>[...document.querySelectorAll('.pr88')].every(e=>e.scrollWidth<=e.clientWidth+1)&&document.documentElement.scrollWidth<=innerWidth"), '%d: строка цены помещается' % W)
        pg.click(sel + '[data-act=price][data-d="1"]'); pg.wait_for_timeout(200); c = js(ST)
        CK(c['p'] == a['p'] + max(5, round(a['p'] * .05 / 5) * 5) and not c['open'] and c['t'] != a['t'], '%d: «+» меняет цену %s → %s, карточка свёрнута' % (W, a['t'], c['t']))
        CK(c['q'][-1] != a['q'][-1] and c['pf'] != a['pf'] and c['q'][0].startswith('Спрос ≈'), '%d: маржа, прибыль и спрос пересчитаны: %s | %s → %s | %s' % (W, a['q'], a['pf'], c['q'], c['pf']))
        pg.click(sel + '[data-act=price][data-d="-1"]'); pg.wait_for_timeout(150)
        pg.click(sel + '.v88'); pg.wait_for_timeout(300); CK(js("()=>!sheet.hidden&&!!document.getElementById('pr88in')"), '%d: нажатие на число — точный ввод' % W)
        pg.fill('#pr88in', '1234'); pg.wait_for_timeout(500); t = js("()=>document.getElementById('pr88fc').innerText")
        CK('Спрос' in t and 'Маржа' in t and 'Прибыль' in t and 'NaN' not in t and 'undefined' not in t, '%d: прогноз для введённой цены' % W)
        if out: pg.screenshot(path='%s/%d-2.png' % (out, W))
        pg.fill('#pr88in', '30'); pg.wait_for_timeout(500); t = js("()=>document.getElementById('pr88fc').innerText"); pg.click('[data-act=price88ok]'); pg.wait_for_timeout(150)
        CK('половина себестоимости' in t and js(ST)['p'] != 30 and js("()=>!sheet.hidden"), '%d: ниже предела — пояснение, цена прежняя' % W)
        pg.fill('#pr88in', '1 234'); pg.click('[data-act=price88ok]'); pg.wait_for_timeout(300); d = js(ST); CK(d['p'] == 1234 and js("()=>sheet.hidden") and not d['open'], '%d: точная цена поставлена' % W)
        pg.click(sel + '.q83'); pg.wait_for_timeout(200); d = js(ST); CK(d['open'] and js("s=>document.querySelectorAll(s+'[data-act=price]').length", sel) == 2 and 'как у соперников' in js("s=>document.querySelector(s+'.pr88').innerText", sel), '%d: нажатие на числа раскрывает карточку, кнопки цены одни' % W)
        if out: pg.screenshot(path='%s/%d-3.png' % (out, W))
        # 88.11
        y = js("()=>[G.company,G.y,G.m]"); r = js("async c=>{const a=await codeLoadText(c.slice(0,20000));const t=document.getElementById('toast');return [a,codeErrText88(),G.company,G.y,G.m];}", code)
        CK(r[0] is False and 'не целиком' in r[1] and '20' in r[1] and r[2:] == y, '%d: обрезанный код — понятно сказано, партия прежняя: %s' % (W, r[1]))
        r = js("async c=>[await loadCode('AVTZ:привет'),codeErrText88(),await loadCode(c.slice(0,19998)),CODE_ERR88,await loadCode(await saveCode()),G.company]", code)
        CK(r[0] is False and 'не читается' in r[1] and r[2] is False and r[3] == 'cut' and r[4] is True and r[5] == y[0], '%d: не код, обрыв на любом знаке, целый код туда и обратно' % W)
        CK(not er, '%d: ошибок страницы нет %s' % (W, er[:2])); pg.close()
    b.close()
print('ui_price88: ' + ('ПРОВАЛОВ %d' % bad if bad else 'ok %d' % n)); sys.exit(1 if bad else 0)
