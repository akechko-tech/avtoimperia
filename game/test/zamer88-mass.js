// 0.88 (88.6), замер, не набор: что даёт масса в живом заезде и в расчёте.
// 1908 год — «MSM 20» и «MSL 16» из партии автора (test/saves/duryea-1908-10.txt) и «MSM 20» с балластом +212 и +400 кг; другие годы — эталон года и он же +17 % массы.
// Износ шин, проколы и поломки у своей машины выключены (WEAR=1 — износ включён, смотреть столбец wear4), за рулём автопилот.
// [KEY=vanderbilt-1908] [SEEDS=5,8,11,14] node test/zamer88-mass.js   (около 3 минут; прежний код — SRC=<папка прежних src/js>)
const T=__dirname+'/';
require(T+'_sv83.js');require(T+'_race83.js');
require(T+'harness.js')(`{${PRE83}${RPRE83}
{const f0=carBase;carBase=function(md){const r=f0.apply(this,arguments);if(md&&md.__dk){r.kg+=md.__dk;r.hpKg=r.hp/r.kg*1000;}return r;};}
playerControl=(c,dt)=>aiControl(c,R.trk,dt);
const run=(name,dk,seed,key)=>{SEED(seed*7);const s=LOAD('duryea-1908-10');const rc=raceByKey(key);s.y=rc.y;s.m=rc.m;delete s.raceDone[rc.key];let md;if(rc.y===1908)md=Object.assign({},s.models.find(m=>m.name===name),{__dk:dk});else{const a=aiCarMd(rc.y,rc);md=Object.assign({},s.models[0],{name:'эталон '+rc.y,__dk:dk});['e','g','c','k','w','b','t'].forEach(k=>{if(a[k])md[k]=a[k];});}
 const st=carStats(md,2,rc.y);startRace({rc,mode:'drive',entries:[{drv:'me',md,prep:2,tyre:'hard',gear:0}]});const me=R.me;me.sk=.9;if(!process.env.WEAR)me.tyreRate=0;me.punctRate=0;me.rel=.9999;let sum=0,p=me.tw.slice(),ch=0,vmaxSeen=0;const f0=me.fuel;
 const bd=(()=>{const mu=me.grip;return brakeReal(me,mu,.9);})();
 GO83(3*3600,()=>{for(let i=0;i<4;i++){const d=me.tw[i]-p[i];if(d>0)sum+=d;else if(d<-5)ch++;p[i]=me.tw[i];}vmaxSeen=Math.max(vmaxSeen,me.vx);if(me.fin!==null||me.dnf||me.flat&&Math.abs(me.vx)<.5&&R.t>60)return false;});
 const o={name:md.name,dk,kg:st.kg,K:(me.mK88||1).toFixed(3),rank:rankOf(md,2,rc.y,rc.t).toFixed(2),rank0:rankOf(md,2,rc.y).toFixed(2),t:+R.t.toFixed(1),v:(me.prog/R.t*3.6).toFixed(1),fin:me.fin!==null,dnf:me.dnf||'',wear4:(sum/4).toFixed(1),ch,fuel:f0!==undefined&&me.fuel!==undefined?(f0-me.fuel).toFixed(1):'',brk:bd.toFixed(2),vtop:(vmaxSeen*3.6).toFixed(0),pos:raceOrder().indexOf(me)+1,n:R.cars.length};R=null;return o;};
const key=process.env.KEY||'vanderbilt-1908',rc0=raceByKey(key),SD=(process.env.SEEDS||'5,8,11,14').split(',').map(Number);if(!rc0){console.log('нет гонки',key);}else{
const base=rc0.y===1908?0:Math.round(carStats(aiCarMd(rc0.y,rc0),2,rc0.y).kg*.17),L=rc0.y===1908?[['MSM 20',0],['MSL 16',0],['MSM 20',212],['MSM 20',400]]:[['',0],['',base]];let t0=0;
for(const [n,dk] of L){const A=SD.map(sd=>run(n,dk,sd,key)),F=A.filter(o=>o.fin).map(o=>o.t).sort((a,b)=>a-b),med=F.length?F[F.length>>1]:NaN;if(!t0)t0=med;const o=A[0];
 console.log(key,(o.name+(dk?' +'+dk+' кг':'')).padEnd(20),'кг',o.kg,'K',o.K,'сила',o.rank,'(без трассы '+o.rank0+')','время: медиана',med.toFixed(1),'×'+(med/t0).toFixed(3),'все',A.map(o=>o.fin?o.t:o.dnf||'—').join(' '),'износ',A.map(o=>o.wear4).join(' '),'бензин',A.map(o=>o.fuel).join(' '),'тормоз м/с²',o.brk);}}
}`);
