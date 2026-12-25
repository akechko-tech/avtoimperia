// 0.83 (83.42): подбор модели с запоминанием даёт ту же модель, что без него, и быстрее.   node game/test/memo83.js
require('./_sv83.js');require('./harness.js')(`{${PRE83}let A=0,B=0;
  for(const n of ['ford-1957-06','ford-1970-03','honda-1971-04','toyoda-1961-06','volvo-1931-12']){LOAD(n);const s=G;for(const k of ['people','middle']){
    M83_OFF=1;let t=Date.now();const a=JSON.stringify(autoDesign(k,s,null,{cap:true}));A+=Date.now()-t;M83_OFF=0;t=Date.now();const b=JSON.stringify(autoDesign(k,s,null,{cap:true}));B+=Date.now()-t;CK(a===b,n+' '+k+': модель та же');}}
  CK(B<A*0.8,'быстрее: '+A+' → '+B+' мс');console.log('  '+A+' → '+B+' мс');END('memo83');}`);
