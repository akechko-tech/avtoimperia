/* ================= ИГРА ДО 2000 ГОДА, блок 3: ЮЖНАЯ КОРЕЯ, КИТАЙ, ИНДИЯ — цены, зарплаты, марки =================
   Рынки (продажи по годам) — 03h-hist2000.js. Здесь — цена класса к американской, зарплата рабочего, сеть продавцов, марки соперников
   и мотоциклетные марки. Годы марок и моделей — общеизвестные вехи; доли и выпуск — ОЦЕНКА по памяти (в сессии не сверялись):
     Корея — Sibal (1955), Saenara (1962) → Shinjin (1965) → GM Korea (1972) → Saehan (1976) → Daewoo (1983); Hyundai (сборка Ford
       Cortina — ноябрь 1968-го, Pony — 1975); Kia (трёхколёсный грузовик K-360 — 1962, Brisa — 1974).
     Китай — Первый автозавод в Чанчуне (грузовик «Цзефан» — июль 1956 года), Shanghai (1958; Santana — 1985), Второй автозавод
       (1975), Beijing Jeep (1984), Tianjin Xiali (1986).
     Индия — Hindustan Motors (1942; Ambassador — 1958), Premier Automobiles (1944; Fiat 1100 — 1954), Standard (Мадрас, 1949),
       Mahindra (сборка Jeep — 1949), TELCO (грузовики с Daimler-Benz — 1954), Ashok Leyland (1955), Maruti (декабрь 1983 года). */
(function(){
  Object.assign(PREF_C,{kr:{people:1.6,middle:1.4,lux:1.25,sport:1.3,truck:1.35},cn:{people:1.7,middle:1.45,lux:1.25,sport:1.3,truck:1.45},in:{people:1.6,middle:1.4,lux:1.25,sport:1.3,truck:1.35}});
  // зарплата рабочего, $ в месяц (до 1960 года — оценка; дальше — доля от американской, см. ниже)
  Object.assign(WAGE,{kr:{1895:2,1913:4,1920:7,1929:8,1930:8,1938.5:9,1945.5:5,1950.5:6,1955.5:12,1960.5:18},
    cn:{1895:2,1913:3,1920:4,1929:5,1930:5,1937.5:5,1945.5:3,1949.5:4,1955.5:10,1960.5:13},
    in:{1895:3,1913:4,1920:6,1929:6,1930:6,1938.5:6,1945.5:9,1947.5:10,1955.5:16,1960.5:21}});
  const WREL={kr:{1960:0.042,1970:0.045,1975:0.05,1980:0.1,1985:0.09,1990:0.25,1995:0.42,1997:0.4,1998:0.28,2000:0.41},
    cn:{1960:0.03,1970:0.035,1978:0.025,1985:0.02,1990:0.018,1995:0.025,2000:0.033},in:{1960:0.05,1970:0.045,1980:0.044,1990:0.043,2000:0.039}};
  for(const c in WREL){const o={},R=WREL[c];for(let y=1961;y<=2000;y++)o[y+0.5]=Math.max(1,Math.round(tabAt(WAGE.us,y+0.5)*tabAt(R,y+0.5)));Object.assign(WAGE[c],o);tabTouch(WAGE[c]);}
  Object.assign(TARIFF,{kr:{1895:0.1,1910:0.5,1929:0.5},cn:{1895:0.05,1929:0.05},in:{1895:0.075,1921:0.3,1929:0.3}});
  Object.assign(DEALER_NEED,{kr:{1895:1,1960:20,1975:150,1990:900,2000:1200},cn:{1895:2,1930:60,1950:20,1980:100,1990:400,2000:1500},in:{1895:3,1929:150,1950:150,1980:300,1990:600,2000:1200}});
  COMPS.kr=[
    {n:'Импорт из Америки и Японии',since:1903,imp:1,mix:{middle:.4,lux:.2,truck:.4},pm:1.2,v:{1903:1,1911:2,1915:30,1920:100,1925:300,1929:500},a60:{1930:.95,1937:.8,1941:.5,1946:.95,1955:.9,1962:.3,1970:.02,1986:0.001,1988:.003,1995:.01,2000:.004},
      models:[[1903,'Ford и Cadillac','Ford Model A (1903–04)'],[1925,'Ford и Chevrolet','Ford Model T'],[1955,'армейские Jeep','Willys MB'],[1988,'Mercedes-Benz и BMW','Mercedes-Benz W124']]},
    {n:'Sibal',since:1955,until:1964,mix:{middle:1},v:{1955:1},a60:{1955:.1,1960:.3,1963:.2},new60:1,models:[[1955,'Sibal','Sibal (car)']]},
    {n:'Saenara',since:1962,mix:{people:.5,middle:.5},v:{1962:1},a60:{1962:.5,1965:.6,1968:.75,1970:.5,1975:.2,1980:.2,1985:.25,1990:.2,1995:.22,1998:.3,2000:.25},new60:1,
      ren:[[1962,'Saenara'],[1965,'Shinjin'],[1972,'GM Korea'],[1976,'Saehan'],[1983,'Daewoo']],
      models:[[1962,'Saenara (Datsun Bluebird)','Datsun Bluebird'],[1966,'Shinjin Corona','Toyota Corona'],[1986,'Daewoo LeMans','Daewoo LeMans'],[1991,'Daewoo Tico','Daewoo Tico'],[1996,'Daewoo Lanos','Daewoo Lanos']]},
    {n:'Kia',since:1962,mix:{truck:1},v:{1962:1},a60:{1962:.3,1970:.25,1974:.15,1980:.15,1982:.02,1986:.02,1987:.15,1990:.2,1995:.22,1998:.15,2000:.25},new60:1,
      mixT:[[1974,{people:.6,truck:.4}],[1981,{truck:1}],[1987,{people:.7,middle:.1,truck:.2}]],models:[[1962,'Kia K-360','Kia'],[1974,'Kia Brisa','Kia Brisa'],[1987,'Kia Pride','Kia Pride'],[1993,'Kia Sportage','Kia Sportage']]},
    {n:'Hyundai',since:1968,mix:{people:.6,middle:.3,truck:.1},v:{1968:1},a60:{1968:.1,1970:.3,1975:.35,1976:.5,1980:.5,1985:.6,1988:.55,1990:.55,1995:.48,1998:.4,2000:.45},new60:1,
      models:[[1968,'Hyundai Cortina','Ford Cortina'],[1975,'Hyundai Pony','Hyundai Pony'],[1985,'Hyundai Excel','Hyundai Excel'],[1988,'Hyundai Sonata','Hyundai Sonata']]}];
  COMPS.cn=[
    {n:'Импорт из Америки',since:1901,imp:1,mix:{middle:.4,lux:.2,truck:.4},pm:1.2,v:{1901:2,1910:100,1920:1500,1925:3000,1929:5000},a60:{1930:.9,1937:.9,1941:.3,1946:.9,1949:.5,1951:0},
      models:[[1901,'Oldsmobile','Oldsmobile Curved Dash'],[1915,'Ford T','Ford Model T'],[1930,'Ford, Chevrolet, Dodge','Ford Model A (1927–1931)']]},
    {n:'Импорт из СССР',since:1950,until:1971,imp:1,mix:{middle:.3,truck:.7},v:{1950:1},a60:{1950:.5,1955:.9,1958:.5,1960:.2,1965:.05,1970:0},new60:1,models:[[1950,'ГАЗ-51 и «Победа»','GAZ-51']]},
    {n:'Первый автозавод (FAW)',since:1956,mix:{truck:.95,lux:.05},v:{1956:1},a60:{1956:.3,1958:.6,1960:.7,1965:.6,1970:.5,1975:.4,1980:.3,1985:.2,1990:.15,1995:.13,2000:.12},new60:1,mixT:[[1991,{people:.3,truck:.7}]],
      models:[[1956,'«Цзефан» CA10','Jiefang CA-30'],[1958,'«Хунци» CA72','Hongqi (marque)'],[1991,'Volkswagen Jetta','Volkswagen Jetta']]},
    {n:'Shanghai',since:1958,mix:{middle:1},v:{1958:1},a60:{1958:.2,1964:.6,1970:.7,1980:.7,1984:.3,1985:.1,1987:.3,1990:.25,1995:.45,2000:.37},new60:1,ren:[[1958,'Shanghai'],[1985,'Shanghai Volkswagen']],
      models:[[1958,'«Феникс»','Shanghai SH760'],[1964,'Shanghai SH760','Shanghai SH760'],[1985,'Volkswagen Santana','Volkswagen Santana']]},
    {n:'Beijing',since:1965,mix:{truck:1},v:{1965:1},a60:{1965:.05,1970:.1,1980:.1,1990:.08,2000:.05},new60:1,ren:[[1965,'Beijing (BJ212)'],[1984,'Beijing Jeep']],models:[[1965,'Beijing BJ212','Beijing BJ212'],[1985,'Jeep Cherokee','Jeep Cherokee (XJ)']]},
    {n:'Второй автозавод (Dongfeng)',since:1975,mix:{truck:1},v:{1975:1},a60:{1975:.05,1980:.25,1985:.25,1990:.22,1995:.15,2000:.12},new60:1,mixT:[[1992,{people:.25,truck:.75}]],models:[[1975,'Dongfeng EQ240','Dongfeng Motor Corporation'],[1978,'Dongfeng EQ140','Dongfeng Motor Corporation'],[1992,'Citroën Fukang','Citroën ZX']]},
    {n:'Импорт из Японии и Европы',since:1978,imp:1,mix:{middle:.6,lux:.4},v:{1978:1},a60:{1978:.2,1985:.85,1986:.3,1990:.4,1993:.5,1995:.3,2000:.07},new60:1,models:[[1978,'Toyota Crown','Toyota Crown'],[1985,'Toyota, Nissan, Mercedes-Benz','Toyota Crown']]},
    {n:'Tianjin Xiali',since:1986,mix:{people:1},v:{1986:1},a60:{1986:.02,1990:.1,1995:.2,2000:.13},new60:1,models:[[1986,'Xiali (Daihatsu Charade)','Daihatsu Charade']]},
    {n:'Shanghai GM',since:1999,mix:{middle:.6,lux:.4},v:{1999:1},a60:{1999:.035,2000:.05},new60:1,models:[[1999,'Buick New Century','Buick Century']]}];
  COMPS.in=[
    {n:'Импорт из Британии и Америки',since:1898,imp:1,mix:{people:.3,middle:.4,lux:.2,truck:.1},pm:1.2,v:{1898:5,1905:100,1913:1500,1920:5000,1929:16000},a60:{1930:.97,1940:.95,1947:.9,1950:.5,1954:.1,1957:0},
      models:[[1898,'De Dion-Bouton и Lanchester','De Dion-Bouton'],[1913,'Ford T','Ford Model T'],[1928,'Chevrolet (сборка в Бомбее)','Chevrolet Series AB National'],[1947,'Morris, Austin, Chevrolet','Morris Oxford']]},
    {n:'Hindustan Motors',since:1949,mix:{middle:1},v:{1949:1},a60:{1949:.1,1954:.3,1957:.45,1960:.45,1970:.42,1975:.5,1980:.5,1984:.4,1985:.25,1990:.12,1995:.07,2000:.04},new60:1,
      models:[[1949,'Hindustan 10','Hindustan Motors'],[1954,'Hindustan Landmaster','Hindustan Landmaster'],[1958,'Hindustan Ambassador','Hindustan Ambassador']]},
    {n:'Premier Automobiles',since:1949,mix:{people:1},v:{1949:1},a60:{1949:.15,1954:.3,1960:.35,1970:.4,1975:.4,1980:.42,1984:.4,1985:.25,1990:.2,1995:.07,2000:.01},new60:1,
      models:[[1949,'Dodge и Plymouth (сборка)','Premier Automobiles'],[1954,'Fiat 1100','Fiat 1100'],[1964,'Premier Padmini','Premier Padmini']]},
    {n:'Standard (Мадрас)',since:1949,until:1988,mix:{people:.7,middle:.3},v:{1949:1},a60:{1950:.1,1960:.15,1970:.12,1975:.08,1980:.05,1987:.005},new60:1,models:[[1949,'Standard Vanguard','Standard Vanguard'],[1961,'Standard Herald','Triumph Herald']]},
    {n:'Mahindra & Mahindra',since:1949,mix:{truck:1},v:{1949:1},a60:{1949:.05,1960:.12,1970:.15,1980:.15,1990:.15,2000:.18},new60:1,models:[[1949,'Willys Jeep (сборка)','Willys MB'],[1985,'Mahindra MM540','Mahindra & Mahindra']]},
    {n:'TELCO (Tata)',since:1954,mix:{truck:1},v:{1954:1},a60:{1954:.1,1960:.4,1970:.55,1980:.6,1990:.6,1995:.6,2000:.55},new60:1,ren:[[1954,'TELCO (Tata-Mercedes-Benz)'],[1969,'Tata']],mixT:[[1991,{middle:.1,truck:.9}],[1998,{people:.2,truck:.8}]],
      models:[[1954,'Tata-Mercedes-Benz L312','Tata Motors'],[1986,'Tata 407','Tata Motors'],[1991,'Tata Sierra','Tata Sierra'],[1998,'Tata Indica','Tata Indica']]},
    {n:'Ashok Leyland',since:1955,mix:{truck:1},v:{1955:1},a60:{1955:.1,1960:.25,1970:.25,1980:.25,1990:.25,2000:.22},new60:1,models:[[1955,'Leyland Comet','Ashok Leyland']]},
    {n:'Maruti',since:1983,mix:{people:1},v:{1983:1},a60:{1984:.25,1985:.5,1990:.62,1995:.75,1997:.8,1998:.75,2000:.55},new60:1,models:[[1983,'Maruti 800','Maruti 800'],[1993,'Maruti Zen','Maruti Zen'],[1994,'Maruti Esteem','Maruti Esteem']]},
    {n:'Новые заводы: Hyundai, Daewoo, Honda, Ford',imp:1,since:1995,mix:{people:.7,middle:.3},v:{1995:1},a60:{1995:.05,1997:.1,1998:.15,2000:.3},new60:1,models:[[1995,'Daewoo Cielo','Daewoo Cielo'],[1998,'Hyundai Santro','Hyundai Atos']]}];
  for(const c of ['kr','cn','in'])COMPS[c].forEach(cp=>{cp.c60=c;cp.est60=Object.keys(cp.a60||{}).map(Number);cp.new2000=1;});
  // --- мотоциклы
  Object.assign(MOTO_SIDE,{kr:{1929:0},cn:{1929:0.3},in:{1900:0,1929:0.05}});
  Object.assign(PREF_MOTO_C,{kr:{1955:1,1970:0.7,2000:0.5},cn:{1910:1.2,1951:0.5,1980:0.3,2000:0.1},in:{1900:1.1,1950:1,1960:0.6,1985:0.3,2000:0.15}});   // мотоцикл в Азии — дешёвый транспорт семьи: к 2000 году он стоит сотни долларов
  MCOMPS.kr=[{n:'Импорт: японские мотоциклы',since:1955,until:1975,imp:1,mix:{moto:1},v:{1955:100,1962:500,1970:3000,1974:500},models:[[1955,'Honda и Suzuki']],wiki:'Honda'},
    {n:'Kia-Honda',since:1962,mix:{moto:1},v:{1962:500,1970:17000,1980:60000,1990:120000,1996:140000,1998:70000,2000:130000},models:[[1962,'Honda C100 (сборка Kia)'],[1982,'Daelim-Honda']],wiki:'Daelim Motor Company'},
    {n:'Hyosung',since:1979,mix:{moto:1},v:{1979:5000,1985:50000,1990:120000,1996:150000,1998:75000,2000:150000},models:[[1979,'Hyosung-Suzuki'],[1988,'Hyosung']],wiki:'Hyosung Motors'}];
  MCOMPS.cn=[{n:'Импорт',since:1910,until:1952,imp:1,mix:{moto:.7,moside:.3},v:{1910:20,1920:200,1930:500,1937:500,1949:100,1951:100},models:[[1910,'Harley-Davidson и BSA']],wiki:'Harley-Davidson'},
    {n:'«Синфу» и «Чанцзян»',since:1951,mix:{moto:.6,moside:.4},v:{1951:500,1960:10000,1970:30000,1980:45000,1990:60000,2000:40000},models:[[1951,'«Цзинганшань»'],[1957,'«Чанцзян-750»'],[1958,'«Синфу-250»']],wiki:'Chang Jiang (motorcycle)'},
    {n:'Jialing',since:1979,mix:{moto:1},v:{1979:1000,1985:250000,1990:300000,1995:900000,2000:1300000},models:[[1979,'Jialing CJ50'],[1982,'Jialing-Honda']],wiki:'Jialing'},
    {n:'Qingqi, Jincheng, Lifan и другие',since:1983,mix:{moto:1},v:{1983:200000,1985:750000,1990:600000,1993:2800000,1995:6500000,1997:8500000,2000:9800000},models:[[1983,'Qingqi-Suzuki'],[1992,'Lifan']],wiki:'Lifan Group'}];
  MCOMPS.in=[{n:'Импорт: BSA, Triumph, Norton',since:1900,until:1957,imp:1,mix:{moto:.9,moside:.1},v:{1900:5,1913:300,1929:2500,1940:2000,1946:1500,1950:3000,1955:4000,1956:1000},models:[[1900,'Triumph и BSA']],wiki:'BSA motorcycles'},
    {n:'Enfield India',since:1955,mix:{moto:1},v:{1955:3000,1960:7000,1970:12000,1980:20000,1990:25000,2000:22000},models:[[1955,'Royal Enfield Bullet 350']],wiki:'Royal Enfield'},
    {n:'Bajaj',since:1960,mix:{moto:1},v:{1960:6000,1965:25000,1970:45000,1975:100000,1980:180000,1985:450000,1990:800000,1995:1200000,2000:1400000},models:[[1960,'Vespa 150 (сборка Bajaj)'],[1972,'Bajaj Chetak'],[1986,'Kawasaki Bajaj KB100']],wiki:'Bajaj Auto'},
    {n:'Ideal Jawa и Escorts',since:1961,mix:{moto:1},v:{1961:5000,1970:35000,1980:100000,1990:250000,2000:300000},models:[[1961,'Jawa 250 (Майсур)'],[1962,'Rajdoot 175'],[1985,'Yamaha RX 100']],wiki:'Ideal Jawa'},
    {n:'Hero Honda и TVS',since:1984,mix:{moto:1},v:{1984:20000,1985:80000,1990:450000,1995:800000,2000:1900000},models:[[1984,'Ind-Suzuki AX100'],[1985,'Hero Honda CD100'],[1994,'Hero Honda Splendor']],wiki:'Hero MotoCorp'}];
})();
