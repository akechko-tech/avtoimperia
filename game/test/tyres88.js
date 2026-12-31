// 88.3: «Шины и машина» — расход резины за гонку (сумма по четырём колёсам, смена не обнуляет), темп и число поставленных колёс. Партии автора ms-1906-05 и ms-1903-08.
require('./_sv83.js');require('./_race83.js');const SV=require('./saves.js');global.__S6=SV.read('ms-1906-05');global.__S3=SV.read('ms-1903-08');
require('./harness.js')(`{${PRE83}${RPRE83}
const LD=sv=>{G=migrate(JSON.parse(JSON.stringify(sv)));jr84On();ser81Inject(G);G.pending=[];return G;};
playerControl=(c,dt)=>aiControl(c,R.trk,dt);
const run=(sv,k,ty,seed,sk,bad,n)=>{SEED(seed*7);LD(sv);const rc=raceByKey(k);delete G.raceDone[k];G.m=rc.m;RRS={key:k,works:'',prep:1,tyre:ty,gear:0,mode:'drive'};const md=racerRaceMd(G,rc);startRace({rc,mode:'drive',racer:1,entries:[{drv:'me',md,prep:1,tyre:ty,gear:0,works:''}]});RRS=null;const me=R.me;me.sk=sk;if(bad)me.tq=me.tq.map(v=>v*(1+bad));/* искусственный перерасход: каждое колесо стирается на bad быстрее положенного */
 GO83(1200,()=>{if(me.fin!==null||me.dnf||me.flat&&Math.abs(me.vx)<.5&&R.t>60)return false;});
 if((!R||me.fin===null)&&(n||0)<3){R=null;return run(sv,k,ty,seed+10,sk,bad,(n||0)+1);}/* автопилот на месте игрока колесо у обочины сам не меняет и может сойти — другой заезд */
 const L=R.tl84,ord=raceOrder(),pos=ord.indexOf(me)+1,res=ord.map((c,i)=>({you:c===me,pos:i+1,dnf:c===me?me.dnf:''})),M=grade84(L,res,{pos,dnf:me.dnf},.8,G.racer),T=atLines84(L,{def:1,tyr:1}).join(' '),a=me.a88,tw=me.tw.slice(),w86=me.w86;R=null;return {L,M,pos,T,a,tw,w86,W:L.w88};};
const RS=[[__S6,'s81_loc_84_7733-1906'],[__S6,'gpacf-1906'],[__S3,'ventoux-1903'],[__S3,(LD(__S3),G.raceLog.filter(r=>r.y===1903&&r.key!=='ventoux-1903').map(r=>r.key).filter(k=>raceByKey(k))[0])]];
const soft=[],hard=[];let base=null;
for(const [sv,k] of RS){const g=[];let r97=null;for(const sk of [.6,.8,.97]){const r=run(sv,k,'hard',3,sk);g.push(r.M.tyr-(-Math.min(15,r.L.hit*5)));if(sk===.97)r97=r;
   CK(r.W&&r.W.r>.8&&r.W.r<1.25,k+', мастерство '+sk+': расход к положенному '+(r.W&&r.W.r.toFixed(2))+', соперники '+(r.W&&r.W.ra.toFixed(2))+', оценка '+r.M.tyr.toFixed(0)+', ударов '+r.L.hit);}
 CK(Math.max(...g)-Math.min(...g)<=6,k+': автопилот при мастерстве 0,6, 0,8 и 0,97 — оценка без ударов '+g.map(v=>v.toFixed(0)).join(', '));
 hard.push(r97.M.tyr+Math.min(15,r97.L.hit*5));const s=run(sv,k,'soft',3,.97);soft.push(s.M.tyr+Math.min(15,s.L.hit*5));if(!base&&k==='gpacf-1906')base=r97;
 // счёт — сумма по четырём колёсам и смена его не обнуляет
 CK(Math.abs(r97.a.sum-(r97.tw.reduce((p,q)=>p+q,0)))<.05||r97.a.fit>0,k+': без смены сумма равна износу четырёх колёс');if(r97.a.fit>0)CK(r97.a.sum>r97.tw.reduce((p,q)=>p+q,0)+20&&r97.a.stops>=1&&r97.a.stops<=r97.a.fit,k+': колёс поставлено '+r97.a.fit+', остановок '+r97.a.stops+', стёрто '+(r97.a.sum/400).toFixed(2)+' комплекта — больше, чем осталось на машине');
 CK(/Шины: вы — \\d+,\\d комплекта, остановок ради колёс — \\d+\\./.test(r97.T)&&!/шины стёрты/.test(r97.T),k+': строка числами — '+r97.T.replace(/^.*?(Шины: )/,'$1'));}
const av=a=>a.reduce((p,q)=>p+q,0)/a.length;CK(Math.abs(av(soft)-av(hard))<10,'мягкие и жёсткие — одна мерка: '+av(soft).toFixed(0)+' и '+av(hard).toFixed(0));
// перерасход +35 % — заметно ниже
{const a=run(__S3,'ventoux-1903','hard',3,.97),b=run(__S3,'ventoux-1903','hard',3,.97,.35);CK(b.W.r>a.W.r*1.25&&b.M.tyr+Math.min(15,b.L.hit*5)<a.M.tyr+Math.min(15,a.L.hit*5)-8,'перерасход +35 %: '+a.M.tyr.toFixed(0)+' → '+b.M.tyr.toFixed(0)+' (расход '+a.W.r.toFixed(2)+' → '+b.W.r.toFixed(2)+')');}
// темп учтён: быстрый круг не считается перерасходом — «положенное» растёт со скоростью и загрузкой шины
{const r=run(__S6,'s81_loc_84_7733-1906','hard',3,.97);CK(r.W.vK>1.1&&r.W.r<r.W.ra*1.1,'темп выше на '+Math.round((r.W.vK-1)*100)+' %, расход к положенному '+r.W.r.toFixed(2)+' против '+r.W.ra.toFixed(2)+' у соперников; прежний счёт — '+(r.L.wr/r.L.wa).toFixed(2));CK(/Ваш темп выше на \\d+ %\\./.test(r.T),'темп — в строке');}
// один комплект при поле на двух; удары — не больше −15; на ободе — без надбавки
{const L=JSON.parse(JSON.stringify(base.L)),W=L.w88;Object.assign(W,{fit:0,stops:0,fitA:4,stopsA:1,r:W.ra*1.02,rim:0,fin:true});L.hit=0;const g=tyrGrade88(L);CK(g>=80,'один комплект, пусть и убитый, при поле на двух: '+g.toFixed(0));
 W.fitA=12;CK(Math.abs(tyrGrade88(L)-(g+10))<1e-6,'надбавка — не больше +20');W.fitA=4;W.rim=1;CK(Math.abs(tyrGrade88(L)-(g-10))<1e-6,'доехал на ободе — без надбавки');W.rim=0;
 L.hit=5;const h=tyrGrade88(L);CK(Math.abs(h-(g-15))<1e-6&&h>=50,'пять ударов — −15, не −25: '+h.toFixed(0));CK(tyreLines88(L).some(t=>/^Удары — 5: −15 /.test(t)),'удары — отдельной строкой');
 W.fitA=0;W.r=W.ra;L.hit=5;CK(tyrGrade88(L)>=50,'победа с пятью ударами — не ниже 50: '+tyrGrade88(L).toFixed(0));
 W.n=2;W.r=1;L.hit=0;CK(Math.abs(tyrGrade88(L)-72)<1e-6,'соперников меньше трёх — опора на калибровку автопилота');}
// расчёт без руля прежний: оценка шин берётся только из заезда
{LD(__S6);const X=G.racer,t0=X.at.tyr;CK(grade84({t:40,n:8,hit:0,brk:0,ty:10,tyA:10,p15:0,p0:0,off:0,offN:0,wet:0,lock:0},[],{pos:1},.5,X).tyr===70,'без нового учёта — прежняя формула');}
END('tyres88');}`);
