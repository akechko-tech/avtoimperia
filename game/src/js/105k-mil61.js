/* 0.61: работа и закупки новой военной техники (01g-mil61.js). Числа закупок — оценка игры: в мирное время — десятки машин
   в месяц на рынок страны, в войну — множитель, как у среднего танка. */
Object.assign(TRUCK_USE,{
  apc:{n:'Мотопехота',who:'армия',m:'x',d:40,bp:1.0,grp:'mil',kinds:['apc','ifv'],kind:'apc',un:'день службы',own:1,crew:2,sc:{vT:0.5,mtbf:0.8,hp:0.3}},
  spg:{n:'Самоходная артиллерия',who:'армия',m:'x',d:15,bp:0.8,grp:'mil',kinds:['spg'],kind:'spg',un:'день службы',own:1,crew:4,sc:{vT:0.3,mtbf:0.8,hp:0.5}},
  htank:{n:'Тяжёлые танковые полки',who:'армия',m:'x',d:12,bp:0.8,grp:'mil',kinds:['htank'],kind:'htank',un:'день службы',own:1,crew:5,sc:{vT:0.3,mtbf:0.8,hp:0.7}}});
TUSE.push('apc','spg','htank');
Object.assign(ARMY_BUY,{apc:{1938:0,1939:20,1946:25,1960:40},spg:{1939:0,1940:8,1946:5,1960:6},htank:{1941:0,1942:4,1946:5,1960:8}});
Object.assign(ARMY_WAR,{apc:150,spg:200,htank:120});
Object.assign(CHAR_W,{apc:{perf:0.3,rel:0.48,comf:0.02,ease:0.08,safe:0.1,econ:0.02,cap:0},spg:{perf:0.34,rel:0.5,comf:0,ease:0.06,safe:0.1,econ:0,cap:0},htank:{perf:0.4,rel:0.46,comf:0,ease:0.04,safe:0.1,econ:0,cap:0},ifv:{perf:0.34,rel:0.46,comf:0.02,ease:0.06,safe:0.12,econ:0,cap:0}});
