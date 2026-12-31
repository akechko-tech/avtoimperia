// 0.88 (88.6), замер, не набор: во сколько раз растёт время круга (расчётный профиль автопилота etaProf82 — без случайностей) у машины на 17 % тяжелее средней по полю.
// «до» — только масса в разгоне и на подъёме (как было), «после» — ещё сцепление, тормоза по силе. По этому замеру выверены веса типа трассы в расчёте (MASS88.w).
// node test/zamer88-eta.js
const T=__dirname+'/';
require(T+'_sv83.js');require(T+'_race83.js');
require(T+'harness.js')(`{${PRE83}${RPRE83}
for(const key of (process.env.KEYS||'ventoux-1908,shelsley-1908,vanderbilt-1908,gpacf-1906,targa-1908,dieppe-1912,indy-1911,indy-1925,monaco-1934,ventoux-1934,bgp-1950,monaco-1962,itgp-1962,brgp-1976,indy-1965,sebring-1955,monaco-1988').split(',')){const rc=raceByKey(key);if(!rc){console.log(key,'нет');continue;}
 try{RACE83(rc,{seed:7});const c=R.cars.find(o=>!o.you&&o.cls!=='moto'),Tk=R.trk,n=Tk.n,m0=c.m,g0=c.grip/Math.pow(c.mK88||1,-MASS88.n),tr0=c.tyreRate;const eta=(K,full)=>{Tk.eta82={};c.m=m0*K;c.mK88=0;c.grip=g0;c.brkM88=1;if(full){carMass88(c,K);}const t=etaProf82(c,Tk)[n];c.tyreRate=tr0;return t;};
  const a=eta(1,1),b0=eta(1.17,0),b1=eta(1.17,1),tau=b1/a,w=(Math.pow(tau,1.79)-1)/.155;console.log(key.padEnd(18),rc.t.padEnd(10),'круг',a.toFixed(1),'с; +17 % массы: до ×'+(b0/a).toFixed(4),'после ×'+tau.toFixed(4),'тормоз K',c.brakeK.toFixed(2),'→ вес трассы',w.toFixed(2));R=null;}catch(e){console.log(key,'ошибка',String(e).slice(0,100));R=null;}}
}`);
