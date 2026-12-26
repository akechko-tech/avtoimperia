/* ===== 0.80, блок 7: паспорт заезда в игре (ТЗ 1.3.1) и календарь без толчеи (ТЗ 1.3.4) =====
   Паспорт (02f-pass80-data.js, tools/gen_pass80.py) — дата, трасса и её вариант этого года, круг и число кругов, дистанция, формат,
   старт, зачёт, чемпионат, итог в истории, погода, призы, источник. Чего в паспорте нет — игра берёт прежнее число с пометкой «оценка».
   • Заезды, которых в истории не было (held: false, 31 — дощатые треки AAA не в те годы, «Ла-Тюрби» военных лет и другие), из игры убраны.
   • Месяц гонки — по дате паспорта. Календарь (решение автора 8 декабря): в месяце две гонки, самое большее три; значимые
     (по списку великих, чемпионаты) — всегда и в свой месяц; проходная, которой нет места, — в соседний месяц, если там меньше двух,
     иначе её в этом году нет. Карточка называет настоящую дату. */
const RACE_OFF80=new Set();
function pass80(rc){return rc&&!rc.match&&!rc.dx&&typeof PASS80!=='undefined'?PASS80[rc.key]||null:null;}
const PASS_KEEP80={indy:9,lemans:9,monaco:8,mille:8,mcrally:7,targa:6,daytona:5,sebring:5,brooklands:4};   // 0.81 · трассы: «Бруклендс» — главный митинг BARC года в свой месяц (44zg-brooklands81.js)
const RACE_SOLO80=new Set();   // единственная гонка своей страны в этом году — для игрока этой страны она главная
function raceBig80(rc){const P=pass80(rc);return !!(rc.major||PASS_KEEP80[rc.id]||RACE_SOLO80.has(rc.key)||(P&&P.ch&&!/календаря AAA[^,]*не начисл/.test(P.ch)));}
(function pass80Apply(){
  for(let i=RACES.length-1;i>=0;i--){const rc=RACES[i],P=pass80(rc);if(P&&P.h0===0){RACE_OFF80.add(rc.key);RACES.splice(i,1);}}
  RACES.forEach(rc=>{const P=pass80(rc);if(!P)return;rc.p80=1;
    if(P.km>0)rc.km=Math.max(1,Math.round(P.km));
    if(P.d){const mo=+P.d.slice(5,7)-1;if(mo>=0&&mo<12){rc.m=mo;delete rc.m0;}}});
  RACES.forEach(rc=>{if(rc.m0!==undefined){rc.m=rc.m0;delete rc.m0;}});   // сдвиг 0.61 отменён: календарь раскладывается заново ниже
  {const n={};RACES.forEach(r=>{const k=r.y+'|'+(r.host||r.c);n[k]=(n[k]||0)+1;});RACES.forEach(r=>{if(n[r.y+'|'+(r.host||r.c)]<=2)RACE_SOLO80.add(r.key);});}   /* 0.80: одна-две гонки страны в году — для игрока этой страны главные (Петербург — Москва 1907 года с призом императора не убирается) */
  // календарь: две гонки в месяц, третья — только значимая; проходная — в соседний месяц или прочь
  const MAX=2,HARD=3,years={};RACES.forEach(r=>{if(r.match||r.dx)return;(years[r.y]=years[r.y]||[]).push(r);});
  const pr=r=>(PASS_KEEP80[r.id]||0)*1000+(raceBig80(r)?100:0)+(r.p80?1:0);
  Object.values(years).forEach(L=>{const by=m=>L.filter(r=>r.m===m&&!RACE_OFF80.has(r.key));
    for(let m=0;m<12;m++){const M=by(m);if(M.length<=MAX)continue;M.sort((a,b)=>pr(b)-pr(a));
      M.slice(MAX).forEach(r=>{const big=raceBig80(r);if(PASS_KEEP80[r.id])return;/* Инди, Ле-Ман, Монако, Милле Милья — всегда в свой месяц */if(big&&by(m).length<=HARD)return;   // значимая — третьей в своём месяце
        const to=[m+1,m-1].filter(x=>x>=0&&x<=11&&by(x).length<(big?HARD:MAX))[0];
        if(to!==undefined){r.m0=m;r.m=to;}else if(!big){RACE_OFF80.add(r.key);}else{r.m0=m;r.m=[m+1,m-1,m+2,m-2].filter(x=>x>=0&&x<=11).sort((a,b)=>by(a).length-by(b).length)[0];}});}});
  // второй проход: в месяце больше трёх — лишняя (наименее значимая) уходит в ближайший месяц, где меньше трёх (до трёх месяцев в сторону)
  Object.values(years).forEach(L=>{const by=m=>L.filter(r=>r.m===m&&!RACE_OFF80.has(r.key));
    for(let m=0;m<12;m++){let M=by(m);while(M.length>HARD){M.sort((a,b)=>pr(b)-pr(a));const r=M.filter(x=>!PASS_KEEP80[x.id]).pop();if(!r)break;const to=[1,-1,2,-2,3,-3].map(d=>m+d).filter(x=>x>=0&&x<=11&&by(x).length<HARD)[0];
        if(to===undefined){if(!raceBig80(r))RACE_OFF80.add(r.key);break;}if(r.m0==null)r.m0=m;r.m=to;M=by(m);}}});
  for(let i=RACES.length-1;i>=0;i--)if(RACE_OFF80.has(RACES[i].key))RACES.splice(i,1);
  RACES.sort((a,b)=>a.y-b.y||a.m-b.m);
})();

// ---- дата словами: «30 апреля — 1 мая 1955 года»
const MON_G80=['января','февраля','марта','апреля','мая','июня','июля','августа','сентября','октября','ноября','декабря'];
function passDate80(rc){const P=pass80(rc);if(!P||!P.d)return '';const a=P.d.split('-').map(Number),b=P.d2?P.d2.split('-').map(Number):null;
  if(!b)return `${a[2]} ${MON_G80[a[1]-1]} ${a[0]} года`;
  if(b[0]!==a[0])return `${a[2]} ${MON_G80[a[1]-1]} ${a[0]} — ${b[2]} ${MON_G80[b[1]-1]} ${b[0]} года`;
  if(b[1]!==a[1])return `${a[2]} ${MON_G80[a[1]-1]} — ${b[2]} ${MON_G80[b[1]-1]} ${a[0]} года`;
  return `${a[2]}–${b[2]} ${MON_G80[a[1]-1]} ${a[0]} года`;}
function raceWhen80(rc){return passDate80(rc)||`${MONTHS[rc.m]} ${rc.y} (день — оценка)`;}
const PASS_F80={circuit:'кольцо',endurance:'гонка на выносливость',oval:'овал',road:'дорожная гонка',hillclimb:'подъём на холм','rally-stages':'ралли по спецучасткам',
  'city-to-city':'гонка «город — город»','rally-concentration':'ралли со сбором из городов','stage-marathon':'марафон по этапам','rally-raid':'ралли-рейд',sprint:'спринт на мерном участке',record:'рекорд'};
const PASS_WB80={time:'по времени',distance:'по пройденному пути за время',penalty:'по штрафным очкам',index:'по индексу',points:'по очкам',handicap:'с гандикапом'};
const PASS_ST80={grid:'все вместе, по флагу',interval:'по одному, с интервалом',rolling:'с ходу, за машиной-лидером',lemans:'бегом к машинам (старт Ле-Мана)',multi:'из нескольких городов',mass:'все вместе, общей толпой'};
function km80(x){return (Math.round(x*10)/10).toLocaleString('ru-RU');}
// блок «Паспорт гонки» на карточке заявки и в «Как это было»
function passHTML80(rc){const P=pass80(rc);if(!P)return '';const L=[],est=' <span class="muted">(оценка)</span>';
  const where=[P.v,P.vv?'вариант '+P.vv:'',P.pl&&P.v&&P.v.indexOf(P.pl)<0?P.pl:''].filter(Boolean).join(', ');
  if(where)L.push(`<b>Трасса:</b> ${esc(where.replace(/Spa-Francorchamps/,'Спа-Франкоршам').replace(/^(Autodromo Nazionale )?Monza\b/,'Монца').replace(/N[üu]rburgring/,'Нюрбургринг').replace(/^Sebring\b/,'Себринг').replace(/^Le Mans\b/,'Ле-Ман'))}`);
  const lap=P.lap&&!(P.laps===1&&P.km&&Math.abs(P.km-P.lap)<1)?(P.laps?`круг ${km80(P.lap)} км × ${P.laps} = ${km80(P.km||P.lap*P.laps)} км`:`круг ${km80(P.lap)} км`):'';
  L.push(`<b>Дистанция:</b> ${P.km?km80(P.km)+' км':rc.km.toLocaleString('ru-RU')+' км'+est}${lap&&P.laps?' — '+lap:lap?' · '+lap:''}${P.dir?` · ${P.dir==='cw'?'по часовой':'против часовой'}`:''}`);
  if(P.f)L.push(`<b>Формат:</b> ${PASS_F80[P.f]||P.f}${P.days>1?`, ${P.days} дн.`:''}`);
  if(P.st||P.t0||P.iv)L.push(`<b>Старт:</b> ${P.st?PASS_ST80[P.st]:'—'+est}${P.t0?', в '+esc(P.t0):''}${P.iv?`, интервал ${esc(String(P.iv).replace(/\bmin(ute)?s?\b/i,'мин').replace(/\bsec(ond)?s?\b|\bs\b/i,'с'))}`:''}`);
  L.push(`<b>Зачёт:</b> ${P.wb?PASS_WB80[P.wb]:'по времени'+(P.wb?'':est)}${P.ch?` · ${esc(P.ch)}`:''}`);
  const res=P.w?`${esc(P.w)}${P.car?` (${esc(P.car)})`:''}${P.tm?`, ${esc(P.tm)}`:''}${P.avg?`, ${km80(P.avg)} км/ч`:''}${P.n?` · стартовало ${P.n}${P.cl!=null?`, финишировало ${P.cl}`:''}`:''}`:'';
  if(res)L.push(`<b>Итог в истории:</b> ${res}`);
  if(P.wx)L.push(`<b>Погода:</b> ${esc(P.wx)}`);
  if(P.rt&&P.rt.length)L.push(`<b>Маршрут:</b> ${P.rt.map(x=>esc(x[0])+(x[1]?` (${x[1]} км)`:'')).join(' → ')}`);
  const pz=P.pz&&P.pz.length?`<details class="how" style="margin-top:4px"><summary>Призы года (${P.pz.length})</summary><ul class="small">${P.pz.map(z=>`<li>${esc(z[0])}${z[1]?' — '+esc(z[1]):''}${z[2]?` (${esc(z[2])})`:''}${z[3]?` · ${byVerb82(z[3],'вручает','вручают')} ${esc(z[3])}`:''}</li>`).join('')}</ul></details>`:'';
  return `<div class="pass80"><div class="label">Паспорт гонки</div><p class="small" style="margin-top:2px"><b>Гонка — ${esc(raceWhen80(rc))}</b></p><p class="small" style="margin-top:4px">${L.join('<br>')}</p>${pz}${P.src?`<p class="tiny muted" style="margin-top:4px">Источник: ${esc(P.src.replace(/^https?:\/\//,'').replace(/\/wiki\//,' · ').replace(/_/g,' '))}</p>`:''}</div>`;}
// коротко, для строк календаря: «30 апр. — 1 мая»; гонка, сдвинутая календарём, — с месяцем хода
const MON_S80=['янв.','февр.','марта','апр.','мая','июня','июля','авг.','сент.','окт.','нояб.','дек.'];
function raceDay80(rc){const P=pass80(rc);if(!P||!P.d)return MONTHS[rc.m];const a=P.d.split('-').map(Number),b=P.d2?P.d2.split('-').map(Number):null;
  const t=`${a[2]}${b&&b[1]===a[1]?'–'+b[2]:''} ${MON_S80[a[1]-1]}${b&&b[1]!==a[1]?` — ${b[2]} ${MON_S80[b[1]-1]}`:''}`;return rc.m!==a[1]-1?`${t} (ход — ${MONTHS[rc.m]})`:t;}
