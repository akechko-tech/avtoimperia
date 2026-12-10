/* ================= 0.61: гонки — столкновения по-честному (слово автора 5 декабря 2026) =================
   «Зритель — это же не камень. Пусть зрители отскакивают» — люди у дороги (толпа, жандарм, маршал, фотограф) больше не стена:
   машина их не «таранит» и не разбивается, гонщик сбрасывает скорость, люди разбегаются (в 3D — отскакивают в стороны от машины).
   «Висела машина, как будто на обрыве… пусть машина улетает» — сорвавшаяся машина съезжает по склону вниз, пока её поднимают;
   застрявшую за обочиной (на откосе, у воды, носом в насыпь) маршалы возвращают на дорогу через несколько секунд, а не через двенадцать,
   и после ремонта за обочиной гонка продолжается с дороги.
   «Врезаюсь в невидимую стену» — невидимой стенки вдоль городских улиц (в 2,2 м от кромки) больше нет: останавливают дома, стены,
   столбы и трибуны, которые видно; у моря на пляже в 3D вместо стенки — вода. */
const PEOPLE61={crowd:1,gend:1,photo:1,marsh:1};
// люди у дороги: замедление как у торможения эпохи (~6 м/с² на скорости 70 км/ч и выше), без повреждений и без отскока
function peopleHit(c,o,dt){const v=Math.abs(c.vx),now=(typeof R!=='undefined'&&R&&R.t)||0;o.fleeAt=now;if(!dt||v<0.3)return true;
  const dec=6*(0.4+0.6*Math.min(1,v/20))*dt;c.vx-=Math.sign(c.vx)*Math.min(v,dec);c.vy*=Math.max(0,1-2*dt);
  if(c.you&&c.player&&v>4&&!(c.pplAt!==undefined&&now-c.pplAt<4&&now>=c.pplAt)){c.pplAt=now;if(typeof rMsgT==='function')rMsgT('ЗРИТЕЛИ РАЗБЕЖАЛИСЬ — сбросьте скорость',1.3);}
  return true;}
// 3D: человек в 3,5 м от машины отскакивает вбок от её пути (чем ближе, тем дальше — до 2,6 м); машина ушла — возвращается
function r3dFlee(x,z){if(typeof R==='undefined'||!R||!R.cars)return null;let bx=0,bz=0;
  for(const c of R.cars){if(c.parked)continue;const dx=x-c.x,dz=z-c.z,d2=dx*dx+dz*dz;if(d2>12.25)continue;const v=Math.abs(c.vx);if(v<1.5)continue;
    const d=Math.sqrt(d2)||0.01,k=(3.5-d)/3.5*Math.min(1,v/6),fx=Math.sin(c.yaw),fz=Math.cos(c.yaw),side=(dx*fz-dz*fx)>=0?1:-1;bx+=fz*side*k*2.6;bz+=-fx*side*k*2.6;}
  return bx||bz?[bx,bz]:null;}
// крутизна земли под машиной и перепад от дороги (только в 3D: без рельефа — 0)
function groundTilt(c,trk){if(typeof R3==='undefined'||!R3.on||!R3.F||R3.T!==trk||typeof fH!=='function')return {sl:0,dh:0,gx:0,gz:0};
  const e=1.3,h=fH(c.x,c.z),gx=(fH(c.x+e,c.z)-fH(c.x-e,c.z))/(2*e),gz=(fH(c.x,c.z+e)-fH(c.x,c.z-e))/(2*e);return {sl:Math.hypot(gx,gz),dh:trk.pts[c.idx][1]-h,gx,gz};}
// сорвались: пока поднимают, машина съезжает по склону вниз и разворачивается (а не висит у кромки)
function fallSlide(c,trk,dt){if(!(c.slideT>0))return;c.slideT-=dt;const G=groundTilt(c,trk);if(G.sl<0.12)return;
  const v=8*Math.min(1,c.slideT/1.2);c.x-=G.gx/G.sl*v*dt;c.z-=G.gz/G.sl*v*dt;c.yaw+=(c.slideDir||1)*1.4*dt*Math.min(1,c.slideT);try{trackLocal(trk,c);}catch(_){errQuiet(_);}}
// застряли за обочиной: стоим на откосе или ниже дороги и не едем — счётчик; 2,5 с — маршалы возвращают на дорогу
function hangTick(me,T,dt){const busy=me.wait||me.pitT>0||me.svc===2||me.dnf||me.fin!==null||me.inWater===2||R.t<=2;
  const off=Math.abs(me.lat)>T.W/2+1.2,still=Math.abs(me.vx)<1.5;
  if(busy){me.hangT=0;return false;}
  if(me.stopT>0){me.offStop=off?1:0;me.hangT=0;return false;}          // чинят после аварии — стоим где стоим
  if(me.offStop){me.offStop=0;if(off){me.hangT=0;racerBackOnTrack(me,true);return true;}}   // починили за обочиной — гонка продолжается с дороги
  if(!off||!still){me.hangT=0;return false;}
  const G=groundTilt(me,T),steep=G.sl>0.3||G.dh>1||G.dh<-1;me.hangT=(me.hangT||0)+dt*(steep?1:0.5);   // на ровном поле даём вдвое больше времени: там выезжают сами
  if(me.hangT>2.5){me.hangT=0;racerBackOnTrack(me,true);return true;}return false;}
