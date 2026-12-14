/* ================= 0.81 · авиация, П-2 4.15: вертолёты в боевых вылетах =================
   Было (блок 10): вертолёт летает (flHeli80), но на фронт не выходит. Теперь — вылет «Спасение сбитого лётчика»: лётчик сбит за линией
   фронта (оранжевый дым), вертолёт садится рядом, ждёт, пока он добежит, и вывозит к своим; над чужими позициями бьют зенитки.
   По истории: первое спасение в бою — Бирма, 25–27 апреля 1944 года (лейтенант Картер Харман на YR-4B вывез четверых, по одному);
   в Корее 3-я авиаспасательная группа вывезла около 10 000 человек, из них около 1 000 — из-за линии фронта; во Вьетнаме — HH-3 и HH-53
   (пачка 8 исследования, claude/issledovanie-0.80-chatgpt-2.md). Вылет есть каждый месяц войны с апреля 1944 года, если у фирмы есть
   вертолёт в серии; лететь самому (3D) или доверить лётчику. Слава спасателей — как у других вылетов (frApply). */
FR_T.rescue={n:'Спасение сбитого лётчика',ico:'🚁',role:['heli81'],d:'Наш лётчик сбит за линией фронта. Сесть рядом с оранжевым дымом, забрать его и вернуться к своим.'};
const HELI81={from:1944.3,pick:6,near:80};
// местная война → театр сцены (49j2-sky80.js, 49j3-sky80ops.js)
const HELI81_TH={gulf:'desert',bosnia94:'balkans',bosnia95:'balkans',kosovo:'balkans',india65:'kashmir',india71:'india',kargil:'kashmir',egypt70:'suez',sidra:'desert',libya:'desert',congo:'africa',chad:'desert',rb47:'arctic'};
function heli81Models(s){return (s.air&&s.air.models||[]).filter(m=>{const F=byId(AIR_FRAME,m.f);return F&&F.heli&&(m.status==='prod'||m.status==='tool'||m.status==='sale'||(m.status==='proto'&&m.flown)||m.lic);});}
{const f0=frRoles;frRoles=function(m){return m&&m.k==='rescue'?['heli81']:f0.apply(this,arguments);};}
{const f0=frModels;frModels=function(s,roles){if(roles&&roles.includes&&roles.includes('heli81'))return heli81Models(s);return f0.apply(this,arguments).filter(m=>!(byId(AIR_FRAME,m.f)||{}).heli||!roles||roles.some(r=>r!=='fight'&&r!=='bomb'));};}
{const f0=frMissions;frMissions=function(s){const L=f0.apply(this,arguments);try{const t=tNow(s);if(s.air&&s.air.lv&&t>=HELI81.from&&frWarOn(s)&&heli81Models(s).length&&!L.some(m=>m.k==='rescue')){const T=mi(s);L.push({id:T+'_rescue',k:'rescue',T,foes:0});}}catch(e){errQuiet(e);}return L;};}
{const f0=frMission;frMission=function(cfg,M){const r=f0.apply(this,arguments);try{const m=cfg&&cfg.fm;if(m&&m.k==='rescue')heli81Setup(cfg,M);}catch(e){errQuiet(e);}return r;};}
function heli81Setup(cfg,M){const s=G,m=cfg.fm,fz=FW_SC.front.front.z,me=()=>FL.me,h=hashStr(m.id),px=((h%3)-1)*900+((h>>3)%2?300:-300),pz=fz+2200+(h%5)*150;
  // сцена: в Корее, Вьетнаме и других местных войнах — свой театр; во Вторую мировую — Европа (у Японии — Тихий океан); в Первую — прежний фронт с окопами
  {const t=tNow(s),loc=typeof frLocal==='function'?frLocal(s.country,t):null,lid=loc?(HELI81_TH[loc.id]||loc.id):null,th=lid&&TH80[lid]&&!TH80[lid].ocean?lid:t>=1939?(s.country==='jp'?'japan':'europe'):null;
   if(th&&TH80[th]&&!TH80[th].ocean){M.place='th_'+th;M.th80=M.th80||{};}}
  M.pil81={x:px,z:pz,t:0};M.objs.push({k:'pylon',x:px+40,z:pz+30,h:4,col:'#f07820'},{k:'aa',x:px+700,z:pz+500},{k:'aa',x:px-650,z:pz+300});M.aaZ=[fz,pz+1200];M.guns=false;
  const W=M.words80;M.goalT=()=>M.obj?'Лётчик на борту! Домой — к своему аэродрому.':M.pil81.t>0?`Лётчик бежит к вертолёту… ${Math.max(0,Math.ceil(HELI81.pick-M.pil81.t))} с`:`Лётчик сбит в ${Math.round((pz-fz)/100)/10} км за линией фронта — оранжевый дым. Сядьте рядом (не дальше ${HELI81.near} м) и ждите.`;
  M.tgt=()=>M.obj?null:[px,undefined,pz,'лётчик'];
  const ai0=M.ai;M.ai=(dt)=>{if(ai0)ai0(dt);const a=me();if(!a||a.crash||M.obj)return;const d=Math.hypot(a.p[0]-px,a.p[2]-pz);
    if(a.gnd&&d<HELI81.near&&a.Vg<2.5){if(!M.pil81.t)flToast('Сели! Лётчик бежит к вертолёту','good');M.pil81.t+=dt;if(M.pil81.t>=HELI81.pick){M.obj=1;flToast('Лётчик на борту! Домой','good');}}else if(M.pil81.t>0&&!a.gnd)M.pil81.t=0;};
  const st0=M.step;M.step=()=>{const a=me();if(!a.crash&&a.gnd&&!M.obj&&Math.hypot(a.p[0]-px,a.p[2]-pz)<HELI81.near*2.5)return;st0();};   // сел у лётчика — вылет не кончен
  M.done=(ok)=>{const a=me(),lost=!!a.crash,overFoe=a.p[2]>fz;if(lost)ok=false;
    const txt=ok?'Сбитый лётчик спасён: вертолёт сел за линией фронта и вывез его к своим.':lost?(overFoe?'Вертолёт сбит над чужими позициями; экипаж и лётчика вытащила ночью пехота.':`Вертолёт разбит (${a.crash}).`):M.obj?'Лётчик на борту, но до своих не дотянули — сели у чужих позиций.':'Лётчика вывезти не удалось.';
    M.res={ok:!!ok,v:0,lost,hurt:lost?2:0,ace:false,txt,rescue81:ok?1:0};M.fin(ok?'Лётчик спасён!':lost?'Сбит':'Неудача',txt,M.res,ok?'good':'bad');};}
// «доверить лётчику»: удача — по мастерству, надёжности, скорости вертолёта и зениткам года
{const f0=frAuto;frAuto=function(k){if(k!=='rescue')return f0.apply(this,arguments);const s=G,m=frMissions(s).find(x=>x.k==='rescue');if(!m||!FRS)return;
  const md=s.air.models.find(x=>x.id===FRS.md),P=airPilotList(s).find(p=>p.id===FRS.pid)||airBestPilot(s);if(!md)return;const t=tNow(s),st=airStats(md,t),r=Math.random;
  const p=clamp(0.45+(P.sk-0.7)*0.8+(st.rel-0.9)*1.5+(st.v-120)/400-(t>=1965?0.08:0),0.2,0.85),ok=r()<p,lost=!ok&&r()<0.3;
  const txt=ok?'Вертолёт прошёл над позициями на бреющем, сел у оранжевого дыма и вывез сбитого лётчика к своим.':lost?'Вертолёт сбит зениткой у места посадки; экипаж выбрался к своим ночью.':'Над местом посадки — плотный огонь: вертолёт ушёл, лётчика не забрали.';
  frApply(s,m,md,P,{ok,v:0,lost,hurt:lost?2:0,ace:false,txt,rescue81:ok?1:0});closeSheet();save();render();};}
