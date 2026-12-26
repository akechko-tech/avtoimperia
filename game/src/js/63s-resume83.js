/* ================= 0.83 · 83.44 п. 3, 83.4 п. 2: ОБОРВАННУЮ ГОНКУ — ПРОДОЛЖИТЬ С ТОГО ЖЕ МЕСТА =================
   Северная петля целиком — девять минут; терять их из-за закрытого браузера нельзя. Раз в 10 секунд заезд записывается в память телефона:
   место, ход, круги, шины, бак, повреждения каждой машины и погода. После обрыва — «Продолжить с 62 %»; обрыв не дальше 10 секунд назад.
   Записывается только простое: числа, слова, короткие ряды чисел. Машина, её облик и трасса строятся заново по заявке — они те же.
   Не записывается: игрок в боксах (последняя запись — до заезда), первые 15 секунд, меньше десятой доли пути, дуэли и рекорды. */
const RES83={k:'avt-race83',every:10,min:0.1};
const RES83_NO=new Set(['fin','ln83','t0']),RES83_R=['t','time','rainK','wetK','fogK','hz0','relRef','endT','ld83','finT83','inc82'];
function resCar83(c){const o={};for(const k in c){if(RES83_NO.has(k))continue;const v=c[k],t=typeof v;if(t==='number'){if(isFinite(v))o[k]=Math.abs(v)>1e4?Math.round(v*100)/100:+v.toPrecision(8);}else if(t==='boolean'||t==='string'&&v.length<40)o[k]=v;else if(v===null)o[k]=null;
    else if(Array.isArray(v)&&v.length<=8&&v.every(x=>typeof x==='number'&&isFinite(x)))o[k]=v.map(x=>+x.toPrecision(7));}
  if(c.fin!==null&&c.fin!==undefined)o.fin=c.fin;if(c.dnf)o.dnf=typeof c.dnf==='string'?c.dnf:1;return o;}
function resPct83(){const me=R&&R.me;return me&&R.trk?clamp(me.prog/R.trk.raceLen,0,1):0;}
function resSnap83(){if(!R||R.done||R.demo||R.replay||R.film||R.mode!=='drive'||!R.me||R.rc.dx||R.rc.rec||R.t<15)return null;const me=R.me,p=resPct83();if(p<RES83.min||me.dnf||me.fin!==null||me.pitRail||me.outT>0&&me.fallen)return null;
  const o={v:1,key:R.rc.key,m:mi(G),n:R.trk.n,len:Math.round(R.trk.len),pct:Math.round(p*100),R:{},c:R.cars.map(resCar83)};for(const k of RES83_R)if(typeof R[k]==='number'||typeof R[k]==='boolean')o.R[k]=R[k];return o;}
function resPut83(o){if(!SESS82.on)return RES83.mem=o;try{if(o===null)localStorage.removeItem(RES83.k);else localStorage.setItem(RES83.k,JSON.stringify(o));}catch(e){errQuiet(e);}return o;}
function resGet83(key,m){let o=RES83.mem||null;if(SESS82.on)o=sess82Get(RES83.k);return o&&o.v===1&&o.key===key&&(m===undefined||o.m===m)?o:null;}
/* вернуть запись в только что начатый заезд; false — трасса или состав другие, едем с начала */
function resApply83(o){if(!R||!o||o.key!==R.rc.key||R.trk.n!==o.n||R.cars.length!==o.c.length||!R.me)return false;const left=R.cars.slice(),pair=[];
  const take=f=>{for(const s of o.c){if(pair.some(p=>p[1]===s))continue;const i=left.findIndex(c=>f(c,s));if(i>=0)pair.push([left.splice(i,1)[0],s]);}};
  take((c,s)=>!!c.player===!!s.player&&!!c.player);take((c,s)=>c.you&&s.you&&c.drvId===s.drvId);take((c,s)=>!c.you&&!s.you&&c.label===s.label&&c.drvName===s.drvName);take((c,s)=>!!c.you===!!s.you);if(pair.length!==R.cars.length)return false;
  for(const [c,s] of pair){for(const k in s)if(!(typeof c[k]==='object'&&c[k]!==null&&!Array.isArray(c[k])))c[k]=s[k];
    if(!('fin' in s))c.fin=null;c.box81=null;c.ln83=null;if(c.pitRail){c.pitRail=0;c.pitT=0;c.parIn=false;c.st2=0;c.lat=0;const T=R.trk,p=T.pts[c.idx];c.x=p[0];c.z=p[2];c.vx=Math.max(c.vx,20);c.wantPit=false;}}
  for(const k in o.R)R[k]=o.R[k];if(R.film)try{filmSkip();}catch(e){errQuiet(e);}R.cars.sort((a,b)=>b.prog-a.prog);R.follow=R.me;R.res83=3;R.back83=(R.back83||0)+1;return true;}
let RES83_T=0;
{const f0=raceTick;raceTick=function(dt){if(R&&R.res83>0){R.res83-=dt;R.time-=dt;R.t-=dt;const k=Math.ceil(R.res83);if(R.res83>0)rMsgT(`ПРОДОЛЖАЕМ ЧЕРЕЗ ${k}`,0.4);else rMsg('ПОЕХАЛИ!',1.2);return;}
    const r=f0.apply(this,arguments);try{if(R&&R.mode==='drive'&&!R.done&&R.time-(R.sv83||0)>=RES83.every){R.sv83=R.time;const o=resSnap83();if(o)resPut83(o);}}catch(e){errQuiet(e);}return r;};}
{const f0=finishRace;finishRace=function(){const own=R&&!R.demo&&R.mode==='drive';const r=f0.apply(this,arguments);if(own&&!R)resPut83(null);return r;};}
// ответы: «Продолжить с N %» — первым, «Проехать заново» — вторым
{const f0=rzChoices83;rzChoices83=function(s,o){const c=f0.apply(this,arguments);try{const S=o&&resGet83(o.key,o.m);if(S)c.unshift([`Продолжить с ${S.pct} %`,'rz82:cont']);}catch(e){errQuiet(e);}return c;};}
{const f0=rzEvent83;rzEvent83=function(s,o,last){const e=f0.apply(this,arguments);if(last)e.choices=rzChoices83(s,o).filter(c=>c[1]!=='rz82:later');return e;};}
{const f0=rzClear83;rzClear83=function(){resPut83(null);return f0.apply(this,arguments);};}
function resGo83(st,S){realLoad(st.rc,()=>{const keep=S;startRace(st);let ok=false;try{ok=resApply83(keep);}catch(e){errNote(e,'продолжение гонки');}if(ok)resPut83(keep);else{rMsg('ПРОДОЛЖИТЬ НЕ ВЫШЛО — ЕДЕМ С НАЧАЛА',2.5);resPut83(null);}});}
{const f0=sess82Go;sess82Go=function(key){const s=G,o=s.rz83||sess82Get(SESS82.rk);if(key!=='rz82:cont'){if(key==='rz82:calc'||key==='rz82:drive')resPut83(null);return f0.apply(this,arguments);}
    const S=o&&resGet83(o.key,o.m),st=o&&sess82Setup(o);if(!S||!st||(s.raceDone||{})[o.key]!==undefined)return f0.call(this,'rz82:drive');delete s.rz83;s.pending.shift();save();render();stopAuto();resGo83(st,S);};}
