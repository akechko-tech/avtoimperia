/* ================= 0.82 · календарь и серии, 82.37: ХОЗЯИН ЗА РУЛЁМ — ПО ТОМУ, КТО ВО ГЛАВЕ ФИРМЫ В ЭТОМ ГОДУ =================
   Слово автора (20 декабря): «Генри Форд II не ездил за рулём в гонках»; «Он едет, если может и имеет право. Генри Форд II никогда не участвовал
   в гонках — вместо него может сесть любой другой пилот команды или наёмный на одно событие».
   Было: право ехать — по основателю (`s.pioneer`): в 1965 году «хозяином» «Форда» считался Генри Форд-старший, умерший в 1947-м; в пари пускали хозяина
   любого героя (8.26 п. 1 — этим решением заменено); «вы за рулём» писалось и про машину нанятого пилота.
   Стало: действующий глава года — headNow82 (паспорт героя: HERO_PASS80.leaves и succ). Преемник едет, только если сам гонялся (SUCC_OWN82; по
   research/0.80/heroes и Википедии таких почти нет). Возраст: любитель — до 50 лет, гонщик по ремеслу — до 55 (Фанхио ушёл в 47, Кираль ездил Монако в 55).
   Кто бросил гонки ещё до своей фирмы (OWN_END82), за руль не садится. «Еду сам» — игрок ведёт машину пилота: в кубке, газете и журнале — имя пилота. */
const SUCC_OWN82={'Bindo, Ernesto, Ettore Maserati':'am'};   // Эрнесто Мазерати гонялся на своих машинах до начала 1930-х
const OWN_END82={lamborghini:1948,late_honda_cars:1936,honda:1936,ferrari:1931};
const HEAD_RU82={'Henry Ford II':'Генри Форд II','Edsel Ford':'Эдсел Форд','Luca di Montezemolo':'Лука ди Монтедземоло','Gianni Lancia':'Джанни Ланча','Adele Miglietti Lancia':'Аделе Ланча','Carlo Pesenti':'Карло Пезенти','Pierre Lefaucheux':'Пьер Лефошё',
  'William C. Durant':'Уильям Дюрант','Frederic L. Smith':'Фредерик Смит','Jean Bugatti':'Жан Бугатти','Romano Artioli':'Романо Артиоли','Kiyoshi Kawashima':'Киёси Кавасима','Tadashi Kume':'Тадаси Кумэ','Nobuhiko Kawamoto':'Нобухико Кавамото','Hiroyuki Yoshino':'Хироюки Ёсино','Claude Johnson':'Клод Джонсон','Adolfo Orsi':'Адольфо Орси','Taizo Ishida':'Тайдзо Исида','Eiji Toyoda':'Эйдзи Тоёда'};
function headBorn82(s){const P=PIONEERS[s.pioneer]||{},m=/(1[789]\d\d)/.exec(P.yrs||'');return m?+m[1]:0;}
// кто во главе в этом году: {f — основатель, n — имя, k — 'pro' | 'am' | null, born}
function headNow82(s){const P=PIONEERS[s.pioneer]||{},H=typeof HERO_PASS80!=='undefined'?HERO_PASS80[s.pioneer]:null,ly=H&&H.leaves?+H.leaves[0]:0,own=!!(s.racer||s.brandRef||!ly||s.y<ly);
  if(own)return {f:1,n:P.name||'Хозяин',k:OWNER80[s.pioneer]||null,born:headBorn82(s)};
  const L=(H.succ||[]).filter(x=>x[0]&&!/^\(/.test(x[0])&&x[1]!=null&&+x[1]<=s.y).sort((a,b)=>b[1]-a[1]),S=L.find(x=>x[2]!=null&&+x[2]>=s.y)||L.find(x=>x[2]==null)||L[0]||(s.succ80&&s.succ80.name?[s.succ80.name]:null);
  return {f:0,n:S?HEAD_RU82[S[0]]||S[0]:'новое руководство',k:S&&SUCC_OWN82[S[0]]||null,born:0};}
{const f0=ownerKind80;ownerKind80=function(s){if(!s)return null;if(s.racer)return 'pro';try{return headNow82(s).k;}catch(e){errQuiet(e);return f0.apply(this,arguments);}};}
function ownAge82(s,h){return h.born?s.y-h.born:0;}
// почему хозяин не едет — одной строкой; '' — может
function headWhy82(s){if(!s||s.racer)return '';const h=headNow82(s);if(!h.k)return h.f?`${h.n} в гонках не ездил`:`во главе — ${h.n}: в гонках не ездил`;
  if(h.f&&OWN_END82[s.pioneer]&&s.y>OWN_END82[s.pioneer])return `${h.n} бросил гонки в ${OWN_END82[s.pioneer]} году`;const a=ownAge82(s,h);
  if(a>(h.k==='pro'?55:50))return `${h.n}: ${a} ${plural(a,'год','года','лет')} — за руль гоночной машины уже не садится`;return '';}
meAllowed80=function(s,rc){if(s&&s.racer)return {ok:true};const w=headWhy82(s);if(w)return {ok:false,why:w};const k=ownerKind80(s);
  if(ownerStopped80(s)&&k!=='pro')return {ok:false,why:`после аварии в «${s.ownerOff80.race}» (${s.ownerOff80.y}) хозяин за руль гоночной машины не садится`};
  if(k==='am'&&rc&&((typeof formulaRace==='function'&&formulaRace(rc))||rc.t==='record'||rc.kind==='record'))return {ok:false,why:'хозяин-любитель не садится в формульные и рекордные машины'};
  if(k==='am'&&rc&&rc.y>=1950&&rc.ser81)return {ok:false,why:'в серии едут профессионалы — за рулём пилоты команды'};return {ok:true};};
ownerLine80=function(s){if(s&&s.racer)return '';const h=headNow82(s),w=h.f&&OWNER_WHY80[s.pioneer],no=headWhy82(s);if(no)return `${no.charAt(0).toUpperCase()+no.slice(1)}${w&&h.k?` (${w})`:''}. В заявке и в пари за рулём — пилот команды или приглашённый на одну гонку.`;
  return h.k==='pro'?`Хозяин — гонщик по ремеслу${w?': '+w:''}.`:`Хозяин гонялся любителем${w?': '+w:''}. За рулём — пока не попадёт в серьёзную аварию; в формульные и рекордные машины не садится.`;};
// пари — тем же правилом
chalSelfOk80=function(s,C){if(!(s&&C&&['race','match','record'].includes(C.type)&&!s.racer&&!injOf(s,'me')))return false;const rc=C.type==='race'?raceByKey(C.rk):C.rc||null;return meAllowed80(s,rc).ok;};
{const f0=chalSelfLine80;chalSelfLine80=function(s,C){if(!s||!C||s.racer||!['race','match','record'].includes(C.type))return '';const r=f0.apply(this,arguments);if(r)return r;const rc=C.type==='race'?raceByKey(C.rk):C.rc||null,A=meAllowed80(s,rc),D=recDriver(s);
    return A.ok?'':` За руль — пилот команды${D&&D.id&&D.id!=='me'?` (${D.n}, мастерство ${Math.round(D.sk*100)})`:''} или приглашённый на одну гонку: ${A.why}.`;};}
{const f0=meName;meName=function(s){if(!s||s.racer||s.pioneer&&/^r?_?custom$/.test(s.pioneer))return f0.apply(this,arguments);try{const h=headNow82(s);return h.f?f0.apply(this,arguments):h.n;}catch(e){errQuiet(e);return f0.apply(this,arguments);}};}
// имя действующего хозяина — и в строках сессии «сценарии» (01z-gram80.js, meHead82)
function headRu82(f0){return function(){const n=f0.apply(this,arguments);return HEAD_RU82[n]||n;};}
if(typeof meHead82==='function')meHead82=headRu82(meHead82);
// кто был за рулём — в кубке, газете, журнале: хозяин — по имени, пилот — по имени; «вы за рулём» не пишем (82.17 п. 9)
function rowMe82(r){return !!(r&&r.drvId==='me');}
function rowDrv82(r){return !r?'пилот':rowMe82(r)?meName(G):r.drv&&r.drv!=='Вы'?r.drv:(drv82(r.drvId)||{}).n||'пилот';}
{const f0=raceResults;raceResults=function(rc,res){try{const s=G;if(s&&s.mode!=='racer')(res||[]).forEach(r=>{if(r&&r.you&&r.drv==='Вы')r.drv=rowDrv82(r);if(r&&r.you&&r.player){const M=s.myRuns82=s.myRuns82||{n:0,w:0};M.n++;if(!r.dnf&&r.pos===1)M.w++;}});}catch(e){errQuiet(e);}return f0.apply(this,arguments);};}
