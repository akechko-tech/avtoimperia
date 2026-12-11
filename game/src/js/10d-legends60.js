/* ================= 0.60, этап 11: легенды новых героев и легенды 1930–1960 годов ================= */
// Как легенды 0.22 (10c-legends.js): модель открывается, когда у вас есть все её детали (по годам или прототипами КБ).
// Детали — ближайшие из каталога игры (01-data.js, 01d-tech60.js): в каталоге нет двенадцати цилиндров, поэтому у Packard
// легенды — «Сто двадцатый» и «Клиппер», а не «Твин Сикс». Годы и черты — по статьям Википедии, названным в поле wiki.
const LEGENDS60={
  packard:[
    {id:'pk_120',name:'Сто двадцатый',y:1935,kind:'middle',d:{e:'e8',g:'g7',c:'c14',k:'k4',b:'b4',w:'w8'},rep:4,wiki:'Packard One-Twenty',fx:{appeal:1.22,cost:0.92,ch:{comf:1.08}},
     t:'Packard One-Twenty (1935): рядная «восьмёрка» и имя марки люкса — за тысячу долларов. Продажи Packard в депрессию растут в разы.'},
    {id:'pk_clipper',name:'Клиппер',y:1941,kind:'lux',d:{e:'e8',g:'g7',c:'c14',k:'k4',b:'b30',w:'w8'},rep:5,wiki:'Packard Clipper',fx:{appeal:1.2,ch:{comf:1.1,perf:1.05}},
     t:'Packard Clipper (1941): обтекаемый кузов, крылья заодно с боками — так будут выглядеть машины после войны.'}],
  leland:[
    {id:'cad_v16',name:'V-16',y:1930,kind:'lux',d:{e:'e15',g:'g7',c:'c15',k:'k6',b:'b11',w:'w8'},rep:6,wiki:'Cadillac V-16',fx:{appeal:1.25,ch:{comf:1.15,perf:1.1}},
     t:'Cadillac V-16 (1930): шестнадцать цилиндров Оуэна Накера — тише часов и сильнее всех. Машина президентов и кинозвёзд.'},
    {id:'cad_dv',name:'Купе де Вилль',y:1949,kind:'lux',d:{e:'e24',g:'g8',c:'c14',k:'k4',b:'b33',w:'w8'},rep:4,wiki:'Cadillac Coupe de Ville',fx:{appeal:1.2,ch:{comf:1.1,perf:1.06}},
     t:'Cadillac Coupe de Ville (1949): новый V8 с верхними клапанами, «Гидраматик» и кузов-хардтоп без средней стойки.'}],
  dodge:[
    {id:'dg_30',name:'Модель 30',y:1914,kind:'middle',d:{e:'e14',g:'g6',c:'c4',k:'k3',b:'b3',w:'w6'},rep:4,wiki:'Dodge Brothers',fx:{appeal:1.2,cost:0.92,ch:{rel:1.12}},
     t:'Dodge Model 30 (1914): кузов из стали вместо дерева, электрика на двенадцать вольт. Прочнее любой машины своей цены.'},
    {id:'dg_pw',name:'Пауэр Вэгон',y:1946,kind:'truck',d:{e:'e12',g:'g6',c:'c10',k:'k4',b:'b7',w:'w7'},rep:3,wiki:'Dodge Power Wagon',fx:{appeal:1.2,ch:{rel:1.1,ease:1.06}},
     t:'Dodge Power Wagon (1946): армейский полноприводный грузовик с лебёдкой — для ферм, лесов и стройки.'}],
  nash:[
    {id:'ns_600',name:'Нэш 600',y:1941,kind:'middle',d:{e:'e12',g:'g7',c:'c8',k:'k4',b:'b4',w:'w8'},rep:4,wiki:'Nash 600',fx:{appeal:1.18,cost:0.92,ch:{econ:1.1,comf:1.06}},
     t:'Nash 600 (1941): первая массовая американская машина с несущим кузовом, шестьсот миль на одном баке.'},
    {id:'ns_rambler',name:'Рамблер',y:1950,kind:'people',d:{e:'e12',g:'g7',c:'c8',k:'k4',b:'b34',w:'w8'},rep:4,wiki:'Nash Rambler',fx:{appeal:1.22,cost:0.92,ch:{econ:1.1,ease:1.06}},
     t:'Nash Rambler (1950): небольшая богато оснащённая машина. К концу пятидесятых «Рамблер» — третья марка Америки.'}],
  chrysler:[
    {id:'ch_six',name:'Шесть',y:1924,kind:'middle',d:{e:'e12',g:'g6',c:'c5',k:'k4',b:'b4',w:'w8'},rep:5,wiki:'Chrysler',fx:{appeal:1.22,ch:{perf:1.1,comf:1.06}},
     t:'Chrysler Six (1924): высокое сжатие и гидравлические тормоза на всех колёсах — тридцать с лишним тысяч машин в первый год.'},
    {id:'ch_airflow',name:'Эйрфлоу',y:1934,kind:'middle',d:{e:'e8',g:'g7',c:'c8',k:'k4',b:'b30',w:'w8'},rep:3,wiki:'Chrysler Airflow',fx:{appeal:1.05,ch:{comf:1.14,perf:1.05}},
     t:'Chrysler Airflow (1934): обтекаемый кузов из аэродинамической трубы, пассажиры между осями. Ездить мягче всех, но публика к ней не готова.'}],
  opel:[
    {id:'op_laub',name:'Лягушка',y:1924,kind:'people',d:{e:'e11',g:'g6',c:'c4',k:'k2',b:'b1',w:'w7'},rep:4,wiki:'Opel 4 PS',fx:{appeal:1.22,cost:0.88,ch:{econ:1.1}},
     t:'Opel 4/12 PS «Лаубфрош» (1924): первая германская машина с конвейера.'},
    {id:'op_olympia',name:'Олимпия',y:1935,kind:'people',d:{e:'e11',g:'g7',c:'c8',k:'k4',b:'b4',w:'w8'},rep:4,wiki:'Opel Olympia',fx:{appeal:1.2,cost:0.9,ch:{econ:1.08,ease:1.06}},
     t:'Opel Olympia (1935): первая германская серийная машина с несущим кузовом — легче и дешевле в стали.'}],
  horch:[
    {id:'hr_8',name:'Восьмёрка',y:1927,kind:'lux',d:{e:'e8',g:'g5',c:'c5',k:'k6',b:'b11',w:'w8'},rep:5,wiki:'Horch 8',fx:{appeal:1.2,ch:{comf:1.12}},
     t:'Horch 8 (1927): первая германская рядная «восьмёрка» — машина для фабрикантов и генералов.'},
    {id:'hr_853',name:'853',y:1935,kind:'lux',d:{e:'e8',g:'g7',c:'c14',k:'k4',b:'b10',w:'w8'},rep:5,wiki:'Horch 853',fx:{appeal:1.2,ch:{comf:1.1,perf:1.06}},
     t:'Horch 853 (1935): длинный капот, независимая подвеска — один из самых красивых кабриолетов тридцатых.'}],
  austin:[
    {id:'au_seven',name:'Семёрка',y:1922,kind:'people',d:{e:'e11',g:'g6',c:'c4',k:'k3',b:'b1',w:'w6'},rep:5,wiki:'Austin 7',fx:{appeal:1.25,cost:0.88,ch:{econ:1.12,ease:1.1}},
     t:'Austin Seven (1922): маленькая машина, которая посадила за руль всю Британию и стала первым автомобилем BMW.'},
    {id:'au_a40',name:'A40 Девон',y:1947,kind:'people',d:{e:'e20',g:'g7',c:'c14',k:'k4',b:'b34',w:'w8'},rep:3,wiki:'Austin A40 Devon',fx:{appeal:1.18,cost:0.92,ch:{econ:1.08}},
     t:'Austin A40 Devon (1947): послевоенная машина на вывоз — её продавали в Америке и по всему Содружеству.'}],
  merosi:[
    {id:'al_rl',name:'RL',y:1922,kind:'sport',d:{e:'e7',g:'g6',c:'c5',k:'k3',b:'b10',w:'w5'},rep:5,wiki:'Alfa Romeo RL',fx:{appeal:1.18,race:1.06,ch:{perf:1.1}},
     t:'Alfa Romeo RL (1922): первая большая машина Мерози. На ней Уго Сивокки выиграл «Тарга Флорио» 1923 года — с четырёхлистником на капоте.'},
    {id:'al_158',name:'Альфетта',y:1938,kind:'sport',d:{e:'e8',g:'g7',c:'c14',k:'k4',b:'b10',w:'w5'},rep:6,wiki:'Alfa Romeo 158/159 Alfetta',fx:{appeal:1.15,race:1.12,ch:{perf:1.14}},
     t:'Alfa Romeo 158 «Альфетта» (1938): маленькая восьмицилиндровая гоночная машина — она выиграет первые два чемпионата мира.'}],
  citroen:[
    {id:'ci_a',name:'Тип A',y:1919,kind:'people',d:{e:'e9',g:'g6',c:'c4',k:'k2',b:'b3',w:'w7'},rep:4,wiki:'Citroën Type A',fx:{appeal:1.22,cost:0.88,ch:{ease:1.1}},
     t:'Citroën Type A (1919): первая европейская машина большой серии — продаётся готовой, с фарами, стартёром и запаской.'},
    {id:'ci_ta',name:'Траксьон Авант',y:1934,kind:'middle',d:{e:'e7',g:'g6',c:'c8',k:'k4',b:'b4',w:'w8'},rep:6,wiki:'Citroën Traction Avant',fx:{appeal:1.22,ch:{safe:1.12,comf:1.08}},
     t:'Citroën Traction Avant (1934): несущий кузов и передний привод — машина сидит низко и держит дорогу, как никакая другая.'},
    {id:'ci_2cv',name:'2CV',y:1948,kind:'people',d:{e:'e21',g:'g7',c:'c8',k:'k4',b:'b34',w:'w12'},rep:5,wiki:'Citroën 2CV',fx:{appeal:1.3,cost:0.82,ch:{econ:1.15,ease:1.1}},
     t:'Citroën 2CV (1948): «четыре колеса под зонтиком» — двухцилиндровая машина для крестьян, которую будут делать сорок лет.'},
    {id:'ci_ds',name:'DS',y:1955,kind:'lux',d:{e:'e20',g:'g7',c:'c12',k:'k7',b:'b32',w:'w12'},rep:6,wiki:'Citroën DS',fx:{appeal:1.22,ch:{comf:1.18,safe:1.1}},
     t:'Citroën DS (1955): гидропневматическая подвеска, дисковые тормоза. Двенадцать тысяч заказов за первый день.'}],
  erikson:[
    {id:'sv_diesel',name:'Дизель',y:1936,kind:'truck',d:{e:'e18',g:'g6',c:'c5',k:'k4',b:'b8',w:'w7'},rep:3,wiki:'Scania-Vabis',fx:{appeal:1.15,cost:0.94,ch:{econ:1.15,rel:1.06}},
     t:'Грузовик «Скания-Вабис» с дизелем (1936): дороже бензинового, зато возить на нём дешевле.'}],
  volvo:[
    {id:'vo_ov4',name:'ÖV4',y:1927,kind:'middle',d:{e:'e14',g:'g6',c:'c5',k:'k5',b:'b3',w:'w8'},rep:4,wiki:'Volvo ÖV 4',fx:{appeal:1.15,ch:{rel:1.1}},
     t:'Volvo ÖV4 «Якоб» (1927): открытая машина из шведской стали — с неё началась марка.'},
    {id:'vo_444',name:'PV444',y:1944,kind:'people',d:{e:'e20',g:'g7',c:'c8',k:'k4',b:'b34',w:'w8'},rep:5,wiki:'Volvo PV444',fx:{appeal:1.22,cost:0.9,ch:{safe:1.1,rel:1.08}},
     t:'Volvo PV444 (1944): маленькая машина с несущим кузовом по цене первого «Якоба». После войны — очередь на годы.'}],
  ledwinka:[
    {id:'ta_11',name:'Tatra 11',y:1923,kind:'people',d:{e:'e11',g:'g6',c:'c7',k:'k3',b:'b3',w:'w8'},rep:5,wiki:'Tatra 11',fx:{appeal:1.15,ch:{rel:1.12,ease:1.06}},
     t:'Tatra 11 (1923): центральная труба-«хребет» и качающиеся полуоси — держит любую дорогу.'},
    {id:'ta_87',name:'Tatra 87',y:1936,kind:'lux',d:{e:'e19',g:'g7',c:'c9',k:'k4',b:'b30',w:'w8'},rep:6,wiki:'Tatra 87',fx:{appeal:1.18,ch:{perf:1.1,econ:1.1}},
     t:'Tatra 87 (1936): обтекаемая машина с мотором воздушного охлаждения сзади — быстрее и экономнее многих машин куда сильнее её.'}],
  hashimoto:[
    {id:'dt_datsun',name:'Датсун',y:1932,kind:'people',d:{e:'e11',g:'g6',c:'c5',k:'k5',b:'b9',w:'w8'},rep:4,wiki:'Datsun Type 11',fx:{appeal:1.2,cost:0.9,ch:{econ:1.12}},
     t:'«Датсун» (1932): маленькая машина «сын DAT» — с неё начнётся «Ниссан».'}],
  toyoda:[
    {id:'ty_aa',name:'Model AA',y:1936,kind:'middle',nostart:1/* в ноябре 1935 года первой была не она, а грузовик G1 */,d:{e:'e12',g:'g7',c:'c5',k:'k4',b:'b30',w:'w8'},rep:4,wiki:'Toyota AA',fx:{appeal:1.15,ch:{comf:1.06}},
     t:'Toyota Model AA (1936): первая легковая Toyota — обтекаемая, с шестицилиндровым мотором.'},
    {id:'ty_crown',name:'Тойопет Краун',y:1955,kind:'middle',d:{e:'e7',g:'g7',c:'c11',k:'k4',b:'b32',w:'w8'},rep:5,wiki:'Toyota Crown',fx:{appeal:1.2,ch:{comf:1.1,rel:1.08}},
     t:'Toyopet Crown (1955): первая легковая Toyota целиком своей конструкции, с мягкой подвеской для японских дорог.'}]};
// у прежних героев — легенды 1930–1960 годов
const LEGENDS60_OLD={
  ford:[{id:'ford_v8',name:'V8',y:1932,kind:'people',d:{e:'e16',g:'g7',c:'c5',k:'k5',b:'b9',w:'w8'},rep:5,wiki:'Ford Model 18',fx:{appeal:1.25,cost:0.9,ch:{perf:1.12}},
    t:'Ford V8 (1932): восемь цилиндров одним блоком за пятьсот долларов — сила дорогой машины для всех.'}],
  renault:[{id:'renault_4cv',name:'4CV',y:1946,kind:'people',d:{e:'e20',g:'g7',c:'c9',k:'k4',b:'b34',w:'w8'},rep:5,wiki:'Renault 4CV',fx:{appeal:1.28,cost:0.86,ch:{econ:1.12,ease:1.08}},
    t:'Renault 4CV (1946): маленький мотор сзади, четыре двери. Первая французская машина, которую сделают больше миллиона.'}],
  peugeot:[{id:'peugeot_203',name:'203',y:1948,kind:'middle',d:{e:'e20',g:'g7',c:'c14',k:'k4',b:'b32',w:'w8'},rep:4,wiki:'Peugeot 203',fx:{appeal:1.2,cost:0.92,ch:{rel:1.1}},
    t:'Peugeot 203 (1948): несущий кузов и полусферические камеры сгорания. Одна модель на всё — как у американцев.'}],
  agnelli:[{id:'fiat_topolino',name:'Тополино',y:1936,kind:'people',d:{e:'e17',g:'g7',c:'c5',k:'k4',b:'b31',w:'w8'},rep:5,wiki:'Fiat 500 "Topolino"',fx:{appeal:1.28,cost:0.85,ch:{econ:1.15,ease:1.08}},
    t:'Fiat 500 «Тополино» (1936): два места и крошечный мотор — одна из самых маленьких машин в мире.'},
    {id:'fiat_600',name:'600',y:1955,kind:'people',d:{e:'e20',g:'g7',c:'c9',k:'k4',b:'b34',w:'w8'},rep:5,wiki:'Fiat 600',fx:{appeal:1.28,cost:0.86,ch:{econ:1.12,ease:1.08}},
    t:'Fiat 600 (1955): мотор сзади, четыре места — Италия пересаживается с мотороллера в машину.'}],
  bugatti:[{id:'bug_57',name:'Тип 57',y:1934,kind:'lux',d:{e:'e8',g:'g7',c:'c14',k:'k4',b:'b30',w:'w5'},rep:6,wiki:'Bugatti Type 57',fx:{appeal:1.22,race:1.06,ch:{perf:1.12,comf:1.06}},
    t:'Bugatti Type 57 (1934): машина Жана Бугатти — обтекаемый «Танк» выиграет Ле-Ман 1937 и 1939 годов.'}],
  benz:[{id:'benz_300sl',name:'300 SL',y:1954,kind:'sport',d:{e:'e28',g:'g7',c:'c14',k:'k4',b:'b35',w:'w8'},rep:6,wiki:'Mercedes-Benz 300 SL',fx:{appeal:1.22,race:1.08,ch:{perf:1.15}},
    t:'Mercedes-Benz 300 SL (1954): двери «крыло чайки» и впрыск бензина — дорожная машина с гоночной трассы.'}]};
Object.assign(LEGENDS,LEGENDS60);for(const k in LEGENDS60_OLD)LEGENDS[k]=(LEGENDS[k]||[]).concat(LEGENDS60_OLD[k]);
Object.values(LEGENDS60).concat(Object.values(LEGENDS60_OLD)).flat().forEach(L=>{L.d.t=L.d.t||KIND_TRIM[L.kind];LEGEND_BY[L.id]=L;});
Object.assign(LEGEND_PAINT,{ci_2cv:'cream',ci_ds:'black',ci_ta:'black',ci_a:'green',op_laub:'green',au_seven:'blue',cad_v16:'black',al_rl:'red',al_158:'red',fiat_topolino:'cream',ford_v8:'black',renault_4cv:'cream',bug_57:'blue',benz_300sl:'white',vo_444:'black',ta_87:'black'});
// свой персонаж в новых странах этапа 6 — легенда «по мотивам» машины своей страны, как у прежних шести
const LEGENDS60_C={
  se:[{id:'c_pv',name:'Маленький седан',y:1944,kind:'people',d:{e:'e20',g:'g7',c:'c8',k:'k4',b:'b34',w:'w8'},rep:4,wiki:'Volvo PV444',fx:{appeal:1.2,cost:0.9,ch:{safe:1.08,rel:1.08}},t:'По мотивам Volvo PV444 (1944): маленький седан с несущим кузовом для шведских дорог.'}],
  jp:[{id:'c_dat',name:'Малолитражка',y:1932,kind:'people',d:{e:'e11',g:'g6',c:'c5',k:'k5',b:'b9',w:'w8'},rep:4,wiki:'Datsun Type 11',fx:{appeal:1.2,cost:0.9,ch:{econ:1.12}},t:'По мотивам «Датсуна» (1932): маленькая машина для японских улиц.'}],
  cz:[{id:'c_pop',name:'Популяр',y:1934,kind:'people',d:{e:'e11',g:'g6',c:'c7',k:'k4',b:'b4',w:'w8'},rep:4,wiki:'Škoda Popular',fx:{appeal:1.2,cost:0.9,ch:{econ:1.1,rel:1.06}},t:'По мотивам «Шкоды Популяр» (1934): маленькая дешёвая машина на хребтовой раме.'}]};
for(const c in LEGENDS60_C){LEGENDS_C[c]=(LEGENDS_C[c]||[]).concat(LEGENDS60_C[c]);LEGENDS60_C[c].forEach(L=>{L.d.t=L.d.t||KIND_TRIM[L.kind];LEGEND_BY[L.id]=L;});}
