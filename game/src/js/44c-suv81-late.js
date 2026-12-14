/* 0.81 · экономика (ТЗ 81.3): «Внедорожник» — то, что объявлено в файлах позже 10e3-suv81.js (эталоны REF80, TRIM_OF, HM_KIND80) */
// эталоны: мировой ряд и ряды стран
Object.assign(RIVAL_CAR,{suv:[[1970,'Range Rover',{e:'e23',g:'g7',c:'c21',k:'k4',b:'b77',w:'w12'}],[1994,'Toyota RAV4',{e:'e63',g:'g7',c:'c21',k:'k8',b:'b79',w:'w12'}]]});
const SUV_REF81={uk:[{y:1970,n:'Range Rover',hp:135,mk:'Land Rover',t:1988},{y:1989,n:'Land Rover Discovery',hp:111,mk:'Land Rover',t:2000}],ru:[{y:1977,n:'ВАЗ-2121 «Нива»',hp:75,mk:'ВАЗ',t:2000}],
  de:[{y:1979,n:'Mercedes-Benz G',hp:90,mk:'Mercedes-Benz',t:2000}],jp:[{y:1982,n:'Mitsubishi Pajero',hp:145,mk:'Mitsubishi',t:1993},{y:1994,n:'Toyota RAV4',hp:135,mk:'Toyota',t:2000}],
  us:[{y:1984,n:'Jeep Cherokee XJ',hp:105,mk:'Jeep',t:1990},{y:1991,n:'Ford Explorer',hp:155,mk:'Ford',t:2000,alt:{n:'Chevrolet Blazer',hp:195,mk:'Chevrolet'}}]};
for(const c in SUV_REF81){REF80[c]=REF80[c]||{};if(!REF80[c].suv)REF80[c].suv=SUV_REF81[c];}
if(typeof TRIM_OF!=='undefined'&&TRIM_OF.suv===undefined)TRIM_OF.suv=TRIM_OF.middle;if(typeof HM_KIND80!=='undefined'&&HM_KIND80.suv===undefined)HM_KIND80.suv='suv';
// 81.48: подклассы «Внедорожника» и «Суперкар» — эталоны (мир и страны; мотор — ближайший по мощности)
RIVAL_CAR.suvp=[[1970,'Вездеход народный',RIVAL_CAR.suv[0][2]],[1994,'Toyota RAV4',RIVAL_CAR.suv[RIVAL_CAR.suv.length-1][2]]];
RIVAL_CAR.suvl=[[1970,'Range Rover',RIVAL_CAR.suv[0][2]]];
RIVAL_CAR.exo=RIVAL_CAR.sport.filter(r=>r[0]>=1946).map(r=>[r[0],r[1],r[2]]);if(!RIVAL_CAR.exo.length)RIVAL_CAR.exo=[RIVAL_CAR.sport[RIVAL_CAR.sport.length-1]];
const TIER81_REF={ru:{suvp:[{y:1977,n:'ВАЗ-2121 «Нива»',hp:75,mk:'ВАЗ',t:2000}]},jp:{suvp:[{y:1970,n:'Suzuki Jimny',hp:25,mk:'Suzuki',t:1993},{y:1994,n:'Toyota RAV4',hp:135,mk:'Toyota',t:2000}],suvl:[{y:1990,n:'Toyota Land Cruiser 80',hp:155,mk:'Toyota',t:2000}]},
  us:{suvp:[{y:1985,n:'Suzuki Samurai',hp:63,mk:'Suzuki',t:1986},{y:1987,n:'Jeep Wrangler',hp:112,mk:'Jeep',t:2000}],suvl:[{y:1987,n:'Range Rover',hp:150,mk:'Land Rover',t:1997},{y:1998,n:'Lincoln Navigator',hp:230,mk:'Lincoln',t:2000}]},
  uk:{suvp:[{y:1977,n:'Lada Niva',hp:75,mk:'ВАЗ',t:2000}],suvl:[{y:1970,n:'Range Rover',hp:135,mk:'Land Rover',t:2000}]},de:{suvl:[{y:1979,n:'Mercedes-Benz G',hp:150,mk:'Mercedes-Benz',t:2000}]},
  it:{exo:[{y:1950,n:'Ferrari 166',hp:140,mk:'Ferrari',t:1963},{y:1964,n:'Ferrari 275 GTB',hp:280,mk:'Ferrari',t:1983},{y:1984,n:'Ferrari Testarossa',hp:390,mk:'Ferrari',t:2000}]},
  uk2:{}};
TIER81_REF.uk.exo=[{y:1958,n:'Aston Martin DB4',hp:240,mk:'Aston Martin',t:1960},{y:1961,n:'Jaguar E-Type',hp:265,mk:'Jaguar',t:1975},{y:1976,n:'Aston Martin V8',hp:310,mk:'Aston Martin',t:2000}];
TIER81_REF.de=Object.assign(TIER81_REF.de,{exo:[{y:1955,n:'Mercedes-Benz 300 SL',hp:215,mk:'Mercedes-Benz',t:1963},{y:1964,n:'Porsche 911',hp:130,mk:'Porsche',t:1974},{y:1975,n:'Porsche 911 Turbo',hp:260,mk:'Porsche',t:2000}]});
delete TIER81_REF.uk2;
for(const c in TIER81_REF){REF80[c]=REF80[c]||{};for(const k in TIER81_REF[c])if(!REF80[c][k])REF80[c][k]=TIER81_REF[c][k].map(r=>({...r,src81:1}));}
if(typeof TRIM_OF!=='undefined'){if(TRIM_OF.suvp===undefined)TRIM_OF.suvp=TRIM_OF.people;if(TRIM_OF.suvl===undefined)TRIM_OF.suvl=TRIM_OF.lux;if(TRIM_OF.exo===undefined)TRIM_OF.exo=TRIM_OF.sport;}
if(typeof HM_KIND80!=='undefined'){HM_KIND80.suvp=HM_KIND80.suvp||'suvp';HM_KIND80.suvl=HM_KIND80.suvl||'suvl';HM_KIND80.exo=HM_KIND80.exo||'exo';}
