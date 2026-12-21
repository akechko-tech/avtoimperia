/* ================= 0.77: ПРОИСХОЖДЕНИЕ НОВОЙ ФИРМЫ =================
   Слово автора 8 декабря 2026 года: «давай сделаем как было в истории, новички приходят с теми активами и компетенциями».
   После 1960 года новая автомобильная марка не появлялась из ничего. Сверено по истории (Википедия, декабрь 2026):
   — мотоциклетные заводы: NSU (крупнейший мотоциклетный завод мира середины пятидесятых; Prinz, 583 см³, в серии с марта 1958 года),
     Honda (первый автомобиль — T360, июнь 1963 года, 356 см³), Glas (сеялки, мотороллеры, с 1955 года — Goggomobil), BMW Isetta
     (с апреля 1955 года, мотор 247 см³ от мотоцикла; 161 728 машин до 1962 года), Innocenti (мотороллеры Lambretta; с 1960 года — Austin A40);
   — авиазаводы: Subaru (бывший Nakajima; Subaru 360, 1958 год, около 392 тысяч за двенадцать лет), Messerschmitt (самолёты запрещены;
     KR200, 1955–1964, 191 см³, около 30 тысяч), Saab 92 (1949–1957, 764 см³, 25 л.с., Cx 0,30; 20 128 машин);
   — грузовики и развозные тележки: Mazda (пробка, станки, с 1931 года трёхколёсный грузовичок; R360 — 1960 год, 23 417 машин за первый год),
     DAF (DAF 600, 1959–1963, 590 см³, 30 591 машина);
   — завод по лицензии на чужие деньги: SEAT (1950 год: 51 % — у государственного института INI, 7 % — у Fiat, остальное — у банков;
     первая машина — в ноябре 1953 года), Hyundai (основан в 1967 году, с 1968-го собирает Ford Cortina; своя техника — с 1988 года).
   Что из этого следует в игре (всё остальное — прежние правила игры):
   • ДЕНЬГИ. У завода по лицензии деньги чужие: у пайщиков 51 % дела (как у INI в SEAT) — им идут дивиденды, пока игрок не выкупит долю.
     У остальных деньги свои — заработаны прежним делом.
   • МАШИНА. По лицензии — чужая проверенная модель и 5 % с каждой машины владельцу чертежей (LIC_ROY, 0.76). У остальных машина своя.
     У мотоциклетного завода мотор первой машины — не мощнее самого сильного мотоциклетного мотора года: фирма умеет малые моторы.
   • ЗАВОД. Завод по лицензии строят под одну модель: 2 000 машин в месяц в 1960 и 1973 годах, 3 300 — в 1985-м (0.72). Завод прежнего
     дела вдвое меньше: первые машины таких фирм выходили по 200–2 200 в месяц (Saab 92 — около 210, KR200 — около 280, DAF 600 — около 570,
     Isetta — около 1 800, Mazda R360 — около 1 950 в первый год, Honda T360 — около 2 200), середина — около тысячи.
   • БЮРО. У завода по лицензии конструкторов нет (чертёжная комната). У фирмы со своей машиной бюро — по её выпуску, по тому же правилу,
     что у купленной марки (105d-rebuy.js). У авиазавода — бюро с аэродинамической трубой (11-я ступень) и его содержание.
   • ДИЛЕРЫ И ИМЯ. Мотоциклы продаёт вся страна: дилеров — по общему правилу старта (до трети нужного стране), имя знают. У авиазавода
     дилеров нет (десять). У грузового завода дилеры — под выпуск, как у завода по лицензии.
   • ПРЕЖНЕЕ ДЕЛО ИДЁТ. Грузовой завод продолжает делать грузовик или развозной фургон (что выгоднее в стране): он в производстве
     с первого дня, рабочие его знают. У мотоциклетного завода стоит мотоциклетный участок, но мотоцикл в производство игра не ставит:
     рынок мотоциклов после 1958 года в игре не сверен (мопед в 5 сил стоит 400–470 долларов при себестоимости 100–200; Honda Super Cub
     стоил около 150 — по памяти), и готовый мотоцикл давал бы новичку в Японии два миллиона долларов в месяц с первого дня.
   Мастерской богатого основателя (путь Ламборгини, 1963 год) среди происхождений нет: по расчёту игры такая фирма без машины-легенды
   не продаёт ничего — у героя Ламборгини она есть (350 GT), у своего героя её нет. Это отдельная работа.
   Не сверено (оценка игры): известность имени 0,5 — как у героя с именем; ступень бюро авиазавода; авиационное происхождение Saab
   и грузовики DAF названы по памяти. */
const ORIGINS={
  lic:{n:'Завод по лицензии',ex:'SEAT, Hyundai',kind:'people',
    t:'Завод построен на деньги государства и банков под проверенную чужую модель. Так начинали SEAT в 1950 году (51% — у государственного института INI, 7% — у Fiat) и Hyundai, который с 1968 года собирал Ford Cortina.',
    has:'Новый завод под одну модель и семейная машина по лицензии.',
    no:'У пайщиков 51% дела: им идут дивиденды, пока не выкупите долю. Владельцу чертежей — 5% с каждой машины. Своих конструкторов нет, марку не знают.'},
  moto:{n:'Мотоциклетный завод',ex:'NSU, Honda, BMW Isetta',kind:'people',
    t:'Ваши мотоциклы знает вся страна, а покупатель пересаживается в автомобиль. Так пришли NSU с «Принцем» в 1958 году и Honda в 1963-м; BMW в 1955 году спасла Isetta с мотором от мотоцикла.',
    has:'Свои деньги и завод, имя, мотоциклетные дилеры по всей стране, своё бюро и мотоциклетный участок.',
    no:'Завод вдвое меньше завода по лицензии. Мотор первой машины — не мощнее мотоциклетного: больших моторов фирма делать не умеет.'},
  air:{n:'Авиационный завод',ex:'Subaru, Saab, Messerschmitt',kind:'people',
    t:'Самолёты больше не заказывают, а инженеры и цеха остались. Так пришли Subaru (завод Nakajima; Subaru 360, 1958 год), Saab (Saab 92, 1949 год, обтекаемый кузов) и Messerschmitt, которому самолёты запретили.',
    has:'Свои деньги и завод, имя, бюро с аэродинамической трубой: новые узлы — на пять лет раньше других.',
    no:'Завод вдвое меньше завода по лицензии, дилеров нет. Такое бюро дорого содержать — его можно сократить.'},
  truck:{n:'Завод грузовиков',ex:'Mazda, DAF',kind:'people',
    t:'Грузовики кормят завод, легковая машина — следующий шаг. Так пришли Mazda (трёхколёсный грузовичок с 1931 года, легковая R360 — в 1960-м) и DAF с маленьким DAF 600 в 1959 году.',
    has:'Свои деньги и завод, имя, своё бюро, дилеры. Грузовик остаётся в производстве.',
    no:'Завод вдвое меньше завода по лицензии, и часть его занята грузовиком.'}};
const ORIGIN_IDS=['lic','moto','air','truck'];
// происхождение по умолчанию для экрана новой игры — самый известный путь страны; без выбора (проверки, прежние вызовы) — завод по лицензии
const ORIGIN_DEF={de:'moto',jp:'moto',it:'moto',se:'air'};
function originDef(c){return ORIGIN_DEF[c]||'lic';}
function originOk(id){return ORIGIN_IDS.includes(id);}
const ORIGIN_STAKE=0.51,ORIGIN_KB_AIR=11,ORIGIN_AW=0.5,ORIGIN_PLANT=0.5;
// бюро по выпуску фирмы — то же правило, что у купленной марки (105d-rebuy.js)
function kbByVol(v){return clamp(Math.round(Math.log10(Math.max(10,v))*1.2-0.5),2,6);}
// самый сильный мотоциклетный мотор года — потолок для первой машины мотоциклетного завода
function motoHpMax(s){let h=0;ENGINES.forEach(e=>{if(e.moto&&(e.y||1895)<=s.y&&e.hp>h)h=e.hp;});return h;}
// ступень мотоциклетного оборудования, обычная для года (с тем же отставанием, что у заводской техники большого завода)
function motoLvAt(y){let lv=0;for(let i=1;i<=MSHOP_MAX;i++)if(MSHOP_LV[i].y<=y-BIG_TECH_LAG)lv=i;return lv;}
{const sp0=startPlan;startPlan=function(pioneer,country,opt){const ST=sp0(pioneer,country,opt);
    if(ST.late){const id=opt&&originOk(opt.origin)?opt.origin:'lic',O=ORIGINS[id];ST.org=id;ST.kind=O.kind;
      if(id!=='lic'){ST.cap=Math.round(ST.cap*ORIGIN_PLANT/50)*50;ST.big=ST.cap>=BIG_CAP;}}   // завод прежнего дела вдвое меньше завода под одну модель
    return ST;};}
// первая машина мотоциклетного завода: «самая прибыльная» народная машина с мотором не мощнее мотоциклетного
function motoCarDesign(s){const cap=motoHpMax(s),R=designRoom(s,'people'),flt=(k,x)=>k!=='e'||(x.hp<=cap&&!x.heavy);
  const EN=unlockedP(ENGINES,s,false).filter(x=>x.hp<=cap&&!x.heavy&&(x.y||1895)>=s.y-35).sort((a,b)=>b.hp-a.hp);if(!EN.length)return null;
  let best=null,bv=-Infinity;const rd=rivalDesign('people',s.y);
  for(const E of [EN[0],EN[EN.length-1]]){let d=null;try{d=autoDesignRun('people',s,{...rd,e:E.id},R,flt);d=autoDesignRun('people',s,d,R,flt);}catch(_){d=null;}
    if(!d||!d.e||byId(ENGINES,d.e).hp>cap)continue;let v=-Infinity;try{v=designValue(d,s,R);}catch(_){errQuiet(_);}if(isFinite(v)&&v>bv){bv=v;best=d;}}
  return best?{d:best,kind:'people',v:bv}:null;}
{const sd0=startDesign;startDesign=function(s,kind){if(s&&s.origin==='moto'){let R=null;try{R=motoCarDesign(s);}catch(e){console.warn('motoCar',e);}if(R)return R;}return sd0(s,kind);};}
// вторая техника прежнего дела — в производстве с первого дня; опыт рабочих — год выпуска (как у героя, который принимает завод на ходу)
function originSecond(s,kind,name){let d=null;
  try{if(kind==='moto')d=rivalDesign('moto',s.y);
    else{let bv=-Infinity;for(const k of ['van','truck']){let x=null,v=-Infinity;try{const R=designRoom(s,k);x=autoDesignRun(k,s,null,R);v=designValue(x,s,R);}catch(_){x=null;}
        if(x&&x.e&&isFinite(v)&&v>bv){bv=v;d=x;kind=k;}}}   // развозной фургон или грузовик — что выгоднее в этой стране
  }catch(e){console.warn('originSecond',e);}
  if(!d||!d.e)return null;
  const m={id:s.nextId++,name:name||START_NAME[kind]||'Тип 2',e:d.e,g:d.g,c:d.c,k:d.k,b:d.b,t:d.t||KIND_TRIM[kind]||'t0',w:d.w,eq:d.eq||[],paint:PAINTS[s.models.length%PAINTS.length].id,price:0,plan:'auto',status:'prod',devLeft:0,launched:mi(s),
    stock:0,backlog:0,lastDem:0,lastSold:0,lastMade:0,totalSold:0,made:0,fc:0,vol:0};
  try{if(!carStats(m,0,s.y))return null;}catch(_){return null;}
  m.price=Math.round(refPrice(m,s)/10)*10;s.models.push(m);
  try{BP_CACHE.clear();const B=bestPriceFor(m,s);if(B&&B.price)m.price=B.price;}catch(_){errQuiet(_);}
  let q=0;try{q=demandAt(m,s,m.price);}catch(_){errQuiet(_);}m.vol=Math.max(5,Math.round(q));m.made=Math.round(q*12);return m;}
function originSetup(s){const id=s.origin,O=ORIGINS[id],c=s.country,md=s.models[0];if(!O||!md)return;
  // бюро
  if(id==='air')s.rd.lvl=ORIGIN_KB_AIR;else if(id!=='lic'){let v=0;try{v=capEff(s)*12;}catch(_){errQuiet(_);}s.rd.lvl=Math.max(s.rd.lvl||1,kbByVol(v));}
  // имя
  if(id!=='lic'){s.aw=s.aw||{};s.aw[c]=Math.max(s.aw[c]||0,ORIGIN_AW);}
  // дилеры
  if(id==='moto'){try{s.dealers[c]=Math.max(s.dealers[c]||1,startDealers(s,c));}catch(_){errQuiet(_);}}
  else if(id==='air')s.dealers[c]=10;
  // прежнее дело
  let m2=null;
  if(id==='moto'){const lv=motoLvAt(s.y);if(lv>0){s.lines=s.lines||{car:1};s.lines.moto=Math.max(motoLv(s),lv);m2=originSecond(s,'moto','');}}   /* 0.80 (5.6): мотоцикл мотоциклетного завода — сразу в производстве */
  if(id==='truck')m2=originSecond(s,'truck','');
  if(m2)s.org2=m2.id;
  // чужие деньги: доля пайщиков
  if(id==='lic'&&!s.soviet){const sum=Math.round((s.cash+s.plantVal)*ORIGIN_STAKE/1000)*1000;s.partners=(s.partners||[]).filter(p=>!p.org);
    s.partners.push({n:c==='us'?'Банки и пайщики':'Государство и банки',sh:ORIGIN_STAKE,t:mi(s),hero:1,org:1,in:sum});}
  // запись первого дня — по тому, что получилось
  const L=(s.log||[]).filter(x=>/^Вы основали/.test(x.text||'')).pop();
  if(L)L.text=`Вы основали «${s.company}», ${cityOf(s)}. ${O.n}. В цехах ${s.workers} ${word82(s.workers,'рабочих')}, первая машина — «${md.name}»${m2?`, в производстве — «${m2.name}»`:''}, дилеров — ${s.dealers[c]}, в кассе ${money(s.cash)}.`;
  addLog(`${O.t} Есть: ${O.has} Нет: ${O.no}`,'hist');}
{const ng3=newGame;newGame=function(pioneer,country,company,diff,firstName,opt){const r=ng3.apply(this,arguments);
    try{if(G&&G.origin&&G.pioneer===pioneer)originSetup(G);}catch(e){console.warn('origin',e);}return r;};}
// газета первого дня: откуда пришла фирма
{const ip0=introPapers60;introPapers60=function(s){ip0(s);try{const O=s&&ORIGINS[s.origin];if(!O)return;
    const m2=s.org2&&s.models.find(m=>m.id===s.org2),P=(s.partners||[]).find(p=>p.org);
    pushEvent({own:1,kicker:'Откуда пришла фирма',title:O.n,deck:'Что у вас есть — и чего нет',
      text:`${O.t}\nЕсть: ${O.has}${m2?` В производстве — «${m2.name}».`:''}\nНет: ${O.no}${P?`\nДолю пайщиков можно выкупать по частям: «Финансы» → «Совладельцы».`:''}`},true);}catch(e){console.warn('originPaper',e);}};}
// экран новой игры: выбор происхождения (свой герой, старт с 1960 года). Выбор игрока помнится для своей страны; в другой стране — её путь по умолчанию
function originDraft(d,c){return d&&originOk(d.so)&&d.soC===c?d.so:originDef(c);}
function originPickHTML(d,c){if(!d||!(+d.sy>=1960))return '';const cur=originDraft(d,c),O=ORIGINS[cur];
  return `<div class="label" style="margin-top:16px">Откуда пришла фирма</div><div class="chips" style="margin-top:6px">${ORIGIN_IDS.map(id=>`<button class="chip ${cur===id?'on':''}" data-act="sorigin" data-v="${id}">${ORIGINS[id].n}<small>${ORIGINS[id].ex}</small></button>`).join('')}</div>
    <p class="small" style="margin-top:6px">${O.t}</p><p class="small" style="margin-top:4px"><b>Есть:</b> ${O.has}</p><p class="small muted" style="margin-top:4px"><b>Нет:</b> ${O.no}</p>`;}
