/* ================= ИГРА ДО 2000 ГОДА, блок 2: ОСНАЩЕНИЕ И НОРМЫ 1960–2000 =================
   Оснащение — тем же порядком, что прежде (год появления и первая серийная машина). Нормы — новое: с названного года машину без
   нужного оснащения в стране продавать нельзя. В игру взяты только нормы, сверенные по источникам в этой сессии:
     • ремни: США — с 1968 модельного года (FMVSS 208), Британия — новые машины с 1 апреля 1967 года;
     • нейтрализатор: США — с 1975 модельного года (нормы Закона о чистом воздухе), Япония — нормы 1975 года,
       Европейское сообщество — с 1 января 1993 года (Евро-1);
     • CAFE (США): средний расход легковых машин марки — 18 миль на галлон в 1978 году, 27,5 в 1985-м, 26 в 1986–1988-м, 26,5 в 1989-м,
       27,5 с 1990-го; штраф — $5 за каждую десятую мили на галлон на каждую проданную машину (NHTSA, 49 CFR 531.5).
   Подушки безопасности в США с 1998 модельного года — по памяти (помечено в журнале). Нормы других стран не вводятся: не сверены. */
EQUIP.push(
  {id:'sb',name:'Ремни безопасности',y:1958,hist:[1959,'Volvo (трёхточечный ремень Нильса Болина)'],c:18,cx:0.02,u:{people:0.02,middle:0.03,lux:0.03,sport:0.03},need:{lux:1966,middle:1967,people:1968,sport:1967},
    note:'Volvo (1959): ремень через плечо и пояс, застёгивается одной рукой. Патент открыли для всех заводов.'},
  {id:'cn',name:'Кондиционер',y:1952,hist:[1953,'Chrysler (Airtemp)'],c:140,cx:0.06,u:{people:0.03,middle:0.07,lux:0.12},need:{lux:1966,middle:1982},req:'el',closed:1,
    note:'Chrysler Imperial 1953 года: холод в салоне в жару. К концу шестидесятых — в каждой второй американской машине.'},
  {id:'cc',name:'Круиз-контроль',y:1957,hist:[1958,'Chrysler Imperial (Auto-Pilot)'],c:45,cx:0.03,u:{middle:0.02,lux:0.05},
    note:'Chrysler (1958): машина сама держит заданную скорость на шоссе.'},
  {id:'hr',name:'Травмобезопасная рулевая колонка и подголовники',y:1966,hist:[1967,'General Motors'],c:25,cx:0.02,u:{people:0.01,middle:0.02,lux:0.03,sport:0.02},need:{lux:1969,middle:1969,people:1970},
    note:'1967 год: колонка складывается при ударе, подголовник бережёт шею.'},
  {id:'fi',name:'Электронный впрыск топлива',y:1966,hist:[1967,'Bosch D-Jetronic (Volkswagen 1600)'],c:120,cx:0.06,u:{people:0.02,middle:0.04,lux:0.06,sport:0.06},need:{lux:1982,middle:1988,people:1992},req:'el',
    note:'Bosch (1967): датчики и электронный блок отмеряют бензин точнее карбюратора — чище выхлоп, легче пуск.'},
  {id:'cs',name:'Кассетная магнитола',y:1967,hist:[1968,'Philips'],c:40,cx:0.02,u:{people:0.03,middle:0.05,lux:0.06,sport:0.04},need:{lux:1976,middle:1980},req:'rd',
    note:'Philips (1968): своя музыка в дороге — кассета в приборной панели.'},
  {id:'ab',name:'Подушка безопасности',y:1972,hist:[1973,'General Motors (Oldsmobile Toronado)'],c:180,cx:0.06,u:{people:0.03,middle:0.04,lux:0.05,sport:0.03},need:{lux:1990,middle:1993,people:1996},req:'sb',
    note:'Первые подушки для покупателя — на Oldsmobile Toronado 1973 года; массовыми их сделали восьмидесятые.'},
  {id:'cat',name:'Каталитический нейтрализатор',y:1973,hist:[1974,'General Motors'],c:90,cx:0.05,u:{people:0.005,middle:0.005,lux:0.005,sport:0.005},
    note:'С 1975 модельного года — на большинстве американских машин: платина дожигает угарный газ и несгоревшее топливо. Нужен бензин без свинца.'},
  {id:'lm',name:'Трёхкомпонентный нейтрализатор с лямбда-зондом',y:1975,hist:[1976,'Volvo и Bosch'],c:60,cx:0.04,u:{people:0.01,middle:0.015,lux:0.02,sport:0.015},need:{lux:1984,middle:1986,people:1988},req:'cat',
    note:'Volvo 240 для Калифорнии (1976): датчик кислорода держит смесь точно — нейтрализатор убирает сразу три яда и почти не отнимает мощность.'},
  {id:'cdp',name:'Проигрыватель компакт-дисков',y:1983,hist:[1984,'Pioneer'],c:90,cx:0.03,u:{middle:0.03,lux:0.05,sport:0.03},need:{lux:1994},req:'rd',
    note:'Pioneer (1984): первый автомобильный проигрыватель компакт-дисков.'},
  {id:'nv',name:'Спутниковая навигация',y:1989,hist:[1990,'Mazda (Eunos Cosmo)'],c:520,cx:0.08,u:{lux:0.05,middle:0.01},req:'el',
    note:'Япония, 1990 год: карта на экране и приёмник спутников — машина знает, где она.'});
EQUIP.forEach(e=>EQ_BY[e.id]=e);
/* ---------- нормы: без оснащения в стране не продать ---------- */
const NORMS=[
  {id:'belt',eq:'sb',n:'ремни безопасности',law:{us:[1968,'федеральный стандарт безопасности № 208'],uk:[1967.25,'правила о ремнях на новых машинах']}},
  {id:'cat',eq:'cat',n:'каталитический нейтрализатор',eng:1,law:{us:[1975,'нормы выхлопа 1975 года (Закон о чистом воздухе)'],jp:[1975.25,'японские нормы выхлопа 1975 года'],
    de:[1993,'нормы Евро-1'],fr:[1993,'нормы Евро-1'],it:[1993,'нормы Евро-1'],uk:[1993,'нормы Евро-1'],se:[1993,'нормы выхлопа, как в Евро-1']}},
  {id:'bag',eq:'ab',n:'подушки безопасности',law:{us:[1998,'федеральный стандарт: подушки водителю и пассажиру']}}];
function normLaw(N,c,t){const L=N.law[c];return L&&t>=L[0]?L:null;}
// чего не хватает модели, чтобы её можно было продавать в стране c
function normLack(md,c,s){if(!md||isTruck(md)||isMoto(md)||md.ai||md.ref)return [];const t=yf(s),out=[];
  for(const N of NORMS){if(!normLaw(N,c,t))continue;if(N.eng){const e=byId(ENGINES,md.e);if(e&&(e.clean||e.diesel))continue;}if(!eqHas(md,N.eq))out.push(N);}return out;}
function normBlock(md,c,s){return yf(s)>=1961&&normLack(md,c,s).length>0;}
function normLine(md,s){if(!(md.status==='prod'||md.status==='dev'))return '';const cs=Object.keys(COUNTRIES).filter(c=>c===s.country||dealerCount(s,c)>0),L=[];
  cs.forEach(c=>{const k=normLack(md,c,s);if(k.length)L.push(`${COUNTRIES[c].name}: ${k.map(N=>N.n).join(', ')}`);});if(!L.length)return '';
  const P=normPlan(s,md);return `<p class="small bad" style="margin:4px 0">⛔ Не по нормам, продавать нельзя — ${L.join('; ')}.${P?` <button class="btn sm" data-act="normFit" data-id="${md.id}" ${noPay(s,P.cost)?'disabled':''} ${crAttr(s,P.cost)}>Поставить · ${money(P.cost)}</button>`:' Оснащение ещё не разработано — закажите его в КБ.'}</p>`;}
// что поставить на модель, чтобы она прошла все нормы стран, где вы продаёте
function normPlan(s,md){const cs=Object.keys(COUNTRIES).filter(c=>c===s.country||dealerCount(s,c)>0),L=eqOf(md).slice(),n0=L.length;
  const add=id=>{const e=EQ_BY[id];if(!e||L.includes(id))return;if(e.req)add(e.req);if(eqAvail(s,id))L.push(id);};
  cs.forEach(c=>normLack(md,c,s).forEach(N=>add(N.eq)));if(L.length===n0)return null;
  return {L,cost:Math.max(Math.round(200*cpi(s)/10)*10,Math.round((typeof devCost==='function'?devCost(md,s):0)/8/100)*100)};}
function normFitOne(s,md){const P=normPlan(s,md);if(!P||noPay(s,P.cost))return false;s.cash-=P.cost;md.eq=P.L;if(md.status==='prod')md.ramp=Math.max(md.ramp||0,1);addLog(`«${md.name}»: поставлено оснащение по нормам (${money(P.cost)}).`,'good');return true;}
// за год до нормы и в день её прихода — событие с выбором (решает игрок; помощник делает сам, если ему поручено)
/* 0.80 (6.13, 8.43): оснащение по нормам не ставится в долг без спроса. Помощник (by='auto') платит только своими деньгами сверх
   запаса на два месяца расходов; игрок (выбор в событии) — кассой и свободной ссудой. На что денег не хватило — остаётся игроку.
   Раньше помощник «Хёндэ» в мае 1969 года поставил ремни на одну модель за $5 975 100 при кассе $177 543 — и партия кончилась. */
function normFitAll(s,N,by){let n=0,cost=0,skip=0;const auto=by==='auto',keep=auto?Math.max(3000*cpi(s),(typeof regOut80==='function'?regOut80(s.last):0)*2):0;
  s.models.filter(m=>m.status==='prod'||m.status==='dev').forEach(md=>{if(isTruck(md)||isMoto(md)||eqHas(md,N.eq))return;
    if(N.eng){const e=byId(ENGINES,md.e);if(e&&(e.clean||e.diesel))return;}
    if(!eqAvail(s,N.eq))return;const L=eqOf(md).slice();const add=id=>{const e=EQ_BY[id];if(!e||L.includes(id))return;if(e.req)add(e.req);if(eqAvail(s,id))L.push(id);};add(N.eq);
    const c=Math.max(Math.round(200*cpi(s)/10)*10,Math.round((typeof devCost==='function'?devCost(md,s):0)/8/100)*100);
    if(by!=='free'&&(auto?s.cash-cost-c<keep:noPay(s,cost+c))){skip++;return;}
    md.eq=L;if(md.status==='prod')md.ramp=Math.max(md.ramp||0,1);n++;cost+=c;});
  if(n){s.cash-=cost;addLog(`Нормы: ${N.n} поставлены на ${n} ${plural(n,'модель','модели','моделей')} (${money(cost)}).`,'good');}
  if(skip&&mi(s)-((s.normSaid||{})[N.id]??-99)>=6){(s.normSaid=s.normSaid||{})[N.id]=mi(s);addLog(`Нормы: ${N.n} — на ${skip} ${plural(skip,'модель','модели','моделей')} денег не хватило${auto?' (помощник в долг не ставит)':''}. Без этого оснащения машину в странах с нормой не продать: поставьте его на карточке модели, когда будут деньги.`,'bad');}
  s.normSkip=skip;return n;}
function normsMonth(s,r){if(s.y<1961||!s.models)return;const t=yf(s);s.norm=s.norm||{};
  for(const N of NORMS)for(const c in N.law){const L=N.law[c],here=c===s.country||dealerCount(s,c)>0;if(!here)continue;
    const lack=()=>s.models.filter(md=>(md.status==='prod'||md.status==='dev')&&!isTruck(md)&&!isMoto(md)&&!eqHas(md,N.eq)&&!(N.eng&&(byId(ENGINES,md.e)||{}).clean)&&!(N.eng&&(byId(ENGINES,md.e)||{}).diesel));
    for(const [k,dt] of [['a',1],['b',0]]){const key=N.id+':'+c+':'+k;if(s.norm[key]||t<L[0]-dt-1e-6||t>L[0]+(dt?0:1.5))continue;s.norm[key]=1;const M=lack();if(!M.length)continue;
      const can=eqAvail(s,N.eq),when=dt?'Через год':'С этого месяца',auto=s.helper&&s.helper.on&&!s.helper.noEq;
      if(auto&&can){normFitAll(s,N,'auto');if(!s.normSkip)continue;}   /* 0.80: если помощнику не хватило своих денег — решает игрок, событием ниже */
      s.pending.push({kicker:'Нормы',title:`${COUNTRIES[c].name}: ${N.n} — обязательны`,text:`${when} в силе ${L[1]}: легковую машину без этого оснащения в стране не продать. ${plural(M.length,'Не готова','Не готовы','Не готовы')} ${M.length} ${plural(M.length,'модель','модели','моделей')}: ${M.slice(0,4).map(m=>'«'+m.name+'»').join(', ')}${M.length>4?' и другие':''}.${can?'':' Оснащение ещё не разработано — закажите его в КБ.'}`,
        choices:can?[['Поставить на все модели','norm:fit:'+N.id],['Решу сам','norm:skip']]:[['Понятно','norm:skip']]});}}
  // 0.71: помощник держит гамму в нормах всегда — и новую модель, и партию, начатую уже после закона (окно события давно прошло)
  if(s.helper&&s.helper.on&&!s.helper.noEq)for(const N of NORMS){let need=false;for(const c in N.law){if(!(c===s.country||dealerCount(s,c)>0)||!normLaw(N,c,t))continue;need=true;break;}
    if(need&&eqAvail(s,N.eq))normFitAll(s,N,'auto');}
  // CAFE: счёт по продажам в США за год, штраф — в январе
  if(s.y>=1978){s.cafe=s.cafe||{y:s.y,n:0,gal:0};const C=s.cafe;if(C.y!==s.y){if(C.n>0)cafeBill(s,C);s.cafe={y:s.y,n:0,gal:0};}
    const here=s.country==='us'||dealerCount(s,'us')>0;if(here)s.models.forEach(md=>{const so=(md.status==='prod'||md.status==='sale')&&md.soldBy&&md.soldBy.us;/* 0.83 (83.42): снятые модели не продаются */if(!so||isTruck(md)||isMoto(md))return;s.cafe.n+=so;s.cafe.gal+=so/carMpg(md,s.y);});}}
const CAFE_STD={1978:18,1979:19,1980:20,1981:22,1982:24,1983:26,1984:27,1985:27.5,1986:26,1987:26,1988:26,1989:26.5,1990:27.5};
function cafeStd(y){return y<1978?0:CAFE_STD[Math.min(1990,y)];}
// расход модели, литры на 100 км: 3,5 + 7 × «расход» игры (оценка: Volkswagen Golf 1974 года — 6,6 л, Ford Taurus — 11 л, Chevrolet Impala 1965 года — 17 л)
function carL100(md,y){return 3.5+7*charOf(md,y).fuel;}
function carMpg(md,y){return 235.2/carL100(md,y);}
function cafeBill(s,C){return cafeBill83(s,C);}
function cafeBill82(s,C){const std=cafeStd(C.y),mpg=C.n/C.gal;if(!std||mpg>=std-0.05)return;const fine=Math.round(5*Math.round((std-mpg)*10)*C.n);if(fine<=0)return;s.cash-=fine;
  s.pending.push({kicker:'Нормы США',title:`Штраф за расход топлива: ${money(fine)}`,text:`Средний расход ваших легковых машин, проданных в США в ${C.y} году, — ${mpg.toFixed(1).replace('.',',')} мили на галлон при норме ${String(std).replace('.',',')} (${(235.2/mpg).toFixed(1).replace('.',',')} л на 100 км при норме ${(235.2/std).toFixed(1).replace('.',',')}). Штраф — $5 за каждую десятую мили на каждую из ${fmtN(C.n)} ${word82(C.n,'машин','g')}. Экономичные модели в гамме поднимают среднее.`,choices:[['Понятно','norm:skip']]});}
function normEvent(s,key){const m=/^norm:fit:(\w+)$/.exec(key);if(m){const N=NORMS.find(x=>x.id===m[1]);if(N)normFitAll(s,N);}}

// 0.71: партия, начатая после закона (свой герой 1973 или 1985 года, герои шестидесятых), — стартовая модель уже по нормам своей страны:
// без этого машина 1973 года в США не продавалась вовсе (ремни обязательны с 1968-го), и фирма разорялась за десять месяцев.
function normFree(s,md){if(!md||isTruck(md)||isMoto(md))return 0;const L=eqOf(md).slice(),n0=L.length;
  const add=id=>{const e=EQ_BY[id];if(!e||L.includes(id))return;if(e.req)add(e.req);if(eqAvail(s,id))L.push(id);};
  Object.keys(COUNTRIES).filter(c=>c===s.country||dealerCount(s,c)>0).forEach(c=>normLack(md,c,s).forEach(N=>add(N.eq)));
  if(L.length>n0){md.eq=L;return L.length-n0;}return 0;}
{const ng0=newGame;newGame=function(){const r=ng0.apply(this,arguments);try{if(G&&G.y>=1961&&G.models)G.models.forEach(md=>normFree(G,md));}catch(e){console.warn('normStart',e);}return r;};}
