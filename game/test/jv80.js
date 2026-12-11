// 0.80, блок 13 (4.22): совместный завод в Китае — открыт иностранцу с 1983 года, доля 25–50 %, выпуск растёт с долей своих деталей, дивиденды по доле.
//   node game/test/jv80.js
require('./harness.js')(`{let ok=0,bad=0;const CK=(c,n)=>{if(c)ok++;else{bad++;console.log('ПРОВАЛ: '+n);}};
  console.warn=function(){};ERRLOG.mute=1;BOTS_OFF=true;START1895=false;
  newGame('ford','us','','normal','');const s=G;s.y=1982;s.m=0;s.cash=5e8;const md=s.models[0];md.status='prod';md.price=8000;md.launched=mi(s);
  CK(!jvFree80(s).length,'в 1982 году партнёров нет');s.y=1985;
  CK(jvOpen80(s)&&jvFree80(s).map(p=>p.id).join()==='baic,saic','в 1985 году — Пекин и Шанхай');
  CK(Math.abs(jvCost80(s,JV80_P[1],0.5)-60e6)<1e6,'шанхайский завод — около $60 млн в ценах 1985 года');
  const c0=s.cash;CK(jvStart80(s,'saic',0.5,md.id)&&s.cash<c0,'договор подписан, деньги вложены');CK(!jvFree80(s).some(p=>p.id==='saic'),'партнёр занят');
  for(let i=0;i<120;i++){s.last={mk:{cn:{size:3000}}};s.m++;if(s.m>11){s.m=0;s.y++;}jvMonth80(s);}
  const J=s.jv80[0];CK(J.loc===0.9,'свои детали — 90 % за восемь лет');CK(J.y['1985']<J.y['1990']&&J.y['1990']<=J.y['1994'],'выпуск растёт с годами');
  CK(J.y['1993']/36000<=0.46,'доля в Китае — не больше 45 %');CK(J.div>0,'дивиденды идут');
  CK(/Совместный завод в Китае/.test(jvCardHTML80(s)),'карточка на «Рынке»');
  const g2=JSON.parse(JSON.stringify(s));g2.country='cn';CK(!jvOpen80(g2),'китайской фирме — нет');
  console.log((bad?'ПРОВАЛ':'OK')+': '+ok+' из '+(ok+bad));}`);
