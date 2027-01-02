/* ================= RACE SETUP: team (cars and motorcycles within the race rules), drivers, preparation, mode ================= */
const RACE_ACT={};
let RS=null;   // заявка на гонку: {key, entries:[{drv,car,prep,tyre,gear}], open, mode, more}
const MAX_ENTRIES=3;
/* ---------- 0.34: сколько машин и мотоциклов от марки пускали на гонку — по настоящим регламентам ----------
   Отзыв: «сейчас максимум три машины и мотоцикла на гонку вместе — посмотри реальные регламенты». Кубок Гордона Беннетта —
   до трёх машин от национального клуба (правило V); Гран-при АКФ 1906 года — «каждый завод вправе заявить три машины»,
   в 1914-м — до пяти (Mercedes выставил пять); в 1920-х заводы привозили три-четыре машины (Ballot и Duesenberg в 1921-м — по
   четыре). В гонках городов ограничений не было: на Париж — Мадрид (1903) Panhard заявил 16 машин, Mors — 14, De Dietrich — 10,
   и там же шли десятки мотоциклов. Горные подъёмы и «Тарга Флорио» — открытые: заводы ставили по четыре-пять машин. */
const GP_IDS=['gpacf','dieppe','lyon1914','lm1921','x38020','x13597','europe1924','x80394','x81442','itgp','brescia','monza1922','x87929','x79680','x2844','x17567','degp','nurb1927','avus1926','bgp1926','x30443','x18018','x42022','x38768','monaco','x22765','x6663','eifel','kaiser','ardennes','x44688','x15626','x95919'];
const CITY_IDS=['pbp','chicago','pmp','pap','tdf','pb1901','pv1902','pm1903','x80901','x87575'];
function raceRule(rc){if(!rc)return {cars:MAX_ENTRIES,motos:0,txt:''};const mo=raceMoto(rc)?1:0,y=rc.y,id=rc.id;
  if(rc.match||rc.dx)return {cars:1,motos:0,txt:'Один на один: одна машина.'};
  if(GBC_IDS.includes(id))return {cars:3,motos:0,txt:'Кубок наций: до трёх машин от страны (правило V Кубка Гордона Беннетта).'};
  if(CITY_IDS.includes(id))return {cars:6,motos:mo?4:0,txt:'Гонка городов: ограничений по маркам не было — на Париж — Мадрид Panhard заявил 16 машин, Mors — 14. В игре — до шести машин'+(mo?' и четырёх мотоциклов.':'.')};
  if(id==='lyon1914')return {cars:5,motos:0,txt:'Гран-при 1914 года: до пяти машин от марки — Mercedes выставил пять.'};
  if(GP_IDS.includes(id))return y<1914?{cars:3,motos:0,txt:'Гран-при: «каждый завод вправе заявить три машины» (регламент 1906 года).'}:{cars:4,motos:0,txt:'Гран-при 1920-х: заводы привозили три-четыре машины (Ballot и Duesenberg в 1921 году — по четыре).'};
  if(id==='vanderbilt'||id==='savannah'||id==='x30184')return {cars:3,motos:0,txt:'Американские кубки: сборные стран по пять машин, от марки — до трёх.'};
  if(id==='tt'||id==='jcc200'||id==='x59677'||id==='brooklands'||id==='bgp1926')return {cars:3,motos:0,txt:'Британский регламент: команды по три машины (командный приз).'};
  if(id==='targa'||id==='x24910'||id==='x69903')return {cars:5,motos:0,txt:'«Тарга» — открытая гонка: заводы выставляли по четыре-пять машин, рядом — частники.'};
  if(id==='mille')return {cars:6,motos:0,txt:'«Милле Милья» — открытая гонка: заводы выставляли по полдюжины машин.'};
  if(rc.t==='hill')return {cars:4,motos:mo?4:0,txt:'Горный подъём — открытое состязание: каждый едет сам за себя, марки выставляли по нескольку машин'+(mo?' и мотоциклов.':'.')};
  if(rc.t==='oval'||rc.t==='sprint')return {cars:4,motos:mo?3:0,txt:'Трек: от завода — до четырёх машин (Duesenberg и Miller в Индианаполисе).'};
  if(rc.t==='endurance')return {cars:4,motos:0,txt:'Гонка на выносливость: от марки — до четырёх машин.'};
  if(rc.t==='rally')return {cars:4,motos:mo?4:0,txt:'Пробег: от марки — до четырёх машин'+(mo?' и мотоциклов.':'.')};
  return {cars:4,motos:mo?3:0,txt:'От марки — до четырёх машин'+(mo?' и трёх мотоциклов.':'.')};}
function raceRuleMax(rc){const R=raceRule(rc);return R.cars+R.motos;}
function entryIsMoto(s,e){const md=(s.models||[]).find(m=>m.id===e.car);return !!(md&&isMoto(md));}
// менеджер выставляет либо машины, либо (у мотомастерской без машин) мотоциклы — предел по регламенту для своего вида
function mgrMaxE(rc,cars){const R=raceRule(rc),mo=cars.length&&cars.every(m=>isMoto(m));return Math.max(1,mo?R.motos:R.cars);}
function teamCount(s,entries){let c=0,m=0;(entries||[]).forEach(e=>{if(entryIsMoto(s,e))m++;else c++;});return {c,m};}
// 0.33: мотоциклы — в гонках, где по истории у них был свой зачёт (02-races.js, MOTO_RACE); в остальных — только машины
// 0.51, этап 5 (отзыв на пробную сборку: «танк и автобус в гонке — обычный грузовик»): рабочая техника этапа 4 — автобусы, спецмашины,
// тракторы, военные — в гонки не записывается. Её место — испытания ведомств (этап госзаказов); там у неё будет и свой вид в 3D.
// 0.51 (повторный отзыв автора): у автобусов теперь свой кузов в 3D, у санитарной, почтовой, такси и штабной — фургон и автомобиль:
// их в гонки записывать можно. Без своего вида остались тракторы, бронеавтомобиль и танк — они по-прежнему не записываются.
const RACE_NO={tractor:1,crawler:1,armored:1,ltank:1};
function raceKindOk(m){return isMoto(m)||(!RACE_NO[bodyKind(byId(BODIES,m.b))]&&!milOnly(m));}   // 0.80 (8.38): военные виды 0.61 — танк, БТР, БМП, самоходка — в гонки не идут
function raceCarsFor(s,rc){const mo=raceMoto(rc),noF=typeof formulaNeed==='function'&&formulaNeed(s,rc);/* 0.74: в Гран-при по формуле автомобиль допускают только формульный */return s.models.filter(m=>m.status==='prod'&&(!isMoto(m)||mo)&&raceKindOk(m)&&(isMoto(m)||!noF));}
// 0.33: менеджер команды выставляет машины; мотоциклы — когда машин нет (у мотомастерской), и тогда шансы и призы — по классу мотоциклов
function mgrCarsFor(s,rc){const L=raceCarsFor(s,rc),c=L.filter(m=>!isMoto(m));return c.length?c:L;}
function raceRank(md,rc){return rankOf(md,2,rc.y,rc.t);}   // 88.6: та же сила, что в расчёте, — с массой и типом трассы
function prepAllowed(p,s,rc,md){if(typeof formulaMust==='function'&&formulaMust(rc,md))return p===3&&formulaOk(s,rc,md);if(p===3)return typeof formulaOk==='function'&&formulaOk(s,rc,md);return p<2||((s.rdept||0)>=1&&!(md&&isTruck(md)));}
function defaultEntry(s,rc,taken,kind){
  // 0.34: первый экипаж — автомобиль, если он есть (главный зачёт и призы — у машин); мотоцикл — кнопкой «Ещё мотоцикл»
  if(!kind)kind=raceCarsFor(s,rc).some(m=>!isMoto(m))?'car':'moto';
  const racer=pioRacer(s),cars=raceCarsFor(s,rc).filter(m=>!kind||(kind==='moto')===isMoto(m)).sort((a,b)=>raceRank(b,rc)-raceRank(a,rc)),free=(racer?['me',...(s.drivers||[])]:[...(s.drivers||[]),'me']).filter(d=>!taken.includes(d)&&!drvOut(s,d)),cfg=trackCfg(rc);
  // свободных своих пилотов нет — предложить лучшего свободного гонщика на одну гонку
  // 0.22: хозяин сам не гонщик (Бенц, Пежо, Форд) — сначала пилот команды или приглашённый, «сам» — в последнюю очередь
  {const d=availDrivers(s).filter(x=>!taken.includes(x.id)).sort((a,b)=>b.sk-a.sk)[0];if(d&&(!free.length||!racer&&free[0]==='me'&&d.sk>pioSk(s)+0.1&&s.cash>driverRaceFee(d,s)*4))free.unshift(d.id);}
  return {drv:free[0]||null,car:cars[0]?cars[0].id:null,prep:kind!=='moto'&&cars[0]&&typeof formulaOk==='function'&&formulaOk(s,rc,cars[0])?3:(s.rdept||0)>=1&&!['rally','endurance'].includes(rc.t)?2:1,tyre:rc.km>600&&!cfg.pits?'hard':'soft',gear:['oval','sprint'].includes(rc.t)?1:rc.t==='hill'?-1:0};
}
function drvObj(id){return id&&id!=='me'?DRIVERS.find(d=>d.id===id):null;}
function entryCost(rc,e,s){const d=drvObj(e.drv),hire=d&&!(s.drivers||[]).includes(d.id)?driverRaceFee(d,s):0,fee=raceFee(rc),md=(s.models||[]).find(m=>m.id===e.car),prep=prepCost(rc,e.prep,s,md);return {fee,prep,hire,total:fee+prep+hire};}
function setupTotal(rc,s){return RS.entries.reduce((a,e)=>{const c=entryCost(rc,e,s);a.fee+=c.fee;a.prep+=c.prep;a.hire+=c.hire;a.total+=c.total;return a;},{fee:0,prep:0,hire:0,total:0});}
// Оценка шанса доехать до финиша: та же модель отказов, что и в гонке
function finishChance(st,rc,s){const dnf=dnfTarget(rc.y,rc.t)*(rc.dnfK||1),rel=clamp(st.rel*(RDEPT[s.rdept||0].rel||1)*kitK(s,'trel'),0.3,0.995);return clamp(Math.pow(1-dnf,Math.pow((1-rel)/fieldRelRef(rc,s),1.6)*1.1),0.05,0.99);}
function tyreLife(md,rc,e){const p=parts(md),cfg=trackCfg(rc),tr=TERR[cfg.terr]||TERR.dirt;return Math.round(p.w.life*(tr.tyre||1)*(1+0.1*upgOf(md,p.w.id))/(e.tyre==='soft'?1.25:0.8));}
function brakeName(b){return b<0.5?'ленточные, слабые':b<0.6?'барабаны на задних колёсах':b<0.8?'на все четыре колеса':'гидравлика или сервоусилитель';}
function openRaceSetup(key){
  const s=G,rc=raceByKey(key);if(!rc||R)return;
  if(!raceCarsFor(s,rc).length&&typeof formulaNeed==='function'&&formulaNeed(s,rc)){toast(formulaNeedTxt(s,rc));return;}
  if(!raceCarsFor(s,rc).length){toast(s.models.some(m=>m.status==='prod'&&!raceKindOk(m))&&!s.models.some(m=>m.status==='prod'&&raceKindOk(m)&&!isMoto(m))?'Тракторы, бронеавтомобиль и танк в гонки не записывают':s.models.some(m=>m.status==='prod')?'В этой гонке едут только автомобили':'Нет машин в производстве');return;}
  // пока игрок выбирает машины и пилотов — фото-материалы гонки уже грузятся
  try{texPrefetch();}catch(_){errQuiet(_);}
  if(!RS||RS.key!==key)RS={key,entries:[defaultEntry(s,rc,[])],open:0,mode:'drive',more:false};
  renderRaceSetup();
}
function renderRaceSetup(keepScroll){
  const s=G,rc=raceByKey(RS.key),cfg=trackCfg(rc),cars=raceCarsFor(s,rc),top=keepScroll?sb.scrollTop:0;
  RS.entries.forEach(e=>{if(!cars.some(m=>m.id===e.car))e.car=cars[0].id;if(!prepAllowed(e.prep,s,rc,cars.find(m=>m.id===e.car)))e.prep=1;});
  // 0.34: регламент — лишние машины или мотоциклы сверх предела гонки снимаются с заявки
  {const R0=raceRule(rc);let c=0,m=0;RS.entries=RS.entries.filter(e=>entryIsMoto(s,e)?++m<=R0.motos:++c<=R0.cars);if(!RS.entries.length)RS.entries=[defaultEntry(s,rc,[])];RS.open=Math.min(RS.open,RS.entries.length-1);}
  // хозяин в больнице: пилотов команды не трогаем, а «Еду сам» — ведёте машину №1 вместо её пилота
  // 0.51 (отзыв автора: «пилот травмирован — другого надо ставить вручную»): выбыл пилот из заявки — в его машину сразу садится
  // лучший свободный (свой, а нет своих — приглашённый на гонку), с сообщением; пусто остаётся, только если сажать некого
  RS.entries.forEach(e=>{if(!(e.drv&&drvOut(s,e.drv)))return;const was=e.drv,nm=id=>id==='me'?'вы':((drvObj(id)||{}).n||id);
    const nd=defaultEntry(s,rc,RS.entries.map(x=>x.drv).filter(x=>x&&x!==was),entryIsMoto(s,e)?'moto':'car').drv;e.drv=nd&&!drvOut(s,nd)?nd:null;
    if(typeof toast==='function')toast(e.drv?`${nm(was)}: ${injNote(s,was)||'не может ехать'} — в машину ${e.drv==='me'?'садитесь вы':'сел '+nm(e.drv)}`:`${nm(was)} не может ехать — выберите пилота`);});
  const meSick=meOut(s),hasMe=RS.entries.some(e=>e.drv==='me')||((meSick||!pioRacer(s))&&RS.entries.some(e=>e.drv));if(!hasMe&&RS.mode==='drive')RS.mode='manage';
  const tot=setupTotal(rc,s),missing=RS.entries.findIndex(e=>!e.drv),champs=raceChamps(rc).map(id=>CHAMPS[id].name(rc.y));
  const n=RS.entries.length,gb=GBC_IDS.includes(rc.id),RR=raceRule(rc),TC=teamCount(s,RS.entries),canMoto=RR.motos>0&&cars.some(m=>isMoto(m)),canCar=cars.some(m=>!isMoto(m));
  const teamHd=[canCar||TC.c?`машин ${TC.c} из ${RR.cars}`:'',RR.motos&&(canMoto||TC.m)?`мотоциклов ${TC.m} из ${RR.motos}`:''].filter(Boolean).join(' · ');
  const entryHTML=(e,i)=>{
    const md=cars.find(m=>m.id===e.car),st=carStats(md,e.prep,rc.y),d=drvObj(e.drv),c=entryCost(rc,e,s);
    const who=e.drv==='me'?'Вы — '+meName(s):d?d.n:'пилот не выбран';
    if(RS.open!==i)return `<div class="entry"><canvas class="rs-car" data-i="${i}" width="132" height="116"></canvas><div class="grow"><b>№${i+1} · ${esc(who)}</b><small>«${esc(e.prep===3&&typeof entryLabel==='function'?entryLabel(s,rc,e,md):md.name)}» · ${prepOf(md,e.prep).name.toLowerCase()} · ${e.tyre==='soft'?'мягкие':'жёсткие'} шины</small><small>${typeof statsLine89==='function'?statsLine89(st,rc):statsLine(st)}</small></div><div class="col"><button class="btn sm" data-act="rEntry" data-i="${i}">Изменить</button>${n>1?`<button class="btn sm" data-act="rDel" data-i="${i}">Убрать</button>`:''}</div></div>`;
    const taken=RS.entries.filter((x,j)=>j!==i).map(x=>x.drv),life=tyreLife(md,rc,e),fc=finishChance(st,rc,s);
    const own=(s.drivers||[]).filter(id=>!taken.includes(id)).map(id=>DRIVERS.find(x=>x.id===id)).filter(Boolean);
    const pool=availDrivers(s).filter(x=>!taken.includes(x.id)).sort((a,b)=>b.sk-a.sk);
    const chip=(id,label,sub)=>`<button class="chip ${e.drv===id?'on':''}" data-act="rset" data-i="${i}" data-k="drv" data-v="${id}">${esc(label)}<small>${sub}</small></button>`;
    return `<div class="entry open">
      <div class="row"><b>Экипаж №${i+1}</b>${n>1?`<button class="btn sm" data-act="rDel" data-i="${i}">Убрать</button>`:''}</div>
      <div class="rs-top"><canvas class="rs-car" data-i="${i}" width="170" height="148"></canvas>
        <div class="stat-grid"><div><span>Скорость</span><b>${typeof vSurf89==='function'?vSurf89(st,rc):Math.round(st.vmax*3.6)} км/ч</b></div><div><span>Разгон</span><b>${accText(st)}</b></div>
        <div><span>Мощность</span><b>${Math.round(st.hp)} л.с. · ${st.kg} кг</b></div><div><span>Тормоза</span><b>${brakeName(st.brk)}</b></div>
        <div><span>Надёжность</span><b>${Math.round(st.rel*100)}% · финиш ≈${Math.round(fc*100)}%</b></div><div><span>Ресурс шин</span><b class="${life<rc.km?'warn':''}">≈${fmtN(life)} км · гонка ${fmtN(rc.km)} км — ${life<rc.km?'не хватит':'хватит'}</b></div></div></div>
      ${st.mech?(typeof injOf==='function'&&injOf(s,'mech')?`<p class="small warn" style="margin-top:6px">Механик команды в больнице ${miDateTill(injOf(s,'mech').until)} — едет запасной: читает легенду, но чинит медленнее.</p>`:'<p class="small muted" style="margin-top:6px">В машине едет механик: он читает легенду трассы, чинит поломки и меняет колёса прямо на трассе.</p>'):''}
      ${adviceHTML(rc,e,md,st,s,i)}
      <div class="label" style="margin-top:10px">Пилот</div><div class="chips">
        ${!taken.includes('me')?(meOut(s)?'':chip('me','Вы за рулём',meName(s)+' · мастерство '+Math.round(pioSk(s)*100))):''}
        ${own.map(x=>{if(drvOut(s,x.id))return '';const v=moodOf(s,x.id).v;return chip(x.id,x.n,`мастерство ${Math.round(x.sk*100)} · по контракту · ${moodFace(v)} ${moodWord(v)}`);}).join('')}
        ${d&&!own.includes(d)&&!RS.more?chip(d.id,d.n,`мастерство ${Math.round(d.sk*100)} · на гонку ${money(driverRaceFee(d,s))}`):''}
        ${RS.more?pool.map(x=>chip(x.id,x.n,`мастерство ${Math.round(x.sk*100)} · на гонку ${money(driverRaceFee(x,s))}`)).join(''):''}
        ${pool.length?`<button class="chip" data-act="rMore">${RS.more?'Свернуть список':'Пригласить пилота на гонку ▾'}<small>${RS.more?'оставить выбранного':`свободных в ${rc.y}: ${pool.length}`}</small></button>`:''}
      </div>
      ${(()=>{const out=[];if(meOut(s))out.push('вы — '+injNote(s,'me'));own.forEach(x=>{if(drvOut(s,x.id))out.push(x.n+' — '+injNote(s,x.id));});const none=(taken.includes('me')||meOut(s))&&!own.some(x=>!drvOut(s,x.id)&&!taken.includes(x.id))&&!pool.length&&!(d&&d.id);
        return (out.length?`<p class="small muted" style="margin-top:4px">Не могут ехать: ${esc(out.join('; '))}.</p>`:'')
          +(none?`<div style="margin-top:8px;padding:8px 10px;border:1px dashed var(--warn);border-radius:8px"><p class="small"><b>Посадить в эту машину некого.</b> Свободных пилотов в ${rc.y} году нет, свои — в больнице или уже в других машинах заявки.</p>
            <p class="small" style="margin-top:4px">Что можно сделать: нанять пилота на сезон вместо того, кто лечится; ехать меньшим числом машин — снять этот экипаж; или отказаться от гонки.</p>
            <div class="btns" style="margin-top:6px"><button class="btn sm" data-act="rTeam">К команде: нанять пилота</button>${n>1?`<button class="btn sm" data-act="rDel" data-i="${i}">Снять этот экипаж</button>`:''}</div></div>`:'');})()}
      ${d&&d.id?`<div class="row" style="margin-top:6px;gap:10px;justify-content:flex-start">${drvPhoto(d)}<p class="small muted" style="flex:1">${esc(drvNote82(d,G.y))} <button class="linkbtn" data-act="drvBio" data-k="${d.id}">История ▸</button></p></div>`:''}
      ${e.drv==='me'&&typeof ownLink88==='function'?ownLink88(s):''}${e.drv==='me'&&(PIO_RACE[s.pioneer]||{}).note?`<p class="small muted" style="margin-top:6px">${esc(PIONEERS[s.pioneer].name)} за рулём: ${esc(PIO_RACE[s.pioneer].note)}${pioRacer(s)?'':' Опытный пилот проедет быстрее — а в режиме «за рулём» его машину ведёте вы.'}</p>`:''}
      ${e.prep===3&&typeof formulaCar==='function'&&formulaCar(s,rc.y)?`<div class="carbox" style="margin-top:10px">${carArt(md,{prep:3,y:rc.y,num:i+1})}</div><p class="small" style="margin-top:4px">🏎 В заявке — формульная машина <b>${esc(formulaName(s,formulaAt(rc.y)))}</b>: одноместная, открытые колёса${formulaLv(s,rc.y)?`, доводок ${formulaLv(s,rc.y)}`:''}. Мотор — ${esc((((st.fb83||{}).n)||'свой').replace(/^Свой/,'свой'))}; сменить — «Гонки» → «Формульная машина».</p>`:''}
      ${e.prep===3&&!isMoto(md)&&typeof fbRace83==='function'&&fbRace83(s,rc)&&!cars.some(isMoto)?'':`<div class="label" style="margin-top:10px">${canMoto&&canCar?'Машина или мотоцикл':isMoto(md)?'Мотоцикл':'Машина'}</div>${typeof carChips89==='function'?carChips89(s,rc,e,i,cars,md):`<div class="chips">${cars.map(m=>{const x=carStats(m,e.prep,rc.y);return `<button class="chip ${m.id===md.id?'on':''}" data-act="rset" data-i="${i}" data-k="car" data-v="${m.id}">${esc(m.name)}<small>${Math.round(x.hp)} л.с. · ${Math.round(x.vmax*3.6)} км/ч</small></button>`;}).join('')}</div>`}`}
      <div class="label" style="margin-top:10px">Подготовка</div><div class="chips">${PREP.map(p=>{const ok=prepAllowed(p.id,s,rc,md),q=prepOf(md,p.id);return `<button class="chip ${e.prep===p.id?'on':''}" data-act="rset" data-i="${i}" data-k="prep" data-v="${p.id}" ${ok?'':'disabled'}>${q.name}<small>${ok?(p.cost?money(prepCost(rc,p.id,s,md)):'бесплатно'):p.id<3&&!isMoto(md)&&typeof formulaMust==='function'&&formulaMust(rc,md)?'в эту гонку — только формульная машина':isTruck(md)&&p.id===2?'грузовику гоночный кузов не поставить':p.id===3?(typeof formulaRace==='function'&&formulaRace(rc)?(formulaCar(s,rc.y)?'нужна легковая модель и гоночная мастерская':'машины под эту формулу нет — «Гонки» → «Формульная машина»'):'только для Гран-при'):'нужна гоночная мастерская'} · ${p.id===1&&cfg.night?'без тента и крыльев; фары остаются — в гонке ночь':q.desc}</small></button>`;}).join('')}</div>
      <div class="label" style="margin-top:10px">Шины</div><div class="chips"><button class="chip ${e.tyre==='soft'?'on':''}" data-act="rset" data-i="${i}" data-k="tyre" data-v="soft">Мягкие<small>цепко держат, быстро стираются</small></button><button class="chip ${e.tyre==='hard'?'on':''}" data-act="rset" data-i="${i}" data-k="tyre" data-v="hard">Жёсткие<small>живут дольше, чаще скользят</small></button></div>
      <div class="label" style="margin-top:10px">Передачи</div><div class="chips">${[[-1,'Короткие','разгон, повороты и горы'],[0,'Средние','на всё'],[1,'Длинные','прямые, овалы, спринт']].map(g=>`<button class="chip ${e.gear===g[0]?'on':''}" data-act="rset" data-i="${i}" data-k="gear" data-v="${g[0]}">${g[1]}<small>${g[2]}</small></button>`).join('')}</div>
      <p class="small muted" style="margin-top:8px">Экипаж: взнос ${money(c.fee)}${c.prep?` · подготовка ${money(c.prep)}`:''}${c.hire?` · пилот ${money(c.hire)}`:''}</p>
    </div>`;};
  const modes=[['drive','Еду сам',meSick?'хозяин в больнице — вы ведёте машину №1':'вы за рулём, остальные — по приказу',!hasMe],['manage','Руковожу','приказы пилотам, ускорение ×4',false],['sim','Быстрый итог','результат сразу',false]];
  openSheet(`<div class="row"><div><span class="label">${raceWhen80(rc)} · ${hostName(rc.c)}</span><h2 style="margin-top:2px">${esc(rc.name)}</h2></div><button class="iconbtn" data-act="close" aria-label="Закрыть">×</button></div>
    <p class="small muted" style="margin-top:4px">${RTYPE[rc.t]} · ${rc.km.toLocaleString('ru-RU')} км · ${terrName(cfg)}${cfg.pits?' · боксы':''}${cfg.night?' · ночь':''} · приз ${money(racePrize(rc))}</p>
    ${champs.length||gb?`<div class="tags">${champs.map(c=>`<span class="pill warn">${esc(c)}</span>`).join('')}${gb?'<span class="pill good">Кубок наций: до 3 машин от страны</span>':''}</div>`:''}
    ${photoHTML(rc.img)}${rc.hist?`<div class="hist">${esc(rc.hist)}</div>`:''}
    ${scnSetupHTML(rc)}
    ${(()=>{const rid=raceReelId(rc);if(rid)try{reelUnlock(s,rid);}catch(_){errQuiet(_);}return raceSetupMapHTML(s,rc);})()/* 0.60: вместо ролика хроники — схема трассы (40e-setupmap.js); ролик открыт в «Империи» */}
    ${rc.match?matchSetupHTML(rc,s):`<p class="small muted" style="margin-top:8px">👥 ${esc(privRule(rc).txt)}</p>`}
    ${s.chal&&s.chal.acc&&s.chal.type==='race'&&s.chal.rk===rc.key?`<p class="small warn" style="margin-top:6px">⚔️ Вызов принят: ваша лучшая машина должна финишировать выше лучшей машины ${esc(s.chal.mq)}. Пари — ${money(s.chal.stake)}.</p>`:''}
    <div class="label" style="margin-top:16px">${rc.match?'Ваша машина и пилот':'Команда · '+teamHd}</div>
    ${rc.match?'':`<p class="small muted" style="margin-top:4px">📜 ${esc(RR.txt)}</p>`}
    <div class="entries">${RS.entries.map(entryHTML).join('')}</div>
    ${!rc.match&&canCar&&TC.c<RR.cars?`<button class="btn block" style="margin-top:8px" data-act="rAdd" data-k="car">+ Ещё машина в команду</button>`:''}
    ${!rc.match&&canMoto&&TC.m<RR.motos?`<button class="btn block" style="margin-top:8px" data-act="rAdd" data-k="moto">+ Ещё мотоцикл в команду</button>`:''}
    <div class="label" style="margin-top:16px">Как проведёте гонку</div><div class="chips">${modes.map(m=>`<button class="chip ${RS.mode===m[0]?'on':''}" data-act="rMode" data-v="${m[0]}" ${m[3]?'disabled':''}>${m[1]}<small>${m[3]?'нужен экипаж «Вы за рулём»':m[2]}</small></button>`).join('')}</div>
    <p class="small muted" style="margin-top:10px">${rc.match?`${tot.prep?`Подготовка ${money(tot.prep)}`:'Подготовка бесплатно'}${tot.hire?` · пилот ${money(tot.hire)}`:''}. Победителю — ставка пари${rc.purse?` и сбор с трибун ${money(rc.purse)}`:''}.`:`Взносы ${money(tot.fee)}${tot.prep?` · подготовка ${money(tot.prep)}`:''}${tot.hire?` · пилоты ${money(tot.hire)}`:''}. Призы: 1-е место — ${money(racePrize(rc))}, 2-е — ${money(racePrize(rc)*0.5)}, 3-е — ${money(racePrize(rc)*0.25)}.`}</p>
    <button class="btn primary block" style="margin-top:12px" data-act="raceGo" ${missing>=0||noPay(s,tot.total)?'disabled':''} ${crAttr(s,tot.total)}>${missing>=0?`Выберите пилота для экипажа №${missing+1}`:noPay(s,tot.total)?'Не хватает денег':(RS.mode==='drive'?'На старт':RS.mode==='manage'?'На старт: руковожу':'Провести гонку')+' · '+money(tot.total)}</button>`);
  sb.scrollTop=top;drawSetupSprites();
}
// Глава гоночной команды: оценка заявки — шины против дистанции, передачи под трассу, подготовка, надёжность, машина и пилот
function raceAdvice(rc,e,md,st,s){
  const cfg=trackCfg(rc),tips=[],rec={tyre:e.tyre,gear:e.gear,prep:e.prep},km=rc.km;
  const lifeS=tyreLife(md,rc,Object.assign({},e,{tyre:'soft'})),lifeH=tyreLife(md,rc,Object.assign({},e,{tyre:'hard'}));
  if(lifeS>=km*1.25){rec.tyre='soft';tips.push(`Дистанция ${fmtN(km)} км, мягкие шины проживут ≈${fmtN(lifeS)} км — берите мягкие: в поворотах держат цепче.`);}
  else if(lifeH>=km){rec.tyre='hard';tips.push(`Мягкие сотрутся к ≈${fmtN(lifeS)} км из ${fmtN(km)}. Жёсткие доедут без смены колёс (≈${fmtN(lifeH)} км).`);}
  else{rec.tyre=cfg.pits?'soft':'hard';const n=Math.max(1,Math.ceil(km/(rec.tyre==='soft'?lifeS:lifeH))-1);tips.push(cfg.pits?`Шины не выдержат всю гонку, колёса поменяют в боксах — мягкие дадут скорость на каждом отрезке.`:`Шины не выдержат всю гонку: ждите ${n>1?n+' смены':'смену'} колёс на обочине. Жёсткие живут дольше (≈${fmtN(lifeH)} км против ${fmtN(lifeS)}).`);}
  const g=['oval','sprint'].includes(rc.t)||cfg.banked?1:rc.t==='hill'||cfg.curvy>=0.9?-1:0;rec.gear=g;
  if(e.gear!==g)tips.push(g===1?'Передачи: здесь длинные прямые — длинные передачи дадут максимальную скорость.':g===-1?'Передачи: крутые повороты и подъёмы — короткие передачи помогут разгоняться из каждого поворота.':'Передачи: трасса смешанная — средние передачи.');
  const long=['endurance','rally'].includes(rc.t)||km>=1000,ok2=prepAllowed(2,s,rc,md);
  if(long&&e.prep===2){rec.prep=1;tips.push('Гонка долгая: форсированный мотор чаще ломается. Облегчённая подготовка надёжнее, а скорость почти та же.');}
  else if(!long&&ok2&&e.prep<2){rec.prep=2;const v2=carStats(md,2,rc.y).vmax;tips.push(`${isMoto(md)?'Заводская гоночная подготовка: форсированный мотор, гоночный бак и руль':'Гоночный кузов и форсированный мотор'}: ${Math.round(v2*3.6)} км/ч вместо ${Math.round(st.vmax*3.6)} за ${money(prepCost(rc,2,s,md))}.`);}
  else if(e.prep===0){rec.prep=1;const v1=carStats(md,1,rc.y).vmax;tips.push(isMoto(md)?`Снимите фару, крылья и багажник (облегчённый): ${Math.round(v1*3.6)} км/ч вместо ${Math.round(st.vmax*3.6)}.`:`Снимите тент и крылья (облегчённая): ${Math.round(v1*3.6)} км/ч вместо ${Math.round(st.vmax*3.6)}.`);}
  else if(!ok2&&e.prep<2&&!isTruck(md)&&(s.rdept||0)<1)tips.push(`Заводская гоночная подготовка (форсированный мотор${isMoto(md)?', гоночный бак и руль':', гоночный кузов'}) — после «Гоночной мастерской» в разделе «Гонки».`);
  const fc=finishChance(carStats(md,rec.prep,rc.y),rc,s);if(fc<0.55)tips.push(`Шанс доехать ≈${Math.round(fc*100)}%. В гонке отдавайте приказ «Беречь» или ставьте мотор понадёжнее.`);
  // 0.34: мотоцикл сравниваем с мотоциклами (у них свой зачёт), машину — с машинами
  const best=raceCarsFor(s,rc).filter(m=>m.id!==md.id&&isMoto(m)===isMoto(md)).map(m=>({m,r:raceRank(m,rc)})).sort((a,b)=>b.r-a.r)[0];
  if(best&&best.r>raceRank(md,rc)*1.06)tips.push(`${isMoto(md)?'Мотоцикл':'Машина'}: «${best.m.name}» для этой гонки лучше — ${Math.round(carStats(best.m,rec.prep,rc.y).vmax*3.6)} км/ч.`);
  const pilot=e.drv==='me'?{sk:pioSk(s)}:drvObj(e.drv),cand=availDrivers(s).concat((s.drivers||[]).map(id=>DRIVERS.find(x=>x.id===id)).filter(Boolean)).sort((a,b)=>b.sk-a.sk)[0];
  if(pilot&&cand&&cand.sk-pilot.sk>=0.08&&e.drv!==cand.id)tips.push(`Пилот: ${cand.n} опытнее (мастерство ${Math.round(cand.sk*100)})${(s.drivers||[]).includes(cand.id)?' и уже в команде':` — на гонку ${money(driverRaceFee(cand,s))}`}.`);
  if(cfg.night)tips.push('Ночью часть трассы в темноте — не рискуйте на обгонах в поворотах.');
  return {tips,rec,same:rec.tyre===e.tyre&&rec.gear===e.gear&&rec.prep===e.prep};
}
function adviceHTML(rc,e,md,st,s,i){const a=raceAdvice(rc,e,md,st,s);if(!a.tips.length)return '';
  return `<div class="advice"><div class="label">Совет главы команды</div><ul>${a.tips.map(t=>`<li>${esc(t)}</li>`).join('')}</ul>${a.same?'':`<button class="btn sm" data-act="rAdvice" data-i="${i}">Сделать как советует</button>`}</div>`;}
function terrName(cfg){return {dirt:'грунт',macadam:'щебёнка',asphalt:'асфальт',brick:'кирпич',board:'доски',concrete:'бетон',snow:'снег',mud:'грязь',sand:'песок',mount:'горная дорога',beach:'пляж'}[cfg.terr]||'дорога';}
function drawSetupSprites(){
  const rc=raceByKey(RS.key);
  document.querySelectorAll('#sheetBody .rs-car').forEach(cv=>{const i=+cv.dataset.i,e=RS.entries[i],md=G.models.find(m=>m.id===e.car);if(!md)return;
    const spec=modelSpec(md,e.prep,rc.y,{country:G.country,num:i+1});
    // портрет из студии (видеокарта); без неё — программная отрисовка
    let img=stuCanvas(spec,{w:340,crew:true,yaw:0.5,pitch:0.32});
    if(!img){const k='rsv|'+spec.key;let sp=CAR3D.cache.get(k);if(!sp){sp=renderModel(carModelFor(spec,true),0.62,0.36,70*Math.min(2,window.devicePixelRatio||1));CAR3D.cache.set(k,sp);}img=sp.img;}
    const g=cv.getContext('2d');if(!g)return;g.clearRect(0,0,cv.width,cv.height);const kk=Math.min(cv.width*0.98/img.width,cv.height*0.98/img.height),w=img.width*kk,h=img.height*kk;g.drawImage(img,(cv.width-w)/2,cv.height-h,w,h);});
}
Object.assign(RACE_ACT,{
  raceSetup:d=>openRaceSetup(d.k),
  rEntry:d=>{RS.open=+d.i;renderRaceSetup(true);},
  rMore:()=>{RS.more=!RS.more;renderRaceSetup(true);},
  rAdvice:d=>{const s=G,rc=raceByKey(RS.key),e=RS.entries[+d.i];if(!e)return;const md=s.models.find(m=>m.id===e.car),a=raceAdvice(rc,e,md,carStats(md,e.prep,rc.y),s);Object.assign(e,a.rec);toast('Сделано по совету главы команды');renderRaceSetup(true);},
  rset:d=>{const e=RS.entries[+d.i];if(!e)return;const k=d.k;
    // 0.34: машину на мотоцикл (и наоборот) — только если регламент пускает ещё одну машину такого вида
    if(k==='car'){const rc=raceByKey(RS.key),R=raceRule(rc),md=G.models.find(m=>m.id===+d.v),was=entryIsMoto(G,e),now=!!(md&&isMoto(md));
      if(md&&was!==now){const TC=teamCount(G,RS.entries);if(now&&TC.m>=R.motos){toast(R.motos?`Мотоциклов от марки — не больше ${R.motos}`:'В этой гонке мотоциклов нет');return;}if(!now&&TC.c>=R.cars){toast(`Машин от марки — не больше ${R.cars}`);return;}}}
    e[k]=k==='drv'?d.v:k==='tyre'?d.v:+d.v;if(k==='drv'&&d.v==='me')RS.mode='drive';renderRaceSetup(true);},
  rAdd:d=>{const rc=raceByKey(RS.key);if(!rc||rc.match)return;const R=raceRule(rc),TC=teamCount(G,RS.entries),kind=d&&d.k==='moto'?'moto':'car';
    if(kind==='moto'?TC.m>=R.motos:TC.c>=R.cars)return;const e=defaultEntry(G,rc,RS.entries.map(x=>x.drv),kind);if(!e.car)return;RS.entries.push(e);RS.open=RS.entries.length-1;renderRaceSetup(true);},
  rTeam:()=>{closeSheet();tab='race';try{if(typeof subSet==='function')subSet(G,'race','team');}catch(e){errQuiet(e);}TEAM_FREE=true;render();try{const el=subGo('sec-team');if(el&&el.scrollIntoView)el.scrollIntoView({block:'start'});}catch(e){errQuiet(e);}},   // 0.80 (8.38, п. 4): из заявки — к команде, нанять пилота
  rDel:d=>{if(RS.entries.length<=1)return;RS.entries.splice(+d.i,1);RS.open=Math.min(RS.open,RS.entries.length-1);renderRaceSetup(true);},
  rMode:d=>{RS.mode=d.v;renderRaceSetup(true);},
  raceGo:()=>{const s=G,rc=raceByKey(RS.key);if(!rc||R)return;if(typeof formulaMust==='function')RS.entries.forEach(e=>{const md=s.models.find(m=>m.id===e.car);if(formulaMust(rc,md))e.prep=3;});const tot=setupTotal(rc,s);if(noPay(s,tot.total)||RS.entries.some(e=>!e.drv))return;
    const back82=entryBack82(s,rc);   // 0.82 (82.17 п. 10): заезд оборвался (вкладку выгрузили) — прежняя заявка засчитана, а не оплачена дважды
    s.cash-=tot.total;const n=RS.entries.length;rbudAdd(s,tot.total,0);s.ent82={key:rc.key,t:mi(s),sum:tot.total};
    if(back82)addLog(`Заявка на «${rc.name}» подана заново: прошлый заезд оборвался, взнос ${money(back82)} засчитан${Math.round(tot.total)!==Math.round(back82)?`, теперь расходы ${money(tot.total)}`:''}.`);
    else addLog(`Заявка на «${rc.name}»: ${n} ${plural(n,'машина','машины','машин')}, расходы ${money(tot.total)}.`);
    const quiet=!!RS.quiet,setup={rc,mode:RS.mode,quiet,entries:RS.entries.map(e=>({drv:e.drv,md:s.models.find(m=>m.id===e.car),prep:e.prep,tyre:e.tyre,gear:e.gear}))};
    setup.entries.forEach(e=>markSeen(s,e.md));   // 0.51: новинку на трассе видят соперники
    RS=null;if(quiet){startRace(setup);return;}closeSheet();stopAuto();save();if(typeof sess82Race==='function')sess82Race(setup);/* 0.82 (82.39) */if(setup.mode==='calc')startRace(setup);else realLoad(setup.rc,()=>startRace(setup));}
});

/* ---------- 0.51: гонки сезона одной кнопкой (ТЗ 0.51, тема 5) ----------
   Автор: «хочу нажать кнопку, разрешающую провести гонку за определённый бюджет моей гоночной команды, в самом верху, где
   помощник, — а не лезть в гоночное меню, спускаться вниз, соглашаться на бюджет, смотреть результаты». s.tm.auto — команда
   сама заявляется во все гонки месяца, пока укладывается в годовой бюджет s.tm.cap: состав выбирает менеджер (managerPlan),
   итог считается без заезда (raceCalc) и ложится строкой в «Дела»; экран итогов и газета — только за победу в большой гонке.
   Выйти на трассу самому можно по-прежнему: гонку, в которой вы уже участвовали, команда не трогает. */
function raceAutoCapDef(s){return Math.max(Math.round(1500*cpi(s)/100)*100,Math.round(bizRev(s)*0.01/1000)*1000);}
function raceAutoOn(s){return !!(s&&s.tm&&s.tm.auto&&s.mode!=='racer');}
function raceAutoLeft(s){const cap=(s.tm&&s.tm.cap)||0;return Math.max(0,cap-(rbudOf(s).spent||0));}
function raceAutoMonth(s){if(!raceAutoOn(s)||R)return;let left=raceAutoLeft(s);
  RACES.forEach(rc=>{if(rc.y!==s.y||rc.m!==s.m||rc.match||rc.dx||s.raceDone[rc.key]!==undefined)return;let st=null;try{st=raceStatus(rc,s);}catch(_){return;}if(!st||!st[2])return;
    let M=null;try{M=managerPlan(s,rc);}catch(e){console.warn('raceAuto',e);}if(!M||!M.entries.length)return;
    const T=s.tmMsg&&s.tmMsg.m===mi(s)?s.tmMsg:(s.tmMsg={m:mi(s),list:[]});
    if(M.cost>left){T.list.push(`«${rc.name}» — пропущена: бюджет года исчерпан`);return;}if(noPay(s,M.cost))return;
    const sp0=rbudOf(s).spent||0;RS={key:rc.key,entries:M.entries,open:0,mode:'calc',more:false,quiet:1};try{RACE_ACT.raceGo();}catch(e){console.warn('raceAuto go',e);RS=null;}
    left-=Math.max(0,(rbudOf(s).spent||0)-sp0);});}
/* ---------- 0.29: менеджер команды — «Участвовать»: сам назначает пилотов и машины в пределах бюджета, итог — сразу ---------- */
// Политика бюджета: сколько машин, можно ли приглашать пилотов на гонку, какая доля кассы на одну гонку
const TM_POL={eco:{n:'Экономно',d:'одна машина, свои пилоты, без гоночной подготовки',cars:1,hire:0,prep2:0,cash:0.05},
  std:{n:'Обычно',d:'до двух машин, лучший свободный пилот, подготовка по совету',cars:2,hire:1,prep2:1,cash:0.12},
  max:{n:'Не жалеть',d:'три машины, лучшие пилоты эпохи, гоночная подготовка',cars:3,hire:3,prep2:1,cash:0.3}};
function tmPol(s){return TM_POL[(s.tm&&s.tm.pol)||'std']?(s.tm&&s.tm.pol)||'std':'std';}
// бюджет гонок за год: потрачено (взносы, подготовка, приглашённые пилоты) и выиграно (призы)
function rbudOf(s,y){const B=s.rbud=s.rbud||{};const k=String(y||s.y);return B[k]=B[k]||{spent:0,won:0,n:0};}
function rbudAdd(s,spent,won){const b=rbudOf(s);b.spent+=spent||0;b.won+=won||0;if(spent)b.n++;}
function managerLineup(s,rc,pol){const P=TM_POL[pol||tmPol(s)],cars=mgrCarsFor(s,rc).sort((a,b)=>raceRank(b,rc)-raceRank(a,rc));if(!cars.length)return null;const maxE=mgrMaxE(rc,cars);
  const budget=Math.max(0,Math.round(Math.max(0,s.cash)*P.cash/10)*10);
  // кто может ехать: свои пилоты по контракту, хозяин (если гонщик), приглашённые на гонку — по мастерству
  const pool=(s.drivers||[]).filter(id=>!drvOut(s,id)).map(id=>DRIVERS.find(d=>d.id===id)).filter(Boolean).map(d=>({id:d.id,sk:d.sk,fee:0,own:1}));
  if(pioRacer(s)&&!meOut(s))pool.push({id:'me',sk:pioSk(s),fee:0,own:1});
  const hired=availDrivers(s).sort((a,b)=>b.sk-a.sk).slice(0,6).map(d=>({id:d.id,sk:d.sk,fee:driverRaceFee(d,s),own:0}));
  const out=[];let total=0,nh=0;const used=new Set();
  for(let k=0;k<Math.min(maxE,P.cars);k++){
    const ownBest=pool.filter(p=>!used.has(p.id)).sort((a,b)=>b.sk-a.sk)[0],hireBest=hired.filter(p=>!used.has(p.id)).sort((a,b)=>b.sk-a.sk)[0];
    // приглашённый — если своих нет или он заметно сильнее (и политика позволяет)
    let p=ownBest;if(hireBest&&nh<P.hire&&(!ownBest||hireBest.sk-ownBest.sk>=0.08))p=hireBest;if(!p&&hireBest&&k===0)p=hireBest;if(!p)break;
    const md=cars[Math.min(k,cars.length-1)],e={drv:p.id,car:md.id,prep:1,tyre:'soft',gear:0},a=raceAdvice(rc,e,md,carStats(md,1,rc.y),s);Object.assign(e,a.rec);
    if(!P.prep2&&e.prep>1)e.prep=1;if(!prepAllowed(e.prep,s,rc,md))e.prep=1;if(typeof formulaMust==='function'&&formulaMust(rc,md))e.prep=3;
    const c=entryCost(rc,e,s).total;
    // первая машина — если хватает денег; следующие — только в пределах бюджета политики
    if(k===0?noPay(s,c):total+c>budget)break;
    out.push(e);used.add(p.id);total+=c;if(!p.own)nh++;}
  return {entries:out,total,budget,pol:pol||tmPol(s)};}
// 0.30: «УЧАСТВОВАТЬ» В ОДИН КЛИК. Менеджер сам перебирает составы — одна, две или три машины, свои пилоты или приглашённые,
// подготовка по совету главы команды — и берёт тот, где ожидаемый итог (призы и слава победы, минус расходы) лучше всего:
// не тратит лишнего, если вторая машина почти не прибавляет шансов, и не экономит, если без неё победы не видать.
// Шансы — быстрая прикидка по силе заводских команд эпохи, частников, ваших машин и пилотов (как «итог без вас»).
function mgrDrv(s,id){return id==='me'?{sk:pioSk(s)}:(drvObj(id)||{sk:0.6});}
function mgrPerf(s,rc,e,md){const ref=rankOf(aiCarMd(rc.y),aiPrep(rc),rc.y,rc.t),sk=mgrDrv(s,e.drv).sk+kitAdd(s,'sk');return Math.pow(rankOf(md,e.prep,rc.y,rc.t)*kitK(s,'pw')/ref,1.6)*(0.8+0.4*(sk-0.5))*(globalThis.MGRK??0.94);}
/* ---------- 0.51: расчёт гонки без заезда ----------
   ТЗ 0.51, тема 5: «гонки сезона одной кнопкой» и быстрый расчёт для замеров. Раньше участие «в один клик» молча прокручивало
   настоящую физику заезда — 2–12 секунд счёта на гонку, партия бота с гонками шла около часа. Теперь итог считается тем же
   расчётом, которым менеджер команды оценивает шансы (mgrOdds): сила машины и гонщика против заводских команд, частников и
   мотоциклов эпохи, случайный разброс формы, сходы по надёжности — только разыгрывается одна гонка и выдаётся весь протокол.
   Режим «смотреть» и «за рулём» по-прежнему идут настоящим заездом. */
function raceCalc(setup){const s=G,rc=setup.rc,pio=PIONEERS[s.pioneer],rnd=Math.random,len=rc.km*1000;
  const ref=rankOf(aiCarMd(rc.y),aiPrep(rc),rc.y,rc.t),MK=globalThis.MGRK??0.94,nz=globalThis.MGRN??0.3,dnf=dnfTarget(rc.y,rc.t)*(['road','rally','endurance'].includes(rc.t)?2:0.9);
  const why=()=>pick(['мотор','зажигание','подшипник','рессора','радиатор','шины']);
  const L=setup.entries.map((e,i)=>{const me=e.drv==='me',d=me?null:DRIVERS.find(x=>x.id===e.drv),st=carStats(e.md,e.prep,rc.y),ok=rnd()<=finishChance(st,rc,s);
    return {you:true,cls:isMoto(e.md)?'moto':'car',name:s.company,label:entryLabel(s,rc,e),drv:me?meHead82(s):(d?d.n:''),drvId:e.drv,md:e.md,prep:e.prep,num:i+1,v:mgrPerf(s,rc,e,e.md)*(1-nz/2+rnd()*nz),dnf:ok?null:why(),vt:st.vmax||st.top||0};});
  const teams=fieldTeams(rc,s,setup.entries.length),hw=histWinnerTeam(rc,teams);
  raceField(rc,s,setup.entries.length,setup.entries.map(e=>e.drv)).forEach(e=>{const moto=e.cls==='moto',str=Math.pow(e.relK||1,1/0.6);let p,out;
    if(moto){p=Math.pow(rankOf(e.md,e.prep,rc.y,rc.t)/ref,1.6)*(0.8+0.4*((e.sk||0.65)-0.5))*MK;out=rnd()>finishChance(carStats(e.md,e.prep,rc.y),rc,s);}
    else if(e.priv){p=privPerf(e,rc);out=rnd()<dnf*1.1;}
    else{const isHw=hw&&(hw.t82?!!hw.d82&&e.drvName===hw.d82.n:e.name===hw.n);p=(e.pw||1)*(isHw?hwK82(hw):1);out=!isHw&&rnd()<dnf*clamp(1.4-0.4*str,0.6,1.3);}
    L.push({you:false,cls:moto?'moto':'car',name:e.name,label:e.label,drv:e.drvName,drvId:e.drvId||null,md:null,prep:e.prep,tc:e.tc,priv:e.priv?1:0,pmy:e.pmy||0,works:e.works||'',v:p*(0.92+rnd()*0.16),dnf:out?why():null});});
  // порядок: финишировавшие — по силе в этой гонке, сошедшие — следом; время — от средней скорости победителя эпохи
  L.sort((a,b)=>(a.dnf?1:0)-(b.dnf?1:0)||b.v-a.v);const top=L.find(o=>!o.dnf),vRef=Math.max(8,(top&&top.vt?top.vt:aiTopSpeed(rc.y))*0.55),t0=len/vRef,pc={};
  const res=L.map(o=>{pc[o.cls]=(pc[o.cls]||0)+1;return {pos:pc[o.cls],cls:o.cls,name:o.name,drv:o.drv,you:o.you,player:false,label:o.label,fin:o.dnf?null:t0*Math.pow((top?top.v:o.v)/Math.max(1e-6,o.v),0.35),dnf:o.dnf,md:o.you?o.md:null,drvId:o.drvId,tc:o.tc,num:o.num,prep:o.prep,punct:0,priv:o.priv||0,pmy:o.pmy||0,inj:null,mInj:null,dmg:0,works:o.works||'',stops:[]};});
  return {res,info:{len,quit:false,calc:1}};}
function aiTopSpeed(y){try{const st=carStats(aiCarMd(y),2,y);return st.vmax||st.top||30;}catch(_){return 30;}}
function mgrOdds(s,rc,entries,N){const cars=mgrCarsFor(s,rc),rnd=mulberry32(hashStr(rc.key+'|'+mi(s)+'|'+entries.map(e=>e.drv+e.car+e.prep).join())),dnf=dnfTarget(rc.y,rc.t)*(['road','rally','endurance'].includes(rc.t)?2:0.9);
  const teams=fieldTeams(rc,s,entries.length),hw=histWinnerTeam(rc,teams),pr=privField(rc,s,new Set());
  const mine=entries.map(e=>{const md=cars.find(m=>m.id===e.car)||cars[0],st=carStats(md,e.prep,rc.y);return {p:mgrPerf(s,rc,e,md),fin:finishChance(st,rc,s),mo:isMoto(md)};});
  // 0.33: одни мотоциклы — соперники только мотоциклы своего класса
  const moto=mine.length&&mine.every(m=>m.mo),ref=rankOf(aiCarMd(rc.y),aiPrep(rc),rc.y,rc.t),mf=moto?motoField(rc,s).map(e=>({p:Math.pow(rankOf(e.md,e.prep,rc.y,rc.t)/ref,1.6)*(0.8+0.4*(e.sk-0.5))*(globalThis.MGRK??0.94),fin:finishChance(carStats(e.md,e.prep,rc.y),rc,s)})):[];
  const P=[0,0,0,0];for(let n=0;n<N;n++){const R=[];
    if(moto)mf.forEach(o=>{if(rnd()>o.fin)return;R.push(o.p*(0.92+rnd()*0.16));});
    else{teams.forEach(t=>{if(rnd()<dnf*clamp(1.4-0.4*t.str,0.6,1.3)&&t!==hw)return;R.push(Math.pow(t.str,1.6)*teamBoost(t,rc)*(1+raceHeat(s))*(t===hw?hwK82(hw):1)*(0.92+rnd()*0.16));});
    pr.forEach(e=>{if(rnd()<dnf*1.1)return;R.push(privPerf(e,rc)*(0.92+rnd()*0.16));});}
    let best=-1;const nz=globalThis.MGRN??0.3;mine.forEach(m=>{if(rnd()>m.fin)return;const v=m.p*(1-nz/2+rnd()*nz);if(v>best)best=v;});
    if(best<0){P[3]++;continue;}const ahead=R.filter(v=>v>best).length;P[Math.min(3,ahead)]++;}
  return {win:P[0]/N,p2:P[1]/N,p3:P[2]/N};}
function mgrFame(s){const pr=((s.hist&&s.hist.profit)||[]).slice(-12),avg=pr.length?pr.reduce((a,b)=>a+b,0)/pr.length:0;return Math.max(0,avg);}
function managerPlan(s,rc){const key=rc.key+'|'+mi(s)+'|'+Math.round(Math.log2(Math.max(1,s.cash)))+'|'+(s.drivers||[]).join()+'|'+mgrCarsFor(s,rc).map(m=>m.id).join()+'|'+kitSig(s);
  const C=managerPlan.c||(managerPlan.c=new Map());if(C.has(key))return C.get(key);if(C.size>40)C.clear();
  const cars=mgrCarsFor(s,rc).sort((a,b)=>raceRank(b,rc)-raceRank(a,rc));if(!cars.length){C.set(key,null);return null;}
  const mk=cars.every(m=>isMoto(m))?0.3:1;   // класс мотоциклов: приз и слава — около трети автомобильных
  const maxE=mgrMaxE(rc,cars),cap=Math.max(0,s.cash*0.3),pz=racePrize(rc)*mk,fame=mgrFame(s)*(rc.major?1.5:0.6)*mk+pz*0.5;
  const own=(s.drivers||[]).filter(id=>!drvOut(s,id)).map(id=>DRIVERS.find(d=>d.id===id)).filter(Boolean).map(d=>({id:d.id,sk:d.sk,own:1}));
  if(pioRacer(s)&&!meOut(s))own.push({id:'me',sk:pioSk(s),own:1});
  const hired=availDrivers(s).sort((a,b)=>b.sk-a.sk).slice(0,5).map(d=>({id:d.id,sk:d.sk,own:0}));
  const pools=[own.slice().sort((a,b)=>b.sk-a.sk),own.concat(hired).sort((a,b)=>b.sk-a.sk)];let best=null;
  for(const pool of pools)for(let k=1;k<=Math.min(maxE,4);k++){const ds=pool.slice(0,k);if(ds.length<k)continue;
    for(const lean of [0,1]){const entries=ds.map((p,j)=>{const md=cars[Math.min(j,cars.length-1)],e={drv:p.id,car:md.id,prep:1,tyre:'soft',gear:0},a=raceAdvice(rc,e,md,carStats(md,1,rc.y),s);Object.assign(e,a.rec);if(lean&&e.prep>1)e.prep=1;if(!prepAllowed(e.prep,s,rc,md))e.prep=1;if(typeof formulaMust==='function'&&formulaMust(rc,md))e.prep=3;return e;});
      const cost=entries.reduce((a,e)=>a+entryCost(rc,e,s).total,0);if(cost>s.cash||(k>1&&cost>cap))continue;
      const O=mgrOdds(s,rc,entries,globalThis.MGRSIMS||260),ev=O.win*(pz+fame)+O.p2*(pz*0.5+fame*0.3)+O.p3*(pz*0.25+fame*0.12)-cost;
      if(!best||ev>best.ev+Math.max(50,cost*0.02))best={entries,cost,ev,O};}}
  C.set(key,best);return best;}
Object.assign(RACE_ACT,{
  raceQuick:d=>{const s=G,rc=raceByKey(d.k);if(!rc||R||s.pending.length)return;const M=managerPlan(s,rc);if(!M||!M.entries.length){toast(raceCarsFor(s,rc).length?'Денег не хватает даже на одну машину':typeof formulaNeed==='function'&&formulaNeed(s,rc)?formulaNeedTxt(s,rc):'Нет машин в производстве');return;}
    RS={key:d.k,entries:M.entries,open:0,mode:'calc',more:false};RACE_ACT.raceGo();},   // 0.51: «в один клик» — расчёт без заезда (raceCalc), итог сразу
  raceAutoToggle:()=>{const s=G;if(!s)return;s.tm=s.tm||{};s.tm.auto=!s.tm.auto;if(s.tm.auto&&!(s.tm.cap>0))s.tm.cap=raceAutoCapDef(s);toast(s.tm.auto?`Команда сама участвует в гонках сезона: до ${money(s.tm.cap)} в год`:'Гонки сезона — снова по вашей заявке');save();render();flushToasts();},
  raceAutoBud:d=>{const s=G;if(!s)return;s.tm=s.tm||{};const c=s.tm.cap>0?s.tm.cap:raceAutoCapDef(s),step=cpi(s)*100,n=d&&d.k==='-'?c/1.5:c*1.5;s.tm.cap=Math.max(Math.round(500*cpi(s)/100)*100,Math.round(n/step)*step);save();render();},
  raceQuickEdit:d=>{const s=G,rc=raceByKey(d.k);if(!rc)return;const M=managerLineup(s,rc);RS={key:d.k,entries:M&&M.entries.length?M.entries:[defaultEntry(s,rc,[])],open:0,mode:'sim',more:false};renderRaceSetup();}
});
// 0.19: как проходила гонка на самом деле — старт, час, погода
const SCN_ST_NAME={grid:'все вместе, по флагу',interval:'по одному, с интервалом',pairs:'парами, с интервалом',rolling:'с ходу, за машиной-лидером',lemans:'бегом к машинам (старт Ле-Мана)',solo:'поодиночке, на время'};
function scnSetupHTML(rc){try{const S=scnFor(rc),hh=((S.h0%24)+24)%24,hm=String(Math.floor(hh)).padStart(2,'0')+':'+String(Math.round((hh%1)*60)).padStart(2,'0');
  const wx=S.named&&S.wx?S.wx.map(x=>(x[2]>0.3?'дождь':WX_NAME[x[1]]||x[1])).filter((v,i,a)=>a.indexOf(v)===i).join(' → '):'';
  const night=S.span>=8&&[...Array(9)].some((_,k)=>scnSun(((S.h0+S.span*k/8)%24+24)%24,(rc.m??5),S.lat||47).el<-0.05);
  return `<div class="scn-card"><div class="label">${rc.match?'Как пройдёт заезд':'Как это было'}</div><p class="small" style="margin-top:4px">Старт — ${SCN_ST_NAME[S.st]||S.st}${S.noh83?'':', в '+hm}${night?' · гонка идёт и ночью':''}${S.span>=2?' · за гонку проходит ~'+Math.round(S.span)+' ч':''}${wx?' · погода: '+esc(wx):''}${S.dust>=2?' · пыль столбом':''}${S.crowdRoad?' · зрители прямо на дороге':''}${S.neutral?' · нейтрализация в пути':''}.</p>${S.b?`<p class="small muted" style="margin-top:4px">${esc(S.b)}</p>`:''}</div>`;}catch(e){return '';}}
// 0.24: матч один на один — кто соперник и на чём едет
function matchSetupHTML(rc,s){const C=s.chal,rs=matchRivalStats(rc),rec=rc.kind==='record';
  return `<div class="advice" style="margin-top:8px"><div class="label">⚔️ ${esc(MATCH_ST[rc.kind]||'Матч')} с ${esc(rc.rv.n)}</div><ul>
    <li>${rec?(rc.t==='sprint'?'Каждый едет один, на время: разгон и мерный участок. Чья скорость выше — тот и выиграл.':'Каждый проходит круг один, на время. Лучшее время — ваше пари.'):'Одна машина против одной: старт вместе, по флагу. Кто первым на финише — тот и прав.'}</li>
    <li>У соперника — заводская гоночная машина ≈${rs.hp} л.с., до ${rs.kmh} км/ч${rc.rv.dn?`, за рулём ${esc(rc.rv.dn)}`:''}.</li>
    ${C&&C.acc&&C.rk===rc.key?`<li>Пари — ${esc(stakeText(C))}. Не приедете — пари проиграно.</li>`:''}</ul></div>`;}
