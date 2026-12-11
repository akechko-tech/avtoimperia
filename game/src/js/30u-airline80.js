/* ================= 0.80, блок 6 (ТЗ 4.12, 8.10): СВОЯ АВИАКОМПАНИЯ — ДОЧЕРНЯЯ ФИРМА =================
   «Свои дочерние компании — кредитная компания для покупателей и авиакомпания: создать или купить, работает сама, игрок докладывает
   капитал или забирает дивиденды». С 1919 года (первые регулярные авиалинии: KLM, Deutsche Luft-Reederei, 1919).
   • Создать — своим капиталом (не меньше $50 000 в ценах 1919 года) или купить национальную авиакомпанию страны по истории
     (Imperial Airways 1924, Lufthansa 1926, Pan American 1927, Air France 1933, Air India 1946 — до неё Tata Airlines 1932, Alitalia 1946,
     SAS 1946, JAL 1951, Korean Air 1969); государственные (Аэрофлот, ЧСА, CAAC) не продаются.
   • Работает сама: доходность капитала в месяц — по эпохе пассажирских перевозок (растёт с реактивной эпохи), колеблется; в кризисы и
     в войну — убыток. Покупка ваших аэропланов своей авиакомпанией — блок 10 (небо).
   • Игрок докладывает капитал или забирает дивиденды (0, 50 или 100 % прибыли).
   Доходности — оценка игры (на проверку автору). */
const AIRLINE80={us:['Pan American',1927],uk:['Imperial Airways',1924],de:['Lufthansa',1926],fr:['Air France',1933],in:['Air India',1946],it:['Alitalia',1946],se:['SAS',1946],jp:['Japan Air Lines',1951],kr:['Korean Air',1969]};
function alOpen80(s){return s&&s.mode!=='racer'&&yf(s)>=1919;}
function alRet80(s){const y=yf(s);let r=y<1930?0.002:y<1946?0.004:y<1958?0.006:y<1974?0.009:y<1980?0.004:0.007;try{if(isWar(s.y,s.m,s.country))r-=0.01;}catch(e){errQuiet(e);}try{const e=econ(s.y,s.m,s.country);if(e&&e.f<0.9)r-=0.006;}catch(e){errQuiet(e);}return r;}
function alBuyPrice80(s,c){const A=AIRLINE80[c];if(!A||yf(s)<A[1])return 0;return Math.round(300000*cpi(s)*Math.pow(1.06,Math.max(0,s.y-A[1]))/1000)*1000;}
function alCreate80(s,amt){if(s.al80||!alOpen80(s))return false;amt=Math.round(amt/1000)*1000;if(amt<Math.round(50000*cpi(s))||noPay(s,amt))return false;s.cash-=amt;s.al80={n:`Авиалинии «${s.company}»`,cap:amt,t:mi(s),pay:0.5,pr:0,tot:0};logTo80(s,`Основана авиакомпания «${s.al80.n}»: капитал ${money(amt)}.`);return true;}
function alBuy80(s){const A=AIRLINE80[s.country],p=alBuyPrice80(s,s.country);if(s.al80||!p||noPay(s,p))return false;s.cash-=p;s.al80={n:A[0],cap:p,t:mi(s),pay:0.5,pr:0,tot:0,hist:1};logTo80(s,`Куплена авиакомпания «${A[0]}» за ${money(p)}.`);return true;}
function alTick80(s){const A=s.al80;if(!A)return;let pr=A.cap*(alRet80(s)+(Math.random()-0.5)*0.004);
  pr=Math.round(pr);A.pr=pr;A.tot+=pr;const div=pr>0?Math.round(pr*A.pay):0;A.cap+=pr-div;if(A.cap<0)A.cap=0;s.cash+=div;if(s.last){s.last.alDiv80=div;s.last.profit+=div;}
  if(A.cap<=0){logTo80(s,`Авиакомпания «${A.n}» разорилась.`);delete s.al80;}}
{const f0=step;step=function(){const s=G;const r=f0.apply(this,arguments);try{if(r!==false&&s&&!s.over&&!arguments.length)alTick80(s);}catch(e){errQuiet(e);}return r;};}
function alCardHTML80(s){if(!alOpen80(s))return '';const A=s.al80,sg=x=>(x>=0?'+':'−')+money(Math.abs(Math.round(x)));
  if(!A){const c0=Math.round(100000*cpi(s)/1000)*1000,p=alBuyPrice80(s,s.country),B=AIRLINE80[s.country];
    return `<div class="card" id="fc-al80" style="margin-top:8px;padding:8px 10px"><b>✈ Авиакомпания</b><p class="small muted">Дочерняя фирма: возит пассажиров и почту сама; вы докладываете капитал или забираете дивиденды.</p>
      <div class="btns" style="margin-top:6px"><button class="btn sm" data-act="al80" data-v="new" data-n="${c0}" ${noPay(s,c0)?'disabled':''} ${crAttr(s,c0)}>Основать · ${money(c0)}</button>${p?`<button class="btn sm" data-act="al80" data-v="buy" ${noPay(s,p)?'disabled':''} ${crAttr(s,p)}>Купить «${esc(B[0])}» · ${money(p)}</button>`:''}</div></div>`;}
  return `<div class="card" id="fc-al80" style="margin-top:8px;padding:8px 10px"><div class="row"><b>✈ ${esc(A.n)}</b><span class="small muted">капитал ${money(Math.round(A.cap))}</span></div>
    <p class="small">Прибыль за месяц ${sg(A.pr||0)} · с основания ${sg(A.tot||0)}</p>
    <div class="chips sm" style="margin-top:4px">${[[0,'всё — в развитие'],[0.5,'половину — вам'],[1,'всё — вам']].map(([k,l])=>`<button class="chip ${Math.abs(A.pay-k)<0.01?'on':''}" data-act="al80" data-v="pay" data-n="${k}">${l}</button>`).join('')}</div>
    <div class="btns" style="margin-top:6px"><button class="btn sm" data-act="al80" data-v="add" data-n="${Math.round(A.cap*0.25/1000)*1000}">Доложить ${money(Math.round(A.cap*0.25/1000)*1000)}</button></div></div>`;}
