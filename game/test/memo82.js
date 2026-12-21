// 0.82: подбор цены с запоминанием даёт то же, что без него, и быстрее.   node game/test/memo82.js
const fs=require('fs'),z=require('zlib'),path=require('path');const D=path.join(__dirname,'saves');global.SV82={};
for(const f of fs.readdirSync(D)){const t=fs.readFileSync(path.join(D,f),'utf8').trim();if(/^AVTZ:/.test(t))SV82[f.replace('.txt','')]=z.gunzipSync(Buffer.from(t.split(':')[1],'base64')).toString();}
require('./harness.js')(`{let ok=0,bad=0;const CK=(c,n)=>{if(c)ok++;else{bad++;console.log('ПРОВАЛ: '+n);}};console.warn=()=>{};CT_LAZY=true;let T0=0,T1=0;
  for(const n in SV82){try{G=migrate(JSON.parse(SV82[n]));}catch(e){continue;}if(G.over||G.mode==='racer')continue;G.pending=[];const s=G,act=s.models.filter(m=>m.status==='prod');if(!act.length)continue;
    act.forEach(m=>bestPriceFor(m,s));
    const run=off=>{const on0=memo82On;const t=Date.now(),R=act.slice(0,6).map(m=>{BP_CACHE.clear();if(off){MEMO82.on=1;MEMO82.m={has:()=>false,get:()=>{},set:()=>{}};MEMO82.s=s;}try{return JSON.stringify(bestPriceFor(m,s));}finally{if(off){MEMO82.on=0;MEMO82.m=null;}}});return {R,t:Date.now()-t};};
    const a=run(true),b=run(false);T0+=a.t;T1+=b.t;CK(JSON.stringify(a.R)===JSON.stringify(b.R),n+': цена и прибыль те же — '+a.R.find((x,i)=>x!==b.R[i])+' / '+b.R.find((x,i)=>x!==a.R[i]));console.log('  '+n+': '+a.t+' → '+b.t+' мс');}
  // реклама: тот же бюджет, что без запоминания
  let A0=0,A1=0;for(const n in SV82){try{G=migrate(JSON.parse(SV82[n]));}catch(e){continue;}if(G.over||G.mode==='racer')continue;const s=G;if(!s.models.some(m=>m.status==='prod'))continue;
    const run=off=>{adEff80.k=null;const t=Date.now();if(off){MEMO82.on=1;MEMO82.m={has:()=>false,get:()=>{},set:()=>{}};MEMO82.s=s;}try{return {j:JSON.stringify(adEff80(s)),t:Date.now()-t};}finally{if(off){MEMO82.on=0;MEMO82.m=null;}}};
    run(false);const a=run(true),b=run(false);A0+=a.t;A1+=b.t;CK(a.j===b.j,n+': реклама та же — '+a.j+' / '+b.j);}
  CK(A1<A0*0.75,'реклама быстрее: '+A0+' → '+A1+' мс');console.log('  реклама: '+A0+' → '+A1+' мс');
  CK(T1<T0*0.75,'быстрее: '+T0+' → '+T1+' мс');console.log(bad?'ПРОВАЛОВ: '+bad:'memo82: ok '+ok+', '+T0+' → '+T1+' мс');if(bad)process.exitCode=1;}`);
