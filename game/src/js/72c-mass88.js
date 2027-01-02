/* ================= 0.88: ВЕС МАШИНЫ ЗНАЧИТ БОЛЬШЕ (ТЗ 88.6) =================
   Слово автора: «Разница в весе авто не учитывается в достаточной степени», «я взял мерседес, потому что он намного легче».
   Было: «0–60» упирается в сцепление, и масса из него выпадает; сила в расчёте (rankOf) — скорость × надёжность / (1 + «0–60»/60): машина
   на 212 кг тяжелее выходила сильнее лёгкой; в заезде от массы зависел только разгон там, где хватает сцепления.
   Все поправки — относительные: единица у машины со средней массой своего поля (в заезде — среднее по соперникам на старте, в расчёте —
   эталон года aiCarMd в той же подготовке). Средний темп поля по годам поэтому не меняется (замер test/zamer88-pace.js).
   Физика (K = масса машины / средняя масса поля):
   • Сцепление шины падает с нагрузкой: наибольшая боковая сила растёт как нагрузка в степени 0,7–0,9; по примеру Милликенов (вдвое больше
     нагрузка — коэффициент 1,10 → 0,97) степень 0,82, то есть сцепление ∝ K^−0,18. Источник: Wikipedia, «Tire load sensitivity»
     (Milliken & Milliken, Race Car Vehicle Dynamics, рис. 2.9).
   • Тормоза эпохи — сила, а не замедление: колодка и барабан дают одну и ту же силу, тяжёлую машину она замедляет слабее (∝ 1/K). Так — у
     ленточных и барабанных тормозов без усилителя (ступень тормозов до 0,6); у гидравлики с усилителем (от 0,86) колёса и так на грани
     блокировки, предел — сцепление, и остаётся только K^−0,18. Между ними — плавно. Предел по сцеплению оси (brakeCapR, brakeCapF) прежний.
   • Износ шины пропорционален нагрузке (закон Арчарда: стёртый объём ∝ нагрузка × путь скольжения): tyreRate ∝ K. Формула 1902–1906 годов
     (не больше 1000 кг) появилась ровно поэтому: тяжёлые машины рвали узкие шины (Motor Sport, март 1942, «Racing car evolution 1895–1908»).
   • Расход топлива: от массы зависит сопротивление качению, от воздуха — нет. Доля качения в полном сопротивлении на 0,7 наибольшей
     скорости — из чисел самой машины; расход растёт на эту долю от прибавки массы.
   • Подъёмы и разгон по мощности уже считались по массе (сила тяжести и F = ma в carStep) — их не трогаем.
   Расчёт без заезда: к прежней силе — множитель 1/((1−w) + w·q), где q — отношение времени разгона по мощности (60–100 км/ч или 0,48–0,8
   наибольшей скорости) у этой машины и у неё же со средней массой поля; w — доля времени круга, где решает разгон и торможение, по типу
   трассы. Веса w не назначены, а сняты с физики заезда после поправок: машина на 17 % тяжелее поля проходит круг на 1,6–2,7 % дольше
   (профиль автопилота, test/zamer88-eta.js: подъёмы 1,9–2,2 %, кольца 0,6–2,7 %, овалы 0,9–2,0 %; живой заезд «Мон-Ванту» 1908 — 2,1 %,
   test/zamer88-mass.js). В расчёте время ∝ сила^−0,56, отсюда w: подъём и выносливость 0,25, дорога, ралли и кольцо 0,2, овал 0,15. */
const MASS88={n:.18,w:{hill:.25,road:.2,rally:.2,circuit:.2,endurance:.25,oval:.15,sprint:.15,record:.15},w0:.2};
// разгон там, где решает мощность: 60–100 км/ч; у машин медленнее 125 км/ч — от 0,48 до 0,8 наибольшей скорости, у машин быстрее 210 км/ч — 100–160 км/ч
function accPow88(st,m,v1,v2,free){const g=9.81,muT=free?9:.75*(st.grip||1);/* free — без предела по сцеплению: чистый разгон по мощности, для поправки на массу */let v=v1,t=0;while(v<v2&&t<300){const a=Math.min(muT*g*.56,(st.P/Math.max(v,3.5)-st.kd*v*v-st.crr*m*g)/m);if(a<=.01)return 999;if(v+a*.05>=v2){t+=(v2-v)/a;break;}v+=a*.05;t+=.05;}return t;}
function accRange88(st){const vm=(st.vmax||0)*3.6;return vm>=210?[100/3.6,160/3.6]:vm>=125?[60/3.6,100/3.6]:[vm*.48/3.6,vm*.8/3.6];}   // у быстрых машин 60–100 упирается в сцепление — им 100–160
const ACC88=new WeakMap();
function acc2Of88(st){if(!st||!(st.vmax>3)||!(st.P>0))return null;let o=ACC88.get(st);if(!o){const [v1,v2]=accRange88(st);o={t:accPow88(st,st.kg,v1,v2),a:Math.round(v1*3.6),b:Math.round(v2*3.6)};ACC88.set(st,o);}return o;}
function acc2Text88(st){const o=acc2Of88(st);return o&&o.t<999?`${o.a}–${o.b} за ${o.t.toFixed(1).replace('.',',')} с`:'';}
function hpTon88(st){return st&&st.kg>0?Math.round(st.hp/st.kg*1000):0;}
// средняя масса поля года в этой подготовке — эталон соперников
const MREF88={};
function massRef88(y,prep){const p=prep>=3?3:prep>=2?2:prep>=1?1:0,k=y+'|'+p;if(MREF88[k]!==undefined)return MREF88[k];let v=0;try{v=carStats(aiCarMd(y),p,y).kg||0;}catch(e){errQuiet(e);}return MREF88[k]=v;}
// С кем сравнивать массу в расчёте. Гонщик и соперники — с эталоном поля года. Модель фирмы игрока — со средней массой своих же гоночных
// моделей: спортивные модели фирмы легче эталона соперников на 10–30 % (замер), и баланс гонок фирмы настроен с этим; поправка к полю
// подняла бы силу всех машин фирмы на 5–12 % разом. Поэтому у фирмы масса решает выбор между своими машинами, а не добавляет силы всем.
function massRefFor88(md,prep,y){const s=G;if(s&&s.mode!=='racer'&&md.id&&!md.ai&&Array.isArray(s.models)&&s.models.some(m=>m===md||m.id===md.id&&m.name===md.name)){const L=s.models.filter(m=>m.status==='prod'&&!isMoto(m)&&!isTruck(m)&&(typeof raceKindOk!=='function'||raceKindOk(m)));if(L.length<2||!L.some(m=>m.id===md.id))return 0;
    const k=L.map(m=>m.id+':'+(m.e||'')+(m.c||'')+(m.b||'')+(m.g||'')).join('|')+'|'+prep+'|'+y;if(FLEET88.k!==k){let a=0;for(const m of L)a+=carStats(m,prep,y).kg;FLEET88.k=k;FLEET88.v=a/L.length;}return FLEET88.v;}
  return massRef88(y,prep);}
const FLEET88={k:'',v:0},MK88=new WeakMap();
// шины и тормоза подбирают под массу машины: лёгкая едет на шинах поуже и с тормозами поменьше — поправка не дальше 15 % массы в обе стороны
const mClamp88=K=>typeof mSoft89==='function'?mSoft89(K):clamp(K,.87,1.15);   // 89.7: предел плавный — 77c-pace89.js
function massK88(st,md,prep,y,t){try{if(!st||!md||!(st.kg>0)||md.g84||md.mr87||md.legRace||isMoto(md))return 1;y=y||(G?G.y:1895);const w=MASS88.w[t]!==undefined?MASS88.w[t]:MASS88.w0;let C=MK88.get(st);if(!C)MK88.set(st,C={});const ck=(prep||0)+'|'+y;let q=C[ck];
  if(q===undefined){const mr=massRefFor88(md,prep||0,y);if(!(mr>0)||Math.abs(st.kg/mr-1)<.003)q=1;else{const m1=mr*mClamp88(st.kg/mr),[v1,v2]=accRange88(st),a=accPow88(st,m1,v1,v2,1),b=accPow88(st,mr,v1,v2,1);q=a<999&&b<999&&b>0?a/b:m1/mr;}C[ck]=q;}
  return 1/((1-w)+w*q);}catch(e){errQuiet(e);return 1;}}
/* ---------- живой заезд ---------- */
// Живая часть — только до 1950 года. После него машины соперников одной массы (поправка у них ровно 1), менялась одна машина игрока, и этого хватало,
// чтобы заезд на том же зерне пошёл иначе (Монца 1968, зерно 4: авария, лучший круг 104 с вместо 89; на зёрнах 3, 5, 7 — 92, 89, 86 против 94, 90, 90).
const LIVE_Y88=1950;
function carMass88(c,K){if(c.mK88)return;K=mClamp88(K);c.mK88=K;if(Math.abs(K-1)<.003)return;
  c.grip*=Math.pow(K,-MASS88.n);
  const bk=c.brakeK||.5,e=MASS88.n+(1-MASS88.n)*clamp((.86-bk)/.26,0,1);c.brkM88=Math.pow(K,-e);
  if(c.tyreRate)c.tyreRate*=K;
  if(c.fuelRate){const v=.7*(c.vtop||30),roll=c.crr*c.m*GRAV,s=roll/(roll+c.kd*v*v);c.fuelRate*=1+s*(K-1);}}
function fieldMass88(R0){for(const cls of ['car']){/* мотоциклы не трогаем: их масса и тормоза настроены отдельно (v51) */const A=R0.cars.filter(c=>(c.cls||'car')===cls&&c.m>0),B=A.filter(c=>!c.you);if(B.length<2)continue;const ref=B.reduce((a,c)=>a+c.m,0)/B.length;R0['mRef88'+cls]=ref;A.forEach(c=>carMass88(c,c.m/ref));}}
{const f0=startRace;startRace=function(setup){const r=f0.apply(this,arguments);try{const rc=setup&&setup.rc;if(R&&R.cars&&rc&&!rc.dx&&!rc.rec&&rc.y<LIVE_Y88)fieldMass88(R);}catch(e){errQuiet(e);}return r;};}
/* ---------- экран: «л. с. на тонну» и второй разгон ---------- */
{const f0=statsLine;statsLine=function(st){let h=f0.apply(this,arguments);try{const a=acc2Text88(st),p=hpTon88(st);if(p)h+=` · ${p} л.с. на тонну`;if(a)h+=` · ${a}`;}catch(e){errQuiet(e);}return h;};}
// сравнение машин в заявке гонщика: строка второго разгона и сила на этой трассе
{const f0=carCmp87;carCmp87=function(s,rc){let h=f0.apply(this,arguments);if(!h)return h;try{const X=s.racer,w=racerWorksIn(rc,s),S=RRS,L=[];RRS=Object.assign({},S,{works:w.n});const m0=racerRaceMd(s,rc),p0=aiPrep(rc);RRS=Object.assign({},S,{works:''});const m1=racerRaceMd(s,rc),p1=X.car.prod?(S.works?1:S.prep):2;RRS=S;
  const a=acc2Of88(carStats(m0,p0,rc.y)),b=acc2Of88(carStats(m1,p1,rc.y)),r0=rankOf(m0,p0,rc.y,rc.t),r1=rankOf(m1,p1,rc.y,rc.t),n1=v=>v.toFixed(1).replace('.',','),g=(x,y)=>x>y*1.004?'good':'';
  if(a&&b&&a.t<999&&b.t<999){const row=`<tr><td>Разгон ${a.a}–${a.b}</td><td class="n ${g(b.t,a.t)}">${n1(a.t)} с</td><td class="n ${g(a.t,b.t)}">${n1(b.t)} с</td></tr><tr><td>Сила на этой трассе</td><td class="n ${g(r0,r1)}">${n1(r0)}</td><td class="n ${g(r1,r0)}">${n1(r1)}</td></tr>`;h=h.replace(/<\/table>$/,row+'</table>');}}catch(e){errQuiet(e);}return h;};}
/* ---------- совет главы команды: лёгкая машина, если она быстрее на этой трассе ---------- */
{const f0=raceAdvice;raceAdvice=function(rc,e,md,st,s){const a=f0.apply(this,arguments);try{if(!a||!md||isMoto(md)||a.tips.some(t=>/для этой гонки лучше/.test(t)))return a;const r0=raceRank(md,rc),k0=carStats(md,2,rc.y).kg;
  const best=raceCarsFor(s,rc).filter(m=>m.id!==md.id&&!isMoto(m)).map(m=>({m,r:raceRank(m,rc),kg:carStats(m,2,rc.y).kg})).filter(x=>x.kg<k0-20&&x.r>r0*1.004).sort((p,q)=>q.r-p.r)[0];
  if(best)a.tips.push(`Машина: «${best.m.name}» легче на ${fmtN(Math.round(k0-best.kg))} кг и на этой трассе быстрее — возьмите её.`);}catch(x){errQuiet(x);}return a;};}
/* ---------- «Мастерская»: сколько снято и сколько ещё можно; когда откроется следующий уровень ---------- */
const GKBY88=[[2,1914],[3,1934]];
function gkbKg88(C,k,l,y){const u=Object.assign({},C.u||{}),md0=Object.assign({},C.md),P=C.prod?1:2;const kg=x=>{u[k]=x;return carStats(Object.assign({},md0,{u84:Object.assign({},u)}),P,y).kg;};return kg(0)-kg(l);}
{const f0=gkbCard84;gkbCard84=function(s){const X=s.racer,C=X.car;if(!C)return f0.apply(this,arguments);const cap=GKBM84(s.y),busy=X.gkbT!=null&&mi(s)<=X.gkbT,nxt=GKBY88.find(x=>x[0]===cap),FX={e:'Мощность: +3 % за уровень.',g:'Легче коробка, меньше потерь.',c:'Легче рама, цепче в поворотах. Облегчённая рама ломается чуть чаще.',k:'Замедление: +4 % за уровень.',w:'Сцепление: +1,5 % за уровень.',b:'Легче кузов, меньше сопротивление воздуха. Облегчённый кузов ломается чуть чаще.'};
  return `<section class="card"><h2>Мастерская</h2><p class="small muted" style="margin-top:4px">Доводка «${esc(C.name)}» по узлам. ${X.mech?'С механиком работу можно заказывать каждый месяц.':'Без механика — один узел в месяц.'} С новой машиной доводка начинается сначала.${nxt?` Следующий уровень доводки откроется в ${nxt[1]} году.`:''}</p>
    ${GKB84.map(k=>{const u=rkbUnit80(k),l=(C.u&&C.u[k])||0,c=gkbCost84(s,k);let kg='';if('cgb'.includes(k)){try{const d=Math.round(gkbKg88(C,k,l,s.y)),m=Math.round(gkbKg88(C,k,cap,s.y))-d;kg=`<small class="muted" style="display:block">Снято ${d?'−'+d:'0'} кг.${m>0?` Ещё можно −${m} кг.`:''}</small>`;}catch(e){errQuiet(e);}}
      return `<div class="row" style="padding:7px 0;border-top:1px solid var(--line)"><span class="small"><b>${u.n}</b> · ${l} из ${cap}<small class="muted" style="display:block">${FX[k]}</small>${kg}</span>${l>=cap?`<span class="pill muted">предел года</span>`:`<button class="btn sm" data-act="gkbUp84" data-k="${k}" ${busy||s.cash<c||s.pending.length?'disabled':''}>${money(c)}</button>`}</div>`;}).join('')}
    ${busy?'<p class="small muted" style="margin-top:6px">Мастерская занята до следующего месяца.</p>':''}</section>`;};}
