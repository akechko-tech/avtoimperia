/* ================= 0.83: СВОИ УЗЛЫ ПОСЛЕ 1930 ГОДА (ТЗ 83.18, 83.31 пп. 5–7) =================
   Было: потолок черт из двадцатых годов, приёмы кончаются 1923 годом, «Дешевле» рискует как новинка и дешевеет без дна.
   Стало: потолок — по году; приёмы по эпохам до 1999-го, у каждого свой год; риск — от того, что меняют; на кнопке цели — то, что выйдет.
   Годы: сверены по источникам — усилитель тормозов 1928 (Pierce-Arrow), торсионы 1934 (Citroën), вискоза 1938, нейлон и бескамерная 1947, стеклопояс 1967,
   турбонаддув 1962 (Oldsmobile), Motronic 1979 (BMW), фазы 1980 (Alfa Romeo), коробка с компьютером 1981 (Toyota), амортизаторы 1983 (Toyota), ABS 1978;
   остальные — общеизвестные, отдельно не сверялись. Числа действия — оценка игры. */
OWN_TECH.push(
  {id:'hylift',n:'Гидравлические толкатели клапанов',cat:['e'],a:'eng',xp:25,eff:{rel:1.02,c:1.05},d:'надёжность +2 %, дороже на 5 %',h:'Cadillac V-16 (1930): клапаны не стучат и не требуют регулировки.',yh:1930,car:1},
  {id:'mfi',n:'Впрыск топлива насосом',cat:['e'],a:'eng',xp:45,eff:{hp:1.12,fuel:0.95,c:1.3},d:'мощность +12 %, расход −5 %, дороже на 30 %',h:'Из авиации: Mercedes-Benz 300 SL (1954).',yh:1954,car:1},
  {id:'thin',n:'Тонкостенное литьё блока',cat:['e'],a:'mass',xp:35,eff:{kg:0.88,c:0.97},d:'легче на 12 %, чуть дешевле',h:'Ford освоил тонкостенные чугунные блоки около 1960 года.',yh:1960,car:1},
  {id:'diecast',n:'Лёгкий блок из алюминия большой серии',cat:['e'],a:'alloy',xp:40,eff:{kg:0.78,c:1.14},d:'легче на 22 %, дороже на 14 %',h:'Buick 215 (1961) — алюминиевый V8 на поток.',yh:1961,car:1},
  {id:'turbo',n:'Турбонаддув',cat:['e'],a:'eng',xp:50,eff:{hp:1.3,fuel:1.12,rel:0.96,c:1.25,cx:1.08},d:'мощность +30 %, расход +12 %, капризнее, дороже на четверть',h:'Oldsmobile Jetfire (1962) — турбина на выпускных газах, пришла с авиамоторов и дизелей.',yh:1962,car:1},
  {id:'belt',n:'Верхний распредвал с зубчатым ремнём',cat:['e'],a:'eng',xp:35,eff:{hp:1.08,rel:1.005,c:1.04},d:'мощность +8 %, дороже на 4 %',h:'Glas 1004 (1962): ремень вместо цепи — тихо и дёшево.',yh:1962,car:1},
  {id:'eign',n:'Электронное зажигание',cat:['e'],a:'eng',xp:35,eff:{rel:1.015,fuel:0.97,c:1.03},d:'поломок меньше, расход −3 %',h:'Chrysler поставил электронное зажигание на всю гамму в начале 1970-х.',yh:1972},
  {id:'v16',n:'Четыре клапана на цилиндр',cat:['e'],a:'eng',xp:45,eff:{hp:1.15,fuel:0.98,c:1.15},d:'мощность +15 %, дороже на 15 %',h:'Из гонок: Triumph Dolomite Sprint (1973) — один из первых серийных.',yh:1973},
  {id:'ecu',n:'Компьютер управления мотором',cat:['e'],a:'eng',xp:50,eff:{hp:1.04,fuel:0.9,c:1.1},d:'расход −10 %, мощность +4 %, дороже на 10 %',h:'Bosch Motronic на BMW 732i (1979): впрыск и зажигание — в одном блоке.',yh:1979},
  {id:'vvt',n:'Изменяемые фазы газораспределения',cat:['e'],a:'eng',xp:55,eff:{hp:1.09,fuel:0.95,c:1.1},d:'мощность +9 %, расход −5 %, дороже на 10 %',h:'Alfa Romeo Spider (1980) — первый серийный.',yh:1980},
  {id:'gdi',n:'Прямой впрыск бензина',cat:['e'],a:'eng',xp:60,eff:{fuel:0.9,hp:1.05,c:1.12},d:'расход −10 %, мощность +5 %, дороже на 12 %',h:'Mitsubishi GDI (1996).',yh:1996,car:1},
  {id:'sync',n:'Синхронизаторы',cat:['g'],a:'eng',xp:25,eff:{ease:1.2,relK:1.005,c:1.1},d:'переключать легче на пятую часть, дороже на 10 %',h:'Cadillac и LaSalle (1928).',yh:1928,car:1},
  {id:'odrive',n:'Повышающая передача',cat:['g'],a:'eng',xp:30,eff:{eff:1.012,relK:1.005,c:1.12},d:'на шоссе мотор крутится тише: потерь меньше, дороже на 12 %',h:'Chrysler Airflow (1934).',yh:1934,car:1},
  {id:'lockup',n:'Блокировка гидротрансформатора',cat:['g'],a:'eng',xp:40,eff:{eff:1.02,c:1.06},d:'потерь заметно меньше, дороже на 6 %',h:'Chrysler (1978) — ответ на нефтяной кризис.',yh:1978,car:1},
  {id:'egear',n:'Коробка с компьютером',cat:['g'],a:'eng',xp:50,eff:{eff:1.012,ease:1.08,relK:1.005,c:1.12},d:'точнее переключения, потерь меньше, дороже на 12 %',h:'Toyota ECT (1981).',yh:1981,car:1},
  {id:'torsion',n:'Торсионная подвеска',cat:['c'],a:'susp',xp:25,eff:{ride:1.08,kg:0.97,c:1.1},d:'ход мягче на 8 %, дороже на 10 %',h:'Citroën Traction Avant (1934).',yh:1934,car:1},
  {id:'gasdamp',n:'Газовые амортизаторы',cat:['c'],a:'susp',xp:35,eff:{ride:1.07,c:1.06},d:'ход мягче на 7 %, дороже на 6 %',h:'Однотрубный амортизатор с газом под давлением — Bilstein для Mercedes-Benz, конец 1950-х.',yh:1957,car:1},
  {id:'hsla',n:'Высокопрочная сталь',cat:['c','b'],a:'alloy',xp:40,eff:{kg:0.9,max:1.05,c:1.05},d:'легче на 10 %, дороже на 5 %',h:'После нефтяного кризиса, середина 1970-х: тоньше лист при той же прочности.',yh:1975,car:1},
  {id:'multil',n:'Многорычажная задняя подвеска',cat:['c'],a:'susp',xp:50,eff:{ride:1.1,c:1.14},d:'ход мягче на 10 %, дороже на 14 %',h:'Mercedes-Benz 190 (1982).',yh:1982,car:1},
  {id:'edamp',n:'Электронные амортизаторы',cat:['c'],a:'susp',xp:55,eff:{ride:1.08,c:1.18},d:'ход мягче на 8 %, дороже на 18 %',h:'Toyota TEMS на Soarer (1983).',yh:1983,car:1},
  {id:'alarm',n:'Алюминиевые рычаги',cat:['c'],a:'alloy',xp:55,eff:{kg:0.88,ride:1.03,c:1.18},d:'легче на 12 %, дороже на 18 %',h:'BMW 5-й серии (1995).',yh:1995,car:1},
  {id:'alpan',n:'Панели из алюминия',cat:['b'],a:'alloy',xp:35,eff:{kg:0.88,c:1.15},d:'легче на 12 %, дороже на 15 %',h:'Land Rover (1948): стали не хватало, а крылатый металл остался от войны.',yh:1948},
  {id:'quiet',n:'Шумоизоляция кузова',cat:['b'],a:'mass',xp:30,eff:{comf:1.08,kg:1.03,c:1.05},d:'в салоне тише и удобнее на 8 %, тяжелее на 3 %',h:'Мастики, войлок и резиновые опоры — обычное дело у дорогих машин 1950-х.',yh:1955},
  {id:'plast',n:'Пластиковые бамперы и детали',cat:['b'],a:'mass',xp:40,eff:{kg:0.95,cd:0.98,c:0.97},d:'легче на 5 %, чуть дешевле',h:'Renault 5 (1972).',yh:1972,car:1},
  {id:'tunnel',n:'Доводка в аэродинамической трубе',cat:['b'],a:'aero',xp:45,eff:{cd:0.86,c:1.05},d:'сопротивление воздуха −14 %, дороже на 5 %',h:'Audi 100 (1982): стёкла заподлицо, Cx 0,30.',yh:1982,car:1},
  {id:'servo',n:'Вакуумный усилитель тормозов',cat:['k'],a:'brake',xp:25,eff:{ease:1.22,c:1.12,kg:1.05},d:'педаль легче на пятую часть, дороже на 12 %',h:'Pierce-Arrow (1928): давит разрежение из мотора.',yh:1928,car:1},
  {id:'selfadj',n:'Саморегулируемые колодки',cat:['k'],a:'brake',xp:25,eff:{brk:1.03,c:1.04},d:'тормозит на 3 % сильнее, без подтяжки',h:'Studebaker, вторая половина 1940-х.',yh:1947,car:1},
  {id:'disc',n:'Дисковые тормоза',cat:['k'],a:'brake',xp:40,eff:{brk:1.12,ease:0.95,c:1.2,kg:0.95},d:'тормозит на 12 % сильнее, дороже на пятую часть',h:'Из гонок: Jaguar выиграл на дисках Ле-Ман 1953 года.',yh:1953,car:1},
  {id:'dual',n:'Два контура тормозов',cat:['k'],a:'brake',xp:30,eff:{brk:1.03,ease:1.03,c:1.05},d:'тормоза не пропадают целиком: +3 %, дороже на 5 %',h:'Cadillac (1962).',yh:1962,car:1},
  {id:'vent',n:'Вентилируемые диски',cat:['k'],a:'brake',xp:45,eff:{brk:1.06,c:1.1,kg:1.04},d:'не перегреваются: +6 %, дороже на 10 %',h:'Из гонок: Chevrolet Corvette (1965).',yh:1965,car:1},
  {id:'propor',n:'Распределитель усилия по осям',cat:['k'],a:'brake',xp:40,eff:{brk:1.04,c:1.04},d:'зад не срывается: +4 %, дороже на 4 %',h:'Клапан в контуре задних колёс — к началу 1970-х обычный у машин с дисками спереди.',yh:1970,car:1},
  {id:'abs',n:'Антиблокировочная система',cat:['k'],a:'brake',xp:55,eff:{brk:1.1,c:1.4,kg:1.12},d:'тормозит на 10 % сильнее, дороже на 40 %',h:'Bosch и Mercedes-Benz S (1978).',yh:1978,car:1,sp:'abs'},
  {id:'fourpot',n:'Суппорты с четырьмя поршнями',cat:['k'],a:'brake',xp:50,eff:{brk:1.05,c:1.1},d:'тормозит на 5 % сильнее, дороже на 10 %',h:'Из гонок: алюминиевые суппорты Brembo у Porsche, середина 1980-х.',yh:1986,car:1},
  {id:'brassist',n:'Помощник экстренного торможения',cat:['k'],a:'brake',xp:60,eff:{brk:1.04,ease:1.04,c:1.05},d:'дожимает педаль сам: +4 %, дороже на 5 %',h:'Mercedes-Benz (1996).',yh:1996,car:1},
  {id:'rayon',n:'Корд из вискозы',cat:['w'],a:'brake',xp:25,eff:{life:1.2,punct:0.9,c:1.04},d:'ресурс +20 %',h:'Goodyear (1938).',yh:1938},
  {id:'nylon',n:'Корд из нейлона',cat:['w'],a:'brake',xp:30,eff:{life:1.2,punct:0.75,c:1.06},d:'ресурс +20 %, проколов меньше на четверть',h:'Goodyear (1947): волокно авиационных шин.',yh:1947},
  {id:'tubeless',n:'Без камеры',cat:['w'],a:'brake',xp:30,eff:{punct:0.5,kg:0.95,c:1.04},d:'проколов вдвое меньше',h:'B. F. Goodrich (1947).',yh:1947,car:1},
  {id:'belted',n:'Пояс из стекловолокна',cat:['w'],a:'brake',xp:40,eff:{grip:1.04,life:1.25,c:1.08},d:'сцепление +4 %, ресурс +25 %, дороже на 8 %',h:'Goodyear Polyglas (1967).',yh:1967,car:1},
  {id:'silica',n:'Смесь с кремнезёмом',cat:['w'],a:'brake',xp:55,eff:{grip:1.04,wear:0.9,c:1.05},d:'сцепление +4 % и на мокром, износ −10 %',h:'Michelin (1992).',yh:1992,car:1});
const OWNTY83={gear:1915,tube:1914,dural:1919};
function techY83(t){return t.yh||OWNTY83[t.id]||1900;}
function techNew83(t){return techY83(t)>=1928;}
function partRoot83(k,x){const A=OWN_CAT[k]&&OWN_CAT[k].arr();let n=0;while(x&&x.own&&n++<30){const b=byId(A,x.base);if(!b||b===x)break;x=b;}return x;}
// приём уже вошёл в основу: узел каталога моложе приёма (у тормозов и шин — сразу, у остальных — через 12 лет, у приёмов до 1928 года — через 20)
function techStale83(t,k,x0){if(!x0)return false;const r=partRoot83(k,x0),y=(r&&r.y)||1895;return y>=techY83(t)+(techNew83(t)?(k==='k'?0:12):20);}
function techShow83(s,t,k,x0){const mo=!!(x0&&x0.moto);if(!t.cat.includes(k)||(mo&&t.car))return false;if(techNew83(t)&&techY83(t)>s.y+OWN_LIMIT)return false;return !techStale83(t,k,x0);}
function techWhy83(s,T2,k,x0){const t=T2.find(t=>techStale83(t,k,x0));if(t)return `Приём «${t.n.toLowerCase()}» в этом узле уже есть с завода`;const u=T2.find(t=>x0&&x0.moto&&t.car);return u?`Приём «${u.n.toLowerCase()}» — для машин`:'';}
/* потолок черт: прежний или лучшее у поставщиков этого года плюс 8 % — что больше */
const CAPK83={rel:'e',eff:'g',relK:'g',brk:'k',ease:null,grip:'w'},CAPTOP83={rel:0.99,eff:0.985,relK:1.06,ease:1.1};
function ownCap83(f,s,k,x0){const c0=OWN_CAP[f],y=s&&s.y||1930;if(y<1930)return c0;const ck=CAPK83[f]||k,A=OWN_CAT[ck]?OWN_CAT[ck].arr():[];let b=0;for(const z of A)if(!!z.moto===!!(x0&&x0.moto)&&(z.y||1895)<=y&&z[f]>b)b=z[f];return Math.max(c0,Math.min(CAPTOP83[f]||9,b*1.08));}
/* «Дешевле»: каждая следующая доводка той же цели даёт меньше; дно — 60 % цены лучшей покупной детали того же рода (узел, который уже дешевле, не дорожает) */
const CHEAPF83=0.6;
function cheapK83(x0){return 1/(1+(x0&&x0.own&&x0.chN83||0));}
function cheapFloor83(s,k,x0){const lk=y=>Math.max(0.5,1-0.025*Math.max(0,yf(s)-Math.max(1895,y))),f=OWN_MEAS[k][0][1],b=ownPeers(k,x0).filter(z=>!z.own&&(z.y||1895)<=s.y&&(!!z.awd===!!x0.awd)&&(!!z.diesel===!!x0.diesel)&&(!!z.heavy===!!x0.heavy)).reduce((a,z)=>!a||f(z)*Math.sqrt(1/z.c)>f(a)*Math.sqrt(1/a.c)?z:a,null);return b?b.c*lk(b.y)*CHEAPF83:0;}
/* риск — от того, что меняют: «Дешевле» и «Легче» у обкатанного узла обкатку не сбрасывают, новая мощность — отчасти, новый приём — как у новинки */
function ownMature83(s,x,x0,sp){const y0=x0.ym83||x0.y||1895,m=(sp.tech||[]).length?0:(sp.goal==='cheap'||sp.goal==='light')?1:0.6;if(m&&partMat(x0,s.y)>=0.8)x.ym83=m===1?Math.min(y0,s.y-4):s.y-2;else if(!m)delete x.ym83;else x.ym83=Math.max(y0,Math.min(s.y,x.y));x.refY83=s.y;}
{const f0=partMat;partMat=function(x,Y){return x&&x.ym83?clamp((Y-x.ym83+1)/5,0,1):f0(x,Y);};}
{const f0=partRisk;partRisk=function(x,Y){const r=f0(x,Y);return x&&x.ym83&&x.refY83!==undefined&&Y-x.refY83<2?Math.max(r,0.08):r;};}
// цена проекта растёт с числом шагов
{const f0=ownRdCost;ownRdCost=function(pj,s){const c=f0(pj,s),g=pj&&pj.sp&&pj.sp.gl;return g&&pj.kind==='own'?Math.max(50,Math.round(c*[0.8,0.8,1,1.2][g]/50)*50):c;};}
// на кнопке цели — то, что выйдет при выбранном числе шагов; закрытая цель — с причиной и годом
const GOALF83={hp:['мощность',1],rel:['надёжность',1],fuel:['расход',-1],eff:['КПД',1],relK:['надёжность',1],max:['держит',1],ride:['ход мягче',1],grip:['сцепление',1],life:['ресурс',1],brk:['сила',1],ease:['лёгкость',1],cd:['сопротивление',-1],comf:['удобство',1],kg:['вес',-1]};
function goalNow83(s,d,g){try{const P=ownPreview(s,{...d,goal:g,tech:[]});if(!P)return {t:'',off:true};const k=d.k,E=OWN_GOAL[g].eff[k]||{},pc=v=>(v>0?'+':'−')+Math.abs(v*100).toFixed(Math.abs(v)<0.1?1:0).replace('.0','').replace('.',',')+' %',L=[];
    if(g==='cheap'){const a=partCost(P.x0,s),b=partCost(P.x,s),v=b/a-1;return v<-0.005?{t:`цена ${pc(v)}`}:{t:'дешевле уже некуда',off:!(d.tech||[]).length};}
    for(const f in E){if(f==='c'||P.x0[f]==null||!GOALF83[f])continue;const v=P.x[f]/P.x0[f]-1;if(Math.abs(v)>=0.002)L.push([f,v]);}
    const good=L.filter(([f,v])=>v*GOALF83[f][1]>0);if(good.length)return {t:L.slice(0,2).map(([f,v])=>GOALF83[f][0]+' '+pc(v)).join(', ')};
    const mf=Object.keys(E).find(f=>f!=='c'&&f!=='kg'&&OWN_CAP[f]!==undefined);let y=null;if(mf){const A=OWN_CAT[CAPK83[mf]||k].arr();y=A.filter(z=>!z.own&&!!z.moto===!!P.x0.moto&&z[mf]>P.x0[mf]*0.93&&(z.y||0)>s.y).map(z=>z.y).sort((a,b)=>a-b)[0];}
    return {t:y?`предел эпохи · дальше — с ${y} года`:'предел эпохи',off:!(d.tech||[]).length};}catch(e){errQuiet(e);return {t:ownGoalDesc(g,d.k)};}}
// что это даёт фирме: узел стоит на нескольких моделях
function ownGain83(s,P,d){try{if(!P||!d.into)return '';const L=(s.models||[]).filter(m=>m.status==='prod'&&m[d.k]===d.base);if(!L.length)return '';const a=partCost(P.x0,s)-partCost(P.x,s),q=L.reduce((z,m)=>z+(m.lastMade||0),0)*12;if(!(Math.abs(a)>=1)||!q)return '';
    return `<p class="small ${a>0?'good':'muted'}" style="margin-top:6px">Узел на ${L.length} ${plural(L.length,'модели','моделях','моделях')}: ${a>0?'экономия':'дороже на'} ${money(Math.abs(a))} с машины × ${fmtN(q)} в год = ${money(Math.round(Math.abs(a)*q))} в год.</p>`;}catch(e){errQuiet(e);return '';}}
/* 83.31 п. 5: «Самая прибыльная» и «Передовая» для внедорожника — с полным приводом, пока он в каталоге есть */
{const f0=autoDesign;autoDesign=function(kind,s,base,opt){const d=f0.apply(this,arguments);try{if(d&&!isTruck(d)&&(kind==='suv'||kind==='suvp'||kind==='suvl')&&!(byId(CHASSIS,d.c)||{}).awd){const e=byId(ENGINES,d.e);let b=null;for(const x of partsFor('c',s,false,d)){if(!x.awd)continue;const m={...d,c:x.id};if(overpower(m))continue;const v=classScore(m,s,s.country)/Math.pow(unitCost(m,s),0.7);if(!b||v>b.v)b={v,c:x.id};}if(b&&e){d.c=b.c;if(d.price>0)d.price=Math.round(refPrice(d,s)/10)*10;}}}catch(e){errQuiet(e);}return d;};}
