/* ================= 0.82 · живой заезд, 82.35: РАЗВОРОТ ПОСЛЕ ЗАНОСА — БЕЗ «ПОНЧИКОВ» =================
   Слово автора: «Часто машины компьютера странно ведут себя — делают „донаты“ (крутятся на месте)». Причина (0.34): «вперёд с полным
   рулём» на постоянном газу 0,42 — у мощной машины это втрое-впятеро больше, чем держат задние колёса: они срывались, нос проскакивал
   направление дороги, и манёвр начинался заново — таким же газом. Теперь, как у гонщика:
   • остановиться, пропустить тех, кто едет рядом;
   • газ — по сцеплению задних колёс (без пробуксовки) и не быстрее 4 м/с; после неудачной попытки — меньше;
   • руль убавляется по мере выравнивания; машина смотрит вдоль дороги (30°) — дальше едет обычный водитель;
   • на узкой дороге — в три приёма: вперёд до края, назад с обратным рулём, снова вперёд. */
const REC82={vF:4,vB:2.6,ok:0.5,start:1.15,dn:0.8};
function recover82(c,T,dt,v){
  if(c.player||c.dnf||c.fin!==null||c.stopT>0||c.pitT>0||c.wait||c.inWater){c.rev=false;c.rec=null;return false;}
  const P=pathOf82(T,linePrec(c)),dirA=P.H[c.idx],ang=angWrap(c.yaw-dirA),aa=Math.abs(ang),sg=ang<0?-1:1,av=Math.abs(c.vx);
  // упёрся (в стену, скалу, чужую машину): газ есть, а машина стоит — сдать назад
  c.blkT=!c.rec&&c.lastThr82>0.3&&av<0.3&&R.t>3?(c.blkT||0)+dt:0;
  if(!c.rec){
    // машину крутит на ходу: полный тормоз прямо — быстрее остановиться, чем ловить (дальше — разворот)
    if(aa>REC82.start&&R.t>2&&(av<6||aa>1.9)){c.rec={ph:'stop',t:0,n:0,tt:0};}
    else if(c.blkT>1.1){c.rec={ph:'back',t:0,n:0,tt:0,blk:1};c.blkT=0;}else return false;}
  const Q=c.rec;Q.t+=dt;Q.tt+=dt;const steer=x=>{c.delta+=clamp(clamp(x,-0.55,0.55)-c.delta,-2.4*dt,2.4*dt);};
  // куда поворачивать: стоит почти задом — в ту сторону, где дорога шире; начатый поворот не меняем (иначе у ±180° руль дёргался)
  if(Q.sg===undefined||aa<2.2)Q.sg=aa<2.2?sg:(c.lat>0?1:-1);const S=Q.sg;
  const mu=Math.max(0.12,c.muNow||0.6),Fz=c.m*GRAV*c.a/c.L,pw=Math.max(1,c.P*(1-c.dmg/250)*(c.limp?0.65:1)),k=Math.pow(0.72,Q.n),grip=u=>clamp(0.55*k*mu*Fz*Math.max(av,2.2+0.22*(c.gr[0]||8))/pw*u+0.02,0.06,0.7);
  // поперечная координата носа и кормы (м от оси): упёрлись в край — меняем ход
  const lx=-(Math.sin(c.yaw)*T.T[c.idx][1]-Math.cos(c.yaw)*T.T[c.idx][0]),hl=c.L/2+0.9,e=T.W/2+0.9,wall=T.bar[c.idx]||T.segCol&&T.segCol[c.idx]&&T.segCol[c.idx].length,ee=wall?T.W/2-0.2:e+0.8;
  const nose=c.lat+lx*(hl+av*0.35),tail=c.lat-lx*(hl+av*0.35),noseOut=Math.abs(nose)>ee&&nose*lx>0,tailOut=Math.abs(tail)>ee&&tail*lx<0;
  const to=ph=>{Q.next=ph;Q.ph='halt';Q.t=0;};
  if(Q.ph==='stop'){c.rev=c.vx<-0.3;c.thr=0;c.brk=av>4?0.7:1;steer(0);
    if(av<0.5||Q.t>4){// прежде чем выезжать поперёк — пропустить тех, кто рядом (не дольше 4 с)
      const near=R.cars.some(o=>o!==c&&!o.dnf&&o.vx>6&&(()=>{const g=gap82(T,c,o);return g<4&&g>-Math.max(25,o.vx*1.6);})());
      if(!near||Q.t>4+Q.n){Q.ph=noseOut?'back':'fwd';Q.t=0;}}}
  else if(Q.ph==='halt'){c.rev=c.vx<-0.2;c.thr=0;c.brk=1;steer(Q.next==='back'?S*0.55:-S*0.55);if(av<0.45||Q.t>1.6){Q.ph=Q.next||'fwd';Q.t=0;}}
  else if(Q.ph==='back'){c.rev=true;c.brk=0;c.thr=av<REC82.vB?0.7:0;steer(Q.blk&&aa<0.6?-S*0.3:S*0.55);
    if((aa<0.7&&!Q.blk)||Q.t>(Q.blk?1.7:3.2)||(Q.t>0.5&&tailOut)){Q.blk=0;Q.n+=0.34;to('fwd');}}
  else{c.rev=false;c.brk=av>REC82.vF+1?0.3:0;steer(-S*Math.min(0.55,aa*0.8));c.thr=av<REC82.vF?grip(c.slipR>0.15?0.4:1):0;if(c.spinw>0.02)c.thr=Math.max(0.06,c.thr*0.5);
    if(aa<REC82.ok&&Math.abs(c.r)<0.9){c.rec=null;c.o82=undefined;c.recN82=(c.recN82||0)+1;return false;}
    if(noseOut&&aa>0.6||Q.t>5.5||(Q.t>1.5&&av<0.25)){Q.n+=0.34;to('back');}}
  if(Q.n>4.5||Q.tt>26){c.rec=null;c.rev=false;c.recFail=1;return false;}
  return true;}
