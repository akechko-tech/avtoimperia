/* ===== 0.81 · 3D (81.6): открытые легковые 1922–1939 — новый облик уровня образца =====
   Вид open20 — фаэтон-туринг и «тонно» (4 места), двухместный runabout/кабриолет с «дикки» и спортивный двухместный.
   1920-е: прямые борта, отдельные крылья с подножками и ящиками, запаски сбоку в «колодцах» крыльев, складной верх сзади,
           ветровое стекло в раме с растяжками; у спортивного — «лодочный» хвост, ремни капота, складное стекло, запаска на корме.
   1930-е: капот выше и шире, наклонная решётка, плавные крылья с глубокой юбкой, двухцветная окраска, фары на перекладине,
           с 1935 года — обтекаемее (фары у крыльев, закруглённый кузов, запаски в чехлах).
   Кузов — гладкая поверхность b81Shell; вспомогательные части берём из open10 (o10*): сиденья, кант выреза, ветровое стекло, верх.
   Не берёт то, что уже занято: open10 (до 1921), roadster30 (b10 1928–1945, sport/runabout), jeep40 (с 1940).
   Облик общий для своего вида и эпохи, без копии конкретной модели и без эмблем марок. */

B81_PICK.push(S=>{if(!S||typeof S.y!=='number'||S.y<1922||S.y>=1940)return '';const st=S.style,b=S.b||'';
  if(st!=='tourer'&&st!=='runabout'&&st!=='tonneau'&&st!=='sport'&&st!=='carriage')return '';
  if(b!=='b1'&&b!=='b2'&&b!=='b3'&&b!=='b10')return '';
  if(b==='b10'&&S.y>=1928&&(st==='sport'||st==='runabout'))return '';   // это родстер 1930-х (roadster30)
  return 'open20';});

/* ---------- мелочи ---------- */
// руль: деревянный (или светлый, с 1930-х) обод, три спицы, кнопка сигнала, рычажки зажигания и газа на ступице, колонка
function o20Steer(X,x,y,z,r,tilt){const {M,hi,y:Y}=X,P=(a,rr)=>[x+Math.cos(a)*rr,y+Math.sin(a)*rr*Math.cos(tilt),z-Math.sin(a)*rr*Math.sin(tilt)],seg=hi?18:6,late=Y>=1929;
  const rimC=late?'#d8cdb0':'#4a2e1c',rimM=late?'paint':'wood',pts=[];for(let k=0;k<=seg;k++)pts.push(P(k/seg*Math.PI*2,r));mTube(M,pts,late?0.016:0.015,hi?6:3,rimC,rimM);
  (hi?[Math.PI*0.5,Math.PI*0.5+Math.PI*2/3,Math.PI*0.5+Math.PI*4/3]:[Math.PI*0.5]).forEach(a=>mTube(M,[[x,y,z],P(a,r*0.97)],0.0075,hi?4:3,'#8a8f96','chrome'));
  mLathe(M,[x,y,z],'z',hi?[[0.001,0.012],[0.03,0.008],[0.036,-0.004],[0.03,-0.02],[0.001,-0.026]]:[[0.001,0.012],[0.034,-0.004],[0.001,-0.026]],hi?12:5,late?'#d8cdb0':'#2a2a2e',late?'paint':'chrome');
  if(hi&&!late){[-1,1].forEach(sd=>{const a=Math.PI*0.5+sd*0.5,q=P(a,r*0.42),q2=P(a,r*0.42+0.12*0);mTube(M,[[x,y,z+0.004],[q[0],q[1],q[2]-0.015]],0.004,3,'#8a8f96','chrome');mSphere(M,q[0],q[1],q[2]-0.02,0.009,'#2a1c10','wood');});}
  mTube(M,[[x,y,z],[x,y-0.5*Math.sin(tilt),z+0.5*Math.cos(tilt)]],0.021,hi?8:4,'#1e1e20','paint');}
// щиток 1926+: панель (дерево или в цвет кузова), центральная группа приборов в хромовых ободках, спидометр перед водителем,
// выключатели-вытяжные ручки, перчаточный ящик, хромовый кант сверху
function o20Dash(X,o){const {M,hi,K,y:Y}=X;if(!hi)return;const {z,y0,y1,w,sx}=o,zf=z-0.006,n=[0,0,-1],late=Y>=1932,pc=late?o.col:'#6a4a2c',pm=late?'paint':'wood',ch='#d6dadf';
  mRBox(M,-w,y0,zf-0.014,w,y1,zf,0.01,pc,pm);
  mTube(M,[[-w+0.01,y1+0.004,zf-0.01],[w-0.01,y1+0.004,zf-0.01]],0.007,4,ch,'chrome');
  if(late)mTube(M,[[-w+0.01,y1-0.05,zf-0.016],[w-0.01,y1-0.05,zf-0.016]],0.004,3,ch,'chrome');
  const gy=y1-0.1,cr=0.052;
  // спидометр перед водителем (больше), оборотов нет; группа из четырёх у центра
  b81Gauge(M,[sx,gy,zf-0.02],n,cr,{val:0.32,ticks:12,face:late?'#e8e0c8':'#121214',tick:late?'#222':'#e9e6dc'});
  (Y<1929?[[-0.1,0.0],[0.0,0.0]]:[[-0.1,0.0],[-0.1,-0.08],[0.0,0.0],[0.0,-0.08]]).forEach(([dx,dy],i)=>{const xx=(sx>0?-0.02:0.02)+dx*(sx>0?1:-1)*0.9;b81Gauge(M,[xx,gy+dy*0.6+0.015,zf-0.02],n,0.026,{val:0.25+i*0.18,ticks:4,face:late?'#e8e0c8':'#121214',tick:late?'#222':'#e9e6dc'});});
  // вытяжные ручки и ключ зажигания, ряд тумблеров
  [-0.12,-0.06,0,0.06].forEach((dx,i)=>{const xx=(sx>0?0.0:0.0)+dx+(sx>0?-0.05:0.05);mTube(M,[[xx,y0+0.05,zf-0.012],[xx,y0+0.05,zf-0.04]],0.004,3,'#8a8f96','chrome');mLathe(M,[xx,y0+0.05,zf-0.04],'z',[[0.012,0],[0.012,-0.012],[0.001,-0.014]],8,i%2?'#1c1c1e':'#e8e0c8','paint');});
  mLathe(M,[sx+0.02,y0+0.05,zf-0.012],'z',[[0.014,0],[0.014,-0.012],[0.001,-0.014]],8,ch,'chrome');
  // перчаточный ящик у пассажира с замком
  const px=sx>0?-sx:-sx;b81Rib(M,t=>[[px-0.14+0.28*t,y0+0.1,zf-0.014],[0,0,-1]],0,1,4,0.006,0.001,'#141414','matte');b81Rib(M,t=>[[px-0.14+0.28*t,y0+0.2,zf-0.014],[0,0,-1]],0,1,4,0.006,0.001,'#141414','matte');
  mLathe(M,[px,y0+0.2,zf-0.016],'z',[[0.012,0],[0.012,-0.008],[0.001,-0.01]],8,ch,'chrome');
  if(late)b81Gauge(M,[px,gy,zf-0.02],n,0.04,{val:0.6,ticks:12,face:'#e8e0c8',tick:'#222'});}
// наклонная решётка радиатора 1930-х: хромовая рамка-«сердечко», вертикальные прутья, центральный гребень, пробка в виде крылышка-ручки
function o20Grille(X,z,w,yb,yt,o){const {M,hi,K}=X,tilt=o.tilt||0.2,P=rsec(w,w*0.9,yb,yt,0.05,0.16,hi?4:2,'o'),Z=y=>z+0.09-tilt*(y-yb);
  const ring=P.map(q=>[q[0],q[1],Z(q[1])]);ring.push(ring[0]);mTube(M,hi?ring:[ring[0],ring[Math.floor(ring.length/4)],ring[Math.floor(ring.length/2)],ring[Math.floor(ring.length*3/4)],ring[0]],0.03,hi?6:3,K.bright,K.brightMat);
  const core=P.map(q=>[q[0]*0.93,yb+(q[1]-yb)*0.97+0.006,Z(q[1])-0.004]),f=mFace(M,core,'#1c1c1a','matte',[0,(yb+yt)/2,z-1]),deco=[];
  for(let k=-9;k<=9;k++){const xx=k*w/10.4;const ya=yb+0.06,yz=yt-0.05-0.05*Math.abs(k)/9;deco.push({a:[xx,ya,Z(ya)+0.002],b:[xx,yz,Z(yz)+0.002],w:0.012,c:K.bright});}
  f.deco=deco;
  if(hi){mTube(M,[[0,yb+0.02,Z(yb)+0.012],[0,yt,Z(yt)+0.012]],0.012,5,K.bright,K.brightMat);
    mTube(M,[[-w*0.88,yb+(yt-yb)*0.35,Z(yb+(yt-yb)*0.35)+0.006],[w*0.88,yb+(yt-yb)*0.35,Z(yb+(yt-yb)*0.35)+0.006]],0.007,4,K.bright,K.brightMat);}
  // пробка радиатора и крылышко-ручка
  mLathe(M,[0,yt+0.01,Z(yt)-0.07],'y',[[0.045,0],[0.05,0.02],[0.04,0.045],[0.001,0.05]],hi?10:6,K.bright,K.brightMat);
  if(hi&&o.mascot){const y0=yt+0.07,z0=Z(yt)-0.07;mFace(M,[[0,y0-0.02,z0+0.05],[-0.1,y0+0.01,z0-0.02],[-0.07,y0+0.045,z0-0.05],[0,y0+0.01,z0]],K.bright,K.brightMat,null,true);mFace(M,[[0,y0-0.02,z0+0.05],[0.1,y0+0.01,z0-0.02],[0.07,y0+0.045,z0-0.05],[0,y0+0.01,z0]],K.bright,K.brightMat,null,true);}
  // фартук под решёткой
  mFace(M,[[-w*0.95,yb,z+0.045],[w*0.95,yb,z+0.045],[w*0.8,yb-0.16,Z(yb)-0.02],[-w*0.8,yb-0.16,Z(yb)-0.02]],o.apron||K.dark,'paint',[0,yb-0.1,z-1],true);}
// крылья 1930-х: дуга над колесом, глубокая юбка, передний конец спускается ниже (с 1935 года — обтекаемее), рядом — короткая подножка
function o20Fenders(X,o){const {M,hi,K}=X,{r,zF,zR,tx,bY}=o,R=r+(o.gap||0.055),col=o.col,w=o.w||0.3,cr=o.crown||0.05,n=hi?14:3,sk=o.skirt||0.07,fl=o.flow||0;
  [-1,1].forEach(sd=>{const x=sd*tx;
    const fp=arcPath(r,zF,R,0.1-fl*0.32,Math.PI*0.74,n),e=fp[fp.length-1],zA=zF-R-0.02,zB=zR+R+0.02;
    let path=fp.concat(bez2(e,[bY+0.1,e[1]-0.05],[bY,zA],hi?6:1));path.push([bY,(zA+zB)/2],[bY,zB]);
    const ra=arcPath(r,zR,R,Math.PI*0.25,Math.PI*(0.96+fl*0.12),n),s0=ra[0];path=path.concat(bez2([bY,zB],[bY+0.28,zB],[s0[0],s0[1]],hi?5:1)).concat(ra.slice(1));
    mSweep(M,x,path,w,cr,col,[r,zF],{skirt:sk});
    // подножка с резиновым ковриком — у кабриолета и туринга до 1935 года
    if(o.board!==false){b81Patch(M,(z,u)=>[[sd*u,bY+cr+0.002,z],[0,1,0]],tx-w*0.38,tx+w*0.38,zB+0.04,zA-0.04,hi?3:1,hi?8:1,0.003,'#241410','cloth');
      if(hi){[tx-w*0.38,tx+w*0.38].forEach(xx=>mTube(M,[[sd*xx,bY+cr+0.012,zB+0.04],[sd*xx,bY+cr+0.012,zA-0.04]],0.005,3,K.bright,K.brightMat));}}
    if(hi)[zA-0.12,zB+0.12].forEach(z=>mTube(M,[[sd*(tx-0.24),bY-0.01,z],[x,bY-0.01,z]],0.01,4,K.chassis,'paint'));
    // стояки-кронштейны под передним крылом
    });}
// колодец под запасное колесо на крыле у капота: окрашенная чаша, колесо стоит торцом, хромовая скоба, чехол с кантом (1930-е)
function o20SideSpare(X,sd,x,yc,z,r,tw,cov,col){const {M,hi,K}=X,tag=sd;
  // чаша-колодец и опоры
  if(hi){mBox(M,sd>0?x-0.02:x-tw*0.5-0.1,yc-r-0.015,z-r*0.62,sd>0?x+tw*0.5+0.1:x+0.02,yc-r+0.07,z+r*0.62,cov?col:K.dark,'paint');
    [-0.55,0.55].forEach(k=>mTube(M,[[x,yc-r+0.04,z+k*r],[x,yc-r*0.2,z+k*r*1.0]],0.012,4,K.chassis,'paint'));}
  if(hi)X.spare(x,yc,z,r,tw,'x');else o20LoSpare(X,x,yc,z,r,tw,'x');
  const fx=x+sd*(tw*0.5+0.004);
  if(cov){mLathe(M,[fx,yc,z],'x',[[r*0.97,0],[r*0.96,sd*0.012],[r*0.84,sd*0.02],[0.001,sd*0.02]],hi?24:10,col,'paint');if(hi)mLathe(M,[fx+sd*0.012,yc,z],'x',[[r*0.98,0],[r*0.98,sd*0.01]],24,K.bright,K.brightMat);}
  else if(hi){mLathe(M,[fx,yc,z],'x',[[r*0.2,0],[r*0.2,sd*0.03],[0.001,sd*0.034]],12,K.bright,K.brightMat);
    mTube(M,[[x+sd*(tw*0.5+0.002),yc+r*0.9,z],[x+sd*(tw*0.5+0.002),yc-r*0.2,z]],0.01,4,K.bright,K.brightMat);}
  if(hi)mTube(M,[[x-sd*0.02,yc+r*1.0,z-r*0.5],[x-sd*0.02,yc+r*1.04,z],[x-sd*0.02,yc+r*1.0,z+r*0.5]],0.008,4,K.bright,K.brightMat);}

// простые лёгкие запасное колесо и фара для дальнего уровня
function o20LoSpare(X,x,yy,z,r,tw,ax){const {M,K}=X;mLathe(M,[x,yy,z],ax,[[r*0.35,-tw*0.5],[r,-tw*0.4],[r,tw*0.4],[r*0.35,tw*0.5]],8,K.tyre,'tyre');}
function o20LoLamp(X,x,yy,z,r){const {M,K}=X;MTAG.l=2;mLathe(M,[x,yy,z],'z',[[0.001,-r],[r,-r*0.6],[r,r*0.3],[0.001,r*0.5]],6,K.bright,K.brightMat);MTAG.l=0;}
/* ===== open20 ===== */
B81_KINDS.open20=function(X){const {M,S,K,hi,y}=X,V=b81Var(S),st=S.style,col=S.color||'#2f4a6a',br=K.bright,bm=K.brightMat,lux=!!K.lux,strip=!!S.strip;
  const run=st==='runabout',ton=st==='tonneau',tour=st==='tourer'||st==='carriage',sport=st==='sport',late=y>=1929,flow=y>=1935;
  const hk=(S.hp===undefined?0:([-0.1,-0.05,0,0.1,0.22,0.36][S.hp]||0))+o10vo(V,10,-0.1,0.16);
  const r=0.355+(lux?0.005:0),tw=late?0.14:0.12,wb=(run?2.05:sport?2.6:ton?2.6:2.9)+hk*0.8,t=run?1.3:1.38,tx=t/2,zF=wb/2,zR=-wb/2;
  const yf=r+0.04;
  X.setWt(S.wheel==='disc'?'disc':S.wheel==='wire'?'wire':late?'disc':'wood');
  // капот и радиатор
  const zr=wb/2+(run?0.1:0.2)+(late?0.06:0)+(flow?0.04:0)+o10vo(V,11,-0.04,0.08),Lh=(run?0.75:sport?1.1:0.95)+hk+(late?0.1:0),zd=zr-Lh;
  const wh=(run?0.25:sport?0.27:0.29)+(late?0.03:0)+(flow?0.02:0)+(lux?0.01:0)+o10vo(V,12,-0.03,0.04),yh=yf+(run?0.46:sport?0.52:0.56)+(late?0.05:0)+(flow?0.02:0)+(lux?0.03:0)+o10vo(V,13,-0.05,0.08);
  const bw=Math.min(tour||ton?0.585:0.54,0.585)*o10vm(V,15,0.93,1.0)+(late?0.01:0),rimY=yf+(sport?0.36:run?0.4:0.46)+(late?0.02:0)+o10vo(V,17,-0.04,0.06);
  const ramp=late?0.32:0.35,zc=zd-ramp,cutS=o10CutS(0.55,3,0.5),zdash=zc+0.02,zf=zdash-0.31,dF=0.42,seatBack=zf-dF-0.14;
  const yS=yf+(sport?0.27:run?0.32:0.34)+0.04,sxD=0.24;
  const c2=late?(shade(col,o10vp(V,40,[-0.55,-0.4,0.35,-0.7],-0.55))):col,twoTone=late&&!strip;
  X.chassis(wb,t,r,r,tw,{yf,fw:0.36,zEng0:wb/2-0.9,zEng1:wb/2+0.1});
  // ----- план кузова -----
  const two=tour||ton;let cz0;
  if(two){const g=ton?0.5:0.58;cz0=seatBack-g-0.5-0.14-0.08;}else cz0=seatBack-0.12-0.08;
  const cut={z0:cz0,z1:zdash-0.01,s:cutS};
  // задний свес: «лодочный» хвост у спортивного, «дикки» у runabout
  const zr0=-wb/2-(sport?0.75:run?(late?0.55:0.4):ton?0.62:0.58)-o10vo(V,16,-0.08,0.14);const z0=Math.min(zr0,cz0-0.2);
  const deck=sport?0.0:run?0.02:0.04;
  const Rl=[[z0,rimY+(sport?-0.06:run?0.06:0.1)],[z0+0.25,rimY+(sport?0.0:0.06)],[cz0+0.1,rimY+deck],[cz0+0.7,rimY],[zc+0.4,rimY],[zc+0.08,Math.max(rimY,yh-0.02)],[zd,yh],[zr-0.04,yh]];
  const R=b81Mono(Rl.filter((p,i,a)=>i===0||p[0]-a[i-1][0]>0.001).sort((a,b)=>a[0]-b[0]));
  const bwb=bw;let hwp;
  if(sport&&!late)hwp=[[z0,0],[z0+0.008,0.05],[z0+0.1,0.15],[z0+0.4,0.31],[z0+0.9,bwb-0.04],[cz0+0.6,bwb],[zc+0.1,bwb],[zc,bwb-0.01],[zd+0.02,wh+0.015],[zr-0.1,wh],[zr-0.04,wh]];
  else if(sport)hwp=[[z0,0],[z0+0.008,0.12],[z0+0.08,0.26],[z0+0.35,0.4],[z0+0.8,bwb-0.02],[cz0+0.6,bwb],[zc+0.1,bwb],[zc,bwb-0.01],[zd+0.02,wh+0.015],[zr-0.1,wh],[zr-0.04,wh]];
  else hwp=[[z0,0],[z0+0.006,bwb*0.5],[z0+0.05,bwb*0.82],[z0+0.16,bwb*0.97],[z0+0.3,bwb],[zc+0.1,bwb],[zc,bwb-0.01],[zd+0.02,wh+0.015],[zr-0.1,wh],[zr-0.04,wh]];
  const hwf=b81Mono(hwp.filter((p,i,a)=>i===0||p[0]-a[i-1][0]>0.001).sort((a,b)=>a[0]-b[0]));
  const yBot=z=>yf-0.02+(sport?0.18*b81ss(z0+0.9,z0,z):(two?0.12:0.08)*b81ss(z0+0.25,z0,z));
  const cls=twoTone?((z,s,sd)=>(z<zd+0.02&&s<0.2)?{c:c2,m:'paint'}:null):null;
  const Sh=o10Mk(X,{N:16,z0,z1:zr-0.04,col,n:late?2.7:3,tuck:late?0.07:0.09,sL:0.55,hw:hwf,ys:yBot,ym:z=>R(z)-0.1,
    yt:z=>R(z)+0.1*(1-b81ss(cut.z1,cut.z1+0.14,z))*(z<cut.z1+0.14?1:0),cut,extraZ:[zc,zc+0.1,zd],cls,
    bulk:[[cut.z0,'#2a1c12',1],[cut.z1,'#2a1c12',-1]],inner:{z0:cut.z0,z1:cut.z1,c:late?shade(col,-0.35):'#2e1e14',m:late?'paint':'leather'},floor:{xin:0.45},endK0:1.3});
  o10Cap(M,Sh,zr-0.04);o10Rim(X,Sh,cut,cutS,0.024,late?shade(K.leather,0.05):K.leather,'leather');
  // радиатор: плоский никелевый (1920-е) или наклонная решётка (1930-е)
  if(late)o20Grille(X,zr,wh-0.02,yf-0.02,yh+0.03,{tilt:(flow?0.2:0.14)+o10vo(V,42,-0.05,0.08),mascot:lux||flow||(V&&V.pick(43,[0,1])),apron:K.dark});
  else X.radiator(zr,wh-0.02,yf-0.02,yh+0.02,V?o10vp(V,14,['vert','shutter','vee','round','honey'],'vert'):(lux?'vee':'vert'),{mascot:lux||(V&&V.pick(41,[0,1,0])),apron:!strip});
  // капот: петля, жалюзи, ремни у спортивных
  if(hi){b81Rib(M,tt=>Sh.top(0,zd+0.02+(zr-0.06-zd)*tt),0,1,8,0.016,0.004,br,bm,{h:0.007});
    [-1,1].forEach(sd=>{const nl=(sport?9:late?11:7)+(V?V.pick(19,[-3,-2,0,1,3,4]):0);for(let q=0;q<nl;q++){const z=zd+0.1+q*(Lh-0.26)/nl;b81Patch(M,(zz,yy)=>Sh.side(zz,yy,sd),z,z+0.03,yh-0.26,yh-0.1,1,3,0.004,'#121212','matte');}});
    if(sport&&!late)[-1,1].forEach(sd=>{const zz=zd+(zr-zd)*0.4+(sd>0?0.12:-0.04);b81Tube(M,[[sd*(wh+0.012),yf+0.06,zz],[sd*(wh+0.014),yh-0.08,zz],[sd*(wh-0.08),yh+0.012,zz],[0,yh+0.016,zz]],0.011,'#3a2a1c','leather',4);});
    if(late)[-1,1].forEach(sd=>b81Rib(M,tt=>Sh.side(zd+0.1+(zr-zd-0.25)*tt,yh-0.07,sd),0,1,10,0.009,0.003,br,bm,{h:0.003}));}
  // ----- интерьер -----
  mFace(M,[[-bw+0.06,yf+0.1,cut.z0],[bw-0.06,yf+0.1,cut.z0],[bw-0.06,yf+0.1,cut.z1],[-bw+0.06,yf+0.1,cut.z1]],late?'#3a2a22':'#4a2a1c','cloth',[0,yf+0.09,0]);
  const fy=yf+0.1,sc=lux?K.leather:o10vp(V,18,['#5a3a22','#7a4a28','#5a2a22','#2f3a2a','#3a3a46','#7a5a34'],late?'#7a4a28':'#5a3a22');
  o10Seat(X,{x:0,y:yS,zf,d:dF,w:run?0.42:sport?0.46:0.5,hb:sport?0.38:0.42,dir:1,col:sc,arms:sport?0:1,fy});
  if(two){const g=ton?0.5:0.58,zf2=seatBack-g;o10Seat(X,{x:0,y:yS+0.04,zf:zf2,d:0.5,w:0.5,hb:0.46,dir:1,col:sc,arms:1,fy});}
  // щиток и руль
  const wy=yS+0.44;
  o20Dash(X,{z:zdash,y0:yf+0.12,y1:rimY+0.1,w:bw*0.82,sx:sxD,col:late?col:'#6a4a2c'});
  o20Steer(X,sxD,wy,zdash-0.26,late?0.2:0.21,0.85);
  // педали и рычаг передач внутри кабины (у 1930-х — на полу), ручной тормоз справа снаружи у 1920-х
  if(hi){[-0.1,0.0,0.1].forEach((dx,i)=>{const px=sxD+dx-0.02,ph=i===2?0.12:0.09;mTube(M,[[px,fy+ph+0.1,zdash+0.02],[px,fy+ph,zdash-0.12]],0.007,4,'#2a2a2c','metal');mBox(M,px-(i===2?0.022:0.03),fy+ph-0.025,zdash-0.14,px+(i===2?0.022:0.03),fy+ph+0.01,zdash-0.1,'#1a1a1a','tyre');});
    const gx=late?0.0:0.0;mTube(M,[[gx,fy,zdash-0.45],[gx,fy+0.36,zdash-0.5],[gx+0.02,fy+0.44,zdash-0.5]],0.009,5,'#2a2a2e','metal');mSphere(M,gx+0.02,fy+0.455,zdash-0.5,0.024,late?'#d8cdb0':'#2a1c10',late?'paint':'wood');
    mTube(M,[[0.22,fy+0.02,zdash-0.55],[0.22,fy+0.3,zdash-0.6]],0.008,4,'#2a2a2e','metal');}
  // водитель и механик
  const zt=zf-0.27;
  X.drvF(sxD,yS,zt,zdash-0.26,wy);if(S.mech)X.mechF(-sxD,yS,zt);
  X.eyeAt(sxD,yS,zt);M.eye=[sxD,wy+0.25,zdash-0.62];M.eyeDown=0.55;
  // ветровое стекло: у спортивного 1920-х — низкое складное, дальше — выше в раме со стойками
  if(!strip){const yb=Math.max(rimY,yh-0.02)+0.1;
    if(sport&&!late){o10Screen(X,{z:zdash+0.05,w:bw-0.12,yb,h:0.3,lean:0.06,stayZ:0.22,stayY:0.0});}
    else if(late)o10Screen(X,{z:zdash+0.05,w:bw-0.08,yb,h:(sport?0.34:0.46)+o10vo(V,20,-0.08,0.08),lean:(flow?0.2:0.14)+o10vo(V,21,-0.05,0.07),stayZ:0.25,stayY:0.0});
    else o10Screen(X,{z:zdash+0.05,w:bw-0.1,yb,h:0.5+o10vo(V,20,-0.1,0.1),lean:0.1+o10vo(V,21,-0.05,0.07),stayZ:0.28,stayY:0.0});}
  // ----- крылья -----
  const bY=yf-0.06;
  if(!strip){
    if(late)o20Fenders(X,{r,zF,zR,tx,bY,col:twoTone?c2:K.fender===col?col:(flow?col:'#141518'),w:(flow?0.32:0.3)*o10vm(V,23,0.88,1.18),crown:(flow?0.06:0.05)+o10vo(V,24,-0.012,0.025),skirt:(flow?0.06:0.05)+o10vo(V,25,-0.02,0.04),gap:0.085+o10vo(V,26,-0.02,0.03),flow:flow?1:0,board:!flow&&!sport&&o10vp(V,27,[1,1,0],1)});
    else o10Fenders(X,{r,zF,zR,tx,bY:bY+o10vo(V,28,-0.01,0.02),w:(run?0.22:tour||ton?0.26:0.22)*o10vm(V,23,0.82,1.3),crown:0.03+o10vo(V,24,-0.008,0.014),col:o10vp(V,29,[K.fender,K.fender,col],K.fender),gap:0.065+o10vo(V,26,0,0.03),box:sport||run?false:o10vp(V,27,[true,true,false],true)});
  }
  // ----- детали кузова: двери, пояс, ручки, задняя часть -----
  if(Sh&&hi){[-1,1].forEach(sd=>{const sdz=(z,yy)=>Sh.side(z,yy,sd),dk=shade(col,-0.5),ya=yf+0.02,yz=rimY-0.015;
      const doors=two?[[zf+0.02,zf-0.72],[seatBack-(ton?0.5:0.58)+0.02,seatBack-(ton?0.5:0.58)-0.7]]:run?[[zf+0.02,zf-0.6]]:[[zf+0.02,zf-0.55]];
      doors.forEach(([a,b])=>{[a,b].forEach(zz=>b81Rib(M,tt=>sdz(zz,ya+(yz-ya)*tt),0,1,3,0.008,0.003,dk,'matte',{h:0.002}));
        [ya,yz].forEach(yy=>b81Rib(M,tt=>sdz(a+(b-a)*tt,yy),0,1,4,0.008,0.003,dk,'matte',{h:0.002}));
        const [hp,hn]=sdz(a+(b-a)*0.16,rimY-0.1);b81Tube(M,[b81add(hp,hn,0.006),b81add(hp,hn,0.024),b81add(b81add(hp,hn,0.024),[0,0,Math.sign(b-a)*0.07],1),b81add(b81add(hp,hn,0.006),[0,0,Math.sign(b-a)*0.07],1)],0.006,br,bm,4);
        // петли на передней кромке двери
        [0.2,0.8].forEach(q=>{const [pp,pn]=sdz(a,ya+(yz-ya)*q);mBox(M,pp[0]-0.012,pp[1]-0.025,pp[2]-0.01,pp[0]+0.012,pp[1]+0.025,pp[2]+0.01,br,bm);});});
      // пояс: хромовый или тёмный кант и тонкая линия
      b81Rib(M,tt=>sdz(cut.z0+(cut.z1-cut.z0)*tt,rimY-0.075),0,1,10,0.01*o10vm(V,64,0.8,2.2),0.003,late?br:o10vp(V,62,[shade(col,-0.35),shade(col,0.45),br,shade(col,-0.7)],shade(col,-0.35)),late?bm:'paint',{h:0.004});
      if(late)b81Rib(M,tt=>sdz(z0+0.3+(cut.z0-z0-0.3+ (cut.z1-cut.z0))*tt,rimY-0.075),0,1,10,0.008,0.003,br,bm,{h:0.003});});
  }
  // складной верх сзади: сукно, дуги, ремни; у туринга и «тонно» — над задним сиденьем, у runabout — за сиденьем
  if(!strip&&!sport)o10Fold(X,cut.z0+0.02,rimY,bw,{len:(two?0.4:0.34)+o10vo(V,30,-0.06,0.1),col:o10vp(V,31,[K.canvas,shade(K.canvas,-0.3),shade(K.canvas,0.1)],late?shade(K.canvas,0.1):K.canvas)});
  // runabout 1930-х: крышка «дикки» с хромовой ручкой и подножкой на крыле; у спортивного — ремни на палубе
  if(hi&&Sh){if(run){const hl=Math.min(0.28,(cut.z0-z0)/2-0.1),zz=z0+0.14+hl;
      if(hl>0.08){const dk=shade(col,-0.5),a=-0.26,b=0.26;b81Rib(M,tt=>Sh.top(a+(b-a)*tt,zz+hl),0,1,8,0.008,0.003,dk,'matte',{h:0.002});b81Rib(M,tt=>Sh.top(a+(b-a)*tt,zz-hl),0,1,8,0.008,0.003,dk,'matte',{h:0.002});
        [a,b].forEach(xx=>b81Rib(M,tt=>Sh.top(xx,zz+hl-2*hl*tt),0,1,8,0.008,0.003,dk,'matte',{h:0.002}));
        const [hp]=Sh.top(0,zz-hl);b81Tube(M,[[-0.05,hp[1]+0.012,hp[2]],[-0.05,hp[1]+0.03,hp[2]],[0.05,hp[1]+0.03,hp[2]],[0.05,hp[1]+0.012,hp[2]]],0.007,br,bm,4);}}
    if(sport){const zz=(cut.z0+z0)/2+0.12;[-1,1].forEach(sd=>b81Tube(M,[[sd*0.3,Sh.topY(sd*0.3,cut.z0-0.1)+0.008,cut.z0-0.1],[sd*0.3,Sh.topY(sd*0.3,z0+0.5)+0.012,z0+0.5]],0.01,'#3a2a1c','leather',4));
      const hy=Sh.topY(0,zz);mLathe(M,[0,hy+0.004,zz],'y',[[0.001,0.0],[0.05,0.0],[0.05,0.012],[0.03,0.028],[0.001,0.03]],10,br,bm);}}
  // ----- запасные колёса -----
  const spareR=r;
  if(!strip){
    if(tour||ton){const yc=yf+0.4,zs=zd+0.1+o10vo(V,32,-0.08,0.1),sideN=V?V.pick(33,[0,1,2,2]):2;if(tour||late||ton)[-1,1].forEach(sd=>{if(!hi&&sd<0)return;if(V&&sideN<2&&(sideN===0?sd>0:sd<0))return;o20SideSpare(X,sd,sd*(wh+0.06+tw*0.58),yc,zs,spareR*0.97,tw,flow,col);});}
    else{const zs=z0-0.08;if(hi)X.spare(0,yf+0.36,zs,spareR*0.97,tw,'z');else o20LoSpare(X,0,yf+0.36,zs,spareR*0.97,tw,'z');if(hi){mLathe(M,[0,yf+0.36,zs-tw*0.5-0.003],'z',[[spareR*0.2,0],[spareR*0.2,-0.03],[0.001,-0.034]],12,br,bm);mTube(M,[[-0.2,yf+0.05,z0+0.05],[-0.14,yf+0.2,zs+0.1],[-0.1,yf+0.36-0.3,zs]],0.012,4,'#2a2a2e','metal');mTube(M,[[0.2,yf+0.05,z0+0.05],[0.14,yf+0.2,zs+0.1],[0.1,yf+0.36-0.3,zs]],0.012,4,'#2a2a2e','metal');}
      if(S.num)X.plate([0,yf+0.04,zs-tw*0.5-0.05],[0,0,-1],[1,0,0],0.3,0.2,false);}
  }
  // ----- фары, фонари, клаксон, бамперы -----
  const hy=yh-0.02,hz=zr-0.12,hr=(lux?0.12:0.1)*o10vm(V,34,0.85,1.2);
  if(!strip){
    if(flow)[-1,1].forEach(sd=>{if(hi)X.headlamp(sd*(wh+0.17),yh+0.03,zr-0.22,hr*1.05,'bullet');else o20LoLamp(X,sd*(wh+0.17),yh+0.03,zr-0.22,hr*1.05);if(hi)b81Tube(M,[[sd*(wh+0.0),yh-0.1,zr-0.3],[sd*(wh+0.12),yh-0.04,zr-0.26]],0.012,K.dark,'paint',4);});
    else{[-1,1].forEach(sd=>{if(hi)X.headlamp(sd*(wh+0.1),hy,hz,hr,o10vp(V,35,['drum','drum','bowl'],'drum'));else o20LoLamp(X,sd*(wh+0.1),hy,hz,hr);if(hi)b81Tube(M,[[sd*(wh-0.02),yh-0.06,hz-0.28],[sd*(wh+0.05),yh-0.1,hz-0.12],[sd*(wh+0.1),hy-hr*0.9,hz-0.06]],0.011,K.dark,'paint',4);});
      if(hi&&late&&o10vp(V,36,[1,0,1],1))b81Tube(M,[[-(wh+0.1),hy-hr*0.9,hz-0.06],[wh+0.1,hy-hr*0.9,hz-0.06]],0.011,br,bm,4);
      if(hi&&!late)[-1,1].forEach(sd=>X.sideLamp(sd*(bw-0.0),Math.max(rimY,yh-0.02)+0.12,zdash-0.04));}
    if(hi){X.bumper(zr+0.28+o10vo(V,38,-0.02,0.04),0.72,yf-0.02);if((!sport||late)&&o10vp(V,39,[1,1,0],1))X.bumper(z0-0.1,0.7,yf-0.02);}else mTube(M,[[-0.72,yf,zr+0.22],[0,yf,zr+0.28],[0.72,yf,zr+0.22]],0.03,3,K.bright,K.brightMat);
    if(late&&hi)[-0.4,0.4].forEach(xx=>{mLathe(M,[xx,yf-0.02,zr+0.34],'z',[[0.001,0.02],[0.03,0.01],[0.034,-0.02],[0.001,-0.04]],8,br,bm);});}
  if(hi&&!late)o10Levers(X,bw+0.03,rimY-0.06,zf-0.12);
  if(hi&&!late&&!strip&&o10vp(V,37,[1,1,0],1))o10Horn(X,bw+0.05,Math.max(rimY,yh-0.02)-0.05,zdash-0.1);
  const zEnd=sport?z0-0.08-tw*0.5-0.05:z0;
  X.tailLamp(bw-0.1,yf+0.22,z0-0.02);if(hi&&(run||two))X.tailLamp(-(bw-0.1),yf+0.22,z0-0.02);
  if(!sport&&S.num)X.plate([0,yf+0.3,z0-0.012],[0,0,-1],[1,0,0],0.3,0.22);
  if(S.acc&&S.num)b81Tube(M,[[0,yh+0.012,zd],[0,yh+0.012,zr-0.05]],0.03,S.acc,'paint',4);
  M.exh=[[0.46,yf-0.18,zEnd-0.04]];if(hi)o10Exhaust(X,0.46,yf-0.12,0.2,zEnd-0.04,yf-0.2);
  return {len:[Math.min(zEnd,z0)-0.15,zr+0.3],track:t};};
