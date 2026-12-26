// 0.81 · 3D (81.2) — проверка новых 3D-моделей. node game/test/look81.js
// У каждой модели: строится на подробном и простом уровне; колёса стоят на земле и не врезаются в кузов (стоят в арках);
// есть прозрачные стёкла (кроме мотоцикла); водитель внутри кузова; ничего не висит под днищем и не уходит под землю; есть точка взгляда «За рулём».
require('./harness.js')(`
let ok=0,bad=0;const CK=(c,m)=>{if(c)ok++;else{bad++;console.log('FAIL',m);}};
const S5=[['wedge70',{style:'sport',b:'b73',y:1973}],['pontoon50',{style:'sedan',b:'b32',y:1955}],['roadster30',{style:'sport',b:'b10',y:1935,wheel:'wire'}],
  ['moto60',{style:'moto',b:'mb5',y:1965,me:'me15',mf:'mf10',mt:'mt6',mw:'mw3'}],['fighter40',{style:'air81',y:1944,cc:'us'}],
  // 0.81 · 3D (81.6), партия 1895–1919: новые виды через реестр B81_PICK
  ['vet00',{style:'carriage',b:'b1',y:1897,wheel:'wood'}],['open10',{style:'runabout',b:'b1',y:1903,wheel:'wood'}],['open10',{style:'tonneau',b:'b2',y:1902,wheel:'wood'}],
  ['open10',{style:'tourer',b:'b3',y:1908,wheel:'wood'}],['open10',{style:'tourer',b:'b3',y:1914,wheel:'wood'}],['open10',{style:'sport',b:'b10',y:1913,wheel:'wire'}],
  ['town10',{style:'sedan',b:'b11',y:1910,wheel:'wood'}],['town10',{style:'sedan',b:'b4',y:1914,wheel:'wood'}],['town10',{style:'sedan',b:'b23',y:1908,wheel:'wood'}],
  ['gp10',{style:'gp1901',b:'b1',y:1903,wheel:'wood',num:7,mech:1}],['gp10',{style:'gp1907',b:'b1',y:1908,wheel:'wood',num:12,mech:1}],['gp10',{style:'gp1912',b:'b1',y:1914,wheel:'wire',num:3,mech:1}],
  ['work10',{style:'van',b:'b6',y:1905,wheel:'wood'}],['work10',{style:'truck',b:'b7',y:1912,wheel:'wood'}],['work10',{style:'bus',b:'b14',y:1910,wheel:'wood'}],['work10',{style:'van',b:'b18',y:1915,wheel:'wood'}],
  ['moto10',{style:'moto',b:'mb0',y:1908,me:'me2',mf:'mf2',mt:'mt1',mw:'mw1'}],['moto10',{style:'moto',b:'mb2',y:1915,me:'me3',mf:'mf3',mt:'mt2',mw:'mw2'}],
  ['spec10',{style:'truck',b:'b17',y:1910,wheel:'wood'}],['spec10',{style:'truck',b:'b12',y:1918,wheel:'wood'}],['spec10',{style:'truck',b:'b20',y:1912,wheel:'wood'}],['spec10',{style:'truck',b:'b21',y:1915,wheel:'wood'}],['spec10',{style:'truck',b:'b13',y:1918,wheel:'wood'}],
  ['work25',{style:'van',b:'b43',y:1928,wheel:'disc'}],['work25',{style:'truck',b:'b8',y:1933,wheel:'disc'}],['work25',{style:'bus',b:'b14',y:1937,wheel:'disc'}],['work25',{style:'truck',b:'b17',y:1941,wheel:'disc'}],['work25',{style:'truck',b:'b7',y:1950,wheel:'disc'}],['work25',{style:'van',b:'b44',y:1952,wheel:'disc'}],
  ['work25',{style:'truck',b:'b40',y:1955,wheel:'disc'}],['work25',{style:'bus',b:'b38',y:1957,wheel:'disc'}],['work25',{style:'bus',b:'b14',y:1952,wheel:'disc'}],['work25',{style:'bus',b:'b16',y:1952,wheel:'disc'}],['work25',{style:'truck',b:'b12',y:1930,wheel:'disc'}],['work25',{style:'truck',b:'b20',y:1947,wheel:'disc'}],['work25',{style:'truck',b:'b21',y:1955,wheel:'disc'}],['work25',{style:'truck',b:'b19',y:1938,wheel:'disc'}],
  // партия 1920–1939 и вездеходы 1940–1985
  ['gp25',{style:'gp1925',b:'b1',y:1926,wheel:'wire',num:4}],['gp25',{style:'gp1925',b:'b1',y:1936,wheel:'wire',num:2}],['gp25',{style:'gp1925',b:'b1',y:1928,wheel:'wire',num:6,mech:1}],
  ['open20',{style:'tourer',b:'b3',y:1924,wheel:'wood'}],['open20',{style:'sport',b:'b10',y:1926,wheel:'wire'}],['open20',{style:'runabout',b:'b1',y:1932,wheel:'wire'}],['open20',{style:'sport',b:'b1',y:1938,wheel:'wire'}],
  ['jeep40',{style:'tourer',b:'b36',y:1944,wheel:'disc'}],['jeep40',{style:'tourer',b:'b26',y:1956,wheel:'disc',country:'cn'}],['jeep40',{style:'tourer',b:'b37',y:1978,wheel:'disc'}],
  ['closed20',{style:'sedan',b:'b4',y:1923,wheel:'wood'}],['closed20',{style:'sedan',b:'b11',y:1927,wheel:'wire'}],
  ['closed30',{style:'sedan',b:'b4',y:1931,wheel:'wire'}],['closed30',{style:'sedan',b:'b11',y:1934,wheel:'wire'}],['closed30',{style:'sedan',b:'b5',y:1936,wheel:'disc'}],['closed30',{style:'sedan',b:'b23',y:1937,wheel:'disc'}],['closed30',{style:'sedan',b:'b30',y:1939,wheel:'disc'}],
  ['gp40',{style:'gp1925',b:'b1',y:1947,wheel:'wire',num:7}],['gp40',{style:'gp1925',b:'b1',y:1958,wheel:'wire',num:22}],
  // партия 5 (мотоциклы 1976–2000, мотороллер, мопед): 46m9-moto80.js
  ['moto80',{style:'moto',b:'mb0',y:1980,me:'me20',mf:'mf12',mt:'mt8',mw:'mw3'}],['moto80',{style:'moto',b:'mb0',y:1996,me:'me25',mf:'mf14',mt:'mt9',mw:'mw3'}],['moto80',{style:'moto',b:'mb6',y:1988,me:'me23',mf:'mf13',mt:'mt9',mw:'mw3'}],['moto80',{style:'moto',b:'mb6',y:1998,me:'me25',mf:'mf14',mt:'mt9',mw:'mw3'}],
  ['moto80',{style:'moto',b:'mb5',y:1982,me:'me20',mf:'mf12',mt:'mt8',mw:'mw3'}],['moto80',{style:'moto',b:'mb5',y:1997,me:'me24',mf:'mf14',mt:'mt9',mw:'mw3'}],['moto80',{style:'moto',b:'mb0',y:1985,me:'me12',mf:'mf12',mt:'mt8',mw:'mw3'}],
  ['scoot80',{style:'moto',b:'mb4',y:1950,me:'me15',mf:'mf10',mt:'mt6',mw:'mw3'}],['scoot80',{style:'moto',b:'mb4',y:1968,me:'me15',mf:'mf10',mt:'mt6',mw:'mw3'}],['scoot80',{style:'moto',b:'mb4',y:1990,me:'me15',mf:'mf10',mt:'mt10',mw:'mw3'}],
  ['moped80',{style:'moto',b:'mb7',y:1950,me:'me15',mf:'mf1',mt:'mt6',mw:'mw3'}],['moped80',{style:'moto',b:'mb7',y:1965,me:'me17',mf:'mf1',mt:'mt7',mw:'mw3'}],['moped80',{style:'moto',b:'mb7',y:1985,cc:'fr',me:'me22',mf:'mf1',mt:'mt7',mw:'mw3'}],
  ['moto25',{style:'moto',b:'mb0',y:1937,me:'me3',mf:'mf3',mt:'mt2',mw:'mw2'}],['moto25',{style:'moto',b:'mb2',y:1931,me:'me3',mf:'mf3',mt:'mt2',mw:'mw2'}],
  ['cars40',{style:'sedan',b:'b4',y:1941,wheel:'disc'}],['cars40',{style:'sedan',b:'b33',y:1956,wheel:'disc'}],['cars40',{style:'sedan',b:'b41',y:1954,wheel:'disc'}],['cars40',{style:'sport',b:'b35',y:1951,wheel:'disc'}],
  // партия 4: кузова 1960–1979 (46m8-us60.js)
  ['sedan82',{style:'sedan',b:'b70',y:1962,wheel:'disc'}],['sedan82',{style:'sedan',b:'b70',y:1976,wheel:'disc'}],['sedan82',{style:'sedan',b:'b70',y:1991,wheel:'disc'}],['sedan82',{style:'sedan',b:'b70',y:1966,lg:'fiat_124'}],['sedan82',{style:'sedan',b:'b70',y:1962,lg:'h80_renault_328'}],['sedan82',{style:'sedan',b:'b70',y:1966,lg:'ty_corolla'}],['sedan82',{style:'sedan',b:'b33',y:1974,lg:'h80_volvo_374'}],['sedan82',{style:'sedan',b:'b33',y:1965,lg:'h80_rao_321'}],['pony82',{style:'sedan',b:'b33',y:1968,lg:'cad_eldo'}],['pony82',{style:'sport',b:'b71',y:1965,wheel:'disc'}],['pony82',{style:'sport',b:'b71',y:1972,wheel:'alloy'}],['pony82',{style:'sport',b:'b71',y:1978,wheel:'disc'}],['pony82',{style:'sedan',b:'b71',y:1964,lg:'fd_mustang'}],['pony82',{style:'sedan',b:'b71',y:1966,lg:'gm_camaro'}],['pony82',{style:'sedan',b:'b71',y:1980,lg:'au_quattro'}],['hard82',{style:'sedan',b:'b33',y:1963,wheel:'disc'}],['hard82',{style:'sedan',b:'b33',y:1974,wheel:'disc'}],['hard82',{style:'sedan',b:'b33',y:1986,wheel:'disc'}],['us60r',{style:'sport',b:'b35',y:1963,wheel:'wire'}],['us60r',{style:'sport',b:'b35',y:1975,wheel:'disc'}],
  ['miura60',{style:'sport',b:'b73',y:1967,wheel:'disc'}],['miura60',{style:'sport',b:'b73',y:1970,wheel:'wire'}],['suv83',{style:'sedan',b:'b77',y:1973,wheel:'disc'}],['suv83',{style:'sedan',b:'b77',y:1978,wheel:'disc'}],
  ['formula60',{style:'gp1925',b:'b1',y:1963,num:5,mech:0}],['formula60',{style:'gp1925',b:'b1',y:1969,num:11}],['formula60',{style:'gp1912',b:'b1',y:1975,num:7}],['formula60',{style:'gp1925',b:'b1',y:1979,num:2}],
  ['hatch65',{style:'sedan',b:'b72',y:1966,wheel:'disc'}],['hatch65',{style:'sedan',b:'b72',y:1972,wheel:'disc'}],['hatch82',{style:'sedan',b:'b72',y:1976,wheel:'disc'}],['hatch82',{style:'sedan',b:'b72',y:1990,wheel:'disc'}],['hatch82',{style:'sedan',b:'b72',y:1983,lg:'fiat_uno'}],['hatch82',{style:'sedan',b:'b75',y:1979,lg:'h80_agnelli_7'}],['hatch82',{style:'sedan',b:'b72',y:1973,lg:'hn_civic'}],['luxoff80',{style:'sedan',b:'b78',y:1991,lg:'h80_tata_353'}],['pony82',{style:'sport',b:'b81',y:1990,lg:'h80_chung_60'}],['jeep40',{style:'sedan',b:'b70',y:1968,lg:'h80_citroen_72'}],
  ['kei',{style:'sedan',b:'b75',y:1968,wheel:'disc'}],['kei',{style:'sedan',b:'b75',y:1985,wheel:'disc'}],['bubble',{style:'sedan',b:'b91',y:1957,wheel:'disc'}],['bubble',{style:'sedan',b:'b91',y:1975,wheel:'disc'}],
  ['lux82',{style:'sedan',b:'b74',y:1973,wheel:'disc'}],['lux82',{style:'sedan',b:'b74',y:1988,wheel:'disc'}],
  // партия 5: кузова 1980–2000 (46m9-car80.js)
  ['aero',{style:'sedan',b:'b78',y:1985,wheel:'disc'}],['aero',{style:'sedan',b:'b78',y:1996,wheel:'disc'}],['aero',{style:'sedan',b:'b78',y:1982,wheel:'disc'}],
  ['hatch91',{style:'sedan',b:'b84',y:1993,wheel:'disc'}],['hatch91',{style:'sedan',b:'b84',y:1999,wheel:'disc'}],['hatch91',{style:'sedan',b:'b84',y:1991,wheel:'disc'}],
  ['minivan',{style:'sedan',b:'b76',y:1985,wheel:'disc'}],['minivan',{style:'sedan',b:'b76',y:1997,wheel:'disc'}],['minivan',{style:'sedan',b:'b76',y:1991,wheel:'disc'}],
  ['crossover',{style:'sedan',b:'b79',y:1995,wheel:'disc'}],['crossover',{style:'sedan',b:'b79',y:1999,wheel:'disc'}],['crossover',{style:'sedan',b:'b79',y:1997,wheel:'disc'}],
  ['tallkei',{style:'sedan',b:'b75',y:1992,wheel:'disc'}],['tallkei',{style:'sedan',b:'b75',y:1999,wheel:'disc'}],['tallkei',{style:'sedan',b:'b75',y:1990,wheel:'disc'}],
  ['supercar80',{style:'sport',b:'b81',y:1987,wheel:'alloy'}],['supercar80',{style:'sport',b:'b81',y:1996,wheel:'alloy'}],['roadster80',{style:'sport',b:'b80',y:1990,wheel:'alloy'}],['roadster80',{style:'sport',b:'b80',y:1999,wheel:'alloy'}],
  ['formula80',{style:'gp1925',b:'b1',y:1981,num:5}],['formula80',{style:'gp1925',b:'b1',y:1986,num:1}],['formula80',{style:'gp1912',b:'b1',y:1995,num:7}],['formula80',{style:'gp1925',b:'b1',y:1999,num:3}],
  ['proto80',{style:'sport',b:'b35',y:1963,mq:'X',num:7}],['proto80',{style:'sport',b:'b35',y:1972,mq:'X',num:3}],['proto80',{style:'sport',b:'b35',y:1985,mq:'X',num:1}],['proto80',{style:'sport',b:'b35',y:1996,mq:'X',num:9}],
  ['work80',{style:'truck',b:'b7',y:1963,wheel:'disc'}],['work80',{style:'truck',b:'b8',y:1976,wheel:'disc'}],['work80',{style:'truck',b:'b12',y:1966,wheel:'disc'}],['work80',{style:'truck',b:'b12',y:1984,wheel:'disc'}],['work80',{style:'truck',b:'b13',y:1993,wheel:'disc'}],
  ['work80',{style:'truck',b:'b17',y:1972,wheel:'disc'}],['work80',{style:'truck',b:'b20',y:1988,wheel:'disc'}],['work80',{style:'truck',b:'b21',y:1962,wheel:'disc'}],['work80',{style:'truck',b:'b21',y:1995,wheel:'disc'}],['work80',{style:'truck',b:'b40',y:1965,wheel:'disc'}],['work80',{style:'truck',b:'b40',y:1985,wheel:'disc'}],
  ['work80',{style:'van',b:'b6',y:1962,wheel:'disc'}],['work80',{style:'van',b:'b18',y:1978,wheel:'disc'}],['work80',{style:'van',b:'b43',y:1994,wheel:'disc'}],['work80',{style:'van',b:'b44',y:1968,wheel:'disc'}],['work80',{style:'van',b:'b88',y:1975,wheel:'disc'}],
  ['work80',{style:'bus',b:'b14',y:1966,wheel:'disc'}],['work80',{style:'bus',b:'b14',y:1992,wheel:'disc'}],['work80',{style:'bus',b:'b16',y:1975,wheel:'disc'}],['work80',{style:'bus',b:'b38',y:1985,wheel:'disc'}],
  ['work80',{style:'truck',b:'b86',y:1968,wheel:'disc'}],['work80',{style:'truck',b:'b93',y:1960,wheel:'disc'}],['work80',{style:'truck',b:'b93',y:1982,wheel:'disc'}],['work80',{style:'truck',b:'b94',y:1962,wheel:'disc'}],['work80',{style:'truck',b:'b94',y:1992,wheel:'disc'}],['work80',{style:'truck',b:'b87',y:1986,wheel:'disc'}],['work80',{style:'truck',b:'b92',y:1955,wheel:'disc'}],['work80',{style:'truck',b:'b92',y:1962,wheel:'disc'}],
  ['suv83',{style:'sedan',b:'b77',y:1984,wheel:'disc'}],['suv83',{style:'sedan',b:'b77',y:1992,wheel:'disc'}],['suv83',{style:'sedan',b:'b77',y:1999,wheel:'disc'}],
  ['small60',{style:'sedan',b:'b34',y:1962,wheel:'disc'}],['hatch82',{style:'sedan',b:'b34',y:1974,wheel:'disc'}],['hatch82',{style:'sedan',b:'b34',y:1988,wheel:'disc'}],['hatch82',{style:'sedan',b:'b34',y:1997,wheel:'disc'}],
  // 0.83 (83.21): внедорожник до 1970 года, универсал, тракторы и бронемашины после 1924 года — по ближайшему году
  ['suv83',{style:'sedan',b:'b77',y:1956,wheel:'disc'}],['suv83',{style:'sedan',b:'b77',y:1967,wheel:'disc',tl:2,awd:1}],['wagon83',{style:'sedan',b:'b41',y:1966,wheel:'disc'}],['wagon83',{style:'sedan',b:'b41',y:1984,wheel:'disc'}],['wagon83',{style:'sedan',b:'b41',y:1996,wheel:'disc'}],['near83',{style:'tourer',b:'b36',y:1935,wheel:'disc'}],['near83',{style:'sport',b:'b10',y:1970,wheel:'disc'}],
  // партия 5: военная техника (46m9-mil80.js) — гусеничные виды: правила колёс, точки «За рулём» и днища к ним не подходят (катки в гусенице, экипаж в люках)
  ['mil_halftrack',{style:'truck',b:'b60',y:1941,cc:'de',wheel:'disc'}],['mil_halftrack',{style:'truck',b:'b60',y:1947,cc:'ru',wheel:'disc'}],
  ['mil_apc8',{style:'truck',b:'b60',y:1962,cc:'ru',wheel:'disc'}],['mil_apc8',{style:'truck',b:'b60',y:1990,cc:'in',wheel:'disc'}],
  ['mil_apc113',{style:'truck',b:'b60',y:1965,cc:'us',wheel:'disc'}],['mil_apc113',{style:'truck',b:'b60',y:1995,cc:'de',wheel:'disc'}],
  ['mil_stug',{style:'truck',b:'b61',y:1943,cc:'de',wheel:'disc'}],['mil_stug',{style:'truck',b:'b61',y:1948,cc:'ru',wheel:'disc'}],
  ['mil_sph',{style:'truck',b:'b61',y:1965,cc:'us',wheel:'disc'}],['mil_sph',{style:'truck',b:'b61',y:1990,cc:'ru',wheel:'disc'}],
  ['mil_htank',{style:'truck',b:'b62',y:1943,cc:'de',wheel:'disc'}],['mil_htank',{style:'truck',b:'b62',y:1944,cc:'ru',wheel:'disc'}],['mil_htank',{style:'truck',b:'b62',y:1957,cc:'us',wheel:'disc'}],
  ['mil_bmp',{style:'truck',b:'b63',y:1967,cc:'ru',wheel:'disc'}],['mil_bmp',{style:'truck',b:'b63',y:1988,cc:'ru',wheel:'disc'}],
  ['mil_marder',{style:'truck',b:'b63',y:1972,cc:'de',wheel:'disc'}],['mil_marder',{style:'truck',b:'b63',y:1995,cc:'de',wheel:'disc'}],
  ['mil_mbt',{style:'truck',b:'b64',y:1965,cc:'ru',wheel:'disc'}],['mil_mbt',{style:'truck',b:'b64',y:1975,cc:'us',wheel:'disc'}],['mil_mbt',{style:'truck',b:'b64',y:1985,cc:'us',wheel:'disc'}],['mil_mbt',{style:'truck',b:'b64',y:1995,cc:'ru',wheel:'disc'}],
  ['mil_mtank',{style:'truck',b:'b39',y:1939,cc:'us',wheel:'disc'}],['mil_mtank',{style:'truck',b:'b39',y:1950,cc:'ru',wheel:'disc'}],['mil_mtank',{style:'truck',b:'b39',y:1955,cc:'us',wheel:'disc'}],
  // трёхколёсный грузовичок (46m9-tri81.js): три колеса, у открытых — без стёкол
  ['tri81',{style:'truck',b:'b81t1',y:1931,wheel:'wire'}],['tri81',{style:'truck',b:'b81t2',y:1950,wheel:'wire'}],['tri81',{style:'truck',b:'b81t3',y:1958,wheel:'disc'}],['tri81',{style:'truck',b:'b81t4',y:1965,wheel:'disc'}],['tri81',{style:'truck',b:'b81t4',y:1973,wheel:'disc'}],['tri81',{style:'truck',b:'b81t3',y:1962,wheel:'disc'}],
  // 0.82 (82.33): гоночные прототипы 1963–1968 и переднемоторные «гран туризмо» — по ключу облика (S.lg)
  ...['sc_gt40_64','sc_gt40_66','sc_gt40_67','sc_330p3','sc_330p4','fd_gt40'].map(lg=>['gtr64',{style:'sedan',b:'b73',y:1966,lg,num:2}]),...['sc_275p','sc_330p2'].map(lg=>['gtr64',{style:'sport',b:'b35',y:1964,lg,num:20}]),
  ['rear45',{style:'sedan',b:'b30',y:1945,lg:'sc_vw45'}],['rear45',{style:'sedan',b:'b30',y:1952,lg:'sc_vw45'}],['box59',{style:'sedan',b:'b34',y:1959,lg:'au_mini59'}],['box59',{style:'sedan',b:'b34',y:1964,lg:'au_mini',num:7}],
  ...Object.keys(GT82).filter(k=>k!=='def').map(lg=>['gt60',{style:'sport',b:'b35',y:1965,lg}])];
const NOGLASS={moto60:1,vet00:1,gp10:1,moto10:1,gp25:1,gp40:1,moto25:1,moto80:1,scoot80:1,moped80:1,formula60:1,formula80:1};
const TRK=k=>/^mil_/.test(k)&&k!=='mil_apc8';   // гусеничные: ведущее колесо и ленивец над землёй, катки спрятаны в гусенице
S5.forEach(([k,S0],ix)=>{const S=Object.assign({key:'t81'+k+ix,color:'#9e2b25',num:0},S0);const k0=k;k=k+(ix>4?' '+S0.style+' '+S0.y+(S0.lg?' '+S0.lg:''):'');CK(body81Kind(S)===k0,k+': вид по кузову и году');
  let M=null,L=null,e='';try{M=carModel(Object.assign({},S,{lod:'hi',crew:1}));L=carModel(Object.assign({},S,{lod:'lo',crew:1}));}catch(x){e=x.message;}
  CK(M&&L&&M.b81===k0,k+': строится '+e);if(!M)return;
  CK(M.F.length>3000&&L.F.length<M.F.length*0.5,k+': уровни детализации '+M.F.length+' / '+L.F.length);
  // колёса: стоят на земле; кузов в объём шины не заходит
  const W=M.wheels||[];CK(W.length>=2,k+': колёса');if(k0==='tri81')CK(W.length===3&&W[0][3]<0&&W[1][3]>0&&W[2][3]>0,k+': ровно три колеса, переднее рулевое');
  W.forEach((w,i)=>{if(TRK(k0)){CK(w[1]>0.2&&w[1]<1.0&&Math.abs(w[0])>0.5,k+': колесо '+(i+1)+' (ленивец/ведущее) в гусенице');return;}const r=Math.abs(w[3]);CK(Math.abs(w[1]-r)<0.025,k+': колесо '+(i+1)+' на земле (низ '+(w[1]-r).toFixed(3)+')');
    let hit=0;M.F.forEach(f=>{if(f.w||f.l===3)return;f.p.forEach(q=>{const dx=Math.abs(q[0]-w[0]),d=Math.hypot(q[1]-w[1],q[2]-w[2]);if(dx<0.05&&d<r*0.93&&d>r*0.72)hit++;});});
    CK(hit===0||((k0==='moto10'||k0==='moto25')&&i===1&&hit<=4),k+': колесо '+(i+1)+' в арке — кузов не врезается в шину ('+hit+' точек'+(k0==='moto10'?'; у ременного мотоцикла ремень лежит на шкиве обода':'')+')');});
  // стёкла прозрачные (материал стекла), у мотоцикла — нет
  const gl=M.F.filter(f=>f.mat===MATS.glass).length;CK(NOGLASS[k0]||(k0==='tri81'&&(S0.b==='b81t1'||S0.b==='b81t2'))||(k0==='open10'&&S0.y<1910)||gl>20,k+': стёкла — '+gl+' граней');
  // водитель внутри кузова
  const cr=M.F.filter(f=>f.l===3);CK(cr.length>50,k+': водитель есть');
  if(cr.length){let a=[9,9,9],b=[-9,-9,-9];M.F.forEach(f=>{if(f.l===3||f.w)return;f.p.forEach(q=>{for(let i=0;i<3;i++){a[i]=Math.min(a[i],q[i]);b[i]=Math.max(b[i],q[i]);}});});
    let c=[0,0,0],n=0;cr.forEach(f=>f.p.forEach(q=>{c[0]+=q[0];c[1]+=q[1];c[2]+=q[2];n++;}));c=c.map(v=>v/n);
    CK(c[0]>a[0]&&c[0]<b[0]&&c[2]>a[2]&&c[2]<b[2],k+': водитель в пределах кузова');
    if(k0==='wedge70'||k0==='pontoon50'||/^us60[cph]$/.test(k0)||['hatch65','hatch74','kei','bubble','sclass','aero','hatch91','minivan','crossover','tallkei','luxoff80','small60','gt60','rear45','box59'].includes(k0)||(k0==='gtr64'&&S0.b==='b73')||(k0==='town10'&&S0.b==='b4')){let t=-9,z=0;cr.forEach(f=>f.p.forEach(q=>{if(q[1]>t){t=q[1];z=q[2];}}));let roof=-9;M.F.forEach(f=>{if(f.l===3||f.w)return;f.p.forEach(q=>{if(Math.abs(q[2]-z)<0.06&&Math.abs(q[0])<0.5)roof=Math.max(roof,q[1]);});});
      CK(t<roof-0.01,k+': голова водителя под крышей ('+t.toFixed(3)+' < '+roof.toFixed(3)+')');}}
  // ничего под землёй; под днищем между колёс — ни планок, ни брусков ниже 7 см (кроме колёс)
  let under=0,low=0;M.F.forEach(f=>{if(f.w)return;f.p.forEach(q=>{if(q[1]<-0.01)under++;});});
  if(!TRK(k0)&&k0!=='fighter40'&&k0!=='moto60'&&k0!=='moto10'&&k0!=='moto25'&&k0!=='moto80'&&k0!=='scoot80'&&k0!=='moped80'){const zs=W.map(w=>w[2]),z0=Math.min(...zs)+0.4,z1=Math.max(...zs)-0.4;M.F.forEach(f=>{if(f.w)return;if(f.p.every(q=>q[1]<0.07&&q[2]>z0&&q[2]<z1))low++;});}
  CK(under===0,k+': ничего под землёй ('+under+')');CK(low===0,k+': под днищем ничего не висит ('+low+')');
  CK(Array.isArray(M.eye)&&M.eye.length===3,k+': точка взгляда «За рулём»');
  // 0.81 · 3D (81.6): вид «За рулём» у машин и мотоциклов до 1960 — глаза внутри кузова по ширине и длине, выше сиденья водителя, ниже крыши; взгляд вперёд, вниз не круче ~25°
  if(S0.y<1960&&['vet00','open10','town10','gp10','work10','moto10','spec10','work25','gp25','open20','jeep40','closed20','closed30','gp40','moto25','cars40'].includes(k0)&&Array.isArray(M.eye)){let a=[9,9,9],b=[-9,-9,-9];M.F.forEach(f=>{if(f.l===3||f.w)return;f.p.forEach(q=>{for(let i=0;i<3;i++){a[i]=Math.min(a[i],q[i]);b[i]=Math.max(b[i],q[i]);}});});
    const E=M.eye,mil=k0==='spec10'&&(S0.b==='b28'||S0.b==='b29'),dn=M.eyeDown===undefined?0.3:M.eyeDown;let cy=9;cr.forEach(f=>f.p.forEach(q=>{cy=Math.min(cy,q[1]);}));
    CK(E[0]>a[0]&&E[0]<b[0]&&E[2]>a[2]&&E[2]<b[2],k+': глаза внутри кузова по ширине и длине ('+E.map(v=>v.toFixed(2))+')');
    CK(E[1]>cy+0.6,k+': глаза выше подушки сиденья — не ниже 0,6 м над ногами водителя ('+E[1].toFixed(2)+' > '+(cy+0.6).toFixed(2)+')');
    CK(mil||!(S0.style==='sedan'||S0.style==='van'||S0.style==='bus')||E[1]<b[1],k+': у закрытых — глаза ниже крыши ('+E[1].toFixed(2)+' < '+b[1].toFixed(2)+')');
    CK(dn>=0&&Math.atan(dn/2.4)<=25.5*Math.PI/180,k+': взгляд вперёд, наклон вниз не больше 25° (eyeDown '+dn+')');}
  console.log('  '+k.padEnd(11)+' граней '+M.F.length+' / '+L.F.length+', стёкол '+gl+', водитель '+cr.length);});

// 0.82 (82.21, слово автора: «Фары на боках и чёрт знает где»): фары — парой, симметрично, в передней кромке, смотрят вперёд, на высоте эпохи;
// задние фонари — в задней кромке. Все кузова 1920–2000 по годам и все легенды; до 1920 года (ацетиленовые фонари, свечные каретные) — только пара.
{const YS=[1921,1926,1931,1936,1941,1948,1953,1957,1962,1966,1970,1975,1980,1985,1991,1997],D0={e:'e1',g:'g1',c:'c1',k:'k1',w:'w1',t:'t1'};let nL=0,nT=0,worst=[];
 const NOLAMP={b24:1,b42:1},ONE={b28:1};   // тракторы — без фар; броневик — одна фара
 const low=b=>['b73','b81','b80','b35','b71'].includes(b)?0.38:0.5;
 const chk=(S,b,tag,truck)=>{if(NOLAMP[b])return;let M;try{M=carModel(Object.assign({key:'l81'+(nL++),color:'#9e2b25',num:0,hp:3,cc:'us',wheel:'disc'},S,{lod:'hi',crew:0}));}catch(e){CK(false,tag+': строится '+e.message);return;}
   let z1=-9,z0=9;M.F.forEach(f=>{if(!f.w)f.p.forEach(q=>{z1=Math.max(z1,q[2]);z0=Math.min(z0,q[2]);});});
   const cl=(l,s)=>{let A=0,c=[0,0,0],n=[0,0,0];M.F.forEach(f=>{if(f.l!==l)return;const m=mCenter(f.p);if(m[0]*s<=0)return;if(l===2&&(b==='b23'||b==='b17')&&m[1]>1.05&&m[2]<z1-0.75)return;/* знак такси, прожектор пожарной */
       let v=[0,0,0];for(let i=0;i<f.p.length;i++){const p=f.p[i],q=f.p[(i+1)%f.p.length];v[0]+=(p[1]-q[1])*(p[2]+q[2]);v[1]+=(p[2]-q[2])*(p[0]+q[0]);v[2]+=(p[0]-q[0])*(p[1]+q[1]);}const a=Math.hypot(...v)/2;A+=a;for(let i=0;i<3;i++){c[i]+=m[i]*a;n[i]+=f.n[i]*a;}});return A>1e-6?{c:c.map(v=>v/A),n:n.map(v=>v/A)}:null;};
   const L=cl(2,1),R=cl(2,-1),P=[];
   if(!L||!R)P.push(ONE[b]&&(L||R)?'':'нет пары фар');else if(!ONE[b]){if(Math.abs(L.c[0]+R.c[0])>0.05||Math.abs(L.c[1]-R.c[1])>0.04||Math.abs(L.c[2]-R.c[2])>0.06)P.push('фары несимметричны');
     if(S.y>=1920){if(L.n[2]<0.45)P.push('фара смотрит не вперёд ('+L.n.map(v=>v.toFixed(2))+')');if(L.c[1]<low(b)||L.c[1]>(truck?1.45:1.3))P.push('высота фары '+L.c[1].toFixed(2));
       if(M.b81!=='tri81'&&z1-L.c[2]>(S.y<1938?1.1:0.75))P.push('фара далеко от носа: '+(z1-L.c[2]).toFixed(2));}}
   if(S.y>=1946&&!ONE[b]){const T1=cl(1,1),T2=cl(1,-1);if(!T1||!T2)P.push('нет пары задних фонарей');else{nT++;if(Math.abs(T1.c[0]+T2.c[0])>0.05||Math.abs(T1.c[1]-T2.c[1])>0.05)P.push('задние фонари несимметричны');if(T1.c[2]-z0>(truck?0.75:0.6))P.push('задний фонарь далеко от кормы: '+(T1.c[2]-z0).toFixed(2));}}
   const e=P.filter(Boolean);CK(!e.length,tag+' ['+(M.b81||'старый')+']: '+e.join('; '));};
 for(const B of BODIES){if(B.moto||B.own||B.trk||B.air)continue;for(const y of YS){if(y<(B.y||1895)||y>(B.y||1895)+45)continue;chk({style:carStyle({b:B.id,...D0},0,y,true),b:B.id,y},B.id,B.id+' '+y,B.truck);}}
 for(const id in LEGEND_BY){const L=LEGEND_BY[id];if(!L.d||!L.d.b||L.y<1896||/^h80_janecek_199$/.test(id))continue;/* Jawa 350 — мотоцикл, записанный на кузов b35 */const B=byId(BODIES,L.d.b);if(!B||B.trk||B.moto)continue;if((legendTraits(id)||{}).l===undefined&&L.y<1905)continue;if(L.y<1905)continue;chk({style:carStyle({b:B.id,...D0},0,L.y,true),b:B.id,y:L.y,lg:id},B.id,'легенда '+id+' «'+L.name+'» '+L.y,B.truck);}
 console.log('  фары: '+nL+' обликов, задние фонари: '+nT);}
// вид «За рулём» в фотоальбоме — изнутри у новых кузовов
const d=CAR_VIEWS.find(v=>v.k==='d');CK(d&&d.yaw>=8,'вид «За рулём» отмечен как вид изнутри');
console.log('look81: '+ok+' ok, '+bad+' fail');if(bad)process.exitCode=1;
`);
