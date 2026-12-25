/* ===== 0.81 · экономика (ТЗ 81.3): КЛАСС «ВНЕДОРОЖНИК» =====
   Слово автора (12 декабря): «Нет как класса SUV, хотя сами они есть. Непонятно, это комфорт — люкс, или что?» → «Я за первый вариант»
   (отдельный легковой класс). Было: модель на кузове «Комфортабельный вездеход» (b77, Range Rover 1970) или «Кроссовер» (b79,
   RAV4 1994) попадала в класс по отделке — «Средний» или «Люкс» — и соревновалась с седанами; полный привод покупатель не ценил.
   Теперь (как «Малолитражка» в 0.80):
   1. Класс по кузову: модель на b77/b79 (и своём кузове на их основе) — всегда «Внедорожник» (segOf → 'suv'; точка подключения
      в 10-model.js). Отделка внутри класса меняет оснащение и комфорт; три уровня цены (Niva и Range Rover) — на проверку автору.
   2. Свой рынок — доля класса по стране и году из источников (research/0.81/econ/suv-shares.tsv): США 1975–1999 (EPA/ORNL, доля
      лёгких машин: 1,8 % в 1975, 1,3 % в 1981 — спад после кризиса 1979–1980, 5,6 % в 1990, 18,6 % в 1999), Британия (1990 — 2 %,
      1993 — 3 %, 1997–1998 — 4 %, 1999 — 4,5 %), ФРГ (1995 — 2 %), Италия и Франция (1993 — 1 %). Между точками — по прямой, после
      последней — как в последней. Где ряда нет (Япония, СССР, Корея, Индия, Китай, годы до первой точки) — класс не отделён, модель
      продаётся внутри «Среднего». В США внедорожники в статистике — лёгкие грузовики, не легковые: спрос класса добавляется к рынку
      легковых, «Средний» не уменьшается; в Европе доля — из легковых, и её вычитают из «Среднего».
   3. Что ценит покупатель: свои веса (вместимость и комфорт выше, экономичность до кризисов почти не весит — charW2000 поднимает её
      после 1973 года) и проходимость — скрытая черта (полный привод — по шасси: c10, c21; высокий кузов вездехода — b77): в
      «Внедорожнике» она меняет итог против соперника, в других классах — нет.
   4. Эталоны по странам (REF80.*.suv, research/0.81/econ/suv-models.tsv): Range Rover (Британия, 1970), Lada Niva (СССР, 1977),
      Mercedes-Benz G (ФРГ, 1979), Mitsubishi Pajero (Япония, 1982), Jeep Cherokee XJ (США, 1984), Land Rover Discovery (1989),
      Ford Explorer (США, 1991), Toyota RAV4 (1994); мировой ряд — Range Rover и RAV4.
   5. Граница с утилитарным: открытые и спартанские кузова (b36, b37, «Вездеход») — в грузовых и армейских, как были.
   Не сделано: соперники с долей внедорожников в выпуске по годам (81.3 п. 6) — нужна сверка по маркам; пока класс делят ваша марка и
   прочие продавцы (остаток рынка) — not-found-suv.tsv. */
const SUV_B81=new Set(['b77','b79']);
const SUV_B81_C=new Map();
function suvBody81(id){if(!id)return false;if(SUV_B81.has(id))return true;const c=SUV_B81_C.get(id);if(c!==undefined)return c;let v=false;try{const r=typeof bodyRoot==='function'?bodyRoot(id):id;v=SUV_B81.has(r);}catch(e){return false;}if(String(id).slice(0,3)!=='own')SUV_B81_C.set(id,v);return v;}
function segSuv81(md){return md&&!md.probe&&suvBody81(md.b)?'suv':null;}
// доли класса (в долях единицы) — по источникам
/* 0.83 (83.22): США 1946–1974 — тоже свой рынок. Опоры: весь выпуск Jeep по годам (97,6 тыс. в 1947, 90,4 в 1950, 93,2 в 1969, 86,3 в 1970 — вместе с армией, вывозом и пикапами; productioncars.com),
   Bronco (16,6 тыс. в 1968), Blazer (4,9 тыс. в 1969, 11,5 в 1970, 44,3 в 1972, 56,8 в 1974; Википедия), Scout (532,7 тыс. за 1960–1980), до «Бронко» весь сегмент — около 40 тыс. в год (Цуэрхер).
   Доля легковых покупателей в этом выпуске нигде не посчитана: числа до 1974 года — оценка по этим опорам. */
const SUV_SH81={us:{1945:0,1946:.008,1948:.012,1950:.007,1955:.005,1960:.0055,1965:.0045,1966:.0065,1968:.008,1970:.011,1972:.014,1974:.017,1975:.018,1976:.02,1977:.019,1978:.026,1979:.029,1980:.016,1981:.013,1982:.016,1983:.028,1984:.044,1985:.051,1986:.051,1987:.059,1988:.064,1989:.064,1990:.056,1991:.087,1992:.082,1993:.1,1994:.114,1995:.12,1996:.144,1997:.17,1998:.178,1999:.186},
  uk:{1989:0,1990:.02,1993:.03,1997:.04,1998:.04,1999:.045},de:{1994:0,1995:.02},it:{1992:0,1993:.01},fr:{1992:0,1993:.01}};
const SUV_ADD81={us:1};   // в США — сверх рынка легковых (лёгкие грузовики), в Европе — из «Среднего»
const SUV_Y0_81={};for(const c in SUV_SH81)SUV_Y0_81[c]=Math.min(...Object.keys(SUV_SH81[c]).map(Number));
function suvShare81(c,t){const T=SUV_SH81[c];if(!T||t<SUV_Y0_81[c])return 0;return tabAt(T,t);}
SEGK.push('suv');CARSEG.push('suv');if(!ALLSEG.includes('suv'))ALLSEG.push('suv');
KIND_NAME.suv='Внедорожник';SEG.suv={name:'Внедорожник'};KIND_TRIM.suv='t1';
CHAR_W.suv={perf:0.12,rel:0.2,comf:0.22,ease:0.06,safe:0.1,econ:0.1,cap:0.2};
for(const T of [QG,ALPHA_P,typeof TASTE_US!=='undefined'?TASTE_US:null])if(T&&T.middle!==undefined&&T.suv===undefined)T.suv=T.middle;
for(const c in PREF_C)if(PREF_C[c].suv===undefined)PREF_C[c].suv=PREF_C[c].middle;
if(typeof EXT_ADJ!=='undefined'&&!EXT_ADJ.suv)EXT_ADJ.suv=['middle'];if(typeof SEG_INTO!=='undefined'&&!SEG_INTO.suv)SEG_INTO.suv='в класс «Внедорожник»';
// сила класса в выборе покупателя: калибровки под «Внедорожник» нет — от «Среднего» с поправкой на отношение долей (logit: размер класса
// ∝ exp(κ)); где доли нет — класса нет вовсе
{const f0=kappa;kappa=function(c,g,s){if(g!=='suv')return f0(c,g,s);const S=segAnnual(c,'suv',s),M=segAnnual(c,'middle',s);if(!(S>0)||!(M>0))return -99;return f0(c,'middle',s)+Math.log(S/M);};}
{const f0=brandK;brandK=function(c,g,s){return f0.call(this,c,g==='suv'?'middle':g,s);};}
{const f0=segAnnual;segAnnual=function(c,g,s){if(g!=='suv'&&g!=='middle')return f0(c,g,s);const t=yf(s),sh=suvShare81(c,t);
  if(g==='suv'){if(!(sh>0))return 0;return mktAt(MKT[c],t)*sh;}const m=f0.apply(this,arguments);if(!(sh>0)||SUV_ADD81[c])return m;return Math.max(0,m-mktAt(MKT[c],t)*sh);};}
{const f0=prefP;prefP=function(g,c,s){if(g==='suv')return 1.15*f0('middle',c,s);return f0.apply(this,arguments);};}
// где класс не отделён — внутри «Среднего»
{const f0=segIn80;segIn80=function(md,c,s){const g=f0(md,c,s);if(g==='suv'&&!(segAnnual(c,'suv',s)>0))return 'middle';return g;};}
// проходимость — скрытая черта класса
function offroad81(md){try{const c=byId(CHASSIS,md.c),b=byId(BODIES,md.b);return (c&&c.awd?1:0.6)*(b&&(b.id==='b77'||bodyRoot(b.id)==='b77')?1:0.9);}catch(e){return 1;}}
{const f0=classCompare;classCompare=function(md,s){const C=f0(md,s);try{if(C&&kindKey(md)==='suv'&&C.ref&&C.ref.md){const f=Math.pow(offroad81(md)/Math.max(0.05,offroad81(C.ref.md)),0.3);if(Math.abs(f-1)>1e-6){C.S*=f;C.off81=f;}}}catch(e){errQuiet(e);}return C;};}
{const f0=xScoreData;xScoreData=function(md,s){const D=f0.apply(this,arguments);try{const C=D&&D.C;if(C&&C.off81){const i=D.X.findIndex(r=>r.rest);const row={l:'Проходимость (полный привод, высокий кузов)',sa:'класс «Внедорожник»',f:C.off81};if(i>=0){const r=D.X[i];r.f/=C.off81;if(Math.abs(r.f-1)<0.002)D.X.splice(i,1);}D.X.push(row);}}catch(e){errQuiet(e);}return D;};}
// легенды Cherokee и Explorer — внедорожники (класс — по кузову b77 сам; здесь — вид в паспорте легенды)
for(const id of ['ns_cherokee','fd_explorer'])if(typeof LEGEND_BY!=='undefined'&&LEGEND_BY[id])LEGEND_BY[id].kind='suv';
// старые партии: модели на кузовах класса — в «Внедорожник» один раз, строкой в журнале
{const f0=migrate;migrate=function(x){const s=f0.apply(this,arguments);try{if(s&&!s.suv81){s.suv81=1;const L=(s.models||[]).filter(m=>suvBody81(m.b)&&!isTruck(m)&&!isMoto(m));if(L.length&&s.log)s.log.push({t:mi(s),text:`0.81: класс «Внедорожник» — ${L.map(m=>'«'+m.name+'»').join(', ')} теперь в нём (кузов вездехода).`,c:'hist'});}}catch(e){errQuiet(e);}return s;};}
