// 0.81 · экономика, ТЗ 81.26 — военная техника: покупает армия, одна мерка, «что хочет армия», узлы по блоку.
//   node game/test/army81.js
require('./harness.js')(`{
  let ok=0,bad=0;const CK=(c,n)=>{if(c){ok++;if(process.env.V)console.log('  ✓ '+n);}else{bad++;console.log('ПРОВАЛ: '+n);}};
  console.warn=function(){};console.error=function(){};ERRLOG.mute=1;
  START1895=false;BOTS_OFF=true;newGame('custom','cn','','normal','Т',{y0:1956});const s=G;s.m=9;
  const mk=k=>{const md={...autoDesign(k,s,null,{cap:1}),id:-21,name:'проба',status:'dev'};return md;};
  const jeep=mk('jeep'),apc=mk('apc'),staff=mk('staff');
  CK(!jobFits('offroad',jeep)&&jobFits('jeep',jeep),'армейский вездеход берёт только армия — не гражданская работа «бездорожье»');
  const TH=truckHead({...jeep,price:refPrice(jeep,s)},s,refPrice(jeep,s));CK(TH&&TH.army81&&TH.un!=='т·км','строка под ценой — в мерке армии («'+(TH?TH.txt:'нет')+'»)');
  for(const [nm,md] of [['вездеход',jeep],['БТР',apc],['штабная',staff]]){const h=armyWantHTML81(md,s);
    CK(/Что хочет армия/.test(h)&&/Закупает/.test(h)&&/С чем сравнивает/.test(h)&&/Шанс получить заказ/.test(h),nm+': блок «Что хочет армия» — закупка в год, с чем сравнивает, шанс и объём заказа');}
  CK(/ГАЗ-69/.test(armyWantHTML81(jeep,s))&&/БТР-152/.test(armyWantHTML81(apc,s)),'соперник — машина своего блока: ГАЗ-69, БТР-152');
  CK(Math.abs(refPrice(apc,s)-refPrice(jeep,s))>1,'цена класса БТР — не цена джипа ('+Math.round(refPrice(apc,s))+' против '+Math.round(refPrice(jeep,s))+')');
  const ids=new Set([].concat(unlockedP(ENGINES,s),unlockedP(CHASSIS,s),unlockedP(BRAKES,s)).map(p=>p.id));
  CK(!['e18','e70','e19','c12','k7'].some(id=>ids.has(id)),'КНР 1956: мотор Mercedes-Benz и Volkswagen, гидропневматическая подвеска, дисковые тормоза недоступны');
  CK(!['e18','e19','c12','k7'].includes(staff.e)&&!['c12'].includes(staff.c)&&!['k7'].includes(staff.k),'«Самая прибыльная» штабная машина КНР 1956 — на узлах своего блока ('+staff.e+', '+staff.c+', '+staff.k+')');
  newGame('custom','us','','normal','Т',{y0:1956});const u=new Set(unlockedP(ENGINES,G).map(p=>p.id));CK(u.has('e18')||u.has('e70'),'в США западные узлы доступны, как раньше');
  console.log((bad?'ЕСТЬ ПРОВАЛЫ':'ВСЁ В ПОРЯДКЕ')+': ok '+ok+', провалов '+bad);
}`);
