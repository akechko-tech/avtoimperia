// 0.80, блок 9 (8.20): легендарные сценарии в node — каждый открывается, бриф первой газетой, цель считается, полоска и итог рисуются.
//   node game/test/leg80.js            — все сценарии по 24 месяца
//   BOT=1 SEEDS=5 node game/test/leg80.js ford08 — помощник ведёт партию до конца сценария; звёзды по зёрнам
const A=process.argv.slice(2);
require('./harness.js')(`{
  let ok=0,bad=0;const CK=(c,n)=>{if(c)ok++;else{bad++;console.log('ПРОВАЛ: '+n);}};
  console.warn=function(){};console.error=function(){};ERRLOG.mute=1;BOTS_OFF=!process.env.BOT;
  START1895=false;const only=${JSON.stringify(A[0]||'')};
  CK(LEG80.length>=14,'сценариев: '+LEG80.length);
  CK(LEG80.every(L=>legP(L)),'у каждого сценария есть паспорт');
  CK(LEG80.filter(L=>L.easy).length===3||LEG80.filter(L=>L.easy).length===4,'«для начала» — три-четыре самых простых');
  CK(LEG80.every(L=>L.goals.length===3&&L.goals.every(g=>g.t&&g.by)),'у каждого три цели со сроком');
  if(!process.env.BOT){
  for(const L of LEG80){if(only&&L.id!==only)continue;
    let err='';try{legMake(L);}catch(e){err=e.message;}CK(!err&&G&&G.leg&&G.leg.id===L.id,L.id+': партия открывается '+err);if(err)continue;
    const s=G,P=legP(L);CK(s.y===(L.y!=null?L.y:P.y),L.id+': год старта '+s.y);CK(s.country===L.c,L.id+': страна');
    const b=legBrief(L);CK(/Цель/.test(b.text)&&/★★★/.test(b.text),L.id+': бриф с целью и тремя звёздами');
    let e2='';try{for(let i=0;i<24;i++){s.pending=[];step();}}catch(e){e2=e.message;}CK(!e2,L.id+': 24 месяца без ошибок '+e2);
    CK(Object.keys(s.leg.acc.y).length>=2,L.id+': выпуск по годам считается');
    const h=legBarHTML(s);CK(/Легендарный сценарий/.test(h)&&/★/.test(h),L.id+': полоска цели');
    CK(/Как было на самом деле/.test(legEndHTML(s)),L.id+': итог рисуется');CK(/Старт:/.test(legPassHTML(L)),L.id+': паспорт рисуется');
    console.log(L.id,s.y+'.'+(s.m+1),'выпуск',JSON.stringify(s.leg.acc.y),'звёзды',s.leg.st.join(','),'касса',Math.round(s.cash));}
  // бездельник звезды не берёт: ничего не делать — Форд 1908 за 6 лет
  {const L=legById('ford08');legMake(L);const s=G;s.helper=null;for(let i=0;i<20;i++){s.pending=[];step();}CK(legStarN(s)===0,'бездельник за 20 месяцев звёзд не берёт');}
  // счёт целей на подставных числах
  {const s=G;s.leg.acc.y={1914:240000};CK(legCheck(s,{k:'outY',v:230788,by:[1914,11]},1914*12+11),'outY считается');
   s.raceLog=[{key:'lemans-1966',place:1}];CK(legCheck(s,{k:'win',keys:['lemans-1966'],by:[1966,5]},0),'победа в гонке считается');
   s.leg.st=[1,1,1];s.leg.done=0;leg80Month(s);CK(s.leg.done===1&&fameList().some(f=>f.leg==='ford08'&&f.stars===3),'итог — в «Зал славы» со звёздами');}
  {legDiff='normal';legMake(legById('ford08'));const s=G,d1=s.pending.find(p=>/первый день/.test(p.title));
   CK(s.models[0].legend==='ford_t'&&/T/.test(s.models[0].name)&&s.ms>=3&&d1&&!/1899/.test(d1.text)&&/Цель сценария/.test(d1.text),'«Форд» 1908 (BrowserStack): первая машина — Model T, без вех «сотая/тысячная», в газете первого дня — цель сценария, без 1899 года');}
  }else{
    const L=legById(only||'volvo27'),seeds=+process.env.SEEDS||5,res=[];
    for(let k=0;k<seeds;k++){let a=(11+k*7)*7919%2147483647||1;Math.random=()=>{a=(a*16807)%2147483647;return a/2147483647;};
      legMake(L);const s=G;s.helper={on:1};const end=Math.max(...L.goals.map(legByI));let n=0;
      while(!s.leg.done&&!s.over&&n<600){s.pending=[];try{step();}catch(e){console.log('ошибка',e.message);break;}n++;}
      res.push(legStarN(s));console.log(L.id,'зерно',k,'звёзды',s.leg.st.join(','),'выпуск',JSON.stringify(s.leg.acc.y),process.env.MK?Object.keys(s.leg.acc.mk).filter(k=>k.startsWith(process.env.MK+'|')&&!k.includes('|m')).map(k=>k+':'+s.leg.acc.mk[k]).join(' '):'',(s.aeng||[]).map(e=>e.name+' '+e.hp+' '+(e.rev||1)).join(';'),(s.raceLog||[]).filter(e=>e.place===1).map(e=>e.key).join(' ').slice(0,600),(s.titles||[]).map(t=>t.id+t.y).join(' '),'касса',Math.round(s.cash),'долг',Math.round(s.loan||0));}
    const won=res.filter(x=>x>0).length;CK(won*2>seeds,L.id+': помощник берёт звезду в большинстве зёрен ('+won+' из '+seeds+')');}
  console.log((bad?'ПРОВАЛ':'OK')+': '+ok+' из '+(ok+bad));
}`);
