# 0.83 (83.49): карточка модели — минимум сверху, внутри «Комплектация», «Финансы», «Рынок и продажи». python3 game/test/ui_mcard83.py [папка снимков]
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
    b = p.chromium.launch(); pg = b.new_page(viewport={'width': 360, 'height': 800}, device_scale_factor=2)
    er = []; pg.on('pageerror', lambda e: er.append(str(e)[:200]))
    pg.add_init_script("localStorage.setItem('avt-audio',JSON.stringify({music:false,sfx:false,demo:false,gfx:'2d'}));localStorage.setItem('avt-film','9')"); pg.goto(GAME_URL); pg.wait_for_timeout(700)
    def load(s): pg.evaluate("async c=>{await loadCode(c);closeSheet();hideMainMenu();G.pending=[];G.ui=G.ui||{};G.ui.f={};G.ui.sub={};for(const k in UIF)delete UIF[k];G.wseen=new Proxy({},{get:()=>1});tab='models';render();}", save_code(s)); pg.wait_for_timeout(300)
    for s in ('ford-1970-03', 'honda-1971-04', 'toyoda-1961-06', 'volvo-1931-12', 'lamborghini-1980-04'):
        load(s)
        r = pg.evaluate("""()=>{G.models.forEach(m=>setOpen('md'+m.id,false));render();const L=G.models.filter(m=>m.status==='prod');
          const F=L.map(m=>{const c=document.getElementById('mdc'+m.id);return c?{h:c.getBoundingClientRect().height,t:[...c.querySelectorAll('.q83>div')].map(e=>e.childNodes[0].textContent),pf:/\\d/.test((c.querySelector('.pf83 b')||{}).textContent||''),pr:c.querySelectorAll('.pr88').length===1,img:!!c.querySelector('.mthumb'),nm:c.innerText.includes(m.name),ex:c.querySelectorAll('.step,.fold-h').length,over:[...c.querySelectorAll('.q83 b')].some(e=>e.scrollWidth>e.clientWidth+1)}:null;});return {n:L.length,F,w:document.documentElement.scrollWidth,old:document.querySelectorAll('.mcard .pfc,.comp81').length};}""")
        F = [x for x in r['F'] if x]
        CK(F and all(x['t'] == ['Спрос', 'Продажи', 'Маржа'] and x['pr'] and x['pf'] and x['img'] and x['nm'] and x['ex'] == 0 for x in F), '%s: свёрнутая карточка — название, картинка, цена, спрос, продажи, маржа и больше ничего (%d)' % (s, len(F)))
        CK(max(x['h'] for x in F) < 265 and not any(x['over'] for x in F) and r['w'] <= 360 and r['old'] == 0, '%s: высота до %d точек, числа помещаются' % (s, max(x['h'] for x in F)))
        r = pg.evaluate("""()=>{const m=G.models.filter(x=>x.status==='prod').sort((a,b)=>b.lastSold-a.lastSold)[0];setOpen('md'+m.id,true);render();const c=document.getElementById('mdc'+m.id),a=[...c.querySelectorAll('.sec83>.fold-h')].map(e=>e.dataset.k),o=c.querySelectorAll('.nd83,.fin83,.mk83').length;
          for(const k of ['cfg83','fin83','mkt83'])setOpen(k,true);render();const d=document.getElementById('mdc'+m.id);const nd=[...d.querySelectorAll('.nd83')].map(e=>({p:e.querySelector('.nd83-h .num').textContent,w:e.querySelector('.cmp-bar i').style.width,sw:!!e.querySelector('[data-act=swap83]'),dv:!!e.querySelector('[data-act=mcDev83]')}));
          const f=priceFc(m,G,m.price),N=modelNet(m,G,f),mk=[...d.querySelectorAll('.mk83 tr')].slice(1).map(t=>t.innerText.split('\\t')),SB=Object.values(m.soldBy||{}).reduce((a,v)=>a+v,0);
          return {id:m.id,a,o,nd,net:d.querySelector('.fin83').innerText.includes(money(Math.abs(Math.round(N.net)))),mk:mk.length,cs:Object.values(m.soldBy||{}).filter(v=>v>0).length,err:/не открыл/.test(d.innerText),w:document.documentElement.scrollWidth};}""")
        CK(r['a'] == ['cfg83', 'fin83', 'mkt83'] and r['o'] == 0, '%s: внутри три раздела, все свёрнуты' % s)
        nd = r['nd']; CK(len(nd) >= 5 and all('%' in x['p'] or x['p'] == '—' for x in nd) and sum(x['sw'] for x in nd) >= 4 and sum(x['dv'] for x in nd) >= 4, '%s: узлы в процентах с «Заменить» и «Доработать»: %s' % (s, ', '.join(x['p'] for x in nd)))
        CK(r['net'] and r['mk'] >= max(1, r['cs']) and not r['err'] and r['w'] <= 360, '%s: нетто как в расчёте, рынков в таблице %d, без прокрутки вбок (%d)' % (s, r['mk'], r['w']))
        if out: pg.evaluate("id=>document.getElementById('mdc'+id).scrollIntoView()", r['id']); pg.wait_for_timeout(500); pg.locator('#mdc%d' % r['id']).is_visible() and pg.locator('#mdc%d' % r['id']).screenshot(path='%s/%s.png' % (out, s))
        for k in ('fin83x', 'mkt83x', 'look83'): pg.evaluate("k=>{setOpen(k,true);render();}", k)
        CK(not pg.evaluate("id=>/не открыл/.test(document.getElementById('mdc'+id).innerText)", r['id']) and pg.evaluate("()=>document.documentElement.scrollWidth") <= 360, '%s: «Подробнее» раскрываются' % s)
        t = pg.evaluate("id=>{const e=document.querySelector('#mdc'+id+' [data-act=mcDev83][data-k=e]');if(!e)return '—';e.click();const m=G.models.find(x=>x.id===id);const t=[ownDraft&&ownDraft.k,ownDraft&&(ownDraft.base===m.e),/Шаг 1/.test(sb.innerText)];closeSheet();return t;}", r['id'])
        CK(t[0] == 'e' and t[2], '%s: «Доработать» у мотора открывает КБ на этом моторе: %s' % (s, t))
    # завод по плану, модель в разработке и снятая
    for s in ('faw-1962-05',):
        load(s); r = pg.evaluate("()=>{const m=G.models.find(x=>x.status==='prod');setOpen('md'+m.id,true);['cfg83','fin83','mkt83'].forEach(k=>setOpen(k,true));render();const c=document.getElementById('mdc'+m.id);return [!!c.querySelector('.step'),/назначена государством/.test(c.innerText),/не открыл/.test(c.innerText)];}")
        CK(r == [False, True, False], 'завод по плану: цену не меняют, разделы работают %s' % r)
    load('ford-1970-03'); r = pg.evaluate("""()=>{const m=G.models.find(x=>x.status==='prod');const o=[];for(const st of ['dev','sale','off']){const k=m.status,d=m.devLeft;m.status=st;m.devLeft=5;setOpen('md'+m.id,true);setOpen('offmodels',true);let t='';try{t=mcard83(m,G,true);}catch(e){t='ошибка '+e;}o.push([st,/ошибка|undefined|NaN/.test(t),t.length>400]);m.status=k;m.devLeft=d;}return o;}""")
    CK(all(not x[1] and x[2] for x in r), 'в разработке, распродажа, снятая — карточка строится %s' % r)
    r = pg.evaluate("()=>{const m=G.models.find(x=>x.name==='Mustang');delete m.h83;delete m.t83;G.pending=[];const y=G.y,q=mi(G);for(let i=0;i<3&&mi(G)===q+i;i++){G.pending=[];step();}const s=Object.values((m.h83||{})[y]||{}).reduce((a,v)=>a+v,0);return [m.t83,s,Object.keys((m.h83||{})[y]||{}).length,ERRLOG.list.length];}")
    CK(r[0] and len(r[0]) >= 1 and sum(r[0]) == r[1] and r[2] >= 1, 'продажи по годам и странам копятся: %s' % r)
    CK(not er, 'без ошибок страницы %s' % er[:2]); b.close()
print(('FAILED %d' % bad) if bad else 'ok %d' % n); sys.exit(1 if bad else 0)
