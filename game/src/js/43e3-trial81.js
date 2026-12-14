/* ===== 0.81 · сценарии (ТЗ 81.10, п. 4): «Еду сам» в пробеге и экспедиции =====
   Слово автора: «„Чёрный рейд“… хочу сам сесть за руль и проехать этот путь. То же с вызовом на пробег — хочу ехать сам,
   а не узнать результат в конце». Было: пробег и экспедиция считались только расчётом в месяц итогов (trialSim).
   Стало: в карточке принятого вызова — кнопка «Еду сам: участок пути». Участок — дорога страны года в 3D, как у дорожных
   гонок (заезд один на один, ваша серийная машина против машины соперника, без подготовки). Итог вызова — по сумме:
   свой участок (время и поломка — как проехали) плюс расчёт остального пути. Участок едут один раз, до месяца итогов.
   Пустыни, джунглей Конго и Мадагаскара как местности в гонке нет — участок экспедиции идёт по грунтовой дороге (на проверку автору). */
MATCH_ST.trial81='Участок пробега';
function trial81Can(s,C){C=C||s.chal;return !!(C&&C.acc&&(C.type==='trial'||C.type==='exped')&&!C.self81&&mi(s)<C.end&&!(typeof R!=='undefined'&&R));}
function trial81Km(C){return Math.round(clamp(C.km*(C.type==='exped'?0.01:0.03),15,80));}
function trial81Car(s,C){return s.models.find(m=>m.id===C.md&&(m.status==='prod'||m.status==='sale'))||null;}
// машина соперника на участке — та же, что в расчёте итога
function trial81Rival(s,C){if(C.type==='trial')return trialRival(s,C);const md=trial81Car(s,C),rv=rivalCar(RIVAL_CAR[md?segOf(md):'middle']?segOf(md):'middle',s.y);
  return {md:{...rv[2],t:'t1',paint:'#333',name:rv[1],made:0,ai:1},name:rv[1]};}
function trial81Leg(C){return String(C.route||'').split(/\s+—\s+/).slice(0,2).join(' — ')||C.route;}
function trial81Rc(s,C){const key='trial81-'+mi(s),km=trial81Km(C),c=C.type==='exped'?(C.c||s.country):s.country;
  return {id:'trial81',key,y:s.y,m:s.m,c:COUNTRIES[c]?c:s.country,host:COUNTRIES[c]?c:s.country,t:'road',km,laps:0,match:1,kind:'trial81',trial81:C.type,purse:0,dnfK:0.45,
    name:`${C.type==='exped'?'Экспедиция':'Пробег'} ${C.route}: участок`,venue:`участок ${trial81Leg(C)}`,where:COUNTRIES[c]?COUNTRIES[c].name:'',
    hist:C.rh||'',rv:{n:C.mq,c,str:1,mq:[C.mq],drv:'',dn:''}};}
// найти участок по ключу (как матч-гонку в G.chal.rc)
{const f0=raceByKey;raceByKey=function(key){const r=f0.apply(this,arguments);if(r)return r;try{const C=typeof G!=='undefined'&&G&&G.chal;if(C&&C.rc81&&C.rc81.key===key)return C.rc81;}catch(_){errQuiet(_);}return null;};}
// на участок — только машина вызова
{const f0=raceCarsFor;raceCarsFor=function(s,rc){if(rc&&rc.kind==='trial81'){const md=trial81Car(s,s.chal||{});return md?[md]:[];}return f0.apply(this,arguments);};}
// соперник — серийная машина марки-соперника, без гоночной подготовки
{const f0=matchField;matchField=function(rc,s,taken){if(!rc||rc.kind!=='trial81')return f0.apply(this,arguments);const C=s.chal||{},rv=trial81Rival(s,C),y=rc.y;
  return [{you:false,name:C.mq,label:rv.name,drvName:'',drvId:null,sk:0.78,md:rv.md,prep:0,tyre:'hard',gear:0,color:'#3a3d42',pw:1,relK:1,tc:rc.c}];};}
{const f0=matchSetupHTML;matchSetupHTML=function(rc,s){if(!rc||rc.kind!=='trial81')return f0.apply(this,arguments);const C=s.chal||{},rv=trial81Rival(s,C),md=trial81Car(s,C);
  return `<div class="scn-card"><div class="label">Участок пути</div><p class="small" style="margin-top:4px">${esc(rc.venue)} · ${fmtN(rc.km)} км из ${fmtN(C.km)}. Вы — за рулём «${esc(md?md.name:'—')}», рядом — ${esc(rv.name)} (${esc(C.mq)}). Машины серийные, без подготовки.</p>
    <p class="small muted" style="margin-top:4px">Итог вызова — по сумме: ваш участок (время и поломки — как проедете) и расчёт остального пути. Участок едут один раз.</p></div>`;};}
// итог участка — в вызов; само пари решится в месяц итогов
function trial81Results(rc,res,mode,info){const s=G;if(!s)return;info=info||{};const C=s.chal,k=rc.km*1000/Math.max(1,info.len||rc.km*1000);
  const me=res.find(r=>r.you),th=res.find(r=>!r.you),h=r=>r&&!r.dnf&&r.fin>0?r.fin*k/3600:0;
  const S={km:rc.km,hM:h(me),hT:h(th),dM:me&&me.dnf?String(me.dnf):'',dT:th&&th.dnf?String(th.dnf):''};
  if(C&&(C.type==='trial'||C.type==='exped'))C.self81=S;
  const kmh=x=>x>0?Math.round(rc.km/x):0,first=!S.dM&&(S.dT||S.hM<S.hT);
  addLog(`${rc.name}: ${S.dM?'сход ('+S.dM+')':first?'вы впереди':'соперник впереди'}${kmh(S.hM)?` · ${kmh(S.hM)} км/ч`:''}${kmh(S.hT)?`, у ${C?C.mq:'соперника'} — ${kmh(S.hT)} км/ч`:''}. Остальной путь — расчётом, итог — ${C?'в '+MONTHS_P[C.end%12]:'в месяц итогов'}.`,first?'good':'bad');
  lastRace={rc,res,k,won:0,best:first?1:me&&!me.dnf?2:0,mode,cup:'',chal:null,inj:[],vMe:kmh(S.hM),vTh:kmh(S.hT)};
  evHold=1;try{openRaceResult();}catch(e){console.warn(e);}save();render();flushToasts();}
{const f0=raceResults;raceResults=function(rc,res,mode,info){if(rc&&rc.kind==='trial81'){trial81Results(rc,res,mode,info);return;}return f0.apply(this,arguments);};}
// итог вызова: свой участок вместо расчёта той же доли пути; сход на участке — поломка и потерянный час
let TRIAL81_SELF=null;
function trial81Mix(R,S,km){if(!S||!R||!km)return R;const sh=clamp(S.km/km,0,0.5),road=(x,h0,d)=>d?x*(1-sh)+x*sh*1.15+1.3:(h0>0?x*(1-sh)+h0:x);
  const hM=road(R.hM,S.hM,S.dM),hT=road(R.hT,S.hT,S.dT),pM=R.pM+(S.dM?1:0),pT=R.pT+(S.dT?1:0);
  return Object.assign({},R,{hM,hT,pM,pT,kmhM:Math.round(km/hM),kmhT:Math.round(km/hT),win:pM<pT||(pM===pT&&hM<hT),self81:S});}
{const f0=trialSim;trialSim=function(s,C,md,rmd,rnd){const R=f0.apply(this,arguments);return TRIAL81_SELF?trial81Mix(R,TRIAL81_SELF,C&&C.km):R;};}
function trial81Wrap(f0){return function(s){const C=s&&s.chal;TRIAL81_SELF=C&&C.self81?C.self81:null;const S=TRIAL81_SELF;
  try{const r=f0.apply(this,arguments);if(S)try{addLog(`В итоге — и ваш участок за рулём: ${fmtN(S.km)} км${S.dM?` (сход: ${S.dM})`:` за ${trialHrs80(S.hM)}`}.`);}catch(_){errQuiet(_);}return r;}finally{TRIAL81_SELF=null;}};}
trialResolve=trial81Wrap(trialResolve);expedResolve=trial81Wrap(expedResolve);
// кнопка в карточке вызова
function trial81BtnHTML(s,C){if(!C||!(C.type==='trial'||C.type==='exped')||!C.acc)return '';
  if(C.self81){const S=C.self81;return `<p class="small ${S.dM?'warn':'good'}" style="margin-top:6px">Свой участок проехан: ${fmtN(S.km)} км${S.dM?` — сход (${esc(S.dM)})`:` за ${trialHrs80(S.hM)}${S.hT?`, у соперника — ${trialHrs80(S.hT)}`:S.dT?', соперник сошёл':''}`}. Остальной путь — расчётом.</p>`;}
  if(mi(s)>=C.end)return '';const md=trial81Car(s,C),can=!!md;
  return `<button class="btn block" style="margin-top:8px" data-act="trial81Go" ${!can||(s.pending&&s.pending.length)?'disabled':''}>Еду сам: участок ${esc(trial81Leg(C))} (${fmtN(trial81Km(C))} км)</button><p class="small muted" style="margin-top:4px">Или не ехать — тогда весь путь посчитает расчёт, как раньше.</p>`;}
{const f0=chalCardNew;chalCardNew=function(s,C){const h=f0.apply(this,arguments);if(!h||!C||!(C.type==='trial'||C.type==='exped'))return h;const b=trial81BtnHTML(s,C);return b?h.replace(/<\/section>\s*$/,b+'</section>'):h;};}
RACE_ACT.trial81Go=()=>{const s=G,C=s&&s.chal;if(!trial81Can(s,C)){toast('Участок уже проехан или срок вышел');return;}if(!trial81Car(s,C)){toast('Машины вызова нет в выпуске');return;}
  C.rc81=trial81Rc(s,C);try{openRaceSetup(C.rc81.key);}catch(e){console.warn(e);toast('Участок не открылся');}};
