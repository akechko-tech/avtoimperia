/* ===== 0.80, блок 7 (ТЗ 8.7, «гоночный отдел на помощнике») =====
   Слово автора: «Наверное, должна быть опция включить автопилот, когда всеми мелочами будет заниматься помощник, а я буду только выписывать
   чеки. Он будет предлагать основные большие развилки и сам дальше будет совершенствовать автомобиль, что-то продавать, что-то покупать».
   «Команда» → переключатель «Сам / Помощник» отдельно для авто, мото и авиа. В режиме «Помощник» мелочи — его, в пределах годового
   бюджета отдела (s.tm.cap — тот же, что у заявок «команда сама участвует»): заявки на гонки сезона, доводка формульной машины,
   спонсор (подписывает, если условия выполнимы), продажа машины частнику, найм пилота на свободное место, заявка на сезон серии,
   мотогонки своего класса. Крупные развилки — игроку: продажа команды, перекуп звезды у соперника, отступные за своего лучшего пилота,
   новая формульная машина. Раз в месяц — короткий отчёт помощника в журнале. */
function rhOn80(s,k){return !!(s&&s.rh80&&s.rh80[k||'car']);}
function rhSet80(s,k,on){s.rh80=s.rh80||{};s.rh80[k]=!!on;if(k==='car'){s.tm=s.tm||{};s.tm.auto=!!on;if(on&&!(s.tm.cap>0))s.tm.cap=raceAutoCapDef(s);}}
function rhTick80(s){if(!s||s.mode==='racer'||!(s.rdept>=1))return;const did=[];let spent=0,got=0;const cap=(s.tm&&s.tm.cap)||raceAutoCapDef(s);
  if(rhOn80(s,'car')){
    // спонсор — подписать, если стартов хватит
    try{const O=s.sponOff80;if(O){const st=(s.raceLog||[]).filter(r=>r.y===s.y-1&&r.cls!=='moto').length;if(st>=O.starts*0.8||s.m===0){sponAct80(s,'ok');got+=O.sum;did.push(`спонсор ${O.n} — ${money(O.sum)} в год`);}}}catch(e){errQuiet(e);}
    // продажа машины частнику — да; команда и пилот — развилка игроку
    try{const D=s.rdeal80;if(D&&D.k==='car'){got+=D.price;rdealAct80(s,'ok');did.push(`машина продана частнику за ${money(D.price)}`);}}catch(e){errQuiet(e);}
    // свободное место — лучший пилот по карману
    try{if(typeof teamSeats==='function'&&teamSeats(s).free>0){const d=availDrivers(s).filter(x=>driverFee(x,s)<=cap*0.2).sort((a,b)=>b.sk-a.sk)[0];if(d&&s.cash>driverFee(d,s)*3){const f=driverFee(d,s);s.cash-=f;spent+=f;s.drivers.push(d.id);did.push(`нанят ${d.n}`);}}}catch(e){errQuiet(e);}
    // заявка на сезон серии
    try{if(typeof seasonOpen80==='function'){const y=s.y+1;if(seasonOpen80(s,y)&&!seasonReg80(s,y)&&formulaCar(s,y)&&seasonBond80(s,y)<s.cash*0.3&&seasonJoin80(s,y))did.push(`заявка на сезон ${y} «Формулы-1»`);}}catch(e){errQuiet(e);}
    // доводка формульной машины
    try{if(typeof formUpPreview==='function'){const P=formUpPreview(s);if(P&&!P.why&&P.cost&&P.cost<=cap*0.3&&s.cash>P.cost*4&&formUpStart(s)){spent+=P.cost;did.push('доводка формульной машины');}}}catch(e){errQuiet(e);}}
  if(rhOn80(s,'moto')){try{const now=mi(s),B=mrBikes80(s);mrYear80(s.y).forEach(r=>{if(mrT80(r)-now===1&&!(s.mr80&&s.mr80[r.k])){const m=B.find(x=>mrClassFor80(r,x));if(m&&mrJoin80(s,r.k,m.id))did.push(`заявка: ${r.n}, «${m.name}»`);}});}catch(e){errQuiet(e);}}
  if(did.length)addLog(`Помощник гоночного отдела: ${did.join('; ')}${spent?`. Потрачено ${money(spent)}`:''}${got?`. Получено ${money(got)}`:''}.`,'');}
{const f0=step;step=function(){const s=G;const r=f0.apply(this,arguments);try{if(r!==false&&s&&!s.over&&!arguments.length)rhTick80(s);}catch(e){errQuiet(e);}return r;};}
function rhCard80(s){if(!s||s.mode==='racer'||!(s.rdept>=1))return '';const K=[['car','Авто',true],['moto','Мото',motoVis(s)],['air','Авиа',typeof airOn==='function'&&airOn(s)]].filter(x=>x[2]);
  return `<section class="card" id="sec-rh80"><h2>Кто ведёт отдел</h2><p class="small muted" style="margin-top:4px">«Помощник» берёт мелочи на себя в пределах бюджета ${money((s.tm&&s.tm.cap)||raceAutoCapDef(s))} в год: заявки, доводки, спонсоры, наём, продажа машин частникам. Крупные развилки — вам.</p>
    ${K.map(k=>`<div class="row" style="margin-top:6px"><span>${k[1]}</span><div class="chips"><button class="chip ${rhOn80(s,k[0])?'':'on'}" data-act="rh80" data-k="${k[0]}" data-v="0">Сам</button><button class="chip ${rhOn80(s,k[0])?'on':''}" data-act="rh80" data-k="${k[0]}" data-v="1">Помощник</button></div></div>`).join('')}</section>`;}
SUB51.race.of['sec-rh80']='team';
{const f0=teamCard;teamCard=function(s){const h=f0.apply(this,arguments);try{return rhCard80(s)+h;}catch(e){errQuiet(e);return h;}};}
