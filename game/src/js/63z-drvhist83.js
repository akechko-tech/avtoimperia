/* ================= 0.83: ПИЛОТЫ — КОНТРАКТЫ ПО ИСТОРИИ, СОГЛАСИЕ, РОСТ МАСТЕРСТВА (ТЗ 83.45, пп. 5–7) =================
   Было: в июне 1965 года «свободен» Джим Кларк — $25 800, хотя он в «Лотусе»; Стигу Бломквисту 18 лет, а мастерство сразу взрослое.
   • Звёзды заняты командами своего года: «Формула-1» — по заявкам сезонов (F1L82), остальные и до 1950 года — по маркам пилота (оценка).
     Перекупить можно; в ноябре–декабре свободен тот, кто на следующий год меняет команду; на отдельную гонку зовут, если их команда туда не едет.
   • Согласие: пилот смотрит на машину. Лучшие в слабую команду не идут или просят в полтора раза больше.
   • Мастерство растёт от дебюта к вершине 2–6 лет и снижается в последние годы карьеры (по длине карьеры пилота; года рождения в данных нет). */
const DRVC83={rise:.12,fall:.06};let DRVY83=0;
function drvCurve83(from,to,y){const L=to-from+1;if(!(L>2))return 1;const R=clamp(Math.round(L*.35),1,6),D=clamp(Math.round(L*.2),0,5),t=y-from,e=to-y,a=L<6?.5:1;let k=1;if(t>=0&&t<R)k-=DRVC83.rise*a*(R-t)/R;if(e>=0&&e<D&&to<2000)k-=DRVC83.fall*a*(D-e)/(D+1);return k;}
function drvSync83(y){if(!(y>0)||y===DRVY83)return;DRVY83=y;DRIVERS.forEach(d=>{if(d.cn81||d.tester)return;if(d.skP83===undefined)d.skP83=d.sk;d.sk=Math.max(.45,Math.round(d.skP83*drvCurve83(d.from,d.to,y)*1000)/1000);if(d.skP83<.45)d.sk=d.skP83;});try{if(typeof managerPlan==='function'&&managerPlan.c)managerPlan.c.clear();}catch(e){errQuiet(e);}}
{const f0=step;step=function(){const r=f0.apply(this,arguments);try{if(G)drvSync83(G.y);}catch(e){errQuiet(e);}return r;};}
{const f0=raceField;raceField=function(rc,s){try{if(s)drvSync83(s.y);}catch(e){errQuiet(e);}return f0.apply(this,arguments);};}
{const f0=migrate;migrate=function(){const s=f0.apply(this,arguments);try{if(s)drvSync83(s.y);}catch(e){errQuiet(e);}return s;};}
let DRVM83=null;function drvId83(id){if(!DRVM83||DRVM83.n!==DRIVERS.length){DRVM83=new Map(DRIVERS.map(d=>[d.id,d]));DRVM83.n=DRIVERS.length;}return DRVM83.get(id)||null;}
/* ---------- настоящая команда года ---------- */
function drvMq83(d,y){const M=(d.mq||[]);if(!M.length)return '';const B=new Set(rbrands80(y).map(b=>b[0])),L=M.filter(m=>B.has(m)),P=L.length?L:M;return P[Math.min(P.length-1,Math.max(0,Math.floor((y-d.from)/Math.max(1,d.to-d.from+1)*P.length)))];}
function histTeam83(d,y){if(!d||d.tester||d.cn81||!(y>=d.from&&y<=d.to))return '';const p=d.skP83||d.sk;if(y>=1950){const t=f1Team82(d.id,y);if(t)return p>=.8?t:'';}if(y<1925||p<.87)return '';return drvMq83(d,y);}
function ownTeam83(s,n){if(!n||coMine88(s,n))return true;const t=RACE_TEAMS.find(x=>x.n===n);return !!(t&&pkIs(t,s));}
function histCon83(s,id){if(!s||s.mode==='racer'||s.y<1925)return null;const d=drvId83(id);if(!d||(s.drivers||[]).includes(id))return null;const t=histTeam83(d,s.y);if(!t||ownTeam83(s,t))return null;
  if(s.m>=10&&histTeam83(d,s.y+1)!==t)return null;return {team:t,until:s.y,h83:1};}
{const f0=rivDrv80;rivDrv80=function(s,id){return f0.apply(this,arguments)||histCon83(s,id);};}
// разово, на гонку: команда пилота туда не едет — можно позвать
{const f0=availDrivers;availDrivers=function(s){const rc=ctx82();const L=f0.apply(this,arguments);if(!rc||!s||s.mode==='racer'||s.y<1925||rc.match)return L;try{
    let T=null;const have=new Set(L.map(d=>d.id)),ex=(PIONEERS[s.pioneer]||{}).drv,add=[];DRIVERS.forEach(d=>{if(!(d.from<=s.y&&d.to>=s.y)||have.has(d.id)||d.id===ex||(s.drivers||[]).includes(d.id)||s.rivDrv80&&s.rivDrv80[d.id]&&s.rivDrv80[d.id].until>=s.y)return;const C=histCon83(s,d.id);if(!C)return;
      if(!T)T=new Set(fieldTeams(rc,s,0).map(t=>t.n));if(T.has(C.team)||(typeof aiOut==='function'&&aiOut(s,d.id))||drvOut(s,d.id)||!guestOk82(d,rc,s))return;add.push(d);});return add.length?L.concat(add):L;}catch(e){errQuiet(e);return L;}};}
/* ---------- рынок января: марка берёт своих, а не случайных ---------- */
{const f0=rivMarket80;rivMarket80=function(s){const was=s&&s.rivDrv80?new Set(Object.keys(s.rivDrv80)):new Set(),r=f0.apply(this,arguments);try{if(s&&s.m===0&&s.rivDrv80)for(const id in s.rivDrv80){const C=s.rivDrv80[id];if(was.has(id)||C.p83)continue;const d=DRIVERS.find(x=>x.id===id),t=histTeam83(d,s.y);if(t&&!ownTeam83(s,t)){C.team=t;C.until=s.y;}}}catch(e){errQuiet(e);}return r;};}
/* ---------- согласие пилота ---------- */
// сила команды: машина против лучших года и победы за два года
function teamPull83(s){let q=0;try{const L=(s.raceLog||[]).filter(r=>r.y>=s.y-1&&r.cls!=='moto'),w=L.filter(r=>r.place===1).length;q=Math.min(.6,w*.12);if(L.length>=4&&w/L.length>.3)q+=.15;const F=formulaCar(s);if(F){const a=rkbStats80(s),b=rkbRef80(s.y,true),k=a?rkbLap80(a)/rkbLap80(b):9;q+=k<1.005?.5:k<1.02?.35:k<1.04?.2:.05;}q+=Math.min(.2,(s.rdept||0)*.03);}catch(e){errQuiet(e);}return clamp(q,0,1);}
function drvWill83(s,d){const p=d.skP83||d.sk,need=p>=.93?.6:p>=.88?.4:p>=.83?.2:0,q=teamPull83(s);if(q>=need)return {ok:true,k:1,why:''};const F=formulaCar(s);
  const why=!(s.raceLog||[]).some(r=>r.y>=s.y-1&&r.place===1)?'у команды нет побед за два года':F?'ваша машина медленнее лучших':'нет формульной машины';return need-q>.25?{ok:false,k:1.5,why}:{ok:true,k:1.5,why};}
{const f0=rivBuyCost80;rivBuyCost80=function(s,d){const c=f0.apply(this,arguments);try{return Math.round(c*drvWill83(s,d).k/100)*100;}catch(e){errQuiet(e);return c;}};}
{const f0=rivBuy80;rivBuy80=function(s,id){const d=DRIVERS.find(x=>x.id===id),W=d&&drvWill83(s,d);if(W&&!W.ok){toast(`${d.n} отказывается: ${W.why}`);return false;}const C=rivDrv80(s,id);if(C&&C.h83){s.rivDrv80=s.rivDrv80||{};if(!s.rivDrv80[id]||s.rivDrv80[id].until<s.y)s.rivDrv80[id]=C;}const r=f0.apply(this,arguments);if(!r&&C&&C.h83&&s.rivDrv80)delete s.rivDrv80[id];return r;};}
// карточка: кто где ездит, цена и согласие
rivDrvCard80=function(s){if(!s||s.mode==='racer')return '';drvSync83(s.y);const M=new Map();for(const id in s.rivDrv80||{}){const C=s.rivDrv80[id];if(C.until>=s.y&&!(s.drivers||[]).includes(id))M.set(id,C);}if(s.y>=1925)DRIVERS.forEach(d=>{if(d.from<=s.y&&d.to>=s.y&&!M.has(d.id)){const C=histCon83(s,d.id);if(C)M.set(d.id,C);}});
  const L=[...M].map(([id,C])=>[DRIVERS.find(d=>d.id===id),C]).filter(x=>x[0]).sort((a,b)=>b[0].sk-a[0].sk),all=typeof RIVALL83!=='undefined'&&RIVALL83,V=all?L:L.slice(0,8);if(!L.length)return '';
  return `<section class="card" id="sec-rivdrv80"><h2>Пилоты у соперников</h2><p class="small muted" style="margin-top:4px">Ездят за свои команды. Можно перекупить, дождаться ноября — тогда свободны те, кто меняет команду, — или позвать на одну гонку, куда их команда не едет.</p>
    ${V.map(([d,C])=>{const W=drvWill83(s,d);return `<div class="row" style="margin-top:6px"><div><b>${esc(d.n)}</b> <span class="muted small">мастерство ${Math.round(d.sk*100)} · ${esc(C.team)} до конца ${C.until} года${W.why?` · <span class="warn">${W.ok?'просит больше':'не пойдёт'}: ${esc(W.why)}</span>`:''}</span></div>${W.ok?`<button class="btn sm" data-act="rivBuy80" data-k="${esc(d.id)}">Перекупить · ${money(rivBuyCost80(s,d))}</button>`:''}</div>`;}).join('')}${L.length>8?`<button class="btn sm" style="margin-top:8px" data-act="rivAll83">${all?'Свернуть':'Все '+L.length}</button>`:''}</section>`;};
let RIVALL83=false;ACT.rivAll83=()=>{RIVALL83=!RIVALL83;rerender();};
