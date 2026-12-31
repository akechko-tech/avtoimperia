/* ================= 0.75: МУЗЫКА 1960–2000 (слово автора 8 декабря 2026: «доделай версию 2000… музыка?») =================
   Было: свои пьесы кончались рок-н-роллом 1955 года, свободных записей после 1950-х нет вовсе — в 1985 году граммофон играл
   регтаймы и марши начала века. Стало: двенадцать пьес своего сочинения — твист (1961), босса-нова (1963), бит (1965),
   соул (1967), хард-рок (1972), ВИА (1975, для России), диско (1977), тема автогонок (1982), синти-поп (1984),
   рок-баллада (1987), танцевальная (1993) и медленная «ночная» (1996). Ноты — здесь (тот же текст в ветке media:
   tools/media/own_tunes.json), оркестровки — tools/media/anthem.py, записи — docs/music/own_<имя>.m4a.
   Правила плейлиста «Эпоха»:
   · свои пьесы играют, когда свежих чужих записей (не старше двенадцати лет) меньше шести, — то есть с конца пятидесятых;
   · с 1955 по 1965 год радио «молодеет»: к 1965-му запись старше сорока лет звучит в пятьсот раз реже новой, классика — в двадцать пять раз;
   · когда пьес своего времени мало, они идут по кругу, а старые записи и классика заходят гостями (musCycle — ниже);
   · у каждого танца — свои годы моды (твист 1960–1966, диско 1975–1982…), потом он звучит реже.
   Мелодии сочинены для игры; чужих мелодий и записей здесь нет. */
Object.assign(TUNES,{
  twist:{name:'«Твист у бензоколонки»',bpm:160,div:2,beats:4,sty:'twist',y:1961,
    mel:'E5 - G5 - A5 - G5 - | E5 - G5 A5 - G5 E5 - | E5 - G5 - A5 - G5 - | Bb5 - A5 - G5 - E5 - | A5 - C6 - D6 - C6 - | A5 - C6 D6 - C6 A5 - | E5 - G5 - A5 - G5 - | E5 - D5 - C5 - . . | D5 - D5 F5 - D5 B4 - | C5 - C5 Eb5 - C5 A4 - | C5 - E5 - G5 - C6 - | B5 - G5 - . . . .',
    ch:'C7 C7 C7 C7 F7 F7 C7 C7 G7 F7 C7 G7'},
  bossa:{name:'«Босса-нова у моря»',bpm:132,div:2,beats:4,sty:'bossa',y:1963,
    mel:'C5 - - A5 - - G5 - | F5 - - - . . C5 - | D5 - - Bb5 - - A5 - | G5 - - - . . E5 - | F5 - - A5 - - C6 - | D6 - - C6 - A5 - - | Bb5 - - A5 - G5 - - | E5 - - - . . . . | E5 - - G5 - - C6 - | C6 - - A5 - F#5 - - | D5 - - G5 - - Bb5 - | Bb5 - - A5 - G5 - - | F5 - - Bb5 - - D6 - | Db6 - - Bb5 - F5 - - | A5 - - G5 - F5 - - | G5 - - - . . . .',
    ch:'F6 F6 Gm7 C7 F6 F6 Gm7 C7 Am7 D7 Gm7 Gm7 Bb6 Bbm F6 C7'},
  beat:{name:'«Четыре цилиндра», бит',bpm:144,div:2,beats:4,sty:'beat',y:1965,
    mel:'D5 - D5 E5 - D5 B4 - | D5 - G5 - - - . . | E5 - E5 G5 - E5 C5 - | D5 - - - . . B4 D5 | G5 - - E5 - - B4 - | G5 - F#5 - E5 - . . | E5 - - G5 - - C6 - | A5 - - - . . D5 - | D5 - D5 E5 - D5 B4 - | D5 - B5 - - - . . | C6 - B5 A5 - G5 E5 - | D5 - - - . . G5 A5 | B5 - - G5 - - E5 - | C6 - - G5 - - E5 - | F#5 - A5 - C6 - A5 - | G5 - - - . . . .',
    ch:'G G C G Em Em C D7 G G C G Em C D7 G'},
  soul:{name:'«Соул третьей смены»',bpm:120,div:2,beats:4,sty:'soul',y:1967,
    mel:'. . E5 G5 - A5 G5 - | E5 - - - . . . . | . . E5 G5 - A5 C6 - | A5 - - - . . . . | . . A5 C6 - A5 F5 - | A5 - G5 - F5 - . . | . . G5 B5 - D6 B5 - | G5 - - - . . G5 - | C6 - - G5 - E5 - - | G5 - - - . . E5 - | A5 - - E5 - C5 - - | E5 - - - . . C5 - | F5 - A5 - C6 - A5 - | B5 - G5 - D5 - G5 - | E5 - - C5 - - . . | C5 - - - . . . .',
    ch:'C C Am Am F F G7 G7 C C Am Am F G7 C C'},
  hard:{name:'«Восемь цилиндров», рок',bpm:132,div:2,beats:4,sty:'hard',y:1972,
    mel:'E5 - E5 G5 - E5 D5 - | E5 - - - . . B4 D5 | G5 - G5 B5 - A5 G5 - | A5 - - - . . E5 G5 | B5 - B5 D6 - B5 A5 - | B5 - - - . . G5 A5 | B5 - A5 G5 - E5 D5 - | E5 - - - . . . . | G5 - - E5 - - C5 - | G5 - - - E5 - G5 - | A5 - - F#5 - - D5 - | A5 - - - F#5 - A5 - | B5 - B5 D6 - B5 A5 - | G5 - - E5 - - D5 - | F#5 - A5 - D5 - F#5 - | E5 - - - . . . .',
    ch:'Em Em G A Em Em G A C C D D Em Em D Em'},
  via:{name:'«Песня о новой машине»',bpm:124,div:2,beats:4,sty:'via',y:1975,
    mel:'B4 - E5 - G5 - F#5 E5 | B5 - - - G5 - - - | A5 - C6 - B5 - A5 G5 | E5 - - - . . . . | F#5 - A5 - C6 - B5 A5 | D6 - - - A5 - - - | B5 - D6 - B5 - G5 - | D5 - - - . . B4 - | E5 - G5 - B5 - A5 G5 | E6 - - - B5 - - - | C6 - E6 - C6 - A5 - | E5 - - - . . A5 - | B5 - - A5 - F#5 - D#5 | F#5 - - - A5 - B5 - | G5 - - E5 - - B4 - | E5 - - - . . . .',
    ch:'Em Em Am Am D7 D7 G G Em Em Am Am B7 B7 Em Em'},
  disco:{name:'«Ночная автострада», диско',bpm:120,div:2,beats:4,sty:'disco',y:1977,
    mel:'E5 - - A5 - - C6 - | B5 - A5 - G5 - E5 - | F5 - - A5 - - D6 - | C6 - A5 - F5 - D5 - | D5 - - G5 - - B5 - | A5 - G5 - F5 - D5 - | E5 - - G5 - - C6 - | B5 - - - G#5 - E5 - | E5 - - A5 - - C6 - | E6 - D6 - C6 - A5 - | F5 - - A5 - - D6 - | F6 - E6 - D6 - A5 - | D6 - - B5 - - G5 - | F5 - G5 - A5 - B5 - | C6 - - G5 - - E5 - | E5 - G#5 - B5 - D6 -',
    ch:'Am7 Am7 Dm7 Dm7 G7 G7 C6 E7 Am7 Am7 Dm7 Dm7 G7 G7 C6 E7'},
  theme:{name:'«Гран-при», тема',bpm:126,div:2,beats:4,sty:'theme',y:1982,
    mel:'C5 - E5 G5 - - C6 - | C6 - B5 C6 - - G5 - | A5 - C6 A5 - - F5 - | G5 - B5 D6 - - . . | C5 - E5 G5 - - C6 - | E6 - D6 C6 - - G5 - | A5 - C6 D6 - - C6 - | B5 - - - G5 - D5 - | E5 - - A5 - - C6 - | B5 - A5 - E5 - - - | F5 - - A5 - - C6 - | D6 - C6 - A5 - - - | F#5 - - A5 - - D6 - | C6 - - A5 - F#5 - - | G5 - B5 - D6 - B5 - | D6 - - - . . G5 -',
    ch:'C C F G7 C C F G7 Am Am F F D7 D7 G7 G7'},
  synth:{name:'«Неон на приборной доске»',bpm:118,div:2,beats:4,sty:'synth',y:1984,
    mel:'D5 - F5 - A5 - - F5 | A5 - - - . . F5 A5 | Bb5 - - A5 - F5 - - | D5 - - - . . . . | E5 - G5 - C6 - - G5 | C6 - - - . . Bb5 A5 | A5 - - F5 - D5 - - | D5 - - - . . A5 - | C6 - - A5 - F5 - - | C6 - A5 - F5 - A5 - | G5 - - E5 - C5 - - | G5 - E5 - C5 - E5 - | F5 - - D5 - Bb4 - - | F5 - D5 - F5 - Bb5 - | A5 - - - C#6 - E6 - | E6 - - C#6 - A5 - -',
    ch:'Dm Dm Bb Bb C C Dm Dm F F C C Bb Bb A7 A7'},
  pballad:{name:'«Последний круг», баллада',bpm:72,div:2,beats:4,sty:'pballad',y:1987,
    mel:'E5 - - A5 - - B5 C6 | C6 - - A5 - - - . | G5 - - C6 - - D6 E6 | D6 - - B5 - - - . | C6 - - B5 A5 - - E5 | A5 - - G5 F5 - - . | G#5 - - B5 - - E6 - | E6 - - - . . . . | F5 - A5 - C6 - - D6 | D6 - - B5 - G5 - - | E5 - G5 - C6 - - E6 | E6 - - C6 - A5 - - | F5 - A5 - C6 - - D6 | B5 - - D6 - - B5 - | A5 - - - E5 - C5 - | A4 - - - . . . .',
    ch:'Am F C G Am F E7 E7 F G C Am F G Am Am'},
  dance:{name:'«Турбо»',bpm:132,div:2,beats:4,sty:'dance',y:1993,
    mel:'A5 - A5 C6 - A5 E5 - | F5 - A5 C6 - A5 F5 - | G5 - G5 C6 - G5 E5 - | G5 - B5 D6 - B5 G5 - | A5 - A5 C6 - E6 C6 - | A5 - C6 F6 - C6 A5 - | G5 - C6 E6 - C6 G5 - | D6 - - B5 - G5 - - | E6 - - C6 - A5 - - | C6 - - A5 - F5 - - | E6 - - C6 - G5 - - | D6 - B5 - G5 - B5 - | A5 - A5 C6 - A5 E5 - | F5 - A5 C6 - A5 F5 - | G5 - C6 E6 - C6 G5 - | B5 - - - D6 - - -',
    ch:'Am F C G Am F C G Am F C G Am F C G'},
  chill:{name:'«Дождь на автобане»',bpm:88,div:2,beats:4,sty:'chill',y:1996,
    mel:'A5 - - - F5 - D5 - | C6 - - - - - A5 - | Bb5 - - - G5 - D5 - | F5 - - - - - . . | D5 - F5 - Bb5 - - A5 | G5 - - - - - F5 - | E5 - - - G5 - C#6 - | A5 - - - - - . . | D6 - - - A5 - F5 - | C6 - - - - - A5 - | Bb5 - - - D6 - Bb5 - | G5 - - - - - . . | F5 - - Bb5 - - D6 - | C6 - - - Bb5 - A5 - | G5 - - - E5 - C#5 - | E5 - - - - - . .',
    ch:'Dm7 Dm7 Gm7 Gm7 Bb6 Bb6 A7 A7 Dm7 Dm7 Gm7 Gm7 Bb6 Bb6 A7 A7'}
});
// если записи нет — мелодию ведут инструменты из набора (саксофона, электрогитары и синтезатора в наборе нет)
Object.assign(ARR,{twist:{mel:'trumpet',mel2:'organ',ch:'piano',bass:'bass',dr:5},bossa:{mel:'clarinet',ch:'pizz',bass:'bass',dr:0},beat:{mel:'organ',ch:'piano',bass:'bass',dr:5},soul:{mel:'trumpet',mel2:'trombone',ch:'organ',bass:'bass',dr:5},
  hard:{mel:'organ',ch:'piano',bass:'bass',dr:5},via:{mel:'organ',mel2:'violin',ch:'piano',bass:'bass',dr:5},disco:{mel:'strings',mel2:'violin',ch:'piano',bass:'bass',dr:5},theme:{mel:'trumpet',mel2:'cornet',ch:'trombone',bass:'tuba',dr:2},
  synth:{mel:'organ',mel2:'glock',ch:'strings',bass:'bass',dr:5},pballad:{mel:'violin',ch:'strings',bass:'bass',dr:0},dance:{mel:'organ',ch:'piano',bass:'bass',dr:5},chill:{mel:'trumpet',ch:'strings',bass:'bass',dr:0}});
Object.assign(ST_NAME,{twist:'твист',bossa:'босса-нова',beat:'бит',soul:'соул',hard:'рок',via:'ВИА',disco:'диско',theme:'тема',synth:'синти-поп',pballad:'рок-баллада',dance:'танцевальная',chill:'медленная'});
Object.assign(OWN_MUSIC,{
  own_twist:{cap:'«Твист у бензоколонки» (саксофон и орган)',st:'twist',y:1961,mood:'lively',by:'Мелодия «Века моторов», ансамбль с саксофоном и органом'},
  own_bossa:{cap:'«Босса-нова у моря» (флейта и гитара)',st:'bossa',y:1963,mood:'calm',by:'Мелодия «Века моторов», флейта, вибрафон и гитара'},
  own_beat:{cap:'«Четыре цилиндра», бит (бит-квартет)',st:'beat',y:1965,mood:'lively',by:'Мелодия «Века моторов», бит-квартет'},
  own_soul:{cap:'«Соул третьей смены» (соул-оркестр)',st:'soul',y:1967,mood:'lively',by:'Мелодия «Века моторов», соул-оркестр с медной группой'},
  own_hard:{cap:'«Восемь цилиндров», рок (рок-группа)',st:'hard',y:1972,mood:'drama',by:'Мелодия «Века моторов», рок-группа'},
  own_via:{cap:'«Песня о новой машине» (ВИА)',st:'via',y:1975,mood:'lively',by:'Мелодия «Века моторов», вокально-инструментальный ансамбль',c:'ru'},
  own_disco:{cap:'«Ночная автострада», диско (диско-оркестр)',st:'disco',y:1977,mood:'lively',by:'Мелодия «Века моторов», диско-оркестр со струнными'},
  own_theme:{cap:'«Гран-при», тема (медь и рок-группа)',st:'theme',y:1982,mood:'triumph',by:'Мелодия «Века моторов», медь, литавры и рок-группа'},
  own_synth:{cap:'«Неон на приборной доске» (синтезаторы)',st:'synth',y:1984,mood:'lively',by:'Мелодия «Века моторов», синтезаторы и ритм-машина'},
  own_pballad:{cap:'«Последний круг», баллада (саксофон, гитара и струнные)',st:'pballad',y:1987,mood:'sad',by:'Мелодия «Века моторов», саксофон, гитара и струнные'},
  own_dance:{cap:'«Турбо» (синтезаторы)',st:'dance',y:1993,mood:'lively',by:'Мелодия «Века моторов», синтезаторы и ритм-машина'},
  own_chill:{cap:'«Дождь на автобане» (труба с сурдиной и электропиано)',st:'chill',y:1996,mood:'calm',by:'Мелодия «Века моторов», труба с сурдиной и электропиано'}});
MUS_C.own_via='ru';
// танцы после рок-н-ролла — та же семья, что джаз: у Советской России чужое звучит изредка (ВИА — своё, оно в семью не входит)
Object.assign(MUS_JAZZ,{twist:1,bossa:1,beat:1,soul:1,hard:1,disco:1,theme:1,synth:1,pballad:1,dance:1,chill:1});
// годы моды: [с какого, по какой]
const MUS_ERA2000={twist:[1960,1966],bossa:[1962,1972],beat:[1963,1970],soul:[1965,1976],hard:[1969,1983],via:[1972,1988],disco:[1975,1982],theme:[1980,2000],synth:[1981,1990],pballad:[1985,2000],dance:[1990,2000],chill:[1993,2000]};
{const e0=musEraW;musEraW=function(t,y){const E=MUS_ERA2000[t.st];if(E)return y<=E[1]?1.8:y<=E[1]+8?0.8:0.45;
    if(y>=1960)return t.st==='rock'?(y<1964?1.6:0.7):0.7;   // рок-н-ролл держится до «битлов», свинг и фокстрот — музыка родителей
    return e0(t,y);};}
// возраст записи. До 1955 года — правило 0.60 (старше 25 лет — вдвое реже, старше 40 — втрое; классика не стареет);
// к 1965-му — новое: старше 12 лет — вдвое реже, старше 25 — в восемь раз, старше 40 — почти никогда; классика — в двадцать пять раз реже
function musAgeW(t,y){const age=y-t.y,cls=t.st==='classic',a=cls?1:age>40?0.3:age>25?0.55:1;if(y<1955)return a;
  const b=cls?0.04:age>40?0.002:age>25?0.12:age>12?0.5:1,f=Math.min(1,(y-1955)/10);return Math.pow(a,1-f)*Math.pow(b,f);}
// «Репертуар эпохи». С шестидесятых своего времени в фонотеке — десяток пьес, а старых записей — три сотни. Правило
// «без повторов, пока не прозвучало всё» (0.51) здесь значило бы: дюжина новых пьес — и часы регтаймов. Поэтому, когда
// в ходу меньше двадцати пяти записей (вес не ниже пятой части наибольшего), плейлист — это тридцать шесть номеров,
// выбранных по весу с возвратом: пьесы своего времени идут по кругу (одна и та же — не чаще, чем через пять других),
// а классика и старые записи заходят гостями — по своему малому весу.
function musCycle(L,s,ctx,rnd){if(!s||AU.on.mode==='all'||s.y<1955||L.length<4)return L;
  const W=L.map(t=>musWeight(t,s,ctx)),mx=Math.max.apply(null,W),rep=W.filter(w=>w>=mx*0.2).length;if(rep>=25||!(mx>0))return L;
  const key=t=>typeof musHKey==='function'?musHKey(t):(t.id||t.title),K=Math.max(1,Math.min(5,rep-1)),last=(typeof musHist==='function'?musHist():[]).slice(-K),out=[];
  for(let i=0;i<36;i++){let tot=0;const C=[];for(let j=0;j<L.length;j++){if(last.includes(key(L[j])))continue;tot+=W[j];C.push(j);}
    if(!C.length)break;let x=rnd()*tot,pick=C[C.length-1];for(const j of C){x-=W[j];if(x<=0){pick=j;break;}}
    out.push(L[pick]);last.push(key(L[pick]));while(last.length>K)last.shift();}
  if(out.length<4)return L;out.cyc=1;return out;}
