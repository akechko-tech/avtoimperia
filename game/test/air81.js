// 0.81 · авиация (81.35): лётные данные — проверка на исторических машинах по источникам.
// Источники — research/0.81/air/hist.tsv (Википедия: карточки самолётов; разбег — research/0.81/air/hist-takeoff.tsv).
// Скорость — наибольшая на высоте из источника (или у земли), потолок — практический, взлёт — дистанция до 15 м против разбега источника.
require('./harness.js')(`
let bad=0,n=0;const CK=(c,t)=>{n++;if(!c){bad++;console.log('  FAIL',t);}else console.log('  ok ',t);};
newGame('custom','us','Т','normal');
const RF=n2=>{for(const r in AIR_RIVAL){const x=AIR_RIVAL[r].find(q=>q[1]===n2);if(x)return {md:{...x[2],role:r,name:n2},y:x[0]};}return null;};
const vAt=(st,h)=>airVmax(st.A,h)*3.6*(1);
const P=(a,b)=>Math.round((a/b-1)*100);
// ---------- 1. ошибка 81.35: «Первый 1» автора (май 1962 года) ----------
{const md={f:'fa',m:'m5',e:'a4',n:1,c:'c4',g:'g3',p:'p4',a:'w0',k:'k1',w:'small',role:'sport',vk:1.022},st=airStats(md,1962.4);
  CK(st.v>=100&&st.v<=160,'«Первый 1» (Curtiss V8, 40 л. с., 372 кг): '+Math.round(st.v)+' км/ч — в пределах 100–160 (было 870)');
  CK(st.ceil<4000&&st.climb<200,'«Первый 1»: потолок '+Math.round(st.ceil)+' м, подъём '+Math.round(st.climb)+' м/мин (было 10 тыс. м и 2 057)');
  CK(st.A.vd>=airVs(st.A,0)*1.25-1e-6,'винт рассчитан не медленнее 1,25 посадочной ('+st.A.vd.toFixed(1)+' м/с, было 3 м/с)');
  CK(Math.abs(st.W/st.S-tabAt(AIR_WL_LT81,1962.4)*1.35)<1,'нагрузка на крыло — лёгкого самолёта (×1,35 малое крыло): '+Math.round(st.W/st.S)+' кг/м² (было 432 — лайнер DC-6)');}
// любой поршневой аэроплан своего года с мотором до 100 л. с. — не быстрее 300 км/ч; тяга на месте — не больше 4 кгс на л. с.
{let worst=0,wn='',tk=0,tn='';const roles=['sport','train','race','recon','mail'],fr=['fm','fb','fk','fa','fl','fr','ff'],ws=['small','mid','big'];
  for(const e of AIR_ENG.filter(e=>!e.jet&&e.hp<=100))for(const f of fr)for(const w of ws)for(const role of roles){const F=byId(AIR_FRAME,f);if(!F)continue;const y=Math.max(e.y,F.y)+1;
    const md={f,m:F.needMat?F.needMat[F.needMat.length-1]:'m5',e:e.id,n:1,c:'c4',g:y>=1925?'g3':'g2',p:y>=1923?'p4':'p3',a:'w0',k:'k1',w,role};const st=airStats(md,y);
    if(st.climb>=10&&st.v>worst){worst=st.v;wn=e.name+' · '+F.name+' · '+w+' · '+role+' '+y;}
    const T0=airThrust(st.A,0,0,1)/AG/(st.A.hp||1);if(T0>tk){tk=T0;tn=e.name+' · '+F.name;}}
  CK(worst<=300,'моторы до 100 л. с.: самый быстрый взлетающий — '+Math.round(worst)+' км/ч ('+wn+')');
  CK(tk<=5.5,'тяга винта на месте — не больше 5,5 кгс на л. с. (у «Флайера» Райтов — 60 кгс от 12 л. с., 5 кгс на л. с.): '+tk.toFixed(2)+' ('+tn+')');}
// ---------- 2. исторические машины ----------
// [название в игре или схема, год, скорость км/ч, на высоте м, потолок м, разбег м (0 — нет в источнике), источник]
const DES={
  'Piper J-2':{f:'fl',m:'m2',e:'l1',c:'c4',g:'g3',p:'p4',a:'w0',k:'k2',w:'mid',role:'sport'},
  'Cessna 150':{f:'fl',m:'m5',e:'l3',c:'c4',g:'g6',p:'p4',a:'w0',k:'k2',w:'mid',role:'sport'},
  'Piper PA-28 Cherokee':{f:'fk',m:'m5',e:'l5',c:'c4',g:'g6',p:'p4',a:'w0',k:'k13',w:'mid',role:'sport'},
  'Nanchang CJ-6':{f:'fa',m:'m5',e:'l9',c:'c4',g:'g6',p:'p5',a:'w0',k:'k2',w:'mid',role:'train'},
  'Микоян-Гуревич МиГ-15':{f:'fsw',m:'m5',e:'j3',c:'c5',g:'g6',p:'p5',a:'w13',k:'k1',w:'mid',role:'fight'},
  'de Havilland Comet 1':{f:'fjl',m:'m5',e:'j3',n:4,c:'c5',g:'g6',p:'p5',a:'w0',k:'k8',w:'mid',role:'pax'}};
const DESY={'Piper J-2':1936,'Cessna 150':1959,'Piper PA-28 Cherokee':1961,'Nanchang CJ-6':1962,'Микоян-Гуревич МиГ-15':1949,'de Havilland Comet 1':1952.3};
const H=[
  ['Piper J-3 Cub',140,0,3500,113,'en.wikipedia Piper J-3 Cub (J3C-65); разбег 370 футов — Jane\\'s 1945/46 (skytamer)'],
  ['Piper J-2',140,0,3658,0,'en.wikipedia Piper J-2 (Aviation, март 1936): 37 л. с.'],
  ['Cessna 172',222,0,4054,290,'1956–1959: потолок 13 300 футов, разбег 950 футов (planephd); скорость — 172 1965 года, 138 миль/ч'],
  ['Cessna 150',200,0,4664,224,'en.wikipedia Cessna 150 (Jane\\'s 1976): 202 км/ч у земли; потолок 1959 года — 15 300 футов; разбег 735 футов (руководство 1967)'],
  ['Piper PA-28 Cherokee',228,0,4359,0,'en.wikipedia Piper PA-28 Cherokee (150 л. с.)'],
  ['Як-18',248,0,5060,290,'Як-18 с М-11ФР: 248 км/ч у земли, потолок 4 000–6 000 м (aeropedia, airwar), en.wikipedia — 5 060; разбег 205–315 м (aviadejavu)'],
  ['Nanchang CJ-6',290,0,5080,280,'CJ-6 с HS-6: 286–297 км/ч у земли, потолок 5 080 м, разбег 280 м (спецификация завода)'],
  ['Messerschmitt Bf 109E',484,0,10500,0,'Bf 109E-3 у земли: 467 (испытание) — 500 км/ч (паспорт), kurfurst.org; потолок E-3 — 10 500 м'],
  ['Supermarine Spitfire IX',541,0,12466,0,'Spitfire IX (Merlin 66): 336 миль/ч у земли, потолок 40 900 футов — испытание (wwiiaircraftperformance)'],
  ['Messerschmitt Me 262',870,6000,11450,1006,'en.wikipedia Me 262 A-1a: 900 км/ч, потолок 11 450 м; у земли 519 миль/ч; взлёт 1 100 ярдов по бетону (Profile 130)'],
  ['North American F-86 Sabre',1106,0,15118,710,'en.wikipedia F-86F: 1 106 км/ч у земли, потолок 15 118 м, разбег 2 330 футов'],
  ['Микоян-Гуревич МиГ-15',1076,0,15500,605,'en.wikipedia МиГ-15: 1 076 км/ч у земли, потолок 15 500 м; ru.wikipedia — разбег 605 м'],
  ['Douglas DC-3',370,2590,7071,490,'en.wikipedia DC-3: потолок 23 200 футов; разбег 1 600 футов при 26 900 фунтах (T.O. 1C-47)'],
  ['Boeing B-17',472,7600,10850,1152,'en.wikipedia B-17G: 472 км/ч на 25 000 футов, потолок 10 850 м; разбег 3 780 футов при 67 860 фунтах'],
  ['de Havilland Comet 1',725,10700,12800,1358,'Comet 1: крейсерская 725 км/ч на 10 700 м (наибольшая длительная — 788), потолок 12 800 м, взлёт — 1 358 м (расчёт сайта)']];
const OUT=[];
for(const [nm,v,hv,ceil,run,src] of H){const o=RF(nm)||(DES[nm]&&{md:{...DES[nm],name:nm},y:DESY[nm]});if(!o){CK(false,'нет машины '+nm);continue;}
  const st=airStats(o.md,o.y),hq=Math.min(hv,Math.round(st.ceil*0.9/100)*100),vg=vAt(st,hq),to=airTO80(o.md,o.y,'conc');
  OUT.push([nm,o.y,Math.round(vg),v,P(vg,v),Math.round(st.ceil),ceil,P(st.ceil,ceil),to,run,run?(to/run).toFixed(2):'—',Math.round(st.W),src]);
  CK(Math.abs(vg/v-1)<=0.2,nm+': скорость '+Math.round(vg)+' км/ч'+(hq?' на '+hq+' м'+(hq<hv?' (выше — потолок игры; в источнике — '+hv+' м)':''):' у земли')+' — по источнику '+v+' ('+(P(vg,v)>0?'+':'')+P(vg,v)+' %, допуск ±20 %)');
  CK(Math.abs(st.ceil/ceil-1)<=0.45,nm+': потолок '+Math.round(st.ceil)+' м — по источнику '+ceil+' ('+(P(st.ceil,ceil)>0?'+':'')+P(st.ceil,ceil)+' %, допуск ±45 %)');
  if(run)CK(to>=run*0.9&&to<=run*2.8,nm+': взлёт до 15 м — '+to+' м при разбеге по источнику '+run+' м (×'+(to/run).toFixed(2)+', допуск 0,9–2,8: у Cessna 150 до 15 м — 422 м при разбеге 224, ×1,9)');}
// ---------- 3. эталоны своего времени ----------
CK(airRefEntry('sport',1958.5)[1]==='Cessna 172'&&airRefEntry('sport',1950)[1]==='Piper J-3 Cub','«типичный спортивный» 1958 года — Cessna 172 (1956), а не Cub 1938 года');
CK(airRefEntry('train',1958.5)[1]==='Як-18'&&airRefEntry('train',1985)[1]==='Як-52','учебный 1958 года — Як-18, 1985-го — Як-52');
CK(byId(AIR_ENG,'l2').hp===65&&RF('Piper J-3 Cub').md.e==='l2','Piper J-3 Cub — на моторе 65 л. с. (Continental A-65), а не 100-сильном Gipsy');
// ---------- 4. взлёт: тяжёлые машины с хвостовым колесом больше не бегут километрами ----------
{const d=airTO80(RF('Douglas DC-3').md,1936.5,'conc'),b=airTO80(RF('Boeing B-17').md,1937.5,'conc');CK(d<1500&&b<2300,'взлёт до 15 м: DC-3 — '+d+' м (было 6 144), B-17 — '+b+' м (было 4 474)');}
// ---------- 5. 81.40: реактивный мотор — Первый автозавод 1958 года (сохранение автора) ----------
{const S=require('./saves.js');let s=null;try{s=migrate(S.read('faw-1962-05'));}catch(e){}
 if(!s)CK(false,'нет сохранения faw-1962-05');else{G=s;G.y=1958;G.m=5;const t=tNow(G);airInit(G);
  ADR=airDefaultDesign(G,'sport');const row=airJetRow81(G,ADR);const d=ADR=airDefaultDesign(G,'fight');CK(/Реактивные моторы — только для реактивных схем/.test(row)&&/Реактивный/.test(row),'конструктор 1958 года: выбор «Поршневой / Реактивный» и строка, где взять реактивный мотор');
  ad81Jet(true);const P=airParts(d),E=airDesignErr(G,d);CK(P.f.jet&&P.e.jet&&!E.length,'реактивная схема собирается: «'+P.f.name+'» + «'+P.e.name+'»'+(E.length?' — '+E.join('; '):''));
  CK(['ru','cn'].includes(P.e.cty),'мотор своего блока: '+P.e.name+' ('+P.e.cty+')');
  CK(!airCatList(G,'e').some(e=>['uk','us','de','fr'].includes(e.cty)&&!e.own),'КНР 1958 года: британских и американских моторов в выборе нет ('+airCatList(G,'e').map(e=>e.id).join(', ')+')');
  ad81Jet(false);CK(!airParts(d).f.jet&&!airParts(d).e.jet&&!airCatList(G,'e').filter(e=>airCatAllowed('e',e,d,G)).some(e=>e.jet),'поршневая схема — реактивных моторов в списке нет');
  G.xp=G.xp||{};CK(['tj','tp','tf'].every(k=>AE_TYPE[k])&&aeTypeOk(G,'tj'),'свой авиамотор: есть турбореактивный, турбовинтовой и двухконтурный; турбореактивный доступен заводу с опытом авиамоторов');
  const A=aePreview(G,{type:'tj',goal:'power',gl:1,name:''});CK(A&&A.x&&A.x.jet&&A.x.hp>1500&&A.x.hp<5000&&!A.why,'свой турбореактивный 1958 года: '+(A&&A.x?A.x.hp+' кгс, '+A.x.kg+' кг, год по истории '+A.x.yh:'—')+(A&&A.why?' — '+A.why:''));
  G.y=1950;G.m=0;const B=aePreview(G,{type:'tj',goal:'power',gl:1,name:''});CK(B&&B.x&&B.x.yh>=1950&&B.x.yh<=1956,'в 1950 году свой турбореактивный — по каталогу своего блока ('+(B&&B.x?B.x.hp+' кгс, год '+B.x.yh:'—')+')');
  G.y=1958;const md={f:'fa',m:'m5',e:'a4',n:1,c:'c4',g:'g3',p:'p4',a:'w0',k:'k1',w:'small',role:'sport'};CK(airDesignErr(G,md).some(e=>/недоступен/.test(e)),'мотор 1908 года в 1958-м снят с выпуска: в новый проект не поставить');}}
// ---------- 6. 81.36: «Модели → Авиация» и авиакомпания ----------
{const S=require('./saves.js');let s=null;try{s=migrate(S.read('faw-1962-05'));}catch(e){}
 if(s){G=s;const h=airModelsCard(G),ids=[...h.matchAll(/<section[^>]*id="([^"]+)"/g)].map(m=>m[1]),el=id=>({id,classList:{contains:()=>false},dataset:{}});
  CK(ids.includes('fc-am1')&&ids.every(id=>subKeyOf(G,'models',el(id))==='air'),'сохранение автора: «Первый 1» и все карточки авиации — в «Модели → Авиация» ('+ids.join(', ')+')');
  CK(/КБ самолётов/.test(h)&&/Схема/.test(h)&&/Крыло/.test(h)&&/Винт/.test(h)&&/Шасси/.test(h)&&/Свои авиамоторы/.test(h),'КБ самолётов: узлы по разделам и свои авиамоторы');
  CK(/Испытания и рекорды/.test(h)&&/Ангары и полоса/.test(h),'испытания и рекорды, ангары и полоса — там же');
  CK(/Авиалинии «Первый автозавод»/.test(h)&&/Что даёт заводу/.test(h)&&/Пассажиров в месяц/.test(h)&&/Какой нужен/.test(h),'авиакомпания — в «Авиации»: парк, перевозки, что даёт заводу, какой аэроплан нужен');}}
{newGame('custom','us','Т','normal');G.y=1937;G.m=0;G.cash=5e7;const s=G;airInit(s);const A=s.air;A.lv=1;A.cap=60;A.line=2;
 const md=airNewModel(s,{...airRefMd('pax',1937),role:'pax',name:'Небесный'},{status:'prod'});md.status='prod';md.flown=1;
 alCreate80(s,3e6);const F=al81Init(s);const n0=al81Fleet(F);let ordered=false,got=0,rk0=md.rk||1;
 for(let i=0;i<14;i++){try{step();}catch(e){}let g=0;while(G.pending&&G.pending.length&&g++<20){G.pending.shift();}if(A.orders.some(o=>o.al81))ordered=true;}
 got=F.fl.filter(x=>x.k==='own').reduce((a,x)=>a+x.n,0);
 CK(ordered||got>0,'авиакомпания заказывает свой пассажирский у своего завода (заказ '+(ordered?'есть':'нет')+', получено '+got+')');
 CK(got>0&&(md.rk||1)>rk0,'свои машины в парке: '+got+', налёт '+Math.round(F.hrs||0)+' ч — надёжность модели '+rk0.toFixed(3)+' → '+(md.rk||1).toFixed(3));
 md.status='off';const R=al81Ref(s);const f1=al81Fleet(F);s.al80.cap*=4;F.next=0;al81Month(s);CK(al81Fleet(F)>f1&&F.log[0]&&/чужого завода/.test(F.log[0].txt),'своего подходящего нет — покупает чужой «'+(R&&R.name)+'», и это видно: '+(F.log[0]&&F.log[0].txt));}
// ---------- 7. П-2 4.14: настоящий рельеф театров (Copernicus DEM, docs/th81/th81_*.js) ----------
{const fs=require('fs'),path=require('path'),D=path.join(__dirname,'../../docs/th81');const L=fs.existsSync(D)?fs.readdirSync(D).filter(f=>/^th81_.*\.js$/.test(f)):[];
 CK(L.length>=60&&Object.keys(TH81_OF).length===Object.keys(SKY80_OPS).length,'рельеф театров: '+L.length+' мест на '+Object.keys(TH81_OF).length+' операций (все операции театров)');
 const ld=id=>{const f=path.join(D,id+'.js');if(fs.existsSync(f))eval(fs.readFileSync(f,'utf8'));return window.TH81_DEM[id];};
 const sc=o=>{const T=TH80[o.th],S=Object.assign({key:'th_'+o.th,seed:hashStr('fw|th_'+o.th+'|1950')%100000},T);if(S.river)S.river=Object.assign({A:600,L:2800},S.river);return S;};
 const op=id=>sky80Op({h:{id,k:'patrol'}});
 // Панджшер: голые хребты 1 500–4 900 м — у цели высота настоящая, а не шум схемы
 {const o=op('a84'),id=th81File('a84');ld(id);const S=sc(o);TH81.cur=null;const h0=fwHth(S,0,8000);th81Use(o);const D1=th81Grid(id),h1=fwHth(S,0,8000),r=th81At(D1,0,8000);
  CK(D1&&D1.n>=100&&Math.abs(h1-r.h)<25&&r.h>1400,'Панджшер 1984: у цели '+Math.round(h1)+' м по Copernicus ('+Math.round(r.h)+'), по схеме было '+Math.round(h0)+' м; сетка '+(D1?D1.n+'×'+D1.n+', '+D1.min+'–'+D1.max+' м':'—'));
  const far=fwHth(S,0,8000+40000);TH81.cur=null;const farS=fwHth(S,0,48000);CK(Math.abs(far-farS)<1e-6,'за краем сетки — схема');}
 // Мидуэй: открытый океан — вода почти везде
 {const o=op('us42b'),id=th81File('us42b');ld(id);const S=sc(o);th81Use(o);let w=0,n=0;for(let x=-12000;x<=12000;x+=3000)for(let z=0;z<=16000;z+=2000){n++;if(fwHth(S,x,z)<0)w++;}
  CK(w/n>0.9,'Мидуэй 1942: вода — '+Math.round(w/n*100)+' % района');}
 // Корея, мост через Ялу: река у цели остаётся — долина не выше схемы
 {const o=op('k51a'),id=th81File('k51a');ld(id);const S=sc(o);S.river=Object.assign({A:40,L:9000},TH80.korea.river||{w:260},{z:9000,tgt81:1});th81Use(o);const zr=fwThRiverZ(S,0);
  CK(fwHth(S,0,zr)<0,'мост на реке: у цели — вода ('+Math.round(fwHth(S,0,zr))+' м), рельеф вокруг — настоящий');}
 TH81.cur=null;}
// ---------- 8. П-2 4.15: вертолёт в боевых вылетах — спасение сбитого лётчика ----------
{newGame('custom','us','Т','normal');G.y=1951;G.m=3;G.cash=1e8;const s=G;airInit(s);const A=s.air;A.lv=1;A.cap=60;A.line=2;
 const hm=airNewModel(s,{f:'fhe',m:'m5',e:'b46',n:1,c:'c4',g:'g2',p:'p4',k:'k2',a:'w0',w:'mid',role:'recon',name:'Стрекоза'},{status:'prod'});hm.status='prod';hm.flown=1;
 const L=frMissions(s),m=L.find(x=>x.k==='rescue');CK(frWarOn(s)&&m&&frModels(s,frRoles(m)).some(x=>x.id===hm.id),'Корея 1951: у фирмы вертолёт в серии — в списке вылетов «Спасение сбитого лётчика» ('+L.map(x=>x.k).join(', ')+')');
 CK(!L.filter(x=>x.k!=='rescue').some(x=>FR_T[x.k]&&FR_T[x.k].role.every(r=>r==='fight'||r==='bomb')&&frModels(s,frRoles(x)).some(y=>y.id===hm.id)),'вертолёт не идёт в истребительные вылеты');
 const M={objs:[],fin:(t,txt,res)=>{M.last=res;M.lastT=t;}};heli81Setup({fm:m},M);const p=M.pil81;const FL0=FL.me;FL.me={p:[p.x+30,0,p.z],gnd:1,Vg:0,crash:0};
 for(let i=0;i<70;i++)M.ai(0.1);const got=!!M.obj;FL.me.p=[0,0,100];M.done(true);CK(got&&M.last&&M.last.ok&&/спасён/.test(M.last.txt),'сел у дыма, подождал '+HELI81.pick+' с — лётчик на борту; дома — «'+(M.last&&M.last.txt)+'»');
 FL.me={p:[p.x+30,0,p.z],gnd:1,Vg:0,crash:0};const M2={objs:[],fin:(t,txt,res)=>{M2.last=res;}};heli81Setup({fm:m},M2);let st=0;M2.step0=1;FL.me.gnd=1;M2.flew=1;const s0=M2.step;let ended=false;const fin2=M2.done;M2.done=()=>{ended=true;};M2.step();CK(!ended,'посадка у лётчика не кончает вылет');FL.me=FL0;
 FRS={md:hm.id,pid:airBestPilot(s).id,k:'rescue'};const n0=(A.fr&&A.fr.n)||0;frAuto('rescue');CK(A.front&&A.front[m.id]&&typeof A.front[m.id].txt==='string','«доверить лётчику»: итог вылета записан — '+(A.front&&A.front[m.id]&&A.front[m.id].txt));
 G.y=1943;G.m=0;CK(!frMissions(s).some(x=>x.k==='rescue'),'до апреля 1944 года спасательных вылетов нет (первое спасение в бою — Бирма, апрель 1944)');}
// ---------- 9. П-2 4.16: конкурсы ведомств и авиасостязания других стран ----------
{const E=AIR_EV.filter(e=>/^(trial81|kingscup81|challenge81|schlesinger81|dmtrans81)-/.test(e.key)),cs=new Set(E.filter(e=>e.kind==='trial').map(e=>e.c));
 CK(E.length>=40&&['uk','fr','de','ru','jp','se','it'].every(c=>cs.has(c)),'конкурсы ведомств других стран ('+[...cs].join(', ')+') и гонки: '+E.length+' событий');
 CK(E.every(e=>e.src&&e.h&&e.h[0]),'у каждого — победитель по истории и источник');
 newGame('custom','uk','Т','normal');G.y=1950;G.m=4;const s=G;const ev=AIR_EV.find(e=>e.key==='trial81-uk_f3_48_hunter_swift');CK(ev&&airEvFor(s,ev)&&ev.mil.role==='fight','Британия 1950: конкурс F.3/48 (Hunter и Swift) — для британского завода');
 G.country='jp';G.y=1959;G.m=9;const ej=AIR_EV.find(e=>e.key==='trial81-jp_fx1_1959');CK(ej&&airEvFor(G,ej)&&ej.mil.n===200,'Япония 1959: F-X — 200 машин победителю (решение Совета обороны 6 ноября 1959 года)');
 G.country='us';CK(!airEvFor(G,ej),'чужой конкурс ведомства американскому заводу не открыт');
 CK(AIR_EV.filter(e=>/^kingscup81/.test(e.key)).length>=15,'Королевский кубок 1930–1959: '+AIR_EV.filter(e=>/^kingscup81/.test(e.key)).length+' гонок');}
console.log('\\nТАБЛИЦА: машина | год | скорость игры | источник | % | потолок игры | источник | % | взлёт до 15 м | разбег | × | вес игры');
OUT.forEach(r=>console.log('  '+r.slice(0,12).join(' | ')));
console.log(bad?'ОШИБОК: '+bad:'всё в порядке ('+n+')');
`);
