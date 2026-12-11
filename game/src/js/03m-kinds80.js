/* ================= 0.80, блок 5 (ТЗ 8.29): НОВЫЕ КЛАССЫ ДВУХКОЛЁСНЫХ — «МОТОРОЛЛЕР» И «МОПЕД» =================
   Слово автора (Хонда, 1954 год): «Rabbit и Silver Pigeon — мотороллеры, а в игре у них один класс с мотоциклом».
   Было: два класса — «Мотоцикл» и «С коляской»; кузов мотороллера (mb4) ставился в класс «Мотоцикл», мировым эталоном
   мотоцикла с 1950 года была Vespa, с 1958-го — Honda Super Cub. Теперь у двухколёсных четыре класса:
     moto    — мотоцикл;
     moside  — мотоцикл с коляской (кузова mb1–mb3; раньше сюда попадал и обтекатель mb5 — из-за сиденья на двоих);
     scooter — мотороллер: кузов со щитком и закрытым мотором (mb4);
     moped   — мопед: лёгкая машина до 50 см³ (кузов mb7), от мотора на велосипед до Super Cub.
   Класс модели — по кузову. Рынок класса в стране — доля в рынке двухколёсных по исследованию (MOTO_KIND, данные —
   03m2-kinds80-data.js); где чисел по стране и году нет, класс от мотоциклов не отделён: мотороллер и мопед там продаются
   на общем рынке мотоциклов, как до 0.80 (segIn80). Эталон у каждого класса свой (ряд RIVAL_CAR и ряды стран REF80). */
MOTOSEG.push('scooter','moped');ALLSEG.push('scooter','moped');
SEG.scooter={name:'Мотороллер'};SEG.moped={name:'Мопед'};
['mb1','mb2','mb3'].forEach(id=>{const b=BODIES.find(x=>x.id===id);if(b)b.side=1;});
/* ---------- узлы мопеда (числа — из исследований research/0.80/refs/moto-refs*.jsonl) ----------
   Мотор на велосипед: Honda A (1947) и Cub F (1952) — 50 см³, 1 л. с., Cub F стоил 25 000 иен; NSU Quickly (1953) — 49 см³,
   1,4 л. с., 42 кг, 40 км/ч, 525 марок; VéloSoleX (1946) — 45 см³. Дальше — Super Cub (me17, 1958) и мотор в 100 см³ (me22). */
const M_KIND80_ENG=[{id:'me26',name:'Моторчик мопеда, 50 см³, 1 л.с.',y:1946,hp:1,q:2,c:11,kg:6,rel:0.9,fuel:0.03,cx:0.2,cyl:1,mp:1,
  note:'VéloSoleX (1946), Honda A (1947) и Cub F (1952): двухтактный моторчик в 50 см³ и одну лошадиную силу крепят на обычный велосипед. NSU Quickly (1953) с таким же — 1,4 л. с. и 40 км/ч.'}];
const M_KIND80_BODY=[{id:'mb7',name:'Мопед: лёгкая рама, мотор до 50 см³',y:1946,q:1,c:3,kg:3,cd:0.6,cg:0.55,cx:0.9,seats:1,comf:0.55,moped:1,
  note:'VéloSoleX (1946), Mobylette (1949), NSU Quickly (1953): велосипед с моторчиком — прав не нужно, бензина уходит литр-полтора на сто километров. Honda Super Cub (1958) — тот же класс без педалей.'}];
[[ENGINES,M_KIND80_ENG],[BODIES,M_KIND80_BODY]].forEach(([A,L])=>L.forEach(x=>{x.moto=1;A.push(x);}));
{const e=ENGINES.find(x=>x.id==='me17');if(e)e.mp=1;}      // Super Cub — 49 см³: мотор мопеда
/* ---------- вид двухколёсной машины — по кузову (свой кузов — по основе) ---------- */
function motoBodyKind80(b){if(!b)return 'moto';
  if(b.own&&b.base&&b.base!==b.id&&typeof bodyRoot==='function'){const r=bodyRoot(b.base),x0=BODIES.find(z=>z.id===r&&!z.own);if(x0)return motoBodyKind80(x0);}
  return b.scooter?'scooter':b.moped?'moped':b.side?'moside':'moto';}
isMotoSeg=function(g){return MOTOSEG.includes(g);};
motoSegOf=function(md){return motoBodyKind80(byId(BODIES,md.b));};
/* ---------- мировые ряды эталонов ----------
   Мотоцикл: Vespa и Super Cub из ряда убраны — с 1939 по 1964 год мерило лёгкого мотоцикла — DKW RT 125 и его копии
   (BSA Bantam, Harley-Davidson Hummer, Yamaha YA-1, «Москва» и «Минск»). */
RIVAL_CAR.moto=RIVAL_CAR.moto.filter(r=>r[1]!=='Vespa 125'&&r[1]!=='Honda Super Cub');
RIVAL_CAR.scooter=[[1946,'Vespa 98',{e:'me15',g:'mt6',c:'mf10',k:'mk3',b:'mb4',w:'mw3'}],[1951,'Lambretta LD 125',{e:'me14',g:'mt6',c:'mf10',k:'mk3',b:'mb4',w:'mw3'}],
  [1958,'Lambretta Li 125',{e:'me14',g:'mt6',c:'mf10',k:'mk3',b:'mb4',w:'mw3'}],[1985,'Kinetic Honda DX',{e:'me22',g:'mt10',c:'mf10',k:'mk3',b:'mb4',w:'mw3'}]];
RIVAL_CAR.moped=[[1946,'VéloSoleX',{e:'me26',g:'mt1',c:'mf1',k:'mk1',b:'mb7',w:'mw1'}],
  [1953,'NSU Quickly',{e:'me26',g:'mt3',c:'mf2',k:'mk2',b:'mb7',w:'mw2'}],[1958,'Honda Super Cub',{e:'me17',g:'mt7',c:'mf7',k:'mk3',b:'mb7',w:'mw3'}]];
/* ---------- цена класса, $ своего времени (оценки игры; к странам — прежний множитель PREF_MOTO_C) ----------
   Опоры из исследований: Silver Pigeon C-57 — 163 000 иен (1954), Rabbit Superflow — 166 000 иен (1958) — при цене мотоцикла
   Yamaha YA-1 138 000 иен (1955); Cub F — 25 000 иен (1952), Super Cub — 55 000 иен (1958); NSU Quickly — 525 марок (1953). */
PREF_MOTO.scooter={1946:270,1950:320,1955:340,1960:370,1970:480,1975:750,1980:1300,1985:1900,1990:2500,1995:3100,2000:3500};
PREF_MOTO.moped={1946:95,1950:105,1955:115,1960:135,1970:210,1975:320,1980:540,1985:740,1990:940,1995:1180,2000:1380};
// качество типичной машины класса — доля лучшей машины эпохи (мотоцикл 0,34)
QG_MOTO.scooter=0.3;QG_MOTO.moped=0.2;
/* что ценят покупатели (сумма весов — 1). Мотороллер брали за удобство и чистоту: сидишь, как на стуле, ноги за щитком,
   мотор под кожухом, ехать можно в костюме и в юбке; мощность весит втрое меньше, чем у мотоцикла. Мопед — за то, что почти
   ничего не стоит в покупке и в езде и не требует прав: главное — расход, простота и чтобы не ломался. */
CHAR_W_MOTO.scooter={perf:0.1,rel:0.22,comf:0.2,ease:0.2,safe:0.06,econ:0.22,cap:0};
CHAR_W_MOTO.moped={perf:0.05,rel:0.25,comf:0.07,ease:0.23,safe:0.05,econ:0.35,cap:0};
/* ---------- рынок: доли мотороллеров и мопедов в рынке двухколёсных ---------- */
const MOTO_KIND={};       // MOTO_KIND[страна]={scooter:{год:доля}, moped:{год:мопедов на единицу «мотоциклы + мотороллеры»}, inc:{год:0|1}} — данные в 03m2
const MOTO_ABS={};        // MOTO_ABS[страна]={год:[мотоциклы, мотороллеры, мопеды]} — где есть сами числа регистраций по годам (Италия, ANCMA, с 1957 года)
const MK_TAIL=5;          // сколько лет после последнего числа ряда оно ещё действует; дальше класс от мотоциклов не отделён
function motoKindK80(c,g,t){const K=MOTO_KIND[c],T=K&&K[g];if(!T)return 0;const ks=tabKeys(T);if(!ks.length||t<ks[0]||t>ks[ks.length-1]+MK_TAIL)return 0;return Math.max(0,tabAt(T,t));}
// рынок двухколёсных страны по классам, штук в год: {moto, moside, scooter, moped}
function motoSplit80(c,s){const T=MKT_MOTO[c],o={moto:0,moside:0,scooter:0,moped:0};if(!T)return o;const t=yf(s),ks=tabKeys(T);if(t<ks[0])return o;
  const sd=tabAt(MOTO_SIDE[c]||{1895:0.1},t),A=MOTO_ABS[c];
  if(A&&t>=tabKeys(A)[0]){const v=tabAt(A,t),k=mktAt(T,t)>0?1:0;o.moto=v[0]*(1-sd)*k;o.moside=v[0]*sd*k;o.scooter=v[1]*k;o.moped=v[2]*k;return o;}
  const all=mktAt(T,t),sc=Math.min(0.95,motoKindK80(c,'scooter',t)),mp=motoKindK80(c,'moped',t),K=MOTO_KIND[c],inc=K&&K.inc?tabStep80(K.inc,t):0;
  const ms=inc&&mp>0?all/(1+mp):all;       // мотоциклы и мотороллеры без мопедов
  o.moped=inc?all-ms:all*mp;o.scooter=ms*sc;o.moside=ms*(1-sc)*sd;o.moto=ms*(1-sc)*(1-sd);return o;}
function tabStep80(T,t){let v=0;for(const k of tabKeys(T)){if(k<=t)v=T[k];else break;}return v;}
motoAnnual=function(c,g,s){return motoSplit80(c,s)[g]||0;};
// класс модели на рынке страны: где мотороллеры или мопеды от мотоциклов не отделены (чисел нет), модель идёт на общий рынок мотоциклов
function segIn80(md,c,s){const g=segOf(md);return (g==='scooter'||g==='moped')&&!(motoAnnual(c,g,s)>0)?'moto':g;}
// в каких странах класс отделён в этом году (для подписей)
function motoKindLands80(g,s){return Object.keys(MKT_MOTO).filter(c=>motoAnnual(c,g,s)>0);}
/* ---------- марки: кто что делал (ТЗ 8.29, п. 4) ----------
   Смесь классов у марки — одна на всю её жизнь (оценка игры по модельным рядам из исследования research/0.80/refs/moto-makers.jsonl):
   Vespa, Lambretta, Rabbit, Heinkel — мотороллеры; у Piaggio с 1967 года мопед Ciao, у NSU — Quickly (1,2 млн за 1953–1966 годы) и
   мотороллер Prima, у Zündapp — Bella (130 тысяч) и мопед Combinette, у Honda — Cub F и Super Cub. Правится только там, где класс
   в стране отделён от мотоциклов (есть доли): иначе мотороллер и мопед и так продаются на общем рынке мотоциклов. */
const MIX80={
  jp:{'Fuji Rabbit':{scooter:1},'Honda':{moto:0.5,moped:0.5},'Suzuki':{moto:0.6,moped:0.4},'Yamaha':{moto:0.65,moped:0.35},'Tohatsu':{moto:0.8,moped:0.2}},
  it:{'Piaggio (Vespa)':{scooter:0.75,moped:0.25},'Innocenti (Lambretta)':{scooter:1},'Aprilia и Cagiva':{moto:0.6,moside:0,scooter:0.1,moped:0.3}},
  de:{'Heinkel':{scooter:1},'Kreidler и Hercules':{moto:0.15,moped:0.85},'NSU':{moto:0.55,moside:0.1,scooter:0.1,moped:0.25},'Zündapp':{moto:0.6,moside:0.1,scooter:0.1,moped:0.2},'DKW':{moto:0.8,moside:0.05,moped:0.15}},
  in:{'Bajaj':{moto:0.1,scooter:0.9},'Hero Honda и TVS':{moto:0.6,moped:0.4}}};
const MIX80_MISS=[];
for(const c in MIX80)for(const n in MIX80[c]){const cp=(MCOMPS[c]||[]).find(x=>x.n===n);if(cp)cp.mix=MIX80[c][n];else MIX80_MISS.push(c+':'+n);}
// Mitsubishi Silver Pigeon (1946–1963) — второй мотороллер Японии, соперник Rabbit. Чисел выпуска по годам в исследовании нет:
// выпуск принят равным Rabbit (оценка; вопрос — в ведомости). Модели — по Honda factbook и сайту Mitsubishi.
if(MCOMPS.jp&&!MCOMPS.jp.some(x=>x.n==='Mitsubishi Silver Pigeon')){const fr=MCOMPS.jp.find(x=>x.n==='Fuji Rabbit');
  if(fr){const v={};Object.keys(fr.v||{}).forEach(y=>{if(+y<=1963)v[y]=fr.v[y];});if(!Object.keys(v).length)v[1946]=300;
    MCOMPS.jp.push({n:'Mitsubishi Silver Pigeon',since:1946,until:1964,mix:{scooter:1},v,models:[[1946,'Silver Pigeon C-10'],[1953,'Silver Pigeon C-35'],[1954,'Silver Pigeon C-57']],wiki:'Mitsubishi Silver Pigeon',fk:'m:Mitsubishi Silver Pigeon',est80:1});}}

/* ================= 0.80, блок 5 (ТЗ 8.30, п. 3–7): КЛАСС «МАЛОЛИТРАЖКА» =================
   Слово автора (Хонда, 1955): «Нет малолитражки как класса». Малолитражка — ниже народного класса: машина, которую берут вместо
   мотоцикла и мотороллера (кэй-кар в Японии, Isetta и Goggomobil в Германии, Fiat 500 в Италии, 2CV во Франции, Mini в Британии,
   «Запорожец» в СССР). Класс легковой машины — её оснащение: «Малолитражка» — пятое оснащение (t4, только необходимое) на
   маленьком кузове (микролитражка на двоих — 1936 год, микроавтомобиль на четверых — 1967-й). Рынок класса — доля в продажах
   легковых по исследованию (MINI_SH, данные — 03m2); она вычитается из народного класса. Где чисел нет — малолитражка
   продаётся на рынке народного класса (segIn80). Кузова 1922 года (Austin Seven) и циклокаров в игре нет — список в ведомости. */
CARSEG.unshift('mini');SEGK.unshift('mini');ALLSEG.unshift('mini');
SEG.mini={name:'Малолитражка'};
TRIMS.push({id:'t4',name:'Малолитражка: только необходимое',y:1936,q:0,c:0,cx:0.92,mini:1,
  note:'Два сиденья спереди, тесный диванчик сзади, один дворник и ничего лишнего. Fiat 500 «Тополино» (1936), Citroën 2CV (1948), Suzulight (1955), Subaru 360 (1958): машина по цене дорогого мотоцикла. Только на маленьком кузове.'});
// лёгкий несущий кузов на четверых: Suzulight (1955), Fiat 500 (1957), Subaru 360 (1958 — 385 кг вся машина, 4 места)
BODIES.push({id:'b91',name:'Лёгкий несущий кузов на четверых',y:1955,q:20,c:85,kg:165,cd:0.88,cg:0.7,cx:0.78,seats:4,closed:1,comf:1.2,mini:1,
  note:'Suzulight (1955), Fiat 500 (1957), Subaru 360 (1958): кузов сам себе рама, тонкий лист, четыре места на трёх метрах длины. «Божья коровка» весила 385 кг.'});
['b31','b75','b91'].forEach(id=>{const b=BODIES.find(x=>x.id===id);if(b)b.mini=1;});
/* моторы кэй-класса (числа — из рядов эталонов research/0.80/refs/cars-jp.jsonl): Suzulight SS (1955) — 360 см³, 15 л. с.;
   Subaru 360 (1958) — 16; Honda N360 (1967) — 354 см³, 31 л. с.; Suzuki Alto (1979) — 550 см³, 28 л. с.; Suzuki Wagon R (1993) — 660 см³, 55 л. с. */
const KEI_ENG80=[
  {id:'e90',name:'Двухтактный 2 цил., 360 см³ (Suzulight, Subaru 360)',y:1955,hp:15,q:24,c:55,kg:42,rel:0.9,fuel:0.2,cx:0.65,cyl:2,air:1,cc:356,note:'Suzulight (1955) и Subaru 360 (1958): двухтактная «двойка» в 360 кубиков — ровно по пределу японского закона о лёгких автомобилях. 15–16 л. с.'},
  {id:'e91',name:'Верхневальный 2 цил., 360 см³ (Honda N360)',y:1967,hp:31,q:34,c:70,kg:48,rel:0.94,fuel:0.2,cx:0.7,cyl:2,air:1,cc:354,note:'Honda N360 (1967): мотоциклетная школа в автомобиле — 31 л. с. с 354 кубиков, вдвое больше, чем у соседей по классу.'},
  {id:'e92',name:'Трёхцилиндровый 550 см³ (Suzuki Alto)',y:1979,hp:28,q:36,c:75,kg:55,rel:0.96,fuel:0.19,cx:0.72,cyl:3,cc:543,note:'С 1976 года предел кэй-класса — 550 см³. Suzuki Alto (1979): 28 л. с. и цена 470 тысяч иен — самая дешёвая машина Японии.'},
  {id:'e93',name:'Трёхцилиндровый 660 см³ (Suzuki Wagon R)',y:1990,hp:55,q:44,c:95,kg:58,rel:0.97,fuel:0.18,cx:0.75,cyl:3,cc:657,note:'С 1990 года предел кэй-класса — 660 см³. Suzuki Wagon R (1993) — 55 л. с. в высоком кузове-«коробочке».'}];
KEI_ENG80.forEach(x=>ENGINES.push(x));
// рабочий объём малых моторов, см³ — для предела кэй-класса (по подписям каталога и статьям моделей)
{const CC={e11:747,e17:569,e20:760,e21:375,e27:499};for(const id in CC){const e=ENGINES.find(x=>x.id===id);if(e&&!e.cc)e.cc=CC[id];}}
// мировой ряд эталонов: узлы — как у народной машины того же года, свои — мотор и кузов
{const base=y=>{let r=RIVAL_CAR.people[0];RIVAL_CAR.people.forEach(x=>{if(x[0]<=y)r=x;});return r[2];},row=(y,n,e,b)=>[y,n,{...base(y),e,b}];
  RIVAL_CAR.mini=[row(1936,'Fiat 500 «Тополино»','e17','b31'),row(1949,'Citroën 2CV','e21','b31'),row(1957,'Fiat 500','e27','b91'),row(1967,'Honda N360','e91','b75'),row(1979,'Suzuki Alto','e92','b75'),row(1993,'Suzuki Wagon R','e93','b75')];}
/* цена класса — доля цены народного класса той же страны и года. Опоры: Suzulight — 420 тысяч иен при Datsun 110 за 750 (1955);
   Subaru 360 — 425 тысяч при Datsun 210 за 650–750; Goggomobil — 3 097 марок при «Жуке» за 3 950 (1955); Fiat 500 — 465–490 тысяч лир
   при Fiat 600 за 590; ЗАЗ-965 — 1 800 рублей при «Москвиче-407» за 2 511; Mini — 497 фунтов при Minor за 590. В среднем — 0,72. */
const MINI_PRICE_K=0.72;
const MINI_SH={};         // MINI_SH[страна]={год:доля малолитражек в продажах легковых} — данные в 03m2
function miniShare80(c,t){const T=MINI_SH[c];if(!T)return 0;const ks=tabKeys(T);if(!ks.length||t<ks[0]||t>ks[ks.length-1]+MK_TAIL)return 0;return clamp(tabAt(T,t),0,0.6);}
{const f0=segIn80;segIn80=function(md,c,s){const g=segOf(md);if(g==='mini')return segAnnual(c,'mini',s)>0?'mini':'people';return f0(md,c,s);};}
/* ---------- кэй-класс: закон Японии о лёгких автомобилях (zenkeijikyo.or.jp, soumu.go.jp) ----------
   Предел рабочего объёма: с июля 1949 года — 150 см³, с июля 1950-го — 300 (350 у четырёхтактных — берём 300), с августа 1951-го — 360
   (у двухтактных — 240 до апреля 1955 года), с 1976 года — 550, с 1990-го — 660. Льготы: «скутерные» права до 1968 года, налог
   1 500 иен в год (1958), без справки о стоянке до 1991 года. */
const KEI_CC={1949.5:150,1950.55:300,1951.6:360,1976:550,1990:660};
function keiLimit80(t){let v=0;for(const k of tabKeys(KEI_CC)){if(k<=t)v=KEI_CC[k];else break;}return v;}
function keiOk80(md,t){const e=byId(ENGINES,md.e),lim=keiLimit80(t);if(!lim||!e)return null;const two=e.id==='e90';if(!e.cc)return false;if(two&&t<1955.25)return e.cc<=240;return e.cc<=lim;}
/* ---------- соперники класса «Малолитражка»: доля малолитражек в выпуске марки по годам ----------
   Доля берётся из народного класса марки (у BMW — из среднего). Годы — по моделям: Suzulight 1955, Subaru 360 1958, Mazda R360 1960,
   Mitsubishi 500 1960 и Minica 1962, Honda N360 1967 (кэй-кары Honda — до 1974 года, Today — с 1985-го); Fiat 500 1957 и 126 1972,
   Innocenti Mini 1965; Citroën 2CV 1949–1990, Renault 4CV 1947–1961; Mini (Austin и Morris) 1959; Lloyd 1950–1961, BMW Isetta 1955
   и BMW 600/700 до 1965 года, NSU Prinz 1958; ЗАЗ-965 1960, ЗАЗ-966 1966, «Таврия» 1988 — народная; «Ока» 1988; Nash Metropolitan
   1954–1961. Доли — оценка «на проверку автору»: рынок класса задают доли MINI_SH, а марка лишь делит его с соперниками. */
const MINI_MIX80={
  jp:{'Suzuki и Daihatsu':[[1955,0.9],[1983,0.7]],'Subaru (Fuji)':[[1958,0.95],[1966,0.6],[1972,0.35]],'Mitsubishi':[[1960,0.3],[1970,0.25],[1980,0.2]],
      'Mazda (Toyo Kogyo)':[[1960,0.6],[1964,0.35],[1970,0.15],[1976,0],[1989,0.1]],'Honda':[[1967,0.6],[1972,0.35],[1975,0],[1985,0.15]]},
  it:{'FIAT':[[1952,0.3],[1975,0.25],[1980,0.15],[1991,0.1]],'Innocenti':[[1965,0.5],[1975,0.3]]},
  fr:{'Citroën':[[1950,0.3],[1961,0.25],[1970,0.2],[1980,0.1],[1990,0]],'Renault':[[1947,0.3],[1961,0.1],[1972,0.05],[1985,0]]},
  uk:{'Austin':[[1959,0.2],[1980,0.15]],'Morris':[[1959,0.2],[1970,0.15]]},
  de:{'Lloyd / Borgward':[[1950,0.5],[1962,0]],'BMW':[[1955,0.5],[1962,0.3],[1966,0]],'NSU':[[1958,0.6],[1977,0]]},
  ru:{'ЗАЗ':[[1960,0.9],[1966,0.6],[1988,0.3]],'ВАЗ':[[1988,0.05]]},
  us:{'Nash':[[1954,0.04],[1962,0]]}};
const MINI_MIX80_MISS=[];
(function(){const at=(T,y,d)=>{let v=d;T.forEach(x=>{if(y>=x[0])v=x[1];});return v;};
  for(const c in MINI_MIX80)for(const n in MINI_MIX80[c]){const cp=(COMPS[c]||[]).find(x=>x.n===n);if(!cp){MINI_MIX80_MISS.push(c+':'+n);continue;}
    const P=MINI_MIX80[c][n],T0=(cp.mixT||[]).slice().sort((a,b)=>a[0]-b[0]),m0=cp.mix;
    const ys=[...new Set(T0.map(x=>x[0]).concat(P.map(x=>x[0])))].sort((a,b)=>a-b),T=[];
    ys.forEach(y=>{const m=Object.assign({},at(T0,y,m0)),f=at(P,y,0);if(f>0){let take=Math.min(f,m.people||0);m.people=(m.people||0)-take;let mini=take;
        if(f>take&&m.middle){const t2=Math.min(f-take,m.middle);m.middle-=t2;mini+=t2;}m.mini=mini;if(!m.people)delete m.people;}T.push([y,m]);});
    cp.mixT=T;}})();
/* ---------- 8.29, п. 6: узлы мотороллера по годам ----------
   Маленькие колёса (8 дюймов — Vespa 98, 1946), вариатор (Fuji Rabbit Superflow — 1959 год, сверить), четырёхтактный мотор
   с электростартером (Honda Juno K, 1954 год; у Ducati Cruiser 1952 года электростартер тоже был — первым в Японии назван Juno).
   Цена, масса и вес на руку — мерка игры рядом с соседними узлами. */
TYRES.push({id:'mw4',name:'Маленькие колёса мотороллера, 8 дюймов',y:1946,q:3,c:12,grip:0.9,wear:1.1,life:6000,punct:0.8,kg:5,ride:0.85,moto:1,scooter:1,
  note:'Vespa 98 (1946): колёса 8 дюймов на одной стороне вилки — меняются как у автомобиля, а машина низкая и лёгкая.'});
GEARBOX.push({id:'mt9v',name:'Вариатор мотороллера (Fuji Rabbit Superflow)',y:1959,q:7,c:36,kg:12,eff:0.85,ease:1.35,relK:0.98,cx:0.6,moto:1,scooter:1,
  note:'Fuji Rabbit Superflow: передачи меняет сам вариатор — ни рычага сцепления, ни педали. Год — сверить.'});
ENGINES.push({id:'me27',name:'Четырёхтактный 189 см³ с электростартером (Honda Juno K)',y:1954,hp:6,q:9,c:42,kg:24,rel:0.88,fuel:0.09,cx:0.36,cyl:1,moto:1,
  note:'Honda Juno K (1954): первый японский мотороллер с электростартером и кузовом из стеклопластика; дорогой, тяжёлый и перегревался — продавался плохо.'});
