// 0.81 · экономика, П-2 Р7 — свой профиль преемника героя: личные черты основателя сходят, черты фирмы остаются, своё — по роли преемника.
//   node game/test/succ81.js
require('./harness.js')(`{
  let ok=0,bad=0;const CK=(c,n)=>{if(c){ok++;if(process.env.V)console.log('  ✓ '+n);}else{bad++;console.log('ПРОВАЛ: '+n);}};
  console.warn=function(){};console.error=function(){};ERRLOG.mute=1;START1895=false;
  newGame('maybach','de','','normal','');const s=G;const b0=PIONEERS.maybach.b;
  CK(bn('rd')===b0.rd,'до смены — КБ основателя ('+b0.rd+')');
  s.succ80={y:s.y,name:'Карл Майбах',role:'сын, инженер'};
  s.m=0;CK(Math.abs(bn('rd')-b0.rd*1.08)<1e-9,'в год смены: черта держится целиком, у преемника-инженера — КБ +8 %');
  s.y+=5;const r5=bn('rd');CK(r5<b0.rd*1.08&&r5>1.08,'через 5 лет у сына — половина ('+r5.toFixed(3)+')');
  s.y+=6;CK(Math.abs(bn('rd')-1.08)<1e-9&&Math.abs(bn('devCost')-1)<1e-9,'через 11 лет — личное сошло, остаётся своё преемника');
  newGame('ford','us','','normal','');const f=G;f.succ80={y:f.y,name:'Генри Форд II',role:'внук'};f.y+=20;
  CK(Math.abs(bn('lineCap')-PIONEERS.ford.b.lineCap)<1e-9&&Math.abs(bn('devCost')-1)<1e-9,'Форд: мощности (+15 %) остаются, «разработка дороже» сошла');
  CK(/Профиль после смены/.test(succ81HTML(f)),'строка в карточке «Путь героя»');
  console.log((bad?'ПРОВАЛОВ '+bad:'ok')+' · succ81 '+ok+'/'+(ok+bad));if(bad)process.exitCode=1;
}`);
