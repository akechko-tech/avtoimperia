/* ================= 0.80, блок 7 (ТЗ 8.7): БОКСЫ НА КОЛЬЦЕ — ПИТ-ЛЕЙН =================
   Слово автора: «нельзя провести замену шин и заправиться где угодно на трассе. Нужно заехать в пит-стоп… на экране написано
   красным и моргать, что я срочно должен заехать».
   На кольце с боксами (cfg.closed && cfg.pits) шины и бензин — только в пит-лейне. Пит-лейн — своя полоса со стороны боксов (+ от оси,
   слева по ходу): съезд за 152 м до линии финиша, полоса вдоль боксов, выезд через 76 м после линии. Геометрия упрощённая:
   параллельная полоса шириной 4,6 м у края дороги (trk.pitX[i] — на сколько дорога шире в точке i).
   В пит-лейне машину ведёт «рельс» (pitRailStep): сам сбрасывает ход до ограничения, встаёт к своему боксу, после работы бригады
   выводит на трассу. Так ездят все: игрок (заезжает сам — рулём на съезд), его пилоты и соперники (по своему решению или приказу).
   Все числа — оценки. */
const PITL={w:4.6,sA:-152,sIn:-120,sBox:-72,sOut0:36,sOut1:76,   // м от линии финиша: начало съезда, полная ширина, боксы, начало и конец выезда
  vLim:16.7,     // ограничение скорости, м/с (60 км/ч); у медленных машин — половина их наибольшей
  dec:9,         // м/с²: рельс сбрасывает ход
  canFuel:15,canMaxFuel:35,canT:24,canMax:2,   // канистра (пока в машине едет механик): 15–35 % бака (сколько нужно до боксов), 24 с стоянки, не больше двух за гонку
  heavy:0.04};   // дорожные гонки: доля поломок своей машины, что на обочине не чинятся, — сход
function pitLaneBuild(trk){const cfg=trk.cfg,n=trk.n,st=trk.step,W=trk.W;if(!cfg.pits||!trk.closed||n*st<600)return;
  const sd=typeof pitSd81==='function'?pitSd81(trk):1,X=new Float32Array(n),k0=Math.round(PITL.sA/st),k1=Math.round(PITL.sOut1/st),sm=t=>{t=clamp(t,0,1);return t*t*(3-2*t);};
  for(let k=k0;k<=k1;k++){const s=k*st,f=s<PITL.sIn?sm((s-PITL.sA)/(PITL.sIn-PITL.sA)):s>PITL.sOut0?1-sm((s-PITL.sOut0)/(PITL.sOut1-PITL.sOut0)):1;X[((k%n)+n)%n]=PITL.w*f;}
  trk.pit={sd,w:PITL.w,lat:W/2+PITL.w/2+0.1,k0,k1};trk.pitX=X;
  // полоса свободна: деревья, столбы, знаки и зрители с неё убраны (здание боксов и растяжка остаются)
  for(let k=k0-1;k<=k1+1;k++){const j=((k%n)+n)%n,lim=W/2+X[j]+1.2,p=trk.pts[j],nn=trk.N[j],tt=trk.T[j];
    if(trk.spr[j])trk.spr[j]=trk.spr[j].filter(it=>it.t==='pits'||it.t==='banner'||it.t==='rlm'||it.t==='wall'||it.off===undefined||!(it.off*sd>W/2-0.3&&it.off*sd<lim));
    const L=trk.segCol&&trk.segCol[j];if(L)for(const o of L){if(o.kind==='pits'||o.kind==='stand'||o.median)continue;   /* 81.Т23: стенка между встречными проходами трассы остаётся */const d=((o.x-p[0])*nn[0]+(o.z-p[2])*nn[1])*sd,al=(o.x-p[0])*tt[0]+(o.z-p[2])*tt[1];
      if(Math.abs(al)<=st&&d>W/2-0.3&&d<lim-0.3+Math.min(o.r||0,3)){o.x=1e7;o.z=1e7;}}}
}
// метры от линии финиша вдоль трассы: −len/2 … +len/2 (перед линией — минус)
function pitS(T,c){let s=(c.idx+(c.segT||0))*T.step;if(s>T.len/2)s-=T.len;return s;}
// боковое смещение «как для дороги»: полоса пит-лейна — тоже дорога (покрытие, обочина, стены считаются от её края)
function pitLatE(T,c,lat){const x=T.pitX[c.idx];if(!x)return lat;const sd=T.pit.sd,a=lat*sd,e0=T.W/2-0.5;if(a<=e0)return lat;return sd*(e0+Math.max(0,a-e0-x));}
// на сколько машина за краем дороги (с полосой пит-лейна)
function latOut(c,T){return Math.abs(c.lat)-T.W/2-(T.pitX&&c.lat*T.pit.sd>0?T.pitX[c.idx]:0);}
function pitVLim(c){return Math.min(PITL.vLim,Math.max(6,(c.vtop||30)*0.5));}
function pitOpen(c,T){return c.lap>=0&&c.lap<T.cfg.laps-1;}
// что нужно машине в боксах (для сигнала игроку): бензина не хватит до финиша, шины на пределе, прокол, серьёзная поломка
function pitNeed(c,T,d){const rem=Math.max(0,T.raceLen-c.prog),L=[];
  // бензин: до финиша не хватит и до съезда следующего круга не дотянуть — заезжать на этом
  const fp=c.fuelRate?fuelPer83(c):0;if(fp&&c.fuel<rem*fp+3&&(c.fuel<((d||0)+T.len)*fp*1.05+3||planPit83(c,T)))L.push('БЕНЗИН');if(c.punct)L.push('ПРОКОЛ');else if(c.tyre>=80)L.push('ШИНЫ');if(c.limp||c.fixNeed>0||c.dmg>55)L.push('РЕМОНТ');return L;}
// сигнал «В БОКСЫ!» (R.pitSig): мигает, пока не заедет; проехал съезд — расстояние считается до съезда следующего круга
function pitSignal(me,T){if(!T.pit||!me||R.mode!=='drive'||me.dnf||me.fin!==null||me.pitRail||!(R.t>0)){R.pitSig=null;return;}
  const s=pitS(T,me);let d=PITL.sA-s,lap=me.lap;
  if(d<0){if(s<PITL.sOut0-30)d=0;else{d+=T.len;if(s<=0)lap++;}}   // на съезде — «сейчас»; проехал — до съезда следующего круга
  // на последнем круге боксы уже не помогут — до финиша ближе
  const why=pitNeed(me,T,d);if(!why.length||lap<0||lap>=T.cfg.laps-1){R.pitSig=null;return;}
  R.pitSig={why,dist:Math.max(0,d),side:T.pit.sd>0?'слева':'справа',now:d<=0};}
function pitPlan(c,T){const what=[];let t=4;const L=twPlan(c,true);
  if(c.fuelRate&&c.fuel<92)what.push('бензин');if(c.fuel<60)t+=2*(c.pfuelK||1);
  if(c.punct||c.tyre>50)t+=c.wheelChange*0.4;if(L.length)what.push(twWhat(L));
  if(c.dmg>15||c.limp||c.fixNeed>0)what.push('ремонт');t=t*(parts(c.md).w.pit||1)*(c.pitK||1)+(c.fixNeed||0);
  return {t,what};}
function pitDone(c){twFix(c,twPlan(c,true),true);c.fuel=100;c.heat=0;c.dmg=Math.max(0,c.dmg-35);c.pitCall=false;c.limp=false;c.fixNeed=0;c.overheat=0;c.pitN=(c.pitN||0)+1;c.canN=0;
  if(c.you)rMsgT((c.player?'':(c.drvName||c.label)+': ')+'ГОТОВО!',1);}
// заезд: игрок за рулём — увёл машину на съезд; остальные — решили сами (wantPit) или по приказу команды
function pitTryEnter(c,T){if(c.pitRail||c.dnf||c.fin!==null||c.wait||c.inWater||!pitOpen(c,T))return false;const s=pitS(T,c),P=T.pit;
  if(c.player&&R.mode==='drive'){if(!(s>PITL.sA+4&&s<(T.pl&&T.pl.form==='lane'?PITL.sIn+5:PITL.sOut0-30)&&c.lat*P.sd>T.W/2+0.7&&c.vx>1)||c.svc===2||c.stopT>0)return false;}
  else if(!(c.wantPit&&s>=PITL.sA&&s<PITL.sIn+12)||c.stopT>0)return false;
  c.pitRail=1;c.pS=s;c.pLat=c.lat*P.sd;c.pitSlot=(((c.num||0)*7)%5-2)*9;c.svc=0;c.svc1T=0;c.thr=0;c.brk=0;c.vy=0;c.r=0;c.delta=0;c.steer=0;c.follow=null;c.laneT=undefined;
  return true;}
// машина в пит-лейне: рельс (1 — к боксу, 2 — бригада работает, 3 — на выезд). Возвращает true, пока ведёт машину
function pitTick(c,T,dt){if(T.pl&&typeof pitTick81==='function')return pitTick81(c,T,dt);   // 0.81, 81.Т23: пит-лейн по схеме трассы (41w3-pitlane81.js)
  if(!c.pitRail&&!pitTryEnter(c,T))return false;
  const P=T.pit,n=T.n,st=T.step,vl=pitVLim(c);let v=Math.max(0,c.vx),want;
  if(c.pitRail===2){c.pitT-=dt;v=0;if(c.pitT<=0){c.pitT=0;pitDone(c);c.pitRail=3;}
    else if(c.player&&R.mode!=='sim'){R.msg='БОКСЫ: '+(c.pitWhat||'осмотр')+' — '+Math.ceil(c.pitT)+' с';R.msgT=0.3;}}
  else if(c.pitRail===1){const d=PITL.sBox+c.pitSlot-c.pS;
    want=Math.min(d>0?Math.sqrt(2*PITL.dec*0.6*d)+0.4:0,c.pS>=PITL.sIn?vl:Math.sqrt(vl*vl+2*PITL.dec*(PITL.sIn-c.pS)));
    v+=clamp(want-v,-(v>want+6?14:PITL.dec)*dt,3*dt);
    if((d<0.6&&v<1.5)||(d<=0&&v<0.6)||c.pS>PITL.sOut0-12){v=0;c.pitRail=2;const S=pitPlan(c,T);c.pitT=S.t;c.pitWhat=S.what.join(', ');if(c.player)rMsg('БОКСЫ: '+(c.pitWhat||'осмотр'),1.5);}}
  else{want=c.pS>PITL.sOut0?Math.max(vl,Math.min((c.vtop||30)*0.6,vl+(c.pS-PITL.sOut0)*0.5)):vl;v+=clamp(want-v,-PITL.dec*dt,3.2*dt);}
  // поперёк: к середине полосы (в пределах ширины съезда), на выезде — к краю дороги
  const X=T.pitX[c.idx]||0,tgt=c.pitRail===3&&c.pS>PITL.sOut0?T.W/2-1.6:Math.min(P.lat,Math.max(T.W/2-1.6,T.W/2+X-1.3)),lr=Math.max(1.2,v*0.14)*dt,l0=c.pLat;
  c.pLat+=clamp(tgt-c.pLat,-lr,lr);c.pS+=v*dt;
  const f=c.pS/st,i0=Math.floor(f),t=f-i0,j0=((i0%n)+n)%n,j1=(j0+1)%n,a=T.pts[j0],b=T.pts[j1],na=T.N[j0],nb=T.N[j1],ta=T.T[j0],tb=T.T[j1];
  const nx=na[0]+(nb[0]-na[0])*t,nz=na[1]+(nb[1]-na[1])*t,tx=ta[0]+(tb[0]-ta[0])*t,tz=ta[1]+(tb[1]-ta[1])*t,o=c.pLat*P.sd;
  c.x=a[0]+(b[0]-a[0])*t+nx*o;c.z=a[2]+(b[2]-a[2])*t+nz*o;c.y=a[1]+(b[1]-a[1])*t;
  {const ds=Math.max(0.02,v*dt),dl=v>1?(c.pLat-l0)*P.sd:0;c.yaw=Math.atan2(tx*ds+nx*dl,tz*ds+nz*dl);}
  c.vx=v;c.vy=0;c.r=0;c.thr=c.pitRail===3?0.5:0;c.brk=c.pitRail===2?1:0;c.ghostT=Math.max(c.ghostT||0,0.6);c.slipR=0;c.slipF=0;c.spinw=0;c.gu=0;c.off=0;c.surf='';
  if(c.gr){c.gear=1;c.rpm=Math.max(0.12,v/c.gr[0]);}c.heat+=(30-c.heat)*Math.min(1,dt/11);
  trackLocal(T,c);c.pgP=c.prog;c.pgT=0;c.st2=0;
  if(c.pitRail===3&&c.pS>=PITL.sOut1){c.pitRail=0;c.ghostT=1.5;c.lapSeen=c.lap;if(c.player){c.npP=c.prog;c.npT=0;c.stuck=0;c.offIdx=-1;rMsg('НА ТРАССЕ!',1);}return false;}
  return true;}
// 🔧 на кольце с боксами: только то, что пилот (и механик, пока он едет в машине) может сам, — запасное колесо и мелкая поломка
function pitRoadPlan(c){const what=[];let t=2.5;const Lp=[];for(let k=0;k<4;k++)if(c.tp[k])Lp.push(k);
  if(Lp.length&&c.st&&c.st.mech&&c.spares>0){const L=Lp.slice(0,c.spares);c.svcL=L;t+=twTime(c,L,false);what.push(twWhat(L));}else c.svcL=null;
  if(c.dmg>15||c.limp){t+=Math.min(6,2+c.dmg*0.04);what.push('мелкий ремонт');}
  if(!what.length)what.push('осмотр: шины и бензин — только в боксах');
  return {t:t*(c.pitK||1),what,pit:false,road:1};}
function pitRoadDone(c){if(c.svcL){twFix(c,c.svcL,false);c.svcL=null;}if(c.dmg>15)c.dmg=Math.round(c.dmg*0.8);c.heat=Math.min(c.heat,45);c.overheat=0;c.fix=0;}
// пустой бак на трассе: канистра, пока её возят (механик в машине), иначе — докатиться до съезда или сход
function pitEmptyTank(c,T,dt){if(c.stopT>0||c.svc)return;
  if(c.st&&c.st.mech&&(c.canN||0)<PITL.canMax){c.canN=(c.canN||0)+1;let d=PITL.sBox-pitS(T,c);if(d<0)d+=T.len;
    c.stopT=PITL.canT*(c.fuelK||1);c.stopWhy='канистра';c.fuel=clamp(d*c.fuelRate*1.1+3,PITL.canFuel,PITL.canMaxFuel);rMsg('БЕНЗИН КОНЧИЛСЯ — МЕХАНИК ДОЛИВАЕТ ИЗ КАНИСТРЫ. В БОКСЫ!',2.8);return;}
  c.dryT=(c.dryT||0)+dt;if(!c.drySaid){c.drySaid=1;rMsg('БАК ПУСТ! КАНИСТРЫ НЕТ — ДОКАТИТЕСЬ ДО БОКСОВ',2.6);}
  if((c.vx<0.8&&c.dryT>1.5)||c.dryT>40){c.dnf='кончилось топливо';c.thr=0;rMsg('СХОД — КОНЧИЛОСЬ ТОПЛИВО',2.5);}}
