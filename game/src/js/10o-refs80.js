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
function refRow80(kind,y,c){const T=REF80[c]&&REF80[c][kind];if(!T||!T.length)return null;let r=null;for(const x of T){if(x.y<=y)r=x;else break;}return r&&r.n?r:null;}
// марка героя партии — латиницей, как в названиях эталонов (то же правило, что у подписи «историческая машина вашей марки»)
function ownBrand80(s){try{const P=s&&s.pioneer,hb=typeof HERO_BRAND!=='undefined'&&HERO_BRAND[P],p=typeof PIONEERS!=='undefined'&&PIONEERS[P];
  const w=hb?String(hb[1]).split(/[\s/]/)[0]:p&&p.wiki?String(p.wiki).trim().split(/\s+/).pop():'';return w&&w.length>2?w:'';}catch(_){return '';}}
function refIsOwn80(x,s){const w=ownBrand80(s);if(!w||!x)return false;return String(x.mk||'').toLowerCase()===w.toLowerCase()||String(x.n||'').startsWith(w);}
// эталон без своей марки: сама строка → её запасной → ближайшие по годам строки того же ряда
function refPick80(kind,y,c,s){const row=refRow80(kind,y,c);if(!row)return null;if(!s||!refIsOwn80(row,s))return row;
  if(row.alt&&!refIsOwn80(row.alt,s))return {...row.alt,y:row.y,alt1:1};
  const T=REF80[c][kind].filter(x=>x.n&&x.y<=y+3&&!refIsOwn80(x,s)).sort((a,b)=>Math.abs(a.y-y)-Math.abs(b.y-y));return T[0]||null;}
// мотор эталона: ближайший по мощности из каталога к этому году (не старше 30 лет), того же рода, что у мирового эталона
const REF_E_CACHE=new Map();
function refEngine80(hp,y,baseE){const key=hp+'|'+y+'|'+(baseE?baseE.id:'');if(REF_E_CACHE.has(key))return REF_E_CACHE.get(key);
  const mo=!!(baseE&&baseE.moto),hv=!!(baseE&&baseE.heavy);let best=null,bd=1e9;
  for(const e of ENGINES){if(e.own||!!e.moto!==mo||!!e.heavy!==hv||(e.y||1895)>y+1||(e.y||1895)<y-30)continue;const d=Math.abs(Math.log(e.hp/hp))+0.004*Math.abs((e.y||1895)-y);if(d<bd){bd=d;best=e;}}
  const r=best&&bd<0.6?best.id:null;REF_E_CACHE.set(key,r);return r;}
{const f0=rivalCar;rivalCar=function(kind,y,c){const base=f0(kind,y),cc=refLand(c),row=refPick80(kind,y,cc,typeof G!=='undefined'?G:null);if(!row)return base;
    const d={...base[2]};if(row.hp>0){const e=refEngine80(row.hp,Math.max(row.y,Math.min(y,row.y+4)),byId(ENGINES,d.e));if(e)d.e=e;}
    if(row.d)Object.assign(d,row.d);   // строка может прямо назвать узлы (кузов, раму)
    return [row.y,row.n,d,row];};}
// что стоит на эталоне — считает для своей страны
{const f0=classCompare;classCompare=function(md,s,c){const a=arguments;return refWith(c||(s&&s.country),()=>f0.apply(this,a));};}
{const f0=weakHp;weakHp=function(md,s,c){const a=arguments;return refWith(c||(s&&s.country),()=>f0.apply(this,a));};}
if(typeof eqPriceTruck==='function'){const f0=eqPriceTruck;eqPriceTruck=function(md,s,c){const a=arguments;return refWith(c||(s&&s.country),()=>f0.apply(this,a));};}
if(typeof trScore==='function'){const f0=trScore;trScore=function(md,grp,c,s){const a=arguments;return refWith(c||(s&&s.country),()=>f0.apply(this,a));};}
// пары «страна — класс», где своего ряда ещё нет и действует мировой
function refMissing80(){const out=[],K=['people','middle','lux','sport','van','truck','moto','moside'];for(const c of Object.keys(COUNTRIES))for(const k of K)if(!(REF80[c]&&REF80[c][k]&&REF80[c][k].length))out.push(c+':'+k);return out;}
// лестница классов: в стране и году народный не сильнее среднего, средний — люкса (ТЗ 8.31, п. 2)
function refLadder80(c,y){const hp=k=>{const r=refRow80(k,y,c);return r?r.hp:null;},a=hp('people'),b=hp('middle'),l=hp('lux');return !(a&&b&&a>b*1.001)&&!(b&&l&&b>l*1.001);}
