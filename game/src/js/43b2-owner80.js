/* ===== 0.80, блок 7: хозяин за рулём (ТЗ 8.7 «Хозяин за рулём — только если он в самом деле гонялся», «Хозяин-любитель — до первой
   серьёзной аварии»; 8.26 — пари с «Доски вызовов»; 8.50, п. 1 — Ламборгини не в формульной машине) =====
   • «Вы за рулём» пилотом в заявке — только у хозяина, который в истории сам гонялся (research/0.80/heroes, поле racing), и пока он может.
   • Гонщик по ремеслу (pro) — едет на всём, травмы — по общим правилам. Любитель (am) — не садится в формульные и рекордные машины
     и ездит до первой серьёзной аварии (тяжесть 2 и выше): дальше — только нанятые пилоты; газета пишет почему.
   • Пари и состязания с «Доски вызовов» (матч, пари на гонку, спор о скорости) — за руль может сесть хозяин любого героя (8.26, п. 1),
     кроме любителя после серьёзной аварии.
   • «Еду сам» остаётся у всех: игрок ведёт машину своего пилота (так уже устроено для хозяина в больнице).
   Список — по research/0.80/heroes/heroes.jsonl (racing.raced_himself) и PIO_RACE; помеченное «сверить» — в ведомости. */
const OWNER80={
  // гонщики по ремеслу
  renault:'pro',ferrari:'pro',r_lancia:'pro',r_chevrolet:'pro',r_rickenbacker:'pro',r_maserati:'pro',curtiss:'pro',
  // любители: гонялись, но не ремеслом
  ford:'am',olds:'am',dedion:'am',bugatti:'am',honda:'am',late_honda_cars:'am',lamborghini:'am',farman:'am',rolls:'am',hendee:'am',
  custom:'am',r_custom:'pro'};
const OWNER_WHY80={ford:'Гросс-Пойнт, 1901 — победа над Уинтоном; потом за руль сажал Барни Олдфилда',olds:'заезд по пляжу Ормонд — сам, но гонщиком не был',
  dedion:'Париж — Руан, 1894 — пришёл первым на паровом экипаже',bugatti:'в юности — гонки на трициклах',honda:'Тамагава, 1936 — авария; гонки бросил',
  late_honda_cars:'Тамагава, 1936 — авария; гонки бросил',lamborghini:'«Милле Милья» 1948 — разбил переделанный Fiat Topolino о стену; к гонкам охладел',
  farman:'Париж — Бордо, 1901 — седьмое место',rolls:'автогонки и воздухоплавание (сверить годы)',hendee:'бывший велогонщик',
  renault:'побеждал в классе вуатюреток в 1899–1903 годах',ferrari:'гонщик Alfa Romeo: Савио 1923, Кубок Ачербо 1924',r_lancia:'заводской гонщик Fiat с 1900 года',
  r_chevrolet:'гонщик Fiat и Buick, Индианаполис 1915',r_rickenbacker:'Индианаполис-500 с 1911 года',r_maserati:'гонщик Bianchi, сам вёл Tipo 26 в Тарга Флорио 1926',
  curtiss:'рекорды на мотоцикле 1903 и 1907 годов'};
function ownerKind80(s){if(!s)return null;if(s.racer)return 'pro';return OWNER80[s.pioneer]||null;}
function ownerStopped80(s){return !!(s&&s.ownerOff80);}
function chalRace80(s,rc){return !!(rc&&(rc.match||(s&&s.chal&&s.chal.rk===rc.key)));}
// может ли хозяин сам быть пилотом в этой гонке; why — почему нет (одна строка)
function meAllowed80(s,rc){const k=ownerKind80(s);
  if(s&&s.racer)return {ok:true};
  if(ownerStopped80(s)&&k!=='pro')return {ok:false,why:`после аварии в «${s.ownerOff80.race}» (${s.ownerOff80.y}) хозяин за руль гоночной машины не садится`};
  if(rc&&chalRace80(s,rc))return {ok:true};                           // 8.26: пари — любой герой
  if(!k)return {ok:false,why:'хозяин в истории сам не гонялся — за рулём пилоты команды'};
  if(k==='am'&&rc&&((typeof formulaRace==='function'&&formulaRace(rc))||rc.t==='record'||rc.kind==='record'))return {ok:false,why:'хозяин-любитель не садится в формульные и рекордные машины'};
  return {ok:true};}
let ME_RC80=null;   // гонка, для которой сейчас собирают заявку (ставят обёртки ниже)
function meCtx80(rc,fn){const p=ME_RC80;ME_RC80=rc||p;try{return fn();}finally{ME_RC80=p;}}
{const f0=meOut;meOut=function(s){if(f0.apply(this,arguments))return true;try{const rc=ME_RC80||(typeof RS!=='undefined'&&RS&&RS.key&&raceByKey(RS.key))||null;return !meAllowed80(s,rc).ok;}catch(e){errQuiet(e);return false;}};}
{const f0=injNote;injNote=function(s,id){const t=f0.apply(this,arguments);if(t||id!=='me')return t;try{const rc=ME_RC80||(typeof RS!=='undefined'&&RS&&RS.key&&raceByKey(RS.key))||null,A=meAllowed80(s,rc);return A.ok?'':A.why;}catch(e){errQuiet(e);return t;}};}
// pioRacer: «гонщик ли хозяин» — у кого в этой гонке нет права ехать, тот не гонщик
{const f0=pioRacer;pioRacer=function(s){return f0.apply(this,arguments)&&!meOut(s);};}
// серьёзная авария любителя — конец его гонок (правило 0.74 «хозяин из гонок не уходит» для любителя отменено)
{const f0=injApply;injApply=function(s,rc,res){let amHurt=null;try{if(ownerKind80(s)!=='pro'&&!s.racer)(res||[]).forEach(r=>{if(r&&r.you&&r.drvId==='me'&&r.inj&&r.inj.sev>=2)amHurt=r.inj;});}catch(e){errQuiet(e);}
    const out=f0.apply(this,arguments);
    try{if(amHurt&&!s.ownerOff80){s.ownerOff80={y:rc.y,race:rc.name};const P=PIONEERS[s.pioneer]||{};
        pushEvent({kicker:'Команда',own:1,loud:1,title:`${P.name||'Хозяин'} больше не гоняется`,deck:`После аварии в гонке «${rc.name}»`,
          text:`${amHurt.txt}. Хозяин марки — не гонщик по ремеслу: после такой аварии он за руль гоночной машины больше не сядет. Дальше за марку едут пилоты по контракту и приглашённые.`});}}catch(e){errQuiet(e);}
    return out;};}
// контекст гонки — для заявки, помощника и расчёта
{const f0=managerPlan;managerPlan=function(s,rc){return meCtx80(rc,()=>f0.apply(this,arguments));};}
{const f0=managerLineup;managerLineup=function(s,rc){return meCtx80(rc,()=>f0.apply(this,arguments));};}
{const f0=defaultEntry;defaultEntry=function(s,rc){return meCtx80(rc,()=>f0.apply(this,arguments));};}
// строка паспорта героя: гонялся ли сам
function ownerLine80(s){const k=ownerKind80(s),w=OWNER_WHY80[s&&s.pioneer];if(s&&s.racer)return '';
  return k==='pro'?`Хозяин — гонщик по ремеслу${w?': '+w:''}.`:k==='am'?`Хозяин гонялся любителем${w?': '+w:''}. За рулём — пока не попадёт в серьёзную аварию; в формульные и рекордные машины не садится.`:'Хозяин в истории сам не гонялся: в заявке за рулём — пилоты команды. В пари с «Доски вызовов» сесть за руль можно.';}
// 8.26, п. 1: на карточке вызова — сразу «Еду сам», «Едет мой пилот», «Отказаться»; мастерство хозяина против соперника и риск
function chalSelfOk80(s,C){return !!(s&&C&&['race','match','record'].includes(C.type)&&!s.racer&&!ownerStopped80(s)&&!(typeof meOut==='function'&&injOf(s,'me')));}
function chalSelfLine80(s,C){if(!chalSelfOk80(s,C))return '';const me=Math.round(pioSk(s)*100),k=ownerKind80(s),D=recDriver(s),rv=C&&C.rv&&C.rv.sk?Math.round(C.rv.sk*100):null;
  return ` За рулём можете сесть вы: мастерство ${me}${rv?` против ${rv} у соперника`:''}${D&&D.id?`; ваш лучший пилот — ${D.n} (${Math.round(D.sk*100)})`:''}. ${k==='pro'?'':'Риск: любитель чаще ошибается, а после серьёзной аварии за руль больше не сядет.'}`;}
{const f0=drvResolve;drvResolve=function(s,key){if(key==='chalYesMe'){if(s.chal)s.chal.self80=1;return f0.call(this,s,'chalYes');}return f0.apply(this,arguments);};}
{const f0=openRaceSetup;openRaceSetup=function(key){const r=f0.apply(this,arguments);try{const s=G,C=s&&s.chal;if(C&&C.self80&&C.rk===key&&typeof RS!=='undefined'&&RS&&RS.entries&&RS.entries[0]&&RS.entries[0].drv!=='me'&&meAllowed80(s,raceByKey(key)).ok){RS.entries[0].drv='me';RS.mode='drive';renderRaceSetup(true);}}catch(e){errQuiet(e);}return r;};}
