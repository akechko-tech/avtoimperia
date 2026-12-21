// 0.82 · экономика, ТЗ 82.11: облигации — досрочное погашение, выкуп на рынке, соперники и помощник.
//   node game/test/bonds82.js
global.__S=require('./saves.js');
require('./harness.js')(`{
  let ok=0,bad=0;const CK=(c,n)=>{if(c){ok++;if(process.env.V)console.log('  ✓ '+n);}else{bad++;console.log('ПРОВАЛ: '+n);}};
  console.warn=function(){};console.error=function(){};ERRLOG.mute=1;
  const s=G=migrate(__S.read('lamborghini-1980-04'));s.pending=[];tab='fin';const h=vFin80();
  CK((h.match(/data-act="bondCall82"/g)||[]).length===5&&(h.match(/data-act="bondBuy82"/g)||[]).length===5&&!/undefined|NaN/.test(h),'у каждого из пяти выпусков две кнопки');
  if(process.env.V)s.bonds80.forEach(b=>{const Q=bondQuote82(s,b);console.log('   ',money(b.amt),b.r,'осталось',Q.n,'мес.; ставка',Q.y,'досрочно',Q.kc.toFixed(3),'рынок',Q.km.toFixed(3));});
  const Q=s.bonds80.map(b=>bondQuote82(s,b));CK(Q[1].km<0.9&&Q[1].km<Q[1].kc,'выпуск 1972 года под 4,8 % при ставке '+pct(Q[1].y,1)+' стоит на рынке меньше номинала: '+Math.round(Q[1].km*100)+' %');
  CK(Math.abs(Q[4].kc-1-0.14*bondLeft82(s.bonds80[4],mi(s))/120)<1e-3,'премия — купон на оставшуюся долю срока: '+pct(Q[4].kc-1,1));
  const c0=s.cash,k0=bondCoupon80(s),d0=bondDebt80(s),a=s.bonds80[2].amt,p=Q[2].call;CK(bondPay82(s,2,'call')===a&&Math.abs(c0-s.cash-p)<=1&&s.bonds80.length===4&&Math.abs(k0-bondCoupon80(s)-a*0.11/12)<1&&Math.abs(d0-bondDebt80(s)-a)<1,'досрочно: касса −'+money(p)+', купон −'+money(a*0.11/12)+' в месяц');
  s.cash=2e8;const b9=s.bonds80[3],n9=bondPay82(s,3,'buy');CK(n9>1.5e8&&n9<b9.amt+n9&&b9.amt>0&&s.cash>=0&&s.cash<1e6,'денег на весь выпуск нет — выкуплена часть: '+money(n9)+', осталось '+money(b9.amt));
  s.cash=1000;CK(bondPay82(s,3,'call')===0&&/не хватает кассы/.test(bondsList82HTML(s)),'пустая касса — кнопка с причиной');
  // ставки упали: выкуп не дороже досрочного погашения больше чем на 2 %
  {const b={amt:1e6,r:0.14,t:0,until:120};CK(bondMktK82(b,24,0.05)===bondCallK82(b,24)&&bondMktK82(b,24,0.2)<0.85&&Math.abs(bondMktK82(b,24,0.14)-1)<0.001&&bondMktK82(b,120,0.2)===1,'цена на рынке: при 20 % — '+bondMktK82(b,24,0.2).toFixed(3)+', при ставке купона — номинал, при 5 % — не выше цены погашения');}
  // нет дармовых денег: новый выпуск и выкуп своего старого под ту же ставку — в убыток
  {const y=bondRate80(s),b={amt:1e6,r:y,t:mi(s),until:mi(s)+120};CK(bondQuote82(s,b).km>1.015,'выпустить и тут же выкупить — в убыток: '+bondQuote82(s,b).km.toFixed(3));}
  // помощник
  {const q=migrate(__S.read('lamborghini-1980-04'));G=q;q.helper={on:1};q.loan=0;q.cash=3e9;const n=q.bonds80.length;bondTick80(q);CK(q.bonds80.length<n&&q.log.slice(-1)[0].text.indexOf('облигации')>0,'помощник без долга банку гасит дорогой выпуск: '+q.log.slice(-1)[0].text);}
  // соперники: деньги ищут и гасят (в 0.81 строка с выручкой фирмы попала в комментарий — выпусков не было)
  {const q=G=migrate(__S.read('lamborghini-1980-04'));const L=Object.values(q.firms).filter(F=>F.st==='ok'&&!F.mo&&!F.kf&&F.h12>1e6);L.forEach(F=>{F.cash=0;F.p12=1;F.py81=2;F.ld=0.8;F.prog=null;F.fin81t=null;F.bd81=[];F.bd81t=null;});const r={riv:[]};ffMonth81(q,r);
   const B=L.filter(F=>F.bd81&&F.bd81.length&&F.bd81[0].amt>0.02*F.h12);CK(B.length>L.length*0.5,'фирмы без денег под давлением выпускают облигации: '+B.length+' из '+L.length);
   B.forEach(F=>{F.cash=F.h12;F.bd81[0].r=0.24;F.bd81[0].t-=12;F.bd81[0].until-=12;});ffRepay82(q,r);CK(B.filter(F=>!F.bd81.length).length===B.length,'с полной кассой дорогие выпуски гасят досрочно');}
  console.log((bad?'ЕСТЬ ПРОВАЛЫ':'ВСЁ В ПОРЯДКЕ')+': ok '+ok+', провалов '+bad);if(bad)process.exitCode=1;
}`);
