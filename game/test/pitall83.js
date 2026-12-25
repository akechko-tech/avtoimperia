// курс — относительно дорожки: сама дорожка поворачивает вместе с трассой
// 0.83 (83.28, 83.15, 83.7): все карты с пит-лейном — игрок по кнопке заехал, обслужен, выехал; курс и высота без скачков; своё место в ряду.
//   node game/test/pitall83.js [часть карт, напр. 1/3]
require('./_sv83.js');require('./_race83.js');require('./harness.js')(`{${PRE83}${RPRE83}
  const seen=new Map(),ALL=RACES.concat(SER81_R.map((q,i)=>{try{return ser81Play(q,i)?ser81Race(q,i):null;}catch(e){return null;}}).filter(Boolean));for(const rc of ALL){let id;try{id=realIdOf(rc);}catch(e){}if(!id||seen.has(id)||!rc.t)continue;let c;try{c=trackCfg(rc);}catch(e){continue;}if(!c||!c.pits)continue;seen.set(id,rc);}
  const P=(process.argv[2]||'').split('/').map(Number),L=[...seen.values()].filter((x,i)=>!(P[1]>0)||i%P[1]===P[0]-1);let n=0,yawMax=0,yMax=0,yawBad=[],yBad=[],stuck=[],skip=0,msgs=0;
  for(const rc of L){let T;try{RACE83(rc,{seed:5});T=R.trk;}catch(e){R=null;skip++;continue;}if(!T.pit||!T.closed||T.cfg.laps<2){R=null;skip++;continue;}n++;const id=realIdOf(rc);
    const me=R.me;R.cars=[me];R.keep83=1;me.rel=1;me.wait=false;me.punctRate=0;me.fuel=60;me.tw=[60,60,60,60];twSync(me);R.t=20;R.time=20;if(R.scn){R.scn.greenAt=0;R.scn.st='go';}
    const ii=((Math.round((PITL.sA-330)/T.step)+(T.startIdx||0)*0)%T.n+T.n)%T.n;me.idx=ii;respawn(me);me.lap=0;me.vx=30;trackLocal(T,me);me.lap=0;me.autoPit=true;let was=0,done=false,y0=null,h0=null,ghost=0,mx=0,my=0;R.mode='drive';
    GO83(130,t=>{const c=R.me;if(c.lap<0)c.lap=0;if(c.pitRail){was=1;if(R.msgT>0&&/ВНЕ ТРАССЫ|СРЕЗАТЬ|МАРШАЛЫ/.test(R.msg||''))msgs++;const f8=c.pS/T.step,i8=((Math.floor(f8)%T.n)+T.n)%T.n,j8=(i8+1)%T.n,q8=f8-Math.floor(f8),yw=angWrap(c.yaw-Math.atan2(T.T[i8][0]+(T.T[j8][0]-T.T[i8][0])*q8,T.T[i8][1]+(T.T[j8][1]-T.T[i8][1])*q8));if(y0!==null){const d=Math.abs(angWrap(yw-y0))*57.3;if(d>mx)mx=d;const st=c.vx/30*0.16+0.02,dh=Math.abs(c.y-h0);if(dh-st>my)my=dh-st;}y0=yw;h0=c.y;}else{if(was&&t>3){done=true;return false;}y0=null;}return true;},1/30);
    if(!done)stuck.push(id+' '+(R&&R.me?'rail '+R.me.pitRail+' pS '+Math.round(R.me.pS||0)+' v '+R.me.vx.toFixed(1):''));yawMax=Math.max(yawMax,mx);yMax=Math.max(yMax,my);if(mx>1.5)yawBad.push(id+' '+mx.toFixed(1));if(my>0.04)yBad.push(id+' '+my.toFixed(2));R=null;}
  console.log('  карт '+n+' (пропущено '+skip+'), поворот курса за кадр ≤ '+yawMax.toFixed(1)+'°, скачок высоты ≤ '+yMax.toFixed(2)+' м');
  CK(!stuck.length,'застрявшие: '+stuck.slice(0,12).join('; '));CK(!yawBad.length,'рывок курса: '+yawBad.slice(0,12).join('; '));CK(!yBad.length,'скачок высоты: '+yBad.slice(0,12).join('; '));CK(!msgs,'надписи о трассе в пит-лейне: '+msgs);CK(n>=(P[1]>0?20:150),'карт проверено: '+n);
  END('pitall83');}`);
