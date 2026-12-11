/* ================= 0.80, блок 6 (ТЗ 6.1): АНТИМОНОПОЛЬНОЕ РАССЛЕДОВАНИЕ — ПРАВИЛО В СООБЩЕНИИ И СЕМЬ КНОПОК =================
   Слово автора: «Правильно было бы снизить мою долю ниже 60 % за эти два года. Я не понял, расчёт будет делаться средний или на
   дату?.. Нужны кнопки… Я не уверен, что это должно обязательно снижать прибыль существенно».
   Правило (как и было, 11m-antitrust.js): доля — средняя за 12 месяцев, легковые и грузовые машины дома; от 50 % — расследование;
   24 месяца подряд выше 60 % — иск; суд — 5 лет; решение — по средней доле на день решения. Так мерили и в деле Alcoa (1945):
   доля рынка за годы, а не на дату. Теперь правило сказано прямо: «средняя за 12 месяцев; сейчас 80 %; чтобы иска не было,
   ниже 60 % — к такому-то месяцу».
   Карточка «⚖️ Расследование» — наверху «Рынка» (своя страна и «Весь мир») и делом в «Делах». Семь кнопок; у каждой — к какому месяцу
   средняя доля дойдёт до 59 % и как изменится прибыль после всех расходов (тот же прогноз месяца, что у цены):
     1. «Держать долю у 59 %» — помощник каждый месяц подстраивает цены дома (8.4, «Держать 59 %»);
     2. «Поднять цены до 59 %» — «ценовой зонтик» GM: машин меньше, маржа выше;
     3. «Снизить скидку дилерам» — до «маленькой» (меньше денег дилерам, сеть торгует вялее);
     4. «Перевести выпуск на вывоз» — когда машин не хватает, сначала заграница; если хватает всем — кнопка так и говорит: доля не изменится;
     5. «Выделить марку» — самому, до суда: самое большое отделение уходит, за имущество — полная оценка (в суде — половина);
     6. «Мировое соглашение» — не покупать соперников дома и держать долю у 59 %; иск или расследование снимаются, пять лет надзора;
     7. «Лицензии соперникам» — свои узлы соперникам по лицензии: их машины сильнее на пять лет, вам — разовый платёж.
   Сроки и проценты пунктов 6 и 7 — оценка игры, на проверку автору. */
function antiYou80(s){const home=s.country,act=(s.models||[]).filter(m=>m.status==='prod'&&!isMoto(m)&&(!m.only||m.only===home));if(!act.length)return null;
  const R=mkCountry(home,s,act);let you=0,size=0;SEGK.forEach(g=>{const z=R.segs[g];if(z){you+=z.you||0;size+=z.size||0;}});return size>0?you/size:null;}
function antiSnap80(s){return {p:(s.models||[]).map(m=>[m,m.price,m.pk80?{...m.pk80}:null,m.status]),dpol:s.dpol,lic:s.antiLic80,sp:s.shortPri};}
function antiRest80(s,S){S.p.forEach(([m,p,k,st])=>{m.price=p;m.status=st;if(k)m.pk80=k;else delete m.pk80;});s.dpol=S.dpol;if(S.lic===undefined)delete s.antiLic80;else s.antiLic80=S.lic;s.shortPri=S.sp;try{BP_CACHE.clear();}catch(e){errQuiet(e);}try{BFC.clear();}catch(e){errQuiet(e);}}
function antiFc80(s,mut){const S=antiSnap80(s);let r=null;try{const y0=antiYou80(s),a0=priceFirmFc(s);if(mut)mut(s);try{BP_CACHE.clear();}catch(e){errQuiet(e);}try{BFC.clear();}catch(e){errQuiet(e);}
    const y1=antiYou80(s),a1=priceFirmFc(s),cur=s.last&&s.last.share||0;r={sh:y0>0&&y1!=null?cur*y1/y0:cur,dP:a0&&a1?a1.after-a0.after:0};}catch(e){errQuiet(e);}finally{antiRest80(s,S);}return r;}
// месяц, когда средняя за 12 месяцев опустится ниже 59 %, если каждый месяц доля будет sh
function antiWhen80(s,sh){const H=((s.hist&&s.hist.share)||[]).slice(-12).map(x=>x/100);for(let k=1;k<=36;k++){H.push(sh);if(H.length>12)H.shift();if(H.reduce((a,b)=>a+b,0)/H.length<0.59)return mi(s)+k;}return null;}
function antiDeadline80(s){const A=s.anti;if(!A||A.st!=='watch')return null;return mi(s)+Math.max(0,ANTI.months-(A.n||0));}
function antiUmbrellaK80(s){const key=mi(s)+'|'+(s.models||[]).map(m=>m.price).join(',');if(antiUmbrellaK80.k===key)return antiUmbrellaK80.v;let r=null;
  for(const k of [1.05,1.1,1.15,1.2,1.3,1.4,1.5,1.65]){const F=antiFc80(s,z=>antiRaise80(z,k));r=k;if(F&&F.sh<=0.59)break;}antiUmbrellaK80.k=key;antiUmbrellaK80.v=r;return r;}
function antiRaise80(s,k){const prev={};(s.models||[]).forEach(m=>{if(m.status==='prod'&&!isMoto(m)){prev[m.id]=m.price;m.price=Math.round(m.price*k/5)*5;}});homeShift80(s,prev);}
const ANTI80=[
  ['hold','Держать долю у 59 %','помощник каждый месяц подстраивает цены дома',s=>{const k=antiUmbrellaK80(s);return k?{mut:z=>antiRaise80(z,k)}:null;},s=>{s.hold80=s.hold80||{};s.hold80[s.country]=1;return 'Помощник держит долю дома у 59 %: цена каждый месяц чуть выше, пока доля выше.';}],
  ['raise','Поднять цены до 59 %','«ценовой зонтик» General Motors: машин меньше, маржа выше',s=>{const k=antiUmbrellaK80(s);return k?{mut:z=>antiRaise80(z,k),k}:null;},(s,o)=>{antiRaise80(s,o.k);return `Цены машин дома подняты на ${Math.round((o.k-1)*100)} %.`;}],
  ['dpol','Снизить скидку дилерам','дилерам — «маленькая» скидка: сеть торгует вялее, заводу больше денег',s=>(s.dpol||'std')==='low'?null:{mut:z=>{z.dpol='low';}},s=>{s.dpol='low';return 'Скидка дилерам снижена до «маленькой».';}],
  ['export','Перевести выпуск на вывоз','когда машин не хватает — сначала заграница',s=>(s.shortPri==='export')?null:{mut:z=>{z.shortPri='export';}},s=>{s.shortPri='export';return 'Когда машин не хватает, сначала их получает заграница.';}],
  ['split','Выделить марку','самое большое отделение — в отдельную фирму, за имущество — полная оценка',s=>{const L=antiLine(s);if(!L)return null;return {mut:z=>{L.md.status='off';},L};},(s,o)=>{const R=antiSplit(s,false);return R?`Выделено отделение «${R.L.md.name}»; за имущество — ${money(R.pay)}.`:'Выделить нечего.';}],
  ['settle','Мировое соглашение','не покупать соперников дома, держать 59 %; иск снимается, пять лет надзора',s=>{const k=antiUmbrellaK80(s);return k?{mut:z=>antiRaise80(z,k)}:null;},s=>{const A=s.anti;A.st='sup';A.until=mi(s)+ANTI.sup;A.n=0;A.decree80=1;s.hold80=s.hold80||{};s.hold80[s.country]=1;return 'Мировое соглашение с министерством юстиции: иск снят; пять лет — без покупок соперников дома и с долей у 59 %.';}],
  ['lic','Лицензии соперникам','свои узлы — соперникам: их машины сильнее на пять лет, вам — разовый платёж',s=>s.antiLic80&&s.antiLic80.until>mi(s)?null:{mut:z=>{z.antiLic80={until:mi(z)+60};}},s=>{const fee=Math.round(((s.last&&s.last.rev)||0)*0.5/1000)*1000;s.antiLic80={until:mi(s)+60};s.cash+=fee;return `Узлы «${s.company}» переданы соперникам по лицензии: разовый платёж ${money(fee)}, их машины сильнее на пять лет.`;}]];
// лицензии соперникам: их машины лучше — часть ваших покупателей дома уходит к ним (12 %, оценка); подпись «сила ответа» — тоже
{const f0=rivalBoost;rivalBoost=function(s,c,g){const v=f0.apply(this,arguments);try{if(s&&c===s.country&&s.antiLic80&&s.antiLic80.until>mi(s))return v+0.12;}catch(e){errQuiet(e);}return v;};}
{const f0=mkCountry;mkCountry=function(c,s,models){const R=f0.apply(this,arguments);try{if(s&&c===s.country&&s.antiLic80&&s.antiLic80.until>mi(s)&&R&&R.by)(models||[]).forEach(m=>{if(!m||isMoto(m))return;const v=R.by[m.id]||0;if(v>0){const d=v*0.12;R.by[m.id]=v-d;lostTo80(R,m,c,s,d);}});}catch(e){errQuiet(e);}return R;};}
function antiOpts80(s){const key=mi(s)+'|'+(s.models||[]).map(m=>m.price).join(',')+'|'+(s.dpol||'')+'|'+(s.shortPri||'');if(antiOpts80.k===key)return antiOpts80.v;
  const out=ANTI80.map(([id,lab,sub,plan])=>{let P=null;try{P=plan(s);}catch(e){errQuiet(e);}if(!P)return {id,lab,sub,off:1};const F=antiFc80(s,P.mut);return {id,lab,sub,P,F,when:F?antiWhen80(s,F.sh):null};});
  antiOpts80.k=key;antiOpts80.v=out;return out;}
function antiMonthStr80(t){return t==null?'':(typeof dstrOf==='function'?dstrOf(t):'');}
function antiCardHTML80(s){if(!antiOn(s)||!s.anti||!['watch','suit','trial'].includes(s.anti.st))return '';const A=s.anti,sh=antiShare(s),dl=antiDeadline80(s),sg=x=>(x>=0?'+':'−')+money(Math.abs(Math.round(x)));
  const calc=isOpen('anti80f',false)||!!(antiOpts80.k&&antiOpts80.k.startsWith(mi(s)+'|')),OFF={dpol:z=>(z.dpol||'std')==='low',export:z=>z.shortPri==='export',lic:z=>!!(z.antiLic80&&z.antiLic80.until>mi(z)),split:z=>!antiLine(z)},O=calc?antiOpts80(s):ANTI80.map(([id,lab,sub])=>({id,lab,sub,off:OFF[id]&&OFF[id](s)?1:0}));
  const rule=`Доля считается <b>средней за 12 месяцев</b>; сейчас <b>${antiPct(sh)}</b>${A.st==='watch'?`. Иск — если средняя выше 60 % два года подряд (уже ${A.n||0} мес. из 24)${dl?`: чтобы иска не было, ниже 60 % — <b>к ${antiMonthStr80(dl)}</b>`:''}.`:A.st==='suit'?'. Подан иск о разделе.':`. Суд решит по средней доле на ${antiMonthStr80(A.end)}.`}`;
  return `<section class="card" id="fc-anti80" style="border-color:var(--warn)"><span class="label">⚖️ ${A.st==='watch'?'Расследование министерства юстиции':A.st==='suit'?'Иск о разделе':'Суд о разделе'}</span><p class="small" style="margin-top:6px">${rule}</p>
    ${O.map(o=>o.off?'':`<div class="row" style="margin-top:6px;gap:8px;align-items:center"><div style="flex:1"><b class="small">${esc(o.lab)}</b><p class="small muted">${esc(o.sub)}${o.F?` · доля в месяц ≈ ${antiPct(o.F.sh)} · ${o.when?`ниже 59 % — к ${antiMonthStr80(o.when)}`:'до 59 % не дойдёт за три года'} · прибыль ${sg(o.F.dP)} в месяц`:''}</p></div><button class="btn sm${o.when&&o.F&&o.F.dP>=0?' primary':''}" data-act="anti80" data-k="${o.id}">${o.id==='split'||o.id==='settle'?'Сделать':'Включить'}</button></div>`).join('')}
    ${calc?'':`<button class="btn sm" style="margin-top:8px" data-act="fold" data-k="anti80f" data-def="0">Посчитать, что даст каждый способ</button>`}
    <p class="small muted" style="margin-top:6px">Прибыль — после всех расходов, по прогнозу месяца. «Ценовой зонтик» — так General Motors в пятидесятые держала цены, оставляя место Ford и Chrysler.</p></section>`;}
function antiGo80(s,id){const o=antiOpts80(s).find(x=>x.id===id);if(!o||o.off)return false;const row=ANTI80.find(x=>x[0]===id);let msg='';try{msg=row[4](s,o.P||{} );}catch(e){errQuiet(e);return false;}antiOpts80.k=null;if(msg)logTo80(s,msg);return true;}
// правило — прямо в строке помощника
{const f0=antiTip;antiTip=function(s){const t=f0.apply(this,arguments);try{if(t&&s.anti&&s.anti.st==='watch'){const dl=antiDeadline80(s);return `Доля рынка — средняя за 12 месяцев: сейчас ${antiPct(antiShare(s))}. Чтобы иска не было, ниже 60 % — к ${antiMonthStr80(dl)}. Семь способов — в карточке «Расследование».`;}}catch(e){errQuiet(e);}return t;};}
// мировое соглашение: покупать соперников дома нельзя
{const f0=antiDealBlock;antiDealBlock=function(s,c){const r=f0.apply(this,arguments);if(r)return r;try{if(s&&s.anti&&s.anti.decree80&&c===s.country&&mi(s)<(s.anti.until||0))return 'мировое соглашение: покупать соперников дома нельзя';}catch(e){errQuiet(e);}return '';};}
