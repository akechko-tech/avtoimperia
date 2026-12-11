/* ===== 0.80, блок 7 (ТЗ 8.7): продажа гоночных машин и команды, контракт пилота, машины частнику с поддержкой завода =====
   Слово автора 8 декабря: «Я вложился, заработал гоночный автомобиль, и кто-то хочет купить у меня просто автомобиль… И пусть ко мне
   обращаются… Вторая — просто продать всю гоночную команду в этой серии». Предложения приходят сами (не чаще одного в месяц).
   Цены машины для частника — по пачке 5 (`claude/issledovanie-0.80-chatgpt.md`): Maserati 250F (1954) — £5 200 ≈ $14 600; Ford GT40 (1964) —
   £5 200; Porsche 917 (1969) — 140 000 марок ≈ $35 000; 917K (1971) — $78 000; между точками и за ними — по ценам года (оценка).
   Минус проданной машины — она у соперников: в формульных гонках этого года соперники быстрее на 1 % за каждую (оценка), газета пишет.
   Отступные за пилота — годовой гонорар ×1,5–2,5 (оценка); пилот уходит. Машины частнику с поддержкой завода (как Jaguar и Ecurie Ecosse) —
   расходы на сезон, его подиумы — слава вашей марки. */
const RCAR_P80=[[1954,14600],[1964,14600],[1969,35000],[1971,78000]];
function rcarPrice80(s,y){let p=null;for(const x of RCAR_P80)if(y>=x[0])p=x;const a=p||RCAR_P80[0];return Math.round(a[1]*tabAt(CPI,y)/tabAt(CPI,a[0])*cpi(s)/tabAt(CPI,s.y)/100)*100;}
const PRIV_N80=['Ecurie Ecosse','Rob Walker Racing','Scuderia Centro Sud','Ecurie Francorchamps','Equipe Nationale Belge','Écurie Bleue','Scuderia Filipinetti','Brabham (клиент)','Kremer Racing','Joest Racing'];
function rdealWins80(s){return (s.raceLog||[]).filter(r=>r.y===s.y&&r.place===1&&r.cls!=='moto').length;}
function rdealTick80(s){if(!s||s.mode==='racer'||(s.rdept||0)<1||s.rdeal80)return;const wins=rdealWins80(s),F=typeof formulaCar==='function'?formulaCar(s,s.y):null,r=Math.random();
  if(F&&wins>=1&&s.y>=1934&&r<0.18){const who=PRIV_N80[Math.floor(Math.random()*PRIV_N80.length)];s.rdeal80={k:'car',who,price:Math.round(rcarPrice80(s,s.y)*(1+wins*0.1)/100)*100,t:mi(s)};}
  else if((s.drivers||[]).length&&wins>=2&&r<0.26){const D=(s.drivers||[]).map(id=>DRIVERS.find(d=>d.id===id)).filter(Boolean).sort((a,b)=>b.sk-a.sk)[0];
    if(D){const rv=(typeof BOT_DEF!=='undefined'&&BOT_DEF.length?BOT_DEF[Math.floor(Math.random()*BOT_DEF.length)].n:'соперник')||'соперник';s.rdeal80={k:'drv',who:rv,id:D.id,price:Math.round(driverFee(D,s)*12*(1.5+Math.random())/100)*100,t:mi(s)};}}
  else if(typeof seasonReg80==='function'&&seasonReg80(s,s.y)&&s.m===8&&r<0.3){s.rdeal80={k:'team',who:PRIV_N80[Math.floor(Math.random()*PRIV_N80.length)],price:Math.round((rcarPrice80(s,s.y)*20+teamUpkeep(s)*24)/1000)*1000,t:mi(s)};}
  if(s.rdeal80){const D=s.rdeal80;pushEvent({kicker:'Команда',own:1,loud:1,title:D.k==='car'?`${D.who} хочет купить вашу гоночную машину`:D.k==='drv'?`${D.who} предлагает отступные за пилота`:`${D.who} хочет купить вашу команду в «Формуле-1»`,deck:money(D.price),text:'Ответить — «Гонки» → «Команда».'});}}
{const f0=step;step=function(){const s=G;const r=f0.apply(this,arguments);try{if(r!==false&&s&&!s.over&&!arguments.length){if(s.rdeal80&&mi(s)-s.rdeal80.t>2)s.rdeal80=null;rdealTick80(s);privTick80(s);}}catch(e){errQuiet(e);}return r;};}
function rdealAct80(s,v){const D=s.rdeal80;if(!D)return false;s.rdeal80=null;if(v==='no'){addLog(`Отказ: ${D.who}.`,'');return true;}
  if(D.k==='car'){s.cash+=D.price;s.rsold80=s.rsold80||{};s.rsold80[s.y]=(s.rsold80[s.y]||0)+1;
    pushEvent({kicker:'Гонки',title:`${D.who} выйдет на старт на машине «${s.company}»`,deck:`Продана за ${money(D.price)}`,text:'Частник на вашей машине — теперь соперник заводской команды.'});return true;}
  if(D.k==='drv'){const dr=DRIVERS.find(x=>x.id===D.id);s.cash+=D.price;s.drivers=(s.drivers||[]).filter(id=>id!==D.id);addLog(`${dr?dr.n:'Пилот'} уходит в ${D.who}: отступные ${money(D.price)}.`,'good');return true;}
  if(D.k==='team'){s.cash+=D.price;if(s.season80&&s.season80[s.y])s.season80[s.y].f1=0;const F=formulaAt(s.y);if(s.formula&&F)delete s.formula[F.id];
    pushEvent({kicker:'Гонки',title:`«${s.company}» продаёт команду «Формулы-1»`,deck:`Покупатель — ${D.who}, ${money(D.price)}`,text:'Машины, люди и заявка на сезон переходят к покупателю.'});return true;}
  return false;}
// проданная машина у соперников: в формульных гонках года — на 1 % быстрее за каждую
{const f0=raceHeat;raceHeat=function(s){let h=f0.apply(this,arguments);try{const n=s&&s.rsold80&&s.rsold80[s.y]||0;if(n)h+=0.01*n;}catch(e){errQuiet(e);}return h;};}
// машины частнику с поддержкой завода: расходы на сезон, его подиумы — слава вашей марки (подиум — раз в несколько гонок, по силе вашей формульной машины)
function privCost80(s){return Math.round(rcarPrice80(s,s.y)*2+teamUpkeep(s)*3);}
function privTick80(s){const P=s.priv80;if(!P||P.y!==s.y)return;if(Math.random()<0.25*(1+rdealWins80(s)*0.1)){s.rep=clamp(s.rep+0.6*bn('raceRep'),0,100);P.pod=(P.pod||0)+1;addLog(`${P.who} на машине «${s.company}» — на подиуме: слава вашей марки растёт.`,'good');}}
function privJoin80(s){if(s.priv80&&s.priv80.y===s.y)return false;const c=privCost80(s);if(noPay(s,c))return false;s.cash-=c;s.priv80={y:s.y,who:PRIV_N80[Math.floor(Math.random()*4)],cost:c};addLog(`Машины и механики на сезон ${s.y} — частной команде ${s.priv80.who}: ${money(c)}. Едет под своим именем, её победы — слава вашей марки.`,'good');return true;}
function rdealCard80(s){if(!s||s.mode==='racer'||(s.rdept||0)<1)return '';const D=s.rdeal80,P=s.priv80&&s.priv80.y===s.y?s.priv80:null,F=typeof formulaCar==='function'&&formulaCar(s,s.y);
  const what=D?(D.k==='car'?`${esc(D.who)} хочет купить вашу гоночную машину за ${money(D.price)}. Минус — ваша машина у соперников на старте.`:D.k==='drv'?`${esc(D.who)} предлагает ${money(D.price)} отступных за пилота ${esc((DRIVERS.find(x=>x.id===D.id)||{}).n||'')}.`:`${esc(D.who)} предлагает ${money(D.price)} за всю команду «Формулы-1»: машины, люди и заявка на сезон.`):'';
  return `<section class="card" id="sec-rdeal80"><h2>Сделки команды</h2>${D?`<p class="small" style="margin-top:4px">${what}</p><div class="btns"><button class="btn sm primary" data-act="rdeal80" data-v="ok">Согласиться</button><button class="btn sm" data-act="rdeal80" data-v="no">Отказать</button></div>`:'<p class="small muted" style="margin-top:4px">Покупатели на гоночные машины, команду и контракты пилотов приходят сами — после побед.</p>'}
    ${F||s.y>=1950?`<div class="row" style="margin-top:8px"><div><b>Машины частнику с поддержкой завода</b><p class="small muted">${P?`${esc(P.who)} едет на ваших машинах в ${s.y} году${P.pod?` · подиумов: ${P.pod}`:''}`:`как Jaguar и Ecurie Ecosse: машины и механики на сезон — ${money(privCost80(s))}; едет под своим именем, победы — слава вашей марки`}</p></div>${P?'':`<button class="btn sm" data-act="priv80">Дать машины</button>`}</div>`:''}</section>`;}
SUB51.race.of['sec-rdeal80']='team';
{const f0=teamCard;teamCard=function(s){const h=f0.apply(this,arguments);try{return h+rdealCard80(s);}catch(e){errQuiet(e);return h;}};}
