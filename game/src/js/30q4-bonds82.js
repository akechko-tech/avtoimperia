/* ================= 0.82 · экономика, ТЗ 82.11: ОБЛИГАЦИИ — ПОГАСИТЬ ДОСРОЧНО ИЛИ ВЫКУПИТЬ НА РЫНКЕ =================
   Слово автора: «Погасить или выкупить свои облигации невозможно (нет кнопки)». Было: выпуск гасится только в срок (bondTick80).
   Практика рынка США (research/0.82/econ/bonds82.tsv): досрочное погашение — по номиналу с премией, в первый год равной годовому купону
   и по прямой убывающей к сроку до нуля; до 1957 года запретов на досрочное погашение почти не было (17 из 738 выпусков), позже запрет
   касался прежде всего замены долга более дешёвым, а не погашения из своих денег; 37 % облигаций 1900–1943 годов погашены досрочно.
   • Погасить досрочно — своя касса, номинал + премия (купон × оставшаяся доля срока).
   • Выкупить на рынке — по цене дня: купоны и номинал, приведённые к нынешней ставке новых облигаций фирмы (эпоха и репутация).
     Ставки выросли — старые облигации дешевле номинала, упали — дороже, но не дороже цены досрочного погашения. Держателям — 2 % сверху
     и комиссия (оценка игры): ради этого они и продают.
   • Денег не хватает на весь выпуск — на сколько хватит (от 10 % выпуска). Нужно «всё» — сначала касса.
   • Соперники (17f-fin81.js) — по тем же правилам: прибыльная фирма с полной кассой гасит дорогие и выкупает подешевевшие выпуски.
   • Помощник, когда долга банку нет, гасит выпуски дороже нынешней ставки, а при двойном запасе денег — любые. */
const BOND82={fee:0.02,term:120,part:0.1};
function bondLeft82(b,t){return Math.max(0,b.until-t);}
function bondPrem82(b,t){return Math.round(b.r*bondLeft82(b,t)/Math.max(1,(b.until-b.t)||BOND82.term)*10000)/10000;}
function bondCallK82(b,t){return 1+bondPrem82(b,t);}
// цена облигации на рынке в долях номинала при ставке дня y
function bondMktK82(b,t,y){const n=bondLeft82(b,t),q=Math.max(0.001,y)/12;if(n<=0)return 1;const v=Math.pow(1+q,-n),pv=b.r/12*(1-v)/q+v;return Math.min(pv,bondCallK82(b,t));}
function bondBuyK82(b,t,y){return bondMktK82(b,t,y)*(1+BOND82.fee);}
function bondQuote82(s,b){const t=mi(s),y=bondRate80(s),kc=bondCallK82(b,t),km=bondBuyK82(b,t,y),n=bondLeft82(b,t);
  return {n,y,kc,km,call:Math.ceil(b.amt*kc),buy:Math.ceil(b.amt*km),prem:Math.ceil(b.amt*(kc-1)),cpn:Math.round(b.amt*b.r/12),rest:Math.round(b.amt*b.r/12*n+b.amt)};}
// сколько можно погасить сейчас: весь выпуск или часть, на которую хватает кассы
function bondCan82(s,b,k){const c=Math.max(0,s.cash);if(c>=b.amt*k)return b.amt;const n=Math.floor(c/k/1000)*1000;return n>=Math.max(1000,b.amt*BOND82.part)?n:0;}
function bondWhen82(t){return `${MONTHS_N[((t%12)+12)%12]} ${1895+Math.floor(t/12)}`;}
function bondPay82(s,i,how){const b=(s.bonds80||[])[i];if(!b)return 0;const Q=bondQuote82(s,b),k=how==='buy'?Q.km:Q.kc,n=bondCan82(s,b,k);if(!(n>0))return 0;const cost=Math.min(Math.ceil(n*k),Math.max(0,Math.floor(s.cash)));
  s.cash-=cost;b.amt=Math.round((b.amt-n)*100)/100;if(b.amt<1)s.bonds80.splice(i,1);const d=cost-n;
  logTo80(s,`${how==='buy'?'Выкуплены на рынке':'Погашены досрочно'} облигации «${s.company}» (${bondWhen82(b.t)}, ${pct(b.r,1)}): ${money(n)} номинала за ${money(cost)}${Math.abs(d)>=1?` — на ${money(Math.abs(d))} ${d>0?'дороже':'дешевле'} номинала`:''}. Купон — на ${money(Math.round(n*b.r/12))} в месяц меньше.`,'good');return n;}
function bondsList82HTML(s){const L=(s.bonds80||[]).map((b,i)=>({b,i,Q:bondQuote82(s,b)}));if(!L.length)return '';
  const row=({b,i,Q})=>{const nc=bondCan82(s,b,Q.kc),nb=bondCan82(s,b,Q.km),lab=(n,k,full)=>n>=b.amt?money(full):n>0?`${money(n)} из ${money(b.amt)} · ${money(Math.ceil(n*k))}`:money(full);
    return `<div class="card" style="margin-top:6px;padding:8px 10px"><div class="row"><b>${money(b.amt)} · ${pct(b.r,1)}</b><span class="small muted">срок — ${bondWhen82(b.until)}</span></div>
      <p class="small muted" style="margin-top:2px">Купон ${money(Q.cpn)} в месяц; до срока осталось заплатить ${money(Q.rest)}. На рынке — ${String(Math.round(Q.km*1000)/10).replace('.',',')} % номинала: сейчас новые облигации — под ${pct(Q.y,1)}.</p>
      <div class="btns" style="margin-top:6px"><button class="btn sm" data-act="bondCall82" data-i="${i}" ${nc?'':'disabled'}>Погасить досрочно · ${lab(nc,Q.kc,Q.call)}<small class="cr80-in">номинал + премия ${String(Math.round((Q.kc-1)*1000)/10).replace('.',',')} %${nc?'':' — не хватает кассы'}</small></button><button class="btn sm" data-act="bondBuy82" data-i="${i}" ${nb?'':'disabled'}>Выкупить на рынке · ${lab(nb,Q.km,Q.buy)}<small class="cr80-in">${Q.km<0.995?`дешевле номинала на ${Math.round((1-Q.km)*100)} %`:Q.km>1.005?`дороже номинала на ${Math.round((Q.km-1)*100)} %`:'около номинала'}${nb?'':' — не хватает кассы'}</small></button></div></div>`;};
  return `<section class="card" id="fc-finbonds82"><div class="row"><span class="label">Ваши облигации</span><b class="num warn">${money(bondDebt80(s))}</b></div><p class="small" style="margin-top:4px">${L.length} ${plural(L.length,'выпуск','выпуска','выпусков')} · купон ${money(Math.round(bondCoupon80(s)))} в месяц. В срок выпуск гасится сам, по номиналу.</p>${L.map(row).join('')}</section>`;}
{const f0=vFin80;vFin80=function(){let h=f0.apply(this,arguments);try{const s=G;if(s&&s.mode!=='racer'&&(s.bonds80||[]).length&&!/id="fc-finbonds82"/.test(h)){const x=bondsList82HTML(s),i=h.indexOf('<section class="card" id="fc-finhead80">');h=i>=0?h.slice(0,i)+x+h.slice(i):x+h;}}catch(e){errQuiet(e);}return h;};}
/* ---------- совет и помощник: дорогой выпуск — погасить ---------- */
function bondFree82(s){const L=s.last;if(!L)return 0;const fixed=(L.wage||0)+(L.ovh||0)+(L.dlr||0)+(L.ad||0)+(L.rd||0)+(L.int||0);return s.cash-Math.max(3000*cpi(s),fixed*3);}
// какой выпуск выгоднее убрать: годовая отдача погашения против ставки новых облигаций
function bondBest82(s){let B=null;(s.bonds80||[]).forEach((b,i)=>{const Q=bondQuote82(s,b),how=Q.km<=Q.kc?'buy':'call',k=Math.min(Q.km,Q.kc),yrs=Math.max(0.5,Q.n/12),gain=(b.r+(1-k)/yrs)/k;if(!B||gain>B.gain)B={i,b,how,k,gain,Q};});return B;}
{const f0=finTasks80;finTasks80=function(s){const T=f0.apply(this,arguments);try{if(s.over||s.mode==='racer'||!(s.bonds80||[]).length||(s.loan||0)>=1&&loanRate(s)>0)return T;const B=bondBest82(s),free=bondFree82(s);
    if(B&&((B.gain>B.Q.y+0.01&&free>B.b.amt*0.3)||free>B.b.amt*B.k)){T.unshift({p:41,icon:'📜',text:`Облигации под ${pct(B.b.r,1)} (новые — под ${pct(B.Q.y,1)}); в кассе свободно ${money(Math.round(free))} — ${B.how==='buy'?'выкупить на рынке':'погасить досрочно'} ${money(B.b.amt)}.`,btn:'К облигациям',tab:'fin',run:()=>'fc-finbonds82'});}}catch(e){errQuiet(e);}return T;};}
{const f0=bondTick80;bondTick80=function(s){const r=f0.apply(this,arguments);try{if(s.helper&&s.helper.on&&!s.helper.keepLoan&&!((s.loan||0)>=1)&&(s.bonds80||[]).length){const B=bondBest82(s),free=bondFree82(s);if(B&&(B.gain>B.Q.y+0.01&&free>B.b.amt*B.k||free>B.b.amt*B.k*2))bondPay82(s,B.i,B.how);}}catch(e){errQuiet(e);}return r;};}
/* ---------- соперники: те же кнопки ---------- */
function ffRepay82(s,r){const t=mi(s),y=ffRate81(s)*0.85;for(const k in s.firms||{}){const F=s.firms[k];if(!F||F.st!=='ok'||!(F.bd81&&F.bd81.length)||t-(F.bp82??-999)<12)continue;const R=F.h12||0,free=F.cash-0.25*R;if(!(free>0))continue;
    let B=null;F.bd81.forEach((b,i)=>{const kc=bondCallK82(b,t),km=bondBuyK82(b,t,y),q=Math.min(kc,km),yrs=Math.max(0.5,(b.until-t)/12),gain=(b.r+(1-q)/yrs)/q;if(gain>y+0.005&&b.amt*q<=free&&(!B||gain>B.gain))B={i,b,q,gain,how:km<=kc?'buy':'call'};});if(!B)continue;
    const c=Math.round(B.b.amt*B.q);F.cash-=c;F.bd81.splice(B.i,1);F.bp82=t;const N=firmName(s,F);firmNote(s,r,F,{w:1,k:'fin81',t:`${N} ${B.how==='buy'?'выкупает':'гасит досрочно'} облигации на ${money(B.b.amt)}`,txt:`${N} ${B.how==='buy'?'выкупила на рынке':'погасила раньше срока'} облигации на ${money(B.b.amt)} за ${money(c)}: касса полна, а купон — ${pct(B.b.r,1)}.`});}}
{const f0=ffMonth81;ffMonth81=function(s,r){const v=f0.apply(this,arguments);try{if(yf(s)>=FFIN81.y0&&!isWar(s.y,s.m,s.country))ffRepay82(s,r);}catch(e){errQuiet(e);}return v;};}
