// 0.83 (83.47): знак поворота — вместе с полосой; серия поворотов; три режима: либо знак, либо стрелки подсказок.   node game/test/turns83.js
require('./_sv83.js');require('./_race83.js');require('./harness.js')(`{${PRE83}${RPRE83}
  let ser=0,one=0,wr=[],far=[];for(const [id,y] of [['itgp',1995],['itgp',1968],['bgp',1995],['monaco',1968],['targa',1968],['jpgp',1990]]){const rc=RC83(id,y);if(!rc)continue;RACE83(rc,{seed:3});const me=R.me,T=R.trk,K=pathOf82(T,0).K;
    for(let i=0;i<T.n-200;i+=7){me.idx=i;me.segT=0;me.vx=40;me.ln83=null;const pn=paceNote(me);if(!pn)continue;const L=chain83(me,pn),A=turnsAhead83(me,6);if(L.length)ser++;else one++;
      for(let q=0;q<A.length;q++){const a=A[q],j=Math.round((i+(a[2]+a[3])/2/T.step))%T.n;let s=0;for(let d=Math.ceil(a[2]/T.step);d<a[3]/T.step;d++)s+=-K[(i+d)%T.n];if(Math.sign(s)!==a[0])wr.push(rc.key+' '+i);if(q&&a[2]<A[q-1][2])wr.push('порядок '+rc.key);}
      if(L.length>2)far.push(i);}R=null;}
  CK(!wr.length,'направление и порядок верны '+wr.slice(0,4));CK(ser>50&&one>50,'серий '+ser+', одиночных '+one);CK(!far.length,'не больше трёх знаков');
  newGame('ford','us','T','normal');AU.on.hint83='';CK(lineOn83()&&!signOn83(),'«Норма»: стрелки на дороге, без знака');G.diff='hist';CK(!lineOn83()&&signOn83(),'«Историк»: знак остаётся');for(const [m,s,l] of [['sign',1,0],['line',0,1],['off',0,0]]){AU.on.hint83=m;CK(signOn83()===!!s&&lineOn83()===!!l,'режим '+m);}AU.on.hint83='both';CK(lineOn83()!==signOn83(),'старый режим «оба» — одно из двух');AU.on.hint83='';
  END('turns83');}`);
