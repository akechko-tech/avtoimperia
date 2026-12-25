// 0.83 (83.1): стартовое поле без деревьев и камней; вылет в любом месте — после «Вернуться на трассу» машина едет.   node game/test/stuck83.js
require('./_sv83.js');require('./_race83.js');require('./harness.js')(`{${PRE83}${RPRE83}
  const seen=new Set(),L=[];for(const rc of RACES){let id;try{id=realIdOf(rc);}catch(e){}const k=id||rc.t+'|'+rc.c+'|'+Math.floor(rc.y/25);if(seen.has(k)||['sprint','hill'].includes(rc.t))continue;seen.add(k);L.push(rc);}
  let n=0,b1=[],b2=[],m=0,b3=[];for(const rc of L){let T;try{RACE83(rc,{seed:5});T=R.trk;}catch(e){R=null;continue;}n++;
    for(let i=0;i<T.n;i++){if(!gridZone83(T,i))continue;for(const q of T.spr[i]||[])if(GRID83[q.t]&&(q.k==='W'?Math.hypot(q.wx-T.pts[i][0],q.wz-T.pts[i][2]):Math.abs(q.off))<T.W/2+7.9)b1.push(rc.key+' '+q.t+' '+q.off.toFixed(1));}
    if(T.real)for(const S of T.spr)for(const q of S)if(q.t==='cliff')b2.push(rc.key);
    if(m<200&&n%3===0){R.mode='drive';const me=R.me;for(const c of R.cars){c.wait=false;if(c.t0===null)c.t0=0;}if(R.scn){R.scn.greenAt=0;R.cars.forEach(c=>c.fm83=0);}for(const c of R.cars)if(c!==me){c.dnf='нет';c.x=c.z=9e5;}GO83(3);for(let k=0;k<10;k++){m++;const i=Math.floor((0.1+0.08*k)*(T.n-60)),p=T.pts[i],nn=T.N[i],o=(k%2?1:-1)*(T.W/2+3+k*2);me.dnf=null;me.fin=null;me.stopT=0;me.inWater=0;me.idx=i;me.x=p[0]+nn[0]*o;me.z=p[2]+nn[1]*o;me.vx=0;me.yaw=k;trackLocal(T,me);me.offIdx=-1;me.goodIdx=i;me.goodLap=me.lap;me.goodProg=me.prog;racerBackOnTrack(me,false);R.t=30;R.endT=undefined;R.keep83=1;
        const p0=me.prog;R.mode='watch';GO83(7);R.mode='drive';if(!(me.prog-p0>12)&&!me.dnf)b3.push(rc.key+' '+k+' +'+(me.prog-p0).toFixed(0)+' м, стоп '+(me.stopT||0).toFixed(0));}}R=null;}
  CK(!b1.length,'поле старта чисто: карт '+n+' '+b1.slice(0,5));CK(!b2.length,'отдельных скал на настоящем рельефе нет');CK(b3.length<=m*0.02,'вылетов '+m+', не поехали '+b3.length+' '+b3.slice(0,8).join('; '));
  END('stuck83');}`);
