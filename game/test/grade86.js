// 84.9: оценка езды — раздельный старт не «теряет места», шины меряются своей мерой. Партия автора ms-1903-08.
require('./_sv83.js');require('./_race83.js');global.__SV=require('./saves.js').read('ms-1903-08');
require('./harness.js')(`{${PRE83}${RPRE83}
const LD=()=>{G=migrate(JSON.parse(JSON.stringify(__SV)));jr84On();ser81Inject(G);G.pending=[];return G;};
{const a0=__SV.racer.at;LD();const a=G.racer.at,o=ATTR81_K.filter(k=>k!=='def'&&k!=='tyr');CK(a.def>=60&&a.tyr>=60&&o.every(k=>Math.abs(a[k]-a0[k])<.01),'старая партия: защита '+a0.def+' → '+a.def+', шины '+a0.tyr+' → '+a.tyr+', остальные те же');
 const b=JSON.parse(JSON.stringify(G));b.racer.at.def=30;const c=migrate(b);CK(c.racer.at.def===30,'второй раз не поднимает');CK(Math.abs(G.racer.sk-atAvg84(G.racer))<1e-6,'мастерство — среднее девяти');}
playerControl=(c,dt)=>aiControl(c,R.trk,dt);
const run=(k,ty,seed,bad)=>{SEED(seed*7);LD();const rc=raceByKey(k),w=(G.raceLog.find(r=>r.key===k)||{}).works||'';delete G.raceDone[k];G.m=rc.m;if(w)G.racer.team={n:w,c:'fr',sal:300,sh:.5,bonus:100,until:mi(G)+20,from:mi(G)-2};
 RRS={key:k,works:w,prep:w?aiPrep(rc):1,tyre:ty,gear:0,mode:'drive'};const md=racerRaceMd(G,rc);startRace({rc,mode:'drive',racer:1,entries:[{drv:'me',md,prep:RRS.prep,tyre:ty,gear:0,works:w}]});RRS=null;const me=R.me;me.sk=.97;if(bad)me.wearK*=1;
 GO83(900,()=>{if(bad&&!me.wait)me.tw=me.tw.map(v=>v+bad/30);if(me.fin!==null||me.dnf||me.flat&&Math.abs(me.vx)<.5&&R.t>60)return false;});if(!R||me.fin===null&&!me.dnf){R=null;return run(k,ty,seed+10,bad);}/* автопилот на месте игрока колесо сам не меняет: встал на ободе — другой заезд */const L=R.tl84,ord=raceOrder(),pos=ord.indexOf(me)+1,res=ord.map((c,i)=>({you:c===me,pos:i+1,dnf:c===me?me.dnf:''})),M=grade84(L,res,{pos,dnf:me.dnf},.8,G.racer),T=atLines84(L,{def:1,tyr:1});R=null;return {L,M,pos,dnf:me.dnf,T:T.join(' ')};};
const KS=G.raceLog.filter(r=>r.y===1903).map(r=>r.key);let n=0,badDef=0,wins=0,lowT=0,ovMax=0;const soft=[],hard=[];
for(const k of KS)for(const ty of ['soft','hard']){const r=run(k,ty,3);n++;if(r.pos===1&&!r.dnf){wins++;if(r.M.def<80)badDef++;if(r.M.tyr<50&&r.L.hit<2)lowT++;}(ty==='soft'?soft:hard).push(r.M.tyr);if(r.L.tm){if(r.pos<=3)ovMax=Math.max(ovMax,r.L.lo6);if(r.M.start!==undefined||r.M.end!==undefined)CK(false,k+': раздельный старт не меряет «Старт» и «Выносливость»');}}
CK(wins>=5&&badDef<=1,'победы: '+wins+' из '+n+'; защита ниже 80 — '+badDef);CK(lowT<=1,'победы без ударов, где шины ниже 50, — '+lowT);CK(ovMax<=4,'раздельный старт: обогнали не больше '+ovMax+' раз (было 7–21)');
const av=a=>a.filter(isFinite).reduce((p,q)=>p+q,0)/a.filter(isFinite).length;CK(Math.abs(av(soft)-av(hard))<10,'мягкие и жёсткие — одна мерка: '+av(soft).toFixed(0)+' и '+av(hard).toFixed(0));
{const a=run('ventoux-1903','soft',3),b=run('ventoux-1903','soft',3,.35);CK(b.M.tyr<a.M.tyr-8&&/шины стёрты сильнее|Шины: вы — /.test(b.T),'кто жжёт шины — теряет: '+Math.round(a.M.tyr)+' → '+Math.round(b.M.tyr)+' · '+b.T);}
END('grade86');}`);
