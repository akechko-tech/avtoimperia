// 0.82 · живой заезд: 82.30 — поломка на ходу (руль и тормоз у игрока, время не ускоряется, пока машина едет), 82.32 — часы гонки по пути
// лидера, 82.7 — «не больше N км/ч» только там, где предел был, 82.27 — «24 часа» по времени.
const fs=require('fs'),path=require('path');global.window=global.window||{};global.__TER=path.join(__dirname,'../../docs/terrain');global.__FS=fs;
require('./harness.js')(`console.warn=()=>{};ERRLOG.mute=1;setupRender=()=>{};setupRaceUI=()=>{};auRaceStart=()=>{};auSfx=()=>{};auRaceTick=()=>{};auRaceStop=()=>{};annCall=()=>{};annSay=()=>{};ambEvent=()=>{};scnCap=()=>{};
let bad=0,cnt=0;const ok=(c,m)=>{cnt++;console.log((c?'OK  ':'FAIL')+' '+m);if(!c)bad++;};const seed=a=>{Math.random=mulberry32(a);};
window.REAL_TRACKS=window.REAL_TRACKS||{};const loadT=rc=>{const id=realIdOf(rc),f=__TER+'/'+id+'.js';if(id&&!window.REAL_TRACKS[id]&&__FS.existsSync(f))eval(__FS.readFileSync(f,'utf8'));};
newGame('renault','fr','T','normal');G.cash=1e9;G.rdept=1;const md=G.models[0],best=y=>{const a=aiCarMd(y);['e','g','c','k','w'].forEach(q=>md[q]=a[q]);};
const race=(id,y)=>RACES.find(r=>r.id===id&&r.y===y);
// ---------- 82.30 ----------
{const rc=race('targa',1926);loadT(rc);G.y=rc.y;G.m=rc.m;best(1926);seed(5);SCN_OFF=true;startRace({rc,mode:'drive',entries:[{drv:'me',md,prep:2,tyre:'soft',gear:0}]});const me=R.me;R.cars=[me];R.hz0=0;me.punctRate=0;me.tyreRate=0;me.wait=false;R.t=5;R.time=5;
  const step=(n,brk)=>{for(let k=0;k<n;k++){R.t+=1/60;R.time+=1/60;me.player=false;me.c82=0;aiControl(me,R.trk,1/60);me.player=true;const t=me.thr;me.thr=t;if(brk){me.thr=0;me.brk=0.5;}raceTick(1/60);}};
  step(60*14,0);const v0=me.vx;me.stopT=20;me.stopWhy='рессора';const r0=me.stopT;step(30,0);
  ok(v0>12&&me.roll82===1&&me.stopT===r0,'поломка на '+Math.round(v0*3.6)+' км/ч: машина катится под управлением, ремонт ещё не пошёл');
  ok(raceWaitFF()===1,'пока машина едет, время обычное');
  const d0=me.delta;step(60*3,1);ok(me.vx<v0*0.7,'тормоз действует: '+Math.round(me.vx*3.6)+' км/ч');step(60*4,1);
  ok(Math.abs(me.vx)<0.5&&me.stopT<r0&&raceWaitFF()===4,'встали — ремонт пошёл, время ×4 (осталось '+me.stopT.toFixed(0)+' с)');
  AU.on.repFF=false;ok(raceWaitFF()===1,'«Время во время ремонта: обычное» — без ускорения');AU.on.repFF=true;
  step(60*20,0);ok(me.stopT===0,'ремонт кончился');me.thr=0;const v1=me.vx;for(let k=0;k<60*4;k++){R.t+=1/60;R.time+=1/60;me.player=false;aiControl(me,R.trk,1/60);me.player=true;raceTick(1/60);}ok(me.vx>5,'газ сразу работает: '+Math.round(me.vx*3.6)+' км/ч через 4 с');
  // не тормозит — через 10 с останавливает водитель
  step(60*8,0);me.stopT=15;me.stopWhy='кардан';/* 0.83 (83.19): сам водитель встаёт только при отказе, с которым ехать нельзя */let t=0;while(Math.abs(me.vx)>1.5&&t<40){step(6,0);t+=0.1;}ok(t>9&&t<30,'не тормозим сами — водитель остановил машину через '+t.toFixed(0)+' с');finishRace(true);G.pending=[];}
// ---------- 82.32: часы ----------
{const rc=race('lemans',1966);loadT(rc);G.y=rc.y;G.m=rc.m;best(1966);seed(7);SCN_OFF=false;startRace({rc,mode:'watch',entries:[{drv:'me',md,prep:1,tyre:'hard',gear:0}]});const T=R.trk;R.hz0=0;R.inc82=1;R.t=1;
  const at=(p,time)=>{R.time=time;R.scn.ls=undefined;R.scn.lsT=undefined;R.cars.forEach((c,i)=>{c.dnf=null;c.fin=null;c.prog=T.raceLen*(p-i*0.01);});return scnClockTxt();};
  ok(at(0.5,900)==='04:00','половина пути лидера — 04:00 (как долго бы ни ехали): '+at(0.5,900));ok(at(0.66,900)==='07:50','66 % — 07:50: '+at(0.66,900));
  R.cars[0].fin=1000;R.time=1100;R.scn.ls=undefined;const a=scnHour();R.time=1500;const b=scnHour();ok(b>a+5,'после финиша лидера часы идут дальше, не застывают');R.done=true;R=null;}
// ---------- 82.7 ----------
{const f=(id,y)=>plLimit81(race(id,y)||{id,y});ok(!f('indy',1962)&&!f('brgp',1980)&&f('itgp',1995)===120,'предел в пит-лейне: «Инди» 1962 и Бразилия 1980 — нет, Гран-при 1995 — 120 км/ч в гонке');
  // 0.89 (89.2): по источникам — в гонке 120 км/ч в 1994–1999, 80 с 2000 года; Монако — 80 с 1994-го и 60 с 2000-го; до Монако 1994 предела нет
  const g=(id,y,m)=>plLimit81({id,y,m});ok(g('itgp',1994,8)===120&&g('bgp',1999,6)===120&&g('bgp',2000,3)===80&&g('monaco',1994,4)===80&&g('monaco',1999,4)===80&&g('monaco',2000,5)===60&&g('brgp',1994,2)===0&&g('monaco',1993,4)===0&&g('indy',1995,4)===161,'предел «Формулы-1» по годам: '+[g('itgp',1994,8),g('bgp',1999,6),g('bgp',2000,3),g('monaco',1994,4),g('monaco',1999,4),g('monaco',2000,5),g('brgp',1994,2)].join(', '));}
// ---------- 82.27: гонка на время ----------
{const rc=race('daytona24',1984)||race('lemans',1966),res=[{fin:300,dnf:null},{fin:306,dnf:null},{fin:330,dnf:null},{fin:null,dnf:'мотор'}];gapsFix82(rc,res,13400,5700);const k=rc.km*1000/13400;
  ok(raceHours82(rc)===24&&fmtRaceTime(res[0].fin*k).startsWith('24')&&res[0].km82===rc.km,'«24 часа»: победитель — '+fmtRaceTime(res[0].fin*k)+', '+res[0].km82+' км');
  ok(res[2].laps82>0&&/круг/.test(gapTxt82(res[2],res[0],k)),'отставание — в кругах: '+gapTxt82(res[2],res[0],k));
  const g=race('degp',1966),r2=[{fin:220,dnf:null},{fin:226.2,dnf:null}];gapsFix82(g,r2,8720,8720);const k2=g.km*1000/8720;ok(Math.abs((r2[1].fin-r2[0].fin)*k2-6.2)<0.05,'обычная гонка: на финише 6,2 с — и в итогах 6,2 с');
  ok(raceHours82({name:'IMSA GT: Camel 6 Hour'})===6&&raceHours82({name:'IMSA GT: Rolex 24 at Daytona'})===24&&raceHours82({name:'Гран-при Италии'})===0,'часы гонки — по названию');}
// ---------- 82.5 п. 6: заезд не начинается в боксах ----------
{const rc=race('brgp',1980);loadT(rc);G.y=rc.y;G.m=rc.m;best(1980);seed(9);startRace({rc,mode:'drive',entries:[{drv:'me',md,prep:2,tyre:'soft',gear:0}]});const me=R.me,T=R.trk,sd=T.pit.sd;const s=PITL.sA+20,put=(lap,prog)=>{let k=((Math.round(s/T.step)%T.n)+T.n)%T.n;me.idx=k;const o=sd*(T.W/2+1.3);me.x=T.pts[k][0]+T.N[k][0]*o;me.z=T.pts[k][2]+T.N[k][1]*o;me.lat=o;me.vx=12;me.wait=false;me.lap=lap;me.prog=prog;me.pitRail=0;me.svc=0;};
  R.t=5;R.time=5;put(0,60);const a=pitTryEnter(me,T);put(1,T.len+s);const b=pitTryEnter(me,T);ok(!a&&b,'на старте вынесло к пит-лейну — это не заезд в боксы; на следующем круге — заезд');finishRace(true);R=null;}
// ---------- 82.27 п. 6: ралли — сумма времени спецучастков ----------
{const rc=race('mcrally',1984);G.y=1984;G.m=rc.m;G.pending=[];seed(5);startRace({rc,mode:'calc',entries:[]});const w=lastRace.res[0],h=w.fin*lastRace.k/3600,g=(lastRace.res[1].fin-w.fin)*lastRace.k;
  ok(w.ss82===760&&h>6.5&&h<11.5,'Монте-Карло 1984: спецучастки '+w.ss82+' км, победитель — '+fmtRaceTime(h*3600)+' (в истории 8 ч 52 мин), второй +'+fmtRaceTime(g));
  ok(!ssKm82(race('mcrally',1930))&&!RACES.filter(r=>/dakar|safari/.test(r.id)).some(ssKm82),'до 1961 года, «Сафари» и «Дакар» — по всему маршруту');}
// ---------- игрок сошёл на первых метрах: остальные досчитываются по дороге, а не по наибольшей скорости ----------
for(const [id,y,v0,v1] of [['targa',1970,65,175],['monaco',1984,90,165],['itgp',1971,170,285]]){const rc=race(id,y);loadT(rc);G.y=y;G.m=rc.m;best(y);seed(3);startRace({rc,mode:'drive',entries:[{drv:'me',md,prep:2,tyre:'soft',gear:0}]});const T=R.trk;R.me.dnf='авария';R.t=1;R.time=1;finishRace(false);const L=lastRace.res.filter(r=>!r.dnf&&!r.you),v=L.length?rc.km*1000/(L[0].fin*lastRace.k)*3.6:0;
  ok(v>v0&&v<v1,rc.name+' '+y+': игрок сошёл на старте — средняя победителя '+v.toFixed(0)+' км/ч ('+v0+'–'+v1+'; раньше — 333, 249, 250)');G.pending=[];R=null;}
// ---------- 82.3 п. 4: пит-стоп по серии; Гран-при 1958–1981 — без плановых остановок ----------
{const nas=ser81Race(SER81_R.find(r=>r[0]==='nascar'&&r[1]===1980&&r[8]==='oval'),SER81_R.findIndex(r=>r[0]==='nascar'&&r[1]===1980&&r[8]==='oval')),P=pitProc81(nas);ok(P.s==='stock'&&P.stop[1]<=25&&P.crew===7,'NASCAR 1980: бригада '+P.crew+', остановка '+P.stop.join('–')+' с (было — порядок дощатых треков 1920-х)');
  const rc=race('itgp',1971);loadT(rc);G.y=1971;G.m=rc.m;best(1971);seed(4);startRace({rc,mode:'watch',entries:[{drv:'me',md,prep:2,tyre:'soft',gear:0}]});ok(R.cars.every(c=>c.fuelRate*R.trk.raceLen<=86&&c.tyreRate*R.trk.raceLen<=60),'Монца 1971: бака и шин хватает на заезд');
  ok(/без остановок/.test(stopsTxt82(rc))&&R.trk.len<5800,'на карточке — «ехали без остановок»; круг без шикан '+(R.trk.len/1000).toFixed(2)+' км');R.done=true;R=null;}
console.log(bad?'FAILED '+bad:'ok '+cnt);if(bad)process.exitCode=1;`);
