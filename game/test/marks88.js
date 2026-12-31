// 0.88 (88.2): отличия — у каждой записи источник, соперники по годам, правила эпохи, шлемы, самолёты, шильдик
require('./_sv83.js');
require('./harness.js')(`{${PRE83}
try{
 CK(MARKS88.length>=40,'записей: '+MARKS88.length);
 const col=/^(#[0-9a-f]{6})?$/i;for(const r of MARKS88){const n=r[0]+' '+r[1];CK(typeof r[4]==='string'&&r[4].length>10&&/[.]$/.test(r[4]),n+': пояснение предложением');CK(/^https?:\\/\\/[\\w.-]+\\.[a-z]{2,}\\//.test(r[5]||''),n+': источник');CK(r[1]<=r[2]&&r[1]>=1894,n+': годы');const q=mark88Parse(r[3]);CK(col.test(q.c1||'')&&(q.c1||q.L.length),n+': раскраска читается');q.L.forEach(l=>CK(LIV88_T[l.t]&&/^#[0-9a-f]{6}$/i.test(l.c),n+': слой '+l.t));}
 HELM88.forEach(h=>CK(/^https?:/.test(h[4]||'')&&/^#/.test(h[1])&&/^#/.test(h[2]),'шлем '+h[0]+': источник'));PLANES88.forEach(p=>CK(/^https?:/.test(p[4]||''),'самолёт '+p[0]+': источник'));
 // не меньше трёх соперников со своим отличием
 const field=(y,re,must)=>{SEED(y);racerNew('custom','uk',y,'Тест','normal');G.pending=[];let best=0,who='',rn='';for(const rc of RACES.filter(r=>r.y===y&&!r.moto&&!r.air&&r.t!=='rally'&&re.test(r.name+r.key))){G.y=y;G.m=rc.m;let L=[];try{L=raceField(rc,G,1,[]);}catch(e){continue;}const H=L.filter(e=>mark88Of(rc.y,rc.m,e.priv?'':e.name,e.drvId,e.drvName||e.drv,rc));if(H.length>best){best=H.length;who=H.map(e=>e.name).join(', ');rn=rc.name;}}CK(best>=3,y+': '+rn+' — с отличием '+best+' ('+who+')');};
 field(1906,/Гран|Вандербильт|Тарга|gp/i);field(1937,/./);field(1955,/./);field(1967,/./);field(1975,/./);
 // ралли после 1914 года — без цветов команд Гран-при
 {const c={spec3:{key:'k',color:'#111111'},name:'Mercedes-Benz',cls:''};mark88Car(c,{t:'rally',y:1955,m:0});CK(c.spec3.color==='#111111','в ралли 1955 года машина обычная');const d={spec3:{key:'k',color:'#111111'},name:'Mercedes-Benz',cls:''};mark88Car(d,{t:'gp',y:1955,m:5});CK(d.spec3.color!=='#111111'&&d.mk88!==undefined,'в Гран-при — цвет команды');}
 {const i='shaw',o=RACES.find(r=>r.y===1937&&r.t==='oval'),l=RACES.find(r=>r.y===1937&&/lemans/.test(r.key));CK(o&&mark88Of(1937,o.m,'',i,'',o)&&!(l&&mark88Of(1937,l.m,'',i,'',l)),'имя машины «Индианаполиса» — только на овале');}
 // правила эпохи: в Гран-при до 1968 года — цвет страны, имя и знак остаются, спонсор — нет
 LOAD('ms-1906-05');const Q=liv88Get(G,'me');Object.assign(Q,{c1:'#ff00ff',on:1,mk:{f:'circle',g:'star',c1:'#f4f3ee',c2:'#17171a'},L:[{t:'txt',s:'S',x:.5,y:.6,h:.2,c:'#ffffff',v:'Комета'},{t:'mark',s:'T',x:.7,y:.5,h:.4},{t:'txt',s:'S',x:.3,y:.3,h:.2,c:'#ffffff',v:'Масло',spon:1}]});
 const U=liv88Use(Q,Q.mk,{nat:'#24479c',nospon:1});CK(U.c1==='#24479c'&&U.L.length===2&&U.L[1].m.g==='star','цвет страны, имя и знак на месте, спонсора нет');
 const gp=RACES.find(r=>r.y===1955&&gp88(r)),X1=G.racer.nat;G.y=1955;const A=gp&&liv88Own(G,gp);CK(A&&A.c1!=='#ff00ff','Гран-при 1955 — в цвете страны: '+(A&&A.c1)+' '+X1);G.y=1970;const g70=RACES.find(r=>r.y===1970&&gp88(r)),B=liv88Own(G,g70);CK(B&&B.c1==='#ff00ff','Гран-при 1970 — в своём цвете');
 // в сохранении — только описание знака
 CK(JSON.stringify(mark88Me(G)).length<1024,'знак меньше 1 КБ');
 // шильдик на серийной модели фирмы
 LOAD('ford-1957-06');liv88St(G).badge={f:'shield',g:'mono',t:'Ф',c1:'#24479c',c2:'#f4f3ee'};const m0=G.models.find(m=>!isTruck(m)),S1=modelSpec(m0,0,G.y,{country:'us'});CK(!!S1.badge88,'у серийной модели есть шильдик');CK(!modelSpec(aiCarMd(1957,'X'),0,1957,{}).badge88,'у чужой машины нашего шильдика нет');
 // самолёт: знак и номер на фюзеляже, цвет лётчика
 {const md=frFoeFor(G,{k:'patrol'},'fight',1917),k0=air3dKey(md,1917,'fr');CK(air3dKey(Object.assign({},md,{mk88:{m:Q.mk||mark88Co(G),num:7}}),1917,'fr')!==k0,'самолёт со знаком — своя модель в запасе');}
 // ас в бою: у Удета в 1918 году — белые буквы LO
 {LOAD('duryea-1908-10');G.y=1918;G.m=7;const md=frFoeFor(G,{k:'patrol'},'fight',1918.6),k0={on:FL.on,mi:FL.mi,me:FL.me};FL.on=true;FL.me=null;FL.mi={rivals:[],foes:[{ace:true,c:'de',md}]};const q=air88Mk(md),o=air88Mk(Object.assign({},md));Object.assign(FL,k0);CK(q&&q.m&&q.m.t==='LO'&&q.m.c2==='#f4f3ee','самолёт Удета — с буквами LO: '+JSON.stringify(q));CK(!o,'рядовой самолёт — без личного знака');}
 DISC85='air';racerNew('custom','fr',1912,'Тест','normal');G.pending=[];liv88Get(G,'me').ac='#1f3f7a';const ev=evs85(G,1912)[0];CK(md85(G,ev).paint==='#1f3f7a','самолёт лётчика — в его цвете');CK(/sec-air88/.test(vRxMe(G))&&/av88b/.test(vRxMe(G)),'у лётчика — карточка самолёта и кнопка портрета');
 CK(migrate(JSON.parse(JSON.stringify(G))).liv88.me.ac==='#1f3f7a','цвет самолёта переживает загрузку');DISC85='car';
}catch(e){CK(false,'ошибка: '+(e&&e.stack||e));}
END('marks88');}`);
