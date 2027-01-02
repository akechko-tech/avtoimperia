// 0.89 (89.3, 89.2 п. 1), замер, не набор: игрок с газом в пол в гонках «Формулы-1» на 2, 3 и 5 кругов, одна заправка по зову команды.
// Расход игрока против соперников, бензин на финише, что показывал указатель перед пустым баком; заодно — сколько гонки отнимает остановка.
//   node game/test/zamer89-fuel.js [ключи через запятую]      SRC=<папка js> — прежняя версия для замера «до»
require('./_sv83.js');require('./_race83.js');require('./harness.js')(`{${PRE83}${RPRE83}
  SCN_OFF=true;try{scnCap=()=>{};}catch(e){}
  const ALL=RACES.concat(SER81_R.map((q,i)=>{try{return ser81Play(q,i)?ser81Race(q,i):null;}catch(e){return null;}}).filter(Boolean));
  const KEYS=(process.argv[2]||'bgp-1994,monaco-1994,gpacf-1996,itgp-1998,jpgp-1999,monaco-1995:5,bgp-1997:5,indy-1995,indy-1968').split(',');
  const F89=globalThis.F89={rows:[]},md=a=>a.length?a.slice().sort((x,y)=>x-y)[Math.floor(a.length/2)]:NaN,NEW=typeof fuelState89==='function';
  for(const kk of KEYS){const [k,lp]=kk.split(':'),rc0=ALL.find(r=>r.key===k)||RC83(k.split('-')[0],+k.split('-')[1]);if(!rc0){console.log('нет гонки '+k);continue;}const rc=lp?Object.assign({},rc0,{laps:+lp}):rc0;
    RACE83(rc,{seed:7});const T=R.trk,me=R.me,L=T.cfg.laps,st=new Map(),stops=[];R.keep83=1;me.punctRate=0;me.rel=1;
    let st0,dry=null,okProg=-1e9,badOk=0,lap1=null,stopF=[],fAfter=null,called=0,minF=100,tight=0,low=0;const dt=1/30;
    for(let i=0;i<30*700&&R&&!R.done;i++){R.time+=dt;if(R.t<0)R.t=0;R.t+=dt;
      if(!me.dnf&&me.fin===null){if(!me.pitRail&&!me.autoPit&&R.pitSig&&R.pitSig.why&&R.pitSig.why.length&&pitOpen(me,T)){me.autoPit=true;me.pitCall=true;called++;}
        playerControl(me,dt);if(!me.apit&&!me.pitRail){me.player=false;aiControl(me,T,dt);me.player=true;if(me.brk<0.05&&!(me.stopT>0))me.thr=1;}}
      const f0=me.fuel,wasR=me.pitRail;raceTick(dt);if(!R)break;if(R.endT!==undefined)R.endT=99;
      if(me.fin===null&&!me.dnf){const s=NEW?fuelState89(me,T):(me.fuel>=fuelNeed(me,T)?'ok':'low');if(st0===undefined&&me.prog>50)st0=s;if(s==='ok'&&!me.pitRail)okProg=me.prog;if(s==='tight')tight++;if(s==='low')low++;if(me.fuel<minF)minF=me.fuel;
        if(me.fuel<=0&&!dry){dry={lap:me.lap,prog:me.prog,pitN:me.pitN||0};if(me.prog-okProg<T.len)badOk++;}
        if(lap1===null&&me.lap>=1&&!me.pitN)lap1=100-me.fuel;if(wasR&&!me.pitRail)fAfter=me.fuel;}
      let live=0;for(const c of R.cars){if(c.fin===null&&!c.dnf)live++;let q=st.get(c);if(!q)st.set(c,q={});if(c.pitRail&&!q.a){q.a=R.time;q.pr=c.prog;q.f=c.fuel;}if(!c.pitRail&&q.a){stops.push({t:R.time-q.a,d:c.prog-q.pr,you:c===me,f:q.f});q.a=0;}
        if(c!==me&&q.l1===undefined&&c.lap>=1&&!c.pitN)q.l1=100-c.fuel;}
      if(!live)break;}
    const F=R.cars.filter(c=>c.fin!==null),win=F.length?Math.min(...F.map(c=>c.fin)):NaN,v=T.raceLen/win,ai1=md([...st.values()].map(q=>q.l1).filter(x=>x!==undefined)),loss=md(stops.map(x=>x.t-x.d/v)),inLane=md(stops.map(x=>x.t));
    const row={k:kk,L,st0,lim:plLimit81(rc)||0,me1:lap1,ai1,fin:me.fin!==null,dnf:me.dnf||'',fuelEnd:me.fuel,minF,dry:!!dry,badOk,pitN:me.pitN||0,fAfter,called,win,loss,share:loss/win,inLane,nStops:stops.length,aiDry:R.cars.filter(c=>c!==me&&/топлив/.test(c.dnf||'')).length,can:me.canN||0,pen:(R.pen89||[]).length};F89.rows.push(row);
    console.log('  '+kk+' ('+L+' кр.'+(row.lim?', предел '+row.lim:'')+'): круг игрока '+(lap1===null?'—':lap1.toFixed(0))+' % бака, соперников '+ai1.toFixed(0)+' %; остановок игрока '+row.pitN+', после заправки '+(fAfter===null?'—':fAfter.toFixed(0))+' %; финиш '+(row.fin?'да, в баке '+me.fuel.toFixed(0)+' %':'НЕТ '+row.dnf)+', наименьшее '+minF.toFixed(0)+' %'+(dry?', БАК ПУСТ на круге '+(dry.lap+1)+' (остановок до того '+dry.pitN+')'+(badOk?', указатель обещал «хватит»':''):'')+'; соперников без топлива '+row.aiDry+
      ' | остановка: '+inLane.toFixed(1)+' с в пит-лейне, потеря '+loss.toFixed(1)+' с = '+(row.share*100).toFixed(1)+' % гонки ('+win.toFixed(0)+' с), штрафов '+row.pen);R=null;}
  if(globalThis.F89_DONE)globalThis.F89_DONE(F89,CK,END);}`);
