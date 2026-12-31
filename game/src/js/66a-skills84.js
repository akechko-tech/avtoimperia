/* ================= 0.84: СПОСОБНОСТИ ГОНЩИКА, ЧАСТНИК РАННИХ ЛЕТ, ДОВОДКА СВОЕЙ МАШИНЫ ================= */
// Слово автора 27 декабря: «способности гонщика динамичные и меняются в зависимости от вождения»; «в ранние годы пусть начинает не сразу
// с про команды, а частником на доступных трассах, как было и в истории, а в более поздние этапы — в младших чемпионатах».
/* ---------- девять способностей ---------- */
// Те же девять, что у всех пилотов игры (ATTR81, 43b7): игрок меряется с ними одной меркой. Мастерство — среднее девяти.
function atInit84(X){if(X.at)return X.at;const b=(X.sk||.6)*100,v=ATTR81_K.map(k=>(attr81Hash((X.name||'')+'|'+k)+attr81Hash((X.name||'')+k+'2')-1)*9),m=v.reduce((a,x)=>a+x,0)/9;
  X.at={};ATTR81_K.forEach((k,i)=>X.at[k]=+clamp(b+v[i]-m,20,96).toFixed(1));X.skAt=atAvg84(X);return X.at;}
function atAvg84(X){return ATTR81_K.reduce((a,k)=>a+X.at[k],0)/900;}
// мастерство могли сдвинуть старые правила (возраст, испытатель) — способности идут за ним
function atSync84(X){atInit84(X);const d=(X.sk-X.skAt)*100;if(Math.abs(d)>.005){ATTR81_K.forEach(k=>X.at[k]=clamp(X.at[k]+d,12,99));}X.skAt=X.sk=atAvg84(X);return X.at;}
function atMe84(){const s=G,X=s&&s.racer;if(!X||!X.name)return null;atInit84(X);const o=Object.assign({},X.at);o.ovr=Math.round(X.sk*100);o.avg=atAvg84(X)*100;return o;}
{const f0=carAttr81;carAttr81=function(c){if(c&&c.drvId==='me'&&G&&G.racer&&(G.mode==='racer'||G.team84)){const a=atMe84();if(a)return a;}return f0.apply(this,arguments);};}
// мастерство в этой гонке: вес способностей — по виду гонки и погоде
function skRace84(X,rc){atInit84(X);const W=ATTR81_W[rc&&rc.t]||ATTR81_W.circuit,w=rcWet81(rc);let a=0,n=0;for(const k in W){let v=X.at[k];if(k==='spd'||k==='brk')v=v*(1-w)+X.at.wet*w;a+=W[k]*v;n+=W[k];}return (a/n/100-atAvg84(X))*ATTR81_G*1.3;}
{const f0=eff84;eff84=function(X){const v=f0.apply(this,arguments);return RACE84&&X&&X.at?clamp(v+skRace84(X,RACE84),.45,1):v;};}
// шаг: к показанному в гонке; чем выше способность, тем труднее прибавить; теряется она быстрее, чем растёт у мастера
function atStep84(X,M,w){atSync84(X);const D={};ATTR81_K.forEach(k=>{if(M[k]===undefined||!isFinite(M[k]))return;const a=X.at[k];let d=(clamp(M[k],5,100)-a)*w;if(d>0&&a>65)d*=clamp((100-a)/35,.12,1);d=clamp(d,-3,4);X.at[k]=+clamp(a+d,12,99).toFixed(2);D[k]=X.at[k]-a;});
  X.skAt=X.sk=atAvg84(X);X.atD=D;return D;}
/* ---------- что показала езда: замер по ходу живого заезда ---------- */
// t — секунды на трассе; off — вне полотна; brk/lock — торможения и блокировки; hit — удары; ovt/lost — обгоны и потерянные места
function tel84(c,dt){const R0=R;if(!R0||R0.mode!=='drive'||!c||!c.player)return;let L=R0.tl84;const T=R0.trk,ord=raceOrder(),pos=ord.indexOf(c)+1;
  if(!L){L=R0.tl84={t:0,off:0,offN:0,brk:0,lock:0,hit:0,ovt:0,lost:0,p0:pos,p15:0,pos,wet:0,n:R0.cars.length,o0:0,h0:c.hit||0,sp:0,x:0};}
  if(R0.t<=0)return;L.t+=dt;L.wet+=(R0.wetK||0)*dt;if(R0.t<6)L.p0=L.p0||pos;
  if(!L.p15&&R0.t>=14)L.p15=pos;const out=Math.abs(c.lat)>T.W/2+.6&&!c.pitRail;if(out){L.off+=dt;if(!L.o0)L.offN++;L.o0=1.2;}else if(L.o0>0)L.o0-=dt;
  if(c.brk>.35&&c.vx>9){L.brk+=dt;if((c.gu||0)>1.02&&c.brk>.6)L.lock+=dt;}if((c.spinw||0)>.2)L.sp+=dt;
  if((c.dmg||0)>(L.d0||0)+1.5){L.hit++;}L.d0=c.dmg||0;
  if(L.p15&&pos!==L.pos){if(pos<L.pos)L.ovt+=L.pos-pos;else if(!(c.pitT>0||c.pitRail||c.stopT>0))L.lost+=pos-L.pos;}L.pos=pos;L.at=c.prog/Math.max(1,T.raceLen);
  if(!L.pm&&L.at>.6)L.pm=pos;L.ty=c.tyre||0;if((L.x+=dt)>2){L.x=0;const Q=R0.cars.filter(o=>o!==c&&!o.dnf);L.tyA=Q.length?Q.reduce((a,o)=>a+(o.tyre||0),0)/Q.length:0;}}
{const f0=raceTick;raceTick=function(dt){const r=f0.apply(this,arguments);try{if(R&&R.me&&G&&G.racer&&R.mode==='drive'&&!R.rc.dx&&!R.rc.rec)tel84(R.me,dt);}catch(e){errQuiet(e);}return r;};}
let TL84=null;
{const f0=finishRace;finishRace=function(){TL84=R&&R.tl84||null;return f0.apply(this,arguments);};}
// оценка езды: 0–100 по каждой способности; NaN — гонка о ней ничего не сказала
function grade84(L,res,me,E,X){const A=atInit84(X),n=Math.max(2,L.n),pos=me&&!me.dnf?me.pos:0,fin=res.filter(r=>!r.you&&!r.dnf).length,S=pos&&fin?res.filter(r=>!r.you&&!r.dnf&&r.pos>pos).length/fin:null,M={},km10=Math.max(.6,L.t/60),wet=L.t>0?L.wet/L.t:0;
  if(S!=null){const v=55+(S-.35)*55+(S-E)*25;if(wet>.35)M.wet=v-L.offN*3;else M.spd=v-L.offN*1.5;}
  if(L.p15&&L.p0)M.start=62+(L.p0-L.p15)/n*160+(L.p15===1?18:0);
  if(L.t>25){M.ovt=pos===1&&L.p15===1?NaN:45+Math.min(8,L.ovt)*9;M.def=88-L.lost*11;}
  if(L.brk>1.5)M.brk=94-L.lock/L.brk*110-L.offN/km10*14;
  if(L.t>25){M.tyr=70+((L.tyA||0)-(L.ty||0))*1.1-L.hit*6;M.exp=94-L.offN/km10*16-L.hit/km10*20-L.off/L.t*160;}
  if(L.t>70&&L.pm&&pos)M.end=64+(L.pm-pos)/n*150;if(me&&me.dnf){delete M.end;if(/авари|обрыв|сош/.test(String(me.dnf)))M.exp=20;}void A;return M;}
const ATN84={spd:'Скорость',start:'Старт',ovt:'Обгон',def:'Защита',brk:'Торможение',tyr:'Шины и машина',exp:'Опыт',wet:'Дождь',end:'Выносливость'};
function atLines84(L,D){const T=[],w=k=>`${ATN84[k]} ${D[k]>=0?'+':'−'}${Math.abs(D[k]).toFixed(1).replace('.',',')}`,K=Object.keys(D).filter(k=>Math.abs(D[k])>=.15).sort((a,b)=>Math.abs(D[b])-Math.abs(D[a]));
  if(K.length)T.push('Способности: '+K.slice(0,4).map(w).join(', ')+'.');if(L){const q=[];if(L.offN)q.push(`вылетов с дороги — ${L.offN}`);if(L.hit)q.push(`ударов — ${L.hit}`);if(L.ovt)q.push(`обгонов — ${L.ovt}`);if(L.p15&&L.p0&&L.p15<L.p0)q.push(`на старте отыграно мест — ${L.p0-L.p15}`);if(L.lock>1.2)q.push('колёса блокируются при торможении');if(q.length)T.push('Как вы ехали: '+q.join(', ')+'.');}return T;}
function learn84(s,rc,res,me,pos,mode){const X=s.racer,L=mode==='drive'?TL84:null;TL84=null;const E=X.E84==null?.5:X.E84,fin=res.filter(r=>!r.you&&!r.dnf),S=pos&&fin.length?fin.filter(r=>r.pos>pos).length/fin.length:null;let D;atSync84(X);
  if(L&&L.t>12)D=atStep84(X,grade84(L,res,me,E,X),.09+.1*clamp(L.at||0,0,1));
  else{// расчёт без руля: опыт гонки, но почерка пилота он не показывает
    const W=ATTR81_W[rc.t]||ATTR81_W.circuit,M={},w=rcWet81(rc);for(const k in W)M[k]=X.at[k]+(S==null?1:Math.max(-3,(S-E)*30+8))*(.6+W[k]*3);if(w>.35)M.wet=X.at.wet+9;D=atStep84(X,M,age84(s)<27?.21:.13);}
  X.raced=mi(s);return atLines84(L,D);}
// без гонок навык ржавеет; с годами уходит скорость и реакция, опыт растёт
function atMonth84(s){const X=s.racer;atSync84(X);const idle=mi(s)-(X.raced==null?mi(s)-1:X.raced),a=age84(s);if(idle>=4)ATTR81_K.forEach(k=>{if(k!=='exp')X.at[k]=Math.max(25,X.at[k]-.12);});
  if(a>=37&&s.m===0){const d=(a-36)*.22;['spd','start','brk','end','ovt'].forEach(k=>X.at[k]=Math.max(25,X.at[k]-d));}X.skAt=X.sk=atAvg84(X);}
/* ---------- оценка пилота до 1950 года — та же мера ---------- */
// ожидание — той же меркой, что и расчёт гонки: сила каждой машины на старте против вашей с пилотом такой оценки
function expectP84(s,rc,res,me){const X=s.racer,w=me&&me.works;let L=[];try{L=raceField(rc,s,1,['me']).map(e=>e.priv?privPerf(e,rc):e.pw||1);}catch(e){errQuiet(e);}if(!L.length)return .5;let v=.7;
  try{const t=w&&racerTeamByName(w,rc.y);v=t?Math.pow(t.str,1.6)*teamBoost(t,rc)*DIF().race*perfK81(.75,sk84(X.rate)):X.car?ownPerf84(s,rc,{md:X.car.md,prep:X.car.prod?1:2,pw:X.car.pw},sk84(X.rate)):.7;}catch(e){errQuiet(e);}
  return L.reduce((a,z)=>a+1/(1+Math.exp((z-v)/.05)),0)/L.length;}
function rateOld84(s,rc,res,me,pos){const X=s.racer;if(X.rate==null)X.rate=clamp(X.fame*.6+X.wins*.5,3,70);const E=X.E84=expectP84(s,rc,res,me),fin=res.filter(r=>!r.you&&!r.dnf),n=fin.length;if(!n||!me)return null;
  const r0=X.rate,d=me.dnf?(/авари|обрыв|сош/.test(String(me.dnf))?-1:0):(n<5?8:13)*(fin.filter(r=>r.pos>pos).length/n-E)+(pos===1?(rc.major?4:2):pos&&pos<=3?(rc.major?1.6:.7):0);const cap=rc.ser81==='loc_84'?30:100;X.rate=clamp(d>0&&r0>=cap?r0:Math.min(d>0?cap:100,r0+clamp(d,-5,8)),0,100);return {r0,E,n:res.length-1};}
{const f0=res84;res84=function(s,rc,res,me,pos,lines){const X=s.racer;X.E84=null;if(on84(s)&&deal84(s,rc)){try{X.E84=expect84(rc,s,deal84(s,rc));}catch(e){errQuiet(e);}}
  else{const R0=rateOld84(s,rc,res,me,pos);if(R0){const ex=Math.max(1,Math.round((1-R0.E)*R0.n)+1);lines.push(`Для этой машины ждали ${ex}-е место. Оценка пилота: ${Math.round(R0.r0)} → ${Math.round(X.rate)}.`);}}
  f0.apply(this,arguments);learn84(s,rc,res,me,pos,X.mode84||'sim').forEach(t=>lines.push(t));};}
{const f0=racerResults;racerResults=function(rc,res,mode){const X=G&&G.racer;if(X){X.mode84=mode;atSync84(X);X.skHold=X.sk;}return f0.apply(this,arguments);};}
/* ---------- ранние годы: частник на доступных трассах ---------- */
// Местные гонки: клубные дни и подъёмы на тех же настоящих дорогах, что и большие гонки этих лет. Календарь условный — об этом сказано на экране.
GEN84.loc_84={n:'Клубная гонка',names:[[1895,'Клубная гонка']],reg:'eu',cls:'open',kind:'circuit',nat:1,y0:1899,y1:1949,gen84:1,src:'условный календарь: клубные гонки на дорогах и трассах этих лет'};
const LREG84={us:['us'],uk:['uk','ie'],fr:['fr','be','ch','es','lu'],it:['it','ch','fr'],de:['de','at','cz','ch'],ru:['ru','de','at']};
function locSet84(c){return LREG84[c]||(COUNTRIES[c]&&COUNTRIES[c].new60?['fr','it','de']:['fr','de','it']);}
{const f0=jr84On;jr84On=function(){const was=JR84;f0.apply(this,arguments);if(was||!JR84)return;const id='loc_84',D=GEN84[id];SER81_DEF[id]=D;SIZE82[id]=[[1899,10]];SERMK82[id]=[[1899,'—']];
  const P=RACES.filter(r=>!r.ser81&&!r.match&&r.y>=1895&&r.y<1952&&['hill','sprint','oval','circuit','road'].includes(r.t)&&r.km<700).map(r=>({r,id:realIdOf(r),h:hostOf82(r)})).filter(o=>o.id);
  for(let y=1899;y<=1949;y++){if(y>=1942&&y<=1945)continue;['us','uk','fr','it','de'].forEach((h,hi)=>{if(h!=='us'&&(y>=1915&&y<=1918||y===1940||y===1941))return;const ok=o=>o.r.y<=y||['hill','road','sprint'].includes(o.r.t)&&o.r.y-y<=8;const seen=new Set(),reg=LREG84[h],near=P.filter(o=>o.h===h&&Math.abs(o.r.y-y)<=12&&ok(o)),far=P.filter(o=>o.h!==h&&reg.includes(o.h)&&Math.abs(o.r.y-y)<=12&&ok(o));
    const rnd=mulberry32(y*31+hi),L=near.concat(near.length<5?far:[]).map(o=>({o,k:rnd()+Math.abs(o.r.y-y)*.12+(o.r.t==='road'?.5:0)})).sort((a,b)=>a.k-b.k).map(z=>z.o).filter(o=>!seen.has(o.id)&&seen.add(o.id)).slice(0,5);
    L.forEach((o,i)=>{const r=o.r,i0=SER81_R.length,km=r.t==='hill'||r.t==='sprint'?r.km:Math.min(r.km,r.t==='oval'?80:120);SER81_R.push([id,y,[3,4,5,7,8][i],6+i*4,(r.y>y?'дорога «':'')+String(r.name).split(':')[0].replace(/\s*\d{4}$/,'')+(r.y>y?'»':''),'','',h,r.t,km,'','',0,0,0,o.id,0]);const k=id+'|'+y;(SER81_BY[k]=SER81_BY[k]||[]).push(i0);});});}};}
{const f0=ser81Race0;ser81Race0=function(r){const rc=f0.apply(this,arguments);if(r&&r[0]==='loc_84'&&rc){rc.t=r[8];rc.major=0;rc.hist=`Клубный день на трассе гонки «${r[4]}»: любители, механики и частники на подержанных машинах.`;}return rc;};}
function local84(rc,s){return rc.ser81!=='loc_84'||(()=>{const h=s.racer.nat,L=['us','uk','fr','it','de'].includes(h)?h:locSet84(h)[0];return rc.c===(['us','uk','fr','it','de'].includes(L)?L:'fr');})();}
{const f0=privRule;privRule=function(rc){return rc&&rc.ser81==='loc_84'?{n:6,k:'race',my:'all',txt:'Клубная гонка: едут любители на своих машинах, заводских команд нет.'}:f0.apply(this,arguments);};}
{const f0=racerPrivOk;racerPrivOk=function(rc){if(rc&&rc.ser81==='loc_84')return !G||!G.racer||local84(rc,G);return f0.apply(this,arguments);};}
{const f0=racerWorksIn;racerWorksIn=function(rc,s){return rc.ser81==='loc_84'?null:f0.apply(this,arguments);};}
{const f0=racerFee;racerFee=function(rc){const v=f0.apply(this,arguments);return rc.ser81==='loc_84'?Math.max(10,Math.round(v*.35/10)*10):v;};}
PRZ84.loc_84=.16;
{const f0=raceField;raceField=function(rc,s,nTeam){if(!rc||rc.ser81!=='loc_84')return f0.apply(this,arguments);
  const y=rc.y,h=rc.c,AM=AMATEUR[h]||AMATEUR.fr,T=RACE_TEAMS.filter(t=>t.from<=y&&t.to>=y-4),used=new Set(),n=Math.min(9,AM.length-1),r=mulberry32(hashStr(rc.key)),out=[];
  for(let i=0;i<n;i++){let nm='',q=0;do nm=AM[0]+' '+AM[1+Math.floor(r()*(AM.length-1))];while(used.has(nm)&&q++<30);used.add(nm);const t=T[Math.floor(r()*T.length)]||{n:'Частная машина'},prod=r()<.45;let md;try{md=prod?privProdCar(y,null,['middle','lux'].concat(y>=1910?['sport']:[])):aiCarMd(Math.max(1895,y-1-Math.floor(r()*3)),t.n);}catch(e){md=aiCarMd(Math.max(1895,y-3));}
    out.push({you:false,priv:1,name:prod?'Частник':brandShort(t.n),label:prod?'серийная машина':`${brandShort(t.n)}, подержанная`,drvName:nm,drvId:null,sk:.54+r()*.2,md,prep:1,tyre:'hard',gear:0,color:md.paint&&PAINTS.some(p=>p.id===md.paint)?md.paint:pick(PAINTS).id,pw:prod?1.25+r()*.3:.95+r()*.35,relK:.9,tc:h});}return out;};}
{const f0=fameK84;fameK84=function(s,rc){return rc&&rc.ser81==='loc_84'?.22:f0.apply(this,arguments);};}
{const f0=inject84;inject84=function(s){const X=s.racer;if(X&&s.y>=1899&&s.y<1950&&s.mode==='racer'&&X.disc!=='moto'){jr84On();s.reg81=s.reg81||{};(s.reg81[s.y]=s.reg81[s.y]||{}).loc_84=1;Object.keys(s.reg81).forEach(y=>{if(+y<s.y-1)delete s.reg81[y];});ser81Inject(s);}return f0.apply(this,arguments);};}
{const f0=migrate;migrate=function(){const s=f0.apply(this,arguments);try{if(s&&s.mode==='racer'&&s.racer){if(s.racer.rate==null)s.racer.rate=clamp((s.racer.fame||0)*.6+(s.racer.wins||0)*.5,3,70);atSync84(s.racer);}}catch(e){errQuiet(e);}return s;};}
// начало: испытателем и в команду зовут того, кто уже показал себя; герои истории — по своей истории
const PRO84={job:[4,13],team:[8,30]};   // стартов и оценка пилота
function pro84(s,k){const X=s.racer;return X.id!=='custom'||e84(s)||X.starts>=PRO84[k][0]&&(X.rate||0)>=PRO84[k][1];}
{const f0=racerJobOffer;racerJobOffer=function(s){return pro84(s,'job')?f0.apply(this,arguments):false;};}
{const f0=racerOffers;racerOffers=function(s){const X=s.racer;if(!e84(s)&&X.id==='custom'&&!s.pending.length&&!X.team&&!X.job&&X.fame<40&&pro84(s,'job')&&mi(s)-(X.jobT??-99)>=6&&Math.random()<.08){if(racerJobOffer(s))return;}return f0.apply(this,arguments);};}
{const f0=racerOfferTeam;racerOfferTeam=function(s){return pro84(s,'team')?f0.apply(this,arguments):null;};}
{const f0=racerNew;racerNew=function(){f0.apply(this,arguments);const s=G,X=s.racer;if(X.rate==null)X.rate=X.id==='custom'?4:12;atInit84(X);if(s.y<Y84)inject84(s);};}
{const f0=racerIntro;racerIntro=function(s){f0.apply(this,arguments);if(e84(s)||s.racer.id!=='custom')return;const e=s.pending[s.pending.length-1];if(e&&e.kicker==='Путь гонщика'){e.text=`Сначала — своя машина: подержанная гоночная прошлых лет или серийная спортивная. На ней вы частник: сами платите взнос, сами чините.\nНачните с клубных гонок у себя в стране и с подъёмов в гору — туда берут всех. Потом — открытые дорожные гонки, где рядом едут заводские машины.\nЗавод позовёт того, кто показал себя: нужно хотя бы четыре старта. Смотрят, чего вы добились на своей машине. Способности меняются от езды: чистое торможение, удачные старты и обгоны прибавляют, вылеты и удары отнимают.`;}};}
// днём частник чинит чужие машины — так жили Шевроле и Рикенбакер, пока их не позвали заводы; это кормит, пока нет жалованья
function dayPay84(s){const X=s.racer;return X.team||X.job||s.cash>racerLiving(s)*30?0:Math.round((racerLiving(s)*2+racerGarage(s))/5)*5;}
{const f0=racerStep;racerStep=function(s){const y0=s&&s.y,ok=s&&!s.over&&!s.pending.length&&s.racer;let day=0;if(ok&&s.mode==='racer'){day=dayPay84(s);s.cash+=day;}const r=f0.apply(this,arguments);if(ok&&s.racer.last)s.racer.last.day=day;try{if(ok&&s.racer&&s.mode==='racer'){atMonth84(s);if(s.y!==y0&&s.y<Y84)inject84(s);}}catch(e){console.warn('month84',e);}return r;};}
/* ---------- своя машина: доводка по узлам ---------- */
// Тот же язык, что у гоночного КБ фирмы (RKB_U80): узел, уровень, цена — доля цены машины, +20 % с каждым уровнем.
const GKB84=['e','g','c','k','w','b'],GKBM84=y=>y<1914?2:y<1934?3:4;
function gkbCost84(s,k){const C=s.racer.car,u=rkbUnit80(k),l=(C.u&&C.u[k])||0;return Math.max(20,Math.round((C.val0||C.val)*u.c*1.15*Math.pow(1.2,l)/10)*10);}
function gkbUp84(k){const s=G,X=s.racer,C=X&&X.car;if(!C||!GKB84.includes(k)||s.pending.length)return;C.u=C.u||{};C.val0=C.val0||C.val;const l=C.u[k]||0,c=gkbCost84(s,k);if(l>=GKBM84(s.y)||s.cash<c||mi(s)<=(X.gkbT==null?-1:X.gkbT)){toast(mi(s)<=(X.gkbT==null?-1:X.gkbT)?'Мастерская занята до следующего месяца':'Сейчас нельзя');return;}
  s.cash-=c;C.u[k]=l+1;C.val=Math.round(C.val+c*.4);X.gkbT=X.mech?mi(s)-1:mi(s);C.md=Object.assign({},C.md,{u84:Object.assign({},C.u)});addLog(`Доводка «${C.name}»: ${rkbUnit80(k).n.toLowerCase()} — уровень ${l+1}, ${money(c)}.`,'good');save();render();}
// 88.10: доводка — отдельной функцией: её же применяет поправка машин до 1927 года (70d-early87.js), иначе та пересчитывала мощность и вес заново и доводка пропадала
// 88.6: облегчение — доля сухой массы (без экипажа и топлива), с каждым уровнем меньше: первые дыры в раме сверлить легко, дальше — по граммам.
// Рама 1,5 / 1,0 / 0,6 / 0,4 %, кузов 1,0 / 0,7 / 0,4 / 0,3 %, коробка 0,4 / 0,3 / 0,2 / 0,1 %: два уровня — 4,9 %, четыре — 6,9 % сухой массы
// (было 1,4 % полной за все шесть узлов). Цена: облегчённые рама и кузов ломаются чуть чаще — +1,5 % и +1 % отказов за уровень.
const LITE88={c:[.015,.01,.006,.004],b:[.01,.007,.004,.003],g:[.004,.003,.002,.001]};
function lite88(u){let f=0;for(const k in LITE88){const l=Math.min(4,u[k]||0);for(let i=0;i<l;i++)f+=LITE88[k][i];}return f;}
function tune84(r,u,crew){const o=Object.assign({},r),P=(1+.03*(u.e||0))*(1+.008*(u.g||0)),dry=Math.max(0,r.kg-(crew===undefined?185:crew)),kgN=Math.round(r.kg-dry*lite88(u)),kg=kgN/r.kg,kd=1-.015*(u.b||0);
  o.P=r.P*P;o.kg=kgN;o.kd=r.kd*kd;if(r.hp)o.hp=r.hp*(1+.03*(u.e||0));if(r.grip)o.grip=r.grip*(1+.01*(u.c||0)+.015*(u.w||0));if(r.brk)o.brk=r.brk*(1+.04*(u.k||0));if(r.vmax)o.vmax=r.vmax*Math.cbrt(P/kd);if(r.acc)o.acc=r.acc*kg/P;if(r.hpKg)o.hpKg=o.hp/o.kg*1000;
  if(r.rel>0&&r.rel<1&&((u.c||0)||(u.b||0)))o.rel=clamp(1-(1-r.rel)*(1+.015*(u.c||0)+.01*(u.b||0)),.3,.995);return o;}
{const f0=carStats;carStats=function(md){const r=f0.apply(this,arguments),u=md&&md.u84;if(!u||!r)return r;return tune84(r,u,isMoto(md)?85:185);};}
// расчёт гонки на своей машине — по самой машине, как у всех частников
function ownPerf84(s,rc,me,sk){return privPerf({md:me.md,prep:me.prep,pw:me.pw,sk,drvName:''},rc);}
Object.assign(ACT,{gkbUp84:d=>gkbUp84(d.k)});
