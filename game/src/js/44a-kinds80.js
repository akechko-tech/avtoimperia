/* ================= 0.80, блок 5 (ТЗ 8.30, п. 3, 6): КЭЙ-КЛАСС И «НАРОДНЫЙ АВТОМОБИЛЬ» МИНИСТЕРСТВА =================
   1. Закон Японии о лёгких автомобилях: малолитражка с мотором больше предела закона (keiLimit80, 03m-kinds80.js) — не кэй-кар:
      льгот (налог, страховка, до 1968 года — «скутерные» права, до 1991-го — без справки о стоянке) у неё нет, а покупатель
      малолитражки в Японии берёт её именно за них. Соперники класса все в пределе закона, поэтому прибавки за соблюдение нет —
      есть вычет за превышение.
   2. 18 мая 1955 года министерство внешней торговли и промышленности (МВТП) объявило требования к «народному автомобилю»:
      4 места, не меньше 100 км/ч, мотор 350–500 см³, 30 км на литре, не тяжелее 400 кг, 100 тысяч км без крупного ремонта,
      цена до 250 000 иен. Ближе всех в истории подошла Subaru 360 (1958): 4 места, 356 см³, 385 кг, 83 км/ч, 425 000 иен.
      В игре это событие в газете, совет помощника и задание на доске вызовов: кто первым поставит на конвейер малолитражку
      на четверых с мотором до 500 см³, скоростью от 100 км/ч и ценой до 250 000 иен ($694 по курсу 360). Расход и массу игра
      с этими требованиями не сверяет: её литры и килограммы считаются иначе, чем в паспорте машины. Срок — до конца 1965 года.
      Первая ступень — «раньше Subaru»: четыре места, мотор до 360 см³, от 80 км/ч, цена до 425 000 иен — до марта 1958 года. */
const KEI_PEN=-0.6;
{const f0=hiddenTerms;hiddenTerms=function(md,s,c){const H=f0.apply(this,arguments);
    try{const cc=c||s.country;if(cc==='jp'&&H&&H.L&&!isTruck(md)&&!isMoto(md)&&segOf(md)==='mini'){const t=yf(s),ok=keiOk80(md,t);
        if(ok===false){const e=byId(ENGINES,md.e),lim=keiLimit80(t);H.L.push({id:'kei',d:KEI_PEN,mul:Math.exp(KEI_PEN),txt:`Не кэй-кар: мотор ${e&&e.cc?fmtN(e.cc)+' см³':'больше предела'} при пределе закона в ${lim} см³ — льготного налога и страховки нет`});H.D+=KEI_PEN;H.mul=Math.exp(H.D);}}}catch(e){errQuiet(e);}
    return H;};}
// подпись для конструктора: что такое кэй-класс сейчас
function keiNote80(s){const t=yf(s),lim=keiLimit80(t);if(!lim)return '';return `Кэй-класс (Япония): мотор до ${lim} см³${t<1955.25?' (двухтактный — до '+(t<1950.55?100:t<1951.6?200:240)+')':''}. Льготы: налог и страховка меньше${t<1968?', права — как на мотороллер':''}${t<1991.5?', справка о стоянке не нужна':''}.`;}

/* ---------- «Народный автомобиль» МВТП ---------- */
const MVTP={y:1955,m:4,till:[1965,11],yen:250000,rate:360,kmh:100,cc:500,seats:4,grant:60000,rep:5,
  // первая ступень — то, что в истории сделала Subaru 360 (март 1958 года): успеть раньше неё
  t1:{till:[1958,2],yen:425000,kmh:80,cc:360,grant:15000,rep:2}};
function mvtpOpen(s){return !!(s&&s.mvtp&&!s.mvtp.done&&!s.mvtp.over);}
// чего не хватает модели до требований: [] — выполнены все. T — ступень (MVTP — требования министерства, MVTP.t1 — «как Subaru 360»)
function mvtpMiss(md,s,T){T=T||MVTP;const L=[],b=byId(BODIES,md.b),e=byId(ENGINES,md.e);if(isTruck(md)||isMoto(md)||segOf(md)!=='mini'){L.push('класс «Малолитражка»');return L;}
  if(!b||(b.seats||2)<MVTP.seats)L.push('4 места');if(!e||!e.cc||e.cc>T.cc)L.push(`мотор до ${T.cc} см³`);
  let v=0;try{v=carStats(md,0,s.y).vmax*3.6;}catch(_){errQuiet(_);}if(v<T.kmh)L.push(`скорость ${Math.round(v)} из ${T.kmh} км/ч`);
  const P=md.price||0,cap=T.yen/MVTP.rate;if(!(P>0)||P>cap)L.push(`цена ${money(P)} при пределе ${money(Math.round(cap))}`);return L;}
function mvtpBest(s,T){let best=null;(s.models||[]).forEach(m=>{if(m.status!=='prod'&&m.status!=='dev')return;let L;try{L=mvtpMiss(m,s,T);}catch(_){return;}if(!best||L.length<best.L.length)best={m,L};});return best;}
function mvtpCheck(s){if(!mvtpOpen(s))return;const now=s.y*12+s.m,made=T=>(s.models||[]).find(m=>m.status==='prod'&&(m.lastMade||0)>0&&mvtpMiss(m,s,T).length===0);
  // первая ступень: четырёхместный кэй-кар не дороже и не медленнее Subaru 360 — раньше неё
  if(!s.mvtp.t1&&now<=MVTP.t1.till[0]*12+MVTP.t1.till[1]){const w=made(MVTP.t1);if(w){s.mvtp.t1=mi(s);const g=Math.round(MVTP.t1.grant*cpi(s)/500)*500;s.cash+=g;s.rep=clamp(s.rep+MVTP.t1.rep,0,100);
      addLog(`🏛 «${w.name}» — первый в Японии кэй-кар на четверых: министерство отметило машину (${money(g)}), газеты пишут о «машине для семьи».`,'good');
      try{trophyAdd(s,{kind:'goal',title:'Раньше Subaru',sub:`«${w.name}», ${s.y} год`,story:'Четыре места, мотор в 360 кубиков, восемьдесят километров в час и цена не выше 425 тысяч иен. В истории такой машиной в марте 1958 года стала Subaru 360. У вас она появилась раньше.',key:'mvtp1',y:s.y,m:s.m});}catch(e){errQuiet(e);}}}
  if(now>MVTP.till[0]*12+MVTP.till[1]){s.mvtp.over=1;addLog('«Народный автомобиль» по всем требованиям министерства так никто и не построил: они оказались строже техники своего времени.','hist');return;}
  const win=made(MVTP);if(!win)return;
  s.mvtp.done=mi(s);s.mvtp.md=win.id;const g=Math.round(MVTP.grant*cpi(s)/1000)*1000;s.cash+=g;s.rep=clamp(s.rep+MVTP.rep,0,100);try{wfxAdd(s,'jp','mini',0.2,36,'«народный автомобиль» министерства');}catch(_){errQuiet(_);}
  addLog(`🏛 «${win.name}» — первый «народный автомобиль» по требованиям министерства: ${money(g)} от государства, о машине пишут все газеты Японии.`,'good');
  try{trophyAdd(s,{kind:'goal',title:'Народный автомобиль МВТП',sub:`«${win.name}», ${s.y} год`,story:'В мае 1955 года министерство описало машину для каждой японской семьи: четыре места, сто километров в час, мотор до полулитра и цена в четверть миллиона иен. В истории её не построил никто. Вы — построили.',key:'mvtp',y:s.y,m:s.m});}catch(e){errQuiet(e);}
  try{pushEvent({kicker:'Япония',title:'Народный автомобиль построен',deck:`«${win.name}» отвечает требованиям министерства 1955 года`,text:`Четыре места, сто километров в час, мотор до пятисот кубиков — и цена не выше 250 000 иен. Министерство внешней торговли и промышленности описало машину, которой не было ни у кого. Теперь она сходит с конвейера «${s.company}».`,mean:`Государство даёт ${money(g)}; спрос на малолитражки в Японии на три года выше.`,choices:[['Понятно','ok']]},true);}catch(e){errQuiet(e);}}
if(typeof chalCheck==='function'){const f0=chalCheck;chalCheck=function(s){try{mvtpCheck(s);}catch(e){errQuiet(e);}return f0.apply(this,arguments);};}
// событие в газете: 18 мая 1955 года — тем, кто делает или продаёт машины и мотоциклы в Японии
WORLD.push({id:'mvtp55',y:MVTP.y,m:MVTP.m,req:s=>s.country==='jp'||((s.dealers&&s.dealers.jp)||0)>0,title:'Министерство хочет «народный автомобиль»',deck:'Май 1955 года: Токио описал машину для каждой семьи',
  text:'Министерство внешней торговли и промышленности назвало требования к машине, которую готово поддержать: четыре места, не меньше ста километров в час, мотор от 350 до 500 кубиков, тридцать километров на литре бензина, не тяжелее четырёхсот килограммов, сто тысяч километров без большого ремонта — и цена не выше 250 000 иен. Datsun стоит втрое дороже, годовой доход на человека — 76 тысяч иен.',
  mean:'Япония: на доске вызовов — задание министерства «Народный автомобиль» (до конца 1965 года). Выполнившему — деньги государства и слава; спрос на малолитражки вырастет.',
  fx:s=>{s.mvtp={from:mi(s)};},ch:[['Понятно','wMvtpOk'],['Поручить конструкторам','wMvtpGo']],
  res:{wMvtpOk:s=>'Требования министерства лежат на столе у главного конструктора «{co}».',wMvtpGo:s=>{try{s.rep=clamp(s.rep+1,0,100);}catch(_){errQuiet(_);}return 'Конструкторы «{co}» взялись за «народный автомобиль»: о замысле написали газеты.';}}});
// доска вызовов: карточка задания со строкой «чего не хватает»
function mvtpCard(s){if(!s||!s.mvtp)return '';const cap=money(Math.round(MVTP.yen/MVTP.rate)),cap1=money(Math.round(MVTP.t1.yen/MVTP.rate));
  if(s.mvtp.done){const m=(s.models||[]).find(x=>x.id===s.mvtp.md);return `<section class="card chal"><div class="row"><span class="label">🏛 Задание министерства</span><span class="pill good">выполнено</span></div><h3 style="margin-top:4px">Народный автомобиль${m?': «'+esc(m.name)+'»':''}</h3></section>`;}
  if(s.mvtp.over)return '';const now=s.y*12+s.m,left=MVTP.till[0]*12+MVTP.till[1]-now,t1open=!s.mvtp.t1&&now<=MVTP.t1.till[0]*12+MVTP.t1.till[1],T=t1open?MVTP.t1:MVTP,B=mvtpBest(s,T);
  const line=B&&B.L.length&&B.L[0]!=='класс «Малолитражка»'?`Ваша «${esc(B.m.name)}»: не хватает — ${esc(B.L.join('; '))}.`:B&&!B.L.length?`«${esc(B.m.name)}» отвечает требованиям — дело за выпуском.`:'У вас пока нет малолитражки: в окне новой модели выберите класс «Малолитражка».';
  return `<section class="card chal" id="sec-mvtp"><div class="row"><span class="label">🏛 Задание министерства</span><span class="pill">${money(Math.round(MVTP.grant*cpi(s)/1000)*1000)} и слава</span></div><h3 style="margin-top:4px">Народный автомобиль</h3>
    <p class="small" style="margin-top:4px">Малолитражка на четверых, мотор до 500 см³, не меньше 100 км/ч, цена до 250 000 иен (${cap}) — и чтобы шла с конвейера. Срок — до конца 1965 года (${left>24?'ещё '+Math.floor(left/12)+' '+plural(Math.floor(left/12),'год','года','лет'):'осталось '+left+' '+plural(left,'месяц','месяца','месяцев')}).</p>
    ${t1open?`<p class="small" style="margin-top:4px"><b>Первая ступень — раньше Subaru:</b> четыре места, мотор до 360 см³, от 80 км/ч, цена до 425 000 иен (${cap1}) — до марта 1958 года. Награда — ${money(Math.round(MVTP.t1.grant*cpi(s)/500)*500)}.</p>`:s.mvtp.t1?'<p class="small good" style="margin-top:4px">Первая ступень взята: ваш кэй-кар на четверых вышел раньше Subaru 360.</p>':'<p class="small muted" style="margin-top:4px">В истории ближе всех подошла Subaru 360 (март 1958 года): 83 км/ч и 425 000 иен.</p>'}
    <p class="small muted" style="margin-top:4px">${line}</p></section>`;}
if(typeof boardCard==='function'){const f0=boardCard;boardCard=function(s){let h=f0.apply(this,arguments);try{h+=mvtpCard(s);}catch(e){errQuiet(e);}return h;};}
// совет помощника: пока задание открыто, а малолитражки у игрока нет
if(typeof adviceList==='function'){const f0=adviceList;adviceList=function(s){const T=f0.apply(this,arguments);
    try{if(mvtpOpen(s)&&!s.over&&s.country==='jp'&&lineOn(s,'car')&&kindOpen('mini',s)&&!(s.models||[]).some(m=>(m.status==='prod'||m.status==='dev')&&!isMoto(m)&&!isTruck(m)&&segOf(m)==='mini'))
        T.push({p:21,icon:'🏛',text:'Министерство ждёт «народный автомобиль»: малолитражка на четверых с мотором до 500 см³ и ценой до 250 000 иен. Кэй-кар покупают вместо мотороллера — и у него льготный налог.',btn:'Новая малолитражка',run:()=>{try{openKind('mini');}catch(_){try{ACT.newModel&&ACT.newModel({});}catch(e){errQuiet(e);}}},tab:'models'});}catch(e){errQuiet(e);}
    return T;};adviceList.orig=f0.orig||f0;}
