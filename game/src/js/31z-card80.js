/* ================= 0.80, блок 6 (ТЗ 8.2): КАРТОЧКА МОДЕЛИ — ДОРАБОТКА НАВЕРХУ, ОЧЕРЕДЬ КБ, ОТМЕНА РАЗРАБОТКИ =================
   Слово автора: «Мне очень тяжело найти в карточке кнопку „Доработать“… Это критически важно»; «иногда понимаю, что не нужно было это
   делать» (о модели в разработке).
   • «Доводка в КБ» (модель не по ТЗ, 10f-risk.js) — наверху раскрытой карточки, а не в «Подробнее». Нет места в бюро — кнопка
     «Поставить в очередь»: доводка начнётся сама, когда место освободится (проверка — каждый месяц); помощник напоминает в «Делах».
   • У модели в разработке — «Отменить разработку»: невыплаченные взносы (М2) не платятся, уплаченное не возвращается. Легенда
     освобождает своё место среди двух легенд марки. */
function fixQueued80(s,md){return (s.fixQ80||[]).includes(md.id);}
function fixTopHTML80(md,s){if(!md||!md.dv||!Object.keys(md.dv).length||md.status==='off')return '';const busy=rdActive(s).some(pj=>pj.kind==='fix'&&pj.md===md.id);if(busy)return '<p class="small muted" style="margin-top:8px">🔧 КБ ведёт доводку этой модели.</p>';
  const fc=fixCost(s,md),full=rdActive(s).length>=rdSlots(s);
  return `<div class="dvtop" style="margin-top:8px"><p class="small warn">⚙️ Модель не по ТЗ — ломается чаще расчётного.</p>${full?(fixQueued80(s,md)?`<p class="small muted">В очереди КБ: доводка начнётся, когда освободится место (${money(fc)}).</p><button class="btn sm" data-act="fixQ80" data-id="${md.id}" data-v="0">Убрать из очереди</button>`:`<button class="btn sm primary" data-act="fixQ80" data-id="${md.id}" data-v="1">🔧 Доработать — поставить в очередь КБ · ${money(fc)}</button>`):`<button class="btn sm primary" data-act="rdfixM" data-id="${md.id}" ${noPay(s,fc)?'disabled':''} ${crAttr(s,fc)}>🔧 Доработать в КБ · ${money(fc)} · ${fixMonths(md)} мес.</button>`}</div>`;}
function fixQTick80(s){const Q=s.fixQ80;if(!Q||!Q.length)return;for(const id of Q.slice()){if(rdActive(s).length>=rdSlots(s))break;const md=s.models.find(m=>m.id===id);
    if(!md||!md.dv||md.status==='off'){s.fixQ80=Q.filter(x=>x!==id);continue;}if(noPay(s,fixCost(s,md)))break;if(fixStart(s,id))s.fixQ80=s.fixQ80.filter(x=>x!==id);}}
function devCancel80(s,id){const md=s.models.find(m=>m.id===+id);if(!md||md.status!=='dev')return false;const paid=md.devPay?Math.max(0,(md.devPay.tot||0)-(md.devPay.left||0)):0;
  s.models=s.models.filter(m=>m!==md);if(md.legend&&s.legends&&s.legends[md.legend]&&!s.legends[md.legend].start)delete s.legends[md.legend];
  addLog(`Разработка «${md.name}» отменена${paid?`: уплаченные ${money(paid)} не вернуть`:''}; остальные взносы платить не нужно.`,'warn');return true;}
function devCancelHTML80(md,s){return md&&md.status==='dev'?`<div class="btns" style="margin-top:10px"><button class="btn" data-act="devCancel80" data-id="${md.id}" >Отменить разработку</button></div>`:'';}
{const f0=step;step=function(){const s=G;try{if(s&&!s.over&&!(s.pending&&s.pending.length)&&!arguments.length)fixQTick80(s);}catch(e){errQuiet(e);}return f0.apply(this,arguments);};}
// дело в «Делах»: модель ждёт доводки в очереди
if(typeof adviceList==='function'){const f0=adviceList;adviceList=function(s){const T=f0.apply(this,arguments);try{const Q=(s.fixQ80||[]).map(id=>s.models.find(m=>m.id===id)).filter(Boolean);
    if(Q.length)T.push({p:35,icon:'🔧',text:`Ждут доводки в КБ: ${Q.map(m=>'«'+m.name+'»').join(', ')} — начнётся сама, когда освободится место.`,btn:'К бюро',run:()=>{tab='models';subSet(s,'models','kb');render();},tab:'models'});}catch(e){errQuiet(e);}return T;};adviceList.orig=f0.orig||f0;}
/* ---------- 8.2: «Максимальная прибыль» видит вторую смену ----------
   Слово автора: «Я иногда руками получал лучший результат, так как она не учитывала доступную мощность завода и возможность перейти
   на вторую смену». Если завод работает в одну смену и почти полон, кнопка считает и вариант «две смены» (мощность ×1,85, зарплата
   выше — wageNow) и, если он выгоднее, говорит это прямо — с кнопкой «Перейти на две смены». Цены при этом ставит по выбранному. */
function shiftTry80(s){if(!s||(s.shifts||1)>1||s.plan80)return null;let u=0;try{u=capUtil(s);}catch(e){errQuiet(e);}if(u<0.9)return null;
  const act=(s.models||[]).filter(m=>m.status==='prod');if(!act.length)return null;const keep={};act.forEach(m=>keep[m.id]=m.price);const b1=priceFirmFc(s);
  let r=null;try{s.shifts=2;try{BP_CACHE.clear();}catch(e){errQuiet(e);}try{BFC.clear();}catch(e){errQuiet(e);}
    act.forEach(m=>{const bp=bestPriceFor(m,s);if(bp&&bp.price)m.price=bp.price;});const b2=priceFirmFc(s);if(b1&&b2&&b2.after>b1.after*1.03+1&&b2.cars>=b1.cars/* 0.80 (8.44): продаж не прибавилось — выигрыш дала цена, а не вторая смена */)r={a1:b1.after,a2:b2.after,c1:b1.cars,c2:b2.cars};}
  finally{s.shifts=1;act.forEach(m=>m.price=keep[m.id]);try{BP_CACHE.clear();}catch(e){errQuiet(e);}try{BFC.clear();}catch(e){errQuiet(e);}}
  return r;}
{const f0=priceAllApply;priceAllApply=function(s,kind){const Q=f0.apply(this,arguments);try{if(Q&&kind==='profit')Q.sh80=shiftTry80(s);}catch(e){errQuiet(e);}return Q;};}
{const f0=priceQuickHTML;priceQuickHTML=function(s){let h=f0.apply(this,arguments);try{const Q=s.ui&&s.ui.pq&&s.ui.pq.m===mi(s)?s.ui.pq:null,R=Q&&Q.sh80;
    if(R&&(s.shifts||1)===1){const sg=x=>(x>=0?'+':'−')+money(Math.abs(Math.round(x)));h=h.replace(/<\/section>\s*$/,`<p class="small good" style="margin-top:6px">Завод почти полон: с двумя сменами продажи ≈ ${fmtD(R.c1)} → <b>${fmtD(R.c2)}</b> в месяц, после всех расходов ${sg(R.a1)} → <b>${sg(R.a2)}</b>. <button class="btn sm" data-act="shifts" data-v="2">Перейти на две смены</button> — потом нажмите «Максимальная прибыль» ещё раз.</p></section>`);}}catch(e){errQuiet(e);}return h;};}
/* ---------- 8.2: прибыль всей марки рядом с ценой ----------
   Слово автора: «Снижение цены по одной модели может каннибализировать модели этого класса в моём же предприятии».
   Три строки при цене −10 % · сейчас · +10 %: эта модель (до конторы и сети), остальные ваши модели (они теряют или
   возвращают покупателей) и итог компании после всех расходов. Счёт — тот же прогноз месяца (priceFc, кэш). */
function priceTri80(md,s){if(!md||md.status!=='prod')return '';const many=(s.models||[]).filter(m=>m.status==='prod'||m.status==='sale').length>1;
  const R=[0.9,1,1.1].map(k=>{const p=k===1?md.price:Math.round(md.price*k/10)*10,f=priceFc(md,s,p),N=modelNet(md,s,f),A=fcAfter(s,f);return {k,p,m:N.gross,o:(f.brand||0)-N.gross,t:A.after};});
  const b=R.reduce((a,x)=>x.t>a.t+1?x:a,R[1]),c=(v,now)=>`<td class="n${now?' you':''}"><span class="${v<0?'bad':''}">${money(Math.round(v))}</span></td>`;
  const row=(lab,f)=>`<tr><td>${lab}</td>${R.map(x=>c(f(x),x.k===1)).join('')}</tr>`;
  return `<table class="pl ptab80" style="margin-top:8px"><tr><th>В месяц</th>${R.map(x=>`<th class="n">${money(x.p)}<small>${x.k===1?'сейчас':x.k<1?'−10%':'+10%'}</small></th>`).join('')}</tr>
    ${row('Эта модель',x=>x.m)}${many?row('Остальные ваши',x=>x.o):''}${row('Итог компании',x=>x.t)}</table>
    <p class="small muted" style="margin-top:2px">${b.k===1?'Нынешняя цена — лучшая из трёх для всей компании.':`Компании выгоднее ${b.k<1?'дешевле':'дороже'} на 10 %: итог ${money(Math.round(b.t-R[1].t))} в месяц.`}${many?' «Остальные ваши» — сколько приносят другие модели: дешёвая эта отнимает у них покупателей.':''} Модель и остальные — до конторы и сети; итог — после всех расходов.</p>`;}
{const f0=priceLine;priceLine=function(md,s){let h=f0.apply(this,arguments);try{if(h)h=h.replace(/(<\/div>)(\s*<details class="how">)/,(m,a,b)=>a+priceTri80(md,s)+b);}catch(e){errQuiet(e);}return h;};}
/* ---------- 8.2: «почему 100 %» — потолок говорится прямо ----------
   Слово автора: «Арифметически я понимаю, что у меня должен быть хороший результат, а оценка равна ста процентам. Почему — загадка».
   Под таблицей итога: какие черты уже «с запасом» (выше порога насыщения покупатель лишнее не ценит — их множитель почти 1),
   и какие тянут вниз. Тот же разбор открывается и из конструктора новой модели (xpopScore общий). */
function satNote80(md,s){let C=null;try{C=classCompare(md,s,s.country);}catch(e){errQuiet(e);return '';}const sat=[],low=[];
  CHAR_K.forEach(k=>{if(!C.W[k])return;if(C.zone[k]==='sat'&&C.by[k]>1.02)sat.push(`${CHAR_NAMES[k].toLowerCase()} (${xpc(C.by[k])})`);else if(C.zone[k]==='low'||C.zone[k]==='below')low.push(CHAR_NAMES[k].toLowerCase());});
  if(!sat.length&&!low.length)return '';
  return `<p class="small" style="margin-top:6px">${sat.length?`<b>Выше порога покупатель лишнее не ценит:</b> ${sat.join(', ')} — эти черты лучше, чем у соперника, но итог почти не поднимают. `:''}${low.length?`Тянут вниз: ${low.join(', ')}.`:''}${sat.length&&C.S<1.08?' Поэтому итог около 100 %: поднять его могут только черты ниже нормы или те, что ещё не «с запасом».':''}</p>`;}
{const f0=xpopScore;xpopScore=function(md,s){let h=f0.apply(this,arguments);try{h=h.replace('</table>','</table>'+satNote80(md,s));}catch(e){errQuiet(e);}return h;};}
