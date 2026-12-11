/* ================= 0.80, блок 4 (ТЗ 8.22, п. 4 и 5): ЗАВОД — СВОЕЙ СТРАНЫ И СВОЕГО ГОДА =================
   Флаг и город — в 10z-flags80.js. Здесь:
     • свои цвета цехов у Кореи, Китая и Индии (раньше брались у «ближайшей» страны: у Китая и Кореи — японские, у Индии —
       британские). Цвета — выбор художника, а не факт: красный кирпич под серо-зелёной кровлей в Чанчуне пятидесятых, бетон и
       крашеный профиль в Ульсане, охра и побелка под рыжей кровлей в Индии; автору — в галерее завода (блок 10);
     • вывеска над воротами — языком страны и настоящим именем фирмы героя. Имена — по Википедии (сверено 11 декабря 2026 года):
         快進社自働車工場 — «Кайсинся», 1911 год (ja: 快進社);
         豊田自動織機製作所 — автомобильный отдел с сентября 1933 года; トヨタ自動車工業 — с 28 августа 1937 года (ja: トヨタ自動車);
         本田技術研究所 — 1946 год, Хамамацу; 本田技研工業 — с 24 сентября 1948 года (ja: 本田技研工業);
         第一汽车制造厂 — Первый автозавод, основан 15 июля 1953 года (zh: 中国第一汽车集团);
         현대자동차 — «Хёндэ» (ko: 현대자동차); TELCO — Tata Engineering and Locomotive Co. (en: Tata Motors).
       У фирмы с именем, которое дал игрок, вывеска — его имя латиницей и слово «завод» на языке страны;
     • улица и двор — своего года: с 1924 года по улице едут эталоны классов последних пятнадцати лет (раньше — машины и грузовики
       десятых и двадцатых годов в любом году). Трёхколёсные грузовички Японии конца сороковых — с моделями блока 12. */
Object.assign(PLANT_PAL,{
  cn:[{hall:'#a8523a',roof:'#5c6a5e',off:'#c9c0a8',offRoof:'#3f6a4a',chim:'#8a4030'},{hall:'#ac563c',roof:'#5c6a5e',off:'#cfc6ac',offRoof:'#3f6a4a',chim:'#8a4030'},{hall:'#c4beb0',roof:'#6a7078',off:'#d8d2c0',offRoof:'#4a5a50',chim:'#8a8580'}],
  kr:[{hall:'#bdb6a4',roof:'#5a6672',off:'#e2ddcf',offRoof:'#4a5868',chim:'#8a8a88'},{hall:'#c2bba8',roof:'#5a6672',off:'#e6e2d6',offRoof:'#4a5868',chim:'#8a8a88'},{hall:'#cfd0cc',roof:'#4f6a8a',off:'#e8e8e2',offRoof:'#4a5868',chim:'#9a9a98'}],
  in:[{hall:'#d8c9a0',roof:'#8a5a40',off:'#efe6cc',offRoof:'#8a5a40',chim:'#9a5a40'},{hall:'#dccda4',roof:'#8a5a40',off:'#f0e8d0',offRoof:'#8a5a40',chim:'#9a5a40'},{hall:'#d6d0c0',roof:'#7a7f86',off:'#ece6d4',offRoof:'#8a5a40',chim:'#9a8a80'}]});
// настоящее имя фирмы героя на языке страны: [с какого года (с долей), вывеска]
const GATE_NATIVE={hashimoto:[[0,'快進社自働車工場']],toyoda:[[0,'豊田自動織機製作所'],[1937.65,'トヨタ自動車工業']],honda:[[0,'本田技術研究所'],[1948.73,'本田技研工業']],
  rao:[[0,'第一汽车制造厂']],chung:[[0,'현대자동차']],tata:[[0,'TELCO']],volvo:[[0,'AB VOLVO']],erikson:[[0,'VABIS']],laurin:[[0,'LAURIN & KLEMENT']]};
const GATE_WORD={jp:n=>n+' 工場',kr:n=>n+' 공장',cn:n=>n+' 工厂',in:n=>n+' MOTORS LTD.',se:n=>'AB '+n,cz:n=>'TOVÁRNA '+n};
// имя игрока латиницей — для вывески на языке страны
function gateLat(n){const T={а:'a',б:'b',в:'v',г:'g',д:'d',е:'e',ё:'yo',ж:'zh',з:'z',и:'i',й:'y',к:'k',л:'l',м:'m',н:'n',о:'o',п:'p',р:'r',с:'s',т:'t',у:'u',ф:'f',х:'kh',ц:'ts',ч:'ch',ш:'sh',щ:'shch',ъ:'',ы:'y',ь:'',э:'e',ю:'yu',я:'ya'};
  return String(n||'').toLowerCase().replace(/[а-яё]/g,ch=>T[ch]!==undefined?T[ch]:ch).toUpperCase();}
// вывеска для шести стран, у которых её не было; '' — пусть решает прежнее правило (gateText)
function gateText80(s){const c=s.country,W=GATE_WORD[c];if(!W)return '';const P=PIONEERS[s.pioneer],L=P&&P.c===c&&s.company===P.co?GATE_NATIVE[s.pioneer]:null;
  if(L){const t=s.y+(s.m||0)/12;let n=L[0][1];for(const x of L)if(x[0]<=t)n=x[1];return n;}
  return W(gateLat(s.company));}
/* Климат (ТЗ 8.41, раздел 2: «в Бомбее в январе 1961 года завод стоит в снегу»): у Индии зимы со снегом нет — климат Бомбея
   тропический, с сухим и дождливым временем, рекорд холода — +7,4 °C; дожди приходят в июне (en.wikipedia: Climate of Mumbai,
   сверено 11 декабря 2026 года). С октября по май трава сухая, с июня по сентябрь — зелёная. Горы, пальмы и дома — в блоке 10. */
const NO_SNOW={in:1};
{const p0=plantState;plantState=function(s){const S=p0.apply(this,arguments);try{const g=gateText80(s);if(g)S.gt=g;if(NO_SNOW[s.country]){S.sea='s';S.dry=!(s.m>=5&&s.m<=8)?1:0;}}catch(e){errQuiet(e);}return S;};}
{const g0=gateText;gateText=function(S){return S&&S.gt?S.gt:g0(S);};}
// улица своего года
{const f0=plgStreetSpec;plgStreetSpec=function(y,r){if(!(y>=1924)||typeof modelSpec!=='function')return f0(y,r);
    try{const truck=r()<0.22,age=1+Math.floor(r()*r()*14),yy=Math.max(1920,y-age),kind=truck?(r()<0.5?'van':'truck'):(r()<0.7?'people':'middle'),R=rivalCar(kind,yy);
      const col=['#1b1d22','#23303e','#4a1f1c','#2a3a2a','#3a3a3a','#5a4a3a','#1f2a44','#6a5a3a','#7a2a24','#c9c4b8','#2f5d8a'][Math.floor(r()*(y>=1950?11:8))];
      const S=modelSpec({...R[2],t:(typeof KIND_TRIM!=='undefined'&&KIND_TRIM[kind])||'t0',paint:col},0,yy,{mech:false,num:0});S.key='pls80|'+kind+'|'+R[2].b+'|'+col+'|'+yy;S.s80=1;return S;}
    catch(e){errQuiet(e);return f0(y,r);}};}
