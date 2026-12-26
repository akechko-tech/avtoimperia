/* ================= 0.82 · живой заезд, 82.30: ПОЛОМКА В ПУТИ — СНАЧАЛА ОСТАНОВИТЬСЯ САМОМУ =================
   Слово (20 декабря, Петя): «если едешь и начинается поломка, скорость становится ×3 и нельзя управлять». Причина: поломка сразу
   отнимала газ и руль, хотя машина ещё катилась, а время ускорялось вчетверо, пока она на ходу.
   Теперь: машину останавливает игрок — руль и тормоз работают, газ ограничен по виду поломки; ремонт (и ускорение времени) начинается,
   когда машина встала. Десять секунд не тормозит — останавливает водитель, и об этом надпись. */
const REP82={wait:10,vMax:16.7,thr:0.35};
const REP82_CHAS=/рессор|подвеск|колес|кардан|цеп|подшипник/;
function rollStop82(c,dt){if(!R||R.mode!=='drive'||!c.player||!(c.stopT>0)||c.inWater===2||Math.abs(c.vx)<=1.5){if(c.roll82){c.roll82=0;c.rollT82=0;}return false;}
  if(!c.roll82){c.roll82=1;c.rollT82=0;c.rollSaid82=0;}
  if(!(c.brk>0.2))c.rollT82+=dt;
  const chas=REP82_CHAS.test(c.stopWhy||''),stop=c.rollT82>REP82.wait&&/кардан|цеп|подшипник|авари/.test(c.stopWhy||'');/* 0.83 (83.19): газ отнимается только при отказе, с которым ехать нельзя */
  c.thr=Math.min(c.thr,chas?(c.vx>REP82.vMax?0:0.6):/канистр|заправ/.test(c.stopWhy||'')?0:REP82.thr);
  if(stop){c.thr=0;c.brk=Math.max(c.brk,Math.abs(c.vx)>4?0.35:1);if(c.rollSaid82<2){c.rollSaid82=2;rMsg('ВОДИТЕЛЬ ОСТАНАВЛИВАЕТ МАШИНУ',2);}}
  else if(!c.rollSaid82&&R.msgT<0.2){c.rollSaid82=1;rMsg('ПОЛОМКА: '+String(c.stopWhy||'').toUpperCase()+' — ОСТАНОВИТЕСЬ У ОБОЧИНЫ',2.6);}
  return true;}
// поломка, с которой можно ехать (зажигание, карбюратор, клапан): мотор тянет слабее, чинят по кнопке 🔧, когда удобно
const REP82_SOFT=new Set(['зажигание','карбюратор','клапан']);
/* ---------- «24 часа», часы гонки: 82.32 ---------- */
// доля пути лидера: по ней идут часы и погода. Гонка на время — по времени заезда лидера, без потолка; после финиша лидера — дальше тем же ходом
function leadShare82(){const S=R&&R.scn,T=R&&R.trk;if(!S||!T||!T.raceLen)return 0;if(S.lsT===R.time&&S.ls!==undefined)return S.ls;let p=0,f=null;
  for(const c of R.cars){if(c.fin!==null){if(f===null||c.fin<f)f=c.fin;}else if(!c.dnf&&c.prog>0)p=Math.max(p,c.prog/T.raceLen);}
  if(f!==null&&f>5)p=Math.max(1,R.time/f);else p=Math.min(1,p);S.ls=Math.max(S.ls||0,p);S.lsT=R.time;return S.ls;}
// 82.5 п. 6: заезд начался в боксах — на старте игрока толкнули вбок, решётка стоит у съезда, и игра приняла вынос за заезд «на ремонт».
// Первые 300 м (и пока кнопка сервиса не нажата) вынос к пит-лейну — просто вынос
{const f0=pitTryEnter;pitTryEnter=function(c,T){if(c&&c.player&&R&&R.mode==='drive'&&!c.svc&&!c.pitCall&&!c.apit&&c.prog<300&&!c.lap)return false;return f0.apply(this,arguments);};}
