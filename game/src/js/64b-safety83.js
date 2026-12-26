/* ===== 0.83 (ТЗ 83.25, п. 5): МАШИНА БЕЗОПАСНОСТИ ПОСЛЕ ТЯЖЁЛОЙ АВАРИИ =====
   С года, когда её стали выпускать в этой серии: авария на трассе — жёлтый флаг, впереди лидера выезжает машина безопасности, поле собирается за ней
   в колонну, обгон запрещён, боксы открыты. Убрали обломки — зелёный флаг. За заезд — не больше одного раза, не в начале и не под конец: заезд — пять минут.
   Годы — по памяти, сверить: NASCAR — 1966, «Инди» — 1979 (колонна за пейс-каром), Ле-Ман и выносливость — 1981, «Формула-1» — 1993, туринг — 1990.
   Фальстарт (п. 4): строй 0.83 до зелёного флага ведёт сама игра, обогнать лидера нельзя — штрафовать не за что. */
const SCY83={stock:1966,open:1979,gt:1981,form:1993,single:1993,tour:1990},SC83={gap:11,ahead:30,min:13,max:26,p:{stock:.9,open:.8,gt:.55,form:.6,single:.5,tour:.5}};
function scYear83(rc){return SCY83[aeroCls82(rc)]||0;}
function scOk83(){const T=R&&R.trk,rc=R&&R.rc;if(!T||!T.closed||!rc||R.rec||rc.dx||rc.match||R.demo||R.sc83||R.dcs83)return false;const y=scYear83(rc);if(!y||rc.y<y||T.len<1200)return false;if(R.scn&&(R.scn.greenAt===null&&R.scn.st==='rolling'||R.scn.timed||R.scn.neutral))return false;const L=leadCar83();if(!L)return false;const p=L.prog/T.raceLen;return p>.1&&p<.68;}
function leadCar83(){let b=null;for(const c of R.cars)if(!c.dnf&&c.fin===null&&!c.pitRail&&(!b||c.prog>b.prog))b=c;return b;}
function scStart83(why){const L=leadCar83(),T=R.trk;if(!L)return;const y=R.rc.y,k=aeroCls82(R.rc),pace=k==='stock'||k==='open';const v=clamp(L.vtop*.28,18,26);R.sc83={t:0,v,why:why||'',st:'on',k:pace?'pace':'sc',s:L.prog+SC83.ahead+v*1.5};
  try{const P=scnPaceCar();P.fl=undefined;R.pace=P;formPut83(P,T,R.sc83.s,0,v,0);}catch(e){errQuiet(e);}
  if(R.mode!=='sim'){rMsg('ЖЁЛТЫЙ ФЛАГ!',2);rMsgT(`${pace?'Пейс-кар':'Машина безопасности'} на трассе: обгон запрещён, боксы открыты`,4);try{auSfx('tick',.6);}catch(e){errQuiet(e);}}void y;}
// такт: колонна за лидером. Кто далеко — догоняет быстрее, но не обгоняет; кто в боксах — не в счёт
function scTick83(dt){const S=R.sc83,T=R.trk;if(!S||S.st==='off')return;S.t+=dt;const L=R.cars.filter(c=>!c.dnf&&c.fin===null&&!c.pitRail).sort((a,b)=>b.prog-a.prog);if(!L.length){S.st='off';return;}
  const lead=L[0];if(S.st==='on'){S.s=Math.max(S.s,lead.prog+8);S.s+=S.v*(S.s-lead.prog>SC83.ahead+14?.55:1)*dt;if(R.pace)formPut83(R.pace,T,S.s,0,S.v,dt);
    let far=0;for(let i=0;i<L.length;i++){const c=L[i],to=i?L[i-1].prog-SC83.gap:S.s-SC83.ahead,g=to-c.prog;const cap=g>0?Math.min(S.v*2.6,S.v+g*.3):Math.max(8,S.v+g*.5);c.vCap=cap;c.sc83=1;const lag=lead.prog-c.prog-i*SC83.gap;if(lag>70&&lag<T.len*.7)far++;}
    if(S.t>SC83.min&&far<=Math.max(1,Math.floor(L.length*.2))||S.t>SC83.max){S.st='in';S.ti=S.t;if(R.mode!=='sim')rMsgT('Машина безопасности уходит в боксы',2);}}
  else if(S.st==='in'){const u=clamp((S.t-S.ti)/2.4,0,1),sd=T.pit&&T.pit.sd?T.pit.sd:-1;S.s+=S.v*1.25*dt;if(R.pace)formPut83(R.pace,T,S.s,sd*u*(T.W/2+2.4),S.v,dt);for(let i=0;i<L.length;i++){const c=L[i],g=(i?L[i-1].prog-SC83.gap:lead.prog)-c.prog;c.vCap=i?Math.max(8,S.v+g*.4):S.v*1.05;}
    if(u>=1){S.st='off';S.te=S.t;R.pace=null;R.cars.forEach(c=>{if(c.sc83){c.vCap=0;c.sc83=0;}});if(R.mode!=='sim'){rMsg('ЗЕЛЁНЫЙ ФЛАГ!',1.8);try{auSfx('cheer',1);}catch(e){errQuiet(e);}}}}}
{const f0=raceTick;raceTick=function(dt){const n0=R&&!R.done&&!R.sc83&&!R.dcs83?R.cars.reduce((a,c)=>a+(c.dnf&&!c.scSeen83?1:0),0):0;const r=f0.apply(this,arguments);try{if(R&&!R.done&&R.t>=0){
    if(R.sc83)scTick83(dt);else for(const c of R.cars){if(!c.dnf||c.scSeen83)continue;c.scSeen83=1;if(!/авари|удар|столк|вылет|перевер|ранен|разб/i.test(String(c.dnf)))continue;if(!scOk83())continue;if(hashStr(R.rc.key+'|'+(c.num||0)+'|'+(c.drvName||''))%100<100*(SC83.p[aeroCls82(R.rc)]||0))scStart83(c.dnf);else R.dcs83=1;break;}}}catch(e){errQuiet(e);}void n0;return r;};}
