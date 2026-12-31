// 0.88 (88.3), замер, не набор: износ шин у игрока (за рулём автопилот) и у соперников — счёт 84.9 (по самому стёртому колесу) и сумма по четырём колёсам, смены колёс, средняя скорость.
// 88.3: справа — новый учёт (72b-tyres88.js): sum/norm, комплекты, поставленные колёса, остановки.
// KEYS=s81_loc_84_7733-1906,gpacf-1906 [SEED=3] [SK=0.97] node test/zamer88-tyres.js   · партия автора test/saves/ms-1906-05.txt
const T=__dirname+'/';
require(T+'_sv83.js');require(T+'_race83.js');global.__SV=require(T+'saves.js').read('ms-1906-05');
require(T+'harness.js')(`{${PRE83}${RPRE83}
const LD=()=>{G=migrate(JSON.parse(JSON.stringify(__SV)));jr84On();ser81Inject(G);G.pending=[];return G;};
LD();console.log('raceLog 1906:',G.raceLog.filter(r=>r.y>=1905).map(r=>[r.key,r.y,r.m,r.place,r.works||''].join('/')).join('  '));
console.log('car',JSON.stringify(G.racer.car).slice(0,400));
playerControl=(c,dt)=>aiControl(c,R.trk,dt);
const run=(k,ty,seed,sk)=>{SEED(seed*7);LD();const rc=raceByKey(k);if(!rc){console.log('нет гонки',k);return null;}const w='';delete G.raceDone[k];G.m=rc.m;
 RRS={key:k,works:w,prep:1,tyre:ty,gear:0,mode:'drive'};const md=racerRaceMd(G,rc);startRace({rc,mode:'drive',racer:1,entries:[{drv:'me',md,prep:RRS.prep,tyre:ty,gear:0,works:w}]});RRS=null;const me=R.me;if(sk)me.sk=sk;
 const A=new Map();R.cars.forEach(c=>A.set(c,{p:c.tw.slice(),sum:0,ch:0,t:0}));
 GO83(4*3600,()=>{for(const c of R.cars){const a=A.get(c);if(c.dnf||c.fin!==null)continue;for(let i=0;i<4;i++){const d=c.tw[i]-a.p[i];if(d>0)a.sum+=d;else if(d<-5)a.ch++;a.p[i]=c.tw[i];}a.t=R.t;}
   if(me.fin!==null||me.dnf||me.flat&&Math.abs(me.vx)<.5&&R.t>60)return false;});
 if(!R)return null;const L=R.tl84,ord=raceOrder(),pos=ord.indexOf(me)+1;
 const rows=R.cars.map(c=>{const a=A.get(c),n=wearNorm86(c);return {me:c===me,name:(c.drvName||c.label||'').slice(0,14),ty:c.tyreType,prog:Math.round(c.prog),v:(c.prog/Math.max(1,a.t)*3.6).toFixed(0),w86:(c.w86||0).toFixed(0),sum4:(a.sum/4).toFixed(0),ch:a.ch,rate:(c.tyreRate*1000).toFixed(3),wK:c.wearK.toFixed(2),r86:n>4?((c.w86||0)/n).toFixed(2):'-',r88:c.a88&&c.a88.norm>40?(c.a88.sum/c.a88.norm).toFixed(2):'-',sets:c.a88?(c.a88.sum/400).toFixed(2):'-',fit:c.a88?c.a88.fit:'-',st:c.a88?c.a88.stops:'-',rsum:n>4?(a.sum/4/n).toFixed(2):'-',dnf:c.dnf||'',kg:c.m};});
 const res=ord.map((c,i)=>({you:c===me,pos:i+1,dnf:c===me?me.dnf:''})),M=grade84(L,res,{pos,dnf:me.dnf},.8,G.racer),Tx=atLines84(L,{def:1,tyr:1});const out={k,len:Math.round(R.trk.raceLen),pos,dnf:me.dnf,tyr:M.tyr,wr:L.wr,wa:L.wa,hit:L.hit,T:Tx.join(' '),rows};R=null;return out;};
const keys=(process.env.KEYS||'').split(',').filter(Boolean);
for(const k of keys)for(const ty of ['hard','soft']){const r=run(k,ty,+(process.env.SEED||3),+(process.env.SK||0));if(!r)continue;console.log('\\n==',k,ty,'len',r.len,'место',r.pos,r.dnf||'','tyr',r.tyr&&r.tyr.toFixed(1),'wr',r.wr&&r.wr.toFixed(2),'wa',r.wa&&r.wa.toFixed(2),'hit',r.hit);console.log(r.T);
 for(const q of r.rows)console.log((q.me?'>':' ')+q.name.padEnd(15),q.ty.padEnd(5),'км',(q.prog/1000).toFixed(0).padStart(4),'ср',q.v.padStart(4),'max-счёт',q.w86.padStart(4),'сумма/4',q.sum4.padStart(4),'смен',q.ch,'rate',q.rate,'wK',q.wK,'r86',q.r86,'rsum',q.rsum,'| 88: sum/norm',q.r88,'компл',q.sets,'колёс',q.fit,'остан',q.st,q.kg,q.dnf);}
}`);
