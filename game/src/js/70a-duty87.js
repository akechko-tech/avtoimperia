/* ================= 0.86: ДОГОВОР С КОМАНДОЙ — ехать обязан (ТЗ 84.7) =================
   Слово автора 28 декабря 2026: «обязан, при нарушении штраф, минус репутация и, возможно, выгонят».
   Гонка, куда едет ваша команда, — за команду. Не вышли на старт или поехали на своей машине — штраф, слава вниз, а затем разрыв договора.
   Можно отпроситься: чем известнее гонщик, тем чаще отпускают. Травма — не прогул. До 1950 года гонку, на которую вы не вышли, игра
   в конце месяца не пропускает молча, а спрашивает; с 1950-го такие этапы и раньше считались за вас (auto84). Испытатель завода свободен. */
function dutyCt87(s,rc){const X=s&&s.racer;if(!X||!X.team||!rc||rc.match||rc.dx||s.mode!=='racer'||pilot85(s)||injOf(s,'me'))return null;let w=null;try{w=racerWorksIn(rc,s);}catch(e){errQuiet(e);}return w&&w.n===X.team.n?X.team:null;}
function dtOf87(s){const X=s.racer;return X.dt87=X.dt87||{};}
function dutyOff87(s,rc){return dtOf87(s)[rc.key]==='off';}
function duty87(s,rc){return dutyCt87(s,rc)&&!dutyOff87(s,rc)&&!s.raceDone[rc.key]&&!(s.cres&&s.cres[rc.key])?s.racer.team:null;}
// сколько раз в год отпустят: новичка — один раз, известного — до трёх; с большой гонки отпускают только знаменитость
function leaveMax87(s){const f=s.racer.fame||0;return f>=70?3:f>=40?2:1;}
function leaveN87(s){const o=s.racer.lv87;return o&&o.y===s.y?o.n:0;}
function leaveWhy87(s,rc){if(rc.major&&(s.racer.fame||0)<60)return 'с большой гонки отпускают только знаменитых: нужна слава 60';if(leaveN87(s)>=leaveMax87(s))return `в этом году уже отпускали: ${leaveN87(s)} из ${leaveMax87(s)}`;return '';}
function leave87(s,rc){const w=leaveWhy87(s,rc);if(w||!duty87(s,rc))return false;const X=s.racer;X.lv87={y:s.y,n:leaveN87(s)+1};dtOf87(s)[rc.key]='off';addLog(`${X.team.n} отпустила вас с гонки «${rc.name}».`,'hist');return true;}
// цена нарушения: первое — месяц жалованья, второе — два, третье — три и разрыв; за большую гонку славы снимают больше
function breach87(s,rc){const c=s.racer.team,n=((c&&c.br87)||0)+1,sal=Math.max((c&&c.sal)||0,racerLiving(s)*2);return {n,fine:Math.round(sal*Math.min(3,n)/5)*5,fame:(rc.major?4:2)+n,out:n>=3?1:n===2?.4:.08+(rc.major?.07:0)};}
function breachTxt87(B){return `штраф ${money(B.fine)}, слава −${B.fame}${B.out>=1?', договор разорвут':B.out>=.3?', могут выгнать':''}`;}
function breachDo87(s,rc,own){const X=s.racer,c=X.team;if(!c)return null;const B=breach87(s,rc);c.br87=B.n;dtOf87(s)[rc.key]='br';s.cash-=B.fine;X.fame=Math.max(0,X.fame-B.fame);if(X.rate>0)X.rate=Math.max(0,X.rate-(B.n>1?2:1));const out=Math.random()<B.out;
  addLog(`${c.n}: ${own?`на «${rc.name}» вы поехали на своей машине`:`вы не вышли на старт «${rc.name}»`} — штраф ${money(B.fine)}, слава −${B.fame}.`,'bad');
  if(out){X.teamsBefore.push(c.n);X.prev84=c.n;X.team=null;X.fired87=mi(s);X.offT=mi(s);addLog(`${c.n} разорвала договор: команде нужен гонщик, который приезжает на старт.`,'bad');}
  try{if(typeof led84==='function')led84(s,'fee',-B.fine);}catch(e){errQuiet(e);}
  return Object.assign(B,{gone:out,team:c.n});}
function breachEv87(s,rc,B){if(!B)return;pushEvent({kicker:'Договор',own:1,title:B.gone?`${B.team} выгнала вас из команды`:`Штраф от ${B.team}`,deck:`«${rc.name}» · ${money(B.fine)} · слава −${B.fame}`,text:B.gone?'Руководитель команды показал на дверь: гонка команды — ваша обязанность по договору. Другие команды читают газеты и год будут осторожнее.':B.n===1?'Гонки команды по договору обязательны. Второй раз могут выгнать, после третьего договор разорвут. Нужна свобода — отпроситесь заранее.':'Это второе нарушение. После третьего договор разорвут.',choices:[['Понятно','ok']]},true);}
// выгнанного год зовут реже
{const f0=racerOfferTeam;racerOfferTeam=function(s){const X=s.racer;if(X.fired87!=null&&mi(s)-X.fired87<12&&Math.random()<.6)return null;return f0.apply(this,arguments);};}
/* ---------- конец месяца: гонка команды без вас ---------- */
function dutyDue87(s){return s.y>=Y84?[]:RACES.filter(rc=>rc.y===s.y&&rc.m===s.m&&duty87(s,rc)&&!dtOf87(s)[rc.key]&&!raceWarBlocked(rc,s)&&racerStatus(rc,s)[2]);}
function dutyAsk87(s,rc){const c=s.racer.team,B=breach87(s,rc),w=leaveWhy87(s,rc);s.racer.dq87={k:rc.key,t:mi(s)};
  pushEvent({kicker:'Гонка команды',own:1,title:`«${rc.name}»: ${c.n} ждёт вас`,deck:`Последний срок — ${MONTHS_N[s.m]} ${s.y}`,text:`По договору гонки команды обязательны. Если не выйти на старт: ${breachTxt87(B)}.${w?`\nОтпроситься нельзя: ${w}.`:''}`,
    choices:[['Ехать','rx:dt:go'],['Рассчитать без заезда','rx:dt:calc'],...(w?[]:[[`Отпроситься (осталось ${leaveMax87(s)-leaveN87(s)})`,'rx:dt:leave']]),['Не ехать','rx:dt:skip']]},true);}
{const f0=racerStep;racerStep=function(s){if(!s||s.over||s.pending.length||s.mode!=='racer'||!s.racer)return f0.apply(this,arguments);
  try{const X=s.racer;for(const rc of dutyDue87(s)){if(X.dq87&&X.dq87.k===rc.key&&X.dq87.t===mi(s)){run84(s,rc,1);continue;}/* вопрос закрыт без ответа — считаем заезд */dutyAsk87(s,rc);if(typeof stopAuto==='function')stopAuto();save();return false;}
    if(s.m===0)Object.keys(dtOf87(s)).forEach(k=>{if(+k.split('-').pop()<s.y-1)delete X.dt87[k];});}catch(e){console.warn('duty87',e);}
  return f0.apply(this,arguments);};}
{const f0=racerResolve;racerResolve=function(s,key){const m=/^rx:dt:(\w+)$/.exec(key||'');if(!m)return f0.apply(this,arguments);const q=s.racer.dq87,rc=q&&raceByKey(q.k);if(!rc)return false;
  if(m[1]==='go')setTimeout(()=>{try{if(G===s&&!R&&!s.pending.length){tab='race';render();racerOpenRace(rc.key);}}catch(e){errQuiet(e);}},120);
  else if(m[1]==='calc')setTimeout(()=>{try{if(G===s&&!R&&!s.pending.length)run84(s,rc,0);}catch(e){errQuiet(e);}},120);
  else if(m[1]==='leave')leave87(s,rc);else if(m[1]==='skip'){const B=breachDo87(s,rc,0);breachEv87(s,rc,B);}
  if(m[1]==='go')s.racer.dq87=null;return false;};}
/* ---------- расчёт без заезда до 1950 года: гонка команды — на машине команды ---------- */
{const f0=run84;run84=function(s,rc,quiet){if(s.y>=Y84||!s.racer||deal84(s,rc)||pilot85(s)||dutyOff87(s,rc))return f0.apply(this,arguments);const w=racerStatus(rc,s)[2]&&racerWorksIn(rc,s);if(!w)return f0.apply(this,arguments);
  const X=s.racer,h=RRS,e0=evHold,q=Q84;RACE84=rc;RRS={key:rc.key,works:w.n,prep:aiPrep(rc),tyre:'soft',gear:0,mode:'calc'};const md=racerRaceMd(s,rc),setup={rc,mode:'calc',racer:1,entries:[{drv:'me',md,prep:RRS.prep,tyre:'soft',gear:0,works:w.n}]};
  const sm=racerStartMoney(rc,s);if(sm){s.cash+=sm;X.earn+=sm;}RRS=h;if(quiet)Q84=1;try{startRace(setup);}finally{Q84=q;if(quiet)evHold=e0;}return true;};}
/* ---------- заявка: что обещано, что выгоднее, обе машины рядом ---------- */
function carCmp87(s,rc){const X=s.racer,w=racerWorksIn(rc,s);if(!w||!X.car)return '';const h=RRS,L=[];try{RRS=Object.assign({},h,{works:w.n});L.push([`Заводская ${brandShort(w.n)}`,carStats(racerRaceMd(s,rc),aiPrep(rc),rc.y)]);RRS=Object.assign({},h,{works:''});L.push([X.car.name,carStats(racerRaceMd(s,rc),X.car.prod?(h.works?1:h.prep):2,rc.y)]);}catch(e){errQuiet(e);RRS=h;return '';}RRS=h;
  const n1=v=>v.toFixed(1).replace('.',','),cond=(X.car.cond||100)/100,F=[['Мощность',t=>`${Math.round(t.hp)} л.с.`,t=>t.hp,1],['Вес',t=>`${fmtN(Math.round(t.kg))} кг`,t=>-t.kg,1],['Л.с. на тонну',t=>n1(t.hp/t.kg*1000),t=>t.hp/t.kg,1],['Скорость',t=>`${Math.round(t.vmax*3.6)} км/ч`,t=>t.vmax,1],
    ['Разгон 0–60',t=>t.acc<999?`${n1(t.acc)} с`:'—',t=>-t.acc,1],['Надёжность',(t,i)=>`${Math.round(t.rel*(i?.78+.22*cond:1)*100)}%`,(t,i)=>t.rel*(i?.78+.22*cond:1),1]];
  return `<div class="label" style="margin-top:14px">Сравнение машин</div><table class="pl" style="margin-top:6px"><tr><th></th>${L.map(x=>`<th class="n">${esc(x[0])}</th>`).join('')}</tr>${F.map(f=>{const a=f[2](L[0][1],0),b=f[2](L[1][1],1),e=Math.abs(a-b)<Math.abs(a)*.004;return `<tr><td>${f[0]}</td>${L.map((x,i)=>`<td class="n ${!e&&(i?b>a:a>b)?'good':''}">${f[1](x[1],i)}</td>`).join('')}</tr>`;}).join('')}</table>`;}
function dutyBox87(s,rc){const c=dutyCt87(s,rc);if(!c)return '';if(dutyOff87(s,rc))return `<p class="small good" style="margin-top:8px">✓ ${esc(c.n)} вас отпустила: можно ехать на своей машине или не ехать.</p>`;const B=breach87(s,rc),w=leaveWhy87(s,rc);
  return `<div class="race-item" style="margin-top:8px"><p class="small"><b>По договору вы едете за ${esc(c.n)}.</b> На своей машине или не вышли на старт: ${breachTxt87(B)}.</p>${w?`<p class="small muted" style="margin-top:4px">Отпроситься нельзя: ${esc(w)}.</p>`:`<button class="btn sm" style="margin-top:6px" data-act="leave87" data-k="${rc.key}">Отпроситься · осталось ${leaveMax87(s)-leaveN87(s)}</button>`}</div>`;}
{const f0=racerRaceSheet;racerRaceSheet=function(){const os=openSheet,s=G,rc=RRS&&raceByKey(RRS.key);if(!rc)return f0.apply(this,arguments);
  openSheet=function(h){try{if(typeof h==='string'){const box=dutyBox87(s,rc),cmp=carCmp87(s,rc);h=h.replace('<div class="entry"',()=>box+'<div class="entry"').replace('<div class="label" style="margin-top:14px">Как проведёте гонку</div>',m=>cmp+m);
    if(!RRS.works&&duty87(s,rc))h=h.replace(/(<button class="btn primary block"[^>]*data-act="rxGo"[^>]*>)([^<]*)/,(m,a,b)=>a.replace('primary ','')+b+' · нарушить договор');}}catch(e){errQuiet(e);}return os.call(this,h);};
  try{return f0.apply(this,arguments);}finally{openSheet=os;}};}
{const f0=racerGo;racerGo=function(){const s=G,rc=RRS&&raceByKey(RRS.key);if(!rc||RRS.works||!s.racer.car||!racerStatus(rc,s)[2]||!duty87(s,rc)||s.cash<racerCosts(rc,s).total)return f0.apply(this,arguments);
  if(!confirmOnce('dt87'+rc.key,`Нажмите ещё раз: ${breachTxt87(breach87(s,rc))}`))return;const B=breachDo87(s,rc,1);const r=f0.apply(this,arguments);breachEv87(s,rc,B);return r;};}
Object.assign(ACT,{leave87:d=>{const s=G,rc=raceByKey(d.k);if(!rc||!leave87(s,rc)){toast('Не отпустили');return;}toast('Команда отпустила вас с этой гонки');if(RRS&&RRS.key===rc.key)racerRaceSheet();save();}});
/* ---------- одни и те же слова везде: до подписи, в договоре, в «Моделях» ---------- */
const DUTY_T87='Гонки команды — обязательно; в остальных вы свободны.';
{const f0=pushEvent;pushEvent=function(e){try{const s=G;if(e&&s&&s.mode==='racer'&&s.racer&&!pilot85(s)&&typeof e.text==='string'&&!e.text.includes(DUTY_T87)){const L=(e.choices||[]).map(c=>c&&c[1]);if(L.includes('rx:sign')||L.some(k=>/^rx:o84:(\d|stay)/.test(k||'')))e.text+=`\n${DUTY_T87} Прогул — штраф, минус слава, а повторный — и разрыв договора.`;}}catch(x){errQuiet(x);}return f0.apply(this,arguments);};}
function dutyLine87(s){const c=s.racer.team;return `${DUTY_T87}${c&&c.br87?` Нарушений: ${c.br87} из 3.`:''} Отпроситься можно ещё ${leaveMax87(s)-leaveN87(s)} ${plural(leaveMax87(s)-leaveN87(s),'раз','раза','раз')} в этом году.`;}
{const f0=vRxMe;vRxMe=function(s){const h=f0.apply(this,arguments),c=s.racer&&s.racer.team;if(!c||pilot85(s))return h;let ok=0;const add=`<p class="small muted" style="margin-top:4px">${dutyLine87(s)}</p>`,r=h.replace(new RegExp(`(<h3>${esc(c.n).replace(/[.*+?^${}()|[\]\\]/g,'\\$&')}</h3>[\\s\\S]*?)(</div>\\s*(?:<p|<div class="race-item">|</section>))`),(m,a,b)=>{ok=1;return a+add+b;});return ok?r:h;};}
