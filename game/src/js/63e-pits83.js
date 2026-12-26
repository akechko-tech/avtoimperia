/* ================= 0.83: БОКСЫ — ЧЕСТНЫЙ ПРОГНОЗ, ПЛАН КОМАНДЫ, РУКА ПИЛОТА (ТЗ 83.7, 83.15, 83.16, 83.26–83.30) =================
   Было: прогноз расхода — «полный газ весь круг», в 1,5–5 раз больше настоящего: в боксы разом ехало всё поле с баком на две трети; одна
   остановка отнимала 12–21 % заезда (в истории 0,5–4 %), внутри пит-лейна все ехали секунда в секунду, курс прыгал до 20° за кадр,
   на 27 картах машина игрока застывала навсегда, шин не хватало на круг.
   Стало:
   • расход впереди — по своему настоящему расходу за пройденное; бак подобран так, что нужна одна остановка, и окно для неё — весь заезд,
     кроме последнего круга;
   • у каждой машины — свой круг остановки: машины одной команды разведены; бокс у каждой свой, если ряд боксов вмещает;
   • цена остановки — доля заезда: стоянка на экране 2–6 с, в пит-лейне едут быстро, а зона ограничения (с года, когда оно появилось) — у бокса;
   • торможение, остановка на отметке, трогание — по параметрам пилота; автопилот игрока — рука его пилота;
   • шин хватает на полтора круга любому и на два с лишним — обычному. */
// ---------- пит-лейн: снять машину, сторож ----------
function pitOff83(c){c.pitRail=0;c.pl81=null;c.pitT=0;c.autoPit=false;c.pitCall=false;c.job81=null;c.ghostT=Math.max(c.ghostT||0,1.5);c.lv83=0;}
{const f0=respawn;respawn=function(c){if(c.pitRail)pitOff83(c);return f0.apply(this,arguments);};}
// один и тот же возврат больше трёх раз за десять секунд — не место, а ошибка: машину ставят дальше по дороге
{const f0=respawnAt;respawnAt=function(c,i,lap){if(c&&c.player&&R){const H=c.rs83=(c.rs83||[]).filter(x=>R.time-x.t<10);H.push({t:R.time,i});if(H.filter(x=>Math.abs(x.i-i)<12).length>3){errQuiet(new Error('возврат в одно место '+(R.rc&&R.rc.key)+' '+i));i=R.trk.closed?(i+Math.round(60/R.trk.step))%R.trk.n:Math.min(R.trk.n-1,i+Math.round(60/R.trk.step));c.rs83=[];}}return f0.call(this,c,i,lap);};}
// ---------- расход: прогноз по настоящему ----------
// доля «полного газа» на круге этой машины: где разгон — газ, на полном ходу — сколько держит скорость, перед поворотом — почти ноль
const FU83={road:0.42,oval:0.74};
function fuelU83(c,T){const d=T.rc&&T.rc.t==='oval'?FU83.oval:FU83.road;try{const tm=etaProf82(c,T),n=T.n,st=T.step,P=Math.max(1e4,c.P||1e5),m=c.m||900,RD=road82(T);let s=0,k=0;const cum=new Float32Array(n+1);
    for(let i=0;i<n;i+=2){const v=st/Math.max(1e-3,tm[i+1]-tm[i]),j=(i+2)%n,v2=st/Math.max(1e-3,tm[j+1]-tm[j]);if(!isFinite(v)||!isFinite(v2)){cum[i+1]=cum[i+2>n?n:i+2]=s;continue;}const a=(v2*v2-v*v)/(4*st),need=((c.kd||0.4)*v*v+(c.crr||0.015)*m*GRAV+m*a)*v/P,grp=0.88*(RD.dry[j]||0.9)*(c.grip||1)*m*GRAV*0.55*Math.max(v,6)/P,thr=clamp(Math.min(a>0.15?Math.max(0.9,need):need,grp),0,1);/* газ не больше, чем держат задние колёса */s+=0.06+0.94*thr*(0.4+0.6*0.85);k++;cum[i+1]=cum[i+2>n?n:i+2]=s;}
    c.cum83=cum;return k?clamp(s/k*(T.rc&&T.rc.t==='oval'?1.04:0.86)/* поток, осторожность, раскат — по замеру живого заезда */,0.12,0.95):d;}catch(e){errQuiet(e);return d;}}
// расход на метр: до четверти круга — расчётный, дальше — свой средний
function fuelPer83(c){if(!c.fuelRate)return 0;const T=R&&R.trk,u0=c.fu083||(c.fu083=T?fuelU83(c,T):0.5),D=c.fuD83||0,k=T?clamp(D/Math.max(200,T.len*0.6),0,1):0;return c.fuelRate*(u0*(1-k)+(D>1?c.fuF83/D/c.fuelRate:u0)*k);}
// ---------- бак и шины на заезд ----------
function stops83(trk,rc){return !!(trk&&trk.cfg&&trk.cfg.pits&&trk.cfg.laps>1&&!noStopGP82(rc)&&pitProc81(rc).fuel!=='none');}
{const f0=wearSetup;wearSetup=function(c,trk,rc){const r=f0.apply(this,arguments);try{if(!trk.cfg.pits||c.noStop82)return r;const L=trk.cfg.laps,len=trk.raceLen/L;
    c.fu083=c.fuelRate?fuelU83(c,trk):0;
    if(c.fuelRate&&stops83(trk,rc)){const full=100/(c.fuelRate*trk.raceLen);   // сколько гонок на полном газу держит бак — прежний расчёт по километрам и мотору
      if(full<1)c.fuelRate=(L===2?74:L<9?96/(L-1):100/(0.72*L))/(len*c.fu083);
      else c.fuelRate=Math.min(c.fuelRate,100/(1.12*trk.raceLen*c.fu083));}
    else if(c.fuelRate)c.fuelRate=Math.min(c.fuelRate,100/(1.12*trk.raceLen*c.fu083));
    if(c.tyreRate&&!noStopGP82(rc)){const k=c.tyreRate*len;c.tyreRate=clamp(k,stops83(trk,rc)?15:0,27)/len;}}catch(e){errQuiet(e);}return r;};}
// один круг стирает шину не больше чем на две трети, как бы ни скользили; мокрая дорога бережёт протектор
{const f0=twWear;twWear=function(c,inc){if(R&&R.trk&&R.trk.cfg.pits&&!c.noStop82){if(c.tl83!==c.lap){c.tl83=c.lap;c.t083=c.tyre||0;}const w=(c.tyre||0)-c.t083;let k=w<=0?1:w<40?1:w<55?0.55:0.25;if(R.wetK>0)k*=1-0.3*R.wetK;arguments[1]=inc*k;}return f0.apply(this,arguments);};}
// первая четверть круга показывает, сколько поле тратит на самом деле (дождь, поток, темп года): остаток круга доводит расход до задуманного —
// одной мерой для всех, свой стиль езды у каждого остаётся
function fuelTune83(T){if(R.fuT83||!stops83(T,R.rc))return;const L=R.cars.filter(c=>c.fuelRate&&!c.dnf&&!(c.player&&R.mode==='drive')&&(c.fuD83||0)>T.len*0.4&&c.prog<T.len*0.8);if(L.length<Math.min(4,R.cars.length*0.4))return;R.fuT83=1;
  // ждали на этом куске круга столько-то — потратили столько-то
  const q=L.map(c=>{const C=c.cum83,n=T.n,at=x=>C[Math.min(n,Math.round(x/T.step))]/C[n],e=C&&C[n]>0?at(c.prog)-at(T.len*0.12):c.prog/T.len-0.12;return {m:c.fuF83/(c.fuelRate*c.fu083*T.len*Math.max(0.05,e)),e};}).sort((a,b)=>a.m-b.m)[Math.floor(L.length/2)],m=clamp(q.m,0.4,2),k=clamp(1/m,0.55,1.8);R.fuK83=[m,k];
  for(const c of R.cars)if(c.fuelRate){c.fuelRate*=k;c.fu083*=m;if(c.fuF83)c.fuF83*=k;c.fu083=clamp(c.fu083,0.05,1);}
  planMake83();}
// ---------- план: на каком круге заезжает каждая машина ----------
const PLAN83=[['split','Развести'],['calc','Все по расчёту'],['hand','Вручную']];
function planLaps83(c,T){const L=T.cfg.laps,lf=fuelPer83(c)*T.len,out=[];if(!(lf>0)||lf*L<=103)return out;for(let k=0;k<L-1;k++)if((k+1)*lf<=93&&(L-1-k)*lf<=97)out.push(k);return out;}
function planMake83(){if(!R||!R.trk||!R.trk.cfg||!stops83(R.trk,R.rc))return;const T=R.trk,by={},how=(G&&G.tm&&G.tm.pit83)||'split';
  // свои — по порядку заявки, машина игрока выбирает круг первой: так план виден ещё до старта
  const E=(R.setup&&R.setup.entries||[]).map(e=>e.drv),ord=c=>c.you?(c.player?-1:Math.max(0,E.indexOf(c.drvId))):99;
  for(const c of R.cars.slice().sort((a,b)=>ord(a)-ord(b))){const F=planLaps83(c,T);c.plan83=null;if(!F.length)continue;const key=c.you?'@you':(c.name||'')+'|'+(c.priv?c.num:''),B=by[key]=by[key]||[];
    if(c.you&&how==='hand')continue;
    const best=F[Math.floor(F.length/2)],hs=attr81Hash((c.drvId||c.drvName||c.label||'')+'|pit|'+(R.rc.key||'')),own=c.you?best:F[Math.floor(hs*F.length)];
    let k=c.you&&how==='calc'?best:own;if(!(c.you&&how==='calc')&&B.length){const free=F.filter(x=>!B.includes(x));if(free.length&&B.includes(k))k=free.sort((a,b)=>Math.abs(a-best)-Math.abs(b-best))[0];}
    B.push(k);c.plan83=k;}}
function planPit83(c,T){return c.plan83!=null&&c.lap===c.plan83&&!(c.pitN>0)&&!!c.fuelRate&&c.fuel<Math.max(0,T.raceLen-c.prog)*fuelPer83(c)+3;}
{const f0=startRace;startRace=function(){const r=f0.apply(this,arguments);try{if(R&&!R.done)planMake83();}catch(e){errNote(e,'план боксов');}return r;};}
// у каждой машины свой бокс, если ряд вмещает (в заезде два-три круга, ждать свою машину некогда)
function plOwn83(c){const T=R&&R.trk;if(!T||!T.pl)return null;const P=T.pl;if(P.own83===undefined||P.ownN83!==R.cars.length){P.own83=R.cars.length*6.6<=P.sB1-P.sB0;P.ownN83=R.cars.length;}return P.own83?'c'+c.num+'|'+R.cars.indexOf(c):null;}
// ---------- рука пилота ----------
/* 83.29 п. 3: мастера боксов — только по источнику. Конкурс пит-стопов в Индианаполисе (с 1977 года): победы до 1999 года — Салливан 4, Ансер-младший 3, Мирс, Резерфорд и Вильнёв по 2,
   Гудьир — 1 (Википедия, «Pit Stop Challenge»). Поправка — в пунктах к «заезду» и «выезду». Других подтверждённых имён не нашлось: у остальных — только расчёт. */
const PITM83={'Дэнни Салливан':6,'Эл Ансер-младший':5,'Рик Мирс':4,'Джонни Резерфорд':4,'Жак Вильнёв':4,'Скотт Гудьир':2};
function pitM83(n){return (PITM83[n]||0)/49;}
function pitMan83(c){if(c.man83)return c.man83;let a=null;try{a=!globalThis.ATTR81_OFF&&carAttr81(c);}catch(e){errQuiet(e);}a=a||{brk:75,spd:75,exp:75,start:75};const q=x=>clamp((x-50)/49,0,1);
  const M=pitM83(c.drvName||(DRIVERS.find(d=>d.id===c.drvId)||{}).n),e=Math.min(1,0.5*q(a.brk)+0.25*q(a.spd)+0.25*q(a.exp)+M),o=Math.min(1,0.65*q(a.start)+0.35*q(a.spd)+M);
  return c.man83={dec:7.6+2.4*e,acc:4.6+2.2*o,vk:0.93+0.07*(0.5*q(a.spd)+0.5*q(a.exp)),react:0.9-0.7*q(a.start),miss:0.16*(1-q(a.exp)),in:Math.round(50+49*e),out:Math.round(50+49*o)};}
function pitMiss83(c){c.miss83=0;const K=pitMan83(c);if(Math.random()<K.miss){c.miss83=0.6+Math.random()*0.9;if(c.player)rMsg('ПРОМАХ МИМО ОТМЕТКИ — БРИГАДА ПЕРЕБЕГАЕТ',1.4);}return c.miss83;}
{const f0=pitDone;pitDone=function(c){const r=f0.apply(this,arguments);if(c&&R)c.go83=R.time+pitMan83(c).react;return r;};}
// ход в пит-лейне: до ограничений — как позволяют пилот и место; с ограничением — предел у своего бокса, дальше — быстро
const PSP83={v:48,oval:60,k:0.72,zone:26};
function pitSpeed83(c,T,bx){const K=pitMan83(c),lim=pitVLim(c),fast=Math.min(R.rc&&R.rc.t==='oval'?PSP83.oval:PSP83.v,(c.vtop||30)*PSP83.k)*K.vk,has=!!(typeof plLimit81==='function'&&plLimit81(R.rc))||!!(pitProc81()&&pitProc81().vlim);
  if(!has)return Math.max(lim,fast);const d=Math.abs(bx.s-c.pS)-PSP83.zone;if(d<=0)return lim;return Math.min(Math.max(lim,fast),c.pitRail===1?Math.sqrt(lim*lim+2*K.dec*d):1e9);}
// скорость, с которой пилот приходит на съезд: до бокса надо успеть остановиться, до зоны ограничения — сбросить
function pitEntry83(c,T){if(!T.pl)return pitVLim(c)+6;try{const bx=plBox81(c,T),K=pitMan83(c),S=T.pl,fast=Math.min(R.rc&&R.rc.t==='oval'?PSP83.oval:PSP83.v,(c.vtop||30)*PSP83.k)*K.vk,stop=Math.sqrt(2*K.dec*0.6*Math.max(20,bx.s-S.s0));return Math.max(pitVLim(c)+4,Math.min(fast,stop));}catch(e){errQuiet(e);return pitVLim(c)+6;}}
PLN81.dec=9;PLN81.relBack=22;
// ---------- движение в пит-лейне без рывков (83.15) ----------
function pitSide83(c,tgt,v,dt){if(c.lv83===undefined||!(c.rail83===R)){c.lv83=0;}const d=tgt-c.pLat,mx=clamp(v*0.22,1.3,5),a=7,want=clamp(Math.sign(d)*Math.sqrt(2*a*0.6*Math.abs(d)),-mx,mx);c.lv83+=clamp(want-c.lv83,-a*dt,a*dt);
  let s=c.lv83*dt;if(Math.abs(s)>Math.abs(d)&&s*d>0){s=d;c.lv83=0;}return s;}
function pitPose83(c,y,tx,tz,nx,nz,v,sd,dt){const m=0.6*dt,tr=Math.atan2(tx,tz);if(c.dy83===undefined){c.dy83=c.y===undefined?0:c.y-y;c.yr83=clamp(angWrap(c.yaw-tr),-0.6,0.6);}
  c.dy83-=clamp(c.dy83,-m,m);c.y=y+c.dy83;const l=(c.lv83||0)*sd,want=v>0.3?angWrap(Math.atan2(tx*v+nx*l,tz*v+nz*l)-tr):c.yr83,k=0.7*dt;   // курс к дорожке поворачивается не быстрее 40° в секунду
  c.yr83+=clamp(want-c.yr83,-k,k);c.yaw=angWrap(tr+c.yr83);}
{const f0=pitTryEnter;pitTryEnter=function(c,T){const r=f0.apply(this,arguments);if(r){c.dy83=undefined;const j=c.idx,t=T.T[j],nn=T.N[j];c.lv83=clamp((nn[0]*(Math.sin(c.yaw)*c.vx)+nn[1]*(Math.cos(c.yaw)*c.vx))*T.pit.sd,-6,6);c.rail83=R;pitLog83(c,'in');}return r;};}
// ---------- стоянка на экране: 2–6 с, отношения сохраняются ----------
pitShown81=function(real){return real<=2?real:2+3*clamp(Math.log(real/2)/Math.log(90),0,1.35);};
// ---------- время заезда, стоянки и выезда; лучшие боксы ----------
function pitLog83(c,k){if(!R||R.mode==='sim')return;const t=R.time;if(k==='in'){c.pl83={i:t};return;}const L=c.pl83;if(!L)return;if(k==='box')L.b=t;else if(k==='out')L.o=t;else if(k==='end'){if(!(L.b>0)||!(L.o>0)){c.pl83=null;return;}
    const q={c,n:c.drvName||c.label,in:L.b-L.i,st:L.o-L.b,out:t-L.o,all:t-L.i,you:!!c.you};(R.pits83=R.pits83||[]).push(q);c.pl83=null;
    if(c.player&&R.mode==='drive'){const f=x=>x.toFixed(1).replace('.',','),pl=R.pits83.filter(x=>x.all<q.all).length+1,W=['ПЕРВЫЙ','ВТОРОЙ','ТРЕТИЙ'];rMsg(`ЗАЕЗД ${f(q.in)} · СТОЯНКА ${f(q.st)} · ВЫЕЗД ${f(q.out)} С${R.pits83.length>2&&pl<=3?' — '+W[pl-1]+' В ПОЛЕ':''}`,3);}}}
function pitBest83(){const L=R&&R.pits83;if(!L||!L.length)return null;const b=L.slice().sort((a,z)=>a.all-z.all)[0];return {n:b.n,t:b.all,you:b.you};}
// ---------- каждый шаг: свой расход, советы ----------
{const f0=raceTick;raceTick=function(dt){const r=f0.apply(this,arguments);try{if(R&&!R.done&&R.trk){const T=R.trk;
      for(const c of R.cars){if(!c.fuelRate)continue;const f=c.fuel,p=c.prog;if(c.fl83!==undefined&&!c.pitRail){const df=c.fl83-f,dp=p-c.pp83;if(df>=0&&dp>0&&dp<60&&p>T.len*0.12){/* разгон с места не в счёт */c.fuF83=(c.fuF83||0)+df;c.fuD83=(c.fuD83||0)+dp;}}c.fl83=f;c.pp83=p;}
      fuelTune83(T);
      const me=R.me;if(me&&R.mode==='drive'&&T.pit&&!me.pitRail&&!me.punct&&me.fin===null&&!me.dnf&&T.cfg.laps>1){const s=((me.prog%T.len)+T.len)%T.len;   // шины до конца круга (83.26, п. 4)
        if(s>T.len*0.35&&s<T.len*0.85&&me.adv83!==me.lap){const w=(me.tyre||0)-(me.t083||0),need=w/s*(T.len-s);if(me.tyre>60){me.adv83=me.lap;const over=me.tyre+need-100;rMsg(over>0?`СБАВЬТЕ: ШИН НЕ ХВАТИТ НА ${(over/Math.max(0.01,w/s)/1000).toFixed(1).replace('.',',')} КМ`:'ШИН ХВАТИТ ДО КОНЦА КРУГА',2.4);}}}
      autoPit83(dt);}}catch(e){errQuiet(e);}return r;};}
// ---------- автопилот заезда: быстро, но под ту машину, какая есть ----------
function autoPit83(dt){const c=R.me;if(!c||!c.apit||c.pitRail){if(c)c.ap83=0;return;}
  // развернуло или увело с дороги — автопилот сам возвращает машину и едет дальше
  const T=R.trk,wrong=Math.abs(angWrap(c.yaw-Math.atan2(T.T[c.idx][0],T.T[c.idx][1])))>1.3;c.ap83=(wrong||latOut(c,T)>4||c.vx<1)&&!(c.stopT>0)&&c.inWater!==2?(c.ap83||0)+dt:0;
  if(c.ap83>2.2){c.ap83=0;const a=c.autoPit;respawnAt(c,c.goodIdx>=0?c.goodIdx:c.idx,c.goodLap);c.autoPit=a;c.pitCall=true;c.ghostT=2;}}
{const f0=playerControl;playerControl=function(c,dt){const was=c&&c.apit;if(was===1&&c.autoPit&&R&&R.mode==='drive'&&!c.pitRail){const k=rKeys.left||rKeys.right||rKeys.brake;   // руль или тормоз — управление снова у игрока
      if(k&&!c.apK83){c.apN83=(c.apN83||0)+dt;if(c.apN83>0.12){c.autoPit=false;c.pitCall=false;c.apit=0;c.apN83=0;rMsg('РУЛЬ У ВАС · «В БОКСЫ» — ВЕРНУТЬ АВТОПИЛОТ',1.6);}}else{c.apN83=0;if(!k)c.apK83=0;}}
    else if(c)c.apK83=rKeys.left||rKeys.right||rKeys.brake?1:0;return f0.apply(this,arguments);};}
// обод или спущенная шина — к боксам тихо и у внешнего края
{const f0=aiControl;aiControl=function(c,T,dt){const r=f0.apply(this,arguments);try{if(c.player&&c.apit&&c.punct&&!c.pitRail){const lim=c.flat||twRimN(c)?17:22;if(c.vx>lim){c.thr=0;if(c.vx>lim+4)c.brk=Math.max(c.brk||0,0.35);}}}catch(e){errQuiet(e);}return r;};}
// удар сзади, пока ведёт автопилот, машину не ломает
{const f0=carsCollide;carsCollide=function(A,B){const a=A&&A.player&&A.apit?A:B&&B.player&&B.apit?B:null,d=a?a.dmg:0,r=f0.apply(this,arguments);if(a&&a.dmg>d+4)a.dmg=d+4;return r;};}
// ---------- заявка: план боксов команды ----------
{const f0=scnSetupHTML;scnSetupHTML=function(rc){const h=f0.apply(this,arguments);try{if(!RS||!rc||!G||G.mode==='racer')return h;const cfg=trackCfg(rc);if(!stops83({cfg},rc)||(typeof lapsOf83==='function'&&(cfg.laps=lapsOf83(rc,cfg))<2))return h;const v=(G.tm&&G.tm.pit83)||'split',n=RS.entries.length,L=cfg.laps,NM={split:n>1?'каждая машина — на своём круге':'на лучшем круге',calc:'все на одном, лучшем круге',hand:'зовёте сами, кнопкой'};
    const c=`<div class="label" style="margin-top:10px">Боксы</div><div class="chips">${PLAN83.map(p=>`<button class="chip ${v===p[0]?'on':''}" data-act="pit83" data-v="${p[0]}">${p[1]}<small>${NM[p[0]]}</small></button>`).join('')}</div><p class="small muted">${L>2?`Одна остановка за заезд, в конце любого круга, кроме последнего.`:'Одна остановка — в конце первого круга.'}${(q=>q?` <b>План: ${q} круг.</b> Хватит бака на всю гонку — машина не остановится.`:'')(planView83(rc,RS.entries,L,v))} Остановка заменяет все остановки настоящей гонки.</p>`,i=h.lastIndexOf('</div>');return i<0?h+c:h.slice(0,i)+c+h.slice(i);}catch(e){errQuiet(e);return h;}};}
// план до старта: те же круги, что и в заезде, — «Фойт — 1-й круг, Сёртис — 2-й»
function planWho83(e){if(e.drv==='me')return 'Вы';const d=DRIVERS.find(x=>x.id===e.drv),n=d&&d.n||'';const w=n.split(' '),i=w.findIndex((x,k)=>k>0&&/^(де|ди|да|фон|ван|дер|дель|ла|ле)$/i.test(x));return i>0?w.slice(i).join(' '):w[w.length-1];}
function planView83(rc,E,L,how){const lf=L===2?74:L<9?96/(L-1):100/(0.72*L),F=[];for(let k=0;k<L-1;k++)if((k+1)*lf<=93&&(L-1-k)*lf<=97)F.push(k);if(!F.length||how==='hand'||E.length<1)return '';const best=F[Math.floor(F.length/2)],B=[],o=E.slice().sort((a,b)=>(a.drv==='me'?0:1)-(b.drv==='me'?0:1));
  return o.map(e=>{let k=best;if(how!=='calc'&&B.includes(k)){const f=F.filter(x=>!B.includes(x));if(f.length)k=f.sort((a,b)=>Math.abs(a-best)-Math.abs(b-best))[0];}const same=B.includes(k);B.push(k);return `${esc(planWho83(e))} — ${k+1}-й${same&&how!=='calc'?', следом':''}`;}).join(' · ');}
ACT.pit83=d=>{G.tm=G.tm||{};G.tm.pit83=d.v;renderRaceSetup(true);};
// ---------- надписи в пит-лейне: плашкой сверху, в ширину экрана; кнопки «Вернуться на трассу» и знаков поворота там нет ----------
{const f0=pitHUD;pitHUD=function(){const r=f0.apply(this,arguments);try{const el=document.getElementById('rMsg'),on=!!(R&&R.me&&R.me.pitRail&&R.mode==='drive');if(el&&el.classList)el.classList.toggle('pit83',on);}catch(e){errQuiet(e);}return r;};}
{const f0=paceNote;paceNote=function(F){if(F&&F.pitRail)return null;return f0.apply(this,arguments);};}
