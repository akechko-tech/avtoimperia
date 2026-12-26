// 0.83, ТЗ 83.46: «Мощности», польза гонки узлам своего вида, один титр за раз. node game/test/plant83.js
global.__S=require('./saves.js');
require('./harness.js')(`{
  let ok=0,bad=0;const CK=(c,n)=>{if(c){ok++;if(process.env.V)console.log('  ✓ '+n);}else{bad++;console.log('ПРОВАЛ: '+n);}};console.warn=function(){};ERRLOG.mute=1;
  for(const n of ['ford-1970-03','lamborghini-1968-05','ford-1957-06','volvo-1931-12']){const s=G=migrate(__S.read(n));const c=capEff(s),h=capHead83(s,c),k=capMade83(s);CK(!/undefined|NaN/.test(h+capUseHTML(s))&&(k&&k<c*.85?/за прошлый месяц/.test(h)&&/Завод может до/.test(h):/в месяц/.test(h)),n+': выпущено '+k+', может '+Math.round(c));
    const need=capNeed83(s);if(need>0&&s.cap>0){s.capBuild=[{units:Math.round(s.cap*4),left:6,t:6}];CK(capPlan83(s)<=need*1.5||/цех будет простаивать/.test(capWarn83(s)),n+': стройка вчетверо больше — предупреждение');s.capBuild=[];CK(capWarn83(s)==='',n+': без стройки — ничего');}}
  // гонка легковых не двигает мотоциклетный мотор и узлы двадцатилетней давности
  {const s=G=migrate(__S.read('lamborghini-1968-05')),md=s.models.find(m=>!isMoto(m)&&!isTruck(m)),me=ENGINES.find(e=>e.moto&&e.y>1960),old=ENGINES.find(e=>!e.moto&&e.y<1935&&e.y>1920),nw=ENGINES.find(e=>!e.moto&&e.y>=1960&&e.y<1969);
    s.rdept=Math.max(1,s.rdept||0);s.rd.racePjT=null;s.rd.projs=s.rd.projects=undefined;const L=[me,old,nw].map(e=>({kind:'part',id:e.id,name:e.name,need:10,prog:1,ck:'e'}));const a0=rdActive;rdActive=()=>L;try{raceTeamLearn(s,{key:'x',name:'x',y:s.y,km:500},[{you:true,md}]);}finally{rdActive=a0;}
    CK(L[0].prog===1&&L[1].prog===1&&L[2].prog>1,'гонка двигает только '+nw.name+': '+L.map(p=>p.prog.toFixed(2)).join(' / '));}
  console.log((bad?'ЕСТЬ ПРОВАЛЫ':'ВСЁ В ПОРЯДКЕ')+': ok '+ok+', провалов '+bad);if(bad)process.exitCode=1;
}`);
