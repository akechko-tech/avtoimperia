/* ================= 0.80, блок 6 (ТЗ 8.10, 4.2, М7): «ФИНАНСЫ» — ОТДЕЛЬНАЯ ВКЛАДКА ПОСЛЕ «ЗАВОДА» =================
   Слово автора: «Финансы — как одна из складок, и она такая, ух, километровая… Я финансист, я всё это люблю читать и понимать…
   Наверное, действительно имеет смысл вынести в отдельный раздел сразу после завода».
   Вкладка (tab='fin'):
     • наверху — касса, прибыль месяца, кривая кассы за год (s.cashH80), «Взять кредит» и «Погасить» одним нажатием;
     • помощник — одно дело раздела («Лежат свободные … — вложить в облигации», «Кредит дорогой — погасить»);
     • доходы и расходы — шесть строк (выручка, детали, люди, сеть и реклама, завод и КБ, проценты и налоги) и итог;
       каждая раскрывается в полную таблицу статей (4.2 «Куда ушли деньги» — там же: деньги дилеров в пути);
     • «Где взять деньги» — четыре пути рядом, у каждого цена: банк; свои облигации (ставка по эпохе и репутации, 10 лет,
       купон ежемесячно); акции — выход на биржу, курс колеблется вместе с биржей (индекс Доу — Джонса, как у вложений),
       акционеры получают свою долю прибыли; продажа доли партнёру — дешевле биржи, сделка через три месяца;
     • совладельцы и их власть: от 75 % — решения ваши; 50–75 % — могут заблокировать продажу завода или марки, слияние,
       новый выпуск акций и крупный кредит; меньше 50 % — в январе объявляют план года, и год идёт строго по нему (решение 49, М7);
     • вложения — облигации и акции, своя цепочка поставок, свои дочерние компании (кредит покупателям; авиакомпания — 4.12).
   Все ставки, скидки и сроки облигаций, акций и доли — оценки игры, на проверку автору. */
// ---------- касса по месяцам ----------
{const f0=step;step=function(){const s=G;const r=f0.apply(this,arguments);try{if(r!==false&&s&&!s.over&&!arguments.length&&s.mode!=='racer'){(s.cashH80=s.cashH80||[]).push(Math.round(s.cash));if(s.cashH80.length>24)s.cashH80.shift();bondTick80(s);stakeTick80(s);coPlanTick80(s);}}catch(e){errQuiet(e);}return r;};}
// ---------- облигации ----------
function bondRate80(s){const base=typeof loanRate==='function'?loanRate(s):0.06,rep=clamp((s.rep||0)/100,0,1);return Math.max(0.025,Math.round((base*0.85+0.02*(0.5-rep))*1000)/1000);}
function bondDebt80(s){return (s.bonds80||[]).reduce((a,b)=>a+b.amt,0);}
function bondCoupon80(s){return (s.bonds80||[]).reduce((a,b)=>a+b.amt*b.r/12,0);}
function bondRoom80(s){return Math.max(0,Math.round((companyValue(s)*0.4-bondDebt80(s))/1000)*1000);}
function bondIssue80(s,amt){amt=Math.round(Math.min(amt,bondRoom80(s))/1000)*1000;if(amt<1000)return 0;const r=bondRate80(s);(s.bonds80=s.bonds80||[]).push({amt,r,t:mi(s),until:mi(s)+120});s.cash+=amt;
  logTo80(s,`Выпущены облигации «${s.company}» на ${money(amt)}: ${pct(r,1)} годовых, на 10 лет; купон — ${money(Math.round(amt*r/12))} в месяц.`);return amt;}
function bondTick80(s){if(!(s.bonds80||[]).length)return;const c=Math.round(bondCoupon80(s));s.cash-=c;if(s.last){s.last.int=(s.last.int||0)+c;s.last.bond80=c;s.last.profit-=c;}
  try{const H=s.hist&&s.hist.profit;if(H&&H.length)H[H.length-1]-=c;}catch(e){errQuiet(e);}
  const now=mi(s),due=s.bonds80.filter(b=>b.until<=now);due.forEach(b=>{s.cash-=b.amt;logTo80(s,`Погашены облигации ${MONTHS[(b.t%12+12)%12]} ${1895+Math.floor(b.t/12)} года: ${money(b.amt)}.`);});s.bonds80=s.bonds80.filter(b=>b.until>now);}
// ---------- доля, биржа, партнёр ----------
function ownShare80(s){return Math.max(0,1-(typeof bbShare==='function'?bbShare(s):partnersShare(s)));}
function stockK80(s){try{const now=djia(s),y0=s.y,m0=s.m;s.y-=1;const was=djia(s);s.y=y0;s.m=m0;return clamp(Math.pow(now/Math.max(1,was),0.6),0.6,1.5);}catch(e){errQuiet(e);return 1;}}
function stakeSum80(s,k,disc){const V=Math.max(1,companyValue(s));return Math.round(k*V/(1-k)*(disc||1)/1000)*1000;}
function stakePut80(s,name,k,sum,pub){const P=s.partners=s.partners||[];P.forEach(p=>{p.sh=p.sh*(1-k);});const same=P.find(p=>p.n===name);if(same){same.sh+=k;same.in=(same.in||0)+sum;}else P.push({n:name,sh:k,t:mi(s),in:sum,pub:pub?1:0});
  const tot=P.reduce((a,p)=>a+p.sh,0),f=tot>PART_MAX?PART_MAX/tot:1;P.forEach(p=>{p.sh=+(p.sh*f).toFixed(4);});s.partners=P.filter(p=>p.sh>=0.001);s.cash+=sum;}
function ipoKs80(s){const room=PART_MAX-partnersShare(s);return [0.1,0.25].filter(k=>k<=room+1e-6);}
function ipoDo80(s,k){if(!ipoKs80(s).includes(k))return false;const why=coBlock80(s,'ipo');if(why){toast(why);return false;}const first=!s.jsc80,sum=stakeSum80(s,k,0.93*stockK80(s));
  s.jsc80=s.jsc80||{t:mi(s)};stakePut80(s,'Акционеры на бирже',k,sum,1);
  logTo80(s,`${first?'«'+s.company+'» вышла на биржу':'Новый выпуск акций'}: продано ${Math.round(k*100)} % за ${money(sum)}. Акционеры получают свою долю прибыли.`);
  if(first)try{pushEvent({own:1,kicker:'Биржа',title:`«${s.company}» — акционерное общество`,deck:`${MONTHS_N[s.m]} ${s.y}`,text:`Акции «${s.company}» впервые продаются на бирже: ${Math.round(k*100)} % за ${money(sum)}. Генри Форд выкупил всех совладельцев в 1919 году, а Ford Motor Company вышла на биржу только в январе 1956-го — самым крупным выпуском акций своего времени.`});}catch(e){errQuiet(e);}
  return true;}
function stakeAsk80(s,k){if(s.stakeQ80)return false;const room=PART_MAX-partnersShare(s);if(k>room+1e-6)return false;s.stakeQ80={k,t:mi(s)+3};logTo80(s,`Ищем покупателя на ${Math.round(k*100)} % дела — около трёх месяцев.`);return true;}
function stakeTick80(s){const Q=s.stakeQ80;if(!Q||mi(s)<Q.t)return;delete s.stakeQ80;const room=PART_MAX-partnersShare(s),k=Math.min(Q.k,room);if(k<0.01)return;const sum=stakeSum80(s,k,0.85);
  const who=({us:'Банкирский дом',uk:'Торговый банк',de:'Частный банк',fr:'Банкирский дом',it:'Промышленная семья',jp:'Банк группы',ru:'Купеческий дом'})[s.country]||'Частный инвестор';
  stakePut80(s,who,k,sum,0);logTo80(s,`${who} купил ${Math.round(k*100)} % дела за ${money(sum)}: получает свою долю прибыли.`);}
// ---------- власть совладельцев ----------
const CO_BLOCK80={capSell:'продажу завода',impSell:'продажу завода за границей',leaveCountry:'уход со страны',maSell:'продажу марки',maMerge:'слияние',int:'поглощение',ipo:'новый выпуск акций',loan:'крупный кредит'};
function coBlock80(s,k){const own=ownShare80(s);if(own>=0.75||!CO_BLOCK80[k])return '';if(k==='loan'){const V=companyValue(s);if(s.loan<V*0.3)return '';}
  const P=s.coPlan80&&s.coPlan80.y===s.y?s.coPlan80:null;if(own<0.5&&P&&P.no&&P.no.includes(k))return `План совладельцев на ${s.y} год: ${CO_PLAN80[k]||CO_BLOCK80[k]} — нельзя.`;
  return `Совладельцы (${Math.round((1-own)*100)} %) против: ${CO_BLOCK80[k]} бьёт по их доле. При вашей доле меньше 75 % такие решения — с их согласия.`;}
const CO_PLAN80={race:'без гонок',cap:'без расширения завода',ipo:'без новых акций',loan:'без новых кредитов'};
function coPlanPick80(s){const pr=((s.hist&&s.hist.profit)||[]).slice(-12),py=pr.reduce((a,b)=>a+b,0),no=[];
  if(py<0){no.push('race','cap');}else{if((s.last&&s.last.team||0)*12>py*0.1)no.push('race');if(s.loan>companyValue(s)*0.2)no.push('loan');}if(!no.length)no.push('ipo');return no;}
function coPlanTick80(s){if(ownShare80(s)>=0.5||s.m!==0||(s.coPlan80&&s.coPlan80.y===s.y))return;const no=coPlanPick80(s);s.coPlan80={y:s.y,no};
  try{pushEvent({own:1,kicker:'Совладельцы',title:`План совладельцев на ${s.y} год`,deck:no.map(k=>CO_PLAN80[k]).join(', '),text:`У совладельцев ${Math.round((1-ownShare80(s))*100)} % дела — больше половины. На ${s.y} год они решили: ${no.map(k=>CO_PLAN80[k]).join(', ')}. Нарушить их волю нельзя; в январе будет новый план.`});}catch(e){errQuiet(e);}}
{const g0=negGo;negGo=function(){try{if(NEG&&NEG.d&&NEG.d.mode==='int'){const why=coBlock80(G,'int');if(why){toast(why);return;}}}catch(e){errQuiet(e);}return g0.apply(this,arguments);};}
function coRaceBan80(s){const P=s&&s.coPlan80&&s.coPlan80.y===s.y&&ownShare80(s)<0.5?s.coPlan80:null;return !!(P&&P.no.includes('race'));}
// ---------- вкладка ----------
function finGroups80(L){const g=(...k)=>k.reduce((a,x)=>a+(+L[x]||0),0),inc=g('rev','mil','ord','dump','div','licIn','invInc','finInc','suitIn','mrev','air');
  const R=[['Выручка',inc,'продажи, заказы, военные поставки, дивиденды, лицензии'],['Детали и материалы',-g('mat'),''],['Люди',-g('wage','team','drv','hire'),'рабочие, команда, гонщики'],['Сеть и реклама',-g('dlr','ad','adm','promo'),'дилеры, реклама, контора'],['Завод и КБ',-g('ovh','rd','rdp','sto','war','recall'),'содержание, разработка, склад, гарантия'],...(+L.tool>0?[['Оснастка новых моделей',-g('tool'),typeof tool83Txt==='function'?tool83Txt(L):'']]:[]),['Проценты и налоги',-g('int','tax'),'кредит, облигации, налог']];
  const sum=R.reduce((a,r)=>a+r[1],0),rest=(L.profit||0)-sum;if(Math.abs(rest)>=1)R.push(['Остальные статьи',rest,'доля партнёров, штрафы, распродажи — в полной таблице']);return R;}
function spark80(arr){if(!arr||arr.length<2)return '';const w=300,h=44,mn=Math.min(...arr),mx=Math.max(...arr),k=mx>mn?(h-6)/(mx-mn):0;
  const pts=arr.map((v,i)=>`${Math.round(i*w/(arr.length-1))},${Math.round(h-3-(v-mn)*k)}`).join(' ');const z=mn<0&&mx>0?Math.round(h-3-(0-mn)*k):null;
  return `<svg viewBox="0 0 ${w} ${h}" style="width:100%;height:44px;margin-top:6px" aria-label="Касса за год">${z!=null?`<line x1="0" x2="${w}" y1="${z}" y2="${z}" stroke="var(--muted)" stroke-dasharray="3 3" stroke-width="1"/>`:''}<polyline points="${pts}" fill="none" stroke="var(--brass)" stroke-width="2"/></svg>`;}
function finTasks80(s){const T=[],L=s.last;if(!L||s.over||s.mode==='racer')return T;const fixed=(L.wage||0)+(L.ovh||0)+(L.dlr||0)+(L.ad||0)+(L.rd||0)+(L.int||0),res=Math.max(3000*cpi(s),fixed*3),free=s.cash-res;
  if(s.loan>0&&free>s.loan*0.3&&loanRate(s)>bondRate80(s)){const n=Math.min(s.loan,Math.floor(free/1000)*1000);if(n>=1000)T.push({p:40,icon:'🏦',text:`Кредит дорогой (${pct(loanRate(s),1)} годовых), а в кассе свободно ${money(Math.round(free))} — погасить ${money(n)}.`,btn:'Погасить',tab:'fin',run:()=>{const m=Math.min(s.loan,n,Math.max(0,s.cash));s.loan-=m;s.cash-=m;return 'fc-finhead80';}});}
  else if(free>fixed*6&&free>20000*cpi(s)){const n=Math.round(free*0.5/1000)*1000;T.push({p:32,icon:'📈',text:`Лежат свободные ${money(Math.round(free))} — вложить ${money(n)} в облигации.`,btn:'В облигации',tab:'fin',run:()=>{try{invBuy(s,BOND[s.country]?s.country:'us',n);}catch(e){errQuiet(e);}return 'fc-finhead80';}});}
  return T;}
{const f0=adviceList;adviceList=function(s){const T=f0.apply(this,arguments);try{finTasks80(s).forEach(t=>T.push(t));T.sort((a,b)=>b.p-a.p);}catch(e){errQuiet(e);}return T;};adviceList.orig=f0.orig||f0;}
let VPLANT80=null;
function vFin80(){const s=G,L=s.last,sg=x=>(x>=0?'+':'−')+money(Math.abs(Math.round(x))),ml=maxLoan(s),step=Math.max(1000,Math.round(ml/10/1000)*1000),own=ownShare80(s),V=companyValue(s);
  const can=Math.min(s.loan,Math.floor(Math.max(0,s.cash)));
  const head=`<section class="card" id="fc-finhead80"><div class="meta"><div>Касса<b class="${s.cash<0?'bad':''}">${moneyC(Math.round(s.cash))}</b></div><div>Прибыль за месяц<b class="${L&&L.profit<0?'bad':'good'}">${L?(L.profit>=0?'+':'−')+moneyC(Math.abs(Math.round(L.profit))):'—'}</b></div><div>Стоимость фирмы<b>${moneyC(Math.round(V))}</b></div></div>
    <span class="label" style="display:block;margin-top:6px">Касса по месяцам</span>${s.hist&&(s.hist.cash||[]).length>=2?spark(s.hist.cash.slice(-24)):spark80(s.cashH80)}${!(s.hist&&(s.hist.cash||[]).length>=2)&&(s.cashH80||[]).length<2?'<p class="small muted">Кривая кассы появится через пару месяцев.</p>':''}
    <div class="btns" style="margin-top:8px"><button class="btn" data-act="loan" data-n="${step}" ${s.loan+step>ml||!loanOpen(s)?'disabled':''}>Взять кредит · +${fmtN(step)}</button><button class="btn" data-act="repay" ${s.loan<1||can<Math.min(100,s.loan)?'disabled':''}>${s.loan>=1&&can>=s.loan?'Погасить всё':'Погасить'}${s.loan>=1?' · '+moneyC(Math.min(can,s.loan)):''}</button></div>
    <p class="small muted" style="margin-top:4px">Кредит ${money(s.loan)} из ${money(ml)} · ${pct(loanRate(s),1)} годовых${(s.bonds80||[]).length?` · облигации ${money(bondDebt80(s))}, купон ${money(Math.round(bondCoupon80(s)))} в месяц`:''}</p></section>`;
  const G6=L?finGroups80(L):[];let full='';try{const h=(VPLANT80||vPlant).call(this),m=/<section id="fc-fin"[\s\S]*?<\/section>/.exec(h);full=m?m[0].replace('id="fc-fin"','id="fc-finold80"'):'';}catch(e){errQuiet(e);}
  const pnl=`<section class="card" id="fc-finpl80"><span class="label">Доходы и расходы${L?` · ${esc(L.label)}`:''}</span>${L?`<table class="pl" style="margin-top:6px">${G6.map(r=>`<tr><td>${esc(r[0])}${r[2]?`<small class="muted" style="display:block">${esc(r[2])}</small>`:''}</td><td class="n ${r[1]<0?'':'good'}">${sg(r[1])}</td></tr>`).join('')}<tr class="xp-tot"><td><b>Итог месяца</b></td><td class="n"><b class="${L.profit<0?'bad':'good'}">${sg(L.profit)}</b></td></tr></table>`:'<p class="small muted">Отчёт появится после первого месяца.</p>'}
    ${full?fold('finall80','Все статьи, кредит, вложения и куда ушли деньги',full.replace(/^<section[^>]*>/,'<div>').replace(/<\/section>$/,'</div>'),false,'полная таблица'):''}</section>`;
  const br=bondRate80(s),bR=bondRoom80(s),b1=Math.round(Math.min(bR,V*0.1)/1000)*1000,ks=ipoKs80(s),kx=stockK80(s),blockIpo=coBlock80(s,'ipo'),room=PART_MAX-partnersShare(s);
  const src=`<section class="card" id="fc-finsrc80"><span class="label">Где взять деньги</span>
    <div class="card" style="margin-top:6px;padding:8px 10px"><b>1. Банк</b><p class="small muted">Быстро. ${pct(loanRate(s),1)} годовых, лимит ${money(ml)} под завод, склад и долги дилеров.</p><button class="btn sm" data-act="loan" data-n="${step}" ${s.loan+step>ml||!loanOpen(s)?'disabled':''}>+${money(step)}</button></div>
    <div class="card" style="margin-top:6px;padding:8px 10px"><b>2. Свои облигации</b><p class="small muted">${pct(br,1)} годовых (эпоха и репутация), на 10 лет, купон каждый месяц, долг — в конце срока. Можно ещё ${money(bR)} (до 40 % стоимости фирмы).</p>${b1>=1000?`<button class="btn sm" data-act="bond80" data-n="${b1}">Выпустить · ${money(b1)}</button>`:'<p class="small muted">Сейчас выпустить нельзя.</p>'}</div>
    <div class="card" style="margin-top:6px;padding:8px 10px"><b>3. Акции${s.jsc80?' — вы на бирже':''}</b><p class="small muted">${s.jsc80?'Новый выпуск — по курсу биржи':'Фирма становится акционерным обществом'}: курс ${kx>=1?'+':'−'}${Math.round(Math.abs(kx-1)*100)} % к прошлому году вместе с биржей. Акционеры получают свою долю прибыли.</p>${blockIpo?`<p class="small warn">${esc(blockIpo)}</p>`:ks.length?ks.map(k=>`<button class="btn sm" data-act="ipo80" data-k="${k}">${Math.round(k*100)} % · ${money(stakeSum80(s,k,0.93*kx))}</button>`).join(' '):'<p class="small muted">Совладельцам уже принадлежит 75 % — больше продавать нельзя.</p>'}</div>
    <div class="card" style="margin-top:6px;padding:8px 10px"><b>4. Продать долю</b><p class="small muted">Партнёру, мимо биржи: на 15 % дешевле справедливой цены, покупателя ищут около трёх месяцев. Партнёр получает свою долю прибыли.</p>${s.stakeQ80?`<p class="small">Покупателя на ${Math.round(s.stakeQ80.k*100)} % ищут — до ${MONTHS[(s.stakeQ80.t%12+12)%12]} ${1895+Math.floor(s.stakeQ80.t/12)}.</p>`:room>=0.1?`<button class="btn sm" data-act="stake80" data-k="0.1">10 % · ≈ ${money(stakeSum80(s,0.1,0.85))}</button>`:'<p class="small muted">Больше продавать нельзя: у совладельцев 75 %.</p>'}</div></section>`;
  const P=(s.partners||[]),plan=s.coPlan80&&s.coPlan80.y===s.y?s.coPlan80:null;
  const pow=`<section class="card" id="fc-finown80"><div class="row"><span class="label">Совладельцы</span><b class="num">ваша доля ${Math.round(own*100)} %</b></div>
    ${P.length?`<ul class="small" style="margin:6px 0 0 16px">${P.map(p=>`<li>${esc(p.n)} — ${Math.round(p.sh*100)} %</li>`).join('')}${s.investor&&mi(s)<s.investor.until?`<li>${esc(s.investor.n||'Инвестор')} — ${Math.round((s.investor.sh||0)*100)} %</li>`:''}</ul>`:'<p class="small muted" style="margin-top:4px">Дело целиком ваше.</p>'}
    <p class="small" style="margin-top:6px">${own>=0.75?'От 75 % решения только ваши.':own>=0.5?'Меньше 75 %: совладельцы могут заблокировать продажу завода или марки, слияние, новый выпуск акций и крупный кредит.':'Меньше половины: в январе совладельцы объявляют план года, и год идёт строго по нему.'}</p>
    ${plan&&own<0.5?`<p class="small warn">План на ${s.y} год: ${plan.no.map(k=>CO_PLAN80[k]).join(', ')}.</p>`:''}${typeof bbShare==='function'&&bbShare(s)>0?'<button class="btn sm" data-act="bbOpen" style="margin-top:6px">Выкупить доли</button>':''}</section>`;
  const inv=`<section class="card" id="fc-fininv80"><span class="label">Вложения</span>${(()=>{try{return invHTML(s);}catch(e){errQuiet(e);return '';}})()}${(()=>{try{return finCreditHTML(s);}catch(e){errQuiet(e);return '';}})()}
    ${typeof alCardHTML80==='function'?alCardHTML80(s):''}<p class="small muted" style="margin-top:6px">Своя цепочка поставок — в строке «Поставщики» выше.</p></section>`;
  return advisorCard(s,'fin')+head+pnl+src+pow+inv;}
// «Завод» без складки «Финансы» — она переехала во вкладку
{const f0=vPlant;VPLANT80=f0;vPlant=function(){const h=f0.apply(this,arguments);try{return h.replace(/<section id="fc-fin"[\s\S]*?<\/section>/,'').replace(/<section class="card"><div class="row"><span class="label">Касса по месяцам<\/span>[\s\S]*?<\/section>/,'');/* касса по месяцам — в «Финансах» (8.10) */}catch(e){errQuiet(e);return h;}};}
// у гонщика-одиночки (s.mode==='racer') своей фирмы нет — вкладки «Финансы» тоже
{const r0=render;render=function(){try{const b=document.querySelector('.tab[data-t=fin]'),s=G;if(b)b.hidden=!s||s.mode==='racer';if(s&&s.mode==='racer'&&tab==='fin')tab='plant';}catch(e){errQuiet(e);}return r0.apply(this,arguments);};}
