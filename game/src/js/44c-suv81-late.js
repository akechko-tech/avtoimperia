/* 0.81 · экономика (ТЗ 81.3): «Внедорожник» — то, что объявлено в файлах позже 10e3-suv81.js (эталоны REF80, TRIM_OF, HM_KIND80) */
// эталоны: мировой ряд и ряды стран
Object.assign(RIVAL_CAR,{suv:[[1970,'Range Rover',{e:'e23',g:'g7',c:'c21',k:'k4',b:'b77',w:'w12'}],[1994,'Toyota RAV4',{e:'e63',g:'g7',c:'c21',k:'k8',b:'b79',w:'w12'}]]});
const SUV_REF81={uk:[{y:1970,n:'Range Rover',hp:135,mk:'Land Rover',t:1988},{y:1989,n:'Land Rover Discovery',hp:111,mk:'Land Rover',t:2000}],ru:[{y:1977,n:'ВАЗ-2121 «Нива»',hp:75,mk:'ВАЗ',t:2000}],
  de:[{y:1979,n:'Mercedes-Benz G',hp:90,mk:'Mercedes-Benz',t:2000}],jp:[{y:1982,n:'Mitsubishi Pajero',hp:145,mk:'Mitsubishi',t:1993},{y:1994,n:'Toyota RAV4',hp:135,mk:'Toyota',t:2000}],
  us:[{y:1984,n:'Jeep Cherokee XJ',hp:105,mk:'Jeep',t:1990},{y:1991,n:'Ford Explorer',hp:155,mk:'Ford',t:2000,alt:{n:'Chevrolet Blazer',hp:195,mk:'Chevrolet'}}]};
for(const c in SUV_REF81){REF80[c]=REF80[c]||{};if(!REF80[c].suv)REF80[c].suv=SUV_REF81[c];}
if(typeof TRIM_OF!=='undefined'&&TRIM_OF.suv===undefined)TRIM_OF.suv=TRIM_OF.middle;if(typeof HM_KIND80!=='undefined'&&HM_KIND80.suv===undefined)HM_KIND80.suv='suv';
