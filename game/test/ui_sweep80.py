# 0.80, раздел 2 и 8.37 (п. 5): обход всех разделов В БРАУЗЕРЕ — на каждом сохранении автора и каждом сценарии.
# В браузере, а не только в node: отсутствующий элемент здесь даёт null, а в node — пустой объект.
#   python3 game/test/ui_sweep80.py                — все сохранения и сценарии, без ходов
#   ONLY=ford-1957 MONTHS=2 python3 …              — одно сохранение и два месяца хода
# Что проверяется на каждом: пять вкладок настоящим нажатием (вкладка подсвечена, вид построен), все пункты быстрого перехода,
# «Рынок» для «Мира» и каждой страны, карточки моделей, шапка и кнопка хода. Журнал ошибок страницы должен быть пуст.
from playwright.sync_api import sync_playwright
from _paths import ROOT, GAME_URL, OUT, SAVES
import os, sys, json, glob
ONLY = [x for x in os.environ.get('ONLY', '').split(',') if x]
MONTHS = int(os.environ.get('MONTHS', '0'))
out = OUT('ui_sweep80')
packs = [('сохранение', os.path.basename(f)[:-4], open(f, encoding='utf-8').read().strip()) for f in sorted(glob.glob(os.path.join(SAVES, '*.txt')))]
packs += [('сценарий', 'scen-' + os.path.basename(f)[:-3], None) for f in sorted(glob.glob(os.path.join(ROOT, 'docs', 'scen', '*.js')))]
packs = [p for p in packs if not ONLY or any(o in p[1] for o in ONLY)]
SWEEP = r"""
async ([kind,id,code,months])=>{
  const errs=[];let where='';
  const note=(what,e)=>errs.push(where+' · '+what+': '+((e&&e.message)||e)+' @ '+(((e&&e.stack)||'').split('\n').slice(1,4).map(x=>x.trim().replace(/^at /,'').replace(/\s*\(.*$/,'')).join(' ← ')));
  const open=(what,fn)=>{try{fn();}catch(e){note(what,e);}};
  if(kind==='сценарий'){const sid=id.slice(5);if(!(window.SCEN_DATA&&window.SCEN_DATA[sid])){await new Promise((ok,no)=>{const t=document.createElement('script');t.src='scen/'+sid+'.js';t.onload=ok;t.onerror=()=>no(new Error('нет файла сценария'));document.head.appendChild(t);});}
    G=migrate(JSON.parse(JSON.stringify(window.SCEN_DATA[sid])));}
  else{const ok=await loadCode(code);if(!ok)return {load:false,errs:['код не загрузился']};}
  const s=G;if(typeof closeSheet==='function'){try{closeSheet();}catch(_){}}
  const date=()=>G.y+'-'+String(G.m+1).padStart(2,'0');
  const view=()=>document.getElementById('view');
  function sweep(){
    const lines=typeof airSwitchOn==='function'&&airSwitchOn(s)?['car','air']:[null];
    for(const L of lines){if(L)uiLine=L;
      for(const t of ['plant','models','market','race','log']){const b=document.querySelector('.tab[data-t="'+t+'"]');if(b&&b.hidden)continue;/* у гонщика «Рынка» нет */
        try{view().innerHTML='';b.click();}catch(e){note('вкладка '+t,e);}
        const on=(document.querySelector('.tab.on')||{dataset:{}}).dataset.t,len=view().innerHTML.length;
        if(on!==t)note('вкладка '+t+(L?'/'+L:''),'нажата, а подсвечена «'+on+'»');
        if(len<200)note('вкладка '+t+(L?'/'+L:''),'вид не построен ('+len+' знаков)');
        if(/не открыл(ся|ась)/.test(view().innerHTML))note('вкладка '+t+(L?'/'+L:''),'на экране строка об ошибке: '+(view().innerText.match(/[^\n]*не открыл[^\n]*/)||[''])[0].slice(0,160));}}
    if(lines.length>1)uiLine='car';
    if(s.mode==='racer')return;
    for(const [t,,list] of JUMP60)for(const [k,nm,mk] of list)open('переход «'+nm+'»',()=>{view().innerHTML='';jumpTo(s,t,k,mk);if(view().innerHTML.length<200)throw new Error('вид не построен');const tw=(t==='plant'&&k==='fin'&&typeof vFin80==='function'&&s.mode!=='racer')?'fin':t;/* 0.80 (8.10): «Финансы» — своя вкладка */if(tab!==tw)throw new Error('вкладка '+tab+' вместо '+tw);});
    for(const c of ['world',s.country,...Object.keys(COUNTRIES).filter(c=>c!==s.country)])open('рынок '+c,()=>{view().innerHTML='';mk9Set(s,c);tab='market';render();if(view().innerHTML.length<200)throw new Error('вид не построен');});
    mk9Set(s,s.country);
    for(const m of (s.models||[]))open('карточка модели «'+m.name+'»',()=>{if(typeof modelSheetHTML==='function')modelSheetHTML(m,s);});
    open('шапка',()=>{const d=document.getElementById('date').innerText;if(!d.includes(String(s.y)))throw new Error('в шапке «'+d+'», а год '+s.y);});
    tab='plant';open('завод',()=>render());
  }
  where=id+' '+date();sweep();let done=0;
  const month=()=>{let g=0;const s=G;
    while(s.pending.length&&g++<40){const P=s.pending[0],K=(P.choices||[]).map(x=>x[1]),C=[K.find(x=>x==='rescueYes'),K.find(x=>/(No|Skip|skip|Ok|ok|no)$/.test(x)),K[K.length-1],K[0]];let moved=false;
      for(const k of C){if(!k)continue;try{resolve(k);}catch(e){note('событие',e);}if(s.pending[0]!==P){moved=true;break;}}if(!moved)s.pending.shift();}
    if(typeof closeSheet==='function')closeSheet();if(!s.over)step();};
  for(let i=0;i<months&&!G.over;i++){where=id+' '+date()+' ход';const t0=mi(G);
    try{for(let k=0;k<8&&mi(G)===t0&&!G.over;k++)month();}catch(e){note('ход',e);break;}
    if(mi(G)===t0){if(!G.over)note('ход','месяц не сменился');break;}
    where=id+' '+date();sweep();done++;}
  return {load:true,errs,date:date(),over:!!s.over,done,log:(typeof ERRLOG!=='undefined'&&ERRLOG.list?ERRLOG.list.length:null)};
}"""
ok = bad = 0
with sync_playwright() as p:
    b = p.chromium.launch(args=['--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--use-gl=angle', '--use-angle=swiftshader'])
    for kind, pid, code in packs:
        pg = b.new_page(viewport={'width': 412, 'height': 860}, device_scale_factor=1)
        perr = []
        pg.on('pageerror', lambda e: perr.append(str(e)[:300]))
        pg.add_init_script("localStorage.setItem('avt-audio',JSON.stringify({music:false,sfx:false,demo:false,gfx:'2d'}));localStorage.setItem('avt-film','9');localStorage.setItem('avt-tips3d','9')")
        pg.goto(GAME_URL); pg.wait_for_timeout(700)
        try:
            r = pg.evaluate(SWEEP, [kind, pid, code, MONTHS])
        except Exception as e:
            r = {'load': False, 'errs': ['обход упал: ' + str(e)[:300]]}
        errs = (r.get('errs') or []) + ['страница: ' + x for x in perr]
        uniq = sorted(set(x.split(' · ', 1)[-1] if ' · ' in x else x for x in errs))
        if errs:
            bad += 1
            print('  FAIL %-22s %-11s %s — ошибок %d, разных %d' % (pid, kind, r.get('date', '—'), len(errs), len(uniq)))
            for x in uniq[:8]:
                print('         ' + x[:330])
            try: pg.screenshot(path=out + pid + '.png')
            except Exception: pass
        else:
            ok += 1
            print('  ok   %-22s %-11s %s%s, месяцев %s' % (pid, kind, r.get('date'), ' (окончена)' if r.get('over') else '', r.get('done')))
        pg.close()
    b.close()
print(('ПРОВАЛ' if bad else 'OK') + ': обход в браузере, партий %d, с ошибками %d' % (ok + bad, bad))
sys.exit(1 if bad else 0)
