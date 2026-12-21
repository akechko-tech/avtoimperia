/* 0.60, правки 28.11: надёжность выше 98,5 % не срезается ровно на 99 % — она подходит к 99,5 % плавно. С жёстким пределом в сороковые
   и ваша машина, и соперник упирались в «99 % без поломок, 1 из 100», и лучшие детали ничего не давали («ломается так же часто»). */
function relSoft(x){return x<=0.985?x:0.995-0.01*Math.exp(-(x-0.985)/0.01);}
/* ================= CAR STATS: physics from components ================= */
// Подготовка к гонке: серийная машина, облегчённая (без тента, крыльев и задних сидений), заводской гоночный кузов
const PREP=[{id:0,name:'Серийная',desc:'как в продаже',cost:0},{id:1,name:'Облегчённая',desc:'без тента, крыльев и фонарей',cost:0.2},{id:2,name:'Заводской гоночный кузов',desc:'узкий кузов, форсированный мотор',cost:0.55},
  {id:3,name:'Формульная машина',desc:'одноместная, построена в КБ под формулу Гран-при',cost:0.9}];   // 0.61 (ТЗ 4.4): доступна с готовым проектом КБ и только на Гран-при
// 0.34: подготовка мотоцикла — своя (отзыв: «нет возможности дать мотоциклу заводское оснащение»): облегчённый — без фары,
// крыльев и багажника; заводской гоночный — форсированный мотор, гоночные бак, руль и седло (как у Indian и Norton в TT)
const PREP_MOTO=[{id:0,name:'Серийный',desc:'как в продаже'},{id:1,name:'Облегчённый',desc:'без фары, крыльев и багажника'},{id:2,name:'Заводской гоночный',desc:'форсированный мотор, гоночные бак, руль и седло'}];
function prepOf(md,id){return (md&&isMoto(md)?PREP_MOTO:PREP)[id]||PREP[id];}
function mechanicEra(y){return y<1925;}
function racingCd(y){return y<1906?0.85:y<1914?0.75:y<1922?0.65:0.55;}
/* Игра до 2000 года, блок 4: гоночные машины после 1960 года (числа — оценка игры по общеизвестным данным эпох).
   Формула ограничивает мотор: 1,5 литра 1961–1965 годов — около 200 л.с., три литра — 400–500, турбо восьмидесятых — до 850 в гонке,
   3,5 и 3 литра девяностых — 700–800. С 1968 года на машинах крылья: прижимная сила держит в повороте, но съедает скорость на прямой —
   поэтому быстрее 350 км/ч формульные машины так и не поехали. У спортивных прототипов Ле-Мана потолок выше. */
const FORM_HP={1961:200,1965:215,1966:360,1968:410,1975:480,1982:520,1983:650,1986:850,1988:700,1989:660,1992:760,1994:780,1995:680,1999:790};
const SPORT_HP={1961:320,1966:480,1967:530,1969:580,1972:480,1981:480,1982:620,1988:750,1991:700,1993:600,1999:640};
const FORM_CD={1961:0.62,1967:0.65,1968:0.72,1975:0.9,1985:1.0,1999:1.0},SPORT_CD={1961:0.55,1975:0.6,1990:0.68,1999:0.7};
const AERO_GRIP={1961:0,1967:0,1968:0.04,1975:0.15,1982:0.26,1990:0.28,1999:0.3};
function raceHpCap(prep,y){return y<1961?1e9:prep===3?tabAt(FORM_HP,y):prep===2?tabAt(SPORT_HP,y):1e9;}
function aeroGrip(prep,y){return y<1961?0:prep===3?tabAt(AERO_GRIP,y):prep===2?0.5*tabAt(AERO_GRIP,y):0;}
// Вес, мощность, тормоза, сцепление и надёжность — без расчёта разгона (быстро, для рынка)
function carBase(md,prep,y){
  const p=parts(md),U=id=>upgOf(md,id),kc=kitCarK(md);prep=prep||0;y=y||(G?G.y:1895);
  let bodyKg=p.b.kg*(1-0.03*U(p.b.id)),cd=p.b.cd,cg=p.b.cg,hpK=1,relK=1,FU=null;
  if(p.t.id==='t2')bodyKg+=40;else if(p.t.id==='t1')bodyKg+=15;
  // спортивное оснащение: облегчённый кузов, настроенный мотор (чуть меньше запас прочности)
  if(p.t.id==='t3'){bodyKg*=0.85;hpK=1.08;relK=0.98;}
  // гоночный кузов легче серийного, но класс остаётся: четырёхместная база тяжелее двухместной; грузовику гоночный кузов не поставить
  if(prep===3&&(p.b.truck||p.b.moto))prep=2;
  if(prep===2&&p.b.truck)prep=1;
  // мотоцикл: без фары, крыльев и багажника — минус 8 кг; заводской гоночный — форсированный мотор, гоночный бак и руль
  // (гонщик лежит на баке — меньше сопротивление воздуха), облегчённые детали — минус 14 кг; коляска остаётся коляской
  let motoKg=0;
  if(p.b.moto){if(prep===1){motoKg=-8;cd*=0.95;hpK*=1.04;relK*=0.99;}else if(prep===2){motoKg=-14;cd*=0.88;cg-=0.02;hpK*=1.22;relK*=0.93;}}
  else{
  if(prep===1){bodyKg*=p.b.truck?0.9:0.72;cd*=0.88;hpK*=1.05;relK*=0.98;cg-=0.03;}
  if(prep===2){bodyKg=50+0.4*p.b.kg+(y<1905?40:0);cd=Math.min(cd,(y>=1961?tabAt(SPORT_CD,y):racingCd(y))*(0.9+0.12*Math.min(5,p.b.seats||2)/5));cg=0.6+0.04*(Math.min(5,p.b.seats||2)-2)/3;hpK=1.25;relK=0.93;}
  // 0.61: формульная машина — одно место, открытые колёса, мотор доведён до предела формулы (числа — оценка игры)
  // 0.80 (8.7, гоночное КБ): вместо шести общих ступеней — уровни узлов машины (43n3-rkb80.js, rkbK80): мотор, коробка, рама, тормоза, шины, кузов, топливо
  if(prep===3){FU=typeof rkbK80==='function'?rkbK80(md,y):null;
    bodyKg=(40+0.25*p.b.kg)*(FU?FU.bKg:1);cd=(y>=1961?tabAt(FORM_CD,y)*0.84:Math.min(cd,racingCd(y)*0.84))*(FU?FU.cd:1);cg=0.52;hpK=1.4*(FU?FU.hp:1);relK=0.9;}}
  if(kc)cd*=kc.cd;   // 0.30: аэродинамическая труба
  const mo=!!p.b.moto,hp=FU&&FU.hpAbs?FU.hpAbs:Math.min(engineHp(p.e,md)*hpK*(1+Math.min(RP_MAX,md.rp||0)),p.b.moto?1e9:raceHpCap(prep,y)*(FU?(FU.cap82!=null?FU.cap82:FU.hp):1))/* 0.82 (82.6): потолок — лучшие моторы года, доводка его не поднимает */,crew=mo?75:75+(mechanicEra(y)?70:0),fw=x=>(x.kg||0)*flawK(x,G,'kg');
  // 0.32: мотоцикл — гонщик без механика, бензина и инструмента меньше
  const eKg=FU&&FU.eKgAbs?FU.eKgAbs:fw(p.e),gKg=FU&&FU.gKgAbs?FU.gKgAbs:fw(p.g)*(FU?FU.gKg:1),cKg=fw(p.c)*(1-0.04*U(p.c.id))*(kc?kc.cKg:1)*(FU?FU.cKg:1),bKg=bodyKg*flawK(p.b,G,'kg');
  let m=eKg+gKg+fw(p.k)+cKg+bKg+fw(p.w)+crew+(mo?10:40)+motoKg,bal=0;
  if(FU&&FU.minKg&&m-crew-40<FU.minKg){bal=FU.minKg-(m-crew-40);m+=bal;}   // 0.80: формула задаёт наименьший вес машины — легче нельзя, довешивают балластом
  // передача: КПД коробки (прямая передача и кардан теряют меньше, чем ремни и цепи)
  const eff0=FU&&FU.effAbs?FU.effAbs:p.g.eff*(1+0.01*U(p.g.id))*(md.dv?dvNow(md,'g'):1)*(FU?FU.eff:1),eff=Math.min(eff0,Math.max(0.975,p.g.eff))/* 0.82 (82.27 п. 4): КПД передачи не бывает выше 97,5 % */,P=hp*745.7*0.82*eff/0.9,kd=0.5*1.2*cd,crr=p.w.solid?0.03:0.016;
  // 0.32: шины и тормоза могли выйти не по ТЗ (10f-risk.js)
  const grip0=(p.w.grip||1)*(1+0.06*U(p.w.id))*(md.dv?dvNow(md,'w'):1)*(1+(p.b.moto?0:aeroGrip(prep,y)))*(FU?FU.grip:1),grip=FU&&FU.capG82?Math.min(grip0,FU.capG82):grip0,brk0=p.k.brk*(1+0.05*U(p.k.id))*(md.dv?dvNow(md,'k'):1)*(FU?FU.brk:1),brk=FU&&FU.capB82?Math.min(brk0,FU.capB82):brk0;   // 0.82 (82.6): сцепление и тормоза формульной машины — в пределах лучших машин года
  // надёжность: мотор, коробка, запас прочности рамы, проколы
  const load=p.e.hp/Math.max(1,chassisMax(p.c,md)),durK=1.02-0.06*clamp(load-0.5,0,0.5);
  // 0.33: деталь, вышедшая не по ТЗ, ломается чаще — через частоту поломок (10f-risk.js, dvFail), а не через «процент надёжности»
  const rel0=clamp(relSoft(p.e.rel*(1+0.02*U(p.e.id))*p.g.relK*(1+0.01*U(p.g.id))*durK*(1-0.03*(p.w.punct||0))/0.99*relK*(kc?kc.rel:1)*(overpower(md)?0.75:1)),0.3,0.995);
  // 0.36: модель, доведённая гонками (гоночная команда находит и устраняет слабые места), ломается реже — до трети поломок меньше
  const rel1=md.dv?clamp(1-(1-rel0)*dvFail(md),0.3,0.99):rel0,rel=md.rr?clamp(1-(1-rel1)*(1-Math.min(RR_MAX,md.rr)),0.3,0.995):rel1;
  const R={hp,kg:Math.round(m),P,kd,crr,cd,cg,brk,grip,rel,wb:p.c.wb+(p.e.hp>40?0.3:0),wire:!!p.w.wire,mech:!mo&&mechanicEra(y),hpKg:hp/m*1000};
  if(prep===3)R.fx={eKg,gKg,cKg,bKg,eff,bal,car:m-crew-40};   // 0.80: числа узлов формульной машины — для карточки гоночного КБ
  return R;
}
function carStats(md,prep,y){
  y=y||(G?G.y:1895);const st=carBase(md,prep,y),{P,kd,crr}=st,m=st.kg,p=parts(md),g=9.81;
  let v=20;for(let i=0;i<30;i++){const f=kd*v*v*v+crr*m*g*v-P,df=3*kd*v*v+crr*m*g;v=Math.max(3,v-f/df);}
  let t=0,vv=0.5,t30=999;const muT=0.75*(p.w.grip||1);while(vv<16.7&&t<120){const a=Math.min(muT*g*0.56,(P/Math.max(vv,3.5)-kd*vv*vv-crr*m*g)/m);if(a<=0.02){t=999;break;}vv+=a*0.05;t+=0.05;if(vv>=8.33&&t30===999)t30=t;}
  st.vmax=v;st.acc=t;st.acc30=t30;return st;
}
// Какие колёса рисовать: деревянные, проволочные или стальные диски
function wheelKind(md,y){const w=parts(md).w;return w.wire?'wire':w.disc?'disc':y>=1912?'wire':'wood';}
function accText(st){return st.acc<999?`0–60 за ${st.acc.toFixed(1).replace('.',',')} с`:st.acc30<999?`0–30 за ${st.acc30.toFixed(1).replace('.',',')} с`:'разгон медленный';}
function statsLine(st){return `${Math.round(st.vmax*3.6)} км/ч · ${accText(st)} · ${st.kg} кг · ${Math.round(st.hp)} л.с.`;}
