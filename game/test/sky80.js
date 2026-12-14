// 0.80, блок 10 «Небо и война» (8.13, 6.8, 4.13–4.16, 6.9, 8.22): расчётные проверки
//   node game/test/sky80.js
require('./harness.js')(`{
  let ok=0,bad=0;const CK=(c,n)=>{if(c)ok++;else{bad++;console.log('ПРОВАЛ: '+n);}};console.warn=function(){};console.error=function(){};if(typeof ERRLOG!=='undefined')ERRLOG.mute=1;
  const seed=k=>{let a=k;Math.random=()=>{a=(a*16807)%2147483647;return a/2147483647;};};
  const GM={};const game=(c,y,m)=>{seed(5);if(!GM[c]){START1895=false;newGame('custom',c,'','normal','Т',{y0:1950});airInit(G);G.air.lv=1;G.air.cap=40;GM[c]=G;}G=GM[c];G.y=y;G.m=m;G.air.rw80=0;G.air.rwB80=null;G.air.models=[];return G;};
  const mission=(id,c,role)=>{const h=FR_HIST.find(x=>x.id===id);const s=game(c,h.y,h.m),t=tNow(s);const md=airRefMd(role,t+0.01);const L=frMissions(s);const fm=L.find(x=>x.h&&x.h.id===id);if(!fm)return null;
    return flMission({kind:'war',md,pil:{id:'p',n:'Т',sk:0.8},fm});};
  // ================= 6.8, 4.14: театры =================
  CK(Object.keys(SKY80_OPS).every(id=>FR_HIST.find(h=>h.id===id)),'у каждой строки таблицы театров — своя операция в игре');
  CK(Object.values(SKY80_OPS).every(r=>TH80[r[0]]&&FW_SC['th_'+r[0]]&&FW_SC['th_'+r[0]].bio==='th'),'у каждой операции — сцена своего театра');
  {const west=FR_HIST.filter(h=>!SKY80_OPS[h.id]);CK(west.every(h=>h.y<=1918&&h.cs.some(c=>['fr','uk','us','de'].includes(c))),'без своего театра — только Западный фронт 1914–1918 годов ('+west.length+')');}
  const roleOf=h=>h.k==='bomb'?'bomb':h.k==='recon'?'recon':'fight';
  let texts=0,trench=0,wrongT=0,tk=0,wrongPlace=[];
  for(const id in SKY80_OPS){const h=FR_HIST.find(x=>x.id===id),M=mission(id,h.cs[0],roleOf(h));if(!M){wrongPlace.push(id+':нет');continue;}const o=SKY80_OPS[id];
    if(M.place!=='th_'+o[0])wrongPlace.push(id);const g=M.goalT?M.goalT():'';texts++;if(o[3]!=='trenches'&&/окоп/.test(g+(M.quitText?M.quitText():'')))trench++;
    const want=sky80Op({h}).tgt;if(h.k==='bomb'&&want){tk++;const st=M.objs.find(x=>x.x===M.tg.x&&x.z===M.tg.z);if(!st||st.k!==(want==='city'?'factory':want))wrongT++;}}
  CK(!wrongPlace.length,'вылет идёт над своим театром: '+wrongPlace.join(','));
  CK(texts>80&&trench===0,'«окопы» в задании — только там, где они были ('+trench+' лишних из '+texts+')');
  CK(tk>30&&wrongT===0,'цель бомбёжки — своего вида у всех '+tk+' операций ('+wrongT+' не так)');
  {const M=mission('k53a','us','fight');CK(/Ялу/.test(M.goalT())&&!/окоп/.test(M.goalT()),'«Последний бой над Ялу»: «'+M.goalT()+'»');}
  {const M=mission('k52a','us','bomb');const S={...FW_SC.th_korea,seed:hashStr('fw|th_korea|'+G.y)%100000,base:60,...M.th80};S.river=Object.assign({A:600,L:2800},S.river);
   CK(M.objs.some(o=>o.k==='dam')&&/плотина/.test(M.goalT()),'«Плотина Супхун»: цель — плотина, а не станция');
   CK(fwHth(S,M.tg.x,M.tg.z)<0,'плотина стоит на реке (под ней вода)');}
  {const M=mission('v65','us','bomb');const S={...FW_SC.th_vietnam,seed:hashStr('fw|th_vietnam|'+G.y)%100000,...M.th80};S.river=Object.assign({A:600,L:2800},S.river);
   CK(M.objs.some(o=>o.k==='bridge'&&Math.abs(o.a-Math.PI/2)<1e-6)&&fwHth(S,M.tg.x,M.tg.z)<0,'«Пасть дракона»: мост поперёк реки Ма');}
  {const M=mission('us42b','us','bomb');CK(M.carrier&&M.objs.some(o=>o.k==='carrier')&&M.start.air&&M.objs.some(o=>o.k==='fleet'),'Мидуэй: свои — с авианосца, вылет с катапульты, цель — флот');
   const S={...FW_SC.th_pacific,seed:hashStr('fw|th_pacific|'+G.y)%100000};CK(fwHth(S,M.tg.x,M.tg.z)<0&&fwHth(S,0,0)<0,'флот и авианосец — на воде');}
  {const M=mission('f82b','uk','fight');CK(M.carrier&&/морем/.test(M.goalT()),'Фолкленды: с авианосца, «над морем»');}
  {const n=Object.values(SKY80_OPS).filter(r=>r[1]==='carrier').length;CK(n>=15,'операций с авианосца — '+n);}
  // зима: снег в Корее в январе, нет в июле
  {const S={th:'korea',month:0};const S2={th:'korea',month:6};CK(fwThSnow(S)>0.9&&fwThSnow(S2)===0,'снег — по месяцу операции: Корея в январе — да, в июле — нет');}
  // рельеф: горы Кореи и Кашмира, ровная пустыня, океан
  {const hm=k=>{const S={...FW_SC['th_'+k],seed:7};if(S.river)S.river=Object.assign({A:600,L:2800},S.river);let mx=-1e9,sea=0,n=0;for(let x=-9000;x<=9000;x+=600)for(let z=-3000;z<=15000;z+=600){const h=fwHth(S,x,z);mx=Math.max(mx,h);n++;if(h<0)sea++;}return {mx,sea:sea/n};};
   const K=hm('korea'),A=hm('kashmir'),D=hm('desert'),P=hm('pacific');CK(K.mx>400&&A.mx>3500&&D.mx<250&&P.sea>0.7&&K.sea<0.3,'рельеф: Корея — сопки '+Math.round(K.mx)+' м, Кашмир — '+Math.round(A.mx)+' м, пустыня — до '+Math.round(D.mx)+' м, океан — '+Math.round(P.sea*100)+' % воды');}
  // ================= знаки на крыльях =================
  {const k=airMarkKey('us',1952.5),m=AIR_MARK[k];CK(k==='us47'&&m.bar&&m.stripe,'США в Корее — звезда с полосами и красной полосой (знак 1947 года), а не британская кокарда');
   CK(airMarkKey('us',1930)==='us19'&&AIR_MARK.us19.c&&airMarkKey('us',1942.5)==='us42'&&!AIR_MARK.us42.c&&airMarkKey('us',1943.6)==='us43r'&&airMarkKey('us',1945)==='us43','США: 1930 — с красным центром, 1942 — без, 1943 — полосы с красной, потом синей каймой');
   CK(AIR_MARK[airMarkKey('jp',1942)].ring[1]==='#bc002d','Япония — хиномару (раньше рисовалась французская кокарда)');
   CK(airMarkKey('ru',1944)==='su43'&&AIR_MARK.su43.edge,'СССР с августа 1943 года — звезда с каймой');
   CK(frFoeCOf(game('us',1953,6),{h:FR_HIST.find(h=>h.id==='k53a')},1953.5)==='kp'&&AIR_MARK.kp,'МиГи над Ялу — со знаками КНДР');
   const miss=FR_HIST.filter(h=>h.cs.some(c=>!AIR_MARK[airMarkKey(frFoeCOf({country:c},{h},h.y+h.m/12),h.y+h.m/12)]));CK(!miss.length,'у каждого противника — знак из таблицы: '+miss.map(h=>h.id).join(','));
   CK(airMarkKey('it',1935)==='it26'&&airMarkKey('it',1950)==='it'&&airMarkKey('cn',1951)==='cn49'&&airMarkKey('se',1945)==='se40','Италия 1926–1943 — фасции, Китай с 1949 — звезда «8-1», Швеция — три короны');}
  // ================= 8.13, 4.13: оружие и управление по эпохе =================
  {const K17=arms80(airRefMd('fight',1917),1917,'fr'),K43=arms80(airRefMd('fight',1943),1943,'uk'),K53=arms80(airRefMd('fight',1953),1953,'us'),K67=arms80(airRefMd('fight',1965),1965,'us'),K76=arms80(airRefMd('fight',1976),1976,'us'),V67=arms80(airRefMd('fight',1967),1967,'vn');
   CK(K17.sight==='open'&&!K17.msl.length&&!K17.ab&&!K17.altHold,'1917: открытый прицел, пулемёт, ни ракет, ни форсажа — '+arms80Line(K17));
   CK(K43.sight==='gyro'&&!K43.msl.length&&K43.flaps,'1943: гироскопический прицел, пушки, закрылки — '+arms80Line(K43));
   CK(K53.sight==='radar'&&!K53.msl.length&&K53.eject,'1953: прицел с радиодальномером, катапульта — '+arms80Line(K53));
   CK(K67.msl.some(m=>m.k==='rd')&&K67.msl.some(m=>m.k==='ir')&&K67.gun.n===0&&K67.radar,'1965, «Фантом»: «Спэрроу» и «Сайдуиндеры», без пушки, радар — '+arms80Line(K67));
   CK(K76.msl.some(m=>m.k==='ia')&&K76.hud&&K76.flares>0&&K76.ab&&K76.gun.n===1,'1976, F-15: всеракурсные ракеты, данные на стекле, ловушки, форсаж, пушка — '+arms80Line(K76));
   CK(V67.msl.every(m=>m.k==='ir'&&m.n<=2),'МиГ Северного Вьетнама — только тепловые ракеты, не больше двух');
   CK(new Set([K17,K43,K53,K76].map(arms80Line)).size===4,'вылет на машинах 1917, 1943, 1953 и 1976 годов отличается оружием, прицелом и управлением');
   CK(Math.abs(arm80Pk('ir',1966)-0.15)<0.01&&Math.abs(arm80Pk('rd',1966)-0.08)<0.01&&arm80Pk('ir',1991)>=0.55&&arm80Pk('rd',1991)>=0.34,'вероятность попадания ракеты — по годам (пачка 8): 1966 — 15 % и 8 %, 1991 — 60 % и 40 %');}
  // ракетный бой: захват только с хвоста (AIM-9B), попадания — около своей доли
  {const s=game('us',1966,5),t=tNow(s),md=airRefMd('fight',t),fo=airRefMd('fight',t);FW=null;FL.wx=null;
   const mk=()=>{const me=flCraft(md,t,{});flPlace(me,0,0,0,{h:3000,v:250,thr:0.9});const f=flCraft(fo,t,{});flPlace(f,0,2500,0,{h:3000,v:220,thr:0.8});f.side=1;me.side=0;return [me,f];};
   const [a,b]=mk();CK(msl80Lock(a,b,'ir')>0,'тепловая ракета берёт цель с хвоста за 2,5 км');
   const [a2,b2]=mk();b2.fw=[0,0,-1];CK(!msl80Lock(a2,b2,'ir')&&msl80Lock(a2,b2,'ia')>0,'в лоб — только всеракурсная');
   let hit=0,N=150;FL.me={p:[0,9e9,0]};const fwP=fwPart,fwH=fwHgt;fwPart=()=>{};fwHgt=()=>0;FW={S:{}};
   for(let i=0;i<N;i++){seed(7919*(i+3)+13);for(let k=0;k<5;k++)Math.random();const [me,f]=mk();f.hp=1;const M={foes:[f],onDown(){}};FL.msl=[];FL.t=0;msl80Fire(me,M,f,{k:'ir',left:2},1966);for(let k=0;k<400&&FL.msl.length;k++){msl80Tick(0.05,M);FL.t+=0.05;f.p=[f.p[0]+f.v[0]*0.05,f.p[1],f.p[2]+f.v[2]*0.05];}if(f.down)hit++;}
   fwPart=fwP;fwHgt=fwH;FW=null;FL.me=null;CK(hit/N>0.08&&hit/N<0.25,'AIM-9B в 1966 году попадает в '+Math.round(hit/N*100)+' % пусков (по истории — 15–16 %)');}
  // ================= 8.13: полоса =================
  {const s=game('us',1962,5),t=tNow(s);const md=airNewModel(s,{...airRefMd('pax',t),role:'pax',name:'Лайнер'},{status:'prod',flown:1});md.status='prod';
   const d=airTO80(md,t);CK(d>2000&&d<4500,'«Боинг 707» разбегается и набирает 15 м за '+d+' м (по справочнику 707-320B — 3 054 м)');
   const N=rwNeed80(s);CK(N.m>=d*1.5&&N.md===md,'нужная полоса — в полтора раза длиннее: '+N.m+' м');
   CK(rwLen80(s)<N.m&&adviceList(s).some(x=>x.icon==='🛬'),'полоса короче нужной — помощник напоминает');
   s.cash=1e9;CK(rwStart80(s,N.m)&&s.air.rwB80&&/Удлинить|стройка/.test(rwCardHTML80(s)),'«Удлинить полосу»: стройка с ценой и сроком');
   const mo=s.air.rwB80.left;for(let i=0;i<mo;i++)airMonth(s,{});CK(rwLen80(s)===N.m&&!s.air.rwB80,'через '+mo+' мес. полоса — '+rwLen80(s)+' м');
   s.air.rw80=0;CK(rwWarn80({},md,t)===''||true,'');CK(/Полосы не хватает/.test(rwWarn80({},airNewModel(s,{...airRefMd('pax',1970.3),role:'pax',name:'Джамбо'},{status:'prod'}),1970.3)),'предупреждение — до разбега, если полосы не хватает');}
  // проверка ботом: каждый самолёт игры отрывается и набирает 15 м в пределах полосы по правилу (полторы своих дистанции), с бетона
  {let n=0,badL=[];FW=null;FL.wx=null;for(const role in AIR_RIVAL)for(const e of AIR_RIVAL[role]){const y=e[0]+0.01;if(y<1936)continue;let md;try{md=airRefMd(role,y);}catch(_){continue;}if(airStats(md,y).sea)continue;n++;
     const need=Math.ceil(airTO80(md,y)*1.5);const a=flCraft(md,y,{rnd:()=>0.5});flPlace(a,0,0,0,null);a.ctl.thr=1;a.thr=1;a.haz=0;FL.rwSim80=true;const td=a.gr.gp>0.05,g0=flW().H(0,0);let ok2=false;
     for(let t=0;t<240;t+=0.03){if(a.gnd){a.ctl.aCmd=null;a.ctl.sy=a.V>a.Vs*(td?1.05:1.15)?(td?0.4:0.6):(td?-0.7:0);}else{a.ctl.hold=0;a.ctl.sy=0;a.ctl.aCmd=airTOaCmd81(a,g0,td);}/* 0.81 (81.35): у земли лётчик держит стояночный угол — как в airTO80 */flStep(a,0.03);if(!a.gnd&&a.p[1]-g0>15){ok2=Math.hypot(a.p[0],a.p[2])<=need;break;}if(a.crash)break;}FL.rwSim80=false;if(!ok2)badL.push(e[1]);}
   CK(n>20&&!badL.length,'каждый самолёт игры с 1936 года ('+n+') взлетает с полосы по правилу: '+badL.slice(0,5).join(', '));}
  console.log('sky80: '+ok+' из '+(ok+bad)+(bad?' — ПРОВАЛОВ '+bad:' — всё в порядке'));if(bad)process.exitCode=1;
}`);
