/* ================= 0.82 · живой заезд: ИСХОД ГОНКИ — ОДНА МЕРА ДЛЯ ЖИВОГО ЗАЕЗДА И РАСЧЁТА (82.38, 82.27) =================
   Замер 82.38: в живом заезде сходов вдвое-втрое больше, чем в расчёте (аварии 42 % машин против 0), а в расчёте Гран-при 1966 года
   доезжали 88 % — в истории 12 из 27. Теперь:
   1) доля сходов года — таблица DNF82 (техника и аварии отдельно; оценка по протоколам гонок эпохи, на проверку автору), одна на
      расчёт (dnfTarget) и заезд: у живого заезда интенсивность поломок подбирается под поле на старте (hazard82), по пройденному пути,
      а не по секундам — быстрый и медленный заезд дают одно и то же;
   2) авария — событие всей гонки, а не каждого круга: у машины под управлением игры она выпадает один раз на заезд с вероятностью
      эпохи (мастерство, агрессия, дождь — в поправке) и происходит на дороге: машину срывает в повороте, она вылетает и остаётся у
      обочины. Отдельно — срывы без последствий: развернуло, потерял время, поехал дальше;
   3) разрывы: на финише заезда второй в 6 секундах — столько же и в итогах, а не «15 минут» (секунды заезда множились на всю дистанцию);
      у расчёта отставания сжаты до разрывов года. */
// доля сошедших по годам: [год, техника, авария]; кольцо — Гран-при, овал — «Инди» и NASCAR, на выносливость — Ле-Ман, ралли — ЧМ
const DNF82={circuit:[[1925,0.26,0.05],[1935,0.33,0.07],[1950,0.37,0.07],[1960,0.38,0.08],[1968,0.38,0.09],[1980,0.34,0.11],[1990,0.32,0.14],[1999,0.27,0.15]],
  oval:[[1925,0.30,0.08],[1950,0.32,0.12],[1970,0.30,0.12],[1980,0.26,0.10],[1999,0.17,0.11]],
  endurance:[[1925,0.38,0.04],[1950,0.45,0.07],[1966,0.52,0.08],[1980,0.44,0.08],[1999,0.40,0.09]],
  rally:[[1925,0.16,0.05],[1950,0.20,0.08],[1970,0.32,0.13],[1984,0.32,0.14],[1999,0.24,0.14]],
  road:[[1925,0.28,0.06],[1935,0.33,0.07],[1950,0.36,0.09],[1999,0.36,0.09]],
  hill:[[1925,0.07,0.02],[1999,0.05,0.03]],sprint:[[1925,0.05,0.01],[1999,0.04,0.02]]};
function dnfPair82(y,t){const A=DNF82[t]||DNF82.circuit;if(y<=A[0][0])return [A[0][1],A[0][2]];for(let i=1;i<A.length;i++)if(y<=A[i][0]){const a=A[i-1],b=A[i],k=(y-a[0])/(b[0]-a[0]);return [a[1]+(b[1]-a[1])*k,a[2]+(b[2]-a[2])*k];}
  const z=A[A.length-1];return [z[1],z[2]];}
// доля аварий для заезда: до 1925 года отдельной таблицы нет — пятая часть всех сходов года
function crashP82(rc){if(!rc)return 0;if(rc.y>=1925)return dnfPair82(rc.y,rc.t)[1];return Math.min(0.12,dnfTarget(rc.y,rc.t)*0.2);}
function techP82(rc){const y=rc.y;if(y>=1925)return dnfPair82(y,rc.t)[0];return Math.min(0.6,dnfTarget(y,rc.t)*(['road','rally','endurance'].includes(rc.t)?1.5:0.85));}
// интенсивность поломок: подбирается так, чтобы доля сошедших из-за техники в этом поле была как в таблице
function hazard82(){if(!R||!R.trk||!(R.hz0>0))return 0;const L=R.cars.filter(c=>!c.player&&!c.you),A=L.length?L:R.cars;if(!A.length)return 0;const P=R.rc.dx?0.03:Math.min(0.75,techP82(R.rc)*(R.rc.dnfK||1)),r=A.map(c=>Math.pow((1-c.rel)/Math.max(0.02,R.relRef),1.6));
  let a=0,b=12;for(let i=0;i<30;i++){const k=(a+b)/2;let s=0;for(const q of r)s+=1-Math.exp(-k*q*0.6);if(s/r.length<P)a=k;else b=k;}
  return (a+b)/2;}
// нагрузка машины против средней по полю: на овале греются все — от этого не должно сходить вдвое больше машин
function stressK82(c,x){const A=R.str82||(R.str82={m:1.1});if(!(c.player&&R.mode==='drive'))A.m+=(x-A.m)*0.002;return clamp(x/Math.max(0.5,c.player&&R.mode==='drive'?1.1:A.m),0.3,3);}
// частота на метр пути для машины c
function hzCar82(c){if(!(R.hz0>0))return 0;if(R.hzm82===undefined)R.hzm82=hazard82()/(0.92*Math.max(100,R.trk.raceLen));
  // машина игрока за рулём: прежняя мера (чаще мелкие поломки, чем сходы) — по пути
  if(c.player&&R.mode==='drive'){if(R.hzp82===undefined)R.hzp82=-Math.log(1-0.2)*1.4/(0.92*Math.max(100,R.trk.raceLen));return R.hzp82;}return R.hzm82;}
/* ---------- срывы и аварии: события заезда ---------- */
const INC82={skid:0.40,tSkid:1.7,tEnd:7,minor:0.35};
function incPlan82(){const rc=R.rc,P=crashP82(rc),wet=R.scn&&R.scn.wetEver||R.wx&&R.wx.rain?1:0,y=rc.y;R.inc82=1;if(!P||rc.match||rc.dx||rc.rec||R.demo)return;
  // «своя» доля аварий от столкновений и ошибок в заезде — вычесть (по замеру race82bench)
  const P0=Math.max(0.01,P-0.02);
  for(const c of R.cars){if(c.player)continue;const sk=aiSkill(c),S=typeof sty81==='function'?sty81(c):null,at=typeof carAttr81==='function'?carAttr81(c):null;
    let k=clamp(1+(0.84-sk)*2.4,0.55,1.7);if(S)k*=1+0.12*(S.agg||0)-0.1*(S.cons||0);if(wet)k*=1.35*(at?clamp(1-(at.wet-at.avg)/60,0.7,1.35):1);
    const u=Math.random();if(u<P0*k)c.inc82={p:0.06+0.88*Math.random(),big:1};else if(u<P0*k+INC82.minor*P0*k+0.02)c.inc82={p:0.08+0.8*Math.random(),big:0};}}
function incTick82(dt){if(!R||R.t<=0)return;if(!R.inc82){try{incPlan82();}catch(e){errQuiet(e);}}
  const T=R.trk;for(const c of R.cars){const I=c.inc82;if(!I||c.player)continue;
    if(c.dnf||c.fin!==null||c.inWater){c.skidK82=1;c.inc82=null;continue;}
    if(I.t===undefined){const q=c.prog/T.raceLen;if(q<I.p||c.pitRail||c.off||c.stopT>0||c.punct||c.vx<13)continue;
      const P=pathOf82(T,linePrec(c)),j=T.closed?(c.idx+3)%T.n:Math.min(T.n-1,c.idx+3),ay=c.vx*c.vx*Math.abs(P.K[j]);
      if(ay<3.2&&q<I.p+0.12)continue;                                                     // срывает в повороте
      if(R.cars.some(o=>o!==c&&!o.dnf&&Math.abs(o.prog-c.prog)<(o===R.me?25:14))&&q<I.p+0.12)continue;   // не под колёсами соседей
      I.t=0;I.sg=P.K[j]>=0?1:-1;c.skidK82=I.big?INC82.skid:0.55;c.r+=I.sg*(I.big?0.75:0.55);continue;}
    I.t+=dt;if(I.t>(I.big?INC82.tSkid:0.8))c.skidK82=1;
    if(!I.big){if(I.t>1.5)c.inc82=null;continue;}
    const out=Math.abs(c.lat)-T.W/2;
    if(out>0.8)I.out=1;
    if(I.out&&(c.vx<4||c.stopT>0||I.t>INC82.tEnd)||(!I.out&&I.t>4)){c.skidK82=1;c.inc82=null;
      if(I.out||Math.random()<0.5){c.dnf='авария';c.stopT=0;c.thr=0;c.rec=null;c.rev=false;c.dmg=Math.max(c.dmg,60);c.stay82=1;if(c.you)rMsgT(`${c.drvName||c.label}: СХОД — вылет с трассы`,2.6);}}}}
/* ---------- разрывы и гонки на время ---------- */
// сколько часов длится гонка на время: «24 часа Ле-Мана», «12 часов Себринга», «24 Hours of Daytona», «Rolex 24 at Daytona», «6 Hours»
const HRS82={six:6,three:3,twelve:12};
function raceHours82(rc){if(!rc||rc.match||rc.dx||rc.rec)return 0;const n=String(rc.name||'');let m=/(\d+)\s*час/i.exec(n)||/(\d+)[\s-]*hours?\b/i.exec(n);if(m)return +m[1];
  m=/\b(six|three|twelve)[\s-]hours?\b/i.exec(n);if(m)return HRS82[m[1].toLowerCase()];if(/\b24 at Daytona/i.test(n))return 24;return 0;}
function hoursTxt82(h){return h+' '+plural(h,'час','часа','часов');}
// res — строки итогов живого заезда (секунды заезда); k — во сколько раз гонка длиннее заезда
// ралли со спецучастками (82.27 п. 6): итог — сумма времени спецучастков, а не «37 часов на 3 500 км». Доля спецучастков в пути — оценка по годам
// (Монте-Карло 1984 — 759 из ~3 900 км); «Сафари», «Дакар» и марафоны — по всему пути, как считали устроители; до 1961 года зачёт — по всему маршруту
const SS82=[[1961,0.10],[1970,0.16],[1980,0.20],[1990,0.24],[1999,0.28]];
function ssKm82(rc){if(!rc||rc.t!=='rally'||rc.y<1961||rc.match||rc.kind||/safari|dakar|marathon|londonsyd|capetown/i.test(rc.id+' '+rc.key)||/сафари|дакар|марафон|Лондон/i.test(rc.name||''))return 0;if(typeof mcPts81==='function'&&rc.id==='mcrally'&&rc.y<=1965)return 0;
  let v=SS82[SS82.length-1][1];for(let i=1;i<SS82.length;i++){const a=SS82[i-1],b=SS82[i];if(rc.y<=b[0]){v=a[1]+(b[1]-a[1])*(rc.y-a[0])/(b[0]-a[0]);break;}}const km=Math.round(rc.km*v/10)*10;return rc.km>400&&km>=60?km:0;}
{const f0=raceResults;raceResults=function(rc,res,mode,info){try{const q=ssKm82(rc);if(q&&Array.isArray(res)&&!(info&&info.ss82)){info=Object.assign({},info||{});const len0=info.len||rc.km*1000;info.len=len0*rc.km/q;info.ss82=q;/* средняя победителя на спецучастках — 70–100 км/ч по годам (на снегу и льду ниже): расчёт считал ралли как шоссе, 190 км/ч */
    const L=res.filter(r=>r&&r.fin>0&&!r.dnf&&r.cls!=='moto'),f=L.length?Math.min(...L.map(r=>r.fin)):0,v=f>0?len0/f*3.6:0,vt=(70+(rc.y-1961)*0.9)*(rc.id==='mcrally'?0.9:1);const m=v>vt*1.2?v/vt:1;res.forEach(r=>{if(r){r.ss82=q;if(m!==1&&r.fin!=null){r.fin*=m;if(r.gap82!==undefined)r.gap82*=m;}}});}}catch(e){errQuiet(e);}return f0.call(this,rc,res,mode,info);};}
function gapsFix82(rc,res,len,lapLen){const k=(ssKm82(rc)||rc.km)*1000/Math.max(1,len),L=res.filter(r=>r.fin!==null&&r.fin!==undefined&&!r.dnf);if(L.length<1||rc.match||rc.dx||rc.rec||rc.kind)return;
  const hrs=raceHours82(rc),f0=Math.min(...L.map(r=>r.fin));if(!(f0>0))return;
  if(hrs){// гонка на время: у победителя — ровно N часов и путь; у остальных — путь за то же время и отставание в кругах
    const lap=lapLen>400?lapLen/1000:0;L.forEach(r=>{const q=(r.fin-f0)/f0,km=rc.km*(1-Math.min(0.7,q*0.8)),d=rc.km-km;r.km82=Math.round(km);r.hrs82=hrs;r.laps82=lap?Math.max(0,Math.round(d/lap)):0;r.gap82=(r.fin-f0);r.fin=(hrs*3600+Math.min(110,r.gap82))/k;});return;}
  // раздельный старт и марафоны до 1925 года шли сутками — разрыв растёт с дистанцией; на трассе — секунды заезда как есть
  const long=(rc.t==='road'||rc.t==='rally')&&rc.km>600,e=long?0.6:rc.y<1920?0.5:0,g=k>1?Math.pow(k,e):k;L.forEach(r=>{r.gap82=r.fin-f0;r.fin=f0+(r.fin-f0)*g/k;});}
// строка отставания в итогах
function gapTxt82(r,lead,k){if(r.hrs82&&r!==lead)return r.laps82>0?'−'+r.laps82+' '+plural(r.laps82,'круг','круга','кругов'):fmtGap(Math.max(0,r.gap82-(lead.gap82||0)));return null;}
/* ---------- расчёт гонки без заезда: причины сходов и разрывы года ---------- */
function calcGapK82(y){return y<1914?1:y<1930?1-(y-1914)/16*0.45:y<1950?0.55-(y-1930)/20*0.2:y<1980?0.35-(y-1950)/30*0.2:y<2000?0.15-(y-1980)/20*0.05:0.1;}
{const f0=raceCalc;raceCalc=function(setup){const C=f0.apply(this,arguments);try{const rc=setup.rc,[t,a]=rc.y>=1925?dnfPair82(rc.y,rc.t):[1,0.2],pc=a/(t+a);C.res.forEach(r=>{if(r.dnf&&Math.random()<pc)r.dnf=rc.t==='rally'&&Math.random()<0.4?'вылет с дороги':'авария';});
    const L=C.res.filter(r=>r.fin!==null&&!r.dnf);if(L.length){const f=Math.min(...L.map(r=>r.fin)),q=calcGapK82(rc.y);L.forEach(r=>{r.fin=f+(r.fin-f)*q;});gapsFix82(Object.assign({},rc),C.res,rc.km*1000,rc.lapKm?rc.lapKm*1000:13000);}}catch(e){errQuiet(e);}return C;};}
/* ---------- карточка гонки: сколько кругов в заезде и будут ли остановки (82.36 п. 4, 82.31 п. 4) ---------- */
function stopsTxt82(rc){if(!rc||rc.dx||rc.rec||!['circuit','oval','endurance','road','rally'].includes(rc.t))return '';let cfg;try{cfg=trackCfg(rc);}catch(e){return '';}
  const v=aiTopSpeed(rc.y),dur={circuit:215,endurance:245,oval:185}[rc.t]||205,km=x=>(Math.round(x/100)/10).toLocaleString('ru-RU')+' км',mech=rc.y<1925||rc.t==='road'&&rc.y<1931;
  if(cfg.closed&&cfg.realLap){let n=rc.laps||clamp(Math.round(dur*v*(cfg.oval?0.84:0.62)/cfg.realLap),1,cfg.oval?12:3);if(!rc.laps&&typeof enduLaps83==='function')n=enduLaps83(rc,cfg,n);const PL=pass80(rc),ok=PL&&PL.lap>0&&Math.abs(cfg.realLap/1000/PL.lap-1)<0.05,lap=ok?PL.lap*1000:cfg.realLap,all=Math.max(n,ok&&PL.laps>0?PL.laps:Math.round(rc.km*1000/lap));   // 0.83: круги и длина круга — по паспорту, если карта с ним сходится

    return n<=1?`В заезде — 1 круг${all>1?' из '+all:''} (${km(lap)}): остановок не будет, шины и бак — на всю дистанцию.`:`В заезде — ${n} ${plural(n,'круг','круга','кругов')}${all>n?' из '+all:''} по ${km(lap)}; боксы открыты до последнего круга.`;}
  if(!cfg.closed&&['circuit','oval','endurance'].includes(rc.t)&&!mech)return 'В заезде — участок длинного круга: боксов на нём нет, шины и бак — на всю дистанцию.';
  if(mech&&!cfg.pits)return 'В машине едут механик и запасное колесо: прокол или поломку чинят у обочины — кнопка 🔧.';
  return '';}
{const f0=scnSetupHTML;scnSetupHTML=function(rc){const h=f0.apply(this,arguments);try{const t=stopsTxt82(rc);if(!t)return h;const p=`<p class="small" style="margin-top:4px">${t}</p>`,i=h.lastIndexOf('</div>');return i<0?h+p:h.slice(0,i)+p+h.slice(i);}catch(e){errQuiet(e);}return h;};}
/* ---------- раздельный старт: где вы против лучшего на той же отметке (82.31 п. 3) ----------
   Соперников на дороге не видно, и что гонка проигрывается, игрок узнавал только на финише. Отметки — через 5 % пути, время — от своего
   старта; у того, кто до отметки ещё не доехал (ушёл позже), — по его темпу. */
function markTick82(){const S=R&&R.scn,T=R&&R.trk;if(!S||!S.timed||R.rec||R.dx)return;for(const c of R.cars){if(c.wait||c.t0===null||c.t0===undefined||c.dnf)continue;const M=c.mk82||(c.mk82=[]),q=Math.floor(clamp(c.prog/T.raceLen,0,1)*20);
    while(M.length<=q)M.push(scnElapsed(c,R.time));}}
function markGap82(me){const T=R.trk,M=me&&me.mk82;if(!M||M.length<2)return null;const q=M.length-1,t=M[q];let b=null,bt=1e9;
  for(const c of R.cars){if(c===me||c.dnf||!c.mk82)continue;const e=c.mk82[q]!==undefined?c.mk82[q]:c.prog>T.raceLen*0.05&&!c.wait?scnElapsed(c,R.time)/c.prog*T.raceLen*q/20:null;if(e!==null&&e<bt){bt=e;b=c;}}
  if(!b||!(bt>0))return null;const L=T.raceLen*q/20;return {p:q*5,d:t-bt,me:L/Math.max(1,t)*3.6,lead:L/Math.max(1,bt)*3.6,c:b};}
function markRow82(){try{if(!R||R.mode!=='drive'||!R.me||!R.scn||!R.scn.timed||R.rec||R.dx)return '';const g=markGap82(R.me);if(!g)return '';const s=Math.abs(g.d),n=s<10?s.toFixed(1).replace('.',','):Math.round(s);
    return `<div class="foot mk82">${g.d>0.05?`От лучшего <b class="bad">+${n} с</b>`:`Вы быстрее на <b class="good">${n} с</b>`}<br>лидер ${Math.round(g.lead)}, вы ${Math.round(g.me)} км/ч</div>`;}catch(e){errQuiet(e);return '';}}
