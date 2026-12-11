/* ===== 0.61: рекорд скорости — за рулём (отзыв автора: «Рекорды хочу сам делать! Сделал себе суперкар для рекорда скорости
   и не смог на нём проехать!») =====
   Заезд идёт в том же 3D, что и гонки: прямая на плотном песке, разгон с места, в конце — мерный участок с хронометристами.
   Итог — средняя скорость на мерном участке, как у настоящих рекордов. Машина — по расчёту образца: её предел на этой прямой
   равен расчётной скорости (мощность и вес — образца, сопротивление воздуха подобрано под расчёт).
   Настоящая рекордная машина разгоняется минуты и десяток километров; в игре разгон сжат (K), предел скорости — тот же.
   Рекорд за сутки (24 часа) за рулём не ставится — он остаётся расчётным. */
const REC_DRV={lsr:1,mlsr:1,h24:1},REC_T0=36;/* 0.74: суточный рекорд тоже можно ехать самому — свою смену: темп на мерной миле; сутки машина выдерживает (или нет) по своей надёжности */
function recTrap(k,y){return k==='mlsr'||y<1911?1000:1609;}   // мерный участок: километр с хода (ранние годы и мотоциклы) или миля
// где идёт заезд: покрытие и страна — по месту рекордов своего времени (43k-records.js, 43m-races60.js)
function recVenue(k,y){const w=REC_CLS[k].where(y);return /Бонневил/.test(w)?{terr:'salt',host:'us'}:/Ашер/.test(w)?{terr:'dirt',host:'fr'}:/Арпажон/.test(w)?{terr:'macadam',host:'fr'}:/автобан/.test(w)?{terr:'concrete',host:'de'}:/Монлери/.test(w)?{terr:'concrete',host:'fr'}:/Бруклендс/.test(w)?{terr:'concrete',host:'uk'}:/Индианаполис/.test(w)?{terr:'brick',host:'us'}:/Пендайн/.test(w)?{terr:'beach',host:'uk'}:{terr:'beach',host:'us'};}
function recTrapName(k,y){return recTrap(k,y)<1500?'мерный километр':'мерная миля';}
// чем едем: модель для облика и основы расчёта, мощность и вес образца, расчётная скорость (м/с)
function recRunSpec(s,k){if(!REC_DRV[k])return null;const E=recEntry(s,k);if(!E)return null;let md=null,prep=2,kg=0,hp=0;
  if(E.car){const c=(s.recCars||[]).find(x=>x.id===E.car);if(!c)return null;md=s.models.find(m=>m.id===c.base)||(recBase(s)||{}).m;kg=c.kg;hp=c.hp;prep=3;}
  else{md=s.models.find(m=>m.id===E.md);if(k==='h24')prep=1;}
  if(!md||!(E.v>0))return null;return {E,md,prep,kg,hp,rel:E.rel,v:E.v/3.6};}
// сжатие разгона и длина прямой: разгон до 98,5 % предела — около REC_T0 секунд (быстрее сцепления колёс с песком не разогнаться)
function recRunPlan(sp,y,tk){const st=carStats(sp.md,sp.prep,y),terr=TERR[tk]||TERR.beach,m=sp.kg||st.kg,P=sp.hp&&st.hp?st.P*sp.hp/st.hp:st.P,crr=st.crr*(terr.crr||1),v=sp.v,
    kd=Math.max(1e-5,(P-crr*m*GRAV*v)/(v*v*v)),aT0=terr.mu*st.grip*0.96*0.46*GRAV*0.98,tr=Math.max(1,1.3*(P/v)/(m*aT0)),aT=aT0*tr;
  // рекордной машине тяги колёс должно хватать на её же предел: привод и балласт — под мотор (tr); время сжато в K раз — все продольные ускорения ×K
  let u=1,t=0,d=0;const dt=0.05;while(u<0.985*v&&t<3000){const a=Math.min(P/(m*Math.max(u,3)),aT)-(kd*u*u/m+crr*GRAV);if(a<=0.0005)break;u+=a*dt;d+=u*dt;t+=dt;}
  const K=clamp(t/REC_T0,1,14);return {K,tr,t:t/K,d:d/K,P,kd,crr,m,v};}
function recRunRc(s,k,sp,ctx){const C=REC_CLS[k],V=recVenue(k,s.y),pl=recRunPlan(sp,s.y,V.terr),trap=recTrap(k,s.y),off=Math.round(sp.v*2.4+260),len=Math.round(clamp(120+pl.d*1.04+60+trap+off,trap+off+900,11500));
  return {id:'rec-'+k,key:'rec-'+k+'-'+mi(s),y:s.y,m:s.m,c:V.host,host:V.host,t:'sprint',terr:V.terr,km:trap/1000,name:C.n,venue:ctx.where,purse:0,crowd:0.3,img:'',hist:'',
    rec:k,recLen:len,recOff:off,recO:{k,K:pl.K,tr:pl.tr,v:sp.v,kg:sp.kg,hp:sp.hp,rel:sp.rel,trap,cur:ctx.cur.v,who:ctx.cur.who,name:sp.E.name,special:sp.E.special?1:0},dnfK:1,
    scn:{st:'grid',h0:8,span:0.3,ev:[{p:0.02,k:'atmo',t:V.terr==='salt'?'СОЛЬ ДО ГОРИЗОНТА. ХРОНОМЕТРИСТЫ ЖДУТ У МЕРНОГО УЧАСТКА':V.terr==='beach'?'ПЛЯЖ ПУСТ ДО ГОРИЗОНТА. ХРОНОМЕТРИСТЫ ЖДУТ У МЕРНОГО УЧАСТКА':'ДОРОГА ПЕРЕКРЫТА. ХРОНОМЕТРИСТЫ ЖДУТ У МЕРНОГО УЧАСТКА'}],
      b:`${V.terr==='salt'?'Прямая по соляной корке высохшего озера, размеченная чёрной линией.':V.terr==='beach'?'Прямая на плотном песке в отлив.':'Прямая перекрытая дорога.'} Разгон с места; в конце — ${recTrapName(k,s.y)}: между флагами хронометристы снимают среднюю скорость. Газ — в пол до второго флага. Без руля машина идёт прямо; порывы ветра сносят её с полосы — возвращайте касаниями руля. ${V.terr==='salt'?'В рыхлой соли скорость падает.':V.terr==='beach'?'В мягком песке скорость падает, у воды и дюн — конец образцу.':'За обочиной — деревья и канавы: конец машине.'}`}};}
// машина на старте: вес и мощность образца, предел скорости на этой прямой = расчётной скорости
function recFit(c,rc){const o=rc.recO;if(!o||!c.you)return;const v=o.v,K=o.K||1;
  if(o.kg>0){const q=o.kg/c.m;c.m=o.kg;c.Iz*=q;}
  if(o.hp>0&&c.st.hp>0)c.P=c.st.P*(o.hp/c.st.hp);
  c.kd=Math.max(1e-5,(c.P-c.crr*c.m*GRAV*v)/(v*v*v));
  c.P*=K;c.kd*=K;c.crr*=K;c.crr0*=K;c.trK=K*Math.max(1,1.3*(c.P/K/v)/(c.m*(TERR[rc.terr]||TERR.beach).mu*c.grip*GRAV*c.a/c.L*0.98));
  const q=v/c.vtop;c.vtop=v;c.gr=c.gr.map(x=>x*q);c.rel=clamp(o.rel||0.8,0.3,0.995);c.recCar=1;
  c.punctRate=0;c.tyreRate=0;c.fuelRate=0;}   // один заезд на свежих шинах: износ, проколы и расход топлива гонки сюда не переносятся
function recRaceStart(){const rc=R.rc,T=R.trk,me=R.me||R.team[0];if(!me||!rc.recO){R.rec=null;return;}const o=rc.recO,trap=Math.min(o.trap,T.raceLen*0.6);
  // поломка: тот же шанс, что в расчётной попытке, — но за рулём мотор бережёте вы: риск вдвое ниже и растёт, если держать газ после срыва колёс
  R.hz0=0;const fin=clamp(0.5+0.5*(o.rel||0.8),0.3,0.97),bad=Math.random()<(1-fin)*0.5;
  R.rec={k:o.k,p0:T.raceLen-trap,p1:T.raceLen,trap,tIn:null,tOut:null,vIn:0,vMax:0,cur:o.cur,failAt:bad?T.raceLen*(0.35+0.6*Math.random()):-1,said:{},gi:0,gusts:[]};
  // ветер: три-пять порывов за заезд, чаще с моря (сносит к дюнам); без поправки рулём машину выносит с плотной полосы
  if(R.mode==='drive'&&me.player){const n=3+Math.floor(Math.random()*3),G_=[];for(let i=0;i<n;i++)G_.push({p:T.raceLen*(0.1+0.84*(i+0.15+0.7*Math.random())/n),dur:1.2+0.5*Math.random(),w:(3.2+2*Math.random())*(Math.random()<0.7?-1:1)});R.rec.gusts=G_;}}
// за рулём: колея и ветер. У настоящих рекордных машин руль почти не поворачивался — вели по чёрной линии на песке. Здесь руль
// не ломает шины на 800 км/ч, а сдвигает машину вбок (до 6 м/с при полном руле); отпустили — идёт вдоль прямой.
// Порыв ветра сносит её на 2,5–5,5 м: надо вернуть на плотную полосу
function recAssist(me,D,dt){const T=R.trk,i=clamp(me.idx|0,0,T.n-1),tg=T.T[i],N=T.N[i],v=Math.max(0,me.vx);if(!tg||!N)return;
  const y0=Math.atan2(tg[0],tg[1]),s=clamp(me.steer||0,-1,1),eT=s*Math.min(6/Math.max(v,1),0.12);
  let err=me.yaw-y0;err=Math.atan2(Math.sin(err),Math.cos(err));
  me.yaw=y0+err+(eT-err)*Math.min(1,dt*6);me.r*=1-Math.min(1,dt*8);me.vy*=1-Math.min(1,dt*5);me.delta=0;
  const g=D.gusts[D.gi];if(g&&me.prog>=g.p){if(!g.t0){g.t0=R.time;try{const bch=T.cfg.terr==='beach';rMsg(g.w<0?(bch?'ПОРЫВ С МОРЯ — СНОСИТ К ДЮНАМ!':'ПОРЫВ ВЕТРА — СНОСИТ ВПРАВО!'):(bch?'ПОРЫВ С БЕРЕГА — СНОСИТ К ВОДЕ!':'ПОРЫВ ВЕТРА — СНОСИТ ВЛЕВО!'),1.6);}catch(_){errQuiet(_);}}
    const ph=(R.time-g.t0)/g.dur;if(ph>=1)D.gi++;else{const w=g.w*Math.sin(Math.PI*ph);me.x+=N[0]*w*dt;me.z+=N[1]*w*dt;}}}
function recTick(dt){const D=R&&R.rec,me=R&&(R.me||R.team[0]);if(!D||!me||R.t<=0)return;const v=Math.max(0,me.vx),p=me.prog,pp=D.pp===undefined?p:D.pp;D.pp=p;
  if(v>D.vMax)D.vMax=v;
  if(me.player&&R.mode==='drive'&&me.fin===null&&!me.dnf&&v>3)try{recAssist(me,D,dt);}catch(_){errQuiet(_);}
  if(D.failAt>0&&p>=D.failAt&&!me.dnf&&me.fin===null){D.failAt=-1;D.broke=1;me.dnf='мотор';me.thr=0;try{rMsg('МОТОР НЕ ВЫДЕРЖАЛ!',3);}catch(_){errQuiet(_);}return;}
  if(D.tIn===null&&p>=D.p0){D.tIn=R.time-(p-D.p0)/Math.max(1,v);D.vIn=v;if(R.mode!=='sim')try{rMsg((D.trap<1500?'МЕРНЫЙ КИЛОМЕТР':'МЕРНАЯ МИЛЯ')+': ХРОНОМЕТР ПОШЁЛ!',2.2);}catch(_){errQuiet(_);}}
  if(D.tIn!==null&&D.tOut===null&&p>=D.p1){D.tOut=R.time-(p-D.p1)/Math.max(1,v);D.v=D.trap/Math.max(0.05,D.tOut-D.tIn)*3.6;}
  if((me.fin!==null||me.dnf)&&!D.end){D.end=1;R.replayed=1;if(R.endT!==undefined)R.endT=Math.min(R.endT,1.6);}
  else if(D.end===1&&R.endT!==undefined){D.end=2;R.endT=Math.min(R.endT,1.6);}
  if(R.mode!=='sim'&&D.tIn===null&&!D.said.h&&p>D.p0-Math.max(400,v*4)){D.said.h=1;try{rMsg('ВПЕРЕДИ ФЛАГИ — '+(D.trap<1500?'МЕРНЫЙ КИЛОМЕТР':'МЕРНАЯ МИЛЯ'),2);}catch(_){errQuiet(_);}}}
function recRunOutcome(quit){const D=R&&R.rec,me=R&&(R.me||R.team[0]);if(!D||!me)return null;
  const crash=!!(me.dnf&&!D.broke)&&((me.dmg||0)>=60||/авар|разбит|удар|перевер|ранен|обрыв/i.test(String(me.dnf)));
  if(D.v>0&&!me.dnf)return {played:1,v:Math.round(D.v*10)/10,vMax:Math.round(D.vMax*3.6)};
  // сами ушли с прямой (кнопка выхода) или так и не дошли до второго флага — это не поломка: образец цел
  return {played:1,res:'dnf',crash,broke:!!D.broke,quit:!me.dnf||(me.dnf==='сошёл'&&!D.broke),why:me.dnf||'',vMax:Math.round(D.vMax*3.6)};}
function recHUD(F){const D=R&&R.rec;let el=document.getElementById('rRec');if(!D||!F){if(el)el.hidden=true;return;}
  if(!el){el=document.createElement('div');el.id='rRec';el.className='r-dx';document.getElementById('raceScreen').appendChild(el);}el.hidden=false;
  const v=Math.max(0,F.vx||0)*3.6,p=F.prog,L=R.trk.raceLen,tn=D.trap<1500?'мерного километра':'мерной мили';
  const txt=D.v>0?`Средняя: ${fmtN(Math.round(D.v*10)/10)} км/ч · рекорд ${fmtN(Math.round(D.cur))}`:D.tIn!==null?`${D.trap<1500?'Мерный километр':'Мерная миля'}: ${fmtN(Math.round(v))} км/ч · рекорд ${fmtN(Math.round(D.cur))}`:`До ${tn} ${fmtN(Math.max(0,Math.round((D.p0-p)/10)*10))} м · рекорд ${fmtN(Math.round(D.cur))} км/ч`;
  const pb=clamp(p/L,0,1)*100,pa=clamp(D.p0/L,0,1)*100,sig=Math.round(pb)+'|'+txt;if(el.dataset.s===sig)return;el.dataset.s=sig;
  el.innerHTML=`<b>🏁 ${esc(txt)}</b><div class="dxbar"><i class="op" style="left:${pa}%">🚩</i><i class="op" style="left:100%">🏁</i><i class="me" style="left:${pb}%">🚗</i></div>`;}
// «Еду сам»: выезд оплачен, попытка засчитана — дальше 3D; итог приходит в recAfterRace
function recDrive(s,k){if(!REC_DRV[k]||recCan(s,k))return false;const sp=recRunSpec(s,k);if(!sp)return false;const ctx=recBegin(s,k);if(!ctx)return false;
  ctx.D={n:meName(s),sk:1,id:null,me:1};s.recRun={k,t:ctx.t};
  try{startRace({rc:recRunRc(s,k,sp,ctx),mode:'drive',entries:[{drv:'me',md:sp.md,prep:sp.prep,tyre:'hard',gear:1}]});REC_CTX=ctx;return true;}
  catch(e){console.warn('recDrive',e);REC_CTX=null;s.recRun=null;recEnd(s,ctx,recRoll(ctx));return false;}}
let REC_CTX=null;
function recAfterRace(rc,o,quit){const s=G;if(!s)return;try{closeSheet();}catch(_){errQuiet(_);}const ctx=REC_CTX;REC_CTX=null;s.recRun=null;
  if(!ctx){render();return;}
  if(!o||(o.res==='dnf'&&o.quit)){// сошли с прямой сами: попытка засчитана, машина цела
    pushEvent({own:1,noArt:1,kicker:'Попытка рекорда',title:`${ctx.C.n}: заезд прерван`,deck:`«${ctx.E.name}» · ${ctx.where}`,
      text:`Вы ушли с прямой, не пройдя мерный участок до второго флага. Машина цела, рекорд остался прежним: ${fmtN(Math.round(ctx.cur.v))} ${ctx.C.un} — ${ctx.cur.who}.\nВыезд стоил ${money(ctx.fee)}; следующая попытка — через ${ctx.C.cool} мес.`,choices:[['Ясно','ok']]},true);save();render();return;}
  // 0.74: суточный рекорд — смена пройдена, но сутки машина должна выдержать сама (та же вероятность, что у попытки без вас)
  if(ctx.k==='h24'&&o.res!=='dnf'&&Math.random()>clamp(0.5+0.5*ctx.E.rel,0.3,0.97))o={res:'dnf',crash:false};
  const out=recEnd(s,ctx,o.res==='dnf'?{res:'dnf',crash:!!o.crash}:{v:o.v});
  if(o.inj||o.mInj)try{injApply(s,rc,[{you:true,drvId:'me',drv:meName(s),name:s.company,label:ctx.E.name,inj:o.inj,mInj:o.mInj}]);}catch(e){console.warn('recInj',e);}
  try{if(out&&out.res==='rec')celebrate('Мировой рекорд!',`${fmtN(out.v)} ${ctx.C.un} · ${ctx.where}`,'🏁','duel');}catch(_){errQuiet(_);}
  save();render();}
