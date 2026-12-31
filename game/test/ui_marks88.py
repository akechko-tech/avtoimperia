# 0.88 (88.2): отличия на телефоне — знак в 3D, на модели, на воротах, в таблице; соперники по годам; мотоцикл и самолёт. python3 game/test/ui_marks88.py [папка]
import sys;sys.path.insert(0,__file__.rsplit('/',1)[0])
from playwright.sync_api import sync_playwright
from _ui88 import *
t=T('ui_marks88');ck=t.ck
MK="{f:'shield',g:'swallow',c1:'#b3171a',c2:'#f4f3ee'}"
# доля точек, что отличаются у двух картинок
DIFF="""window.dif88=(a,b)=>{const w=Math.min(a.width,b.width),h=Math.min(a.height,b.height),A=a.getContext('2d').getImageData(0,0,w,h).data,B=b.getContext('2d').getImageData(0,0,w,h).data;let n=0;for(let i=0;i<A.length;i+=4)if(Math.abs(A[i]-B[i])+Math.abs(A[i+1]-B[i+1])+Math.abs(A[i+2]-B[i+2])>60)n++;return n/(w*h);};1"""
with sync_playwright() as p:
    b=p.chromium.launch(args=ARGS)
    # ---------- гонщик, 360 ----------
    pg=t.page(b,360,'ms-1906-05');js=pg.evaluate;js(DIFF)
    js("()=>{const Q=liv88Get(G,'me');Object.assign(Q,{c1:'#1d4d35',on:1,mk:%s,L:[{t:'mark',s:'T',x:.76,y:.5,h:.5,au:1,q:'mkT'},{t:'mark',s:'S',x:.7,y:.6,h:.42,au:1,q:'mkS'}]});if(!G.racer.car)racerBuy(0);G.pending=[];save();render();}"%MK)
    # знак виден на капоте и бортах при любой машине эпохи
    r=js("""()=>[1906,1914,1937,1955,1967,1975].map(y=>{const md=aiCarMd(y,'');const k=o=>stuRender(Object.assign(modelSpec(Object.assign({},md,{liv88:{c1:'#1d4d35',L:o,big:1}}),2,y,{num:7})),{w:420,crew:true,yaw:1.0,pitch:.45});const m=%s,a=k([]),t1=k([{t:'mark',s:'T',x:.76,y:.5,h:.5,au:1,m}]),s1=k([{t:'mark',s:'S',x:.7,y:.6,h:.42,au:1,m}]);return [y,+(dif88(a,t1)*1e4).toFixed(1),+(dif88(a,s1)*1e4).toFixed(1)];})"""%MK)
    for y,a,c in r:ck(a>3 and c>3,f'{y}: знак на капоте {a}, на бортах {c} (точек на 10 000)')
    print('  знак в точках на 10 000 (капот, борт):',r)
    js("()=>{tab='models';render();document.getElementById('sec-look88-me').scrollIntoView({block:'start'});}");t.shot(pg,'1-mashina',2000)
    # соперники: поле истории
    f=js("""()=>{const o=[];for(const y of [1906,1937,1955,1967,1975]){let best=0,H=null,nm='',rk=null;G.y=y;for(const rc of RACES.filter(r=>r.y===y&&!r.moto&&!r.air&&r.t!=='rally')){G.m=rc.m;let L=[];try{L=raceField(rc,G,1,[]);}catch(e){continue;}const h=L.filter(e=>mark88Of(rc.y,rc.m,e.priv?'':e.name,e.drvId,e.drvName||e.drv,rc));if(h.length>best){best=h.length;H=h;nm=rc.name;rk=rc;}}
      const w=document.createElement('div');w.className='f88';if(H)H.slice(0,4).forEach(e=>{const M=mark88Of(y,rk.m,e.priv?'':e.name,e.drvId,e.drvName||e.drv,rk),S=modelSpec(e.md||aiCarMd(y,e.name),2,y,{num:5});if(M.q.c1)S.color=M.q.c1;S.liv88=M.q.L;S.liv88b=1;S.key+='|t'+M.i;const im=stuRender(S,{w:340,crew:true,yaw:1.05,pitch:.3});im.style.cssText='width:170px;display:inline-block';w.appendChild(im);});o.push([y,nm,best]);(window.F88=window.F88||[]).push(w);}return o;}""")
    for y,nm,n in f:ck(n>=3,f'{y}: «{nm}» — соперников с отличием {n}')
    print('  соперники:',f)
    js("()=>{const d=document.createElement('div');d.id='fld88';d.style.cssText='position:fixed;inset:0;background:#b0a898;z-index:99;overflow:auto;color:#222';F88.forEach((w,i)=>{const h=document.createElement('div');h.textContent=[1906,1937,1955,1967,1975][i];d.append(h,w);});document.body.appendChild(d);}");t.shot(pg,'2-soperniki');js("()=>{document.getElementById('fld88').scrollTop=9999;}");t.shot(pg,'3-soperniki');js("()=>document.getElementById('fld88').remove()")
    # заезд и таблица результатов
    js("()=>{G.y=1906;G.pending=[];const m0=4,rc=RACES.find(r=>{if(r.y!==1906||r.m<m0||r.moto||!racerPrivOk(r))return false;G.m=r.m;return racerStatus(r,G)[2]});G.m=rc.m;window.RCK=rc.key;closeSheet();startRace({rc,mode:'drive',racer:1,entries:[{drv:'me',md:racerRaceMd(G,rc),prep:2,tyre:'soft',gear:0,works:''}]});}")
    pg.wait_for_function("()=>R&&R.cars&&R.cars.length",timeout=60000);ck(js("()=>(R.cars.find(c=>c.you).spec3.liv88||[]).filter(l=>l.t==='mark').length")==2,'в заезде у своей машины два знака')
    pg.wait_for_timeout(9000);js("()=>{try{if(R.film)filmEnd();}catch(e){}document.getElementById('rTips').hidden=true;R.hold=false;}");t.shot(pg,'4-zaezd',5000)
    js("()=>{R.cars.forEach((c,i)=>{c.fin=100+(c.you?0:i+1);c.prog=1e9;});finishRace(false);}");pg.wait_for_timeout(1500);js("()=>{try{closePaper()}catch(e){}}");pg.wait_for_timeout(300);ck(js("()=>document.querySelectorAll('#sheet tr.you .mk88').length>=1"),'знак в своей строке таблицы');pg.wait_for_timeout(6000);js("()=>{const e=document.querySelector('#sheet tr.you');e&&e.scrollIntoView({block:'center'});}");t.shot(pg,'5-tablica')
    # мотоцикл
    r=js("""()=>{closeSheet();G.liv88.me.L=[{t:'mark',s:'S',x:.6,y:.7,h:.3,au:1}];const o=[];const w=document.createElement('div');w.id='mt88';w.style.cssText='position:fixed;inset:0;background:#b0a898;z-index:99';document.body.appendChild(w);for(const y of [1907,1925,1950,1975]){const md=aiMotoMd(y);G.racer.car={md,name:'М',cond:100};const S=modelSpec(md,2,y,{num:7}),a=stuRender(S,{w:380,crew:false,yaw:1.35,pitch:.2}),N=Object.assign({},S,{liv88:[],key:S.key+'n'}),c=stuRender(N,{w:380,crew:false,yaw:1.35,pitch:.2});o.push([y,S.color,+(dif88(a,c)*1e4).toFixed(1)]);a.style.cssText='width:180px;display:inline-block';w.appendChild(a);}return o;}""")
    for y,c,d in r:ck(c=='#1d4d35' and d>1,f'мотоцикл {y}: цвет {c}, знак {d}')
    print('  мотоциклы:',r);t.shot(pg,'6-moto');js("()=>document.getElementById('mt88').remove()")
    er=js("()=>ERRLOG.list.map(x=>x.msg).concat(ERRLOG.quiet.map(q=>q.msg+' '+q.st)).filter(x=>/88\\w*\\(|88\\w* /.test(x)).slice(0,4)");ck(not er,f'тихие ошибки раздела: {str(er)[:400]}')
    # ---------- лётчик и фирма, 412 ----------
    p2=t.page(b,412,'ms-1906-05');j2=p2.evaluate;j2(DIFF)
    j2("()=>{DISC85='air';racerNew('custom','fr',1912,'Анри Дюваль','normal');racerIntro(G);G.pending=[];sign85(G,offers85(G,1912)[0],1);G.pending=[];liv88Get(G,'me').mk={f:'shield',g:'swallow',c1:'#f4f3ee',c2:'#b3171a'};try{closePaper()}catch(_){}closeSheet();tab='plant';render();}");j2("()=>document.getElementById('sec-air88').scrollIntoView({block:'center'})");p2.wait_for_timeout(500)
    p2.locator('[data-act=air88c][data-v="#1f3f7a"]').click();p2.wait_for_timeout(400);ck(j2("()=>G.liv88.me.ac==='#1f3f7a'"),'цвет самолёта выбран нажатием');j2("()=>document.getElementById('sec-air88').scrollIntoView({block:'center'})");t.shot(p2,'7-samolyot',1500)
    r=j2("""()=>[1912,1917,1930].map(y=>{const md=y===1912?md85(G,evs85(G,1912)[0]):Object.assign(frFoeFor(G,{k:'patrol'},'fight',y),{paint:'#b3171a'}),a=airShotCv82(md,y,'fr',{w:420,yaw:1.2}),c=airShotCv82(Object.assign({},md,{mk88:{m:mark88Me(G),num:7}}),y,'fr',{w:420,yaw:1.2});return [y,+(dif88(a,c)*1e4).toFixed(1)];})""")
    for y,d in r:ck(d>3,f'самолёт {y}: знак и номер {d}')
    print('  самолёты:',r)
    r=j2("()=>{const e=evs85(G,1912).find(e=>e.kind==='speed'&&!e.sea)||evs85(G,1912)[0];G.m=e.m;return flyCan()&&flyStart({kind:e.kind,md:md85(G,e),pil:pil85(G),ev:e});}")
    if r:
        p2.wait_for_function("()=>FL&&FL.meMesh",timeout=90000);ck(j2("()=>!!(air88Mk(FL.me.md)&&air88Mk(FL.me.md).m)&&!!AIR88ST.num"),'в полёте знак и номер на своём самолёте');p2.wait_for_timeout(2500);j2("()=>{document.getElementById('fHelpBox').hidden=true;}");t.shot(p2,'8-polyot',1500);j2("()=>{try{flyStop?flyStop():0}catch(e){}}")
    else:print('  (полёта в этом окружении нет)')
    p3=t.page(b,412,'duryea-1908-10');j3=p3.evaluate;j3(DIFF)
    j3("()=>{ACT.mk88({k:'co'});ACT.m88({k:'g',v:'comet'});ACT.m88({k:'c1',v:'#152650'});ACT.m88({k:'c2',v:'#f2c81e'});}");ck(j3("()=>!!document.querySelector('[data-act=m88b]')"),'у знака марки — кнопка «на серийные модели»');j3("()=>{ACT.m88b();closeSheet();}")
    r=j3("()=>{const m=G.models.find(x=>x.status==='prod'),S=modelSpec(m,0,G.y,{}),o={w:760,yaw:.2,pitch:.12},a=stuRender(S,o),N=Object.assign({},S,{badge88:null,key:S.key+'n'}),c=stuRender(N,o);window.BG88=a;const F1=carModel(S).F.length,F0=carModel(N).F.length;return [!!S.badge88,+(dif88(a,c)*1e4).toFixed(1),F1-F0];}");ck(r[0] and r[1]>1 and 0<r[2]<=200,f'шильдик на серийной модели: {r}');print('  шильдик:',r)
    j3("()=>{const d=document.createElement('div');d.id='bg88';d.style.cssText='position:fixed;inset:0;background:#b0a898;z-index:99;overflow:hidden';BG88.style.cssText='width:1100px;margin:60px 0 0 -340px;display:block';d.appendChild(BG88);document.body.appendChild(d);}");t.shot(p3,'9-shildik');j3("()=>document.getElementById('bg88').remove()")
    ck(j3("()=>!!plantState(G).mk88"),'знак марки — для ворот завода');j3("()=>{tab='plant';render();scrollTo(0,0);}");t.shot(p3,'10-zavod',7000)
    b.close()
t.end()
