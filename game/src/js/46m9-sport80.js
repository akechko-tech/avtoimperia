/* ===== 0.81 · 3D (81.6): партия 5 — кузова и гоночная техника 1980–1999 уровня образца =====
   Четыре вида (раньше их рисовал прежний строитель 46j-work80.js / 46k-formula80.js — угловато, без салона и прозрачных стёкол):
     supercar80   — суперкар (b81): среднемоторный клин 1980-х (заборники на капоте, поднимающиеся или прикрытые фары, жалюзи над мотором,
                    крыло на стойках) и обтекаемое купе 1990-х (прямоугольные фары, малый спойлер, боковые заборники);
     roadster80   — лёгкий родстер (b80): открытый кузов, сложенный верх с дугами, фары поднимаются (до 1997) или стоят в носу (с 1998), приборы-циферблаты;
     formula80    — формульная машина 1980–1999 (gp1925/gp1912): «граунд-эффект» с юбками (1980–82), турбо-эпоха с плоским дном и «бутылкой»
                    (1983–88), поднятый нос с крылом под ним и высокие борта кокпита (1989–99), узкая колея и канавки на шинах с 1998 года;
                    номер, полоса цвета страны, закрытый шлем со стеклом и HANS-подобной стойкой не нужен;
     proto80      — прототип на выносливость (style 'sport' с S.mq, 1960–1999): закрытое купе с «теплицей»: 1960–68 — низкое купе с круглыми фарами,
                    1969–79 — клин с широкими крыльями и коротким хвостом, 1980–91 — «Группа С» с закрытыми задними колёсами и крылом на стойках,
                    1992–99 — широкий GT1 с носовыми фарами. 1950–1959 строит gp40 (не трогаем).
   Панель: b81Dash90 (щиток 1980–1990-х: стрелочные или цифровые приборы, консоль, подушка в руле с 1990-х). Кузов — b81Shell, «теплица» — b81House.
   У легенды (b81Var) — не меньше шести черт. Эмблем нет. */

B81_PICK.push(S=>{if(!S||typeof S.y!=='number')return '';const st=S.style||'';if(st==='moto'||/^gp/.test(st))return '';
  if(S.b==='b81')return 'supercar80';if(S.b==='b80')return 'roadster80';return '';});
// формула 1980–1999 и прототипы 1960–1999: gp1912 после 1939 года перехватывает gp10 — выбор ставим поверх реестра
(function(){const k0=body81Kind;body81Kind=function(S){if(S&&typeof S.y==='number'){
  if((S.style==='gp1912'||S.style==='gp1925')&&S.y>=1980)return 'formula80';
  if(S.style==='sport'&&S.mq&&S.y>=1960)return 'proto80';}
  return k0(S);};})();

/* ---------- панель 1980–1990-х: стрелочные или цифровые приборы, консоль с радио, дефлекторы, рычаг; с 1990-х — подушка в руле ---------- */
// o: x — место водителя, zf — передняя кромка панели, ytop, ybot, hw, fy — пол, col, dig — цифровая панель
function b81Dash90(M,X,o){const {x,zf,ytop,ybot,hw,fy}=o,hi=MLOD===1,dk=o.col||'#141416',N=[0,0.22,-1],dig=!!o.dig;
  mRBox(M,-hw,ybot,zf,hw,ytop-0.02,zf+0.26,0.045,dk,'leather');mTube(M,[[-hw,ytop-0.03,zf+0.02],[hw,ytop-0.03,zf+0.02]],0.032,hi?10:4,dk,'leather');
  if(!hi)return;
  // козырёк щитка и приборы: две большие шкалы + малые или светящаяся полоса
  const cy=ytop-0.06,cz=zf-0.02;mRBox(M,x-0.21,cy-0.08,cz-0.04,x+0.21,cy+0.06,cz+0.02,0.03,dk,'leather');
  if(dig){mFace(M,[[x-0.17,cy-0.06,cz-0.043],[x+0.17,cy-0.06,cz-0.043],[x+0.17,cy+0.035,cz-0.043],[x-0.17,cy+0.035,cz-0.043]],'#0a0d10','lens',[x,cy,cz-1]);
    for(let k=0;k<14;k++){const kk=k/13;mFace(M,[[x-0.15+kk*0.14,cy+0.005,cz-0.0445],[x-0.15+kk*0.14+0.007,cy+0.005,cz-0.0445],[x-0.15+kk*0.14+0.007,cy+0.012+kk*0.02,cz-0.0445],[x-0.15+kk*0.14,cy+0.012+kk*0.02,cz-0.0445]],kk<0.7?'#4ad37a':'#e8b43a','lens',[x,cy,cz-1]);}
    mFace(M,[[x+0.04,cy-0.03,cz-0.0445],[x+0.15,cy-0.03,cz-0.0445],[x+0.15,cy+0.02,cz-0.0445],[x+0.04,cy+0.02,cz-0.0445]],'#e86a2a','lens',[x,cy,cz-1]);}
  else{[-1,1].forEach(sd=>b81Gauge(M,[x+sd*0.085,cy-0.005,cz-0.042],N,0.062,{val:sd>0?0.45:0.3,ticks:10,face:'#121214'}));
    [-0.17,0.17].forEach((dx,i)=>b81Gauge(M,[x+dx,cy+0.0,cz-0.03],N,0.024,{val:0.35+i*0.2,ticks:0}));}
  // дефлекторы: два круглых по краям, прямоугольный в центре
  [-hw+0.1,hw-0.1].forEach(xx=>b81Rev(M,[xx,ytop-0.075,zf-0.012],[0,0,-1],[[0.036,0],[0.04,0.008],[0.03,0.012],[0.001,0.012]],hi?12:6,'#26262a','paint'));
  // консоль: радио, климат (три ручки), рычаг передач с чехлом
  const top=ybot+0.03;mRBox(M,-0.12,fy,zf-0.5,0.12,top,zf+0.02,0.04,dk,'leather');
  mRBox(M,-0.085,top-0.09,zf-0.013,0.085,top-0.01,zf+0.005,0.006,'#1c1c1f','paint');mRBox(M,-0.06,top-0.07,zf-0.017,0.06,top-0.04,zf-0.01,0.002,dig?'#2a6a4a':'#3a3a3e','lens');
  for(let k=0;k<6;k++)mLathe(M,[-0.07+k*0.028,top-0.025,zf-0.017],'z',[[0.007,0],[0.007,-0.006],[0.001,-0.007]],8,'#8a8e94','metal');
  [-0.06,0,0.06].forEach(dx=>mLathe(M,[dx,top-0.13,zf-0.013],'z',[[0.014,0],[0.014,-0.012],[0.001,-0.014]],10,'#2a2a2d','paint'));
  const gz=zf-0.32;mRBox(M,-0.06,fy+0.13,gz-0.1,0.06,fy+0.138,gz+0.08,0.004,'#1c1c1f','leather');mTube(M,[[0,fy+0.138,gz],[0,fy+0.3,gz-0.04]],0.008,6,'#9a9da2','chrome');mSphere(M,0,fy+0.31,gz-0.04,0.022,'#141414','leather');}
// руль 1980–1990-х: толстый обод с накладкой, три спицы; с 1990 года — большая подушка безопасности в ступице
function b81Steer90(M,x,y,z,r,tilt,yr){const hi=MLOD===1;b81Steer(M,x,y,z,r,tilt,Math.max(1973,Math.min(yr,1999)));
  if(yr>=1990)mLathe(M,[x,y,z-0.004],'z',[[r*0.36,0],[r*0.34,-0.034],[r*0.2,-0.046],[0.001,-0.048]],hi?14:7,'#17171a','leather');
  else mLathe(M,[x,y,z-0.004],'z',[[r*0.3,0],[r*0.28,-0.024],[0.001,-0.032]],hi?12:6,'#17171a','leather');}
// ковш с боковыми валиками: подушка, спинка, подголовник
function s80Bucket(M,x,fy,zs,w,hb,c,pl){mRBox(M,x-w,fy-0.0,zs-0.4,x+w,fy+0.05,zs+0.14,0.03,c,'leather');mRBox(M,x-w+0.01,fy+0.01,zs-0.52,x+w-0.01,fy+hb,zs-0.4,0.06,c,'leather');
  [-1,1].forEach(sd=>mRBox(M,x+sd*(w-0.035)-0.03,fy+0.03,zs-0.5,x+sd*(w-0.035)+0.03,fy+hb*0.7,zs-0.38,0.02,shade(c,-0.15),'leather'));
  mRBox(M,x-0.07,fy+hb-0.02,zs-0.5,x+0.07,fy+hb+0.13,zs-0.42,0.03,c,'leather');b81Pleats(M,x-w+0.02,x+w-0.02,fy+0.052,zs-0.38,zs+0.1,5,pl||shade(c,-0.2));}

/* ===== суперкар 1980–1990-х (b81): среднемоторный, низкий, широкий ===== */
B81_KINDS.supercar80=b81Lite(X=>{const {M,S,hi,y}=X,V=(S.nv?null:b81Var(S)),T=V?V.T:{},vs=(i,a,c,d)=>V?V.span(i,a,c):d,vp=(i,A,d)=>V?V.pick(i,A):d,E=y>=1992?1:0,col=S.color||'#b8201a',blk='#151618',chrome='#d6dadf',
  fe=T.e==='front',dz=fe?-0.5:0,
  wb=2.45+vs(1,-0.06,0.08,0),zF=wb/2,zR=-wb/2,rF=0.325+vs(2,-0.01,0.012,0),rR=0.335+vs(2,-0.01,0.012,0),tF=0.79+vs(3,-0.02,0.03,0),tR=0.8+vs(3,-0.02,0.03,0),
  z0=-2.155-vs(4,-0.05,0.08,0),z1=2.205+vs(5,-0.06,0.1,0),zWb=(fe?0.4:0.84)+vs(6,-0.07,0.09,0),zWt=(fe?-0.15:0.26)+vs(7,-0.06,0.07,0),zRt=(fe?-1.0:-0.55)+vs(9,-0.08,0.08,0),zRb=(fe?-1.6:-1.12)+vs(8,-0.07,0.07,0),
  rh=vs(10,-0.03,0.035,0),nh=vs(11,-0.04,0.05,0),hump=vs(12,0.02,0.07,0.045),hwm=0.975+vs(13,-0.01,0.015,0),
  two=T.t2==='1'||(V&&T.t2===undefined&&V.r(20)<0.18),roofC=T.r==='soft'?'#2f2a24':two?(V&&V.r(21)<0.5?blk:'#ecebe4'):col,
  lm=T.l==='hidden'||T.l==='popup'||T.l==='covered'?'hid':T.l==='flush'||T.l==='infender'||T.l==='4round'||T.l==='2round'||T.l==='free'||T.l==='fender'?'flush':V?V.pick(22,E?['flush','flush','flush','hid']:['hid','hid','flush','flush']):E?'flush':'hid',
  rnd=T.l==='4round'||T.l==='2round'?true:T.l?false:V?V.r(23)<(E?0.4:0.2):false,
  wn=s60Wheel(V,T,'alloy'),bu=T.bu||(V?V.pick(24,['lip','none','full']):'lip'),gT=T.g||(V?V.pick(25,['slot','oval','split','wide']):'slot');
  X.setWt(wn);
  const yt=s60Mono([[z0,0.74],[z0+0.1,0.86],[z0+0.45,0.93+rh*0.3],[zRb-0.1,0.95+rh*0.4],[(zRb+zWb)/2,0.92+rh*0.4],[zWb-0.5,0.87],[zWb,0.84+nh*0.3],[zWb+0.6,0.7+nh*0.5],[z1-0.5,0.6+nh*0.7],[z1-0.12,0.5+nh],[z1,0.44+nh]]);
  const hwf=b81Mono([[z0,0],[z0+0.004,0.5],[z0+0.04,0.78],[z0+0.16,hwm-0.1],[z0+0.5,hwm-0.04],[-1.2,hwm],[-0.4,hwm-0.02],[0.6,hwm-0.04],[1.3,hwm-0.04],[z1-0.5,hwm-0.1],[z1-0.18,0.8],[z1-0.05,0.58],[z1-0.01,0.32],[z1,0]]),
    ysf=b81Lin([[z0,0.44],[z0+0.15,0.27],[z0+0.4,0.2],[z1-0.45,0.2],[z1-0.12,0.26],[z1,0.34]]);
  const yR=b81Mono([[zRb-0.08,0.99+rh*0.5],[zRt,1.075+rh],[zWt+0.02,1.098+rh],[zWb+0.06,1.0+rh*0.6]]);
  if(!hi)return s60Lo(X,{wn,z0,z1,zWb,zRb,hw:hwf,ys:ysf,yt,wheels:[[-tF,rF,zF,rF,0.24,true],[tF,rF,zF,rF,0.24,true],[-tR,rR,zR,rR,0.3,false],[tR,rR,zR,rR,0.3,false]],arch:[[zF,rF,rF*1.9],[zR,rR,rR*1.9]],
    cab:{zWb,zWt,zRt,zRb,roof:roofC,tum:0.74,yR},lamps:[[-0.62,0.62,z1-0.5,0.07],[0.62,0.62,z1-0.5,0.07]],tail:[0.64,0.58],
    drv:{x:0.34,y:0.2,z:-0.2+dz,hz:0.32+dz,hy:0.68,sx:0.34,sy:0.68,sz:0.3+dz,sr:0.18,st:0.5,rec:[0.88,0.28]},eye:[0.34,0.96,-0.12+dz],len:[z0,z1],track:tR*2});
  const Sh=b81Shell(M,{z0,z1,col,n:E?3.2:5,tuck:0.1,sL:0.34,N:20,endK0:1.2,endK1:1.2,
    peak:(z,xr)=>hump*(b81ss(0.95,1.3,z)*(1-b81ss(1.9,2.1,z))+1.1*b81ss(-1.95,-1.65,z)*(1-b81ss(zRb-0.25,zRb-0.02,z)))*Math.exp(-Math.pow((xr-0.8)/0.2,2)),
    hw:hwf,ys:ysf,ym:z=>yt(z)-0.13,yt,arches:[[zF,rF,rF+0.03],[zR,rR,rR+0.03]],cut:{z0:zRb,z1:zWb,s:0.52},extraZ:[zWt,zRt,zWb-0.14,-0.4+dz],bulk:[[zWb,'#111112',-1],[-0.72+dz,'#111112',1]],
    inner:{z0:-0.9+dz,z1:zWb-0.04,c:'#3a3a3e'},floor:{xin:0.52}});
  const Hs=b81House(M,Sh,{s0:0.52,zRb,zRt,zWt,zWb,yR,tum:vs(14,0.62,0.8,0.7),ru:3,uS:0.6,rc:vs(15,0.14,0.26,0.2),bow:0.025,
    rear:fe?'fast':'small',rgl:vs(16,0.2,0.4,0.3),qRear:fe?vs(17,0.25,0.5,0.35):vs(17,0.12,0.36,0.24),col,roof:roofC,frame:V&&V.r(18)<0.3?blk:col,belt:blk,beltM:'matte',drip:blk,lin:'#2a2a2d',glass:'#3c4a52'});
  [-1,1].forEach(sd=>{b81Wheel(X,sd*tF,rF,zF,rF,0.24,true,wn);b81Wheel(X,sd*tR,rR,zR,rR,0.3,false,wn);});
  [[zF,rF,rF+0.03],[zR,rR,rR+0.03]].forEach(a=>b81ArchLip(M,Sh,a,blk,0.014,{out:0.01}));
  const nose=(x,y)=>Sh.end(x,y,true),tail=(x,y)=>Sh.end(x,y,false);
  // нос: нижний воздухозаборник и решётка (щель, овал, две раздельные), нижняя губа, указатели, номер
  const gw=0.5+vs(30,-0.1,0.12,0),gb=0.22+vs(31,-0.03,0.05,0),gh=0.1+vs(32,-0.02,0.05,0);
  if(gT==='oval'||gT==='round'||gT==='horseshoe'){const ov=t=>{const a=t*Math.PI*2;return nose(gw*0.7*Math.cos(a),gb+gh*0.65+gh*0.7*Math.sin(a));};b81Patch(M,nose,-gw*0.7,gw*0.7,gb,gb+gh*1.3,hi?10:3,2,0.003,'#101112','matte');b81Rib(M,ov,0,1,hi?28:8,0.02,0.006,blk,'matte',{h:0.01});}
  else if(gT==='split'){[-1,1].forEach(sd=>b81Patch(M,nose,sd>0?0.08:-gw*0.9-0.08,sd>0?gw*0.9+0.08:-0.08,gb,gb+gh,hi?6:2,2,0.003,'#101112','matte'));}
  else b81Patch(M,nose,-gw,gw,gb,gb+gh,hi?12:3,2,0.003,'#101112','matte');
  if(hi&&gT!=='split'){const nb=vp(33,[2,3,4],3);for(let k=1;k<nb;k++){const yy=gb+gh*k/nb;b81Rib(M,t=>nose(-gw*0.9+gw*1.8*t,yy),0,1,8,0.008,0.006,'#2a2b2d','matte',{h:0.004});}}
  b81Rib(M,t=>{const [p,n]=nose(-0.9+1.8*t,0.16);return [b81add(p,n,0.012),n];},0,1,hi?18:5,0.04,0.004,blk,'matte',{h:0.014});
  [-1,1].forEach(sd=>{b81Patch(M,nose,sd>0?gw+0.04:-gw-0.2,sd>0?gw+0.2:-gw-0.04,gb+0.01,gb+0.07,3,1,0.004,'#d98a1c','lens',{l:0});});
  b81Plate(M,nose,-0.22,0.22,gb-0.1,gb-0.04,{num:S.num});
  // фары: прикрытые крышками (поднимающиеся) на гребне капота или вставленные в нос
  const lxo=vs(34,-0.05,0.06,0),lz=z1-0.64+vs(35,-0.06,0.08,0);
  [-1,1].forEach(sd=>{
    if(lm==='flush'){const [p,n]=b81Front(Sh,sd*(0.62+lxo),0.56);
      if(rnd){b81Lamp(M,p,b81Fwd(n),0.082);const [p2,n2]=b81Front(Sh,sd*(0.4+lxo),0.5);b81Lamp(M,p2,b81Fwd(n2),0.062);}
      else{const yL=b81RY(Sh,0.6,0.565,0.03),xc=b81RX(Sh,0.62+lxo,0.2,yL),xa=sd*(xc-0.2),xb=sd*(xc+0.2);b81Patch(M,nose,Math.min(xa,xb)-0.015,Math.max(xa,xb)+0.015,yL-0.06,yL+0.06,hi?4:2,2,0.003,blk,'matte');b81Patch(M,nose,Math.min(xa,xb),Math.max(xa,xb),yL-0.046,yL+0.046,hi?4:2,2,0.006,'#eef0ea','lens',{l:2});}}
    else{const x0=Math.min(sd*0.44,sd*0.84),x1=Math.max(sd*0.44,sd*0.84);b81Patch(M,(u,v)=>Sh.top(u,v),x0,x1,lz-0.12,lz+0.12,hi?4:2,2,0.004,shade(col,-0.18),'paint');
      [lz-0.12,lz+0.12].forEach(z=>b81Rib(M,t=>Sh.top(x0+(x1-x0)*t,z),0,1,4,0.006,0.005,blk,'matte'));const [p,n]=b81Front(Sh,sd*0.66,0.48);b81Lamp(M,p,b81Fwd(n),0.05,{l:2});}});
  // бампер: губа или обвес по низу (хром не нужен — пластик в цвет кузова или чёрный)
  if(bu==='full'||bu==='lip'){[-1,1].forEach(sd=>b81Rib(M,t=>{const [p,n]=tail(sd*(0.12+0.72*t),0.34);return [b81add(p,n,0.008),n];},0,1,hi?8:3,0.035,0.004,blk,'matte',{h:0.01}));}
  // капот: заборники (у переднемоторных — выштамповки), швы
  if(E===0&&!fe&&hi)[-1,1].forEach(sd=>b81Patch(M,(u,v)=>Sh.top(u,v),Math.min(sd*0.22,sd*0.44),Math.max(sd*0.22,sd*0.44),zWb+0.5,zWb+0.78,4,4,0.004,'#0c0c0d','matte'));
  else if(hi)[-1,1].forEach(sd=>b81Rib(M,t=>Sh.top(sd*0.3,zWb+0.35+(z1-zWb-0.7)*t),0,1,8,0.007,0.002,blk,'matte'));
  // боковина: двери, ручки, заборник мотора за дверью (с воздухоотводами), зеркала, указатели
  [-1,1].forEach(sd=>{const sdz=(z,y)=>Sh.side(z,y,sd);
    [zWb-0.04,-0.46+dz+vs(37,-0.05,0.06,0)].forEach(zz=>b81Rib(M,t=>sdz(zz,0.27+t*(Sh.sec(zz,0.52)[1]-0.29)),0,1,8,0.006,0.002,blk,'matte'));
    b81Patch(M,(z,y)=>sdz(z,y),-0.3+dz,-0.18+dz,0.7,0.73,2,1,0.003,blk,'matte');
    if(!fe){const iz=-1.02+vs(38,-0.08,0.1,0),iw=0.36+vs(39,0,0.14,0);b81Patch(M,(z,y)=>sdz(z,y),iz,iz+iw,0.36,0.64,hi?5:2,3,0.003,'#0c0c0d','matte');
      if(hi)for(let k=1;k<4;k++)b81Rib(M,t=>sdz(iz+0.02+(iw-0.04)*t,0.36+0.07*k),0,1,4,0.006,0.005,col,'paint',{h:0.003});}
    else{const gz=1.0+vs(38,-0.1,0.15,0),n=hi?vp(42,[3,4,5],4):2;for(let k=0;k<n;k++)b81Patch(M,(z,y)=>sdz(z,y),gz+k*0.07,gz+k*0.07+0.035,0.5,0.66,1,2,0.004,'#0c0c0d','matte');}
    b81Patch(M,(z,y)=>sdz(z,y),zF-0.18,zF+0.18,0.2,0.24,hi?4:2,1,0.003,blk,'matte');   // порог
    const [mp]=sdz(zWb-0.16,0.84),hp=[mp[0]+sd*0.08,mp[1]+0.05,mp[2]-0.04];b81Tube(M,[mp,hp],0.01,blk,'paint');mRBox(M,hp[0]-0.012,hp[1]-0.03,hp[2]-0.06,hp[0]+0.035,hp[1]+0.03,hp[2]+0.02,0.012,vp(41,[col,blk],col),'paint');});
  // мотор за кабиной: поперечные жалюзи и стекло-«окно» над мотором (1980-е)
  if(!fe){const nlv=hi?vp(42,[6,8,10,12],9):Math.min(5,vp(42,[6,8,10],8)),zl0=zRb-0.12,sp=Math.min(0.1,(zl0-z0-0.35)/nlv);
    for(let q=0;q<nlv;q++){const z=zl0-q*sp;b81Rib(M,t=>Sh.top(-0.55+1.1*t,z),0,1,hi?8:3,0.028,0.004,blk,'matte',{h:0.004});}}
  else{const nv=hi?vp(42,[3,4,5],4):2;for(let q=0;q<nv;q++){const z=zWb+0.5+q*0.1;[-1,1].forEach(sd=>b81Rib(M,t=>Sh.top(sd*(0.2+0.26*t),z),0,1,hi?4:2,0.02,0.004,blk,'matte',{h:0.004}));}}
  b81Wipers(M,Hs,zWb-0.18,blk);
  b81Frames(M,Hs,{zRb,zRt,zWt,zWb,uS:0.6,rear:fe?'fast':'small'},{col:'#0e0e0f',mat:'paint',r:0.006});
  // крыло на стойках (1980-е, у части — 1990-х) или спойлер-«утиный хвост»
  const wing=E===0?(V?V.r(26)<0.75:true):(V?V.r(26)<0.35:false);
  if(wing){const wz=z0+0.4+vs(27,-0.04,0.06,0),wy=Sh.topY(0,wz)+0.17+vs(28,-0.02,0.05,0),ww=0.84+vs(29,-0.04,0.04,0);
    mRBox(M,-ww,wy,wz-0.3,ww,wy+0.03,wz,0.01,col,'paint',1);mRBox(M,-ww*0.97,wy+0.045,wz-0.34,ww*0.97,wy+0.06,wz-0.16,0.006,col,'paint',1);
    [-1,1].forEach(sd=>{mRBox(M,sd*ww-0.012,wy-0.03,wz-0.33,sd*ww+0.012,wy+0.12,wz+0.01,0.005,shade(col,-0.1),'paint',1);b81Tube(M,[[sd*0.46,Sh.topY(sd*0.46,wz-0.1)-0.01,wz-0.12],[sd*0.46,wy,wz-0.12]],0.018,blk,'paint');});}
  else{const sy=Sh.topY(0,z0+0.2);mRBox(M,-0.72,sy-0.01,z0+0.04,0.72,sy+0.045,z0+0.3,0.015,col,'paint');}
  // корма: тёмная панель, фонари (круглые, горизонтальная полоса, малые), номер, патрубки
  const tl=T.tl==='horiz'||T.tl==='rect'||T.tl==='vert'?'rect':T.tl==='small'?'small':T.tl==='round'?'round':V?V.pick(43,E?['rect','round','rect']:['round','rect','round','small']):E?'rect':'round',rp=vs(44,-0.03,0.04,0);
  b81Patch(M,tail,-0.76,0.76,0.3,0.6+rp,hi?10:3,3,0.003,'#18191b','matte');
  [-1,1].forEach(sd=>{MTAG.l=1;
    if(tl==='round'){[0.5,0.68].forEach((xx,q)=>{const [p,n]=tail(sd*xx,0.52+rp*0.4);b81Rev(M,p,n,[[0.05,-0.005],[0.052,0.01],[0.044,0.018],[0.001,0.02]],hi?12:6,q?'#d98a1c':'#b3140c','lens');});}
    else if(tl==='small'){const [p,n]=tail(sd*0.68,0.52+rp*0.4);b81Rev(M,p,n,[[0.06,-0.005],[0.062,0.01],[0.05,0.02],[0.001,0.022]],hi?12:6,'#b3140c','lens');}
    else b81Patch(M,tail,sd>0?0.16:-0.84,sd>0?0.84:-0.16,0.5+rp*0.4,0.58+rp*0.5,4,2,0.006,'#b3140c','lens',{l:1});
    MTAG.l=0;M.lamps.push([sd*0.7,0.54,z0-0.02]);
    [0.12,0.26].slice(0,V&&V.r(45)<0.4?1:2).forEach(x=>b81Rev(M,[sd*x,0.28,z0+0.05],[0,0,-1],[[0.034,0],[0.038,0.14],[0.03,0.15],[0.0,0.12]],hi?12:6,'#c8ccd0','chrome'));});
  b81Plate(M,tail,-0.22,0.22,0.36,0.43,{num:S.num});
  // салон: пол, два ковша, панель 1980–1990-х, руль, рычаг; водитель полулёжа
  const fy=0.2,sx=0.34;mFace(M,[[-0.6,fy,-1.0+dz],[0.6,fy,-1.0+dz],[0.6,fy,0.72+dz],[-0.6,fy,0.72+dz]],'#1c1b1a','cloth',[0,fy-1,0]);
  const dig=V?V.r(46)<(E?0.55:0.3):E===1,dd=0.04;
  b81Dash90(M,X,{x:sx,zf:0.46+dz,ytop:0.74,ybot:0.5,hw:0.68,fy,col:vp(47,['#202022',shade(col,-0.45),'#3a2c24'],'#202022'),dig});
  const sc=vp(48,['#2a2a2c','#8a2a22','#c9b890','#4a3a2a','#6a6a70'],'#2a2a2c');
  [-1,1].forEach(sd=>s80Bucket(M,sd*sx,fy,0.0+dz,0.22,0.58,sc));
  b81Steer90(M,sx,0.68,0.3+dz,0.18,0.5,y);b81Column(M,{x:sx,y:0.64,z:0.34+dz,era:1990,fy,zp:0.6+dz});b81Inside(M,{x:sx,fy,zDash:0.46+dz,zHead:-0.12+dz,yHead:1.04,visor:'#2a2a2c',mini:1});
  b81Sit(X,sx,0.2,-0.22+dz,0.32+dz,0.68,0.78,0.28,{zF:0.66+dz,yF:0.2,c:'#2a2e36'});
  M.eye=[sx,0.96,-0.14+dz];M.exh=[[0.2,0.28,z0]];return {len:[z0,z1],track:tR*2};});

/* ===== лёгкий родстер 1989–1999 (b80): открытый кузов, сложенный верх, фары поднимаются ===== */
// простой уровень родстера: гладкий лофт низа (в зоне кокпита — ниже), стекло, сиденья, водитель — не тяжелее прежнего
function r80Lo(X,o){const {M,col}=X,{z0,z1,zF,zR,r,tt,hwf,ysf,zWb}=o,st=[];X.setWt(o.wn||'alloy');
  [[-tt,zF,0.17,true],[tt,zF,0.17,true],[-tt,zR,0.19,false],[tt,zR,0.19,false]].forEach(w=>X.WH(w[0],r,w[1],r,w[2],false,w[3]));
  const cp=z=>1-b81ss(-0.9,-0.7,z)*(1-b81ss(zWb-0.1,zWb+0.2,z)),ytL=z=>o.yt(z)-(0.27)*(1-b81ss(-0.8,-0.66,z)*(1-b81ss(zWb-0.2,zWb,z))>0.5?0:1);
  const yL=z=>{const k=b81ss(-0.9,-0.75,z)*(1-b81ss(zWb-0.16,zWb,z));return o.yt(z)-0.24*k;};
  const Z=[[z1-0.01,0],[z1-0.16,0],[zWb,0],[-0.74,0],[z0+0.02,0]];
  [[zF,r],[zR,r]].forEach(([wz,rr])=>{const Ra=rr+0.03;[[wz+Ra+0.03,0],[wz+Ra,rr*1.9],[wz-Ra,rr*1.9],[wz-Ra-0.03,0]].forEach(q=>st.push(q));});
  Z.forEach(q=>{if(![[zF,r],[zR,r]].some(([wz,rr])=>Math.abs(q[0]-wz)<rr+0.08))st.push(q);});
  st.sort((a,b)=>b[0]-a[0]);const S=st.filter((q,i)=>i===0||st[i-1][0]-q[0]>0.012).map(([z,hy])=>{const w=Math.max(0.02,o.hwf(z)),yt=yL(z)-0.02,yb=Math.min(Math.max(o.ysf(z),hy),yt-0.1);return {z,p:rsec(w,w*0.97,yb,yt,Math.min(0.05,w*0.5),Math.min(0.2,(yt-yb)*0.4),1,'o')};});
  mLoft2(M,S,col,'paint',{wrap:true});mCap(M,S[0],col,'paint',1);mCap(M,S[S.length-1],col,'paint',-1);
  X.windscreen(zWb,0.66,0.74,1.18,{lean:0.3});mRBox(M,-0.7,0.8,-1.42,0.7,0.88,-0.84,0.04,'#222326','cloth',1);
  mRBox(M,o.sx-0.2,0.5,-0.58,o.sx+0.2,0.98,0.0,0.03,'#2a2a2c','leather',1);
  [-1,1].forEach(sd=>{MTAG.l=2;mLathe(M,[sd*o.lampsX,0.7,z1-0.7],'z',[[0.07,0],[0.001,0.04]],6,'#eef0ea','lens');MTAG.l=0;});
  [-1,1].forEach(sd=>{MTAG.l=1;mFace(M,[[sd*0.62-0.1,0.6,z0-0.004],[sd*0.62+0.1,0.6,z0-0.004],[sd*0.62+0.1,0.68,z0-0.004],[sd*0.62-0.1,0.68,z0-0.004]],'#b3140c','lens',[0,0.64,z0+1]);MTAG.l=0;M.lamps.push([sd*0.62,0.64,z0-0.02]);});
  X.steer(o.sx,0.76,zWb-0.4,0.17,0.45);X.drvF(o.sx,0.5,-0.24,zWb-0.42,0.74);M.eye=[o.sx,o.eyeY,-0.16];M.exh=[[0.4,0.26,z0]];return {len:[z0,z1],track:tt*2};}
B81_KINDS.roadster80=b81Lite(X=>{const {M,S,hi,y}=X,V=(S.nv?null:b81Var(S)),T=V?V.T:{},vs=(i,a,c,d)=>V?V.span(i,a,c):d,vp=(i,A,d)=>V?V.pick(i,A):d,col=S.color||'#2a5a9a',blk='#151618',chrome='#d6dadf',
  late=y>=1998,wb=2.265+vs(1,-0.05,0.07,0),zF=wb/2,zR=-wb/2,r=0.3+vs(2,-0.008,0.01,0),tt=0.705+vs(3,-0.02,0.025,0),z0=-wb/2-0.84-vs(4,-0.04,0.06,0),z1=wb/2+0.86+vs(5,-0.04,0.06,0),hwm=0.835+vs(6,-0.012,0.015,0),
  lm=T.l==='hidden'||T.l==='popup'||T.l==='covered'?'pop':T.l?'fix':V?(late?'fix':V.pick(7,['pop','pop','pop','fix'])):(late?'fix':'pop'),
  rnd=T.l==='4round'||T.l==='2round'||(!T.l&&V&&V.r(8)<0.35),gT=T.g||(V?V.pick(9,['oval','wide','slot','oval']):'oval'),
  dome=vs(10,-0.01,0.035,0.0),flare=vs(11,0.0,0.03,0.012),mold=T.tr||(V?V.pick(12,['strip','none','low','strip']):'strip'),
  wn=s60Wheel(V,T,'alloy'),hoopC=V&&V.r(13)<0.5?blk:col,mirC=V&&V.r(14)<0.4?col:blk,bu=T.bu||(V?V.pick(15,['body','blade','none']):'body');
  X.setWt(wn);
  const dW=vs(16,-0.04,0.05,0),zWb=0.46+dW;
  const hwf=b81Mono([[z0,0],[z0+0.005,0.45],[z0+0.04,0.7],[z0+0.18,hwm-0.04],[z0+0.5,hwm-0.005],[-0.7,hwm],[0,hwm-0.02],[0.6,hwm-0.03],[z1-0.6,hwm-0.04],[z1-0.25,0.7],[z1-0.06,0.54],[z1-0.01,0.3],[z1,0]]),
    ysf=b81Lin([[z0,0.42],[z0+0.15,0.3],[z0+0.4,0.24],[z1-0.4,0.24],[z1-0.12,0.28],[z1,0.34]]);
  const yt=b81Mono([[z0,0.7],[z0+0.12,0.78],[z0+0.4,0.83],[-0.9,0.83],[-0.5,0.79],[0,0.74],[0.5,0.73+dome*0.3],[1.0,0.7+dome],[z1-0.5,0.64+dome*0.5],[z1-0.12,0.56],[z1,0.5]]);
  if(!hi)return r80Lo(X,{wn:'disc',z0,z1,zF,zR,r,tt,hwm,hwf,ysf,yt,zWb,col,sx:0.3,eyeY:1.0,lm,y,lampsX:0.55});
  const Sh=b81Shell(M,{z0,z1,col,n:3,tuck:0.1,sL:0.32,N:22,endK0:1.3,endK1:1.3,
    peak:(z,xr)=>flare*(b81ss(0.8,1.1,z)*(1-b81ss(1.6,1.9,z))+b81ss(-1.8,-1.5,z)*(1-b81ss(-0.9,-0.6,z)))*Math.exp(-Math.pow((xr-0.85)/0.2,2)),
    hw:hwf,ys:ysf,ym:z=>yt(z)-0.15+0.1*(b81ss(zF-0.5,zF-0.3,z)*(1-b81ss(zF+0.3,zF+0.5,z))+b81ss(zR-0.5,zR-0.3,z)*(1-b81ss(zR+0.3,zR+0.5,z))),yt,arches:[[zF,r,r+0.03],[zR,r,r+0.03]],cut:{z0:-0.8,z1:zWb-0.02,s:0.5},extraZ:[zWb-0.14,-0.4,0.12],bulk:[[zWb-0.02,'#111112',-1],[-0.8,'#111112',1]],
    inner:{z0:-0.8,z1:zWb-0.04,c:'#2a2a2c'},floor:{xin:0.5},
    cls:(z,s,sd)=>s<0.05&&z>zR-0.5&&z<zF+0.5?{c:blk,m:'matte'}:null});
  [-1,1].forEach(sd=>{b81Wheel(X,sd*tt,r,zF,r,0.17,true,wn);b81Wheel(X,sd*tt,r,zR,r,0.19,false,wn);});
  [[zF,r,r+0.03],[zR,r,r+0.03]].forEach(a=>b81ArchLip(M,Sh,a,blk,0.012,{out:0.008}));
  const nose=(x,yy)=>Sh.end(x,yy,true),tail=(x,yy)=>Sh.end(x,yy,false);
  // нос: пасть-воздухозаборник (овал, широкая или щель), противотуманки, указатели, номер
  const gw=0.34+vs(20,-0.06,0.08,0),gb=0.3+vs(21,-0.03,0.04,0),gh=0.09+vs(22,-0.02,0.04,0);
  if(gT==='oval'||gT==='round'){const ov=t=>{const a=t*Math.PI*2;return nose(gw*Math.cos(a),gb+gh*0.6+gh*0.6*Math.sin(a));};b81Patch(M,nose,-gw,gw,gb,gb+gh*1.2,hi?10:3,2,0.003,'#101112','matte');b81Rib(M,ov,0,1,hi?26:8,0.016,0.005,blk,'matte',{h:0.008});}
  else b81Patch(M,nose,-gw*(gT==='wide'?1.25:1),gw*(gT==='wide'?1.25:1),gb,gb+gh*(gT==='slot'?0.7:1.1),hi?12:3,2,0.003,'#101112','matte');
  if(hi){const nb=gT==='slot'?1:3;for(let k=1;k<nb;k++)b81Rib(M,t=>nose(-gw*0.9+gw*1.8*t,gb+gh*k/nb),0,1,8,0.007,0.005,'#2a2b2d','matte',{h:0.003});}
  [-1,1].forEach(sd=>{b81Patch(M,nose,sd>0?gw+0.1:-gw-0.24,sd>0?gw+0.24:-gw-0.1,gb+0.01,gb+0.08,3,1,0.004,'#d98a1c','lens',{l:0});if(hi&&V&&V.r(23)<0.45){const [p,n]=nose(sd*(gw+0.5),gb+0.04);b81Lamp(M,p,n,0.036,{l:0,lens:'#e8d890'});}});
  b81Plate(M,nose,-0.22,0.22,gb-0.12,gb-0.05,{num:S.num});
  // фары: прикрыты крышками на гребнях крыльев (поднимаются) или вставлены в нос
  [-1,1].forEach(sd=>{if(lm==='pop'){const lx=0.5+vs(24,-0.04,0.05,0),x0=Math.min(sd*(lx-0.14),sd*(lx+0.14)),x1=Math.max(sd*(lx-0.14),sd*(lx+0.14)),lz=z1-0.62+vs(25,-0.05,0.06,0);
      b81Patch(M,(u,v)=>Sh.top(u,v),x0,x1,lz-0.12,lz+0.1,hi?4:2,2,0.004,shade(col,-0.12),'paint');
      [lz-0.12,lz+0.1].forEach(z=>b81Rib(M,t=>Sh.top(x0+(x1-x0)*t,z),0,1,4,0.005,0.005,blk,'matte'));[x0,x1].forEach(x=>b81Rib(M,t=>Sh.top(x,lz-0.12+0.22*t),0,1,3,0.005,0.005,blk,'matte'));
      const [p,n]=nose(sd*lx,0.5);b81Patch(M,nose,sd*(lx-0.13)-0.0,sd*(lx+0.13),0.46,0.5,2,1,0.004,'#2a2b2d','matte');b81Patch(M,nose,sd*lx-0.1,sd*lx+0.1,0.468,0.492,2,1,0.007,'#8d9694','lens',{l:2});}
    else{const lx=0.5+vs(26,-0.04,0.05,0);if(rnd){const [p,n]=b81Front(Sh,sd*lx,0.58);b81Lamp(M,p,b81Fwd(n),0.078);}else{const xa=Math.min(sd*(lx-0.15),sd*(lx+0.15)),xb=Math.max(sd*(lx-0.15),sd*(lx+0.15));const yL=b81RY(Sh,lx,0.58,0.04);b81Patch(M,nose,xa-0.012,xb+0.012,yL-0.06,yL+0.06,hi?4:2,2,0.003,blk,'matte');b81Patch(M,nose,xa,xb,yL-0.05,yL+0.05,hi?4:2,2,0.006,'#eef0ea','lens',{l:2});}}});
  // бампер: в цвет кузова (низ нижняя губа) или чёрные накладки
  if(bu!=='none')[-1,1].forEach(sd=>{const f=sd>0;[true,false].forEach(front=>b81Rib(M,t=>{const [p,n]=Sh.end(-0.7+1.4*t,front?0.26:0.3,front);return [b81add(p,n,0.01),n];},0,1,hi?14:4,bu==='blade'?0.03:0.05,0.004,bu==='blade'?chrome:blk,bu==='blade'?'chrome':'matte',{h:0.01}));});
  // боковина: двери, ручка, молдинг, указатель, зеркала, лючок бензобака
  [-1,1].forEach(sd=>{const sdz=(z,y)=>Sh.side(z,y,sd);
    [zWb-0.06,-0.8].forEach(zz=>b81Rib(M,t=>sdz(zz,0.27+t*(Sh.sec(zz,0.5)[1]-0.29)),0,1,8,0.006,0.002,blk,'matte'));
    b81Rib(M,t=>sdz(0.4-1.2*t,Sh.sec(0.0,0.5)[1]-0.01),0,1,hi?8:3,0.005,0.002,blk,'matte');
    b81Patch(M,(z,yy)=>sdz(z,yy),-0.5,-0.36,0.6,0.63,2,1,0.003,blk,'matte');
    if(mold!=='none')b81Rib(M,t=>sdz(zR+0.36+(zF-zR-0.72)*t,mold==='low'?0.34:0.52),0,1,hi?12:4,0.03,0.003,mold==='low'?blk:shade(col,-0.25),mold==='low'?'matte':'paint',{h:0.005});
    b81Patch(M,(z,yy)=>sdz(z,yy),zF+0.35,zF+0.46,0.56,0.6,2,1,0.003,'#d98a1c','lens',{l:0});
    const [mp]=sdz(zWb+0.0,0.8),hp=[mp[0]+sd*0.11,mp[1]+0.07,mp[2]-0.04];b81Tube(M,[mp,hp],0.012,mirC,'paint');mRBox(M,hp[0]-0.015,hp[1]-0.04,hp[2]-0.06,hp[0]+0.06,hp[1]+0.04,hp[2]+0.03,0.02,mirC,'paint');});
  if(hi)b81Patch(M,(z,yy)=>Sh.side(z,yy,-1),zR-0.1,zR+0.1,0.62,0.7,2,2,0.003,shade(col,-0.2),'paint');
  // капот и багажник: швы
  [-1,1].forEach(sd=>b81Rib(M,t=>Sh.top(sd*0.5,zWb+0.1+(z1-zWb-0.4)*t),0,1,hi?10:3,0.005,0.002,blk,'matte'));
  b81Rib(M,t=>Sh.top(-0.5+1*t,zWb+0.12),0,1,hi?10:3,0.005,0.002,blk,'matte');
  b81Rib(M,t=>Sh.top(-0.55+1.1*t,-1.28),0,1,hi?10:3,0.005,0.002,blk,'matte');
  // лобовое стекло с рамкой и щётками, дуги безопасности, сложенный верх с чехлом
  const wy1=1.18+vs(27,-0.02,0.03,0);X.windscreen(zWb,0.66,0.74,wy1,{lean:0.3+vs(28,-0.03,0.05,0)});
  [-1,1].forEach(sd=>b81Tube(M,[[sd*0.6,0.78,zWb-0.04],[sd*0.62,wy1-0.1,zWb-0.28]],0.016,blk,'paint'));
  [-1,1].forEach(sd=>b81Tube(M,[[sd*0.04,0.745,zWb-0.05],[sd*0.5,0.765,zWb-0.06]],0.006,blk,'paint',4));
  [-0.9].forEach(hz=>{[-1,1].forEach(sd=>b81Tube(M,[[sd*0.28,0.76,hz],[sd*0.3,0.96,hz-0.02],[sd*0.28,1.0,hz-0.02]],0.028,hoopC,hoopC===blk?'paint':'paint'));b81Tube(M,[[-0.28,1.0,hz-0.02],[0.28,1.0,hz-0.02]],0.028,hoopC,'paint');});
  mRBox(M,-0.7,0.8,-1.42,0.7,0.88,-0.84,0.04,'#222326','cloth');b81Rib(M,t=>[[ -0.66+1.32*t,0.88,-1.14],[0,1,0]],0,1,hi?10:3,0.01,0.004,'#3a3b3f','cloth');
  // корма: фонари (прямоугольные или круглые), номер, труба
  const tl=T.tl==='round'?'round':T.tl?'rect':V?V.pick(29,['rect','round','rect']):late?'rect':'round';
  b81Patch(M,tail,-0.7,0.7,0.46,0.58,hi?8:3,2,0.003,'#18191b','matte');
  [-1,1].forEach(sd=>{MTAG.l=1;if(tl==='round'){const [p,n]=tail(sd*0.62,0.62);b81Rev(M,p,n,[[0.062,-0.005],[0.064,0.01],[0.05,0.02],[0.001,0.022]],hi?12:6,'#b3140c','lens');}
    else b81Patch(M,tail,sd>0?0.42:-0.78,sd>0?0.78:-0.42,0.58,0.68,4,2,0.006,'#b3140c','lens',{l:1});
    MTAG.l=0;M.lamps.push([sd*0.6,0.62,z0-0.02]);});
  b81Rev(M,[0.4,0.3,z0+0.05],[0,0,-1],[[0.034,0],[0.038,0.12],[0.03,0.13],[0.0,0.1]],hi?12:6,'#c8ccd0','chrome');
  b81Plate(M,tail,-0.22,0.22,0.46,0.53,{num:S.num});
  // салон: пол, ковши, панель, руль; водитель — «за рулём» низко
  const fy=0.28,sx=0.3;mFace(M,[[-0.55,fy,-0.8],[0.55,fy,-0.8],[0.55,fy,zWb-0.04],[-0.55,fy,zWb-0.04]],'#1c1b1a','cloth',[0,fy-1,0]);
  b81Dash90(M,X,{x:sx,zf:zWb-0.22,ytop:0.68,ybot:0.46,hw:0.64,fy,col:'#1e1e20',dig:false});
  const sc=vp(30,['#2a2a2c','#7a5638','#c9b890','#8a2a22'],'#2a2a2c');
  [-1,1].forEach(sd=>s80Bucket(M,sd*sx,fy,-0.08,0.2,0.5,sc));
  b81Steer90(M,sx,0.62,zWb-0.42,0.17,0.45,y);b81Column(M,{x:sx,y:0.58,z:zWb-0.38,era:1990,fy,zp:zWb-0.2});
  b81Sit(X,sx,fy,-0.24,zWb-0.44,0.62,0.9,0.22,{zF:zWb-0.2,yF:fy,c:'#2a2e36'});
  M.eye=[sx,1.0,-0.16];M.exh=[[0.4,0.26,z0]];return {len:[z0-0.0,z1+0.0],track:tt*2};});

/* ===== формульная машина 1980–1999 ===== */
// шины с канавками (с 1998 года): три кольца вокруг колеса на беговой поверхности — крутятся вместе с колесом
function f80Grooves(M,hi,r0,tws){if(!hi)return;M.wheels.forEach((w,i)=>{const [cx,cy,cz,rr]=w,r=Math.abs(rr),tw=tws[i%tws.length];MTAG.w=i+1;[-0.28,0,0.28].forEach(o=>{const P=[];for(let k=0;k<=20;k++){const a=k/20*Math.PI*2;P.push([cx+tw*o,cy+Math.sin(a)*(r+0.002),cz+Math.cos(a)*(r+0.002)]);}mTube(M,P,0.0045,3,'#050506','tyre');});});MTAG.w=0;}
B81_KINDS.formula80=b81Lite(X=>{const {M,S,K,hi,y,col}=X,V=(S.nv?null:b81Var(S)),vs=(i,a,c,d)=>V?V.span(i,a,c):d,
  E=y<1983?0:y<1989?1:y<1998?2:3,hn=y>=1990,h=hashStr(String(S.cc||'')+(S.num||0)+(S.key||'')),nat=typeof crewNat==='function'?crewNat(S.cc):null,acc=S.acc||nat||'#e8e4d8',dk='#1b1c1e';
  const C=[{wb:2.7,nL:0.74,tL:0.3,w:0.23,wn:0.5,wt:0.7,rim:0.58,nT:0.17,eC:0.62,tT:0.42,yb:0.08,rF:0.3,rR:0.35,twF:0.28,twR:0.46,tF:1.5,tR:1.45,zc1:0.46,zc0:-0.56,sw:0.13,st:0.4},
    {wb:2.8,nL:0.78,tL:0.3,w:0.21,wn:0.46,wt:0.7,rim:0.56,nT:0.13,eC:0.6,tT:0.4,yb:0.075,rF:0.32,rR:0.335,twF:0.29,twR:0.4,tF:1.8,tR:1.66,zc1:0.46,zc0:-0.5,sw:0.13,st:0.4},
    {wb:2.95,nL:0.86,tL:0.3,w:0.2,wn:0.42,wt:0.68,rim:0.66,nT:hn?0.4:0.17,eC:0.64,tT:0.42,yb:0.075,rF:0.33,rR:0.335,twF:0.28,twR:0.37,tF:1.7,tR:1.62,zc1:0.42,zc0:-0.5,sw:0.125,st:0.35},
    {wb:2.95,nL:0.86,tL:0.3,w:0.19,wn:0.4,wt:0.66,rim:0.68,nT:0.42,eC:0.66,tT:0.44,yb:0.075,rF:0.33,rR:0.335,twF:0.25,twR:0.37,tF:1.6,tR:1.56,zc1:0.4,zc0:-0.48,sw:0.125,st:0.35}][E];
  const {wb,w,rim,yb,rF,rR,twF,twR,tF,tR,zc1,zc0}=C,zF=wb/2,zR=-wb/2,zn=zF+C.nL+vs(1,-0.04,0.06,0),z0=-zF-C.tL,nT=C.nT,eC=C.eC+vs(2,-0.02,0.04,0),tT=C.tT,sx=0,ss=Math.max(yb+0.075,0.195),zS=zc0+0.8,hl=hn&&E>=2?0.2:0;
  X.setWt(hi?'alloy':'disc');
  const HW=[[z0,0.01],[z0+0.3,w*C.wt*0.7],[-1.0,w*C.wt],[zc0-0.1,w*1.0],[zc1+0.1,w],[zn-0.6,w*C.wn*1.2],[zn-0.12,w*C.wn*0.7],[zn,0.03]];
  const YS=[[z0,yb+0.1],[-1.2,yb],[zn-1.3,yb],[zn-0.6,yb+hl*0.5],[zn,yb+hl]];
  const YT=[[z0,tT],[z0+0.3,tT+0.1],[-1.1,eC-0.04],[zc0-0.2,eC],[zc0,rim+0.04],[zc1,rim],[zc1+0.1,rim-0.01],[zn-0.6,rim-0.1],[zn-0.2,nT+0.06],[zn,nT]];
  const hwf=b81Mono(HW),ysf=b81Mono(YS),ytf=b81Mono(YT),ymf=z=>ysf(z)+(ytf(z)-ysf(z))*0.5;
  const Sh=!hi?gp25LoHull(M,col,z0,zn,hwf,ysf,ytf,zc0,zc1,[zn-0.4,-0.1,z0*0.8]):b81Shell(M,{z0,z1:zn,col,n:2.3,tuck:0.08,sL:0.36,endK0:1.5,N:30,hw:hwf,ys:ysf,ym:ymf,yt:ytf,cut:{z0:zc0,z1:zc1,s:0.66},extraZ:[0.9,0.3,-0.3,-1.0],bulk:[[zc1,'#2a2420',-1],[zc0,'#1a1512',1]],inner:{z0:zc0,z1:zc1,c:'#2a2420'},floor:{xin:0.45}});
  // колёса и подвеска (тяги толкателей от корпуса к ступицам)
  [-1,1].forEach(sd=>{if(hi){b81Wheel(X,sd*tF/2,rF,zF,rF,twF,true,'alloy');b81Wheel(X,sd*tR/2,rR,zR,rR,twR,false,'alloy');}else{X.WH(sd*tF/2,rF,zF,rF,twF,false,true);X.WH(sd*tR/2,rR,zR,rR,twR,false,false);}
    [[zF,rF,tF,twF],[zR,rR,tR,twR]].forEach(([z,r,tt,tw])=>{const hx=sd*(tt/2-tw*0.5);[[r+0.1,r+0.02,0.14],[r-0.07,r-0.05,0.14]].forEach(([ya,yh,dz])=>{[-1,1].forEach(q=>{if(!hi&&q>0)return;mTube(M,[[sd*(w*0.8),ya,z+q*dz],[hx,yh,z]],0.014,hi?5:3,dk,'paint');});});});
    if(hi)mTube(M,[[sd*0.16,rF+0.2,zF-0.1],[sd*(tF/2-twF*0.5-0.02),rF+0.0,zF+0.02]],0.011,4,'#8a8e94','metal');});
  if(E===3)f80Grooves(M,hi,0,[twF,twF,twR,twR]);
  // нос: пасть; у поднятого носа — перемычка к переднему крылу
  const nose=(x,yy)=>Sh.end(x,yy,true);
  if(hi)b81Patch(M,nose,-0.14,0.14,nT+0.0,nT+0.05,6,1,0.004,'#101112','matte');
  // переднее крыло: широкое, у поднятого носа — под ним на пилонах
  const wcol=shade(col,-0.18),fwY=E===0?0.11:0.075,fwW=[0.42,0.82,0.8,0.74][E],fwC=[0.26,0.32,0.3,0.3][E];
  f60Wing(X,zn+0.06,fwW,fwY,fwC,wcol,E===0?0.1:0.075);
  if(hl&&hi)[-1,1].forEach(sd=>mTube(M,[[sd*0.04,nT-0.03,zn-0.25],[sd*0.1,fwY+0.04,zn-0.1]],0.012,4,dk,'metal'));
  // понтоны: длинные с юбками (1980–82), «бутылка» (1983–88), узкие с воздухозаборниками (1989–99)
  if(E===0)f60Pod(X,col,0.45,0.55,zR+0.3,0.22,0.08,0.46,0.4,true);
  else if(E===1)f60Pod(X,col,0.45,0.25,zR+0.3,0.22,0.075,0.44,0.38);
  else f60Pod(X,col,0.45,0.1,zR+0.35,0.21,0.075,0.5,0.45);
  // заднее крыло: в два яруса, с шайбами; у 1980–82 — одно высокое
  const rwW=[0.5,0.5,0.5,0.46][E],rwY=[0.84,0.86,0.88,0.88][E],rwC=[0.4,0.45,0.4,0.36][E];
  f60Wing(X,zR-0.3,rwW,rwY,rwC,wcol,E>=1?0.2:0.17);
  if(E>=1&&hi)mRBox(M,-rwW*0.9,rwY-0.32,zR-0.52,rwW*0.9,rwY-0.3,zR-0.3,0.006,wcol,'paint');
  [-1,1].forEach(sd=>mTube(M,[[sd*0.13,0.46,zR+0.1],[sd*0.2,rwY,zR-0.12]],0.016,hi?5:3,dk,'metal'));
  // выхлоп: две трубы над диффузором
  [-1,1].forEach(sd=>{const yy=0.36+(E>=2?0.06:0);if(hi||sd>0)mTube(M,[[sd*0.14,yy,-0.9],[sd*0.1,yy,zR-0.3],[sd*0.09,yy,z0-0.06]],0.026,hi?8:4,'#c9ccd0','chrome');});
  if(hi&&E>=1)mRBox(M,-0.32,yb+0.02,z0-0.12,0.32,yb+0.045,z0+0.22,0.006,'#26272a','matte',1);
  // кокпит: валик, сиденье, панель, стекло, руль, гонщик
  const cs=0.66;
  if(hi){[-1,1].forEach(sd=>{const P=[];for(let k=0;k<=12;k++){const z=zc0+(zc1-zc0)*k/12,p=Sh.pt(z,cs,sd);P.push([p[0]+sd*0.006,p[1]+0.008,z]);}mTube(M,P,0.022,6,'#26211c','leather');});
    const P=[];for(let k=0;k<=16;k++){const tt=k/16,sd=tt<0.5?-1:1,u=Math.abs(tt*2-1),p=Sh.pt(zc0,cs+(1-cs)*(1-u),sd);P.push([p[0],p[1]+0.008,zc0-0.004]);}mTube(M,P,0.016,5,'#26211c','leather');
    b81Rib(M,t2=>Sh.top(0,0.05+(zn-0.1)*t2),0,1,14,0.012,0.004,acc,'paint');}
  const fy=yb+0.03;mFace(M,[[-0.25,fy,zc0+0.02],[0.25,fy,zc0+0.02],[0.25,fy,zc1-0.02],[-0.25,fy,zc1-0.02]],'#241c16','leather',[0,fy-1,0]);
  if(hi)gp10Seat(X,sx,zS,ss,0.15,0.4,0.3,'#26211c');
  const dz=zc1+0.012;
  if(hi){mRBox(M,sx-0.2,rim-0.2,dz-0.012,sx+0.2,rim-0.02,dz,0.01,'#141416','paint');
    mRBox(M,sx-0.075,rim-0.14,dz-0.02,sx+0.075,rim-0.07,dz-0.008,0.006,'#0a0d10','lens');for(let k=0;k<8;k++)mRBox(M,sx-0.065+k*0.017,rim-0.125,dz-0.024,sx-0.056+k*0.017,rim-0.1,dz-0.02,0.001,k<5?'#4ad37a':'#e8b43a','lens');}
  const sh=0.05,gx0=sx-0.13,gx1=sx+0.13;
  mFace(M,[[gx0,rim+0.01,zc1+0.04],[gx1,rim+0.01,zc1+0.04],[gx1-0.02,rim+sh,zc1],[gx0+0.02,rim+sh,zc1]],K.glass,'glass',[sx,rim+0.05,zc1-1],true);
  const sy=rim-0.02,sz=zc1-0.1;if(hi)b81Steer(M,sx,sy,sz,C.sw,C.st,1999);
  // гонщик: комбинезон, закрытый шлем со стеклом; полулёжа глубоко (над бортом только шлем), тело не скручено; за головой — подголовник и обтекатель
  {const kit=Object.assign({},crewKit51(S,false),{top:'overall',coat:h&1?'#e8e4d8':nat||'#2a3a5a',belt:'#3a3a3c',cap:'helmet',hat:'#e8e4d8',goggles:false,scarf:0,tie:undefined,glove:'#d8d4c8'}),
    hcol=h%2?(nat||acc):'#f0eee6';
    const P=f60Pilot(X,S,kit,{kind:'full',col:hcol,band:hcol===acc?'#f0eee6':acc},{sx,ss,zS,bT:rim+0.1,wy:sy+0.06,wz:sz+0.04});
    if(hi)b81Legs(X,sx,ss,zS,zc1+0.5,ss+0.04,kit.coat,{kneeMax:rim-0.12,reach:0.97,sp:0.5,rs:0.8});   // 15.12: ноги в носу, колени подняты, ступни выше таза
    f60Hump(X,col,P,{rim,eC,up:0.17,zEnd:zc0-0.9,w:E===0?0.17:0.15});
    M.eye=P.eye;}
  // номер в круге: нос сверху, борта у кокпита, капот двигателя; полоса цвета страны
  if(hi){[-1,1].forEach(sd=>{[[zc1-0.22,rim-0.14],[zc0-0.5,eC-0.12]].forEach(([z,yy],i)=>{const [p,nn]=Sh.side(z,yy,sd);X.plate([p[0]+nn[0]*0.006,p[1],p[2]],nn,[0,0,sd],i?0.26:0.28,i?0.22:0.24,true);});});
    const [p,nn]=Sh.top(0,zn-0.5);X.plate([p[0],p[1]+0.006,p[2]],[0,1,0],[1,0,0],0.34,0.34,true);}
  if(hi)gp25Stripe(X,Sh,acc,rim,zn,z0,ymf,0.07);else mTube(M,[[0,rim+0.012,zc1+0.1],[0,nT+0.05,zn-0.1]],0.03,3,acc,'paint');
  X.tailLamp(0,yb+0.3,z0+0.02);
  M.eyeDown=0.6;M.exh=[[0.1,0.36,z0-0.06]];return {len:[Math.min(z0,zR-0.3-rwC)-0.1,zn+0.06+0.1],track:Math.max(tF,tR)+twR};});

// простой уровень прототипа: копия s60Lo с меньшим числом станций корпуса
function s80Lo(X,o){const {M,col}=X,{z0,z1}=o,st=[];X.setWt(o.wn||'disc');o.wheels.forEach(w=>X.WH(w[0],w[1],w[2],w[3],w[4],false,w[5]));
  const Z=[[z1-0.01,0],[z1-0.3,0],[o.zWb,0],[o.zRb,0],[z0+0.02,0]];
  o.arch.forEach(([wz,r,hy])=>{const Ra=r+0.03;[[wz+Ra+0.03,0],[wz+Ra*0.72,hy],[wz-Ra*0.72,hy],[wz-Ra-0.03,0]].forEach(q=>st.push(q));});/* 0.82: порог между арками — прямой; раньше низ кузова поднимался клином от колеса к колесу */
  Z.forEach(q=>{if(!o.arch.some(([wz,r])=>Math.abs(q[0]-wz)<r+0.1))st.push(q);});
  st.sort((a,b)=>b[0]-a[0]);const S=st.filter((q,i)=>i===0||st[i-1][0]-q[0]>0.012).map(([z,hy])=>{const w=Math.max(0.02,o.hw(o.sq?Math.max(z0+0.05,Math.min(z1-0.05,z)):z)),yt=o.yt(z)-0.02,yb=Math.min(Math.max(o.ys(z),hy),yt-0.1);return {z,p:rsec(w,w*0.97,yb,yt,Math.min(0.05,w*0.5),Math.min(0.2,(yt-yb)*0.4),1,'o')};});
  mLoft2(M,S,col,'paint',{wrap:true});mCap(M,S[0],col,'paint',1);mCap(M,S[S.length-1],col,'paint',-1);
  const c=o.cab,cw=z=>o.hw(z)*(c.tum||0.8),bz=z=>o.yt(z)-0.1,C=[[c.zWb,0],[c.zWt,1],[c.zRt,1],[c.zRb,0]].map(([z,f])=>({z,p:rsec(cw(z),cw(z)*0.8,bz(z),f?c.yR(z):bz(z)+0.02,0.02,Math.min(0.15,(c.yR(z)-bz(z))*0.45),1,'o')}));
  mLoft2(M,C,'#4a5e68','glass',{wrap:true,two:true});mRBox(M,-cw(c.zWt)*0.7,c.yR(c.zWt)-0.02,c.zRt-0.1,cw(c.zWt)*0.7,c.yR(c.zWt)+0.006,c.zWt+0.04,0.01,c.roof,'paint');
  o.lamps.forEach(([x,y0,z,r])=>{let yl=o.yt(z);for(let i=1;i<S.length;i++)if(S[i-1].z>=z&&S[i].z<=z){const t=(S[i-1].z-z)/Math.max(1e-4,S[i-1].z-S[i].z);yl=o.yt(S[i-1].z)*(1-t)+o.yt(S[i].z)*t;break;}const y=Math.min(y0,yl-r*0.7);/* фара не парит над упрощённым капотом */MTAG.l=2;mLathe(M,[x,y,z],'z',[[r,0],[0.001,r*0.5]],6,'#eef0ea','lens');MTAG.l=0;});
  [-1,1].forEach(sd=>{MTAG.l=1;mFace(M,[[sd*o.tail[0]-0.1,o.tail[1]-0.04,z0-0.004],[sd*o.tail[0]+0.1,o.tail[1]-0.04,z0-0.004],[sd*o.tail[0]+0.1,o.tail[1]+0.04,z0-0.004],[sd*o.tail[0]-0.1,o.tail[1]+0.04,z0-0.004]].map(q=>q),'#b3140c','lens',[0,o.tail[1],z0+1]);MTAG.l=0;M.lamps.push([sd*o.tail[0],o.tail[1],z0-0.02]);});
  // угловатые кузова (box82): тёмная решётка и бамперы — видны и издалека
  if(o.grl)mFace(M,[[-o.grl[0],o.grl[1],z1-0.004],[o.grl[0],o.grl[1],z1-0.004],[o.grl[0],o.grl[2],z1-0.004],[-o.grl[0],o.grl[2],z1-0.004]],'#121314','matte',[0,o.grl[1],z1-1]);
  if(o.bmp)o.bmp.ys.forEach((y,i)=>{const z=i?z0-0.05:z1-0.05,w=o.hw(0)*0.95;mBox(M,-w,y-0.045,z,w,y+0.045,z+0.1,o.bmp.c,o.bmp.m);});
  const d=o.drv;X.steer(d.x,d.sy,d.sz,d.sr,d.st);if(d.rec)b81Sit(X,d.x,d.y,d.z,d.hz,d.hy,d.rec[0],d.rec[1]);else X.drvF(d.x,d.y,d.z,d.hz,d.hy);M.eye=o.eye;M.exh=[[0.2,0.28,z0]];crewFit82(M);return {len:o.len,track:o.track};}

// плавный овальный нос в плане: полуширина от hw до 0 на длине L (p=2 — эллипс, меньше — острее)
function f80NoseW(z1,hw,L,p){const P=[];[1,0.72,0.5,0.32,0.18,0.08,0.025].forEach(f=>{P.push([z1-L*f,hw*Math.pow(Math.max(0,1-Math.pow(1-f,p)),1/p)]);});P.push([z1,0]);return P;}
// плавный спуск капота к носу прототипа: от высоты yH у z0 до кромки носа yN в z1 (смесь прямой и сглаженной ступени — без обрыва)
function f80NoseY(z0,z1,yH,yN){const P=[];for(let k=1;k<=6;k++){const t=k/6,u=1-t,sm=u*u*(3-2*u);P.push([z0+(z1-z0)*t,yN+(yH-yN)*(0.5*u+0.5*sm)]);}return P;}
/* ===== прототип на выносливость 1960–1999: закрытое купе ===== */
B81_KINDS.proto80=b81Lite(X=>{const {M,S,hi,y,col}=X,V=(S.nv?null:b81Var(S)),vs=(i,a,c,d)=>V?V.span(i,a,c):d,E=y<1969?0:y<1980?1:y<1992?2:3,blk='#151618',chrome='#d6dadf',
  h=hashStr(String(S.mq||'')+(S.num||0)+(S.key||'')),nat=typeof crewNat==='function'?crewNat(S.cc):null,acc=S.acc||nat||'#e8e4d8';
  const C=[{wb:2.4,t:0.75,r:0.33,twF:0.2,twR:0.26,zf:2.12,zr:-2.0,hw:0.88,roof:1.0,zWb:0.5,zWt:-0.18,zRt:-0.72,zRb:-1.3,tail:0.62,deck:0.8,cowl:0.74,nose:0.4,flare:0.0,wn:'wire'},
    {wb:2.3,t:0.8,r:0.33,twF:0.24,twR:0.3,zf:2.1,zr:-2.05,hw:0.98,roof:0.98,zWb:0.46,zWt:-0.16,zRt:-0.78,zRb:-1.4,tail:0.64,deck:0.8,cowl:0.72,nose:0.3,flare:0.04,wn:'alloy'},
    {wb:2.65,t:0.82,r:0.33,twF:0.26,twR:0.34,zf:2.33,zr:-2.27,hw:1.0,roof:1.0,zWb:0.4,zWt:-0.22,zRt:-0.82,zRb:-1.55,tail:0.7,deck:0.78,cowl:0.7,nose:0.26,flare:0.03,wn:'alloy'},
    {wb:2.72,t:0.82,r:0.34,twF:0.26,twR:0.32,zf:2.36,zr:-2.31,hw:0.98,roof:1.04,zWb:0.42,zWt:-0.22,zRt:-0.86,zRb:-1.62,tail:0.7,deck:0.82,cowl:0.74,nose:0.3,flare:0.03,wn:'alloy'}][E];
  const {wb,t,r,twF,twR,zf,zr,hw,roof,zWb,zWt,zRt,zRb}=C,zF=wb/2,zR=-wb/2,z1=zf+vs(1,-0.04,0.06,0),z0=zr-vs(2,-0.04,0.06,0),wn=C.wn;X.setWt(wn);
  const yt=s60Mono([[z0,C.tail],[z0+0.3,C.tail+0.13],[zRb-0.1,C.deck+0.02],[(zRb+zWb)/2,C.deck-0.02],[zWb-0.4,C.cowl+0.02],[zWb,C.cowl],[zF-0.35,Math.max(C.cowl,0.8)-0.02],[zF+0.3,Math.max(C.cowl,0.8)-0.04]].concat(f80NoseY(zF+0.3,z1,Math.max(C.cowl,0.8)-0.04,C.nose)));
  const hwf=b81Mono([[z0,0],[z0+0.005,0.42*hw],[z0+0.05,0.78*hw],[z0+0.2,0.94*hw],[z0+0.6,hw],[-0.4,hw],[0.6,hw],].concat(f80NoseW(z1,hw,E<2?1.4:1.35,3))),
    ysf=b81Lin([[z0,0.4],[z0+0.15,0.26],[z0+0.4,0.2],[z1-0.45,0.18],[z1-0.12,0.22],[z1,0.28]]);
  const yR=b81Mono([[zRb-0.08,roof-0.1],[zRt,roof],[zWt+0.02,roof+0.005],[zWb+0.06,roof-0.08]]),roofC=V&&V.r(20)<0.2?'#ecebe4':col,fx=y>=1980?0.0:0.0;
  const tumv=[0.82,0.8,0.7,0.72][E];
  if(!hi)return s80Lo(X,{wn:'disc',z0,z1,zWb,zRb,hw:hwf,ys:ysf,yt,wheels:[[-t,r,zF,r,twF,true],[t,r,zF,r,twF,true],[-t,r,zR,r,twR,false],[t,r,zR,r,twR,false]],arch:[[zF,r,r*1.9],[zR,r,r*1.9]],
    cab:{zWb,zWt,zRt,zRb,roof:roofC,tum:tumv,yR},lamps:[[-0.55,E?0.4:0.5,z1-0.35,0.09],[0.55,E?0.4:0.5,z1-0.35,0.09]],tail:[0.6,0.62],
    drv:{x:0.3,y:0.2,z:-0.2,hz:0.3,hy:0.68,sx:0.3,sy:0.68,sz:0.28,sr:0.18,st:0.5,rec:[0.88,0.28]},eye:[0.3,0.94,-0.12],len:[z0,z1],track:t*2+0.14});
  const peak=C.flare;
  const Sh=b81Shell(M,{z0,z1,col,n:E===0?2.8:3.6,tuck:0.1,sL:0.34,N:20,endK0:1.2,endK1:1.2,
    peak:peak?(z,xr)=>peak*(b81ss(zF-0.6,zF-0.2,z)*(1-b81ss(zF+0.55,zF+0.85,z))+1.2*b81ss(zR-0.85,zR-0.45,z)*(1-b81ss(zR+0.4,zR+0.7,z)))*Math.exp(-Math.pow((xr-0.82)/0.2,2)):undefined,
    hw:hwf,ys:ysf,ym:z=>yt(z)-0.13+0.1*(b81ss(zF-0.5,zF-0.3,z)*(1-b81ss(zF+0.3,zF+0.5,z))+b81ss(zR-0.5,zR-0.3,z)*(1-b81ss(zR+0.3,zR+0.5,z))),yt,arches:[[zF,r,r+0.04],[zR,r,r+0.04]],cut:{z0:zRb,z1:zWb,s:0.52},extraZ:[zWt,zRt,zWb-0.14,-0.4],bulk:[[zWb,'#111112',-1],[-0.8,'#111112',1]],
    inner:{z0:-0.9,z1:zWb-0.04,c:'#2a2a2c'},floor:{xin:0.55}});
  const Hs=b81House(M,Sh,{s0:0.52,zRb,zRt,zWt,zWb,yR,tum:tumv,ru:3,uS:0.6,rc:[0.2,0.2,0.28,0.26][E],bow:0.025,rear:'small',rgl:0.34,qRear:0.3,col,roof:roofC,frame:blk,belt:blk,beltM:'matte',drip:blk,lin:'#2a2a2d',glass:'#34444c'});
  [-1,1].forEach(sd=>{b81Wheel(X,sd*t,r,zF,r,twF,true,wn);b81Wheel(X,sd*t,r,zR,r,twR,false,wn);});
  [[zF,r,r+0.04],[zR,r,r+0.04]].forEach(a=>b81ArchLip(M,Sh,a,blk,0.014,{out:0.01}));
  const nose=(x,yy)=>Sh.end(x,yy,true),tail=(x,yy)=>Sh.end(x,yy,false);
  // нос: пасть-воздухозаборник, подфарники, сплиттер; у 1960-х — круглые фары под прозрачными колпаками, у позднего — прямоугольные в носу
  const gw=0.4+vs(30,-0.06,0.08,0),gb=E===0?0.22:0.16;
  b81Patch(M,nose,-gw,gw,gb,gb+0.1,hi?10:3,2,0.003,'#101112','matte');
  if(hi)b81Rib(M,t2=>{const [p,n]=nose(-0.85+1.7*t2,0.1);return [b81add(p,n,0.012),n];},0,1,16,E>=2?0.07:0.04,0.004,blk,'matte',{h:0.016});
  [-1,1].forEach(sd=>{
    if(E===0){const [p,n]=nose(sd*0.56,C.nose+0.13);b81Lamp(M,p,n,0.098);b81Rev(M,b81add(p,n,0.02),n,[[0.108,0],[0.112,0.03],[0.08,0.06],[0.001,0.075]],hi?14:6,'#cfe0e6','glass');}
    else if(E===1){const [p,n]=nose(sd*0.58,C.nose+0.1);b81Lamp(M,p,n,0.092);}
    else{const xa=Math.min(sd*0.42,sd*0.78),xb=Math.max(sd*0.42,sd*0.78);b81Patch(M,nose,xa-0.012,xb+0.012,0.36,0.46,hi?4:2,2,0.003,blk,'matte');b81Patch(M,nose,xa,xb,0.37,0.45,hi?4:2,2,0.006,'#eef0ea','lens',{l:2});}});
  // номер в круге: нос сверху, двери
  if(hi){[-1,1].forEach(sd=>{const [p,nn]=Sh.side(0.1,0.5,sd);X.plate([p[0]+nn[0]*0.006,p[1],p[2]],nn,[0,0,sd],0.3,0.26,true);});const [p,nn]=Sh.top(0,z1-0.75);X.plate([p[0],p[1]+0.006,p[2]],[0,1,0],[1,0,0],0.34,0.34,true);}
  // боковина: двери, зеркала, заборник за дверью, выхлоп под порогом (1960-е)
  [-1,1].forEach(sd=>{const sdz=(z,yy)=>Sh.side(z,yy,sd);
    [zWb-0.04,-0.62].forEach(zz=>b81Rib(M,t2=>sdz(zz,0.27+t2*(Sh.sec(zz,0.52)[1]-0.29)),0,1,8,0.006,0.002,blk,'matte'));
    b81Patch(M,(z,yy)=>sdz(z,yy),-0.3,-0.18,0.66,0.69,2,1,0.003,blk,'matte');
    if(E>=1){const iz=zRb+0.12,iw=0.4;b81Patch(M,(z,yy)=>sdz(z,yy),iz,iz+iw,0.34,0.6,hi?5:2,3,0.003,'#0c0c0d','matte');}
    if(E===0&&sd>0&&hi)b81Tube(M,[sdz(zF+0.2,0.24)[0],sdz(0.0,0.22)[0],sdz(-0.9,0.22)[0],sdz(zR-0.2,0.28)[0]].map(q=>b81add(q,[sd,0,0],0.05)),0.032,'#c9ccd0','chrome',8);
    const [mp]=sdz(zWb-0.12,0.74),hp=[mp[0]+sd*0.07,mp[1]+0.05,mp[2]-0.04];b81Tube(M,[mp,hp],0.01,blk,'paint');mRBox(M,hp[0]-0.012,hp[1]-0.03,hp[2]-0.06,hp[0]+0.04,hp[1]+0.03,hp[2]+0.02,0.012,E===0?chrome:blk,E===0?'chrome':'paint',1);});
  // капот и крыша: швы, заправочная горловина, воздухозаборник на крыше (1980-е)
  if(hi){[-1,1].forEach(sd=>b81Rib(M,t2=>Sh.top(sd*0.45,zWb+0.2+(z1-zWb-0.5)*t2),0,1,8,0.005,0.002,blk,'matte'));
    if(E===0)b81Patch(M,(u,v)=>Sh.top(u,v),-0.16,0.16,z1-0.9,z1-0.62,4,3,0.004,'#0c0c0d','matte');
    if(E>=2)[-1,1].forEach(sd=>b81Patch(M,(u,v)=>Sh.top(u,v),Math.min(sd*0.22,sd*0.5),Math.max(sd*0.22,sd*0.5),zWb+0.45,zWb+0.8,4,4,0.004,'#0c0c0d','matte'));}
  b81Wipers(M,Hs,zWb-0.18,blk);
  b81Frames(M,Hs,{zRb,zRt,zWt,zWb,uS:0.6,rear:'small'},{col:'#0e0e0f',mat:'paint',r:0.006});
  // хвост: 1960-е — малая «губа», 1970-е — плавники и спойлер, 1980–90-е — крыло на стойках
  if(E===0){const sy=Sh.topY(0,z0+0.2);mRBox(M,-0.6,sy-0.01,z0+0.06,0.6,sy+0.03,z0+0.26,0.012,col,'paint',1);}
  else if(E===1){const sy=Sh.topY(0,z0+0.3);mRBox(M,-0.8,sy-0.01,z0+0.02,0.8,sy+0.07,z0+0.3,0.015,col,'paint',1);[-1,1].forEach(sd=>mRBox(M,sd*0.8-0.012,sy-0.04,z0+0.0,sd*0.8+0.012,sy+0.17,z0+0.34,0.005,shade(col,-0.1),'paint',1));}
  else{const wz=z0+0.5,wy=Sh.topY(0,wz)+0.13+(E===3?0.03:0),ww=0.9;mRBox(M,-ww,wy,wz-0.34,ww,wy+0.035,wz,0.01,shade(col,-0.1),'paint',1);mRBox(M,-ww*0.96,wy+0.05,wz-0.4,ww*0.96,wy+0.066,wz-0.2,0.006,shade(col,-0.1),'paint',1);
    [-1,1].forEach(sd=>{mRBox(M,sd*ww-0.012,wy-0.05,wz-0.4,sd*ww+0.012,wy+0.11,wz+0.01,0.005,shade(col,-0.2),'paint',1);b81Tube(M,[[sd*0.5,Sh.topY(sd*0.5,wz-0.15)-0.01,wz-0.15],[sd*0.5,wy,wz-0.15]],0.018,blk,'paint');});}
  // корма: чёрная панель, фонари, патрубки (кроме 1960-х, где труба сбоку)
  b81Patch(M,tail,-0.7*hw,0.7*hw,0.34,0.62,hi?10:3,3,0.003,'#18191b','matte');
  [-1,1].forEach(sd=>{MTAG.l=1;if(E===0||E===1){const [p,n]=tail(sd*0.6,0.56);b81Rev(M,p,n,[[0.062,-0.005],[0.064,0.01],[0.052,0.02],[0.001,0.022]],hi?12:6,'#b3140c','lens');}
    else b81Patch(M,tail,sd>0?0.3:-0.82,sd>0?0.82:-0.3,0.5,0.58,4,2,0.006,'#b3140c','lens',{l:1});
    MTAG.l=0;M.lamps.push([sd*0.6,0.56,z0-0.02]);
    if(E>=1)b81Rev(M,[sd*0.18,0.3,z0+0.05],[0,0,-1],[[0.034,0],[0.038,0.14],[0.03,0.15],[0.0,0.12]],hi?12:6,'#c8ccd0','chrome');});
  b81Plate(M,tail,-0.2,0.2,0.4,0.47,{num:S.num});
  // салон: пол, одно или два сиденья, панель по эпохе, руль, водитель полулёжа
  const fy=0.2,sx=0.3,dd=zWb-0.38;mFace(M,[[-0.6,fy,-1.0],[0.6,fy,-1.0],[0.6,fy,zWb+0.2],[-0.6,fy,zWb+0.2]],'#1c1b1a','cloth',[0,fy-1,0]);
  if(E===0)b81Dash50(M,X,{x:sx,zf:dd,ytop:0.72,ybot:0.46,hw:0.62,col:'#2a2a2c',trim:'#3a2c24'});else if(E===1)b81Dash70(M,X,{x:sx,zf:dd,ytop:0.72,ybot:0.46,hw:0.64,fy,col:'#1c1c1e'});else b81Dash90(M,X,{x:sx,zf:dd,ytop:0.72,ybot:0.46,hw:0.64,fy,col:'#1c1c1e',dig:E===3});
  const sc=E===0?'#4a3a2a':'#2a2a2c';s80Bucket(M,sx,fy,0.0,0.2,0.56,sc);if(E===0)s80Bucket(M,-sx,fy,0.0,0.2,0.56,sc);else if(E===1)mRBox(M,-sx-0.2,fy,-0.5,-sx+0.2,fy+0.5,0.1,0.05,sc,'leather',1);
  if(hi)[-1,1].forEach(sd=>b81Tube(M,[[sd*0.5,0.26,-0.9],[sd*0.52,0.96,-0.86],[sd*0.34,roof-0.03,-0.1]],0.014,'#8a8e94','metal',6));   // каркас безопасности
  b81Steer(M,sx,0.66,dd+0.04,0.17,0.45,E===0?1962:1973);b81Column(M,{x:sx,y:0.62,z:dd+0.1,era:E===0?1962:1973,fy,zp:dd+0.3});b81Inside(M,{x:sx,fy,zDash:dd,zHead:-0.12,yHead:roof+0.0,visor:'#2a2a2c',mini:1});
  b81Sit(X,sx,0.2,-0.2,dd+0.06,0.66,0.78,0.28,{zF:dd+0.2,yF:0.2,c:'#2a2e36'});
  M.eye=[sx,0.94,-0.12];M.eyeDown=0.4;M.exh=[[0.18,0.3,z0]];return {len:[z0,z1],track:t*2+0.14};});
