// 0.83 (83.45): проданный пилот — у соперника; одна мерка гонорара; «нанял — продал — перекупил» не даёт прибыли.   node game/test/drvsale83.js
require('./_sv83.js');require('./harness.js')(`{${PRE83}
  LOAD('lamborghini-1968-05');
  for(const y of [1910,1935,1965,1990]){LOAD('lamborghini-1968-05');const s=G;s.y=y;s.m=5;s.rdept=3;s.cash=1e7;s.rivDrv80={};s.drivers=[];s.drvS83={};
    const d=availDrivers(s).sort((a,b)=>b.sk-a.sk)[0];CK(!!d,y+': есть свободный пилот');if(!d)continue;s.cash-=driverFee(d,s);s.drivers.push(d.id);
    let n=0;for(let i=0;i<50;i++)if(drvOffer83(s))n++;CK(n===0,y+': о нанятом в этом сезоне предложений нет');
    s.drvS83[d.id]=y-1;CK(drvOffer83(s),y+': на следующий год — предложение');const D=s.rdeal80;CK(rbrands80(y).some(b=>b[0]===D.who),y+': покупатель гоняется в этом году — '+D.who);
    const yr=drvYear83(d,s);CK(D.price>=yr*0.7&&D.price<=yr*2.6,y+': цена '+money(D.price)+' при расходах за год '+money(yr));
    const ev=of82Ev(s,'drv');CK(/контракт на сезон/.test(ev.text)&&!/Гонорар — /.test(ev.text),y+': в окне — контракт и месячная плата отдельно');
    const p=D.price;rdealAct80(s,'ok');CK(!s.drivers.includes(d.id)&&!availDrivers(s).some(x=>x.id===d.id),y+': в свободных его нет');CK(!!rivDrv80(s,d.id),y+': едет за соперника');CK(rivBuyCost80(s,d)>=p*1.2,y+': вернуть дороже, чем продать');
    s.rdeal80=null;s.drivers=[d.id];s.drvS83[d.id]=y-1;delete s.rivDrv80[d.id];let k=0;for(let i=0;i<30;i++){s.rdeal80=null;if(drvOffer83(s))k++;}CK(k<=1,y+': предложений в год — не больше двух');}
  // сто случайных последовательностей в одном сезоне
  let best=-1e9;for(let q=0;q<100;q++){LOAD('lamborghini-1968-05');const s=G;SEED(q*77+5);s.rdept=3;s.cash=1e7;s.drivers=[];s.rivDrv80={};s.drvS83={};s.rdeal80=null;const c0=s.cash;let spent=0;
    for(let i=0;i<12;i++){const r=Math.random();if(r<0.4){const L=availDrivers(s);const d=L[Math.floor(Math.random()*L.length)];if(d&&teamSeats(s).free>0){s.cash-=driverFee(d,s);s.drivers.push(d.id);}}
      else if(r<0.7){if(drvOffer83(s))rdealAct80(s,'ok');}else{const id=Object.keys(s.rivDrv80)[0];if(id)rivBuy80(s,id);}s.pending=[];}best=Math.max(best,s.cash-c0);}
  CK(best<=0,'лучший итог из ста последовательностей: '+money(best));
  // прежняя партия: продан в этом сезоне — у покупателя
  {const s0=JSON.parse(SV83['lamborghini-1968-05']);const d=DRIVERS.find(x=>x.from<=s0.y&&x.to>=s0.y&&!(s0.drivers||[]).includes(x.id));s0.log.push({d:MONTHS[s0.m].slice(0,3)+' '+s0.y,text:d.n+' уходит в Lotus: отступные $671 800.',kind:'good'});G=migrate(s0);CK(!!rivDrv80(G,d.id),'старая партия: проданный — у Lotus');}
  END('drvsale83');}`);
