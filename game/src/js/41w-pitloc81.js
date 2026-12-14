/* ================= 0.81 · трассы, 81.Т14: БОКСЫ В НАСТОЯЩЕМ МЕСТЕ ТРАССЫ =================
   Раньше пит-лейн был один на все кольца: слева по ходу, съезд за 152 м до линии финиша, выезд через 76 м после неё.
   Теперь — по пит-лейну OpenStreetMap у карты трассы (выгрузка «Рельефа» 13 декабря: media/terrain/<карта>.pits81.json;
   сторона дороги по ходу гонки, начало и конец пит-лейна в метрах от линии финиша игры; разбор — research/0.81/pits/osm_lanes.tsv).
   Это нынешний пит-лейн; у карт «другого года» и до перестроек боксы стояли там же — на той же прямой, той же стороной (Индианаполис,
   Монца, Хоккенхайм, Сильверстоун 1952+ — по research/0.81/pits/locations_a.tsv). Где пит-лейна в OSM нет, сторона — по источникам,
   если нашлась (Бруклендс — слева, Поль Рикар — справа); иначе — прежнее место.
   sd: +1 — слева по ходу, −1 — справа; s0, s1 — начало и конец пит-лейна, м от линии финиша (до линии — минус). */
const PITLOC81={
  indy:{sd:1,s0:300,s1:976},
  monza:{sd:-1,s0:-560,s1:180},
  m81_monaco_86y29:{sd:-1,s0:-296,s1:-144},
  m81c_donington:{sd:1,s0:136,s1:612},
  m81c_silverstone:{sd:-1,s0:-596,s1:452},
  m81c_sebring:{sd:-1,s0:-1236,s1:-700},
  m81c_watkins:{sd:-1,s0:356,s1:948},
  m81c_charade:{sd:-1,s0:-1884,s1:-1608},
  m81c_hockenheim:{sd:-1,s0:-440,s1:464},
  m81c_interlagos:{sd:1,s0:-544,s1:304},
  m81c_dijon:{sd:1,s0:1012,s1:1592},
  m81_imola_1980:{sd:-1,s0:-544,s1:492},
  m81c_spa:{sd:-1,s0:544,s1:1104},
  m81c_nurb:{sd:-1,s0:-672,s1:304},
  m81_monaco_1986:{sd:-1,s0:-296,s1:-144},
  m81c_suzuka:{sd:-1,s0:-1608,s1:-712},
  m81c_magny:{sd:1,s0:-312,s1:388},
  brooklands:{sd:1,src:'Бруклендс 1907–1927: боксы у паддока, западная сторона финишной прямой, круг против часовой (вывод по карте)'},
  m81c_ricard:{sd:-1,src:'Поль Рикар: боксы справа (источник о нынешней трассе; для 1971–1990 не проверено)'}};
const PITL0=Object.assign({},PITL);
function pitLoc81(trk){if(!trk||!trk.rc)return null;const id=trk.real&&trk.real.d?(typeof realIdOf==='function'?realIdOf(trk.rc):null):null;return id&&PITLOC81[id]||null;}
function pitSd81(trk){const L=pitLoc81(trk);return L&&L.sd?L.sd:1;}
// постоянные пит-лейна на эту трассу (PITL — общий объект: гонка одна)
function pitLocApply81(trk){Object.assign(PITL,PITL0);const L=pitLoc81(trk);if(!L||L.s0===undefined||!trk.closed)return;const len=trk.len,s0=L.s0,s1=L.s1,Ln=s1-s0;
  if(!(Ln>80)||s0<-len/2+20||s1>len/2-20)return;   // пит-лейн через «противоположную точку» круга — не поддерживается, место прежнее
  PITL.sA=s0;PITL.sIn=s0+Math.min(60,Ln*0.15);PITL.sOut1=s1;PITL.sOut0=s1-Math.min(50,Ln*0.12);PITL.sBox=(PITL.sIn+PITL.sOut0)/2;}
{const f0=placeScenery;placeScenery=function(trk){try{pitLocApply81(trk);}catch(e){errQuiet(e);Object.assign(PITL,PITL0);}return f0.apply(this,arguments);};}
// бокс команды — свой в ряду боксов
{const f0=pitTryEnter;pitTryEnter=function(c,T){const ok=f0.apply(this,arguments);if(ok){const span=Math.min(50,Math.max(0,PITL.sOut0-PITL.sIn-40));   // у ряда боксов (три здания, ~55 м)
    if(span>20){const k=((c.num||1)*7919)%997/997;c.pitSlot=(k-0.5)*span;}}return ok;};}
