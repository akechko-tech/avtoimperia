/* ================= LEGACY: firsts, score, comparison with history ================= */
// Первенства: игрок внедрил технологию или деталь раньше, чем это случилось в истории
// 0.25: кто и когда впервые поставил деталь на машины в настоящей истории (ключи — детали из 01-data.js; прежняя таблица съехала на добавленных деталях)
// 0.32: и мотоциклы: кто первым сделал деталь в истории (первенство раньше них — в зачёт наследия)
const PART_HIST={me4:[1905,'FN (Four)'],me5:[1907,'Indian и Harley-Davidson'],me7:[1913,'Scott'],me8:[1923,'BMW (R 32)'],me9:[1924,'Norton и Sunbeam'],me11:[1928,'DKW (E 206)'],mt4:[1914,'Indian и Harley-Davidson'],mt5:[1923,'BMW (R 32)'],mb1:[1903,'Graham Brothers (первая коляска)'],mw3:[1923,'Dunlop'],e2:[1898,'Daimler (мотор «Феникс» Майбаха)'],e10:[1903,'Cadillac'],e3:[1903,'Aster'],e9:[1908,'Ford (Model T)'],e4:[1908,'Continental'],e5:[1909,'Daimler из Ковентри (мотор Найта)'],
  e14:[1914,'Dodge Brothers'],e6:[1914,'Cadillac (первый массовый V8)'],e11:[1922,'Austin и Citroën'],e7:[1922,'верхнеклапанные моторы двадцатых'],e8:[1919,'Isotta Fraschini (Tipo 8)'],e12:[1929,'Chevrolet («шестёрка по цене четвёрки»)'],
  g2:[1891,'Panhard et Levassor'],g3:[1899,'Луи Рено'],g4:[1901,'Oldsmobile'],g7:[1928,'Cadillac'],
  k2:[1902,'Луи Рено'],k3:[1910,'Isotta Fraschini'],k6:[1919,'Hispano-Suiza'],k4:[1921,'Duesenberg'],k5:[1927,'Ford (Model A)'],
  c2:[1891,'Panhard et Levassor'],c3:[1901,'Mercedes (Вильгельм Майбах)'],c6:[1908,'Ford (Model T)'],c5:[1906,'Морис Удай (гидравлический амортизатор)'],c7:[1922,'Lancia (Lambda)'],
  w2:[1895,'Michelin'],w3:[1904,'Continental'],w4:[1906,'Michelin (съёмные обода)'],w5:[1908,'Rudge-Whitworth'],w6:[1913,'Goodyear и Palmer'],w7:[1908,'Sankey'],w8:[1923,'Firestone'],
  b4:[1910,'Cadillac (закрытый кузов Fisher)'],b9:[1922,'Essex (Coach)'],b5:[1922,'Dodge Brothers и Budd'],b6:[1896,'Daimler']};
// 0.49: histM — месяц события в истории (0–11), если он известен: опередили на месяцы — так и пишем («на 2 месяца», «только в сентябре 1913 года»),
// а не «на 1 год… только в 1914 году», как выходило у мёртвой петли (Нестеров сделал её в сентябре 1913-го)
function recordFirst(s,key,name,histY,who,histM,art){if(!s.firsts)s.firsts={};const hm=histM===undefined||histM===null?null:+histM;
  if(s.firsts[key]||(hm===null?s.y>=histY:s.y*12+s.m>=histY*12+hm))return;
  const dm=hm===null?(histY-s.y)*12:histY*12+hm-(s.y*12+s.m),yrs=Math.floor(dm/12),lead=dm>=12?`${yrs} ${plural(yrs,'год','года','лет')}`:`${dm} ${plural(dm,'месяц','месяца','месяцев')}`,when=hm===null||dm>=12?`в ${histY} году`:`в ${MONTHS_P[hm]} ${histY} года`;
  if(s.botFirsts&&s.botFirsts[key]&&s.botFirsts[key].y<=s.y){const b=s.botFirsts[key];addLog(`${name}: первенство уже у ${b.n} (${b.y}).`,'');return;}/* 0.41: бот успел раньше */
  s.firsts[key]={y:s.y,name,hy:histY,who};if(hm!==null)s.firsts[key].hm=hm;addLog(`Первыми в мире: ${name} — на ${lead} раньше, чем ${who}.`,'good');pendingToasts.push('🌟 Первыми: '+name);
  const rid=reelGet(key,s)?key:null;if(rid)reelUnlock(s,rid);
  try{trophyAdd(s,{kind:'record',title:`Первыми в мире: ${name}`,sub:`на ${lead} раньше, чем ${who}`,story:`В настоящей истории это сделал ${who} только ${when}.`,key:'first|'+key,reel:rid||'',pt:'Первыми в мире!'});}catch(_){errQuiet(_);}
  if(!G.pending.length)pushEvent({own:1,...(art||{}),/* 0.49: art — {airId} или {noArt:1}: у первенства в небе — аэроплан, а не лучший автомобиль марки */title:'Первыми в мире!',deck:name,text:`«${s.company}» опередила историю на ${lead}: в настоящем прошлом это сделал ${who} только ${when}. Газеты всего мира пишут о новинке.`,choices:rid?[['Читать дальше','ok'],['▶ Кинохроника','reel:'+rid]]:undefined},true);
  s.rep=clamp(s.rep+4,0,100);}
function checkFirstParts(md){const s=G,p=parts(md),cp=(s.rd&&s.rd.copied)||{};[p.e,p.g,p.c,p.k,p.b,p.w].forEach(x=>{const h=x&&PART_HIST[x.id];if(h&&s.y<h[0]&&!cp[x.id])recordFirst(s,'part:'+x.id,x.name,h[0],h[1]);});}
function checkFirstTech(k,l){const s=G,lv=TECH[k].lv[l-1];if(lv&&lv.hist)recordFirst(s,'tech:'+k+':'+l,lv.name,lv.hist[0],lv.hist[1]);}
function plural(n,a,b,c){n=Math.abs(n)%100;const n1=n%10;if(n>10&&n<20)return c;if(n1>1&&n1<5)return b;if(n1===1)return a;return c;}
function legacyYear(s){if(!s.lhist)s.lhist=[];s.lhist.push({y:s.y-1,sold:s.peakLast||0,val:Math.round(companyValue(s)),rep:Math.round(s.rep),sh:+(s.shLast||0).toFixed(4)});if(s.lhist.length>40)s.lhist.shift();}
const RACE_W={major:6,normal:2};
// 0.30: НАСЛЕДИЕ — ЭТО ИМПЕРИЯ, А НЕ РАННИЕ ПОБЕДЫ. В 0.29 спорт давал до 400 очков, а изобретения — до 240: молодая марка
// с гонками и парой первенств к 1911 году обходила Ford и General Motors с их миллионами машин. Теперь главное — масштаб
// (до 450: лучший год и всё выпущенное за эпоху) и рынок (до 250: доля, удержанная годами); спорт (до 150) копится по сезонам —
// не больше 30 очков за год (0.32: 20); инновации — до 150 (первенство — 25, если новинка пошла в серию); капитал — до 200; бренд — до 160.
const LEG_MAX={scale:450,market:250,innov:150,sport:150,capital:200,brand:160};
// 0.41: масштаб — в лошадиных силах (отзыв: «кто больше продал в лошадях, а не в штуках»): верх шкалы — Ford 1929 (≈ 40 млн л. с. за год, ≈ 420 млн за эпоху);
// старая шкала в штуках (1 машина ≈ 20 л. с.) остаётся для сохранений без накопителей и для марок истории (peak/cum × hp марки)
const LEG_HP=20;
function legacyParts(o){
  const pk=o.hpPeak!=null?o.hpPeak/LEG_HP:(o.peak||0),cm=o.hpCum!=null?o.hpCum/LEG_HP:(o.cum||0);
  const scale=0.5*450*Math.log10(1+pk/1000)/Math.log10(1+2000)+0.5*450*Math.log10(1+cm/10000)/Math.log10(1+2100);
  const market=230*Math.min(1,(o.shareYrs||0)/12)+5*Math.min(4,o.abroad||0);
  const innov=Math.min(150,25*Math.min(5,o.firsts||0)+Math.min(24,3*(o.techs||0))+Math.min(30,6*(o.kingTech||0)));
  const sport=Math.min(150,o.sportPts!=null?o.sportPts:(o.wins||0)*RACE_W.major+(o.minor||0)*RACE_W.normal+(o.titles||0)*25);
  const capital=200*Math.log10(1+Math.max(0,o.val||0)/1e6)/Math.log10(1+4000);
  const mat=clamp((o.age||0)/20,0.1,1),brand=Math.min(100,(o.rep||0)*mat)+Math.min(40,o.legend||0)+Math.min(20,4*(o.kingClass||0));
  return {scale,market,innov,sport,capital,brand,total:scale+market+innov+sport+capital+brand,mat};
}
// спорт по сезонам: победы (большая гонка — 6, обычная — 2) и титулы (25) — не больше 30 очков за год
// 0.32: не больше 20 очков за сезон — максимум спорта (150) за восемь сезонов побед, а не за пять: имя на трассах строят годами
const SPORT_SEASON=20;
function sportPts(s){const Y={};ownRaces(s).forEach(r=>{if(r.place!==1||r.y==null)return;Y[r.y]=(Y[r.y]||0)+(r.major?RACE_W.major:RACE_W.normal);});
  // 0.37: победы в небе — как гонки (большие призы — как большие гонки), мировой рекорд — 4 очка
  try{airSportYears(s).forEach(([y,v])=>{Y[y]=(Y[y]||0)+v;});}catch(_){errQuiet(_);}
  ownTitles(s).filter(t=>!/^king-/.test(t.id||'')||t.id==='king-race').forEach(t=>{if(t.y!=null)Y[t.y]=(Y[t.y]||0)+25*(t.w||1);});
  return Object.values(Y).reduce((a,v)=>a+Math.min(SPORT_SEASON,v),0);}
function coFoundedY(s){return s.racer&&s.racer.founded?s.racer.founded.y:(s.startY||1895);}
// гонки и титулы самой марки: без личной карьеры гонщика-основателя до основания
function ownRaces(s){return (s.raceLog||[]).filter(r=>!('works' in r)&&!r.rx);}
function ownTitles(s){const fy=s.racer&&s.racer.founded?s.racer.founded.y:0;return (s.titles||[]).filter(t=>!t.rx&&!(fy&&t.y<fy));}
// первенство по детали засчитывается, когда машин с этой деталью продано хотя бы 300 (новинка пошла в серию)
function firstsLive(s){return Object.keys(s.firsts||{}).filter(k=>{if(/^eq:/.test(k)){const id=k.slice(3);return s.models.some(m=>eqHas(m,id)&&(m.totalSold||0)>=300);}if(!/^part:/.test(k))return true;const id=k.slice(5);return s.models.some(m=>PART_KEYS.some(q=>m[q]===id)&&(m.totalSold||0)>=300);}).length;}
function playerLegacy(s){
  const wins=ownRaces(s).filter(r=>r.place===1),major=wins.filter(r=>r.major).length,minor=wins.length-major;
  const bestModel=Math.max(0,...s.models.filter(m=>!isMoto(m)).map(m=>m.totalSold));const longModel=s.models.some(m=>m.launched!==undefined&&m.status!=='dev'&&(mi(s)-m.launched)>=120&&m.totalSold>1000);
  const abroad=Object.keys(s.peak.share||{}).filter(c=>c!==s.country&&s.peak.share[c]>=0.05).length;
  const techs=Math.min(8,Object.values(s.tech||{}).reduce((a,b)=>a+b,0));
  const T=ownTitles(s),kings=T.filter(t=>/^king-/.test(t.id||'')),sportT=T.filter(t=>!/^king-/.test(t.id||'')||t.id==='king-race');
  // доля, удержанная годами: сумма годовых долей дома (старые сохранения — лучшая доля × прожитые годы)
  const LH=(s.lhist||[]).filter(h=>h.sh!=null),age=Math.max(0,s.y-coFoundedY(s));
  const shareYrs=LH.length?LH.reduce((a,h)=>a+h.sh,0):(s.peak.shY!=null?s.peak.shY:((s.peak.share||{})[s.country]||0))*Math.min(age,15)*0.6;
  // 0.32: мотоциклы — за четверть машины (масштаб и выпуск, а не имя автомобильной марки)
  // 0.37: аэропланы — каждый за пять машин (масштаб), доля на рынке аэропланов — к доле рынка (у авиатора — вся, у автомобильной фирмы — половина)
  const AL=airLegacyBits(s);
  const W=s.world&&s.world.v?s.world.my:null,hpOk=W&&W.hp>0&&(mi(s)-(s.world.since||0))>=12;
  const inp={peak:Math.max(s.peak.year||0,s.yearSold||0)+0.25*Math.max(s.peak.myear||0,s.myearSold||0)+AL.peak,cum:(typeof totalSold==='function'?totalSold(s):0)+0.25*motoSold(s)+AL.cum,hpPeak:hpOk?Math.max(W.hpPeak,W.hpY):null,hpCum:hpOk?W.hp:null,shareYrs:shareYrs+AL.shY,abroad,firsts:firstsLive(s),techs,kingTech:kings.filter(t=>t.id==='king-tech').length,
    kingClass:kings.filter(t=>t.id!=='king-tech'&&t.id!=='king-race').length,sportPts:sportPts(s),val:companyValue(s),rep:s.rep,age,
    legend:(bestModel>=1e6?60:bestModel>=1e5?30:0)+(longModel?20:0)};
  const L=legacyParts(inp);L.inp=inp;
  // 0.21: очки наследия, выигранные в пари, — к имени марки (0.32: в пределах шкалы бренда — 160)
  if(s.legBonus){const b=Math.min(LEG_MAX.brand,L.brand+s.legBonus)-L.brand;if(b>0){L.brand+=b;L.total+=b;}}
  // 0.31: прежние компании основателя (проданные) — половина их очков
  if(s.pastCos&&s.pastCos.length&&typeof rbLegacy==='function'){L.prev=rbLegacy(s);L.total+=L.prev;}
  return L;
}
// 0.61 (ТЗ 3.2): марки истории — по лучшему итогу за всю эпоху (сейчас 1895–1960), а не по 1929 году. Итог эпохи — из расчёта истории
// (16a-era.js, HIST_ERA_DATA.co); сводка 1929 года остаётся нижней границей: берём большее из двух. 
// 0.61, решение автора 6 декабря: концерн считается в самом расчёте истории (16d-concern61.js) — марка идёт в его зачёт с года вступления
function eraCo(n){const C=typeof HIST_ERA_DATA!=='undefined'&&HIST_ERA_DATA&&HIST_ERA_DATA.co;if(!C)return null;
  const L=[C[coKey(n)]].filter(Boolean);if(!L.length)return null;const S=i=>L.reduce((a,v)=>a+(v[i]||0),0);
  return {hp:S(0),pk:S(1),shY:S(2),ab:Math.max(...L.map(v=>v[3]||0)),sp:S(4),val:S(5),firsts:S(6),f:Math.min(...L.map(v=>v[7])),l:Math.max(...L.map(v=>v[8])),c:L[0][9],u:S(10)};}
function histLegacy(h){const e=eraCo(h.n),age=(e?Math.max(1929,e.l):1929)-h.f,k=(h.hp||LEG_HP)/LEG_HP;
  return legacyParts({peak:Math.max(h.peak*k,e?e.pk/LEG_HP:0),cum:Math.max(h.cum*k,e?e.hp/LEG_HP:0),shareYrs:Math.max(h.share*Math.min(15,1929-h.f),e?e.shY:0),abroad:Math.max(h.c==='us'?1:0,e?e.ab:0),firsts:Math.max(h.firsts,e?e.firsts:0),techs:8,
    sportPts:Math.max(h.wins*RACE_W.major+h.wins*RACE_W.normal+h.titles*25,e?e.sp:0),val:Math.max(h.val,e?e.val:0),rep:h.rep,age,legend:h.legend?40:0});}
// марки, которых нет в сводке 1929 года (Volkswagen, Toyota, Nissan…): десять сильнейших по итогу эпохи — в тот же ряд
let ERA_EXTRA=null;function eraExtra(){if(ERA_EXTRA)return ERA_EXTRA;ERA_EXTRA=[];const C=typeof HIST_ERA_DATA!=='undefined'&&HIST_ERA_DATA&&HIST_ERA_DATA.co;if(!C)return ERA_EXTRA;
  const skip={},cars={};HIST_CO.forEach(h=>{skip[coKey(h.n)]=1;});
  for(const c in COMPS)COMPS[c].forEach(cp=>{if(!cp.imp)cars[coKey(cp.n)]=1;});if(typeof CONCERNS!=='undefined')CONCERNS.forEach(K=>{cars[K.n]=1;});
  for(const n in C){if(skip[n]||!cars[n])continue;const v=C[n],age=v[8]-v[7];if(age<5)continue;
    ERA_EXTRA.push({n,c:v[9],p29:v[10],val:v[5],era:1,note:'итог '+v[7]+'–'+v[8]+' — по истории марки в игре',L:legacyParts({peak:v[1]/LEG_HP,cum:v[0]/LEG_HP,shareYrs:v[2],abroad:v[3],firsts:v[6],techs:8,sportPts:v[4],val:v[5],rep:60,age,legend:0})});}
  ERA_EXTRA.sort((a,b)=>b.L.total-a.L.total);return ERA_EXTRA=ERA_EXTRA.slice(0,10);}
function histBestYear(h){const e=eraCo(h.n);return Math.max(h.peak||0,h.p29||0,e?e.u:0);}
const LEG_NAMES={scale:'Масштаб',market:'Рынок',innov:'Инновации',sport:'Спорт',capital:'Капитал',brand:'Бренд'};
// марка из истории, которую в этой партии основали вы (играя за Генри Форда, соревнуетесь и с «историческим Ford» — тем, что был на самом деле)
const LEG_TWIN={ford:'Ford',benz:'Mercedes-Benz',renault:'Renault',peugeot:'Peugeot',bugatti:'Bugatti',agnelli:'FIAT',morris:'Morris',durant:'General Motors',rolls:'Rolls-Royce'};
function legacyTable(s){
  const me=playerLegacy(s),tw=s.brandRef?s.brandRef.n:LEG_TWIN[s.pioneer];const air=typeof airOnly==='function'&&airOnly(s),late=!air&&typeof legacyRows80==='function'&&gameStartY(s)>1929;const rows=late?legacyRows80(s,tw):(air?AIR_HIST_CO:HIST_CO).map(h=>({n:h.n===tw?'исторический '+h.n:h.n,c:h.c,p29:histBestYear(h),val:h.val,note:h.note,L:histLegacy(h)}));if(!air&&!late)eraExtra().forEach(r=>rows.push(r));
  rows.push({n:s.company,c:s.country,you:1,p29:s.peak.year||0,val:companyValue(s),L:me});
  rows.sort((a,b)=>b.L.total-a.L.total);return {rows,me,place:rows.findIndex(r=>r.you)+1};
}
/* 0.80 (8.43, п. 7): герой, начавший после 1929 года, сравнивается с марками своего времени — теми, что работали в его годы, и со всеми
   марками своей страны (раньше Тата 1954 года стоял в ряду с Bugatti, Duesenberg и Delage и их лучшими годами до 1929-го).
   Очки марки — итог всей её истории в игре (среза «на год конца партии» в данных нет — это сказано под таблицей). */
function legacyRows80(s,tw){const C=typeof HIST_ERA_DATA!=='undefined'&&HIST_ERA_DATA&&HIST_ERA_DATA.co,y0=gameStartY(s),y1=Math.max(y0,s.y),rows=[],seen={};if(!C)return rows;
  const bad=n=>/^Импорт|^Новые заводы|и другие$|^Ввоз/.test(n);
  HIST_CO.forEach(h=>{const e=eraCo(h.n);seen[coKey(h.n)]=1;if(!e||e.l<y0||e.f>y1)return;rows.push({n:h.n===tw?'исторический '+h.n:h.n,c:h.c,p29:histBestYear(h),val:h.val,note:h.note,L:histLegacy(h)});});
  for(const n in C){if(seen[n]||bad(n))continue;const v=C[n],age=v[8]-v[7];if(age<5||v[8]<y0||v[7]>y1)continue;
    rows.push({n:n===tw?'исторический '+n:n,c:v[9],p29:v[10],val:v[5],era:1,note:v[7]+'–'+v[8]+' · '+((COUNTRIES[v[9]]||{}).name||'мир'),L:legacyParts({peak:v[1]/LEG_HP,cum:v[0]/LEG_HP,shareYrs:v[2],abroad:v[3],firsts:v[6],techs:8,sportPts:v[4],val:v[5],rep:60,age,legend:0})});}
  rows.sort((a,b)=>b.L.total-a.L.total);const home=rows.filter(r=>r.c===s.country).slice(0,14),rest=rows.filter(r=>r.c!==s.country).slice(0,Math.max(10,30-home.length));
  return home.concat(rest);}
function bustOf(s){return s&&s.over&&(s.bust||(s.cash<-debtLimit(s)||s.cash<0&&s.y<END_Y-1?{t:mi(s)}:null));}   /* 0.83: пределы долга уровней сменились — закрытая раньше срока партия с долгом остаётся закрытой */
function legacyTitle(t){if(G&&typeof airOnly==='function'&&airOnly(G))return airLegacyTitle(t);
  {const B=bustOf(G);if(B)return [`«${G.company}» закрыта ${miDateIn(B.t)}`,`Банкротство ${miDateIn(B.t)}${B.why?': '+B.why:': долги превысили то, что готовы были ждать кредиторы'}. Марка осталась в истории такой, какой успела стать.`];}
  const me=t.me,cats=['scale','market','innov','sport','capital','brand'],norm=LEG_MAX;
  const top=cats.slice().sort((a,b)=>me[b]/norm[b]-me[a]/norm[a])[0];
  if(t.place===1)return ['Величайшая автоимперия эпохи','Ни одна настоящая компания эпохи не оставила такого следа.'];
  if(top==='scale'&&me.scale>=360)return ['Новый Форд','Ваши машины ездят по всему миру — автомобиль стал вещью для всех.'];
  if(top==='sport'&&me.sport>=120)return ['Бугатти своего времени','Имя компании знают по победам на трассах.'];
  if(top==='brand'&&me.brand>=110)return ['Роллс-Ройс эпохи','Ваша марка — синоним надёжности и роскоши.'];
  if(top==='innov'&&me.innov>=120)return ['Изобретатели эпохи','Вы придумали то, чем потом пользовались все.'];
  if(top==='capital'&&me.capital>=160)return ['Финансовая империя','Как General Motors: сила компании — в деньгах и управлении.'];
  if(t.place<=5)return ['Великая компания','Одна из пяти самых заметных автомобильных компаний эпохи.'];
  if(t.place<=12)return ['Заметная марка','Историки автомобиля знают вашу компанию.'];
  return ['Одна из сотен марок','Из сотен марок начала века до конца эпохи дожили единицы. Ваша — среди них.'];
}
function finalResults(s,show){
  const t=legacyTable(s),[title,sub]=legacyTitle(t);
  s.final={place:t.place,total:Math.round(t.me.total),title};
  if(!s.fameSaved){s.fameSaved=1;fameAdd({company:s.company,pioneer:s.pioneer,country:s.country,diff:s.diff,score:Math.round(t.me.total),place:t.place,title,year:s.y,from:gameStartY(s),sold:totalSold(s),bankrupt:!!bustOf(s)});}
  const text=`${sub}\nКомпания «${s.company}» заняла ${t.place}-е место среди ${t.rows.length} ${plural(t.rows.length,'автомобильной компании','автомобильных компаний','автомобильных компаний')} эпохи. Очки наследия: ${Math.round(t.me.total)}.\nПродано машин: ${totalSold(s).toLocaleString('ru-RU')}. Лучший год: ${fmtN(s.peak.year||0)} ${word82(s.peak.year||0,'машин')}. Побед в гонках: ${s.raceLog.filter(x=>x.place===1).length}. Титулов: ${(s.titles||[]).length}. Первенств: ${Object.keys(s.firsts||{}).length}. Стоимость компании: ${money(companyValue(s))}.`;
  if(show){openFinal();return;}
  s.pending.push({title:(bustOf(s)?'Итоги: ':'Итоги эпохи: ')+title,deck:bustOf(s)?`${gameStartY(s)}–${s.y}`:`«${s.company}» встречает ${s.y} год`,text,paper:true,choices:[['Сравнить с историей','final']]});
}
/* ---------- 0.26: наследие в людях — каждая N-я семья, фирма, лимузин, спортивная машина ---------- */
// Ваши машины на дорогах по классам (все страны игры): прибавились проданные, ушли старые
function pflMonth(s,r){const life=tabAt(CAR_LIFE,yf(s)),tl=tabAt(TRUCK_LIFE,yf(s));
  if(!s.pfl){s.pfl={people:0,middle:0,lux:0,sport:0,truck:0};let pf=0;for(const c in (s.pfleet||{}))pf+=s.pfleet[c]||0;const act=s.models.filter(m=>m.status==='prod'&&!isTruck(m));
    const tot=act.reduce((a,m)=>a+(m.totalSold||0),0)||1;act.forEach(m=>{s.pfl[segOf(m)]+=pf*(m.totalSold||0)/tot;});if(!act.length)s.pfl.people+=pf;
    s.models.filter(m=>isTruck(m)).forEach(m=>{s.pfl.truck+=(m.totalSold||0)*0.6;});}
  const add={};s.models.forEach(md=>{if(!md.soldBy)return;const g=isTruck(md)?'truck':segOf(md);for(const c in md.soldBy)add[g]=(add[g]||0)+(md.soldBy[c]||0);});
  for(const g in s.pfl)s.pfl[g]=Math.max(0,s.pfl[g]*(1-1/(12*(g==='truck'?tl:life)))+(add[g]||0));}
// Сколько машин класса на дорогах всех стран и у каждой марки: продажи за годы службы машины (история рынка)
function worldFleet(s){const t=yf(s),life=Math.round(tabAt(CAR_LIFE,t)),tl=Math.round(tabAt(TRUCK_LIFE,t)),out={tot:{},br:{}};
  for(const c in COUNTRIES)for(const g of SEGK){const L=g==='truck'?tl:life;for(let k=0;k<L;k++){const ss={y:Math.floor(t-k),m:6};if(ss.y<1895)break;const w=1-k/(L+1);
    out.tot[g]=(out.tot[g]||0)+segAnnual(c,g,ss)*w;
    (COMPS[c]||[]).forEach(cp=>{if(pkIs(cp,s))return;const v=compVol(cp,ss)*((cp.mix&&cp.mix[g])||0)*w;if(v>0){const n=compName(cp,s),B=out.br[n]=out.br[n]||{};B[g]=(B[g]||0)+v;}});}}
  return out;}
// «каждая 12-я» — до тысячи; дальше «одна из 16 000»
function oneIn(n,w){const r=Math.round(n);return r<=1?'каждая'+(w?' '+w:''):r<1000?`каждая ${r}-я${w?' '+w:''}`:r<=5e6?`одна${w?' '+w:''} из ${r.toLocaleString('ru-RU')}`:`одна${w?' '+w:''} из миллионов`;}
function humanLegacy(s){const pf=s.pfl||{},W=worldFleet(s),H=Object.keys(COUNTRIES).reduce((a,c)=>a+households(c,s),0);
  const cars=g=>g==='car'?['people','middle','lux','sport'].reduce((a,k)=>a+(pf[k]||0),0):(pf[g]||0),tot=g=>g==='car'?['people','middle','lux','sport'].reduce((a,k)=>a+(W.tot[k]||0),0):(W.tot[g]||0);
  const me={fam:cars('car')>0.5?H/cars('car'):0,car:cars('car')>0.5?tot('car')/cars('car'):0,truck:(pf.truck||0)>0.5?tot('truck')/pf.truck:0,lux:(pf.lux||0)>0.5?tot('lux')/pf.lux:0,sport:(pf.sport||0)>0.5?tot('sport')/pf.sport:0};
  const brs=Object.entries(W.br).map(([n,B])=>({n,car:['people','middle','lux','sport'].reduce((a,k)=>a+(B[k]||0),0),truck:B.truck||0,lux:B.lux||0,sport:B.sport||0}));
  const top=k=>brs.filter(b=>b[k]>0.5).sort((a,b)=>b[k]-a[k]).slice(0,3).map(b=>({n:b.n,v:tot(k==='car'?'car':k)/b[k],fam:k==='car'?H/b[k]:0}));
  return {me,H,top:{car:top('car'),truck:top('truck'),lux:top('lux'),sport:top('sport')}};}
function humanLegacyHTML(s){if(!s.pfl)return '';const L=humanLegacy(s),m=L.me,row=(t,v,rv)=>`<div class="hum-row"><span>${t}</span><b class="num">${v}</b>${rv?`<small class="muted">${rv}</small>`:''}</div>`;
  const cmp=(arr,f)=>arr.length?arr.map(b=>`${esc(b.n)} — ${f(b)}`).join(' · '):'';
  const lines=[];
  lines.push(row('Семьи',m.fam?`${oneIn(m.fam,'семья')} ездит на «${esc(s.company)}»`:'ваших машин на дорогах ещё нет',cmp(L.top.car,b=>oneIn(b.fam,'семья'))));
  if(m.car)lines.push(row('Машины на дорогах',`${oneIn(m.car,'машина')} — ваша`,cmp(L.top.car,b=>oneIn(b.v,'машина'))));
  if(m.truck||L.top.truck.length)lines.push(row('Фирмы',m.truck?`${oneIn(m.truck,'фирма')} с грузовиком возит грузы на вашем`:'ваших грузовиков у фирм пока нет',cmp(L.top.truck,b=>oneIn(b.v))));
  if(m.lux||(L.top.lux.length&&s.y>=1900))lines.push(row('Люкс',m.lux?`${oneIn(m.lux)} дорогая машина — ваша`:'ваших дорогих машин пока нет',cmp(L.top.lux,b=>oneIn(b.v))));
  if((m.sport||L.top.sport.length)&&sportAny(s))lines.push(row('Спорт',m.sport?`${oneIn(m.sport)} спортивная машина — ваша`:'ваших спортивных машин пока нет',cmp(L.top.sport,b=>oneIn(b.v))));
  return `<div class="label" style="margin-top:12px">Наследие в людях</div><div class="hum">${lines.join('')}</div><p class="small muted" style="margin-top:4px">Все ${Object.keys(COUNTRIES).length===6?'шесть':Object.keys(COUNTRIES).length} стран игры: семьи, машины и грузовики на дорогах (машина служит ${Math.round(tabAt(CAR_LIFE,yf(s)))} ${word82(Math.round(tabAt(CAR_LIFE,yf(s))),'лет','a')}). Серым — самые большие марки для сравнения.</p>`;}
