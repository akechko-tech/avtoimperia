// 0.88 (88.6), замер, не набор: темп поля и доля сходов по годам — «до» и «после» поправок на массу. Заезд без игрока-человека (все на автопилоте), 300 с гонки.
// ETA=1 node test/zamer88-pace.js — без случайностей: расчётный круг каждой машины поля с поправками и без них (несколько секунд).
// node test/zamer88-pace.js   · прежний код: SRC=<папка прежних src/js> node test/zamer88-pace.js   (около 4 минут)
const T=__dirname+'/';
require(T+'_sv83.js');require(T+'_race83.js');
require(T+'harness.js')(`{${PRE83}${RPRE83}
playerControl=(c,dt)=>aiControl(c,R.trk,dt);const out=[];
for(const [y,t] of [[1903,'road'],[1906,'circuit'],[1908,'road'],[1908,'hill'],[1912,'circuit'],[1914,'circuit'],[1922,'circuit'],[1927,'circuit'],[1934,'circuit'],[1938,'hill'],[1950,'circuit'],[1955,'endurance'],[1962,'circuit'],[1967,'circuit'],[1976,'circuit'],[1988,'circuit'],[1996,'circuit']]){
 const rc=RACES.find(r=>r.y===y&&r.t===t&&!r.match&&!r.dx&&!r.ser81)||RACES.find(r=>r.y===y&&r.t===t&&!r.match&&!r.dx);if(!rc){console.log(y,t,'нет гонки');continue;}
 try{RACE83(rc,{seed:7,ai:1});const C=R.cars.filter(c=>!c.you),T0={};let tt=0;
  if(process.env.ETA){/* без случайностей: расчётный круг каждой машины поля с поправками на массу и без них */const Tk=R.trk,Q=C.filter(c=>c.cls!=='moto'&&c.mK88),r=Q.map(c=>{Tk.eta82={};const a=etaProf82(c,Tk)[Tk.n],g=c.grip,b=c.brkM88;c.grip=g/Math.pow(c.mK88,-MASS88.n);c.brkM88=1;Tk.eta82={};const z=etaProf82(c,Tk)[Tk.n];c.grip=g;c.brkM88=b;return a/z;}),K=Q.map(c=>c.mK88);
   console.log([y,t,rc.key].join(' ').padEnd(34),'машин',String(Q.length).padStart(2),'масса к средней',Math.min(...K).toFixed(3)+'–'+Math.max(...K).toFixed(3),'круг поля с поправками / без: среднее ×'+(r.reduce((a,b)=>a+b,0)/r.length).toFixed(4),'от ×'+Math.min(...r).toFixed(4),'до ×'+Math.max(...r).toFixed(4));R=null;continue;}GO83(300,()=>{tt=R.t;});if(!R){console.log(y,t,rc.key,'гонка кончилась');continue;}
  const run=C.filter(c=>!c.dnf),v=run.map(c=>c.prog/Math.max(1,(c.fin!==null?c.fin:tt))*3.6).sort((a,b)=>a-b),mean=v.reduce((a,b)=>a+b,0)/v.length,ms=C.map(c=>c.m),w=C.map(c=>(c.tw[0]+c.tw[1]+c.tw[2]+c.tw[3])/4/Math.max(1,c.prog)*1000);
  console.log([y,t,rc.key].join(' ').padEnd(34),'машин',String(C.length).padStart(2),'сошло',C.length-run.length,'ср. темп',mean.toFixed(1),'медиана',v[v.length>>1].toFixed(1),'лучший',v[v.length-1].toFixed(1),'масса',Math.round(Math.min(...ms))+'–'+Math.round(Math.max(...ms)),'износ %/км',(w.reduce((a,b)=>a+b,0)/w.length).toFixed(3),'бензин',(C.reduce((a,c)=>a+(100-(c.fuel===undefined?100:c.fuel)),0)/C.length).toFixed(1));R=null;}catch(e){console.log(y,t,rc.key,'ошибка',String(e).slice(0,120));R=null;}}
}`);
