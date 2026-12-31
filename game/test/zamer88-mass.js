// 0.88 (88.6), замер, не набор: что даёт масса в живом заезде — «MSM 20» и «MSL 16» из партии автора (test/saves/duryea-1908-10.txt) и «MSM 20» с балластом +212 и +400 кг.
// Износ шин, проколы и поломки у своей машины выключены, за рулём автопилот. [KEY=vanderbilt-1908] node test/zamer88-mass.js   (около 3 минут)
const T=__dirname+'/';
require(T+'_sv83.js');require(T+'_race83.js');
require(T+'harness.js')(`{${PRE83}${RPRE83}
{const f0=carBase;carBase=function(md){const r=f0.apply(this,arguments);if(md&&md.__dk){r.kg+=md.__dk;r.hpKg=r.hp/r.kg*1000;}return r;};}
playerControl=(c,dt)=>aiControl(c,R.trk,dt);
const run=(name,dk,seed,key)=>{SEED(seed*7);const s=LOAD('duryea-1908-10');const rc=raceByKey(key);s.m=rc.m;delete s.raceDone[rc.key];const md=Object.assign({},s.models.find(m=>m.name===name),{__dk:dk});
 const st=carStats(md,2,1908);startRace({rc,mode:'drive',entries:[{drv:'me',md,prep:2,tyre:'hard',gear:0}]});const me=R.me;me.sk=.9;me.tyreRate=0;me.punctRate=0;me.rel=.9999;let sum=0,p=me.tw.slice(),ch=0,brkD=0,vmaxSeen=0;
 GO83(3*3600,()=>{for(let i=0;i<4;i++){const d=me.tw[i]-p[i];if(d>0)sum+=d;else if(d<-5)ch++;p[i]=me.tw[i];}vmaxSeen=Math.max(vmaxSeen,me.vx);if(me.fin!==null||me.dnf||me.flat&&Math.abs(me.vx)<.5&&R.t>60)return false;});
 const o={name,dk,kg:st.kg,rank:rankOf(md,2,1908).toFixed(2),len:Math.round(R.trk.raceLen),prog:Math.round(me.prog),t:R.t.toFixed(1),v:(me.prog/R.t*3.6).toFixed(1),fin:me.fin!==null,dnf:me.dnf||'',wear4:(sum/4).toFixed(0),ch,fuel:me.fuel!==undefined?me.fuel.toFixed(0):'',vtop:(vmaxSeen*3.6).toFixed(0),pos:raceOrder().indexOf(me)+1,n:R.cars.length};R=null;return o;};
const key=process.env.KEY||'vanderbilt-1908';
for(const [n,dk] of [['MSM 20',0],['MSL 16',0],['MSM 20',212],['MSM 20',400]])for(const sd of [5,8,11,14]){const o=run(n,dk,sd,key);console.log(JSON.stringify(o));}
}`);
