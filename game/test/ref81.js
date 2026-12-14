// 0.81 · экономика, ТЗ 81.28 — эталон особых видов в Китае и СССР не на кузове грузовика (ошибка 8.48), эталоны своего блока,
// окна «Как посчитано» не скрывают подмену и пишут «в степени», а не «вес N %».
//   node game/test/ref81.js
require('./harness.js')(`{
  let ok=0,bad=0;const CK=(c,n)=>{if(c){ok++;if(process.env.V)console.log('  ✓ '+n);}else{bad++;console.log('ПРОВАЛ: '+n);}};
  console.warn=function(){};console.error=function(){};ERRLOG.mute=1;
  const seed=k=>{let a=k;Math.random=()=>{a=(a*16807)%2147483647;return a/2147483647;};};seed(7);
  START1895=false;newGame('custom','cn','','normal','Т',{y0:1956});
  const kinds=Object.keys(RIVAL_CAR).filter(k=>!['moto','moside','scooter','moped'].includes(k));
  // 1. Китай и СССР, 1948–1990: кузов эталона — своего вида; у грузовика — «Грузовик 4 т» (КНР) и «Грузовик 3 т» (СССР)
  const wrong=[];let n=0;
  for(const c of ['cn','ru'])for(let y=1948;y<=1990;y+=2)for(const k of kinds){let r;try{r=rivalCar(k,y,c);}catch(e){wrong.push(c+y+k+' ошибка');continue;}const d=r[2];n++;
    if(k==='truck'){if(refRow80('truck',y,c)&&d.b!==(c==='cn'?'b92':'b8'))wrong.push(c+' '+y+' truck: '+d.b);continue;}
    if(d.b==='b92'||d.b==='b8'||(d.c==='c15'&&d.b!==(RIVAL_CAR[k].slice(-1)[0][2].b)))wrong.push(c+' '+y+' '+k+': кузов '+d.b+', рама '+d.c);}
  CK(!wrong.length&&n>1200,'КНР и СССР 1948–1990: у '+n+' эталонов особых видов кузов своего вида, у грузовика с рядом своей страны — её грузовой кузов'+(wrong.length?': '+wrong.slice(0,6).join('; '):''));
  // 2. мотор грузовика вместо легкового — не у штабной, такси, санитарной и вездехода
  const eng=[];for(const c of ['us','cn','ru','de'])for(const y of [1950,1956,1965])for(const k of ['staff','taxi','amb','jeep']){const e=byId(ENGINES,rivalCar(k,y,c)[2].e);if(e&&(e.heavy||/грузов/i.test(e.name)))eng.push(c+y+k+': '+e.name);}
  CK(!eng.length,'штабная, такси, санитарная и армейский вездеход — с легковым мотором'+(eng.length?': '+eng.slice(0,4).join('; '):''));
  const tr=[];for(const y of [1950,1956,1965])for(const k of ['truck','bus','fire','dump']){const e=byId(ENGINES,rivalCar(k,y,'us')[2].e);if(e&&/V8|V-8|Rocket/.test(e.name)&&!truckEng80(e))tr.push(y+k+': '+e.name);}
  CK(!tr.length,'у грузовика, автобуса, пожарной и самосвала легкового V8 в эталоне по-прежнему нет (8.48, п. 6)'+(tr.length?': '+tr.join('; '):''));
  // 3. эталоны своего блока (81.28 п. 2, 81.26 п. 4)
  const nm=(k,y,c)=>rivalCar(k,y,c)[1];
  CK(nm('staff',1956,'cn')==='ГАЗ-69'&&nm('jeep',1952,'cn')==='ГАЗ-67Б'&&nm('jeep',1970,'cn')==='Beijing BJ212','КНР: штабная и вездеход — ГАЗ-67Б, ГАЗ-69, с 1966 года BJ212 ('+nm('jeep',1952,'cn')+', '+nm('staff',1956,'cn')+', '+nm('jeep',1970,'cn')+')');
  CK(/БТР-152/.test(nm('apc',1958,'cn'))&&nm('apc',1956,'ru')==='БТР-152'&&nm('apc',1965,'ru')==='БТР-60П','бронетранспортёр: КНР — Type 56 (БТР-152), СССР — БТР-152, БТР-60П');
  CK(nm('bus',1955,'ru')==='ЗИС-155'&&nm('bus',1960,'ru')==='ЗИЛ-158'&&nm('bus',1975,'ru')==='ЛиАЗ-677','автобус СССР — ЗИС-155, ЗИЛ-158, ЛиАЗ-677');
  CK(nm('lux',1956,'cn')==='ЗИС-110','люкс КНР 1956 года — ЗИС-110, а не Chrysler Imperial ('+nm('lux',1956,'cn')+')');
  CK(nm('staff',1956,'us')!=='ГАЗ-69','в США эталон штабной — мировой ряд, а не ГАЗ-69');
  // 4. партия автора, октябрь 1956 года: штабная машина — соперник легковой массы, «Самая прибыльная» не берёт мотор 24 л. с.
  G.y=1956;G.m=9;const s=G;const md=autoDesign('staff',s,null,{cap:1});md.id=-5;md.name='проба';const C=classCompare(md,s,'cn'),R=xSide(C.ref.md,1956);
  CK(R.mass>1100&&R.mass<2600,'КНР, 1956: масса соперника штабной машины — легковая ('+Math.round(R.mass)+' кг; было 4 933 кг на кузове «Грузовик 4 т»)');
  const e=byId(ENGINES,md.e);CK(e&&engineHp(e,md)>=40,'«Самая прибыльная» штабная машина КНР 1956 года — мотор '+(e?e.name:'?')+' ('+(e?Math.round(engineHp(e,md)):0)+' л. с.), а не 24-сильный Volkswagen');
  CK(refBodyOdd81(md,s)==='','окно «Как посчитано»: у штабной машины соперник на своём кузове — предупреждения нет');
  const r0=rivalCar;rivalCar=function(k,y,c){const r=r0.apply(this,arguments);return k==='staff'?[r[0],r[1],{...r[2],b:'b92',c:'c15'},...r.slice(3)]:r;};
  let w='';try{w=refBodyOdd81(md,s);}finally{rivalCar=r0;}
  CK(/на кузове грузовика/.test(w),'если соперник окажется на кузове грузовика — окно пишет это первой строкой («'+w+'»)');
  // 5. подписи окон (81.28 п. 4)
  const D=xCharData(md,s,'ease'),html=xpopTable(D.rows,D.extra,'соперник',D.tot,'');
  CK(!/вес \\d+ %/.test(html),'в окне черты нет «вес N %»');
  const E=xCharData(md,s,'econ');CK(E.rows.some(r=>/ресурс шин/.test(r.l))&&!E.rows.some(r=>/в гонке/.test(r.l)),'«Экономичность»: «ресурс шин», без «в гонке» у штабной машины');
  const rep=E.rows.find(r=>/Ремонт/.test(r.l));CK(rep&&/ломается \\d+(,\\d)? из 100/.test(rep.tr)&&!(rep.ta===rep.tr&&C.ref.md&&Math.abs(charOf(md,1956).rel-charOf(C.ref.md,1956).rel)>0.004),'«Ремонт»: поломки с десятыми — '+(rep?rep.ta+' против '+rep.tr:'нет строки'));
  const S=xCharData(md,s,'safe');CK(S.rows.some(r=>/Закрытый кузов/.test(r.l)),'«Тормоза»: строка «Закрытый кузов» есть всегда, раз о ней пишет пояснение');
  console.log((bad?'ЕСТЬ ПРОВАЛЫ':'ВСЁ В ПОРЯДКЕ')+': ok '+ok+', провалов '+bad);
}`);
