// 0.83 (83.25): старт с ходу — лидер своего года, строй, обгона до флага нет.   node game/test/pace83.js
require('./_sv83.js');require('./_race83.js');require('./harness.js')(`{${PRE83}${RPRE83}
  const ALL=RACES.concat(SER81_R.map((q,i)=>{try{return ser81Play(q,i)?ser81Race(q,i):null;}catch(e){return null;}}).filter(Boolean));let n=0,old=[],pass=[],late=[],crash=[];
  const pick=[];const seen={};for(const rc of ALL){let S;try{S=scnFor(rc);}catch(e){continue;}if(!S||S.st!=='rolling')continue;n++;const k=Math.floor(rc.y/10)+'|'+(rc.track||rc.t||'');if(seen[k])continue;seen[k]=1;pick.push(rc);}
  console.log('  гонок со стартом с ходу: '+n+', в пробе '+pick.length);
  for(const rc of pick.slice(0,60)){let r;try{RACE83(rc,{seed:5,ai:1});}catch(e){crash.push(rc.key+': '+e.message);continue;}const P=R.pace,y=rc.y;if(!P){late.push(rc.key+': нет лидера');continue;}
    const S=R.scn,b=P.spec3.b,ok=y<1930?b==='b3':y<1946?b==='b10':y<1970?b==='b35':/b71|b78|b80/.test(b);if(!ok)old.push(rc.key+' '+b);if(!S.fm83){late.push(rc.key+': без строя');continue;}
    let t=0,over=0;while(S.greenAt===null&&t<20){R.t+=1/30;R.time+=1/30;raceTick(1/30);t+=1/30;for(const c of R.cars)if(R.pace&&S.greenAt===null&&c.prog>R.pace.prog-3)over++;}
    if(over)pass.push(rc.key);if(S.greenAt===null||t<3||t>12)late.push(rc.key+' '+t.toFixed(1)+' с');GO83(8);const off=R.cars.filter(c=>c.dnf).length;if(off>2)crash.push(rc.key+': сошли '+off);}
  CK(!old.length,'лидер — машина своих лет '+old.slice(0,5));CK(!pass.length,'до флага лидера никто не обогнал '+pass.slice(0,5));CK(late.length<=pick.length*0.1,'строй 3–12 с: исключений '+late.length+' '+late.slice(0,6).join('; '));CK(!crash.length,'после флага гонка идёт '+crash.slice(0,4).join('; '));
  END('pace83');}`);
