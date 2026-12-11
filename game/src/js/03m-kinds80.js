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
