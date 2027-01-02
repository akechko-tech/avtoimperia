// 0.89 (89.1, 89.2), замер, не набор: заезды в боксы на картах с пит-лейном за стенкой — ранний и поздний, 100, 160 и 250 км/ч; игрок сам,
// игрок на автопилоте, соперник. Сколько метров машина перекрывает стенку, скорость на черте и между чертами, «проехали съезд», штрафы.
//   node game/test/zamer89-pits.js [f1 | часть a/b] [V]      SRC=<папка js> — прежняя версия для замера «до»
require('./_sv83.js');require('./_race83.js');require('./harness.js')(`{${PRE83}${RPRE83}
  SCN_OFF=true;try{scnCap=()=>{};}catch(e){}
  const ALL=RACES.concat(SER81_R.map((q,i)=>{try{return ser81Play(q,i)?ser81Race(q,i):null;}catch(e){return null;}}).filter(Boolean));
  const arg=process.argv[2]||'f1',VB=process.argv[3]==='V';let L;
  if(arg==='f1')L=['monaco-1994','bgp-1994','gpacf-1994','degp-1994','begp-1994','itgp-1994','jpgp-1994','indy-1995'].map(k=>ALL.find(r=>r.key===k)||RC83(k.split('-')[0],+k.split('-')[1])).filter(Boolean);
  else{const seen=new Map();for(const rc of ALL){let id;try{id=realIdOf(rc);}catch(e){}if(!id||!rc.t)continue;let c;try{c=trackCfg(rc);}catch(e){continue;}if(!c||!c.pits)continue;const k=id+'|'+(plLimit81(rc)?1:0);if(!seen.has(k))seen.set(k,rc);}
    const P=arg.split('/').map(Number),ids=arg.startsWith('ids:')?arg.slice(4).split(','):null;L=[...seen.values()].filter((x,i)=>ids?ids.includes(realIdOf(x)):!(P[1]>0)||i%P[1]===P[0]-1);}
  const Z89=globalThis.Z89={maps:0,runs:0,wallM:0,wallRuns:0,over:0,overMax:0,stuck:[],miss:{},in:{},pen:{},wallEx:[],overEx:[],rows:[],hudBad:0,lim:0,n100:0,in100:0};const NEW=typeof pitHudTxt89==='function';
  const wallAt=(T,s)=>{const f=s/T.step,i=((Math.floor(f)%T.n)+T.n)%T.n,j=(i+1)%T.n,t=f-Math.floor(f),a=T.plWall[i],b=T.plWall[j];return a>0&&b>0?a+(b-a)*t:0;};
  const inWall=(T,c)=>{const sd=T.pl.sd,s=c.pitRail?c.pS:pitS(T,c),lat=c.pitRail?c.pLat:c.lat*sd,h=plLen81(c)/2;for(const q of [-1,-0.5,0,0.5,1]){const w=wallAt(T,s+q*h),l=lat+(c.pitRail?plFast81(T.pl,s+q*h,T.W)-plFast81(T.pl,s,T.W):0);if(w>0&&l+0.9>w&&l-0.9<w+0.45)return true;}return false;};
  const put=(T,c,s,lat,v)=>{if(c.pitRail)pitOff83(c);const n=T.n,i=((Math.round(s/T.step)%n)+n)%n;c.idx=i;respawn(c);const N=T.N[i],sd=T.pit.sd;c.x+=N[0]*lat*sd;c.z+=N[1]*lat*sd;c.vx=v;c.lap=0;c.fin=null;c.dnf=null;c.dmg=0;c.stopT=0;c.svc=0;c.ghostT=0;c.pitN=0;c.pitT=0;
    c.autoPit=false;c.pitCall=false;c.apit=0;c.wantPit=false;c.go83=0;c.rel=1;c.ho89=null;c.wp89=0;c.pen89=0;c.penN89=0;c.missT89=undefined;c.missN89=0;c.ln89=0;c.fuel=60;c.tw=[30,30,30,30];c.tp=[0,0,0,0];twSync(c);c.punct=false;c.wait=false;c.punctRate=0;c.heat=20;c.crashN=0;c.inWater=0;c.laneT=undefined;
    if(c.gr){let g=c.gr.length;while(g>1&&v<c.gr[g-2]*0.8)g--;c.gear=g;}trackLocal(T,c);c.lap=0;c.npP=c.prog;c.npT=0;c.stuck=0;c.offIdx=-1;};
  for(const rc0 of L){const rc=Object.assign({},rc0,{laps:Math.max(3,rc0.laps||0)});let T;try{RACE83(rc,{seed:5});T=R.trk;}catch(e){R=null;continue;}if(!T.pit||!T.closed||T.cfg.laps<2||!T.pl||T.pl.form!=='lane'){R=null;continue;}
    Z89.maps++;if(plLimit81(rc))Z89.lim++;const id=realIdOf(rc),P=T.pl,me=R.me,sd=P.sd,W=T.W,lim0=plLimit81(rc)||(pitProc81(rc)&&pitProc81(rc).vlim)||0;R.cars=[me];R.keep83=1;if(R.scn){R.scn.greenAt=0;R.scn.st='go';}
    const row={id,y:rc.y,lim:lim0,wall:0,over:0,miss:0,pen:0,t:[]},ZN=()=>typeof plZone89==='function'?plZone89(T):{a:P.sIn,b:P.sOut0};/* черты предела */
    for(const who of ['hand','auto','ai'])for(const when of ['early','late'])for(const kmh of [100,160,250]){const v=kmh/3.6,key=who+'-'+when;if(process.env.TR&&process.env.TR!==id+' '+key+' '+kmh)continue;Z89.runs++;
      R.mode=who==='ai'?'watch':'drive';R.t=20;R.time=20;R.msg='';R.msgT=0;R.pen89=null;R.done=false;
      if(who==='hand')put(T,me,when==='early'?PITL.sA+8:PITL.sIn-12,W/2+1.2,v);
      const dTrig=when==='early'?v*v/14+460:60;let trig=who==='hand';
      if(who!=='hand'){put(T,me,PITL.sA-dTrig-150,0,Math.min(v,25));me.fuel=100;me.tw=[5,5,5,5];twSync(me);}
      let run=0,wallOff=0,wallAt0='',was=0,done=false,wallM=0,vLine=-1,vMax=0,missed=false,ps=null,t0=R.time,tIn=0,tOut=0;const lim=lim0?pitVLim(me):0;
      const GO=(sec,fn,dt)=>{const n=Math.round(sec/dt);for(let i=0;i<n&&R&&!R.done;i++){R.time+=dt;R.t+=dt;
          if(!trig){me.plan83=null;let d=PITL.sA-pitS(T,me);if(d<-T.len/2)d+=T.len;if(d<=dTrig){trig=true;me.vx=v;if(who==='auto')me.autoPit=true;me.pitCall=true;}}
          if(R.mode==='drive'){if(trig)playerControl(me,dt);if(who==='auto'&&!me.apit&&!me.pitRail||!trig){me.player=false;aiControl(me,T,dt);me.player=true;}}raceTick(dt);if(R&&R.endT!==undefined)R.endT=99;if(!R||fn(i*dt)===false)break;}};
      const TR=(process.env.TR||process.env.TRK)===id+' '+key+' '+kmh;let trN=0;GO(150,t=>{const c=me;if(TR&&trN++%6===0)console.log('     t '+t.toFixed(1)+' s '+(c.pitRail?c.pS:pitS(T,c)).toFixed(0)+' lat '+(c.pitRail?c.pLat:c.lat*sd).toFixed(1)+' v '+Math.round(c.vx*3.6)+' rail '+c.pitRail+' apit '+c.apit+' auto '+c.autoPit+' want '+c.wantPit+' круг '+c.lap+' ho '+JSON.stringify(c.ho89)+' '+(R.msgT>0?R.msg:'')+' '+(c.dnf||'')+(c.stopT>0?' stop '+c.stopWhy:''));if(c.lap<0)c.lap=0;if(/ПРОЕХАЛИ СЪЕЗД/.test(R.msg||'')&&R.msgT>0)missed=true;const s=c.pitRail?c.pS:pitS(T,c);if(trig&&ps!==null&&!c.pitRail)run+=Math.min(20,Math.abs(s-ps));
        if(inWall(T,c)){const dm=ps===null?0:Math.min(5,Math.abs(s-ps));if(c.pitRail)wallM+=dm;else wallOff+=dm;if(!wallAt0)wallAt0=(c.pitRail?'рельс '+c.pitRail:'трасса')+' s '+Math.round(s)+' lat '+(c.pitRail?c.pLat:c.lat*sd).toFixed(1)+' стенка '+wallAt(T,s).toFixed(1);}ps=s;
        if(NEW&&who!=='ai'){const tx=pitHudTxt89();if(!lim?tx!=='':c.pitRail===1&&(c.pS<ZN().a?!/^СЪЕЗД В БОКСЫ · тормозите до /.test(tx):!/^ПИТ-ЛЕЙН · не больше /.test(tx)))Z89.hudBad++;}
        if(c.pitRail){if(!was){was=1;tIn=R.time;}if(lim&&c.pS>=ZN().a&&c.pS<=ZN().b){if(vLine<0)vLine=c.vx;if(c.vx>vMax)vMax=c.vx;}}
        else{if(was){done=true;tOut=R.time;return false;}if(who!=='ai'&&!c.apit&&!c.autoPit)c.thr=0;if(run>dTrig+(P.s1-PITL.sA)+80&&who!=='hand'||who==='hand'&&run>(P.s1-PITL.sA)+80)return false;if(c.dnf||c.vx<0.3&&R.time-t0>8)return false;}return true;},1/30);
      const pen=!!(R.pen89&&R.pen89.length)||me.penN89>0;
      if(was&&!done)Z89.stuck.push(id+' '+key+' '+kmh+' rail '+me.pitRail+' pS '+Math.round(me.pS||0));
      Z89.in[key]=(Z89.in[key]||0)+(was?1:0);if(kmh===100&&when==='early'&&who!=='auto'){Z89.n100++;if(was&&done)Z89.in100++;}if(missed||(!was&&who!=='hand'))Z89.miss[key]=(Z89.miss[key]||0)+1;if(pen)Z89.pen[key]=(Z89.pen[key]||0)+1;
      if(wallM>0.3){Z89.wallM+=wallM;Z89.wallRuns++;row.wall+=wallM;if(Z89.wallEx.length<14)Z89.wallEx.push(id+' '+key+' '+kmh+': '+wallM.toFixed(0)+' м ('+wallAt0+')');}
      if(wallOff>0.3){Z89.offM=(Z89.offM||0)+wallOff;Z89.offRuns=(Z89.offRuns||0)+1;if(VB)console.log('   вне рельса у стенки '+wallOff.toFixed(0)+' м: '+wallAt0);}
      const ov=lim&&vMax>0?(vMax-lim)*3.6:0,lateOk=pen||(when==='late'&&who!=='ai'&&who!=='auto'?true:false);
      if(ov>2){row.over=Math.max(row.over,ov);if(!(pen)){Z89.over++;Z89.overMax=Math.max(Z89.overMax,ov);if(Z89.overEx.length<14)Z89.overEx.push(id+' '+key+' '+kmh+': +'+ov.toFixed(0)+' км/ч, на черте '+Math.round(vLine*3.6));}}
      if(missed)row.miss++;if(pen)row.pen++;if(VB)console.log('   '+id+' '+key+' '+kmh+': '+(was?'рельс':'мимо')+(missed?' ПРОЕХАЛИ':'')+' стенка '+wallM.toFixed(1)+' м'+(lim?' черта '+Math.round(vLine*3.6)+' макс '+Math.round(vMax*3.6)+' (предел '+Math.round(lim*3.6)+')':'')+(pen?' ШТРАФ':'')+(done?' '+(tOut-tIn).toFixed(1)+' с':was?'':' [s '+Math.round(pitS(T,me))+' v '+Math.round(me.vx*3.6)+' круг '+me.lap+' want '+me.wantPit+' '+(me.dnf||'')+' t '+(R.time-t0).toFixed(0)+']'));}
    Z89.rows.push(row);console.log('  '+id+' '+rc.y+(lim0?' предел '+lim0:'')+': стенка '+row.wall.toFixed(0)+' м, сверх предела +'+row.over.toFixed(0)+' км/ч, мимо '+row.miss+', штрафов '+row.pen+'  [съезд '+Math.round(P.s0)+' черта '+Math.round(P.sIn)+' стенка '+(P.w0!==undefined?Math.round(P.w0):'?')+' выезд '+Math.round(P.sOut0)+'…'+Math.round(P.s1)+(lim0?', предел '+Math.round(ZN().a)+'…'+Math.round(ZN().b):'')+', '+P.src+']');R=null;}
  console.log('карт '+Z89.maps+', заездов '+Z89.runs+'; в стенке: '+Z89.wallRuns+' заездов, '+Z89.wallM.toFixed(0)+' м; выше предела без штрафа: '+Z89.over+' (до +'+Z89.overMax.toFixed(0)+' км/ч); застряли: '+Z89.stuck.length);
  console.log('вне рельса (удар о стенку с трассы): '+(Z89.offRuns||0)+' заездов, '+(Z89.offM||0).toFixed(0)+' м');console.log('взяты на рельс: '+JSON.stringify(Z89.in)+'\\nмимо: '+JSON.stringify(Z89.miss)+'\\nштрафы: '+JSON.stringify(Z89.pen));
  if(Z89.wallEx.length)console.log('стенка: '+Z89.wallEx.join('; '));if(Z89.overEx.length)console.log('предел: '+Z89.overEx.join('; '));if(Z89.stuck.length)console.log('застряли: '+Z89.stuck.slice(0,10).join('; '));
  if(globalThis.Z89_DONE)globalThis.Z89_DONE(Z89,CK,END);}`);
