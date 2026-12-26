/* ================= 0.83: ЧАСЫ, ПОГОДА И КОНЕЦ ГОНКИ — ПО ИСТОЧНИКУ (ТЗ 83.6; 83.17 п. 4; 83.20 п. 2; 83.36 п. 6) =================
   Было: часы и погода — общие на все годы: «12 часов Себринга» шли 29 часов, Гран-при Италии 1968 года стартовал в 10:00,
   в Нюрбургринге 1968 года светило солнце.
   • Длительность: «N часов» в названии → N; иначе время победителя или средняя скорость из паспорта гонки (PASS80); нет их — прежний расчёт.
   • Старт — из паспорта года; у этапа серии — из паспорта той же гонки; короткая таблица CLK83 — где паспорта нет.
   • Погода — из слов паспорта: «дождь», «туман», «сначала сухо, затем дождь»; у «24 часов» — по дням и ночи.
   • Лидер финишировал — остальных отмечают на ближайшей черте (кто в круге позади — с недобранными кругами), а не гоняют их ещё пять часов. */
const WSC_ID83=[[/Себринга/,'sebring'],[/24 часа Дайтоны/,'daytona24'],[/24 часа Ле-Мана/,'lemans'],[/1000 км Нюрбургринга/,'nurb1000'],[/Тарга Флорио/,'targa'],[/Милле Милья/,'mille'],[/Гран-при Швеции/,'segp']];
// [старт, длительность]: Себринг — racingsportscars.com (старт 10:00, 1968); Дайтона — Motor Sport, март 1969 (15:00); Монца 1969 — протокол 4:53:41, «около полудня»; Реймс — старт в полночь (насколько известно)
const CLK83=[[/1000 км Спа/,13,0,1967,5.17],[/1000 км Спа/,14,0,1973],[/1000 км Спа/,13,0],[/12 часов Себринга/,10,12],[/24 часа Дайтоны/,15,24],[/12 часов Реймса/,0,12],[/24 часа Ле-Мана/,16,24],[/1000 км Монцы/,12,0,1969,4.895],[/1000 км Монцы/,12,0]];
const T083={'itgp-1968':15.5};   // racing-reference, Википедия: 8 сентября 1968, 15:30
// час старта: свой паспорт → паспорт той же гонки ближайших лет (до шести)
function t0Of83(rc){const h=x=>{const q=String(x||'').split(':').map(Number);return q[0]>=0&&q[0]<24?q[0]+(q[1]||0)/60:null;};if(T083[rc.key])return T083[rc.key];const P=pass80(rc);if(P&&P.t0)return h(P.t0);if(!['circuit','oval'].includes(rc.t))return null;
  for(let d=1;d<=6;d++)for(const y of [rc.y-d,rc.y+d]){const Q=typeof PASS80!=='undefined'&&PASS80[rc.id+'-'+y];if(Q&&Q.t0){const v=h(Q.t0);if(v!==null)return v;}}return null;}
function passOf83(rc){const P=pass80(rc);if(P||!rc||!rc.ser81)return P;const q=WSC_ID83.find(x=>x[0].test(rc.name||''));return q&&typeof PASS80!=='undefined'?PASS80[q[1]+'-'+rc.y]||null:null;}
function hms83(t){const m=/^(\d+):(\d\d):(\d\d(?:\.\d+)?)/.exec(String(t||''));return m?+m[1]+(+m[2])/60+(+m[3])/3600:0;}
function span83(rc,P){const h=raceHours82(rc);if(h)return h;if(!['circuit','oval','endurance','road'].includes(rc.t))return 0;if(P){const a=hms83(P.tm);if(a>0.3&&a<40)return a;if(P.avg>15&&(P.km||rc.km)>0){const v=(P.km||rc.km)/P.avg;if(v>0.3&&v<40)return v;}}return 0;}
// слова паспорта → [[доля пути, небо, дождь, туман], …]; null — сказать нечего
function wxOf83(txt,rc,span){const t=String(txt||'').toLowerCase().replace(/ё/g,'е');if(!t)return null;const day=span>=20;
  const oval=rc.t==='oval',no=/грозил|без дожд|накануне|смыл|перенес|назначен|задерж/.test(t);
  const sky=/солнеч|ясно|голубое|жарк/.test(t)?'clear':/пасмурн|сплошная облач|дымк|туман|холодн/.test(t)?'overcast':/облач|тепло|мягко/.test(t)?'cloudy':null,fog=/туман/.test(t)?0.55:/дымк/.test(t)?0.4:0;
  const wet=/дожд|мокр|лив[ен]|гроз/.test(t)&&!no,K=/сильн|пролив|очень мокр|ливень/.test(t)?0.9:/небольш|легк|кратковрем|немного|временами|местами|моросит/.test(t)?0.4:0.65;
  if(!wet){if(!sky&&!/сух/.test(t)&&!fog)return null;return [[0,sky||'cloudy',0,fog]];}
  if(oval)return /остановили|пошел|к концу|последние/.test(t)?[[0,'overcast',0,0],[0.93,'overcast',0.5,0]]:[[0,'overcast',0,0]];
  const dry=sky==='overcast'||!sky?'cloudy':sky,R='overcast';
  if(day){const L=[[0,dry,0,0]],n=/ночь/.test(t),su=/воскрес/.test(t),sa=/суббот/.test(t)&&!/(сухо|тепло)[^;,]* в суббот|суббота, тепло/.test(t);if(sa)return [[0,R,K,fog],[0.36,dry,0,0]];if(n)L.push([0.22,R,K,fog]);else if(su)L.push([0.4,R,K,fog]);else return [[0,'overcast',0,0],[0.12,R,K,fog],[0.45,dry,0,0],[0.7,R,K*0.7,fog]];if(!su)L.push([0.62,dry,0,0]);return L;}
  const late=/(к концу|в конце|под конец|заключит|на финише|поздних)/.test(t),mid=/(в середине|на половин)/.test(t),then=/(сначала|сперва)?[^;]*(сух|солнечно)[^;]*(затем|потом|позже|после)[^;]*(дожд|мокр|ливн)/.test(t)||/сначала сух|сначала солнеч/.test(t)||/солнечно, затем/.test(t);
  const drying=/(подсых|просохл|затем сух|позже сух|потом сух|мокр[^;]*\/ ?сух|дожд[^;]*затем сух)/.test(t);
  if(mid)return [[0,dry,0,0],[0.42,R,K,fog],[0.66,dry,0,0]];if(then)return [[0,dry,0,fog],[late?0.72:0.5,R,K,fog]];if(late&&!drying)return [[0,dry,0,fog],[0.75,R,K,fog]];
  if(drying)return [[0,R,K,fog],[late?0.7:0.5,'cloudy',0,0]];return [[0,R,K,fog]];}
{const f0=scnFor;scnFor=function(rc){const o=f0.apply(this,arguments);try{if(!rc||!o||rc.scn||rc.match||rc.dx||rc.rec)return o;const P=passOf83(rc),sp=span83(rc,P),C=CLK83.find(x=>x[0].test(rc.name||'')&&(!x[3]||x[3]===rc.y));
      if(sp)o.span=sp;else if(C&&C[4])o.span=C[4];else if(C&&C[2])o.span=C[2];
      const t0=rc.ser81?null:t0Of83(rc);if(t0!==null)o.h0=t0;else if(!pass80(rc)||rc.ser81){if(P&&P.t0){const q=P.t0.split(':').map(Number);o.h0=q[0]+(q[1]||0)/60;}else if(C)o.h0=C[1];else if(raceHours82(rc)===6)o.h0=12;}
      const w=P&&P.wx&&wxOf83(P.wx,rc,o.span);if(w){o.wx=w;o.named=true;o.wx83=P.wx;}else if(P&&P.wx===undefined&&/Себринга|Дайтоны/.test(rc.name||'')){o.wx=[[0,'clear',0,0]];o.named=true;}}catch(e){errQuiet(e);}return o;};}
// финиш по флагу: лидер закончил — каждый, кто пересёк черту, закончил тоже
function flagTick83(){const T=R.trk;if(!T.closed||!(T.cfg.laps>1)||R.rec||R.rc.match||(R.scn&&R.scn.timed))return;let f=null;for(const c of R.cars)if(c.fin!==null&&!c.ld83&&(!f||c.fin<f.fin))f=c;if(!f)return;
  for(const c of R.cars){if(c.fin!==null||c.dnf)continue;const k=Math.floor(c.prog/T.len);if(c.lk83===undefined||c.lkf83!==f){c.lk83=k;c.lkf83=f;continue;}if(k<=c.lk83||k<1)continue;const ld=T.cfg.laps-k;if(ld<1)continue;
    c.ld83=ld;c.finT83=R.time;c.fin=R.time+ld*R.time/k;if(c.player)rMsg(`ФИНИШ! ${ld} ${plural(ld,'КРУГ','КРУГА','КРУГОВ')} ПОЗАДИ`,3);else if(c.you&&R.mode!=='sim')rMsgT(`${c.drvName||c.label}: финиш, ${ld} ${plural(ld,'круг','круга','кругов')} позади`,1.6);}}
{const f0=raceTick;raceTick=function(dt){try{if(R&&!R.done&&R.t>0)flagTick83();}catch(e){errQuiet(e);}return f0.apply(this,arguments);};}
