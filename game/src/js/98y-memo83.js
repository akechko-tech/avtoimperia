/* 0.83 (83.42, «рядом»): «Самая прибыльная» и другие подборы модели — с запоминанием: на время подбора партия и модели в серии не меняются,
   и расчёты, которые от проекта не зависят, делаются один раз (как подбор цены в 0.82, 62z-memo82.js). Партия 1971–1975 годов: 7–10 с → 1,3–2,8 с,
   модель та же до последнего знака (набор memo83.js). Пробная модель (номер −1, пробник, черновик) в ключ не идёт — считается заново. */
const M83={on:0,m:null,s:null,ids:null};
function m83Wrap(n,f){return function(){if(!M83.on)return f.apply(this,arguments);let k='';for(let i=0;i<arguments.length;i++){const a=arguments[i],t=typeof a;
  if(a===M83.s)k+='|s';else if(t==='string'||t==='number'||a==null||t==='boolean')k+='|'+a;else if(t==='object'&&a.id>0&&a.status&&!a.probe&&M83.ids.get(a.id)===a)k+='|m'+a.id;else return f.apply(this,arguments);}
  if(typeof REFC!=='undefined')k+='|'+REFC;let M=M83.m.get(n);if(!M)M83.m.set(n,M=new Map());if(M.has(k))return M.get(k);const v=f.apply(this,arguments);if(M83.m&&M83.on)M.set(k,v);return v;};}
'truckRef,truckCost,truckUseSh,eraParts,techYear,weakHp,wageBase,ownTax80,segIn80,modelExtrasP,modelExtrasB,modelExtras,unitCost,charOf,matCost,segOf,firmDuP,botExports,compVol,eqU,classScore,offerPrice,econCrowd,cpi,netPer,hpTyp'.split(',')
  .forEach(n=>{try{const f=eval(n);if(typeof f==='function')eval(n+'=m83Wrap("'+n+'",f)');}catch(e){errQuiet(e);}});
let M83_OFF=0;function m83On(s,fn){if(M83_OFF||M83.on)return fn();M83.on=1;M83.m=new Map();M83.s=s;M83.ids=new Map((s.models||[]).map(m=>[m.id,m]));try{return memo82On(s,fn);}finally{M83.on=0;M83.m=null;M83.s=null;}}
{const f0=autoDesign;autoDesign=function(kind,s,base,opt){if(base)return f0.apply(this,arguments);const a=arguments;return m83On(s,()=>f0.apply(this,a));};
  const g0=designValue;designValue=function(md,s,R){const a=arguments;return m83On(s,()=>g0.apply(this,a));};}
