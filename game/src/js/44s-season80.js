/* ===== 0.80, блок 7 (ТЗ 8.7, «Заявка на сезон: команда серии, взнос, постоянные расходы — там, где так было») =====
   Как было (пачка 5, `claude/issledovanie-0.80-chatgpt.md`; помеченное — сверить):
   • Гран-при до 1970 года — заявку на гонку принимал устроитель и сам платил командам стартовые: известной заводской машине
     в 1957 году — до £1 200 за гонку (пилот брал половину). Здесь — «стартовые»: известной команде платят за приезд.
   • «Формула-1» с 1981 года (Договор согласия) — команда заявляется на весь сезон, едет все этапы и строит своё шасси.
     С 1998 года новая команда вносит залог 48 млн долларов, он возвращается по 4 млн в месяц в первый сезон (год — сверить).
   Сделано: заявка на сезон «Формулы-1» с 1981 года — до конца ноября прошлого года (в первый год партии — до первого этапа);
   без неё гонки сезона закрыты; постоянные расходы серии каждый месяц — перевозки, люди, боксы (оценка: половина
   содержания гоночного отдела); пропуск этапа — штраф в размер приза победителя (оценка); залог новичка с 1998 года;
   стартовые Гран-при 1934–1969 годов — по славе марки. */
const SEASON_F1Y80=1981,F1_BOND80=48e6,F1_BOND_Y80=1998;
function f1Race80(rc){return !!(rc&&typeof formulaRace==='function'&&formulaRace(rc)&&rc.y>=SEASON_F1Y80);}
function seasonOf80(s,y){s.season80=s.season80||{};return s.season80[y]||null;}
function seasonReg80(s,y){return !!(s&&s.season80&&s.season80[y]&&s.season80[y].f1);}
// открыта ли заявка на сезон y: с сентября прошлого года до конца ноября; если партия началась позже — до первого этапа
function seasonOpen80(s,y){if(y<SEASON_F1Y80)return false;const now=mi(s),dl=(y-1-1895)*12+10;if(now<=dl&&now>=dl-2)return true;
  const first=RACES.filter(r=>r.y===y&&f1Race80(r)).map(r=>(r.y-1895)*12+r.m).sort((a,b)=>a-b)[0];
  return s.y===y&&first!=null&&now<first;}   // в сезон, который уже начался по календарю партии, — до первого этапа
function seasonCost80(s){return Math.round(teamUpkeep(s)*0.5);}
function seasonBond80(s,y){if(y<F1_BOND_Y80)return 0;const was=s.season80&&Object.keys(s.season80).some(k=>+k<y&&s.season80[k].f1);return was?0:Math.round(F1_BOND80);}
function seasonJoin80(s,y){if(seasonReg80(s,y)||!seasonOpen80(s,y))return false;if(!(typeof formulaCar==='function'&&(s.rdept||0)>=1)){toast('Нужен гоночный отдел и своя формульная машина');return false;}
  const bond=seasonBond80(s,y);if(bond&&noPay(s,bond))return false;s.cash-=bond;s.season80=s.season80||{};s.season80[y]={f1:1,bond,back:0,miss:0};
  addLog(`«${s.company}» заявлена на сезон ${y} года «Формулы-1»: все этапы, своё шасси${bond?`, залог ${money(bond)} — вернут по ${money(4e6)} в месяц`:''}. Расходы серии — ${money(seasonCost80(s))} в месяц.`,'good');return true;}
// гонки «Формулы-1» с 1981 года — только с заявкой на сезон
{const f0=raceCarsFor;raceCarsFor=function(s,rc){const L=f0.apply(this,arguments);try{if(f1Race80(rc)&&!seasonReg80(s,rc.y)&&s.mode!=='racer')return [];}catch(e){errQuiet(e);}return L;};}
{const f0=admitHTML80;admitHTML80=function(s,rc){const h=f0.apply(this,arguments);try{if(f1Race80(rc)&&s&&s.mode!=='racer'&&!seasonReg80(s,rc.y))
      return h+`<p class="small warn" style="margin-top:4px">Нет заявки на сезон ${rc.y} года: «Формула-1» с 1981 года — только для команд, заявленных на весь сезон (срок — конец ноября ${rc.y-1} года). «Гонки» → «Команда».</p>`;}catch(e){errQuiet(e);}return h;};}
// каждый месяц: расходы серии, возврат залога, штраф за пропуск этапа
function seasonTick80(s){const S=seasonOf80(s,s.y);if(!S||!S.f1||s.mode==='racer')return;const c=seasonCost80(s);s.cash-=c;S.spent=(S.spent||0)+c;
  if(S.bond&&S.back<S.bond){const b=Math.min(4e6,S.bond-S.back);S.back+=b;s.cash+=b;}
  RACES.filter(r=>r.y===s.y&&f1Race80(r)&&r.m===s.m-1).forEach(rc=>{if(s.raceDone&&s.raceDone[rc.key]!==undefined)return;if(S.skip&&S.skip[rc.key])return;S.skip=S.skip||{};S.skip[rc.key]=1;
    const f=Math.round(racePrize(rc));s.cash-=f;S.miss=(S.miss||0)+1;addLog(`Пропущен этап «${rc.name}» — команда заявлена на весь сезон: штраф ${money(f)}.`,'bad');});}
{const f0=step;step=function(){const s=G;const r=f0.apply(this,arguments);try{if(r!==false&&s&&!s.over&&!arguments.length)seasonTick80(s);}catch(e){errQuiet(e);}return r;};}
// стартовые Гран-при 1934–1969: известной команде платят за приезд (лучшей заводской машине 1957 года — до £1 200 ≈ $3 360)
function startMoney80(s,rc){if(!rc||rc.y<1934||rc.y>1969||!(typeof GP_IDS!=='undefined'&&GP_IDS.includes(rc.id)))return 0;
  const fame=clamp(((s.raceLog||[]).filter(r=>r.y>=rc.y-3&&r.place>0&&r.place<=3).length)/12,0,1);return Math.round(3360*fame*cpi(s)/tabAt(CPI,1957)/10)*10;}
// «Команда»: заявка на сезон
function seasonCard80(s){if(!s||s.mode==='racer'||s.y<SEASON_F1Y80-1||!(s.rdept>=1))return '';const ys=[s.y,s.y+1].filter(y=>y>=SEASON_F1Y80);if(!ys.length)return '';
  const row=y=>{const reg=seasonReg80(s,y),open=seasonOpen80(s,y),S=seasonOf80(s,y),bond=seasonBond80(s,y);
    return `<div class="row" style="margin-top:6px"><div><b>«Формула-1», сезон ${y}</b><p class="small muted">${reg?`заявлены · расходы серии ${money(seasonCost80(s))} в месяц${S&&S.miss?` · пропущено этапов: ${S.miss}`:''}`:open?`заявка открыта до конца ноября ${y-1} года${bond?` · залог новичка ${money(bond)}`:''}`:`заявка — с сентября по ноябрь ${y-1} года`}</p></div>${!reg&&open?`<button class="btn sm primary" data-act="season80" data-v="${y}">Заявиться на сезон</button>`:''}</div>`;};
  return `<section class="card" id="sec-season80"><h2>Серии на сезон</h2><p class="small muted" style="margin-top:4px">С 1981 года «Формула-1» — команда заявляется на весь сезон, едет все этапы и строит своё шасси (Договор согласия).</p>${ys.map(row).join('')}</section>`;}
SUB51.race.of['sec-season80']='team';
{const f0=teamCard;teamCard=function(s){const h=f0.apply(this,arguments);try{return h+seasonCard80(s);}catch(e){errQuiet(e);return h;}};}
// помощник напоминает о сроке заявки за два-три месяца
{const f0=adviceList;adviceList=function(s){const T=f0.apply(this,arguments);try{const y=s.y+1;if(!s.over&&s.mode!=='racer'&&(s.rdept||0)>=1&&y>=SEASON_F1Y80&&!seasonReg80(s,y)&&s.m>=8&&s.m<=10&&typeof formulaCar==='function'&&formulaCar(s,y)){
      T.push({p:30,icon:'🏁',text:`До конца ноября — заявка на сезон ${y} года «Формулы-1». Без неё в следующем году в серию не попасть.`,btn:'Заявиться',run:()=>{seasonJoin80(s,y);},tab:'race'});T.sort((a,b)=>b.p-a.p);}}catch(e){errQuiet(e);}return T;};adviceList.orig=f0.orig||f0;}
