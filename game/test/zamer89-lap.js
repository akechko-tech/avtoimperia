// 0.89 (89.7 п. 6), замер, не набор: чистый круг одной машины по годам — темп не должен сдвинуться от 0.88 (число передач настоящее, а разгон и
// наибольшая скорость у коробок с тремя и более передачами прежние). Лучшая машина года (LEAD83), автопилот, без износа, бензина и поломок:
// два круга с места (или вся гонка, если она короче) и лучший круг с хода. В конце — строка JSON со временем по годам.
//   node test/zamer89-lap.js            · прежний код: SRC=<папка src/js версии 0.88> node test/zamer89-lap.js
//   Y=1955,1968 — только эти годы · K=indy — гонка с этим ключом (indy-1985) · TY=soft — шины (по умолчанию жёсткие: в 0.88 средних нет) · OLD=1 — ряд передач 0.88 и без провала тяги (поиск причины)
const T=__dirname+'/';
require(T+'_sv83.js');require(T+'_race83.js');global.__E=process.env;
require(T+'harness.js')(`{${PRE83}${RPRE83}
playerControl=(c,dt)=>aiControl(c,R.trk,dt);const E=__E,TY=E.TY||'hard',YS=(E.Y||'1922,1937,1950,1955,1962,1968,1976,1988,1996').split(',').map(Number),out={};
for(const y of YS){const rc=(E.K&&RACES.find(r=>r.key===E.K+'-'+y))||(y===1968&&RACES.find(r=>r.id==='itgp'&&r.y===y))||RACES.find(r=>r.y===y&&r.t==='circuit'&&!r.match&&!r.dx&&!r.ser81)||RACES.find(r=>r.y===y&&r.t==='circuit'&&!r.match&&!r.dx);if(!rc){console.log(y,'нет гонки');continue;}
 try{SEED(7);const md=LEAD83(rc);SEED(7);startRace({rc:Object.assign({},rc,{key:rc.key||rc.id+'-'+rc.y}),mode:'drive',entries:[{drv:'me',md,prep:formulaMust(rc,md)?3:2,tyre:TY,gear:0}]});
  const c=R.me,Tk=R.trk;R.cars=[c];c.fuelRate=0;c.tyreRate=0;c.punctRate=0;c.rel=1;c.relT=0;c.wait=0;R.hz0=0;R.inc82=1;
  if(E.OLD){const ng=y<1905?3:4;c.gr=(ng===3?[0.42,0.7,1.02]:[0.3,0.52,0.76,1.02]).map(g=>g*c.vtop);c.gb89=null;}
  if(E.NOCUT)c.gb89=null;
  let fr=0,L0=0,t0=0,best=1e9,vmax=0,sh=0,g0=c.gear,acc=null,tA=null,tD=null;const laps=[],D=Math.min(Tk.raceLen-5,2*Tk.len);
  while(R&&!R.done&&fr<30*1200){fr++;R.time+=1/30;R.t+=1/30;delete R.endT;c.stopT=0;R.wetK=0;R.rainK=0;playerControl(c,1/30);raceTick(1/30);if(!R)break;if(c.gear!==g0){sh++;g0=c.gear;}vmax=Math.max(vmax,c.vx);
   if(tA===null&&c.vx>.5)tA=R.time;if(acc===null&&c.vx>=c.vtop*.8)acc=R.time-(tA||0);
   const L=Math.floor(c.prog/Tk.len);if(L!==L0){if(L0>=1){laps.push(R.time-t0);best=Math.min(best,R.time-t0);}L0=L;t0=R.time;}if(tD===null&&c.prog>=D)tD=R.time-(tA||0);if(tD!==null&&(laps.length>=2||c.prog>=D+Tk.len)||c.fin!==null||c.dnf)break;}
  if(tD===null&&c.fin!==null&&!c.dnf)tD=c.fin-(tA||0);out[y]=tD;console.log([y,rc.key||rc.id,(Tk.len/1000).toFixed(2)+' км','передач '+c.gr.length,(D/1000).toFixed(1)+' км с места за '+(tD===null?'—':tD.toFixed(1))+' с','круг с хода '+(best<1e9?best.toFixed(2):'—')+' с',(best<1e9?(Tk.len/best*3.6).toFixed(1):'—')+' км/ч','наиб. '+(vmax*3.6).toFixed(0)+' из '+(c.vtop*3.6).toFixed(0)+' км/ч','до 0,8 наиб. '+(acc===null?'—':acc.toFixed(1)+' с'),'переключений '+sh,'масса ×'+(c.mK88||1).toFixed(3),'сцепление '+c.grip.toFixed(3)].join(' | '));R=null;}catch(e){console.log(y,rc.key,'ошибка',String(e&&e.stack||e).slice(0,300));R=null;}}
console.log('JSON '+JSON.stringify(out));
}`);
