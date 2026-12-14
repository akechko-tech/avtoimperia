/* 0.81 (ТЗ 81.7; 8.48 п. 9): обёртки к 10c2-leg81.js, которым нужны функции, заведённые позже (heroNextCheck, vModels, adviceList, compareHTML) */
{const f0=heroNextCheck;heroNextCheck=function(s){const HS=typeof START1895!=='undefined'&&!START1895&&HERO_START[s.pioneer];if(!HS||!HS.next)return f0.apply(this,arguments);const sv=HS.next.map(N=>[N.y,N.m]),now=mi(s);
  try{HS.next.forEach((N,k)=>{const t=hn81Due(s,k,N);N.y=Math.floor(t/12);N.m=t%12;s.hn81n=s.hn81n||{};if(!(s.heroNext&&s.heroNext[k])&&t-now===1&&!s.hn81n[k]){s.hn81n[k]=1;addLog(`Готовится к выпуску: «${N.name}» — в ${MONTHS_N[N.m]} ${N.y} года (по истории марки).`,'hist');}});return f0.apply(this,arguments);}
  finally{HS.next.forEach((N,k)=>{N.y=sv[k][0];N.m=sv[k][1];});}};}
{const f0=vModels;vModels=function(){const h=f0.apply(this,arguments);try{const c=G&&G.mode!=='racer'?hn81CardHTML(G):'';if(c)return c+h;}catch(e){errQuiet(e);}return h;};}
// ---- две модели одного класса: слабую — снять ----
if(typeof adviceList==='function'){const f0=adviceList;adviceList=function(s){const T=f0.apply(this,arguments);try{const P=(s.models||[]).filter(m=>m.status==='prod'&&mi(s)-(m.launched||0)>=6),by={};
    P.forEach(m=>{const g=(isMoto(m)?'m:':'')+segOf(m);(by[g]=by[g]||[]).push(m);});
    for(const g in by){const L=by[g];if(L.length<2)continue;L.sort((a,b)=>(b.lastSold||0)-(a.lastSold||0));const top=L[0],w=L[L.length-1];
      if((top.lastSold||0)>=3*Math.max(0.5,w.lastSold||0)&&(top.lastSold||0)>=3){T.push({p:28,icon:'🔁',text:`«${w.name}» и «${top.name}» — один класс, а «${w.name}» продаётся в ${Math.max(3,Math.round((top.lastSold||0)/Math.max(0.5,w.lastSold||0)))} раз хуже: снять её с производства или перевести в другой класс отделкой.`,btn:'К модели',run:()=>{tab='models';setOpen('md'+w.id,true);render();},tab:'models'});break;}}}catch(e){errQuiet(e);}return T;};adviceList.orig=f0.orig||f0;}   // текст исходной функции — для проверок (v51)
// ---- лист легенды: прогноз до нажатия (8.48 п. 9) ----
function legFc81(s,L){try{const md={...legendModel(s,L),id:-1},plan=typeof planFirm==='function'&&planFirm(s);md.eq=(()=>{try{return eqAuto(md,segOf(md),s);}catch(e){return [];}})();
    const P=Math.round((plan&&typeof planPrice80==='function'?planPrice80(md,s):(eqPrice(md,s)||{}).P||refPrice(md,s))/10)*10;md.price=P;
    const f=priceFc(md,s,P),uc=unitCost(md,s),d=f&&f.d||0,mg=P*(1-dMargin(s))-uc,dc=legendDevCost(s,L),pm=d*mg,pb=pm>0?Math.ceil(dc/pm):0;
    return `<div class="meta" style="margin-top:8px"><div>${plan?'Цена государства':'Ожидаемая цена'}<b>${money(P)}</b></div><div>Себестоимость<b>${money(Math.round(uc))}</b></div><div>${plan?'План':'Спрос'} в месяц<b>${fmtD(d)}</b></div><div>Маржа<b class="${mg<0?'bad':''}">${money(Math.round(mg))}</b></div></div>
      <p class="small ${pb&&pb<=36?'good':pb?'warn':'bad'}" style="margin-top:4px">${pb?`Разработка (${money(dc)}) окупится примерно за ${pb} ${plural(pb,'месяц','месяца','месяцев')} продаж`:'При такой цене разработка не окупится'} — прогноз по нынешнему рынку, как «Выгодная цена» в карточке модели.</p>`;}catch(e){errQuiet(e);return '';}}
{const f0=compareHTML;compareHTML=function(md,s,xid){const h=f0.apply(this,arguments);try{if(typeof xid==='string'&&xid.startsWith('L:')){const L=LEGEND_BY[xid.slice(2)];if(L)return legFc81(s,L)+h;}}catch(e){errQuiet(e);}return h;};}
