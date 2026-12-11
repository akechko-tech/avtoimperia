/* ================= 0.80, блок 5 (ТЗ 8.39, п. 1): ДОЛЯ ГЕРОЯ В СМЕШАННЫХ СТРОКАХ СОПЕРНИКОВ =================
   Строка ввоза («Импорт из Америки», «Ввоз из Японии») и строка двух марок («Ford и Opel (Франция)») содержат и машины самого героя.
   Его доля в строке — это его место на рынке: соперником оно не считается (105p-own80.js, heroShare80).
   Чисел о составе ввоза по маркам для 12 стран за сто лет в источниках нет, поэтому доля — оценка «на проверку автору»:
     • строка ввоза из страны X — доля марки героя в выпуске всех марок страны X в тот же год (по таблицам соперников игры;
       отделения героя в стране X — тоже его: Ford (Кёльн) в ввозе из Германии — это Ford); ввоз из нескольких стран —
       среднее по странам-источникам;
     • строка двух марок — доля героя по выпуску этих марок у них дома;
     • лицензиаты и совместные заводы (Premier, британский Daimler, Лесснер, Dongfeng, Kia-Honda, Jialing, Hero Honda, Ideal Jawa) —
       чужие фирмы: доля героя — ноль, как и было;
     • «Новые заводы» Индии 1990-х (Hyundai, Daewoo, Honda, Ford) — доли по выпуску 1999 года (оценка). */
const OWN_MIX80=[   // [таблица, страна, строка, страны-источники] или [..., null, марки строки]
  ['cars','de','Импорт из США',['us']],['cars','de','Renault и Fiat (Германия)',null,['renault','agnelli']],['cars','de','Импорт из Японии',['jp']],
  ['cars','fr','Ford и Opel (Франция)',null,['ford@de,uk','opel']],['cars','fr','Импорт из Японии',['jp']],
  ['cars','uk','Toyota и Honda (Британия)',null,['toyoda','honda']],
  ['cars','it','Ford и Opel (Италия)',null,['ford@de,uk','opel']],['cars','it','Peugeot и Citroën (Италия)',null,['peugeot','citroen']],
  ['cars','ru','Импорт из Германии',['de']],['cars','ru','Импорт из Франции',['fr']],['cars','ru','Импорт из Америки',['us']],
  ['cars','jp','Импорт из Америки',['us']],['cars','jp','Импорт из Европы и Америки',['de','fr','uk','it','us']],
  ['cars','se','Импорт из Германии',['de']],['cars','se','Импорт из Америки',['us']],['cars','se','Импорт из Британии',['uk']],
  ['cars','se','Импорт из Франции и Италии',['fr','it']],['cars','se','Импорт из Японии',['jp']],
  ['cars','cz','Импорт из Франции и Америки',['fr','us']],['cars','cz','Volkswagen и Opel (импорт)',null,['opel','#de:Volkswagen']],['cars','cz','Renault и Fiat (импорт)',null,['renault','agnelli']],
  ['cars','kr','Импорт из Америки и Японии',['us','jp']],
  ['cars','cn','Импорт из Америки',['us']],['cars','cn','Импорт из Японии и Европы',['jp','de','fr','uk','it']],
  ['cars','in','Импорт из Британии и Америки',['uk','us']],
  ['moto','us','Ввоз из Британии',['uk']],['moto','us','Ввоз из Японии',['jp']],['moto','uk','Ввоз из Японии',['jp']],['moto','fr','Ввоз из Японии',['jp']],
  ['moto','de','Ввоз из Японии',['jp']],['moto','it','Ввоз из Японии',['jp']],['moto','ru','Ввоз из Америки',['us']],['moto','ru','Ввоз из Японии',['jp']],
  ['moto','ru','Jawa и ČZ (ввоз)',null,['janecek','#cz:ČZ']],['moto','jp','Импорт: Harley-Davidson и Indian',['us','uk']],
  ['moto','se','Импорт: британские и германские',['uk','de']],['moto','se','Импорт из Японии',['jp']],['moto','cz','Импорт из Японии и Италии',['jp','it']],
  ['moto','kr','Импорт: японские мотоциклы',['jp']],['moto','cn','Импорт',['us','uk','de','jp']],['moto','in','Импорт: BSA, Triumph, Norton',['uk']]];
const OWN_ZERO80=[  // чужие фирмы: лицензиаты и совместные заводы
  ['cars','uk','Daimler (Coventry)','maybach'],['cars','ru','Лесснер','maybach'],['cars','in','Premier Automobiles','dodge'],['cars','in','Premier Automobiles','agnelli'],
  ['cars','cn','Второй автозавод (Dongfeng)','citroen'],['moto','kr','Kia-Honda','honda'],['moto','cn','Jialing','honda'],['moto','in','Hero Honda и TVS','honda'],
  ['moto','in','Ideal Jawa и Escorts','janecek'],['moto','fr','Peugeot','peugeot']];   // мотоциклы Peugeot — Cycles Peugeot, отдельная от автомобильной фирма
OWN_SHARE80.push(['cars','in','Новые заводы: Hyundai, Daewoo, Honda, Ford','chung',{1995:0,1996:0,1998:0.3,2000:0.45}],
  ['cars','in','Новые заводы: Hyundai, Daewoo, Honda, Ford','ford',{1995:0,1996:0.1,1998:0.15,2000:0.15}],
  ['cars','in','Новые заводы: Hyundai, Daewoo, Honda, Ford','honda',{1996:0,1997:0.05,1998:0.1,2000:0.12}]);
// строки марки героя в стране o: дом (pk, HERO_BRAND) и отделения (pks)
// марка героя, перешедшая в другую строку: Benz & Cie. с 1926 года — Daimler-Benz (строка «Daimler», Mercedes-Benz)
const HERO_JOIN80={benz:[['maybach',1926]]};
function heroRowsAt80(tab,hero,o,y){let L=heroRowsIn80(tab,hero,o);for(const [k,y0] of (HERO_JOIN80[hero]||[]))if(y>=y0)L=L.concat(heroRowsIn80(tab,k,o));return L;}
function heroRowsIn80(tab,hero,o){const T=tab==='moto'?MCOMPS:COMPS,HB=(tab==='moto'?HERO_MBRAND:HERO_BRAND)[hero];
  return (T[o]||[]).filter(r=>r.pk===hero||(r.pks||[]).includes(hero)||(HB&&HB[0]===o&&HB[1]===r.n));}
function ownVol80(cp,y){try{return Math.max(0,compVol(cp,{y:Math.floor(y),m:6,models:[],dead:null}))||0;}catch(e){return 0;}}
// таблица {год: доля} — считается при первом обращении (по таблицам соперников, раз в два года)
function ownMixTab80(tab,hero,orig,names){const T=tab==='moto'?MCOMPS:COMPS,R={};
  for(let y=1895;y<=2000;y+=2){let h=0,all=0;
    // ввоз из нескольких стран: у каждой страны-источника равный вес (состава ввоза по странам в источниках нет)
    if(orig){let sh=0,n=0;for(const o of orig){let ho=0,ao=0;for(const r of (T[o]||[])){if(r.imp||/^(Импорт|Ввоз)/.test(r.n))continue;ao+=ownVol80(r,y);}
        for(const r of heroRowsAt80(tab,hero,o,y))ho+=ownVol80(r,y);if(ao>0){sh+=ho/ao;n++;}}h=n?sh/n:0;all=n?1:0;}
    else for(const k of names){let v=0;if(k[0]==='#'){const [o,n]=k.slice(1).split(':');for(const r of (T[o]||[]))if(r.n===n||r.n.startsWith(n))v+=ownVol80(r,y);}
        else{const [kk,oo]=k.split('@'),O=oo?oo.split(','):Object.keys(T);for(const o of O)for(const r of heroRowsAt80(tab,kk,o,y))v+=ownVol80(r,y);}all+=v;if(k.split('@')[0]===hero)h+=v;}
    R[y]=all>0?Math.round(1000*Math.min(1,h/all))/1000:0;}
  return R;}
const OWN_MIX80_MISS=[];
(function(){
  ownShareInit80();
  for(const [tab,c,n,h] of OWN_ZERO80){const cp=ownRow80(tab,c,n);if(!cp){OWN_MIX80_MISS.push(tab+':'+c+':'+n);continue;}(cp.hs=cp.hs||{})[h]=0;}
  for(const [tab,c,n,orig,names] of OWN_MIX80){const cp=ownRow80(tab,c,n);if(!cp){OWN_MIX80_MISS.push(tab+':'+c+':'+n);continue;}
    const heroes=names?names.filter(k=>k[0]!=='#').map(k=>k.split('@')[0]):Object.keys(tab==='moto'?HERO_MBRAND:HERO_BRAND).concat(ownHeroesIn80(tab,orig));
    cp.hs=cp.hs||{};
    for(const h of [...new Set(heroes)]){if(cp.hs[h]!=null)continue;if(orig&&!orig.some(o=>heroRowsAt80(tab,h,o,2000).length))continue;
      let cache=null;Object.defineProperty(cp.hs,h,{get(){return cache||(cache=ownMixTab80(tab,h,orig,names));},enumerable:true,configurable:true});}}})();
// герои, у которых в странах-источниках есть строка (pk или отделение)
function ownHeroesIn80(tab,orig){const T=tab==='moto'?MCOMPS:COMPS,S=new Set();for(const o of orig)for(const r of (T[o]||[])){if(r.pk)S.add(r.pk);(r.pks||[]).forEach(k=>S.add(k));}return [...S];}
