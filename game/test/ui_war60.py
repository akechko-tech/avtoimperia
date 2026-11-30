# 0.60, этап 7, часть 1: военные заказы в карточке «Мощности», газета войны с выбором. python3 game/test/ui_war60.py
from playwright.sync_api import sync_playwright
import os
out = '/home/claude/work/ui_war60/'
os.makedirs(out, exist_ok=True)
fails = 0
def ok(c, m):
    global fails
    print(('  ok  ' if c else '  FAIL ') + m, flush=True)
    if not c: fails += 1
with sync_playwright() as p:
    b = p.chromium.launch(args=['--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--use-angle=swiftshader'])
    pg = b.new_page(viewport={'width': 412, 'height': 915}, device_scale_factor=1)
    pg.set_default_timeout(240000)
    errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.route(lambda u: not u.startswith('file:'), lambda r: r.abort())
    pg.goto('file:///home/claude/avtoimperia/docs/index.html'); pg.wait_for_timeout(1500)
    js = lambda s, a=None: pg.evaluate(s, a) if a is not None else pg.evaluate(s)
    js("demoStop();hideMainMenu();newGame('custom','uk','Тест','normal','Модель');try{sagaStop();}catch(_){}")
    r = js("""()=>{G.y=1939;G.m=8;G.cash=5e6;G.cap=600;G.plantVal=G.cap*capUnitCost(G);G.workers=6000;G.staffAuto=true;
      const d=autoDesign('middle',G),md=G.models[0];Object.assign(md,d,{id:1,status:'prod',launched:mi(G)-6,stock:0,made:0,vol:0});md.price=Math.round(refPrice(md,G)/10)*10;md.plan='auto';
      G.pending=[];G.w2seen={};w2Check(G);render();return {n:G.pending.length,t:G.pending[0]&&G.pending[0].title,k:G.pending[0]&&G.pending[0].choices.map(c=>c[1])};}""")
    ok(r['t'] == 'Война' and 'w2:sh:1' in r['k'] and 'w2:sh:0' in r['k'], 'Британия, сентябрь 1939: газета «Война» с выбором доли цехов: %s' % r)
    pg.wait_for_timeout(400); pg.screenshot(path=out + 'paper.png')
    ok(js("()=>[...document.querySelectorAll('button')].some(b=>/Всё на войну/.test(b.textContent))"), 'на экране — кнопка «Всё на войну»')
    js("()=>{resolve('w2:sh:0.5');}")
    ok(js("()=>G.w2sh===0.5&&G.military===true"), 'выбрана половина цехов')
    js("()=>{step();G.pending=[];for(let i=0;i<4;i++)try{closePaper();}catch(_){};tab='plant';setOpen('cap',true);render();window.scrollTo(0,0);}")
    h = js("()=>document.body.textContent")
    ok('Военные заказы' in h and 'Министерство снабжения' in h, 'в «Мощностях» — строка «Военные заказы · Министерство снабжения»')
    ok(js("()=>document.querySelectorAll('[data-act=w2sh]').length===4&&document.querySelector('[data-act=w2sh].on').dataset.v==='0.5'"), 'четыре кнопки доли, нажата «Половина»')
    el = pg.query_selector('[data-act=w2sh]')
    if el: el.scroll_into_view_if_needed()
    pg.screenshot(path=out + 'cap.png')
    js("()=>{document.querySelector('[data-act=w2sh][data-v=\"1\"]').click();}")
    ok(js("()=>G.w2sh===1&&document.querySelector('[data-act=w2sh].on').dataset.v==='1'"), 'нажатие «Всё» — весь завод на армии')
    js("()=>{step();G.pending=[];render();}")
    ok(js("()=>G.last.milCap>0&&G.last.mil>0&&/вознаграждение/.test(document.body.innerText)"), 'военная продукция в отчёте и строка о вознаграждении')
    ok(not errs, 'ошибок страницы нет: %s' % errs[:3])
    b.close()
print('ОШИБОК: %d' % fails if fails else 'всё в порядке')
