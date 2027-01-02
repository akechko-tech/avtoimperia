// 0.89 (89.7), замер, не набор: таблицы ТЗ — машины автора MSM 20 и MSL 16 (партия duryea-1908-10, год 1909): числа заявки, сила в расчёте и одиночный заезд
// (автопилот, без износа и поломок, лучшее из четырёх зёрен) на четырёх трассах. Третья машина — MSM 20 с коробкой MSL 16.
// прежний код: SRC=<папка прежних src/js> node test/zamer89-solo.js   · N=1 — одно зерно (быстро)
const T=__dirname+'/';
require(T+'_sv83.js');require(T+'_race83.js');global.__E=process.env;
require(T+'harness.js')(`{${PRE83}${RPRE83}
LOAD('duryea-1908-10');const s=G;s.y=1909;s.m=1;playerControl=(c,dt)=>aiControl(c,R.trk,dt);
const A=s.models.find(m=>/MSM 20/.test(m.name)),B=s.models.find(m=>/MSL 16/.test(m.name)),C=Object.assign(JSON.parse(JSON.stringify(A)),{g:B.g,name:'MSM 20 с коробкой MSL 16',id:A.id+900});s.models.push(C);
const L=[A,B,C],n1=v=>v.toFixed(1);
console.log('машина | коробка | передач в заезде | кг | км/ч | 0–60 | 60–100 | сила: дорога, кольцо, подъём, ралли, спринт');
const RK=['road','circuit','hill','rally','sprint'];
for(const m of L){const st=carStats(m,2,1909),a2=acc2Of88(st);console.log([m.name,parts(m).g.name+' КПД '+parts(m).g.eff,typeof gearsOf89==='function'?gearsOf89(m,1909):'—',st.kg,n1(st.vmax*3.6),n1(st.acc),a2?n1(a2.t):'—',RK.map(t=>n1(rankOf(m,2,1909,t))).join(' ')].join(' | '));}
const KEYS=(__E.K||'ormond-1909,santamonica-1909,glidden-1909,vanderbilt-1908').split(','),SD=__E.N?[7]:[7,8,9,10];
console.log('\\nодиночный заезд, с: '+L.map(m=>m.name).join(' / '));
for(const k of KEYS){const rc=RACES.find(r=>r.key===k);if(!rc){console.log(k,'нет гонки');continue;}const row=[];let inf='';for(const m of L){let best=1e9,gm=0,mk=0;for(const sd of SD){SEED(sd);G.y=1909;G.m=rc.m||5;G.raceDone={};
   try{startRace({rc:Object.assign({},rc,{y:1909}),mode:'drive',entries:[{drv:'me',car:m.id,md:m,prep:2,tyre:'hard',gear:0}]});}catch(e){console.log(k,String(e).slice(0,120));break;}
   const c=R.me,Tk=R.trk;inf=Tk.cfg.terr+' '+n1(Tk.raceLen/1000)+' км';mk=c.mK88||0;gm=c.gr.length;R.cars=[c];c.fuelRate=0;c.tyreRate=0;c.rel=1;c.relT=0;c.wait=0;R.hz0=0;R.inc82=1;let fr=0,t0=null;
   while(R&&!R.done&&fr<30*1500){fr++;R.time+=1/30;R.t+=1/30;delete R.endT;c.stopT=0;R.wetK=0;playerControl(c,1/30);raceTick(1/30);if(!R)break;if(t0===null&&c.vx>.5)t0=R.time;if(c.fin!==null||c.dnf)break;}
   if(R&&c.fin!==null&&!c.dnf)best=Math.min(best,c.fin-(t0||0));R=null;}
  row.push(n1(best)+' (масса ×'+mk.toFixed(3)+', '+gm+' пер.)');}
 console.log([k,inf].concat(row).join(' | '));}
}`);
