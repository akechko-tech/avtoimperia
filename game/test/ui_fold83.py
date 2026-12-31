# 0.83 (83.11): «Модели», «Гонки», «Империя» — раскрыто то, где есть дело; остальное строкой. python3 game/test/ui_fold83.py
from playwright.sync_api import sync_playwright
from _paths import GAME_URL, save_code
import sys
bad = n = 0
def CK(ok, t):
    global bad, n
    n += 1; bad += (not ok); print(('  ok  ' if ok else '  FAIL ') + t)
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={'width': 390, 'height': 844})
    er = []; pg.on('pageerror', lambda e: er.append(str(e)[:200]))
    pg.add_init_script("localStorage.setItem('avt-audio',JSON.stringify({music:false,sfx:false,demo:false,gfx:'2d'}));localStorage.setItem('avt-film','9')"); pg.goto(GAME_URL); pg.wait_for_timeout(700)
    def load(s): pg.evaluate("async c=>{await loadCode(c);closeSheet();hideMainMenu();G.pending=[];G.ui=G.ui||{};G.ui.f={};G.ui.sub={};for(const k in UIF)delete UIF[k];G.wseen=new Proxy({},{get:()=>1});}", save_code(s)); pg.wait_for_timeout(200)
    for s in ('lamborghini-1980-04', 'ford-gt40-1966-05', 'ford-1957-06', 'faw-1962-05', 'volvo-1931-12'):
        load(s)
        H = pg.evaluate("""()=>{const o={};for(const t of ['models','race','log']){tab=t;render();const N=document.querySelectorAll('#subbar button').length||1;for(let i=0;i<N;i++){tab=t;render();const B=document.querySelectorAll('#subbar button')[i];const nm=t+' '+(B?B.textContent.trim():'');if(B)B.click();
          o[nm]=[+(document.documentElement.scrollHeight/844).toFixed(1),[...document.querySelectorAll('#view .sum83')].filter(x=>x.offsetParent&&/undefined|NaN|\\[object/.test(x.textContent)).length,document.documentElement.scrollWidth];}}return o;}""")
        lim = {k: (4.1 if k.startswith('log') else 4.5 if k.startswith('models') else 3.9) for k in H}   # 0.88 (88.5, слово автора): строка цены на виду у каждой модели — плюс полэкрана
        CK(all(v[0] <= lim[k] and v[1] == 0 and v[2] <= 390 for k, v in H.items()), '%s: %s' % (s, ' · '.join('%s %s' % (k, v[0]) for k, v in H.items())))
    load('lamborghini-1980-04')
    r = pg.evaluate("""()=>{G.ui.sub={race:'auto'};tab='race';render();const c=document.getElementById('fc-rcal'),vis=()=>[...c.querySelectorAll('.race-item[id^="rc-"]')].filter(x=>x.offsetParent),all=c.querySelectorAll('.race-item[id^="rc-"]').length;
      const V=vis().map(x=>x.id.slice(3)),own=V.filter(k=>raceCarsFor(G,raceByKey(k)).length).length,past=V.filter(k=>{const q=raceByKey(k);return (q.y-1895)*12+q.m<mi(G);}).length;
      const far=[...c.querySelectorAll('.rest83-b .race-item')].pop().id;ACT.go({t:'race',id:far});const e=document.getElementById(far);
      return {v:V.length,all,own,past,seen:!!(e&&e.offsetParent)};}""")
    CK(r['v'] == 3 and r['own'] == 3 and r['past'] == 0 and r['all'] > 20, 'календарь: на виду три ближайшие гонки, на которые есть машина (%s из %s)' % (r['v'], r['all']))
    CK(r['seen'], 'ссылка на дальнюю гонку раскрывает весь календарь')
    r = pg.evaluate("""()=>{tab='log';G.ui.sub={log:'emp'};render();const q=()=>document.getElementById('sec-trophies');const a=q().classList.contains('folded');q().querySelector('.f81-h').click();const b2=q().classList.contains('folded');render();const c=q().classList.contains('folded');step&&0;
      ACT.fold81all({v:'0'});const d=q().classList.contains('folded');ACT.tab({t:'log',sec:'sec-trophies'});const e=q().classList.contains('folded');jumpTo(G,'race','trophy');const t=document.getElementById('fc-trophy');return {a,b2,c,d,e,t:t.classList.contains('folded')};}""")
    CK(r['a'] and not r['b2'] and not r['c'], 'трофеи: сначала строкой; раскрыл — запомнилось')
    CK(r['d'] and not r['e'] and not r['t'], 'ссылка на свёрнутый раздел открывает его')
    r = pg.evaluate("""()=>{const o={};G.rdeal80=null;tab='race';G.ui.f={};for(const k in UIF)delete UIF[k];render();const x=document.getElementById('sec-rdeal80');o.no=x?x.classList.contains('folded'):null;
      const d=document.createElement('section');d.id='sec-rdeal80';d.innerHTML='<h2>x</h2><button class="btn sm primary">Да</button>';o.ask=fold83Def('k',d,'race');d.querySelector('button').disabled=true;o.off=fold83Def('k',d,'race');return o;}""")
    CK(r['no'] is not False and r['ask'] and not r['off'], 'карточка с ждущим ответом раскрывается сама')
    load('ford-1957-06')
    r = pg.evaluate("""()=>{tab='models';G.ui.sub={};render();const L=[...document.querySelectorAll('.mcard83')].filter(x=>x.closest('#view')),v=L.filter(x=>x.offsetParent);const h=[...L].find(x=>!x.offsetParent&&x.closest('.rest83-b')),id=h.id;const e=subGo(id);return {n:L.length,v:v.length,seen:!!document.getElementById(id).offsetParent,dev:v.some(x=>/Разработка/i.test(x.textContent))};}""")
    CK(r['n'] > 20 and r['v'] == 5 and r['seen'] and r['dev'], 'модели «Форда»: %s на виду из %s, новая — среди них; ссылка раскрывает остальные' % (r['v'], r['n']))
    CK(not er, 'ошибок страницы нет %s' % er[:2]); b.close()
print('ui_fold83: %d проверок, %s' % (n, 'всё сошлось' if not bad else 'ошибок %d' % bad)); sys.exit(1 if bad else 0)
