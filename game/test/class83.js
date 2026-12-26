// 0.83 (83.8): классы в гонках на выносливость. node game/test/class83.js
require('./_sv83.js');require('./_race83.js');const N=+(process.env.N||20);global.__N83=N;
require('./harness.js')(`{${PRE83}${RPRE83}LOAD('ford-1968-07');const s=G;const SER=SER81_R.map((r,i)=>ser81Play(r,i)?ser81Race(r,i):null).filter(Boolean),find=(re,y)=>{const q=SER.find(r=>r.y===y&&re.test(r.name)&&r.ser81==='wsc');return RACES.find(r=>r.key===q.key)||q;};
  const mus=s.models.find(m=>/Mustang/.test(m.name)&&m.status==='prod'),gt=s.models.find(m=>/GT40/.test(m.name)&&m.status==='prod');CK(!!mus&&!!gt,'в партии есть «Мустанг» и GT40');
  CK(enCls83(mus)==='T'&&enCls83(gt)==='S','классы: «Мустанг» — туринг, GT40 — спортивные');const D=(s.drivers||[]).slice(0,2),E=(m,i)=>({car:m.id,md:m,drv:D[i]||'me',prep:2,tyre:'hard',gear:0});
  // расчёт: абсолютных побед «Мустанга» почти нет, в классе — есть
  for(const re of [/Себринг/,/Нюрбург/]){const rc=find(re,1968);if(!rc){CK(0,'нет гонки '+re);continue;}G.y=1968;G.m=rc.m;let abs=0,cl=0,pos=0,k=0;for(let i=0;i<40;i++){SEED(100+i*7);const C=raceCalc({rc,mode:'calc',entries:[E(mus,0)]}),Z=enResults83(rc,C.res),t=Z&&Z.find(z=>z.c==='T');const me=C.res.find(r=>r.you);if(me.pos===1&&!me.dnf)abs++;if(t&&t.p===1)cl++;if(!me.dnf){pos+=me.pos;k++;}}
    if(process.env.V)console.log('  '+rc.name+': общих побед '+abs+' из 40, в классе '+cl+', среднее место '+(pos/k).toFixed(1));if(process.env.V){SEED(3);const F=raceField(rc,s,1,[]);console.log('   сила «Мустанга» '+mgrPerf(s,rc,E(mus,0),mus).toFixed(2)+', поле '+F.map(e=>(e.ecl83||'')+(e.pw||1).toFixed(2)).join(' '));}CK(abs<=2&&cl>=12,rc.name+': «Мустанг» — общих побед '+abs+' из 40, в классе '+cl);}
  // живой заезд: мощность, вес и скорость — в пределах класса, поле с соперниками классов
  {const rc=find(/Себринг/,1968);SEED(5);G.y=1968;G.m=rc.m;startRace({rc,mode:'watch',entries:[E(mus,0),E(gt,1)]});const c=R.cars.find(c=>c.you&&c.ecl83==='T'),g=R.cars.find(c=>c.you&&c.ecl83==='S'),P=R.cars.filter(c=>c.ecl83==='P');const v=c=>c.vtop*3.6,hp=c=>c.P/735.5;
    if(process.env.V)console.log('  «Мустанг» '+hp(c).toFixed(0)+' л. с., '+c.m.toFixed(0)+' кг, '+v(c).toFixed(0)+' км/ч; GT40 '+hp(g).toFixed(0)+', '+v(g).toFixed(0)+'; прототипы '+P.map(c=>c.name+' '+v(c).toFixed(0)).join());
    CK(hp(c)<420&&c.m>1100&&v(c)<270,'«Мустанг» в пределах туринга: '+hp(c).toFixed(0)+' л. с., '+v(c).toFixed(0)+' км/ч');CK(v(g)<365,'GT40 — не быстрее 365 км/ч: '+v(g).toFixed(0));
    CK(R.cars.filter(c=>!c.you&&c.ecl83==='GT').length>=2&&R.cars.filter(c=>!c.you&&c.ecl83==='T').length>=2,'в поле — соперники GT и туринга');
    GO83(420);const o=raceOrder(),i=o.findIndex(q=>q===c);CK(i>=4,'живой Себринг: «Мустанг» — '+(i+1)+'-й, впереди прототипы');R=null;}
  // итоги: приз, слава, спрос, строка
  {const rc=find(/Себринг/,1968);G.pending=[];G.cash=1e7;G.raceDone={};let Z=null,cash=0;for(let i=0;i<60&&!Z;i++){SEED(500+i);const C=raceCalc({rc,mode:'calc',entries:[E(mus,0)]}),z=enResults83(rc,C.res).find(z=>z.c==='T');const me=C.res.find(r=>r.you);if(z&&z.p===1&&me.pos>3){cash=G.cash;const n=G.raceLog.length,l=G.log.length;raceResults(rc,C.res,'calc',Object.assign({quiet:1},C.info));Z={d:G.cash-cash,log:G.log.slice(-40).some(q=>/победа в классе «туринг»/.test(q.text)),b:mus.raceBoost>mi(G),r:G.raceLog[G.raceLog.length-1].cl83,html:clsRes83HTML(lastRace)};}}
    CK(Z&&Z.d>=Math.round(racePrize(rc)*.35/10)*10&&Z.log&&Z.b&&/^T1/.test(Z.r)&&/1-е место из/.test(Z.html),'победа в классе: приз, запись, спрос, строка в итогах '+JSON.stringify(Z&&Object.assign({},Z,{html:(Z.html||'').slice(0,200)})));}
  CK(/туринг/.test(adviceHTML(find(/Себринг/,1968),E(mus,0),mus,carStats(mus,2,1968),s,0)),'в заявке назван класс');
  // не те гонки: до 1953 года, Гран-при, туринг
  CK(!enRc83(RACES.find(r=>r.key==='lemans-1935'))&&!enRc83(RACES.find(r=>r.key==='itgp-1968'))&&enRc83(RACES.find(r=>r.key==='lemans-1968')),'классы — только в выносливости с 1953 года');
  END('class83');}`);
