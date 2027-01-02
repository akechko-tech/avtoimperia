# 89.12: шины на экране — заявка фирмы и гонщика, выбор в боксах, «руковожу», таблица мест; 360×740 и раскрытый Fold 884×1104
#   python3 game/test/ui_tyres89.py [папка снимков]
import sys
from playwright.sync_api import sync_playwright
from _ui88 import T,ARGS
t=T('ui_tyres89')
START="""(y)=>{closeSheet();try{closePaper()}catch(_){}SCN_OFF=true;G.pending=[];G.mode='';const rc=RACES.find(r=>r.y===y&&r.t==='circuit'&&/monaco|itgp/.test(r.key));G.y=y;G.m=rc.m;const md=G.models[0]||aiCarMd(y);const a=aiCarMd(y);['e','g','c','k','w','b','t'].forEach(k=>{if(a[k])md[k]=a[k];});
  startRace({rc,mode:window.MD89||'drive',entries:[{drv:'me',md,prep:3,tyre:'mid',gear:0}]});R.loading=false;R.hold=false;if(R.film)try{filmSkip()}catch(_){};R.t=5;return rc.key;}"""
# прямоугольники кнопок шин и надписей: не пересекаются, на экране, не мельче 44 точек
GEO="""()=>{const r=e=>{const b=e.getBoundingClientRect();return [b.left,b.top,b.right,b.bottom]},vis=e=>e&&!e.hidden&&e.offsetParent&&e.textContent.trim(),q=document.getElementById('rTy89'),B=q?[...q.querySelectorAll('button')].map(r):[],X=[];
  for(const id of ['rMsg','rPit','rSvc','rBoard','rReset','rCap','rNote','rMap','rGrip']){const e=document.getElementById(id);if(id!=='rMap'&&!vis(e)||!e||e.hidden)continue;const a=r(e);if(a[2]-a[0]<2)continue;for(const b of B)if(a[0]<b[2]-1&&b[0]<a[2]-1&&a[1]<b[3]-1&&b[1]<a[3]-1){X.push(id);break;}}
  return {on:!!(q&&!q.hidden),n:B.length,small:B.filter(b=>b[2]-b[0]<43.5||b[3]-b[1]<43.5).length,out:B.filter(b=>b[0]<0||b[2]>innerWidth+.5||b[3]>innerHeight).length,x:X,pit:(document.getElementById('rPit')||{}).textContent,msg:document.getElementById('rMsg').textContent};}"""
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=ARGS)
    for w,h in ((360,740),(884,1104)):
        pg=t.page(b,w,'duryea-1908-10',h);nm=str(w);js=pg.evaluate
        # заявка фирмы: 1908 год
        js("()=>{const rc=RACES.find(r=>r.y===1908&&r.t==='circuit'&&raceCarsFor(G,r).length);RS=null;openRaceSetup(rc.key);const e=document.querySelector('.fc89');if(e)e.scrollIntoView({block:'start'});}");t.shot(pg,nm+'-zayavka-1908')
        x=js("()=>[document.querySelector('.fc89')&&document.querySelector('.fc89').textContent,[...document.querySelectorAll('.ty89 .chip')].map(e=>e.dataset.v).join(),(document.querySelector('.ty89 .chip.on')||{dataset:{}}).dataset.v]")
        t.ck(x[0] and x[0].startswith('Сейчас') and x[1]=='soft,mid,hard,stud' and x[2]=='mid',f'{nm}: заявка 1908 {x}');t.taps(pg,nm+' заявка','.ty89 .chip')
        js("()=>document.querySelector('.ty89 .chip[data-v=stud]').click()");t.ck(js("()=>RS.entries[0].tyre")=='stud',nm+': выбраны с шипами')
        # заезд 1985: выбор в боксах
        js('()=>{closeSheet();RS=null}');k=js(START,1985);pg.wait_for_timeout(2500);js("()=>{try{if(R.film)filmSkip()}catch(_){}document.getElementById('raceScreen').classList.remove('filming');R.hold=false;if(R.t<1)R.t=1;R.wetK=1;R.rainK=.9;if(R.scn)R.scn.wxP=[[0,'overcast',.9,0]];}")
        js("()=>{const m=R.me;R.hold=true;R.cars.forEach(c=>c.wait=false);m.lap=0;m.autoPit=true;R.msg='ЗАЕЗД В БОКСЫ — НА АВТОПИЛОТЕ';R.msgT=3;R.t=Math.max(R.t,3);raceHUD()}");t.shot(pg,nm+'-podezd',500)
        g=js(GEO);t.ck(g['on'] and g['n']==5 and not g['small'] and not g['out'] and not g['x'],f'{nm}: кнопки при подъезде {g}')
        # в пит-лейне: машина на съезде, надписи пит-лейна
        js("()=>{const m=R.me,T=R.trk;m.pitRail=1;m.pS=PITL.sA+20;m.pLat=Math.abs(T.pit.lat);m.vx=12;pitHUD();rMsg('ЗАЕЗЖАЕМ В БОКСЫ',3);R.hold=true;raceHUD();}");pg.wait_for_timeout(200);t.shot(pg,nm+'-pitlane',300)
        g=js(GEO);t.ck(g['on'] and not g['x'],f'{nm}: в пит-лейне надписи открыты {g}')
        js("()=>document.querySelector('#rTy89 button[data-v=inter]').click()");t.ck(js("()=>R.me.tyNext89")=='inter',nm+': нажали — промежуточные')
        t.ck(js("()=>document.querySelectorAll('#rBoard .tyd89[style]').length")>=2,nm+': точки шин в таблице мест')
        js("()=>{const m=R.me;m.pitRail=2;raceHUD();}");t.ck(not js(GEO)['on'],nm+': у бокса кнопок нет')
        pg.close()
        # «руковожу»
        pg=t.page(b,w,'duryea-1908-10',h);js=pg.evaluate;js("()=>{window.MD89='manage'}");js(START,1985);pg.wait_for_timeout(2000);js("()=>{try{if(R.film)filmSkip()}catch(_){}document.getElementById('raceScreen').classList.remove('filming');R.hold=false;document.getElementById('rMgr').hidden=false;renderMgr()}");t.shot(pg,nm+'-rukovozhu',400)
        n=js("()=>[...document.querySelectorAll('#rMgr [data-ty89]')].map(e=>{const b=e.getBoundingClientRect();return [e.dataset.ty89,Math.round(b.width),Math.round(b.height),b.right<=innerWidth]})");t.ck(len(n)==6 and all(q[1]>=43 and q[2]>=43 and q[3] for q in n),f'{nm}: руковожу {n}')
        js("()=>document.querySelector('#rMgr [data-ty89=rain]').click()");t.ck(js("()=>R.follow.tyNext89")=='rain',nm+': приказ поставить дождевые');pg.close()
        # заявка гонщика 1937 и 1965
        pg=t.page(b,w,'',h);js=pg.evaluate
        for y,need in ((1937,'появятся в 1963-м'),(1965,'Дождевые')):
            js("(y)=>{try{closePaper()}catch(_){}closeSheet();G.pending=[];G.y=y;const rc=RACES.find(r=>r.y===y&&r.t==='circuit');G.m=rc.m;const md=aiCarMd(y);RRS={key:rc.key,works:'',prep:1,tyre:'mid',gear:0,mode:'drive'};G.racer.car={md,name:'Своя',prod:1,cond:100,pw:1,rel:1};racerRaceSheet();const e=document.querySelector('.fc89');if(e)e.scrollIntoView({block:'start'});}",y);t.shot(pg,f'{nm}-gonshchik-{y}');t.ck(need in js("()=>document.getElementById('sheetBody').innerText"),f'{nm}: заявка гонщика {y}: «{need}»')
        pg.close()
    b.close()
t.end()
