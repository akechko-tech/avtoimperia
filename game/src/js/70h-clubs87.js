/* ================= 0.87 (84.15): КЛУБНЫЕ ГОНКИ НЕ РЕШАЮТ СЕЗОН =================
   Клубная гонка, куда игрок не поехал, досчитывалась как большая: побеждала «марка —» с великим гонщиком, и её очки шли в «Сезон великих гонок»
   и в звание гонщика года (партия автора, 1904: чемпион — «—», гонщик года — Сис с 28 очками, все четыре победы — клубные). Теперь там выигрывает
   любитель-частник, в сезон марок ступени карьеры не идут, а гонщика года решают настоящие гонки. */
function club87r(rc){return !!rc&&(rc.ser81==='loc_84'||rc.ser81==='m_nat85');}
{const f0=CHAMPS.gp.has;CHAMPS.gp.has=rc=>!(rc.ser81&&typeof GEN84!=='undefined'&&GEN84[rc.ser81])&&f0(rc);}
{const f0=simRace;simRace=function(s,rc){if(!rc||rc.ser81!=='loc_84')return f0.apply(this,arguments);if(s.cres[rc.key])return;if(raceWarBlocked(rc,s)){s.cres[rc.key]={x:1};return;}
  s.cres[rc.key]={w:'Частник',d:amName82(rc,Math.floor(Math.random()*6)),me:0,c:rc.host||rc.c||'',pv:1};};}
{const f0=champFinish;champFinish=function(s,id,y){if(id==='loc_84'){const ch=s.season[champKey(id,y)];if(ch){ch.done=true;ch.win='';}return;}return f0.apply(this,arguments);};}
// старая партия: убрать «марку —» из сезонов и из звания гонщика этого года; отнятое ею звание вернуть
{const f0=migrate;migrate=function(o){const s=f0.apply(this,arguments);try{if(s&&s.mode==='racer'&&s.racer&&!s.racer.clubs87){s.racer.clubs87=1;
  for(const k in s.season||{}){const ch=s.season[k];if(ch.rows&&ch.rows['—'])delete ch.rows['—'];if(ch.win==='—'){ch.win='';if(ch.id==='gp'){const w=champTable(s,'gp',ch.y).find(r=>r.pts>0);if(w)ch.win=w.n;}}}
  const nm=racerKey(s),clubs=y=>(s.raceLog||[]).filter(r=>r.y===y&&/loc_84/.test(r.key)&&r.place>0).reduce((a,r)=>a+(r.place>6?0:[8,6,4,3,2,1][r.place-1]*.5),0);
  for(const y in s.dch||{}){const D=s.dch[y];if(!D||!D.rows)continue;const lost=D.done&&D.wmq==='—';for(const k in D.rows)if(D.rows[k].mq==='—')if(!D.done||lost)delete D.rows[k];
    if(lost){const w=dchTable(s,+y)[0],me=D.rows[nm];if(w&&me&&w.k===nm&&me.pts-clubs(+y)>=Math.max(0,...dchTable(s,+y).filter(r=>r.k!==nm).map(r=>r.pts))){D.win=me.n;D.wmq=me.mq;D.wid=me.id;D.mine=1;const t=`Гонщик года ${y}: ${me.n}`;
      if(!(s.titles||[]).some(x=>x.name===t)){s.titles.push({y:+y,id:'dch',name:t,w:.25});try{trophyAdd(s,{kind:'medal',title:`Гонщик ${y} года`,sub:me.n,story:`${me.n} — лучший гонщик ${y} года по версии прессы.`,key:'dch|'+y,y:+y,m:11});}catch(e){errQuiet(e);}(s.log=s.log||[]).push({d:dstr(s),text:`🏆 Звание возвращено: гонщик ${y} года — ${me.n}. Раньше его решали клубные гонки, где вас не было.`,kind:'good'});}}
      else if(w){D.win=w.n;D.wmq=w.mq;D.wid=w.id||'';D.mine=0;}}}}}catch(e){errQuiet(e);}return s;};}
