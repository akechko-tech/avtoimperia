# 0.80, блок 4 в браузере (ТЗ 8.5): кнопка совета ведёт к делу. На каждом сохранении автора нажимается каждый совет «Дел» —
# после нажатия что-то должно случиться: открылось окно, изменилась партия, сменилась вкладка или экран прокрутился к карточке
# и подсветил её. Отдельно — совет авиацеха «Ангары переполнены» (снимок автора: «я нажимаю — и меня никуда не переводят»).
#   python3 game/test/ui_blk4.py [папка для снимков]
from playwright.sync_api import sync_playwright
from _paths import ROOT, GAME_URL, OUT, save_code
import sys
out = sys.argv[1] + '/' if len(sys.argv) > 1 else OUT('ui_blk4')
ok = 0; bad = 0
def CK(c, m):
    global ok, bad
    if c: ok += 1; print('  ok  ', m)
    else: bad += 1; print('  FAIL', m)
INIT = "localStorage.setItem('avt-audio',JSON.stringify({music:false,sfx:false,demo:false,gfx:'2d'}));localStorage.setItem('avt-film','9');localStorage.setItem('avt-tut','1');"
LOAD = "async c=>{const ok=await loadCode(c);if(!ok)return false;try{closeSheet();}catch(e){}hideMainMenu();tab='plant';G.pending=[];render();window.scrollTo(0,0);return true;}"
SAVES = ['honda-1971-04', 'tata-1961-05', 'toyoda-1960-04', 'toyoda-1961-06', 'rao-1961-09', 'lamborghini-1968-05', 'ford-1957-06', 'ford-1944-bot']
PROBE = """()=>{const sh=document.getElementById('sheet'),so=!!(sh&&(sh.classList.contains('open')||sh.classList.contains('on')||getComputedStyle(sh).display!=='none'&&sh.offsetHeight>40));
  let h=5381;const j=JSON.stringify(G,(k,v)=>k==='ui'||k==='log'?undefined:v);for(let i=0;i<j.length;i++)h=((h<<5)+h+j.charCodeAt(i))|0;
  const hl=document.querySelector('.hl');return {tab,sheet:so,sheetLen:(document.getElementById('sheetBody')||{innerHTML:''}).innerHTML.length,y:Math.round(window.scrollY),h,ui:JSON.stringify(G.ui||{}).length,hl:hl?(hl.id||hl.className):'',toast:(document.querySelector('.toast')||{textContent:''}).textContent};}"""
with sync_playwright() as p:
    b = p.chromium.launch(args=['--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--use-gl=angle', '--use-angle=swiftshader'])
    ctx = b.new_context(viewport={'width': 412, 'height': 860}, device_scale_factor=1)
    pg = ctx.new_page(); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
    pg.add_init_script(INIT); pg.goto(GAME_URL); pg.wait_for_timeout(700)
    total = 0; dead = []
    for name in SAVES:
        code = save_code(name)
        if not pg.evaluate(LOAD, code): CK(False, name + ': не загрузилось'); continue
        n = pg.evaluate("()=>adviceList(G).filter(t=>t.btn&&t.run).length")
        for i in range(n):
            pg.evaluate(LOAD, code)
            info = pg.evaluate("i=>{const L=adviceList(G).filter(t=>t.btn&&t.run),t=L[i];if(!t)return null;TIPS=[t];return {text:t.text.slice(0,90),btn:t.btn,tab:t.tab||''};}", i)
            if not info: continue
            a = pg.evaluate(PROBE)
            pg.evaluate("()=>{ACT.tip({k:'0'});}"); pg.wait_for_timeout(180)
            z = pg.evaluate(PROBE); total += 1
            moved = a['tab'] != z['tab'] or z['sheet'] and (not a['sheet'] or a['sheetLen'] != z['sheetLen']) or a['h'] != z['h'] or a['ui'] != z['ui'] or abs(a['y'] - z['y']) > 30 or (z['hl'] and z['hl'] != a['hl']) or (z['toast'] and z['toast'] != a['toast'])
            if not moved: dead.append(name + ': «' + info['btn'] + '» — ' + info['text'])
            pg.evaluate("()=>{try{closeSheet();}catch(e){}}")
    CK(total >= 20, 'нажато советов «Дел» на сохранениях автора: %d' % total)
    CK(not dead, 'каждая кнопка совета что-то делает (окно, перемена в партии, переход к карточке)' + ('' if not dead else ': ' + ' | '.join(dead[:6])))
    # ---------- авиацех: «Ангары переполнены» ----------
    code = save_code('ford-1957-06'); pg.evaluate(LOAD, code)
    has = pg.evaluate("()=>{const s=G;if(!airOn(s))return false;s.air.last=s.air.last||{};s.air.last.load=1.3;s.air.capB=[];s.cash=5e7;render();return true;}")
    if has:
        T = pg.evaluate("()=>airAdvice(G).filter(t=>/Ангары переполнены/.test(t[1]))[0]")
        CK(T and T[3] == 'airCap' and '· $' in T[2], 'совет «Ангары переполнены» при деньгах — кнопка заказывает помещение: ' + (T[2] if T else 'нет'))
        r = pg.evaluate("()=>{const n0=(G.air.capB||[]).length,c0=G.cash,L=adviceList(G).filter(t=>/Ангары переполнены/.test(t.text));if(!L.length)return null;TIPS=[L[0]];ACT.tip({k:'0'});return {n0,n1:(G.air.capB||[]).length,paid:c0-G.cash,btn:L[0].btn};}")
        CK(r and r['n1'] == r['n0'] + 1 and r['paid'] > 0, 'нажатие в «Делах» — помещение заказано и оплачено: ' + str(r))
        pg.evaluate(LOAD, code)
        r = pg.evaluate("""async()=>{const s=G;s.air.last=s.air.last||{};s.air.last.load=1.3;s.air.capB=[];s.cash=0;s.loan=maxLoan(s)*2;tab='plant';render();window.scrollTo(0,0);
          const T=airAdvice(s).filter(t=>/Ангары переполнены/.test(t[1]))[0];if(!T)return null;const L=adviceList(s).filter(t=>/Ангары переполнены/.test(t.text));TIPS=[L[0]];ACT.tip({k:'0'});await new Promise(r=>setTimeout(r,250));
          const e=document.getElementById('air-cap'),bx=e?e.getBoundingClientRect():null;return {act:T[3],btn:T[2],seen:!!(bx&&bx.top>=0&&bx.bottom<=innerHeight&&bx.height>0),hl:!!(e&&e.classList.contains('hl')),tab};}""")
        CK(r and r['act'] == 'go' and r['seen'] and r['hl'] and r['tab'] == 'plant', 'денег нет — кнопка «К ангарам» ведёт к кнопкам ангаров и подсвечивает их: ' + str(r))
        pg.screenshot(path=out + 'hangar.png')
    else:
        CK(False, 'в сохранении «Форд, 1957» нет авиацеха — проверить совет об ангарах не на чем')
    CK(not errs, 'ошибок страницы нет' + ('' if not errs else ': ' + errs[0]))
    b.close()
print(('ОШИБКИ' if bad else 'OK') + ': %d из %d' % (ok, ok + bad))
sys.exit(1 if bad else 0)
