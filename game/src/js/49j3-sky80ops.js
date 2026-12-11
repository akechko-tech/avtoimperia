/* ================= 0.80, блок 10 (ТЗ 6.8, 4.14): ИСТОРИЧЕСКИЙ ВЫЛЕТ — НАД СВОИМ ТЕАТРОМ, ПО СВОЕЙ ЦЕЛИ, СО СВОЕЙ БАЗЫ =================
   Сцены театров и цели — 49j2-sky80.js. Здесь — какая операция где летится и что меняется в задании:
     • театр (TH80) — по месту операции; Западный фронт 1914–1918 годов остаётся прежней сценой «front» с окопами;
     • цель бомбёжки — своего вида (мост, плотина, аэродром, корабли, колонна, завод, порт, радар), а не «станция» у всех;
     • база — поле, авианосец или остров; с авианосца — взлёт катапультой (вылет начинается в воздухе над палубой), посадка — над палубой;
     • слова «окопы» — только там, где они были; иначе — «линия фронта», «граница», «берег», «река»;
     • время суток и погода — по операции (ночь — сумерками: ночного неба в полёте нет, это записано в журнале блока);
     • месяц сцены — месяц операции (снег в корейскую зиму).
   Таблица SKY80_OPS: [театр, база, цель, линия, время суток, река/примета]. Чтение — по описанию операции в самой игре (43o-frhist61.js,
   43o2-frhist2000.js: название, место и задача); места, базы и цели сверены помощником по источникам — research/0.80/sky/ops/ops.jsonl
   (адрес страницы у каждого поля). Где помощник нашёл иначе — стоит его чтение; расхождения — в журнале claude/zhurnal-0.80-sky.md. */
const SKY80_OPS={
  // Первая мировая: Италия и Восток — свои театры; Западный фронт — прежняя сцена «front»
  i16:['italy1','field',null,'trenches'],i17:['italy1','field',null,'trenches'],i18a:['italy1','field',null,'trenches'],i18b:['italy1','field',null,'trenches'],
  n14:['east1','field',null,'none'],m15:['east1','field','station','trenches'],b16:['east1','field',null,'trenches'],
  g17:['channel80','field',null,'none'],d17b:['channel80','field','city','none'],
  // Вторая мировая
  us42a:['japan','carrier','factory','none'],us42b:['pacific','carrier','fleet','none'],us43a:['pacific','island',null,'none'],us43b:['europe','field','factory','none'],
  us43c:['europe','field','factory','none'],us44a:['europe','field',null,'none'],dday:['channel80','field',null,'line'],us44c:['pacific','carrier',null,'none'],
  uk40a:['channel80','field',null,'line'],uk40b:['channel80','field',null,'none'],uk40c:['medsea','carrier','port','none','night'],uk41:['atlantic','carrier','ship','none'],
  uk43:['europe','field','dam','none','night'],uk44a:['europe','field','factory','none'],uk44b:['channel80','field',null,'none'],
  fr39:['europe','field',null,'line'],fr40a:['europe','field','bridge','line'],fr40b:['europe','field',null,'none'],
  de39:['northsea','field',null,'none'],de40a:['europe','field','column','line'],de40b:['channel80','field',null,'none'],de41:['east','field','airbase','line'],
  de43:['europe','field',null,'none'],de45:['europe','field','airbase','line'],
  su41a:['east','field',null,'none','night'],su41b:['baltic','island','city','none','night'],su42:['east','field',null,'line'],su43a:['east','field',null,'line'],
  su43b:['east','field','column','trenches'],su45:['europe','field',null,'line'],
  it40a:['malta','field','port','none'],it40b:['medsea','field',null,'none','night'],it42:['malta','field','fleet','none'],it43:['malta','field',null,'none'],
  jp41:['pacific','carrier','fleet','none'],jp42:['pacific','carrier','airbase','none'],jp44a:['pacific','carrier','fleet','none'],jp44b:['japan','field',null,'none'],
  // Корея: «Аллея МиГов» — у реки Ялу, за триста километров от фронта; окопов там не было
  k50a:['korea','carrier',null,'none'],k50b:['korea','field','bridge','none'],k50c:['korea','field',null,'none'],k51a:['korea','field','bridge','none'],
  k51b:['korea','field',null,'none'],k51c:['korea','field','airbase','none'],k52a:['korea','field','dam','none'],k53a:['korea','field',null,'none'],
  k52b:['korea','carrier',null,'none'],k50r:['korea','field',null,'none'],k51r:['korea','field',null,'none'],k51s:['korea','field',null,'none'],
  // после Кореи
  s56u:['suez','field','airbase','none','night'],s56f:['suez','carrier','port','none'],r60:['arctic','field',null,'none'],e70:['suez','field',null,'line'],
  a84:['afghan','field','column','none'],c62:['cuba','field',null,'none'],v64:['vietnam','carrier','port','none'],v65:['vietnam','field','bridge','none'],
  v67:['vietnam','field',null,'none'],v72a:['vietnam','carrier',null,'none'],v72b:['vietnam','field','factory','none','night'],l81:['medsea','carrier',null,'none'],
  l86:['medsea','carrier','airbase','none','night'],c62s:['africa','field','airbase','none'],i65:['kashmir','field',null,'line'],i71a:['india','field',null,'none'],
  i71b:['desert','field','column','none'],i71c:['kashmir','field',null,'none'],i99:['kashmir','field','radar','line'],f82a:['falklands','island','airbase','none','night'],
  f82b:['falklands','carrier',null,'none'],f82c:['falklands','carrier',null,'none'],t86:['desert','field','airbase','none'],g91a:['desert','field','factory','none','night'],
  g91b:['desert','field',null,'none'],g91u:['desert','field','airbase','none','night'],g91f:['desert','field','column','none'],g91i:['desert','field','column','none','night'],
  b94:['balkans','field',null,'none'],b95:['balkans','field','radar','none'],k99a:['balkans','field',null,'none','night'],k99b:['balkans','field','bridge','none','night'],k99d:['balkans','field','radar','none']};
// театры, которых нет в 49j2-sky80.js отдельной строкой: Восточный фронт с окопами 1914–1916, Япония, Атлантика, Северное море, Балтика,
// Баренцево море, Афганистан, Средиземное море у берега противника, Мальта с Сицилией (свои — на Сицилии)
Object.assign(TH80,{
  east1:{...TH80.east,trench:1,about:'Восточный фронт 1914–1916 годов: равнины, леса и реки, окопы'},
  japan:{st:'jp80',mtn:600,ms:5200,base:30,sea:{a:0,off:9000},forest:0.35,about:'Японские острова: горы в лесу, рисовые поля на равнинах, города у моря'},
  atlantic:{st:'uk',ocean:1,isl:[],forest:0,about:'Открытая Атлантика: ни одного берега до горизонта'},
  northsea:{st:'de',ocean:1,isl:[{x:600,z:9200,r:700,h:50},{x:-6000,z:16000,r:9000,h:30}],forest:0.05,about:'Северное море: Гельголанд и берег Германии'},
  baltic:{st:'ru',ocean:1,isl:[{x:0,z:0,r:2200,h:18},{x:0,z:30000,r:22000,h:70}],forest:0.3,about:'Балтика: остров Сааремаа, море, берег Германии'},
  arctic:{st:'ru',mtn:300,ms:5000,base:20,sea:{a:Math.PI/2,off:3000},forest:0.15,cold:1,about:'Баренцево море у Кольского полуострова: сопки, тундра, холодное море'},
  afghan:{st:'km',mtn:2200,ms:5600,base:1600,river:{z:7000,w:90,name:'Панджшер'},snowAlt:4200,forest:0.02,about:'Панджшерское ущелье: голые хребты, река внизу'},
  medsea:{st:'it',ocean:1,isl:[{x:0,z:26000,r:17000,h:300}],forest:0.12,about:'Средиземное море: берег противника — за горизонтом'},
  malta:{st:'it',ocean:1,isl:[{x:0,z:-6000,r:9000,h:700},{x:600,z:9800,r:2100,h:240}],forest:0.1,about:'Сицилия и Мальта: между ними — сто километров моря'}});
FW_ST.jp80={h:['house_jp','house_jp'],ch:'house_jp',tr:['con','dec','con'],paddy:1,tint:[118,130,102],dry:0.15};
for(const k in TH80)if(!FW_SC['th_'+k]){const T=TH80[k];FW_SC['th_'+k]=Object.assign({bio:'th',hill:T.mtn||20,towns:[],forest:T.forest||0.2},T,{th:k});}
const SKY80_TGT={bunker:'позиции',bridge:'мост',dam:'плотина',airbase:'аэродром',column:'колонна',factory:'завод',port:'порт',radar:'радар',ship:'корабль',fleet:'флот',city:'город',station:'станция'};
const SKY80_TIME={night:['evening',22],dusk:['evening',19],dawn:['morning',6],day:[null,12]};
// чьи знаки у противника (research/0.80/sky/ops; пачка 8: в «Аллее МиГов» МиГи — со знаками КНДР или Китая); x — без знаков (знак не найден)
const SKY80_FC={k50a:'kp',k50b:'kp',k50c:'kp',k51a:'kp',k51b:'kp',k51c:'kp',k52a:'kp',k53a:'kp',k52b:'kp',s56u:'eg',s56f:'eg',e70:'il',g91a:'iq',g91b:'iq',g91u:'iq',g91f:'iq',g91i:'iq',k99a:'yu',k99b:'yu',k99d:'yu'};
{const f0=frFoeCOf;frFoeCOf=function(s,m,t){const id=m&&m.h&&m.h.id;return id&&SKY80_FC[id]||f0(s,m,t);};}
// театр операции: строка таблицы, иначе — прежняя сцена фронта
function sky80Op(m){const H=m&&m.h;if(!H)return null;const r=SKY80_OPS[H.id];if(!r)return null;const R=typeof SKY80_SRC!=='undefined'&&SKY80_SRC[H.id]||{};
  return {id:H.id,th:r[0],base:R.base||r[1],tgt:H.k==='bomb'?(R.tgt||r[2]):r[2],line:R.line||r[3],time:R.time||r[4]||null,wx:R.wx||null,place:R.place||null,ll:R.ll||null,baseN:R.baseN||null,tgtN:R.tgtN||null,foeAir:R.foeAir||null,src:R.src||null};}
// как называется «наша сторона» и «их сторона» в тексте задания
function sky80Words(o,T){if(o.line==='trenches')return {zone:'окопами',back:'за линию окопов',foe:'над вражескими окопами',foeAt:'у чужих окопов'};
  if(o.line==='line')return {zone:'линией фронта',back:'за линию фронта',foe:'над позициями противника',foeAt:'у противника'};
  if(T.river&&o.th==='korea')return {zone:'рекой Ялу',back:'на юг, к своим',foe:'над территорией противника',foeAt:'у противника'};
  if(T.ocean||o.base==='carrier')return {zone:'морем',back:o.base==='carrier'?'к авианосцу':'к своим',foe:'над противником',foeAt:'у противника'};
  return {zone:'районом цели',back:'к своим',foe:'над территорией противника',foeAt:'у противника'};}
function sky80Fix(s,W){if(W.zone!=='линией фронта')s=String(s).replace(/над линией фронта/g,'над '+W.zone).replace(/за линию фронта/g,W.back);return String(s).replace(/за линию окопов/g,W.back).replace(/над окопами/g,'над '+W.zone).replace(/над вражескими окопами/g,W.foe).replace(/у чужих окопов/g,W.foeAt);}
// поиск места цели: на воде — корабли и флот, на суше — остальное; рядом с исходной точкой задания
function sky80Spot(T,S0,k,x,z){const want=k==='ship'||k==='fleet'?(h=>h<-4):(h=>h>3);const H=(xx,zz)=>fwHth(S0,xx,zz);
  for(let r=0;r<15000;r+=600)for(let a=0;a<12;a++){const xx=x+Math.cos(a/12*6.2832)*r,zz=z+Math.sin(a/12*6.2832)*r*0.5;if(zz<5000)continue;if(want(H(xx,zz)))return [xx,zz];}return [x,z];}
{const f0=frMission;frMission=function(cfg,M){const r=f0(cfg,M);try{sky80Apply(cfg,M);}catch(e){errQuiet(e);}return r;};}
function sky80Apply(cfg,M){const m=cfg.fm,o=sky80Op(m);if(!o)return;const T=TH80[o.th];if(!T)return;const H=m.h,fz=3500;
  M.place='th_'+o.th;M.th80={};M.m80=H.m;M.op80=o;const W=sky80Words(o,T);M.words80=W;
  // время суток и погода
  const tm=SKY80_TIME[o.time]||null;if(tm){if(tm[0])M.mood=tm[0];M.hour=tm[1];}if(o.wx&&/туман|облач|дожд|снег/i.test(o.wx))M.mood=/дожд|снег/i.test(o.wx)?'overcast':'cloudy';
  // сцена для поиска места (та же функция высоты, что в полёте; сид — как в fwBuild)
  const S0=Object.assign({key:M.place,seed:hashStr('fw|'+M.place+'|'+(G.y||0))%100000},T);if(S0.river)S0.river=Object.assign({A:600,L:2800},S0.river);
  // цель бомбёжки — своего вида
  if(m.k==='bomb'&&M.tg){const st=M.objs.find(x=>x.k==='station');let k=o.tgt||'station';if(k==='city')k='factory';
    let [tx,tz]=[M.tg.x,M.tg.z];if(k==='bridge'||k==='dam'){M.th80.river=Object.assign({},T.river||{w:260,name:'река'},{z:tz,A:40,L:9000});}
    else if(k==='ship'||k==='fleet'||k==='port'||k==='airbase'||k==='factory'||k==='radar'||k==='column'){[tx,tz]=sky80Spot(T,S0,k==='port'?'x':k,tx,tz);}
    if(k==='port'){// порт — у воды: сдвиг к берегу
      for(let d=0;d<4000;d+=200)if(fwHth(S0,tx,tz-d)<-2){tz=tz-d+260;break;}}
    if(st){Object.assign(st,{k,x:tx,z:tz,a:k==='bridge'||k==='dam'?Math.PI/2:0,len:k==='dam'?900:k==='bridge'?(T.river?T.river.w:260)+260:undefined,n:4,sea:k==='ship'||k==='fleet'?1:undefined});
      if(k==='ship'){st.len=200;st.smoke=1;}}
    M.tg.x=tx;M.tg.z=tz;M.objs.filter(x=>x.k==='aa').forEach((a,i)=>{a.x=tx+[400,-450,60][i%3];a.z=tz+[200,-250,-420][i%3];if(fwHth(S0,a.x,a.z)<0)a.sea=1;});
    const nm=SKY80_TGT[o.tgt||'station'];M.hitTxt=`Попадание: ${nm}!`;
    M.goalT=()=>M.tg.hit?`Попаданий: ${M.tg.hit}. Домой — ${W.back}!`:`Цель — ${nm}${(o.tgt==='bridge'||o.tgt==='dam')&&M.th80.river&&M.th80.river.name&&M.th80.river.name!=='река'?' на реке '+M.th80.river.name:''}, ${Math.round(Math.hypot(tx,tz)/100)/10} км от базы. Бомбы: ${M.bombsLeft}. Сбрасывайте над целью (кнопка «Бомбы»).`;
    M.tgt=()=>M.tg.hit?null:[M.tg.x,undefined,M.tg.z,nm];}
  // остальные задания — те же, только слова по месту
  else if(M.goalT){const g0=M.goalT;M.goalT=()=>sky80Fix(g0(),W).replace(/\s*\([\d.,]+ км к северу\)/,'');}
  if(M.quitText){const q0=M.quitText;M.quitText=()=>sky80Fix(q0(),W);}
  const fin0=M.fin;M.fin=(t,txt,res,cls)=>{if(res&&res.txt)res.txt=sky80Fix(res.txt,W);return fin0(t,sky80Fix(txt,W),res,cls);};
  // база: авианосец — у начала координат в море; вылет — с катапульты
  if(o.base==='carrier'){if(!T.ocean)M.th80.sea={a:-Math.PI/2,off:-1500};M.carrier={x:0,z:0,a:0,len:o.th==='falklands'||o.id[0]==='f'?200:260,w:32,deck:16};M.objs.push({k:'carrier',...M.carrier,sea:1});
    M.start={x:0,z:-90,hdg:0,air:{h:70,v:null,thr:0.95}};const i0=M.init;M.init=()=>{if(i0)i0();const a=FL.me;if(a&&!M.cat80){M.cat80=1;a.p[1]=M.carrier.deck+48;a.p0[1]=a.p[1];}};
    const s0=M.step;M.step=()=>{const a=FL.me,c=M.carrier;if(a&&!a.crash&&M.flew&&!M.over){const dx=a.p[0]-c.x,dz=a.p[2]-c.z,above=a.p[1]-c.deck,V=Math.hypot(a.v[0],a.v[1],a.v[2]);
        if(Math.abs(dx)<c.w*0.5&&Math.abs(dz)<c.len*0.5&&above>0&&above<14&&V<a.Vs*1.7){if(M.obj){M.done(true);return;}if(!M.toldDeck){M.toldDeck=1;flToast('Над палубой. Сначала задание — потом посадка.','');}}}
      if(a&&!a.gnd&&a.p[1]>30)M.flew=1;return s0();};
    M.canLand=()=>{const a=FL.me;return M.flew&&!a.gnd&&M.obj&&Math.hypot(a.p[0],a.p[2])<6000;};}
  // остров: аэродром — сам остров (поле выравнивается в сцене); ничего не меняется
  M.about80=T.about;}
