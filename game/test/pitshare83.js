// 0.83 (83.16, 83.26, 83.27, 83.29, 83.30): прогноз расхода, план команды, доля пит-стопа, шины на круг, рука пилота, автопилот.   node game/test/pitshare83.js
require('./_sv83.js');require('./_race83.js');require('./harness.js')(`{${PRE83}${RPRE83}
  const lim={'indy-1968':.075,'indy-1985':.085,'daytona24-1969':.06,'itgp-1995':.095/* 0.89 (89.2): честный предел между чертами у боксов, в гонке 1995 года — 120 км/ч; гонка в два круга, замер 8,5 %; было .08 */,'monaco-1955':.05};
  // замер гонки одним зерном: остановки (L), состояние машин (st), прогноз расхода (pr), доля заезда на остановку (loss)
  const meas=(rc,sd)=>{RACE83(rc,{ai:1,seed:sd});const T=R.trk,L=[],st=new Map(),pr=[];R.keep83=1;
    GO83(520,t=>{let live=0;for(const c of R.cars){if(c.fin===null&&!c.dnf)live++;let s=st.get(c);if(!s)st.set(c,s={});if(c.pitRail&&!s.a){s.a=R.time;s.lap=c.lap;s.pr=c.prog;s.f=c.fuel;}if(!c.pitRail&&s.a){L.push({lap:s.lap,f:s.f,t:R.time-s.a,d:c.prog-s.pr,c});s.a=0;}
        if(R.fuT83&&!s.p&&!c.pitN&&c.prog>T.len*0.8){s.p={f:c.fuel,p:c.prog,e:fuelPer83(c)};}if(s.p&&!s.q&&!c.pitRail&&!c.pitN&&c.prog>s.p.p+T.len*0.7){s.q=1;const real=(s.p.f-c.fuel)/(c.prog-s.p.p);if(real>0)pr.push(s.p.e/real);}
        if(c.lap===1&&s.t1===undefined&&!c.punct)s.t1=c.tyre;}return live>0;});
    const F=R.cars.filter(c=>c.fin!==null),win=Math.min(...F.map(c=>c.fin)),v=T.raceLen/win,loss=md(L.map(x=>x.t-x.d/v))/win,by={};L.forEach(x=>by[x.lap]=(by[x.lap]||0)+1);return {T,L,st,pr,loss,by};},md=a=>a.slice().sort((x,y)=>x-y)[Math.floor(a.length/2)];
  for(const k in lim){const rc=RACES.find(r=>r.key===k)||RC83(k.split('-')[0],+k.split('-')[1]),M=meas(rc,7),{T,L,st,pr,by}=M;let loss=M.loss;
    console.log('  '+k+': потеря '+(loss*100).toFixed(1)+' %, заезды '+JSON.stringify(by)+', прогноз/дело '+(pr.length?md(pr).toFixed(2):'—')+', шины за круг '+Math.round(md([...st.values()].map(s=>s.t1).filter(x=>x!==undefined))));
    CK(L.length>=4,k+': остановки есть');if(T.cfg.laps>3)CK(Math.max(...Object.values(by))<=L.length*0.7,k+': поле заезжает на разных кругах');
    if(pr.length>3)CK(md(pr)>0.75&&md(pr)<1.25,k+': прогноз расхода сходится — '+md(pr).toFixed(2));CK(!R.cars.some(c=>/топлив/.test(c.dnf||'')),k+': без топлива не сошёл никто');
    const ty=[...st.values()].map(s=>s.t1).filter(x=>x!==undefined);CK(Math.max(...ty)<=72,k+': первый круг на своих шинах — до '+Math.round(Math.max(...ty))+' %');R=null;
    // 0.89: доля остановки от зерна к зерну гуляет на 2–3 пункта (очередь в боксах: в одном заезде на первом круге заезжают семеро, в другом — один;
    // «Индианаполис» 1985, восемь зёрен: 6,4–8,9 %, медиана 7,2). Спорный замер — по трём зёрнам, порог прежний
    let all=[loss];if(loss>lim[k]){for(const sd of [8,9]){all.push(meas(rc,sd).loss);R=null;}loss=md(all);}
    CK(loss<=lim[k],k+': потеря на остановку — '+(loss*100).toFixed(1)+' % заезда'+(all.length>1?' (медиана трёх зёрен: '+all.map(x=>(x*100).toFixed(1)).join(', ')+')':''));}
  // рука пилота
  {const T=(id,sk)=>pitMan83({drvId:id,drvName:id,sk});const D=DRIVERS.filter(d=>d.from<=1968&&d.to>=1968).sort((a,b)=>b.sk-a.sk),a=pitMan83({drvId:D[0].id,sk:D[0].sk}),z=pitMan83({drvId:D[D.length-1].id,sk:D[D.length-1].sk});CK(a.in>z.in&&a.dec>z.dec&&a.react<z.react&&a.miss<z.miss,D[0].n+' быстрее в боксах, чем '+D[D.length-1].n+': '+a.in+'/'+a.out+' против '+z.in+'/'+z.out);}
  CK(pitShown81(5)>=2&&pitShown81(180)<=6.5&&pitShown81(20)<pitShown81(60),'стоянка на экране 2–6 с, отношения сохраняются');
  END('pitshare83');}`);
