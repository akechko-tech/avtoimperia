/* ================= 0.80, блок 10 (ТЗ 6.9): СУТОЧНЫЙ РЕКОРД — НА КОЛЬЦЕ, СВОЕЙ СМЕНОЙ =================
   Слово автора: «Рекорде чего?.. Я просто ехал по твёрдому плоскому песку вперёд, как и на рекорде скорости. Разницы никакой».
   Было (с 0.74): суточный рекорд за рулём — та же прямая с мерной милей, что у рекорда скорости; сутки машина «выдерживала» по надёжности.
   Стало: заезд — на кольце места и года (круг на соли Бонневиля, трек Монлери, Бруклендс, Форт-Стоктон, Нардо); игрок едет свою смену —
   три круга кольца (в игре кольцо сжато, длина настоящего круга — на экране); остальное время суток идёт сжатым со счётчиком «осталось N ч»;
   остановки (бензин, шины, смена пилота) стоят минут; ночью — фары; чем ближе темп смены к пределу машины, тем выше риск поломки —
   «гнать или беречь». Итог — средняя скорость за сутки: темп смены × доля времени на ходу.
   Источники — research/0.80/sky/tech/ring24.jsonl: круг Бонневиля — 10 миль (16,09 км); Форт-Стоктон — 7,712 мили (12,41 км); Монлери —
   2,548 км; Бруклендс — 2,767 мили (4,453 км); Нардо — 12,5 км. Дженкинс 1935 года — остановки каждые ~400 миль (бензин, шины, проверка);
   1932 года — заправка каждые два часа, один за рулём; 1936–1940 — два пилота; Corvette 1990 года — восемь, остановки — бензин, шины и смена.
   Мерка игры (источника нет): остановка — 4 минуты, смена пилота — ещё 2; риск поломки растёт с темпом выше 90 % предела машины. */
const RING80={bonneville:{n:'круг на соли Бонневиля',km:16.09,terr:'salt',host:'us'},stockton:{n:'круглый трек в Форт-Стоктоне',km:12.411,terr:'asphalt',host:'us'},
  montlhery:{n:'кольцо автодрома Монлери',km:2.548,terr:'concrete',host:'fr'},brooklands:{n:'внешнее кольцо Бруклендса',km:4.453,terr:'concrete',host:'uk'},nardo:{n:'кольцо Нардо',km:12.5,terr:'asphalt',host:'it'}};
// где идёт суточный заезд в этот год: по месту рекордов своего времени
function ring80Of(y){if(y>=1990)return 'stockton';if(y>=1975)return 'nardo';if(y>=1932)return 'bonneville';if(y>=1924)return 'montlhery';return 'brooklands';}
function ring80Stops(km,y){const per=y<1934?644*0.75:644;return Math.max(0,Math.floor(km/per));}   // каждые ~400 миль (644 км); в 1932 году — чаще (заправка раз в два часа)
{const f0=recRunRc;recRunRc=function(s,k,sp,ctx){const rc=f0(s,k,sp,ctx);if(k!=='h24')return rc;const V=RING80[ring80Of(s.y)];
  return Object.assign(rc,{t:'oval',terr:V.terr,host:V.host,c:V.host,km:V.km,ring80:ring80Of(s.y),venue:V.n,
    scn:Object.assign({},rc.scn,{h0:20,ev:[{p:0.02,k:'atmo',t:'СУТКИ НА КОЛЬЦЕ: ВАША СМЕНА — ТРИ КРУГА. НОЧЬЮ — ФАРЫ.'}]}),recO:Object.assign({},rc.recO,{ring:1,km:V.km})});};}
{const f0=recRaceStart;recRaceStart=function(){f0.apply(this,arguments);const rc=R&&R.rc;if(!rc||!rc.recO||!rc.recO.ring||!R.rec)return;
  R.rec.ring=1;R.rec.p0=0;R.rec.p1=R.trk.raceLen;R.rec.trap=R.trk.raceLen;R.rec.failAt=-1;R.rec.gusts=[];R.rec.hot=0;};}
// риск: темп выше 90 % предела копит «износ»; полный износ — поломка мотора в смене
{const f0=recTick;recTick=function(dt){const D=R&&R.rec,me=R&&(R.me||R.team[0]);if(D&&D.ring&&me&&R.t>0){const v=Math.max(0,me.vx),vl=R.rc.recO.v||1;
    if(v>vl*0.9)D.hot=(D.hot||0)+dt*(v/vl-0.9)*0.9;else D.hot=Math.max(0,(D.hot||0)-dt*0.02);
    if(D.hot>1&&!me.dnf&&me.fin===null){D.broke=1;me.dnf='мотор';me.thr=0;try{rMsg('МОТОР ПЕРЕГРЕЛСЯ — ГНАЛИ НА ПРЕДЕЛЕ',3);}catch(_){errQuiet(_);}}}
  return f0.apply(this,arguments);};}
// итог смены → сутки: темп смены, остановки, ночь, смены пилотов
function ring80Day(v,y,rel,hot){const run=24,km0=v*run,stops=ring80Stops(km0,y),pil=y>=1990?8:y>=1935?2:1,lost=(stops*4+(pil>1?Math.min(stops,pil*3)*2:0))/60,share=(run-lost)/run;
  const pace=v*(1-clamp(hot||0,0,1)*0.05),vd=pace*share;return {v:Math.round(vd*10)/10,stops,lost:Math.round(lost*60),pil,km:Math.round(vd*24)};}
{const f0=recRunOutcome;recRunOutcome=function(quit){const D=R&&R.rec,me=R&&(R.me||R.team[0]);if(!D||!D.ring)return f0.apply(this,arguments);
  if(me&&!me.dnf&&me.fin!==null&&R.time>0){const vs=R.trk.raceLen/R.time*3.6,d=ring80Day(vs,R.rc.y,R.rc.recO.rel,D.hot);R.rc.ring80Res=d;return {played:1,v:d.v,vMax:Math.round(D.vMax*3.6),shift:Math.round(vs*10)/10,day:d};}
  return f0.apply(this,arguments);};}
// табло: круг, темп, «осталось N ч»
{const f0=recHUD;recHUD=function(F){const D=R&&R.rec;if(!D||!D.ring||!F)return f0.apply(this,arguments);let el=document.getElementById('rRec');
  if(!el){el=document.createElement('div');el.id='rRec';el.className='r-dx';document.getElementById('raceScreen').appendChild(el);}el.hidden=false;
  const L=R.trk.raceLen,p=clamp(F.prog/L,0,1),lap=Math.min(3,1+Math.floor(p*3)),vs=R.time>1?F.prog/R.time*3.6:0,left=24-R.time/3600-p*0.75,V=RING80[R.rc.ring80]||{km:0};
  const txt=`Смена: круг ${lap} из 3 (${String(V.km).replace('.',',')} км — настоящий круг) · темп ${fmtN(Math.round(vs))} км/ч · до конца суток ${Math.max(0,Math.floor(left))} ч · рекорд ${fmtN(Math.round(D.cur))}${(D.hot||0)>0.4?' · МОТОР ГРЕЕТСЯ — СБАВЬТЕ':''}`;
  const sig=Math.round(p*100)+'|'+txt;if(el.dataset.s===sig)return;el.dataset.s=sig;el.innerHTML=`<b>⏱ ${esc(txt)}</b><div class="dxbar"><i style="width:${Math.round(p*100)}%"></i></div>`;};}
// после заезда: строка о сутках — сколько остановок и минут стоянки
{const f0=recAfterRace;recAfterRace=function(rc,o,quit){if(rc&&rc.ring80Res&&o&&o.day){const d=o.day;try{addLog(`Суточный рекорд, ${RING80[rc.ring80].n}: смена — ${fmtN(o.shift)} км/ч; за сутки ${fmtN(d.km)} км, остановок ${d.stops} (${d.lost} мин стоянки), пилотов ${d.pil} — средняя ${fmtN(d.v)} км/ч.`);}catch(_){errQuiet(_);}
    o.h24skip=1;}
  return f0.apply(this,arguments);};}
