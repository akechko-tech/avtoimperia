// 0.83 (83.44 п. 3, 83.4 п. 2): оборванная гонка продолжается с того же места.   node game/test/resume83.js
global.__FULL=!!process.env.FULL;/* FULL=1 — восемь гонок по три обрыва, 9 минут */require('./_sv83.js');require('./_race83.js');require('./harness.js')(`{${PRE83}${RPRE83}
  let sz=0,b1=[],b2=[],b3=[];for(const [id,y] of [['itgp',1968],['degp',1968],['begp',1968],['indy',1974],['lemans',1966],['bgp',1995],['targa',1966],['daytona24',1969]]){const rc=RC83(id,y);if(!rc){b1.push('нет '+id+y);continue;}
    for(const p of __FULL?[0.3,0.62,0.93]:{itgp:[0.62],begp:[0.93],indy:[0.3],lemans:[0.62]}[id]||[]){RACE83(rc,{seed:5});const go=lim=>{let f=0;while(R&&!R.done&&resPct83()<lim&&f++<30000){R.mode='watch';R.time+=1/30;R.t+=1/30;raceTick(1/30);}if(R)R.mode='drive';};go(p);if(!R||!R.me||R.me.dnf||R.me.fin!==null)continue;
      while(R&&R.me.pitRail)go(resPct83()+0.002);const o=resSnap83();if(!o){b1.push(rc.key+' нет записи на '+p+' '+JSON.stringify([R.me.dnf,R.me.pitRail,R.mode,R.t]));continue;}const js=JSON.stringify(o);sz=Math.max(sz,js.length);
      const w=R.cars.map(c=>[c.drvName||c.label,c.prog,c.fuel,c.tyre,c.dmg,c.lap]).sort((a,b)=>b[1]-a[1]),t=R.time,me=[R.me.x,R.me.z,R.me.vx,R.me.fuel,R.me.tyre,R.me.lap];
      RACE83(rc,{seed:99});if(!resApply83(JSON.parse(js))){b2.push(rc.key+' не принято');continue;}
      const w2=R.cars.map(c=>[c.drvName||c.label,c.prog,c.fuel,c.tyre,c.dmg,c.lap]).sort((a,b)=>b[1]-a[1]);if(Math.abs(R.time-t)>0.01||w.some((a,i)=>a[0]!==w2[i][0]||a.slice(1).some((v,k)=>Math.abs((v||0)-(w2[i][k+1]||0))>0.01)))b2.push(rc.key+' '+p+' другое поле');
      if([R.me.x,R.me.z,R.me.vx,R.me.fuel,R.me.tyre,R.me.lap].some((v,i)=>Math.abs(v-me[i])>0.02))b2.push(rc.key+' '+p+' игрок');
      const x=R.me.x;GO83(2);if(Math.abs(R.me.x-x)>0.01)b3.push('отсчёт не держит');let f=0;while(R&&!R.done&&f++<30*1500){R.mode='watch';R.time+=1/30;R.t+=1/30;raceTick(1/30);if(R&&(R.me.fin!==null||R.me.dnf))break;}
      if(R&&R.me.fin===null&&!R.me.dnf)b3.push(rc.key+' '+p+' не доехал: '+resPct83().toFixed(2)+' v '+R.me.vx.toFixed(1));R=null;}}
  CK(!b1.length,'запись есть '+b1.slice(0,4));CK(!b2.length,'поле то же '+b2.slice(0,4));CK(!b3.length,'доезжают '+b3.slice(0,4));CK(sz<160000,'размер записи '+sz);
  {const s=newGame('ford','us','T','normal');G.y=1968;const rc=RC83('itgp',1968),q={key:rc.key,m:mi(G),name:'Гонка'};resPut83({v:1,key:rc.key,m:mi(G),pct:62,c:[]});let c=rzChoices83(G,q);CK(c[0][0]==='Продолжить с 62 %'&&c[1][1]==='rz82:drive'&&c.length===5,'первый ответ '+c[0][0]);
    CK(rzEvent83(G,q,1).choices.every(x=>x[1]!=='rz82:later'),'перед концом месяца — без «позже»');rzClear83(G);CK(rzChoices83(G,q).length===4,'запись стёрта');}
  END('resume83');}`);
