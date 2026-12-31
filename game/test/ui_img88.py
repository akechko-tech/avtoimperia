# 0.88 (88.4): свои изображения на телефоне — кадрирование, портрет в пяти местах и на голове, раскраска слоями, код на чистое устройство, фоторежим, альбом. python3 game/test/ui_img88.py [папка]
import sys;sys.path.insert(0,__file__.rsplit('/',1)[0])
from playwright.sync_api import sync_playwright
from _ui88 import *
t=T('ui_img88');ck=t.ck
with sync_playwright() as p:
    b=p.chromium.launch(args=ARGS)
    # ---------- гонщик, 360 точек ----------
    pg=t.page(b,360,'ms-1906-05');js=pg.evaluate;n0=js("()=>JSON.stringify(G).length")
    t.shot(pg,'1-bez-foto');ck(js("()=>!!document.querySelector('.av88b')"),'на карточке гонщика — кнопка «своё фото»')
    js(FACE);js("()=>{img88Got('me',FACE88);}");pg.wait_for_timeout(300);ck(js("()=>!!document.getElementById('crop88')"),'снимок 4000×3000 принят, лист кадрирования открыт')
    bx=pg.locator('#crop88').bounding_box();x0=js("()=>IMG88.crop.x");pg.mouse.move(bx['x']+bx['width']/2,bx['y']+bx['height']/2);pg.mouse.down();pg.mouse.move(bx['x']+bx['width']/2+40,bx['y']+bx['height']/2,steps=4);pg.mouse.up();ck(js("()=>IMG88.crop.x")!=x0,'снимок двигается пальцем')
    js("()=>{const C=IMG88.crop;C.z=2.1;C.x=C.cv.width/2;C.y=C.cv.height*.5;crop88Draw();}");t.shot(pg,'2-kadr');t.taps(pg,'кадрирование','#sheet button:not([data-act=close])');pg.locator('[data-act=crop88ok]').click();pg.wait_for_timeout(600)
    d=js("()=>[JSON.stringify(G).length,G.pics88.me.t.length]");ck(d[0]-n0<=8192,f'сохранение выросло на {d[0]-n0} знаков (рамка 8192)');ck(d[1]<=6208,f'маленькая копия {d[1]}')
    ck(js("()=>!!document.querySelector('.av88b img')"),'портрет на карточке гонщика');js("()=>scrollTo(0,0)");t.shot(pg,'3-kartochka')
    js("()=>ACT.lic88()");ck(js("()=>!!document.querySelector('#sheet img[src^=\"data:\"],#sheet img[src^=\"blob:\"]')"),'портрет в лицензии');t.shot(pg,'4-licenziya');t.taps(pg,'лицензия','#sheet button.btn')
    js("()=>{closeSheet();const rc=RACES.find(r=>r.y===1906&&r.m>=5);showPaper(racerPaper(G,rc,[{you:1,pos:1,fin:100},{pos:2,fin:110,drv:'X'}],{fin:100,label:'M',works:'Clément-Bayard'},1,true));}");ck(js("()=>!!document.querySelector('.me88p img')"),'портрет в газете о победе');t.shot(pg,'5-gazeta')
    js("()=>{closePaper();fameAdd({company:'Проба',name:'MS',title:'Чемпион',place:1,country:'fr',diff:'normal',from:1900,year:1906,score:9e9});openFame();}");ck(js("()=>document.querySelectorAll('#sheet .av88').length>0"),'портрет в зале славы');t.shot(pg,'6-slava')
    r=js("()=>{closeSheet();if(!G.racer.car)racerBuy(0);G.pending=[];const m0=G.m,y0=G.y,rc=RACES.find(r=>{if(r.y<1906||r.y>1908||r.y===1906&&r.m<m0||r.moto||!racerPrivOk(r))return false;G.y=r.y;G.m=r.m;return racerStatus(r,G)[2]});G.y=rc.y;G.m=rc.m;racerOpenRace(rc.key);window.RCK=rc.key;const e=document.querySelector('#sheet .me88row .av88');e&&e.scrollIntoView({block:'center'});return !sheet.hidden&&e?1:0;}");ck(r>0,'портрет в строке «Вы за рулём»');t.shot(pg,'7-zayavka')
    # раскраска: 12 слоёв на борт, правкой на экране
    js("()=>{closeSheet();ACT.liv88({k:'me'});ACT.l88c({k:'c1',v:'#1d4d35'});ACT.l88c({k:'c2',v:'#f2c81e'});ACT.l88t({k:'two'});ACT.l88t({k:'nose'});ACT.l88t({k:'mkT'});ACT.l88t({k:'mkS'});document.getElementById('nm88').value='Комета';ACT.l88n();ACT.mk88({k:'me'});ACT.m88({k:'f',v:'shield'});ACT.m88({k:'g',v:'swallow'});ACT.m88({k:'c1',v:'#b3171a'});}");t.shot(pg,'8-znak');t.taps(pg,'знак','#sheet button.btn,#sheet .t44')
    js("()=>{ACT.liv88({k:'me'});}");t.shot(pg,'9-raskraska',1500);t.taps(pg,'раскраска','#sheet button.btn,#sheet .t44')
    js("()=>{ACT.ed88({k:'me'});for(let i=0;i<9;i++){ACT.e88new({v:['shp','line','band'][i%3]});}}");t.shot(pg,'10-sloi',1500);t.taps(pg,'слои','#sheet button.btn,#sheet .t44')
    q=js("()=>{const L=LIVED88.Q.L;return [L.length,L.filter(l=>l.s==='S'||l.s==='A').length];}");ck(q[1]>=6,f'слоёв {q}')
    js("()=>{ACT.e88ok({});const Q=liv88Get(G,'me');while(Q.L.filter(l=>l.s==='S').length<12)Q.L.push({t:'line',s:'S',x:.5,y:.1+.06*Q.L.length%.8,w:.02,h:.02,c:'#f4f3ee'});save();}")
    ck(js("()=>JSON.stringify(G.liv88.me).length<=4096"),'раскраска — не больше 4 КБ')
    js("()=>{ACT.sh88({k:'me'});ACT.sh88put({});ACT.sh88code({i:0});}");code=js("()=>document.getElementById('sh88out').value");ck(code.startswith('AVL1:'),'код раскраски');t.shot(pg,'11-kod')
    # заезд: лицо и раскраска
    js("()=>{closeSheet();const rc=raceByKey(RCK);startRace({rc,mode:'drive',racer:1,entries:[{drv:'me',md:racerRaceMd(G,rc),prep:2,tyre:'soft',gear:0,works:''}]});}")
    pg.wait_for_function("()=>R&&R.cars&&R.cars.length",timeout=60000);v=js("()=>{const c=R.cars.find(c=>c.you);return [c.spec3.drv,(c.spec3.liv88||[]).length,G.pics88.me.k];}");ck(str(v[0])=='me88'+v[2],f'на голове в заезде — своё лицо: {v}');ck(v[1]>=12,f'в заезде {v[1]} слоёв')
    pg.wait_for_timeout(8000);js("()=>{try{if(R.film)filmEnd();}catch(e){}document.getElementById('rTips').hidden=true;R.hold=false;}");pg.wait_for_timeout(2500);gl=js("()=>!!R.gl")
    if gl:
        js("()=>{photo88Race();PH88.film='color';photo88Ui();}");t.shot(pg,'12-fotorezhim',4000);js("()=>photo88Shot()");pg.wait_for_timeout(6000);js("()=>photo88End()");ck(js("()=>G.liv88.alb.length===1"),'снимок фоторежима — в альбоме')
    else:print('  (трёхмерного вида нет — фоторежим заезда не проверен)')
    js("()=>{R.cars.forEach((c,i)=>{c.fin=100+(c.you?0:i+1);c.prog=1e9;});finishRace(false);}");pg.wait_for_timeout(1500);js("()=>{try{closePaper()}catch(e){}closeSheet();}")
    # фото студии и на газету
    js("()=>ACT.ph88go({k:'me'})");t.shot(pg,'13-studiya',2500);js("()=>ACT.ph88({k:'shot'})");pg.wait_for_timeout(1500);n=js("()=>G.liv88.alb.length");ck(n>=1,f'в альбоме {n}')
    js("()=>alb88Sheet()");t.shot(pg,'14-albom',1500);ck(js("()=>[...document.querySelectorAll('#sheet img')].some(i=>i.naturalWidth>100)"),'снимок в альбоме виден')
    r=js("()=>{const id=G.liv88.alb[G.liv88.alb.length-1].id;ACT.ph88paper({k:id,i:String(G.papers.length-1)});return id;}");pg.wait_for_timeout(1800);ck(js("()=>[...document.querySelectorAll('.p-fig img')].some(i=>i.src.startsWith('data:')||i.src.startsWith('blob:'))"),'снимок на газете');t.shot(pg,'15-gazeta-snimok')
    big=js("()=>JSON.stringify(G).length");ck(big-n0<60000,f'после всего партия выросла на {big-n0}')
    # портрет пилота заменён и возвращён
    r=js("""()=>{try{closePaper()}catch(e){}closeSheet();const c=mkCanvas(400,500);c.getContext('2d').fillRect(0,0,400,500);const d=DRIVERS.find(x=>DRIVER_WIKI[x.id])||DRIVERS[0],a=drvPhoto(d);img88Set('drv:'+d.id,c.toDataURL('image/jpeg',.8),'data:image/jpeg;base64,AAAA');const m=drvPhoto(d);const inSave=JSON.stringify(G).includes('drv:'+d.id);img88Clear('drv:'+d.id);return [a!==m&&/own88/.test(m),drvPhoto(d)===a,inSave];}""");ck(r[0] and r[1],f'портрет пилота заменён и возвращён: {r}');ck(not r[2],'чужие портреты — на устройстве, не в партии')
    full=js("()=>codeOfText(JSON.stringify(G))");cut=js("()=>codeOfText(pics88Strip(JSON.stringify(G)))");ck(len(cut)<len(full),f'код без фото короче: {len(cut)} и {len(full)}')
    ck(js("async c=>!/data:image/.test(await code88Text(c))",cut),'в коде без фото картинок нет')
    er=js("()=>ERRLOG.list.map(x=>x.msg).concat(ERRLOG.quiet.map(q=>q.msg+' '+q.st)).filter(x=>/data:image|88\\(|88\\./.test(x)).slice(0,4)");ck(not er,f'в журнале ошибок чисто: {str(er)[:400]}')
    # ---------- чистое устройство, 412 точек ----------
    p2=t.page(b,412,None);j2=p2.evaluate;txt=j2("c=>code88Text(c)",full);t.load(p2,txt);ck(j2("()=>IMG88.mem.size>=0&&!!document.querySelector('.av88b img')"),'код с фото: на чистом устройстве виден портрет');t.shot(p2,'16-chistoe')
    p2.wait_for_timeout(600);ck(j2("()=>IMG88.faceK===('me88'+G.pics88.me.k)"),'лицо собрано из маленькой копии')
    t.load(p2,j2("c=>code88Text(c)",cut));ck(j2("()=>!document.querySelector('.av88b img')&&!!document.querySelector('.av88b')"),'код без фото: рисунок, ничего не сломано')
    q=j2("""c=>{const q=liv88FromCode(G,c);G.liv88={};const Q=liv88Get(G,'me');Object.assign(Q,q,{on:1});G.racer.car={md:aiCarMd(1925,''),name:'Другая',cond:100};const S=modelSpec(G.racer.car.md,2,1925,{num:4});tab='models';render();document.getElementById('sec-look88-me').scrollIntoView({block:'start'});return [(S.liv88||[]).length,S.color];}""",code);ck(q[0]>=12 and q[1]=='#1d4d35',f'раскраска по коду на другой машине: {q}');t.shot(p2,'17-drugaya',2500)
    # фирма: «О нём», «Вы за рулём»
    t.load(p2,raw('duryea-1908-10'));j2(FACE);j2("()=>{img88Got('me',FACE88);const C=IMG88.crop;C.z=2.1;C.x=C.cv.width/2;C.y=C.cv.height*.5;crop88Done();}");p2.wait_for_timeout(500);j2("()=>openFounder()");ck(j2("()=>!!document.querySelector('#sheet .ph-oval img[src^=\"data:\"],#sheet .ph-oval img[src^=\"blob:\"],#sheet .lic81-mono img[src^=\"data:\"],#sheet .lic81-mono img[src^=\"blob:\"]')"),'портрет в «О нём» на «Заводе»');t.shot(p2,'18-o-nyom')
    r=j2("()=>{closeSheet();openRaceSetup(RACES.find(r=>r.y===1908&&r.m>=9&&!r.moto).key);return document.querySelectorAll('#sheet .av88').length;}");ck(r>0,'фирма: портрет в «Вы за рулём»');j2("()=>{const e=document.querySelector('#sheet .av88');e&&e.scrollIntoView({block:'center'});}");t.shot(p2,'19-za-rulyom')
    b.close()
t.end()
