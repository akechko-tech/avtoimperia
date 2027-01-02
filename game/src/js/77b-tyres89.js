/* ================= 0.89: ВИДЫ ШИН — СРЕДНИЕ, С ШИПАМИ, ДОЖДЕВЫЕ, ПРОМЕЖУТОЧНЫЕ (ТЗ 89.12) =================
   Было: два вида — мягкие и жёсткие; дождь отнимал сцепление у всех одинаково; соперники брали вид наугад и в боксах ставили тот же.
   Стало:
   • средние — во все годы; с шипами (заклёпки «антискользящих» Michelin) — 1905–1919; дождевые — с 1963 года (Dunlop); промежуточные —
     с 1970-го; слики на кольцах — с 1971-го. На овалах и в сериях, где в дождь не ездят, погодных нет. Ключи soft и hard — прежние.
   • у каждого вида — сцепление на сухом (g), его доля на мокром (ty89Wet), расход (w) и поправка расхода на сухом и мокром (ty89Wear);
   • вода на дороге (h, 0…1) — не только «мокро»: после дождя дорога сырая, но без луж — время промежуточных; слик в луже всплывает;
   • в заявке — прогноз в три ступени; он иногда ошибается, раньше — чаще. Совет инженера и выбор соперников — по прогнозу, а не по правде;
   • в боксах вид можно сменить; соперники и свои пилоты решают той же меркой (tyWant89), что и совет игроку;
   • расчёт без заезда: неверный вид шин — потеря силы (tyCalc89), верный — прежний расчёт.
   Числа подобраны замером времени круга (test/tyres89.js) к таблице ТЗ: сухая дорога — промежуточные +1–2 %, дождевые +4–6 %; сырая — сухие и
   дождевые +2–3 %; мокрая — шина с протектором +6–8 %, слик +12 % и больше, промежуточные +3–4 %.
   Темп поля на сухом прежний: средние — ровно между мягкими и жёсткими (1,07 и 0,96), а у тех, кто ехал всегда на одном виде (частники на
   серийных — жёсткие, мотоциклы — мягкие), новое разнообразие уравнено сцеплением (gk89). */
const TY89={
  soft:{n:'Мягкие',m:'мягкие',s:'цепко держат, быстро стираются',g:1.07,w:1.25,c:'#d8503f'},
  mid:{n:'Средние',m:'средние',s:'на всё: и держат, и живут',g:1.015,w:1.0,c:'#e3bf4a'},
  hard:{n:'Жёсткие',m:'жёсткие',s:'живут дольше, чаще скользят',g:.96,w:.8,c:'#e9e9e4'},
  stud:{n:'С шипами',m:'с шипами',s:'для грязи, снега и мокрого; прокол реже',g:.965,w:.9,y0:1905,y1:1919,p:.65,kg:14,c:'#a9b0b8'},
  inter:{n:'Промежуточные',m:'промежуточные',s:'для сырой дороги',g:.975,w:1,y0:1970,c:'#56b06a'},
  rain:{n:'Дождевые',m:'дождевые',s:'для дождя; на сухом быстро стираются',g:.9,w:1,y0:1963,c:'#4f8fd8'}};
const TY89_K=Object.keys(TY89),TY89_DRY=['soft','mid','hard'];
function tyG89(k){return (TY89[k]||TY89.hard).g;}
function tyW89(k){return (TY89[k]||TY89.hard).w;}
function tyPhr89(k){return k==='stud'?'шины с шипами':`${tyName89(k)} шины`;}
function tyName89(k){return (TY89[k]||TY89.hard).m;}
function tyWeather89(k){return !!TY89[k]&&!TY89_DRY.includes(k);}
// классы с пределом сцепления (серийные, туринги, GT): разница видов вдвое меньше — как было (мягкие 1,03, жёсткие 0,98); у погодных — полная
function tyCap89(k){const q=tyG89(k)/1.015;return 1.005*(tyWeather89(k)?q:1+(q-1)*.46);}
function tyW0_89(k){return tyWeather89(k)?tyG89(k)/1.015:1;}
// где в дождь не ездят: овалы, дощатые треки, NASCAR
function ty89NoWet(rc){return !rc||rc.t==='oval'||rc.track==='board'||rc.cls81==='stock'||rc.ser81==='nascar';}
function tyList89(rc){const y=rc?rc.y:1950,no=ty89NoWet(rc);return TY89_K.filter(k=>y>=(TY89[k].y0||0)&&y<=(TY89[k].y1||9999)&&!(no&&tyWeather89(k)));}
/* ---------- сцепление вида на мокром, относительно своего же на сухом ---------- */
const TY89_LOOSE=/^(dirt|mount|mud|sand|beach|salt|snow|gravel82|verge|grass|field|forest|rock|dune|mudhole)$/,TY89_SLIP=/^(mud|snow|mudhole)$/;
// вода на дороге: wet — насколько мокра дорога (R.wetK), rain — сила дождя (R.rainK)
function ty89Water(wet,rain){return clamp((wet||0)*(.35+.65*clamp(((rain||0)-.2)/.5,0,1)),0,1);}
// гладкие шины («слик») — кольца с 1971 года, мотоциклы — с 1974-го; на дорогах и ралли протектор остаётся. «Формула-1» с 1998 года — с канавками
function ty89Slick(rc,moto){return !!rc&&rc.y>=(moto?1974:1971)&&['circuit','oval','endurance'].includes(rc.t);}
function ty89Groove(rc){return !!rc&&rc.y>=1998&&rc.y<=2008&&(rc.ser81==='f1'||typeof GP_IDS!=='undefined'&&GP_IDS.includes&&GP_IDS.includes(rc.id));}
function ty89Wet(k,y,h,surf,slick){const L=TY89_LOOSE.test(surf||'');
  if(ty89Old(y,surf,TY89_EARTH))return k==='stud'?TYMUD89.stud:1;   // грунт до 1919 года: сцепление — поровну, разница — ходом (ty89Pull)
  if(k==='stud'){const f=1+.1*h;return TY89_SLIP.test(surf||'')?Math.max(f,1.14):f;}
  if(k==='inter')return 1-.025*h;
  if(k==='rain')return 1+.16*Math.pow(h,2.2);
  const d=slick?{soft:.32,mid:.27,hard:.28}:y>=1963?{soft:.2,mid:.165,hard:.175}:y>=1905&&y<=1919?{soft:.11,mid:.08,hard:.09}:null;if(!d)return 1;
  return 1-(d[k]||0)*(slick?Math.pow(h,.75):h)*(L?.35:1);}
// расход: дождевые и промежуточные на сухом горят, на мокром живут
function ty89Wear(k,h,surf){if(k!=='inter'&&k!=='rain')return 1;const a=k==='rain'?3:1.8,b=k==='rain'?.85:.9,v=a+(b-a)*Math.min(1,h*1.6);return TY89_LOOSE.test(surf||'')?1+(v-1)*.5:v;}
const TPACE89=.35,TPULL89=.3;   // время круга ~ сцепление^−0,35 и ~ доля мощности^−0,3 (замер test/tyres89.js)
function ty89Pace(k,y,h,surf,slick){return Math.pow(tyG89(k)*ty89Wet(k,y,h,surf,slick),TPACE89)*Math.pow(ty89Pull(k,y,h,surf),TPULL89);}
/* ---------- грунтовая дорога до 1919 года: дождь и шины — ходом, а не сцеплением ---------- */
// Проверка 2 января, «Вандербильт» 1909 и 1906. После поправки на дорогу (77c-pace89.js) сцепление уже занижено, и мокрый грунт (ещё ×0,74) отнимал
// в заезде 15–30 % времени круга, шины с шипами давали там 5 %; расчёт круга (etaProf82) при этом не видел ни дождя, ни вида шин вовсе — по нему
// машина три четверти круга идёт на наибольшей скорости. Цель: мокрый грунт — шипы лучшие, средние +1,5–3 %; сухой — шипы +1–1,5 %; дождь — +3–6 %.
// Потеря сцепления бьёт по трассам неровно (в 1906 году — втрое сильнее, чем в 1909-м), потеря хода — ровно. Поэтому на грунте тех лет:
// 1) узкая высокая шина прорезает грязь до твёрдого — мокрая дорога сцепления у неё не отнимает (ty89Cut снимает поправку мокрой дороги);
//    шина с шипами на грунте держит не хуже гладкой (ty89Wet), хуже — на твёрдом: булыжник, щебень, кирпич;
// 2) зато колёса вязнут и проскальзывают: до дороги доходит не вся мощность (ty89Pull) — падают наибольшая скорость и разгон. Гладкая шина
//    теряет больше, с шипами — меньше; на сухой дороге шипы катятся тяжелее гладких. То же — в расчёте круга и в расчёте без заезда.
const TYMUD89={a:.10,b:.04,c:.035,stud:1.052},TY89_EARTH=/^(dirt|mount)$/,TY89_MUD=/^(dirt|mount|mud)$/;
function ty89Old(y,surf,re){return y<=1919&&re.test(surf||'');}
function ty89Cut(y,w,surf){if(!(w>0)||!ty89Old(y,surf,TY89_EARTH))return 1;const S=SURF[surf];return S&&S.wet<1?1/(1+(S.wet-1)*w):1;}
// доля мощности, которая доходит до дороги
function ty89Pull(k,y,h,surf){if(!(y<=1919))return 1;const s=surf||'';let q=1;if(h>0&&TY89_MUD.test(s))q-=(k==='stud'?TYMUD89.b:TYMUD89.a)*h;if(k==='stud'&&!TY89_SLIP.test(s))q-=TYMUD89.c*(1-h);return q;}
// наибольшая скорость в долях прежней: мощности — доля pk, сопротивление качению — в rk раз (мокрый грунт, SURF.wc)
function ty89Vk(c,pk,rk){if(!(c.P>0)||!(c.vtop>3))return 1;const R0=c.crr*c.m*GRAV*rk,P=c.P*pk;let v=c.vtop;for(let i=0;i<4;i++){const f=c.kd*v*v*v+R0*v-P,df=3*c.kd*v*v+R0;v=Math.max(3,v-f/df);}return Math.min(1,v/c.vtop);}
{const f0=carStep;carStep=function(c){const q=c.pk89;if(!(q<1))return f0.apply(this,arguments);const P0=c.P;c.P=P0*q;try{return f0.apply(this,arguments);}finally{c.P=P0;}};}
/* ---------- погода гонки заранее: тот же план, что в заезде, и прогноз — то, что о ней говорят ---------- */
const TY89_WX=new Map(),TY89_FCE=[[1900,.34],[1949,.3],[1965,.2],[1979,.17],[1985,.1],[2000,.07]];   // доля ошибок прогноза по годам
function ty89WetRun(P,D){const n=60,dt=D/n,h=[];let i=0,rain=P[0][2],wet=rain>.2?.85:0;for(let k=0;k<n;k++){const p=k/n;while(i+1<P.length&&p>=P[i+1][0])i++;rain+=clamp(P[i][2]-rain,-dt/9,dt/9);wet=rain>.05?Math.min(1,wet+dt*rain/16):Math.max(0,wet-dt/(P[i][1]==='clear'?45:80));h.push(ty89Water(wet,rain));}return h;}
function tyWx89(rc){const key=(rc.key||rc.id)+'-'+rc.y;if(TY89_WX.has(key))return TY89_WX.get(key);const r0=R;let o={P:[[0,'cloudy',0,0]],h:null,terr:'asphalt',pits:false,laps:1},D=160;
  try{const cfg=trackCfg(rc),W=r3dWeather({rc,cfg,T:[[0,1]],startIdx:0}),S=scnFor(rc);o.terr=cfg.terr;o.pits=!!(cfg.pits&&cfg.closed);o.laps=typeof lapsOf83==='function'&&cfg.closed?lapsOf83(rc,cfg):cfg.laps;D=cfg.dur||160;
    R={rc,wx:W,trk:{cfg},scn:S};try{o.P=scnWxPlan();}finally{R=r0;}}catch(e){errQuiet(e);}finally{R=r0;}
  o.h=ty89WetRun(o.P,D);
  // прогноз: что на старте — видно всем; что будет дальше — говорят, и порой неверно
  const q=mulberry32(hashStr('fc89|'+key)),err=q()<tab82(TY89_FCE,rc.y),a=q(),b=q(),wet=x=>x[2]>.2,now=wet(o.P[0]),at=o.P.findIndex((x,i)=>i>0&&wet(x)!==now),real=at>0,grey=o.P.some(x=>x[1]==='overcast'||x[1]==='cloudy'),no=ty89NoWet(rc)||o.terr==='snow';
  let lv=now?0:real?(err?0:a<.65?2:1):err&&grey?(a<.5?2:1):grey&&a<.3?1:0;if(no)lv=0;
  o.now=now;o.lv=now?(real&&!err?2:err&&!real?2:real?0:0):lv;o.p=real?o.P[at][0]:.35+b*.4;o.q=[.06,.4,.8][o.lv];   // на мокром старте ступень — о том, подсохнет ли
  const m=o.P[0][1]||'cloudy',turn=now?[[0,m,o.P[0][2],0],[o.p,'cloudy',0,0]]:[[0,m,0,0],[o.p,'overcast',real&&!err?Math.max(.4,o.P[at][2]):.7,0]];
  o.h0=ty89WetRun([[0,m,now?o.P[0][2]:0,0]],D);o.h1=ty89WetRun(turn,D);
  if(TY89_WX.size>300)TY89_WX.clear();TY89_WX.set(key,o);return o;}
function ty89MPace(k,rc,X,h,a,b,moto){let s=0,n=0;const sl=ty89Slick(rc,moto);for(let i=Math.round(a*60);i<Math.round(b*60);i++){s+=ty89Pace(k,rc.y,h[i],X.terr,sl);n++;}return n?s/n:1;}
// ход всей гонки на этих шинах при такой погоде; в боксах вид меняют в середине — если так быстрее
function ty89HPace(k,rc,X,h,moto){if(!X.pits||X.laps<2)return ty89MPace(k,rc,X,h,0,1,moto);const b=Math.max(...tyList89(rc).map(q=>ty89MPace(q,rc,X,h,.5,1,moto)-(q===k?0:.004)));return (ty89MPace(k,rc,X,h,0,.5,moto)+b)/2;}
// fc — по прогнозу (совет, соперники), иначе — по настоящей погоде (расчёт)
function trace89(k,rc,X,moto,fc){return fc?X.q*ty89HPace(k,rc,X,X.h1,moto)+(1-X.q)*ty89HPace(k,rc,X,X.h0,moto):ty89HPace(k,rc,X,X.h,moto);}
// вид под погоду и дорогу по прогнозу: '' — обычные; погодный — когда он заметно быстрее средних
function tyWxPick89(rc,moto){try{const X=tyWx89(rc),L=tyList89(rc).filter(tyWeather89);let b='',v=trace89('mid',rc,X,moto,1)*1.004;for(const k of L){const p=trace89(k,rc,X,moto,1);if(p>v){v=p;b=k;}}return b;}catch(e){errQuiet(e);return '';}}
/* ---------- совет главы команды: погода, дистанция, боксы ---------- */
function ty89Score(k,rc,md,X,km,fc){const moto=isMoto(md),L=Math.max(1,tyreLife(md,rc,{tyre:k})),wt=clamp(km/L,0,3.5)*(X.pits?.55:1);return trace89(k,rc,X,moto,fc)*(1-.06*Math.pow(Math.min(1,wt),1.5))-(X.pits?0:.06*Math.max(0,wt-1)/* смена колёс у обочины — доля гонки */);}
function tyAdvice89(rc,md){const X=tyWx89(rc),km=rc.km||100,life=k=>tyreLife(md,rc,{tyre:k}),w=tyWxPick89(rc,isMoto(md)),f=k=>fmtN(life(k));
  if(w){const t=w==='stud'?(TY89_SLIP.test(X.terr)?'Дорога скользкая — берите шины с шипами: в грязи и на снегу держат цепче.':(X.now?'На дороге вода — берите шины с шипами: на мокром держат цепче.':'Дождь вероятен — берите шины с шипами: на мокром держат цепче.')):w==='rain'?(X.now?'На дороге вода — берите дождевые шины.':'Дождь вероятен — берите дождевые шины.'):'Дорога будет то мокрой, то сырой — берите промежуточные шины: годятся и туда, и сюда.';return {tyre:w,tip:t,wx:1};}
  let b='mid',v=-9;for(const k of TY89_DRY){const q=ty89Score(k,rc,md,X,km,1);if(q>v){v=q;b=k;}}
  const S=life('soft'),n=Math.max(1,Math.ceil(km/life(b))-1);let tip;
  if(life(b)>=km)tip=b==='soft'?`Дистанция ${fmtN(km)} км, мягкие шины проживут ≈${f('soft')} км — берите мягкие: в поворотах держат цепче.`:b==='mid'?`Мягкие сотрутся к ≈${fmtN(S)} км из ${fmtN(km)}. Средние доедут без смены колёс (≈${f('mid')} км).`:`Дистанция ${fmtN(km)} км — средние доедут стёртыми (≈${f('mid')} км). Жёсткие живут дольше (≈${f('hard')} км).`;
  else if(X.pits)tip=b==='soft'?'Шины не выдержат всю гонку, колёса поменяют в боксах — мягкие дадут скорость на каждом отрезке.':b==='mid'?'Шины не выдержат всю гонку, колёса поменяют в боксах — средние доживут до остановки и держат хорошо.':'Шины не выдержат всю гонку, колёса поменяют в боксах — до остановки доживут только жёсткие.';
  else tip=`Шины не выдержат всю гонку: ждите ${n>1?n+' '+plural(n,'смену','смены','смен'):'смену'} колёс на обочине. ${b==='hard'?`Жёсткие живут дольше (≈${f('hard')} км против ${f('soft')} у мягких).`:b==='mid'?`Средние — лучший размен: живут ≈${f('mid')} км и держат.`:`Мягкие всё равно быстрее: живут ≈${f('soft')} км, зато цепче.`}`;
  return {tyre:b,tip,wx:0};}
// вид из заявки или старого сохранения: незнакомый и не своего года — средние; 'auto' — по совету
function tyNorm89(k,rc,md){if(k==='auto')return md&&md.w?tyAdvice89(rc,md).tyre:tyWxPick89(rc)||'mid';return tyList89(rc).includes(k)?k:'mid';}
/* ---------- прогноз: три ступени; до 1950 года — слова местных, с 1980-х — радар ---------- */
function ty89Forecast(rc){const X=tyWx89(rc),y=rc.y,LV=['вряд ли','возможно','вероятно'],src=y<1950?'Местные говорят':y<1980?'Прогноз':'Прогноз по радару',when=X.p<.34?'в начале гонки':X.p<.6?'в середине гонки':'ближе к концу';
  if(X.terr==='snow')return {lv:0,t:'Сейчас мороз · дорога в снегу.'};
  if(X.now)return {lv:X.lv,t:X.lv===2?`Сейчас дождь · ${src}: к концу подсохнет — вероятно.`:`Сейчас дождь · ${src}: подсохнет — вряд ли.`};
  return {lv:X.lv,t:X.lv?`Сейчас сухо · ${src}: дождь ${when} — ${LV[X.lv]}.`:`Сейчас сухо · ${src}: дождь — ${LV[0]}.`};}
/* ---------- вид шины: значок ---------- */
function tyIcon89(k,px){const T=TY89[k]||TY89.hard,n=12;let g='';
  const ray=(r1,r2,d,w,c)=>{let s='';for(let i=0;i<n;i++){const a=i/n*6.2832,b=a+d;s+=`M${(16+Math.cos(a)*r1).toFixed(1)} ${(16+Math.sin(a)*r1).toFixed(1)}L${(16+Math.cos(b)*r2).toFixed(1)} ${(16+Math.sin(b)*r2).toFixed(1)}`;}return `<path d="${s}" stroke="${c}" stroke-width="${w}"/>`;};
  if(k==='stud')for(let i=0;i<n;i++){const a=i/n*6.2832;g+=`<circle cx="${(16+Math.cos(a)*14.4).toFixed(1)}" cy="${(16+Math.sin(a)*14.4).toFixed(1)}" r="1.5" fill="#d9dde2"/>`;}
  else if(k==='rain')g=ray(10.6,15,.28,1.7,'#0a0c10');else if(k==='inter')g=ray(12.6,15,.2,1.2,'#0a0c10');
  return `<svg class="ty89i" width="${px||22}" height="${px||22}" viewBox="0 0 32 32" aria-hidden="true" fill="none"><circle cx="16" cy="16" r="12" stroke="#33373e" stroke-width="7"/>${g}<circle cx="16" cy="16" r="8.6" stroke="${T.c}" stroke-width="2.2"/><circle cx="16" cy="16" r="3" fill="#8f969f"/></svg>`;}
/* ---------- заявка ---------- */
function tyPickHTML89(rc,cur,attr,md,own){const A=tyAdvice89(rc,md),L=tyList89(rc),B=k=>`<button class="chip ${k===cur?'on':''}" ${attr} data-v="${k}">${tyIcon89(k)}<span>${TY89[k].n}${k===A.tyre?' <em>совет</em>':''}<small>${TY89[k].s}</small></span></button>`,W=L.filter(tyWeather89),y=rc.y;
  const no=ty89NoWet(rc)?'':y<1905?'Шин для мокрой дороги ещё не делают.':y>=1920&&y<1963?'Дождевых шин ещё не делают — появятся в 1963-м.':'';
  return `<div class="label" style="margin-top:10px">Шины</div><p class="small fc89" style="margin-top:4px">${esc(ty89Forecast(rc).t)}</p><div class="chips ty89"><small>на сухое</small>${L.filter(k=>!tyWeather89(k)).map(B).join('')}</div>${W.length?`<div class="chips ty89"><small>на мокрое</small>${W.map(B).join('')}</div>`:no?`<p class="small muted" style="margin-top:6px">${no}</p>`:''}${own?`<p class="small" style="margin-top:6px">Инженер: ${esc(A.tip)}</p>`:''}${tyWx89(rc).pits?'':'<p class="small muted" style="margin-top:4px">Боксов нет: вид шин — один на всю гонку.</p>'}`;}
/* ---------- соперники: вид на старте — по прогнозу и характеру; на сухом — чаще средние ---------- */
const TY89_MIX={moto:[.5,.85],prod:[.1,.5],team:[.2,.8]};   // доли: мягкие до первого числа, средние до второго, дальше жёсткие
function ty89MixG(m){return m[0]*1.07+(m[1]-m[0])*1.015+(1-m[1])*.96;}
function tyAi89(e,rc){if(!e||e.you||e.ty89)return e;const q=mulberry32(hashStr('ty89|'+(rc.key||rc.id)+'|'+rc.y+'|'+(e.drvName||'')+'|'+(e.label||e.name||''))),r=q(),r2=q(),moto=e.cls==='moto',w=tyWxPick89(rc,moto),risk=clamp(.14+.04*(typeof STY81!=='undefined'&&STY81[e.drvId]&&STY81[e.drvId][0]||0),.05,.3);e.ty89=1;
  if(w){if(r>=risk){e.tyre=w;return e;}e.tyBad89=w;}   // рискует остаться на сухих
  else if(!moto&&!e.keep89){const X=tyWx89(rc),L=X.lv&&!X.now?tyList89(rc).filter(k=>k==='inter'||k==='stud'):[];if(L.length&&r<.14){e.tyre=L[0];e.tyBad89=L[0];return e;}}   // перестраховался: дождь возможен. Только на промежуточных и с шипами: на дождевых по сухому (1963–1969) шина сгорала за круг — «Дайтона» 1969, 75 % за первый круг
  if(e.tm84||e.keep89)return e;const M=moto?TY89_MIX.moto:e.priv&&e.spec?TY89_MIX.prod:TY89_MIX.team,g0=moto?1.07:e.priv&&e.spec?.96:1.015;e.tyre=r2<M[0]?'soft':r2<M[1]?'mid':'hard';e.gk89=g0/ty89MixG(M);return e;}
{const f0=raceField;raceField=function(rc){const L=f0.apply(this,arguments);if(!rc||!Array.isArray(L))return L;try{const calc=ty89Calc(rc);L.forEach(e=>{tyAi89(e,rc);if(calc&&e&&e.tyBad89)e.pw=(e.pw||1)*tyLoss89(e.tyre,rc,e.cls==='moto');});}catch(e){errQuiet(e);}return L;};}
{const f0=matchField;matchField=function(rc){const L=f0.apply(this,arguments);try{if(rc&&Array.isArray(L))L.forEach(e=>{if(e&&(rc.t==='sprint'||rc.kind==='trial81'))e.keep89=1;tyAi89(e,rc);});}catch(e){errQuiet(e);}return L;};}
function ty89Calc(rc){return typeof CTX81!=='undefined'&&!!CTX81.rc&&CTX81.rc===rc||!!CALC84;}
/* ---------- расчёт без заезда: неверный вид — потеря силы; лучший — без поправки ---------- */
function tyLoss89(k,rc,moto){const X=tyWx89(rc),b=Math.max(...tyList89(rc).map(q=>trace89(q,rc,X,moto)));return clamp(Math.pow(trace89(k,rc,X,moto)/b,2.5),.6,1);}
function tyCalc89(k,rc,md){if(!md||!md.w||k==='auto'||!k)return 1;try{const X=tyWx89(rc),km=rc.km||100;k=tyNorm89(k,rc,md);const fc=!ty89Calc(rc),b=Math.max(...tyList89(rc).map(q=>ty89Score(q,rc,md,X,km,fc))),v=clamp(Math.pow(ty89Score(k,rc,md,X,km,fc)/b,2),.6,1);/* шансы до гонки — по прогнозу, сама гонка — по настоящей погоде */return v;}catch(e){errQuiet(e);return 1;}}
{const f0=mgrPerf;mgrPerf=function(s,rc,e,md){return f0.apply(this,arguments)*(e&&e.tyre?tyCalc89(e.tyre,rc,md):1);};}
{const f0=racerEntryCar;racerEntryCar=function(s,setup){const o=f0.apply(this,arguments);try{if(o&&setup.mode==='calc')o.pw=(o.pw||1)*tyCalc89(setup.entries[0].tyre,setup.rc,o.md);}catch(e){errQuiet(e);}return o;};}
/* ---------- живой заезд ---------- */
{const f0=mkRaceCar;mkRaceCar=function(e,y,trk){const rc=trk&&trk.rc;if(e&&rc&&(e.tyre==='auto'||tyWeather89(e.tyre)))e=Object.assign({},e,{tyre:tyNorm89(e.tyre,rc,e.md)});const c=f0.call(this,e,y,trk);if(e&&e.gk89)c.grip*=e.gk89;const kg=(TY89[c.tyreType]||{}).kg;if(kg&&c.cls!=='moto'){c.Iz*=(c.m+kg)/c.m;c.m+=kg;}/* заклёпки и кожаная лента тяжелее */return c;};}
{const f0=wearSetup;wearSetup=function(c){const r=f0.apply(this,arguments);c.punctRate*=(TY89[c.tyreType]||{}).p||1;return r;};}
function tySlick89(c){return ty89Slick(R.rc,c.cls==='moto');}
// каждый такт: вид шин на этой дороге и в эту погоду
function tyTick89(){const T=R.trk,y=R.rc.y,rain=R.rainK||0,terr=T.cfg.terr,wc=y<=1919?((SURF[terr]||{}).wc||1)-1:0;for(const c of R.cars){if(c.dnf||c.fin!==null&&!c.player)continue;const k=c.tyreType,sl=tySlick89(c),w=rainW(T,c.idx),h=ty89Water(w,rain),s=c.surf||terr;c.h89=h;c.rw89=ty89Cut(y,w,s);c.tk89=ty89Wet(k,y,h,s,sl)*c.rw89;c.wd89=ty89Wear(k,h,s);c.pk89=ty89Pull(k,y,h,s);
    {const pe=ty89Pull(k,y,h,terr),rk=1+wc*w;if(pe!==c.pe89||rk!==c.rk89){c.pe89=pe;c.rk89=rk;c.vk89=pe===1&&rk===1?1:ty89Vk(c,pe,rk);}}   // расчёт круга: доля хода по дороге трассы
    // слик в луже на ходу всплывает: вода не уходит из-под гладкой шины
    if(sl&&s==='puddle'&&!tyWeather89(k)&&c.vx>15){c.tk89*=ty89Groove(R.rc)?.5:.3;if(c.player&&R.mode==='drive'&&!(R.time<c.aq89)){c.aq89=R.time+6;rMsg('АКВАПЛАНИРОВАНИЕ',1.2);}}}}
// что поставить: вид, выигрыш до финиша и цена лишней остановки, с. Дождь идёт — воды станет больше, кончился — дорога сохнет
const TY89_STOP=8;
function tyWant89(c){const T=R.trk,y=R.rc.y,terr=T.cfg.terr,rain=R.rainK||0,wet=R.wetK||0,h=ty89Water(rain>.2?Math.min(1,wet+.3):wet*.75,rain),sl=tySlick89(c),rem=Math.max(0,T.raceLen-c.prog),v=Math.max((c.vtop||30)*.4,c.prog>300?c.prog/Math.max(5,R.t):0),now=ty89Pace(c.tyreType,y,h,terr,sl);
  let b=c.tyreType,p=now;const dry=TY89_DRY.includes(c.tyreType)?c.tyreType:'mid';for(const k of tyList89(R.rc)){if(!tyWeather89(k)&&k!==dry)continue;const q=ty89Pace(k,y,h,terr,sl);if(q>p*1.004){p=q;b=k;}}
  let plan=false;try{plan=c.plan83!=null&&!(c.pitN>0)&&planLaps83(c,T).includes(c.lap);}catch(e){errQuiet(e);}
  return {t:b,gain:rem/v*(1-now/p)*1.6,cost:plan?1.5:TY89_STOP};}   // 1,6: верить в сцепление — ещё и не вылететь
function tyAuto89(c){const w=tyWant89(c);return w.t!==c.tyreType&&w.gain>.5?w.t:c.tyreType;}
function tyCan89(c,T){return !!(T&&T.pit&&!c.dnf&&c.fin===null&&!c.pitRail&&pitOpen(c,T));}
// соперники и свои пилоты: раз за круг, перед съездом, — стоит ли заехать ради шин
function tyPlan89(){const T=R.trk;if(!T.pit||!(R.t>3))return;for(const c of R.cars){if(c.player&&R.mode==='drive'||c.ty89l===c.lap||!tyCan89(c,T)||c.pitCall)continue;const d=apit81Dist(c,T);if(!(d>40&&d<Math.max(420,c.vx*9)))continue;c.ty89l=c.lap;if(c.noPit83===c.lap)continue;
    const w=tyWant89(c);if(w.t===c.tyreType)continue;const q=clamp(.75+.6*mulberry32(hashStr((c.drvName||c.label||'')+c.lap+R.rc.key))()+.1*((c.sty81&&c.sty81.agg)||0),.6,1.7);/* осторожный заезжает раньше, смелый рискует остаться */if(w.gain<w.cost*q)continue;
    if(c.you&&G&&G.tm&&G.tm.pit83==='hand'){rMsgT(`${c.drvName||c.label}: нужны ${tyPhr89(w.t)} — зовите в боксы`,2.4);continue;}
    if(!c.tyNext89)c.tyNext89=w.t;c.pitCall=true;if(c.you)rMsgT(`${c.drvName||c.label}: в боксы, поставит ${tyName89(c.tyNext89)}`,2);}}
{const f0=raceTick;raceTick=function(dt){try{if(R&&!R.done&&R.trk){tyTick89();if((R.ty89t=(R.ty89t||0)+dt)>.2){R.ty89t=0;tyPlan89();}}}catch(e){errQuiet(e);}return f0.apply(this,arguments);};}
// машина стала на другой вид: сцепление и расход — отношением двух одинаковых машин, остальное не трогается
function tySet89(c,k){if(!c||k===c.tyreType||!TY89[k])return;const T=R.trk,y=R.rc.y,E=t=>mkRaceCar({you:c.you,name:c.name,label:c.label,drvName:c.drvName,drvId:c.drvId,sk:c.sk,md:c.md,prep:c.prep,tyre:t,gear:c.gearSet,pw:c.pw,relK:c.relK,tc:c.tc,priv:c.priv,pmy:c.pmy,spec:c.spec,works:c.works},y,T);
  const a=E(c.tyreType),b=E(k);c.grip*=clamp(b.grip/a.grip,.7,1.4);c.m+=b.m-a.m;c.wearK*=b.wearK/a.wearK;c.punctRate*=(TY89[k].p||1)/((TY89[c.tyreType]||{}).p||1);c.tyreType=k;c.tyN89=(c.tyN89||0)+1;tyLook89(c);}
{const f0=twPlan;twPlan=function(c,pit){const n=c.tyGo89||c.tyNext89;if(pit&&n&&n!==c.tyreType)return [0,1,2,3];return f0.apply(this,arguments);};}
{const f0=pitPlan;pitPlan=function(c){let go=c.tyreType;try{go=c.tyNext89||tyAuto89(c);}catch(e){errQuiet(e);}c.tyGo89=go;const S=f0.apply(this,arguments);if(go!==c.tyreType)S.what=S.what.map(w=>w===twWhat([0,1,2,3])?tyPhr89(go):w);return S;};}
{const f0=pitDone;pitDone=function(c){const go=c.tyGo89,r=f0.apply(this,arguments);try{if(go)tySet89(c,go);}catch(e){errQuiet(e);}c.tyGo89=null;c.tyNext89=null;return r;};}
/* ---------- облик колеса: протектор, шипы, слик ---------- */
function tyLook89(c){const S=c&&c.spec3;if(!S||!R&&!c.tyreType)return;const k=c.tyreType,rc=R&&R.trk?R.rc:null,v=tyWeather89(k)?k:rc&&ty89Slick(rc,c.cls==='moto')?(ty89Groove(rc)?'groove':'slick'):'';if((S.ty89||'')===v)return;c.spec3=Object.assign({},S,{key:String(S.key||'').replace(/\|ty89\w*$/,'')+(v?'|ty89'+v:''),ty89:v});}
{const f0=mark88Car;mark88Car=function(c,rc){const r=f0.apply(this,arguments);try{const S=c&&c.spec3,k=c&&c.tyreType,v=!S||c.pace?'':tyWeather89(k)?k:ty89Slick(rc,c.cls==='moto')?(ty89Groove(rc)?'groove':'slick'):'';if(v)c.spec3=Object.assign({},S,{key:(S.key||'')+'|ty89'+v,ty89:v});}catch(e){errQuiet(e);}return r;};}
let TYL89='';
{const f0=carModel;carModel=function(S){const p=TYL89;TYL89=S&&S.ty89||'';try{const M=f0.apply(this,arguments);if(TYL89&&TYL89!=='slick'&&M&&M.F&&M.wheels&&S.lod!=='lo')tyTread89(M,TYL89);return M;}finally{TYL89=p;}};}
{const f0=b81Tread;b81Tread=function(M,w,o){if(TYL89){if(o&&o.ww)return f0.call(this,M,w,o);return;}return f0.apply(this,arguments);};}   // слик — без рисок, у остальных — свой рисунок
function tyTread89(M,k){const ml=MLOD;MLOD=1;try{(M.wheels||[]).slice(0,6).forEach((w,i)=>{const [cx,cy,cz,r0]=w,r=Math.abs(r0),tw=clamp(r*(k==='stud'?.28:.5),.07,.3);MTAG.w=i+1;
  const q=(a,t,da,dt,R0,col,mat,sk)=>{const P=(x,u)=>[cx+tw*u,cy+Math.sin(x)*R0,cz+Math.cos(x)*R0];mFace(M,[P(a,t-dt),P(a+(sk||0),t+dt),P(a+da+(sk||0),t+dt),P(a+da,t-dt)],col,mat,[cx,cy,cz]);};
  if(k==='groove'){for(const t of [-.3,-.1,.1,.3])for(let j=0;j<24;j++)q(j/24*6.2832,t,.262,.018,r+.004,'#3d434b','tyre');return;}
  if(k==='stud')for(let j=0;j<30;j++){const a=j/30*6.2832;for(const t of j%2?[-.24,.24]:[0])q(a,t,.05,.07,r+.007,'#c9ced4','metal');}
  else{const n=k==='rain'?34:24,c='#3d434b';for(let j=0;j<n;j++){const a=j/n*6.2832;q(a,-.24,k==='rain'?.05:.028,.17,r+.004,c,'tyre',.09);q(a+.05,.24,k==='rain'?.05:.028,.17,r+.004,c,'tyre',-.09);}}});}finally{MTAG.w=0;MLOD=ml;}}
/* ---------- игроку: зов в боксы ради погоды, выбор вида ---------- */
{const f0=pitNeed;pitNeed=function(c,T){const L=f0.apply(this,arguments);try{if(c.player){if(!(c.ty89w&&R.time-c.ty89w.at<1&&R.time>=c.ty89w.at))c.ty89w=Object.assign({at:R.time},tyWant89(c));const w=c.ty89w;if(w.t!==c.tyreType&&w.gain>w.cost){L.push('ШИНЫ');if(c.ty89s!==w.t){c.ty89s=w.t;rMsgT(tyCall89(w.t),3);}}}}catch(e){errQuiet(e);}return L;};}
function tyCall89(k){const n=TY89[k].n.toUpperCase();return (R.rainK||0)>.1&&tyWeather89(k)?`ДОРОГА МОКНЕТ — ПОРА НА ${n}`:k==='stud'||k==='rain'?`ДОРОГА МОКРАЯ: ${n} БЫСТРЕЕ`:`ПОДСЫХАЕТ: ${n} БЫСТРЕЕ`;}
// точка цвета шин в таблице мест
function tyDot89(o){const t=o&&TY89[o.tyreType];return `<s class="tyd89"${t&&!o.dnf?` style="border-color:${t.c}" title="${t.n}"`:''}></s>`;}
function tyAsk89(){const m=R&&R.me,T=R&&R.trk;if(!m||R.mode!=='drive'||!T||!T.pit||m.dnf||m.fin!==null||!(R.t>0)||m.pitRail>1)return false;if(m.pitRail===1)return true;if(!pitOpen(m,T))return false;return !!m.autoPit||!!(R.pitSig&&R.pitSig.dist<900);}
function tyHUD89(){let el=document.getElementById('rTy89');const on=tyAsk89(),m=R&&R.me;if(!on){if(el&&!el.hidden){el.hidden=true;el.dataset.s='';}return;}
  if(!el){el=document.createElement('div');el.id='rTy89';el.className='r-ty89';document.getElementById('rView').appendChild(el);el.addEventListener('click',e=>{const b=e.target.closest('button'),c=R&&R.me;if(!b||!c||c.pitRail>1)return;e.stopPropagation();c.tyNext89=b.dataset.v;tyHUD89();});}
  const rec=tyAuto89(m),sel=m.tyNext89||rec,sig=[R.rc.y,rec,sel,m.tyreType].join();if(el.dataset.s===sig&&!el.hidden)return;el.dataset.s=sig;el.hidden=false;
  const L=tyList89(R.rc),B=k=>`<button class="${k===sel?'on':''}${k===rec?' rec':''}" data-v="${k}" aria-label="${TY89[k].n}">${tyIcon89(k,26)}<span>${TY89S[k]}</span></button>`,W=L.filter(tyWeather89);
  el.innerHTML=`<small>Инженер: ${tyName89(rec)}</small>${W.length?`<div>${W.map(B).join('')}</div>`:''}<div>${L.filter(k=>!tyWeather89(k)).map(B).join('')}</div>`;}
const TY89S={soft:'мягк.',mid:'средн.',hard:'жёстк.',stud:'шипы',inter:'пром.',rain:'дожд.'};
{const f0=svcHUD;svcHUD=function(){const r=f0.apply(this,arguments);try{tyHUD89();}catch(e){errQuiet(e);}return r;};}
// «руковожу»: что поставить выбранной машине
{const f0=renderMgr;renderMgr=function(){const r=f0.apply(this,arguments);try{const g=document.getElementById('rMgr'),F=R&&R.follow;if(!R||R.mode==='drive'||!g||!F||!R.trk.pit||!F.you)return r;const L=tyList89(R.rc);
  g.insertAdjacentHTML('beforeend',`<div class="mgr-ty89"><button class="${F.tyNext89?'':'on'}" data-ty89="">Шины: решит команда</button>${L.map(k=>`<button class="${F.tyNext89===k?'on':''}" data-ty89="${k}" aria-label="${TY89[k].n}">${tyIcon89(k,22)}</button>`).join('')}</div>`);}catch(e){errQuiet(e);}return r;};}
document.getElementById('rMgr').addEventListener('click',e=>{const b=e.target.closest('button'),F=R&&R.follow;if(!b||b.dataset.ty89===undefined||!F)return;F.tyNext89=b.dataset.ty89||null;rMsgT(F.tyNext89?`Команда: в боксах поставить ${tyName89(F.tyNext89)}`:'Команда: шины — по погоде',1.4);renderMgr();},true);
// прерванный заезд: облик колёс — по шинам из записи
{const f0=resApply83;resApply83=function(){const r=f0.apply(this,arguments);if(r)try{R.cars.forEach(tyLook89);}catch(e){errQuiet(e);}return r;};}
