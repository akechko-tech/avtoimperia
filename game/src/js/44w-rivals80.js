/* ===== 0.80, блок 7 (ТЗ 8.8): гоночные марки играют на свои сильные стороны — рынок пилотов и ответ на господство =====
   Слово автора: «Я не заметил, чтобы они покупали хороших пилотов, за них нет конкуренции, они почти всегда свободны… Они сейчас
   идут линейно… не учитывая то, что я всё выигрываю на Форде».
   • Рынок пилотов: каждый январь гоночные марки своих лет (Bugatti 1909–1939, Alfa Romeo 1910–1987, Mercedes-Benz 1901–1955 и с 1993,
     Maserati 1926–1957, Auto Union 1934–1939, Ferrari с 1947, Vanwall 1954–1960, Cooper 1955–1969, BRM 1951–1977, Lotus 1958–1994,
     Brabham 1962–1992, McLaren с 1966, Tyrrell 1970–1998, Williams с 1977, Porsche с 1951 — годы по памяти, сверить) подписывают
     контракты с лучшими свободными гонщиками на год–два. Такой гонщик игроку недоступен, пока не кончится контракт, — или его можно
     перекупить: отступные — два с половиной годовых расхода на пилота (оценка). В газете — кто кого переманил.
   • Ответ на господство: если игрок выиграл больше половины своих гонок за год (от четырёх стартов), на следующий год гоночные
     марки поднимают бюджет — их машины быстрее (поправка «накала» +3 %), переманивают лучших пилотов первыми; газеты пишут. */
const RBRAND80=[['Bugatti',1909,1939,0.9],['Alfa Romeo',1910,1987,1],['Mercedes-Benz',1901,1955,1.1],['Mercedes-Benz',1993,1999,1.1],['Maserati',1926,1957,0.9],['Auto Union',1934,1939,1.05],
  ['Ferrari',1947,1999,1.15],['Vanwall',1954,1960,0.9],['Cooper',1955,1969,0.95],['BRM',1951,1977,0.85],['Lotus',1958,1994,1.05],['Brabham',1962,1992,0.95],['McLaren',1966,1999,1.1],
  ['Tyrrell',1970,1998,0.9],['Williams',1977,1999,1.1],['Porsche',1951,1999,1]];
function rbrands80(y){return RBRAND80.filter(b=>y>=b[1]&&y<=b[2]);}
function rivDrv80(s,id){const C=s&&s.rivDrv80&&s.rivDrv80[id];return C&&C.until>=s.y?C:null;}
{const f0=availDrivers;availDrivers=function(s){const L=f0.apply(this,arguments);try{if(s&&s.rivDrv80&&s.mode!=='racer')return L.filter(d=>!rivDrv80(s,d.id));}catch(e){errQuiet(e);}return L;};}
function domY80(s,y){const L=(s.raceLog||[]).filter(r=>r.y===y&&r.cls!=='moto'),w=L.filter(r=>r.place===1).length;return L.length>=4&&w/L.length>0.5;}
function rivMarket80(s){if(!s||s.mode==='racer'||s.m!==0)return;const B=rbrands80(s.y);if(!B.length)return;s.rivDrv80=s.rivDrv80||{};
  for(const k in s.rivDrv80)if(s.rivDrv80[k].until<s.y)delete s.rivDrv80[k];
  const dom=domY80(s,s.y-1);if(dom){s.dom80=s.y;pushEvent({kicker:'Гонки',loud:1,title:`Соперники отвечают на победы «${s.company}»`,deck:`${B.slice(0,3).map(b=>b[0]).join(', ')} поднимают бюджеты`,text:`В ${s.y-1} году «${s.company}» выиграла больше половины своих гонок. Гоночные марки строят новые машины раньше обычного и переманивают лучших пилотов.`});}
  const pool=DRIVERS.filter(d=>d.from<=s.y&&d.to>=s.y&&!(s.drivers||[]).includes(d.id)&&!s.rivDrv80[d.id]&&!(typeof drvOut==='function'&&drvOut(s,d.id))).sort((a,b)=>b.sk-a.sk);
  const n=Math.min(pool.length-2,Math.round(B.length*(dom?1.5:1)));const signed=[];
  for(let i=0;i<n;i++){const d=pool[i],b=B[i%B.length];if(!d)break;s.rivDrv80[d.id]={team:b[0],until:s.y+(Math.random()<0.5?0:1)};signed.push(`${b[0]} — ${d.n}`);}
  if(signed.length)addLog(`Рынок пилотов ${s.y}: ${signed.slice(0,4).join('; ')}${signed.length>4?` и ещё ${signed.length-4}`:''}.`,'hist');
  if(dom){const D=(s.drivers||[]).map(id=>DRIVERS.find(d=>d.id===id)).filter(Boolean).sort((a,b)=>b.sk-a.sk)[0];
    if(D&&!s.rdeal80)drvOffer83(s,D,B[0][0],2.5);}}
{const f0=step;step=function(){const s=G;const r=f0.apply(this,arguments);try{if(r!==false&&s&&!s.over&&!arguments.length)rivMarket80(s);}catch(e){errQuiet(e);}return r;};}
{const f0=raceHeat;raceHeat=function(s){let h=f0.apply(this,arguments);try{if(s&&s.dom80===s.y)h+=0.03;}catch(e){errQuiet(e);}return h;};}
function rivBuyCost80(s,d){const C=rivDrv80(s,d.id),k=2*1.25;/* 0.83 (83.45): на четверть дороже отступных; своего проданного — дороже, чем за него дали */return Math.round(Math.max(drvYear83(d,s)*k,C&&C.p83?C.p83*1.25:0)/100)*100;}
function rivBuy80(s,id){const d=DRIVERS.find(x=>x.id===id),C=rivDrv80(s,id);if(!d||!C)return false;if(typeof teamSeats==='function'&&teamSeats(s).free<=0){toast('В команде нет свободного места');return false;}
  const c=rivBuyCost80(s,d);if(noPay(s,c))return false;s.cash-=c;delete s.rivDrv80[id];s.drivers=s.drivers||[];s.drivers.push(id);s.dmood=s.dmood||{};s.dmood[id]={v:75,why:'Перешёл из '+C.team,m:mi(s)};
  pushEvent({kicker:'Гонки',title:`«${s.company}» переманивает ${d.n} у ${C.team}`,deck:`Отступные — ${money(c)}`,text:`${C.team} теряет пилота посреди контракта.`});return true;}
function rivDrvCard80(s){if(!s||s.mode==='racer'||!s.rivDrv80)return '';const L=Object.entries(s.rivDrv80).filter(([id,C])=>C.until>=s.y).map(([id,C])=>[DRIVERS.find(d=>d.id===id),C]).filter(x=>x[0]).sort((a,b)=>b[0].sk-a[0].sk).slice(0,8);
  if(!L.length)return '';return `<section class="card" id="sec-rivdrv80"><h2>Пилоты у соперников</h2><p class="small muted" style="margin-top:4px">По контракту — недоступны, пока не кончится срок; можно перекупить.</p>
    ${L.map(([d,C])=>`<div class="row" style="margin-top:6px"><div><b>${esc(d.n)}</b> <span class="muted small">мастерство ${Math.round(d.sk*100)} · ${esc(C.team)} до конца ${C.until} года</span></div><button class="btn sm" data-act="rivBuy80" data-k="${esc(d.id)}">Перекупить · ${money(rivBuyCost80(s,d))}</button></div>`).join('')}</section>`;}
SUB51.race.of['sec-rivdrv80']='team';
{const f0=teamCard;teamCard=function(s){const h=f0.apply(this,arguments);try{return h+rivDrvCard80(s);}catch(e){errQuiet(e);return h;}};}
