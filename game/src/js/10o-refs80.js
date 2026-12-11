/* ================= 0.80, блок 5 (ТЗ 8.30, 8.31, 8.39 п. 3): ЭТАЛОН КЛАССА — ПО СТРАНЕ И ГОДУ =================
   Слово автора (Хонда, сентябрь 1955 года): «Критерии американского стандарта — нет 100 л.с., не машина, а мы в Японии, после войны».
   Было: эталон класса — один на весь мир и зависит только от года (RIVAL_CAR): японскую народную машину 1955 года сравнивали
   с Chevrolet V8 в 165 л.с., порог «для класса не годится» и скрытый штраф «Мотор слабый» считались от него же.
   Теперь у класса в каждой стране свой ряд эталонов — машина, с которой сравнивал местный покупатель (REF80, данные — из
   исследований с источниками, 10o2-refs80-data.js). Эталон из данных — настоящая машина с её мощностью; в узлы игры он переводится
   так: узлы «как у всех в этом году» — от мирового ряда, мотор — ближайший по мощности из каталога к этому году. Поэтому всё, что
   стоит на сравнении с эталоном (оценка класса, порог, штраф за слабый мотор, цена «как у соперников», испытания), теперь местное.
   Своя историческая модель героя эталоном не бывает (8.39, п. 3): берётся запасной эталон строки (alt) или соседняя строка ряда.
   Где ряда для страны и класса нет — действует прежний мировой ряд; такие пары «страна — класс» перечисляет refMissing80(). */
const REF80={};       // REF80[страна][класс]=[{y:с какого года, n:название, hp, mk:марка, alt:{n,hp,mk}}, …] по возрастанию года
let REFC=null;        // страна, для которой сейчас идёт расчёт (ставят classCompare, weakHp и другие — см. ниже)
function refLand(c){return c||REFC||(typeof G!=='undefined'&&G&&G.country)||'us';}
function refWith(c,fn){const p=REFC;REFC=c||p;try{return fn();}finally{REFC=p;}}
// строка ряда на год; раньше первой строки — нет
function refRow80(kind,y,c){const T=REF80[c]&&REF80[c][kind];if(!T||!T.length)return null;let r=null;for(const x of T){if(x.y<=y)r=x;else break;}
  if(!r||!r.n)return null;                       // раньше первой строки или строка-пропуск (модель известна, мощность не найдена) — мировой эталон
  if(r.t&&y>r.t+REF_TAIL)return null;            // модель сошла, а следующей в исследовании нет: ещё REF_TAIL лет она на дорогах, дальше — мировой эталон
  return r;}
const REF_TAIL=5;
// марки героя партии: его строка среди соперников дома и отделения за границей (pk, pks), переименования (ren), HERO_BRAND —
// «Fiat» у Аньелли, «Daimler» и «Mercedes» у Майбаха, «Datsun» и «Nissan» у Хасимото. По ним узнаём «свою» машину в ряду эталонов.
const OWN_BRAND_X={benz:['mercedes'],maybach:['mercedes'],rao:['faw','jiefang','hongqi','цзефан','хунци'],laurin:['l&k','laurin'],hashimoto:['datsun','dat'],tata:['tata'],harley:['harley'],durant:['buick'],dedion:['de dion']};
const OWN_BRAND_C=new Map();
function ownBrands80(P){if(!P||P==='custom')return [];if(OWN_BRAND_C.has(P))return OWN_BRAND_C.get(P);const S=new Set();
  const add=n=>{String(n||'').split(' / ').forEach(x=>{x=x.replace(/\s*\([^)]*\)/g,'').replace(/[«»]/g,'').trim().toLowerCase();if(x.length>2&&/^[a-zà-ÿœšžčřěůñ&0-9 .\-]+$/i.test(x)){S.add(x);const w=x.split(/[\s]/)[0];if(w.length>3)S.add(w);}});};
  try{const hb=typeof HERO_BRAND!=='undefined'&&HERO_BRAND[P];if(hb)add(hb[1]);
    for(const T of [typeof COMPS!=='undefined'?COMPS:{},typeof MCOMPS!=='undefined'?MCOMPS:{}])for(const c in T)T[c].forEach(cp=>{if(cp.pk===P||(cp.pks&&cp.pks.includes(P))){if(cp.imp)return;add(cp.n);(cp.ren||[]).forEach(r=>add(r[1]));}});
    (OWN_BRAND_X[P]||[]).forEach(x=>S.add(x));}catch(_){errQuiet(_);}
  ['ввоз','импорт','shanghai','первый'].forEach(x=>S.delete(x));const L=[...S];OWN_BRAND_C.set(P,L);return L;}
function ownBrand80(s){const L=ownBrands80(s&&s.pioneer);return L[0]||'';}
function refIsOwn80(x,s){if(!x||!s)return false;const L=ownBrands80(s.pioneer);if(!L.length)return false;const mk=String(x.mk||'').toLowerCase(),n=String(x.n||'').toLowerCase();
  return L.some(w=>mk===w||mk.startsWith(w+' ')||mk.startsWith(w+'-')||n.startsWith(w+' ')||n.startsWith(w+'-'));}
// эталон без своей марки: сама строка → её запасной → ближайшие по годам строки того же ряда
function refPick80(kind,y,c,s){const row=refRow80(kind,y,c);if(!row)return null;if(!s||!refIsOwn80(row,s))return row;
  if(row.alt&&!refIsOwn80(row.alt,s))return {...row.alt,y:row.y,t:row.t,alt1:1};
  // запасного в данных нет: соседняя строка ряда — только если она близка по годам и мощности (не «Олдсмобиль 1901 года вместо Model T»);
  // иначе эталоном остаётся своя историческая машина — с подписью, как до 0.80 (пары без запасного перечисляет refOwnGaps80)
  const T=REF80[c][kind].filter(x=>x.n&&x.y<=y+3&&Math.abs(x.y-row.y)<=8&&x.hp<=row.hp*1.6&&x.hp>=row.hp/1.6&&!refIsOwn80(x,s)).sort((a,b)=>Math.abs(a.y-y)-Math.abs(b.y-y));return T[0]||row;}
// где у героя эталон — его собственная машина и запасного нет: [страна, класс, с какого года, по какой, модель]
function refOwnGaps80(P){const s={pioneer:P},out=[];for(const c of Object.keys(REF80))for(const k of Object.keys(REF80[c]))for(const r of REF80[c][k]){if(!r.n||!refIsOwn80(r,s))continue;if(r.alt&&!refIsOwn80(r.alt,s))continue;out.push([c,k,r.y,r.t,r.n]);}return out;}
// мотор эталона: ближайший по мощности из каталога к этому году (не старше 30 лет), того же рода, что у мирового эталона
// 0.80 (5.1): «не старше 30 лет» было только в подписи — возраст мотора лишь слегка штрафовался, и там, где в каталоге пусто
// (у легковых между 24 и 45 л. с.), эталон получал мотор начала века: «Жук» 1965 года, Mini 1959–1979 годов и фургон VW 1960–1967
// годов — нижнеклапанный мотор 1914 года (надёжность и расход 1914 года при мощности из источника), MGB и Citroën DS — мотор 1927 года.
// Рядом с таким эталоном любая машина игрока выходила «вдвое надёжнее и вчетверо экономичнее» (замер: народная машина новичка
// в Германии — оценка 1,02 в 1964 году и 1,21–1,28 в 1965-м без единой правки машины). Теперь мотор старше 30 лет берётся, только
// если моложе в каталоге нет вовсе; дизель вместо бензинового мотора (и наоборот) — с тем же штрафом, что тяжёлый вместо лёгкого
// (иначе «Жуку» и Mini доставался дизель Mercedes 260 D в 260 кг). Тяжёлые грузовые дизели — как было: в каталоге после 1949 года
// малого грузового дизеля нет, а следующий (130 л. с., 1964) прожорливее — эталон лёгкого грузовика с ним вышел бы хуже настоящего.
// Мощность эталона по-прежнему ровно та, что в источнике (rhp).
const REF_E_CACHE=new Map(),REF_E_AGE=30;
function refEngine80(hp,y,baseE){const key=hp+'|'+y+'|'+(baseE?baseE.id:'');if(REF_E_CACHE.has(key))return REF_E_CACHE.get(key);
  const mo=!!(baseE&&baseE.moto),hv=!!(baseE&&baseE.heavy),ds=!!(baseE&&baseE.diesel);let best=null,bd=1e9,old=null,od=1e9;
  for(const e of ENGINES){if(e.own||!!e.moto!==mo||(e.y||1895)>y+1)continue;
    const d=Math.abs(Math.log(e.hp/hp))+0.008*Math.max(0,y-(e.y||1895)-12)+(!!e.heavy!==hv?0.2:0)+(!!e.diesel!==ds?0.2:0);
    if(!e.heavy&&y-(e.y||1895)>REF_E_AGE){if(d<od){od=d;old=e;}}else if(d<bd){bd=d;best=e;}}
  if(!best)best=old;
  const r=best?best.id:null;REF_E_CACHE.set(key,r);return r;}
let REF_OFF=0;        // >0 — считать по мировому ряду (тяжёлые грузовики, типовая мощность мира)
function refWorld(fn){REF_OFF++;try{return fn();}finally{REF_OFF--;}}
{const f0=rivalCar;rivalCar=function(kind,y,c){const base=f0(kind,y);if(REF_OFF>0)return base;const cc=refLand(c),row=refPick80(kind,y,cc,typeof G!=='undefined'?G:null);if(!row)return base;
    const d={...base[2]};if(row.hp>0){const be=byId(ENGINES,d.e),e=refEngine80(row.hp,Math.max(row.y,Math.min(y,row.y+4)),be);if(e)d.e=e;d.rhp=Math.min(row.hp,refMaxHp80(y,!!(be&&be.moto)));}
    const rb=refBody80(kind,cc,y,row);if(rb)d.b=rb;
    if(row.d)Object.assign(d,row.d);   // строка может прямо назвать узлы (кузов, раму)
    return [row.y,row.n,d,row];};}
// Кузов эталона. Мировой ряд послевоенных лет — американский седан на шестерых; народная машина Европы и Японии меньше:
// малый седан на четверых (1946), компактный седан (1960, если мотор от 45 л. с.), хэтчбек (1975), компактный хэтчбек девяностых.
// Малолитражка — микролитражка на двоих (1936) и микроавтомобиль на четверых (1967). Кузов берётся только из уже существующих в этом году.
function refBody80(kind,c,y,row){
  if(kind==='mini')return y>=1967?'b75':y>=1955?'b91':y>=1936?'b31':null;
  if(kind==='people'&&c!=='us'&&!(row&&row.big)){if(y>=1991)return 'b84';if(y>=1975)return 'b72';if(y>=1960)return row&&row.hp>=45?'b70':'b34';if(y>=1946)return 'b34';}
  return null;}
// Мощность эталона — ровно та, что в источнике (rhp), а не мощность ближайшего мотора каталога: в каталоге между 24 и 45 л. с.
// у автомобилей и между 10 и 27 у мотоциклов пусто, и «Жук» в 30 л. с. выходил бы то слабее, то сильнее настоящего.
// Действует только на эталон (md.ref): проект игрока и машины соперников считаются по своим моторам, как раньше.
{const f0=engineHp;engineHp=function(e,md){return md&&md.ref&&md.rhp>0&&md.e===e.id?md.rhp:f0(e,md);};}
{const f0=charOf,C=new Map();charOf=function(md,y){if(!(md&&md.ref&&md.rhp>0))return f0(md,y);
    const k=[md.e,md.g,md.c,md.k,md.b,md.t,md.w,y,md.rl||0,md.rhp].join('|');let v=C.get(k);if(!v){v=carChar(md,y);if(C.size>600)C.clear();C.set(k,v);}return v;};}
{const f0=rivalDesign;rivalDesign=function(kind,y){const d=f0(kind,y);delete d.rhp;return d;};}   // в проект игрока и соперника пометка эталона не идёт
/* Грузовик. Ряд страны — её самый ходовой лёгкий грузовик (полуторка: Ford TT и AA, Opel Blitz, ГАЗ-АА и ГАЗ-51). С ним сравнивают
   грузовики до двух тонн. Трёхтонку, пятитонку и тягач меряют по-прежнему мировым рядом: мотор полуторки в 20–50 сил на пятитонке —
   не эталон, а ошибка (так эталон перевозки «насыпной груз» в США 1925 года выходил восьмитонным тягачом с мотором Model TT). */
const REF_TRUCK_PAY=2;
{const f0=rivalRef;rivalRef=function(md,y){const b=md&&byId(BODIES,md.b);if(b&&b.truck&&!isVanBody(b)&&bodyKind(b)==='truck'&&(b.pay||1)>REF_TRUCK_PAY)return refWorld(()=>f0(md,y));return f0(md,y);};}
if(typeof truckRef==='function'){const f0=truckRef;truckRef=function(u,y,c){const U=TRUCK_USE[u],heavy=U&&!U.kind&&(u==='bulk'||(u==='haul'&&y>=1920));return heavy?refWorld(()=>f0(u,y)):refWith(c,()=>f0(u,y));};}   // c — страна рынка: эталон перевозки — её грузовик
// Потолок: эталон не сильнее самого мощного мотора каталога, доступного в этом году. Настоящие флагманы бывали сильнее всего, что
// есть в игре (Mercedes с компрессором — 140 и 200 сил в 1929 году при лучшем моторе каталога в 90): такой эталон игрок не догнал бы ничем.
const REF_MAXHP=new Map();
function refMaxHp80(y,moto){const k=y+'|'+(moto?1:0);if(REF_MAXHP.has(k))return REF_MAXHP.get(k);let v=1;for(const e of ENGINES){if(e.own||!!e.moto!==moto||e.heavy||(e.y||1895)>y)continue;if(e.hp>v)v=e.hp;}REF_MAXHP.set(k,v);return v;}
function refHpOf(ref){const m=ref&&ref.md?ref.md:ref;if(!m)return 1;if(m.rhp>0)return m.rhp;const e=byId(ENGINES,m.e);return e?e.hp:1;}
// что стоит на эталоне — считает для своей страны
{const f0=classCompare;classCompare=function(md,s,c){const a=arguments;return refWith(c||(s&&s.country),()=>f0.apply(this,a));};}
{const f0=weakHp;weakHp=function(md,s,c){const a=arguments;return refWith(c||(s&&s.country),()=>f0.apply(this,a));};}
if(typeof eqPriceTruck==='function'){const f0=eqPriceTruck;eqPriceTruck=function(md,s,c){const a=arguments;return refWith(c||(s&&s.country),()=>f0.apply(this,a));};}
if(typeof trScore==='function'){const f0=trScore;trScore=function(md,grp,c,s){const a=arguments;return refWith(c||(s&&s.country),()=>f0.apply(this,a));};}
// пары «страна — класс», где своего ряда ещё нет и действует мировой
function refMissing80(){const out=[],K=['people','middle','lux','sport','van','truck','moto','moside'];for(const c of Object.keys(COUNTRIES))for(const k of K)if(!(REF80[c]&&REF80[c][k]&&REF80[c][k].length))out.push(c+':'+k);return out;}
// лестница классов: в стране и году народный не сильнее среднего, средний — люкса (ТЗ 8.31, п. 2)
function refLadder80(c,y){const hp=k=>{const r=refRow80(k,y,c);return r?r.hp:null;},a=hp('people'),b=hp('middle'),l=hp('lux');return !(a&&b&&a>b*1.001)&&!(b&&l&&b>l*1.001);}
