// 0.84: способности от вождения, ранние годы частником, своя гоночная команда. node game/test/team84.js
require('./_sv83.js');require('./_race83.js');const C=require('./_c84.js');
require('./harness.js')(`{${PRE83}${RPRE83}${C}
  const seed=z=>{Math.random=(()=>{let a=(z*7919)%2147483647||1;return()=>{a=(a*16807)%2147483647;return a/2147483647;};})();};SCN_OFF=true;
  // способности: чистая езда прибавляет, грубая отнимает
  const drive=rough=>{seed(5);racerNew('custom','uk',1968,'Т','normal');G.pending=[];sign84(G,{...seats84('f3_84',1968)[2],y0:1968,yTo:1968,sal:100,sh:.3,bonus:0,lead:0},1);G.pending=[];const rc=rounds84('f3_84',1968)[1];G.m=rc.m;RACE84=rc;RRS={key:rc.key,works:G.racer.team.n};const a0=Object.assign({},atInit84(G.racer));
    startRace({rc,mode:'drive',racer:1,entries:[{drv:'me',md:racerRaceMd(G,rc),prep:aiPrep(rc),tyre:'soft',gear:0,works:G.racer.team.n}]});R.t=0;let k=0;const dt=1/30;
    while(R&&!R.done&&k++<30000){R.t+=dt;R.time+=dt;const m=R.me;aiControl(m,R.trk,dt);if(rough){if(k%240<50){m.st=m.st+.25;m.thr=1;m.brk=0;}if(k%200<20){m.brk=1;m.thr=0;}}raceTick(dt);if(R&&R.me.fin!==null&&R.me.fin!==undefined&&!R.done)finishRace(false);if(R&&R.me.dnf&&!R.done)finishRace(false);}
    const X=G.racer;R=null;return {brk:X.at.brk-a0.brk,sum:ATTR81_K.reduce((a,q)=>a+X.at[q]-a0[q],0),sk:X.sk};};
  const c=drive(0),g=drive(1);CK(c.sum>g.sum+.5&&c.brk>g.brk,'чистая езда: '+c.sum.toFixed(1)+', грубая: '+g.sum.toFixed(1)+'; торможение '+c.brk.toFixed(1)+' и '+g.brk.toFixed(1));
  // ранние годы: свои гонки дома, без заводской команды; карьера идёт
  for(const [n,y,z] of [['fr',1902,3],['us',1908,4],['it',1925,5],['uk',1934,6]]){const L=(()=>{seed(1);racerNew('custom',n,y,'Т','normal');return RACES.filter(r=>r.ser81==='loc_84'&&r.y===y&&racerPrivOk(r)).length;})();CK(L>=3,n+' '+y+': клубных гонок дома — '+L);
    seed(z);racerNew('custom',n,y,'Т','normal');G.pending=[];const O=racerCarOffers(G).map((o,i)=>[o.val,i]).filter(o=>o[0]<G.cash).sort((a,b)=>b[0]-a[0]);CK(O.length>0,n+' '+y+': машина по карману есть');}
  // своя команда: основать, купить машину, довести узел, нанять, прожить годы
  const own=(n,y,ser,me,z,yrs)=>{seed(z);racerNew('custom',n,y,'Тест Гонщик','normal');const s=G,X=s.racer;X.sk=.8;atSync84(X);X.rate=50;X.fame=30;s.cash=Math.round(zt84(s,ser,y)*5);if(!tmFound84(s,ser,'Тест Рейсинг'))return null;s.pending=[];X.tm.me=me;carBuy84(s,0);const T=X.tm;let er='',w=0;
    for(let i=0;i<yrs*12&&tm84(s)&&!s.over;i++){let q=0;while(s.pending.length&&q++<20){const e=s.pending[0];resolve(e.choices[0][1]);if(s.pending[0]===e)s.pending.shift();}if(!tm84(s))break;const M=T.drv.length<(me?1:2)&&T.cars.length>(me?1:0)?drvMarket84(s).filter(p=>p.ok&&p.sal*12<s.cash*.3):[];if(M[0])drvHire84(s,M[0].id);const b=tmCars84(s)[0];if(s.m===10){const O=carOffers84(s),k=O.findIndex(o=>o.price<s.cash*.7&&(!b||o.q0>carQ84(b,s.y+1)+.03));if(k>=0){if(T.cars.length>2)tmCarSell84(s,T.cars[0].id);carBuy84(s,k);}}if(b&&!T.proj)uStart84(s,b.id,['e','b','c'][i%3]);
      try{step();}catch(e){er=e.stack.slice(0,300);break;}}
    while(s.pending.length)s.pending.shift();return {er,s,T,st:Object.values(T.yr).reduce((a,o)=>a+o.st,0),ok:!!tm84(s)};};
  for(const [n,y,ser,me,z] of [['uk',1962,'f3_84',1,1],['it',1970,'f1',1,3],['us',1980,'champ',1,7],['uk',1988,'f1',0,6]]){const r=own(n,y,ser,me,z,4);CK(r&&!r.er,ser+' '+y+': без ошибок '+(r?r.er:'не основана'));if(!r)continue;CK(r.ok&&r.st>=12&&!r.s.over,ser+' '+y+(me?', хозяин за рулём':', ведут пилоты')+': команда жива, стартов '+r.st+', касса '+Math.round(r.s.cash));CK(r.s.racer.led[y+1]&&Object.keys(r.s.racer.led[y+1]).some(k=>/^t/.test(k)),ser+' '+y+': статьи команды в «Финансах»');
    if(ser==='f1'&&me){const J=JSON.parse(JSON.stringify(r.s));G=migrate(J);CK(tm84(G)&&tmCars84(G).length===tmCars84(r.s).length,'команда после загрузки на месте');const t=teams84(G,'f1',G.y-1);CK(t.some(o=>o.n==='Тест Рейсинг'),'команда — в зачёте команд');
      // двое в поле, без своих двойников
      const T=G.racer.tm;while(tmCars84(G).length<2){G.cash=1e9;carBuy84(G,0);}T.drv=[];drvHire84(G,drvMarket84(G).find(p=>p.ok).id);const rc=rounds84('f1',G.y)[2],F=raceField(rc,G,1,[]);CK(F.filter(e=>e.tm84).length===1&&F.filter(e=>e.drvId===T.drv[0].id).length===1,'вторая машина — в поле, пилот один');
      // раскраска
      T.col='#c9a227';T.col2='#9e2b25';T.txt='КЕЧКО';const sp=modelSpec(racerRaceMd(G,rc),2,G.y,{});CK(tmMd84(rc,G,T.cars[0]).md.liv84.txt==='КЕЧКО','надпись доходит до машины');CK(liv84(G,1966).c1===COUNTRIES[G.racer.nat].race&&!liv84(G,1966).txt,'до 1968 года — цвет страны, без надписи');void sp;}}
  // долги: команду забирают, карьера продолжается
  {const r=own('uk',1970,'f2_84',1,9,0),s=r.s;s.cash=-tmDebt84(s)*4;s.pending=[];step();CK(!tm84(s)&&!s.over&&s.cash>-600*cpi(s),'долги: команда закрыта, гонщик остался');}
  // купить готовую и продать
  {seed(2);racerNew('custom','uk',1971,'Т','normal');G.cash=1e8;G.pending=[];const o=teamsForSale84(G)[0];CK(!!o&&tmBuy84(G,0)&&tm84(G).cars.length===2,'готовая команда куплена: '+(o&&o.n));G.pending=[];tm84(G).serNext='f2_84';for(let i=0;i<12;i++){while(G.pending.length)resolve(G.pending[0].choices.slice(-1)[0][1]);step();}CK(tm84(G)&&tm84(G).ser==='f2_84','смена серии — с января');const c0=G.cash;tmClose84(G);CK(!tm84(G)&&G.cash>c0,'команда продана');}
  {seed(4);racerNew('custom','de',1985,'Т','normal');G.pending=[];const o=seats84('wsc',1985).sort((a,b)=>b.q-a.q)[0];sign84(G,{...o,y0:1985,yTo:1985,sal:1,sh:.2,bonus:0,lead:1},1);G.pending=[];const rc=rounds84('wsc',1985)[1];G.m=rc.m;RRS={key:rc.key,works:o.n};startRace({rc,mode:'watch',racer:1,entries:[{drv:'me',md:racerRaceMd(G,rc),prep:aiPrep(rc),tyre:'soft',gear:0,works:o.n}]});const me=R.cars.find(c=>c.you),top=Math.max(...R.cars.filter(c=>!c.you).map(c=>c.vtop));CK(me.vtop>top*.94,'прототип у вас — в классе прототипов: '+Math.round(me.vtop*3.6)+' и '+Math.round(top*3.6)+' км/ч');R=null;}
  // прототипы: ваша машина в том же кузове, что у соперников
  {seed(3);racerNew('custom','de',1985,'Т','normal');G.pending=[];const rc=rounds84('wsc',1985)[0],e=raceField(rc,G,1,[])[0];CK(modelSpec(e.md,e.prep,1985,{}).style==='sport','прототип 1985 года — не открытый кузов');}
  END('team84');}`);
