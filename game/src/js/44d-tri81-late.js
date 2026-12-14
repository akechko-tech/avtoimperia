/* 0.81 · экономика, П-2 8.23 — поздняя часть вида «трёхколёсный грузовичок» (01d4-tri81.js, 105j2-tri81.js): эталоны своей страны. */
// эталоны своей страны: ФРГ, Италия, Индия, КНР (мотор — ближайший по мощности в каталоге)
{const R={de:[{y:1930,n:'Framo',hp:6,mk:'Framo',t:1948},{y:1949,n:'Tempo Hanseat',hp:14,mk:'Tempo',t:1956},{y:1955,n:'Goliath Goli',hp:14,mk:'Goliath',t:1961}],
    it:[{y:1948,n:'Piaggio Ape',hp:9,mk:'Piaggio',t:1955},{y:1956,n:'Piaggio Ape C',hp:10,mk:'Piaggio',t:2000}],
    in:[{y:1960,n:'Bajaj (по лицензии Piaggio)',hp:9,mk:'Bajaj',t:1961},{y:1962,n:'Bajaj Tempo Hanseat',hp:14,mk:'Bajaj Tempo',t:2000}],
    cn:[{y:1986,n:'Сельский трёхколёсник',hp:12,mk:'',t:2000}]};
  if(typeof REF80!=='undefined')for(const c in R){REF80[c]=REF80[c]||{};if(!REF80[c].tri)REF80[c].tri=R[c].map(r=>({...r,src81:1}));}}
if(typeof REF_CARLIKE81!=='undefined'&&!REF_CARLIKE81.includes('tri'))REF_CARLIKE81.push('tri');   // у эталона — свой малый мотор, не мотор грузовика
// моторы трёхколёсок (tri81) — только эталонам трёхколёсников: подбор мотора «по мощности» для легковых и грузовиков их не берёт
if(typeof refEngine80==='function'){const f0=refEngine80,T=ENGINES.filter(e=>e.tri81&&!e.own);refEngine80=function(hp,y,baseE){if(baseE&&baseE.tri81)return f0.apply(this,arguments);
  if(typeof REF_E_CACHE!=='undefined'&&REF_E_CACHE.has(hp+'|'+y+'|'+(baseE?baseE.id:'')))return f0.apply(this,arguments);   // из кэша — без перебора
  T.forEach(e=>{e.own=1;});try{return f0.apply(this,arguments);}finally{T.forEach(e=>{delete e.own;});}};}
