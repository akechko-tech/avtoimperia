# 0.83 (83.40 п. 8): число на кнопке равно тому, что ушло из кассы. python3 game/test/money83.py
# Обходит вкладки на сохранениях автора, жмёт каждую видимую кнопку с суммой (одну на действие и вид), сравнивает с изменением кассы.
from playwright.sync_api import sync_playwright
from _paths import GAME_URL, save_code
import sys
SAVES = ['ford-1957-06', 'ford-1970-03', 'lamborghini-1980-04', 'volvo-1931-12']
JS = r"""async ([tabs])=>{const out=[];const base=JSON.stringify(G),num=t=>{const m=/(?:^|[^\d])([−-]|\+)?\s?\$([\d\s\u00a0\u202f]+)(?:[,.](\d+))?\s*(млрд|млн|тыс)?/.exec(t);if(!m)return null;let v=+m[2].replace(/[^\d]/g,'');if(m[3])v+=+('0.'+m[3]);v*={'млрд':1e9,'млн':1e6,'тыс':1e3}[m[4]]||1;return {v,sg:m[1]||'',ap:!!m[4]||/≈/.test(t)};};
 const back=()=>{G=JSON.parse(base);G.pending=[];closeSheet();if(typeof closePaper==='function')closePaper();};const seen=new Set();
 for(const t of tabs){back();tab=t;render();document.querySelectorAll('details').forEach(d=>d.open=true);
  const B=[...document.querySelectorAll('.wrap button[data-act]')].filter(b=>!b.disabled&&/\$/.test(b.innerText)&&!b.dataset.cr);
  for(const b0 of B){const key=b0.dataset.act+'|'+(b0.dataset.k||'').split(':')[0]+'|'+b0.innerText.replace(/[\d\s\u00a0\u202f,.$«»]+/g,'').slice(0,24);if(seen.has(key))continue;seen.add(key);const T=b0.innerText.replace(/\s+/g,' '),q=num(T);if(!q)continue;
   back();tab=t;render();const D={...b0.dataset};const c0=G.cash,l0=G.loan||0;let err='';try{const f=ACT[D.act];if(!f)continue;const r=f(D);if(r&&r.then)await Promise.race([r,new Promise(z=>setTimeout(z,300))]);}catch(e){err=String(e).slice(0,80);}
   const d=(G.cash-c0)-((G.loan||0)-l0),sheet=!document.getElementById('sheetWrap')?.hidden&&document.querySelector('#sheetBody')?.innerText.length>0;out.push([t,D.act,T.slice(0,70),q.v,q.ap,Math.round(d),err,sheet]);}}
 back();return out;}"""
bad = []; ok = 0; wait = 0
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={'width': 390, 'height': 844})
    pg.add_init_script("localStorage.setItem('avt-audio',JSON.stringify({music:false,sfx:false,demo:false,gfx:'2d'}));localStorage.setItem('avt-film','9')"); pg.goto(GAME_URL); pg.wait_for_timeout(700)
    for s in SAVES:
        pg.evaluate("async c=>{await loadCode(c);closeSheet();hideMainMenu();G.pending=[];render();}", save_code(s))
        for t, act, txt, v, ap, d, err, sheet in pg.evaluate(JS, [['plant', 'models', 'fin', 'market', 'race', 'kb', 'air', 'emp', 'rd', 'world']]):
            if err: bad.append((s, t, act, txt, 'ошибка ' + err)); continue
            if d == 0: wait += 1; continue   # открылось окно с подробностями или действие без оплаты сейчас
            tol = max(1, v * (0.06 if ap else 0.0005))
            if abs(abs(d) - v) <= tol: ok += 1
            else: bad.append((s, t, act, txt, 'касса %+d' % d))
    b.close()
for x in bad: print('  FAIL', *x)
print('money83: ok %d, без оплаты сразу %d, расхождений: %d' % (ok, wait, len(bad))); sys.exit(1 if bad else 0)
