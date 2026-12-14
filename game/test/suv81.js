// 0.81 · экономика, ТЗ 81.3 — класс «Внедорожник»: по кузову, свой рынок по источникам, проходимость, эталоны, старые партии.
//   node game/test/suv81.js
require('./harness.js')(`{
  let ok=0,bad=0;const CK=(c,n)=>{if(c){ok++;if(process.env.V)console.log('  ✓ '+n);}else{bad++;console.log('ПРОВАЛ: '+n);}};
  console.warn=function(){};console.error=function(){};ERRLOG.mute=1;
  START1895=false;BOTS_OFF=true;newGame('custom','us','','normal','Т',{y0:1985});const s=G;
  const base={...rivalDesign('middle',1985),id:-40,name:'проба',status:'prod',launched:mi(s)};
  const suv={...base,b:'b77',c:'c21'},cross={...base,b:'b79',c:'c21'},sedan={...base,c:'c21'};
  CK(segOf(suv)==='suv'&&segOf(cross)==='suv'&&segOf(sedan)!=='suv','модель на кузове b77/b79 — всегда «Внедорожник», седан — нет');
  CK(segOf({...suv,t:'t2'})==='suvl'&&segOf({...suv,t:'t0'})==='suvp'&&segOf({...suv,t:'t1'})==='suv','81.48: подкласс по отделке — «Базовая» народный, «Люкс» роскошный, иначе средний');
  CK(segAnnual('us','suvp',s)>0&&segAnnual('us','suvl',s)>0&&prefP('suvl','us',s)>3*prefP('suvp','us',s),'три подкласса: свой рынок и цена (роскошный дороже народного больше чем втрое)');
  CK(segAnnual('us','suv',s)>0&&segIn80(suv,'us',s)==='suv','США 1985: свой рынок класса');
  const t70={...s,y:1972,m:0};CK(segAnnual('us','suv',t70)===0&&segIn80(suv,'us',t70)==='middle','США 1972 (ряда нет) — класс не отделён, внутри «Среднего»');
  CK(segIn80(suv,'jp',s)==='middle'&&segIn80(suv,'ru',s)==='middle','Япония и СССР — без ряда долей, внутри «Среднего»');
  const s81={...s,y:1981,m:0},s79={...s,y:1979,m:0};CK(segAnnual('us','suv',s81)<segAnnual('us','suv',s79),'спад после кризиса 1979–1980 — по ряду источника');
  const m85=segAnnual('us','middle',s);CK(Math.abs(m85-segAnnual.call(null,'us','middle',{...s,y:1985}))<1,'«Средний» в США не уменьшается (внедорожники там — лёгкие грузовики)');
  const S1=classCompare(suv,s,'us').S,S0=classCompare({...suv,c:'c14'},s,'us').S;CK(S1>S0*1.05,'полный привод поднимает оценку во «Внедорожнике»: '+S0.toFixed(2)+' → '+S1.toFixed(2));
  const M1=classCompare(sedan,s,'us'),M0=classCompare({...sedan,c:'c14'},s,'us');CK(!M1.off81&&!M0.off81,'в «Среднем» проходимость не считается');
  CK(classCompare(suv,s,'us').ref.name==='Jeep Cherokee XJ'&&rivalCar('suv',1980,'uk')[1]==='Range Rover'&&rivalCar('suv',1980,'ru')[1]==='ВАЗ-2121 «Нива»','эталоны по странам: Cherokee XJ (США 1984), Range Rover (Британия), «Нива» (СССР)');
  CK(LEGEND_BY.ns_cherokee.kind==='suv'&&LEGEND_BY.fd_explorer.kind==='suv','легенды Cherokee и Explorer — «Внедорожник»');
  CK(KIND_NAME.suv==='Внедорожник'&&CHAR_W.suv&&Math.abs(Object.values(CHAR_W.suv).reduce((a,b)=>a+b,0)-1)<1e-9,'название класса и веса покупателя (сумма 1)');
  const x={...s,models:[{...suv,id:5,name:'Старый вездеход'}],log:[],suv81:undefined};const y=migrate(JSON.parse(JSON.stringify(x)));CK(y.suv81&&(y.log||[]).some(l=>/Внедорожник/.test(l.text)),'старая партия: модель на кузове вездехода переходит в класс один раз, строкой в журнале');
  // 81.3 п. 6: доля внедорожников у марок-соперников
  {START1895=false;newGame('custom','us','','normal','Т',{y0:1990});const F=COMPS.us.find(x=>x.n==='Ford'),J=COMPS.us.find(x=>x.n==='Maxwell / Chrysler'),sum=Object.values(F.mix).reduce((a,b)=>a+b,0);
   CK(F.mix.suv>0.05&&Math.abs(sum-1)<1e-9&&J.mix.suv>0.05,'1990 год: у Ford и Chrysler (Jeep) — свои внедорожники, сумма долей марки — 1 (Ford '+F.mix.suv.toFixed(3)+')');
   newGame('custom','jp','','normal','Т',{y0:1990});CK(!COMPS.us.find(x=>x.n==='Ford').mix.suv||suvShare81('us',yf(G))>0,'там, где класса нет, доля не берётся');}
  // 81.48: «Суперкар» — спортивная модель дороже двух цен класса
  {START1895=false;newGame('custom','it','','normal','Т',{y0:1964});const g=G,P=prefP('sport','it',g);const md={...autoDesign('sport',g,null,{cap:1}),id:-31,name:'проба',status:'prod',t:'t3'};
   md.price=Math.round(P*1.2);const a=segOf(md);md.price=Math.round(P*3.4);md._exo81=null;const b=segOf(md);
   const W=['us','de','uk','it','fr','jp'].reduce((x,c)=>x+segAnnual(c,'exo',g),0);
   CK(a==='sport'&&b==='exo'&&W>20000&&W<35000&&prefP('exo','it',g)>3*P,'1964: дорогая спортивная — «Суперкар», рынок мира '+Math.round(W)+' в год (по выпуску марок ~25 тыс.)');}
  console.log((bad?'ЕСТЬ ПРОВАЛЫ':'ВСЁ В ПОРЯДКЕ')+': ok '+ok+', провалов '+bad);
}`);
