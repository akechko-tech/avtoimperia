/* ===== 0.81 · 3D (81.2): выше качество и детализация (слово автора 12 декабря по образцу: «Выше качество и детализация») =====
   Колесо целиком своё: шина с боковиной, плечом и канавками протектора, обод с закраиной, лицо по эпохе (спицы, диск с колпаком, литьё),
   тормоз за ним (барабан или диск со скобой); фара с ободом, рефлектором и рисунком рассеивателя; хромовые рамки стёкол;
   мелочи салона — тоннель и рычаг, педали, зеркало, козырьки, стрелки приборов. На подробном уровне (hd) — гуще сетка кузова. */

// Колесо: ось вдоль x; style — 'wire' (спицы), 'disc' (диск и колпак), 'alloy' (литой, 5 спиц), 'wood' (артиллерийское — оставляем прежнее)
function b81Wheel(X,cx,cy,cz,r,tw,steer,style,o){o=o||{};const {M}=X,hd=B81.hd,lo=!MLOD,seg=lo?12:hd?48:32,side=cx>=0?1:-1,y=X.S.y||1950;
  M.wheels.push([cx,cy,cz,steer?-r:r]);MTAG.w=M.wheels.length;const C=[cx,cy,cz],ref=()=>C,A=(a)=>side*a;
  const rr=r*(o.rim||(y<1912?0.8:y<1922?0.75:y<1930?0.68:y<1940?0.6:y<1965?0.62:y<1985?0.66:0.72)),tc=o.tc||(X.K&&y<1925?X.K.tyre:'#141416'),bul=(r-rr)*0.5;
  // шина: закраина — боковина с выпуклостью — плечо — беговая — и обратно
  const P=[[rr,A(-tw*0.42)],[rr+bul*0.6,A(-tw*0.5)],[rr+bul*1.4,A(-tw*0.52)],[r-0.022,A(-tw*0.47)],[r-0.004,A(-tw*0.4)],[r,A(-tw*0.25)],[r,A(0)],[r,A(tw*0.25)],[r-0.004,A(tw*0.4)],[r-0.022,A(tw*0.47)],[rr+bul*1.4,A(tw*0.52)],[rr+bul*0.6,A(tw*0.5)],[rr,A(tw*0.42)]];
  mLathe(M,C,'x',lo?[P[0],P[2],P[5],P[7],P[10],P[12]]:P,seg,tc,'tyre',{ref});
  if(!lo){[-0.16,0.16].forEach(a=>mLathe(M,C,'x',[[r+0.0012,A(a*tw-0.012)],[r+0.0012,A(a*tw+0.012)]],seg,'#08080a','tyre',{ref}));
    // полоса надписей на боковине (без букв) или белая боковина
    const ww=o.ww,band=ww?[rr+bul*0.35,rr+bul*1.25]:[rr+bul*1.0,rr+bul*1.3];if(tc==='#141416'||ww)mLathe(M,C,'x',[[band[1],A(tw*0.525)],[band[0],A(tw*0.525)]],seg,ww?'#efede6':'#232326',ww?'paint':'tyre',{ref:()=>[cx-side,cy,cz]});}
  // обод: закраина и барабан обода
  const rimC=o.rimC||(style==='alloy'?'#b9bec5':style==='wire'?(y<1925?'#2a2b2e':'#c9ccd1'):'#2a2b2e'),rimM=style==='disc'||style==='wood'||(style==='wire'&&y<1925)?'paint':'chrome';
  mLathe(M,C,'x',[[rr+0.016,A(tw*0.43)],[rr+0.018,A(tw*0.38)],[rr-0.004,A(tw*0.36)],[rr-0.008,A(-tw*0.36)],[rr+0.016,A(-tw*0.42)]],seg,rimC,rimM,{ref:()=>[cx-side*0.5,cy,cz]});
  const face=A(tw*0.3),hubR=rr*0.22;
  // тормоз: до 1965 года — барабан, позже — диск со скобой
  if(!lo&&!(y<1918&&steer)){if(y<1965)mLathe(M,C,'x',[[rr*0.82,A(-tw*0.3)],[rr*0.82,A(tw*0.1)],[0.001,A(tw*0.12)]],seg,'#2b2c2f','metal',{ref});
    else{mLathe(M,C,'x',[[rr*0.8,A(-tw*0.05)],[rr*0.8,A(tw*0.05)],[rr*0.3,A(tw*0.06)]],seg,'#8e9195','metal',{ref});
      MTAG.w=0;mRBox(M,cx+A(-tw*0.12)-0.02,cy+rr*0.45,cz-0.09,cx+A(tw*0.12)+0.02,cy+rr*0.78,cz+0.09,0.015,y>=1985?'#9a1f1a':'#2a2b2e','paint');MTAG.w=M.wheels.length;}}
  if(style==='wire'){const ns=lo?12:hd?48:36;for(let k=0;k<ns;k++){const a=k/ns*Math.PI*2,b=a+(k%2?0.3:-0.3),lay=k%3===0?0:k%3===1?1:-1;
      mTube(M,[[cx+A(tw*(0.18+lay*0.12)),cy+Math.sin(b)*hubR,cz+Math.cos(b)*hubR],[cx+A(tw*(0.05+lay*0.08)),cy+Math.sin(a)*(rr-0.008),cz+Math.cos(a)*(rr-0.008)]],0.0045,3,'#d2d5d9','chrome');}
    mLathe(M,C,'x',[[hubR*1.1,A(tw*0.05)],[hubR*1.1,A(tw*0.32)],[hubR*0.7,A(tw*0.46)],[0.001,A(tw*0.5)]],lo?8:16,'#d6d9dd','chrome',{ref});
    if(!lo){const xk=cx+A(tw*0.5);[0,1].forEach(q=>{const a=q*Math.PI/2+0.4;mTube(M,[[xk,cy-Math.sin(a)*hubR*1.6,cz-Math.cos(a)*hubR*1.6],[xk,cy+Math.sin(a)*hubR*1.6,cz+Math.cos(a)*hubR*1.6]],0.014,5,'#d6d9dd','chrome');});}}
  else if(style==='wood'){const K=X.K||{},wd=K.wood||'#9a7248',fl=K.felloe||'#8a6440',hc=K.hubCol||'#c9a24a',hm=K.hubMat||'metal',ns=lo?8:y<1906?10:12,fr=rr-0.008,fi=rr*0.84;
    // косяк обода — деревянное кольцо под стальной шиной-бандажом
    mLathe(M,C,'x',[[fr,A(tw*0.3)],[fi,A(tw*0.28)],[fi-0.004,A(-tw*0.28)],[fr,A(-tw*0.3)]],seg,fl,'wood',{ref:()=>[cx-side*0.4,cy,cz]});
    // спицы: у ступицы широкие и плоские, к ободу — уже; сечение — овал, шахматно смещены (развал)
    const hubR=rr*0.2;for(let k=0;k<ns;k++){const a=(k+0.5)/ns*Math.PI*2,ca=Math.cos(a),sa=Math.sin(a),st=k%2?0.06:-0.06;
      mTube(M,[[cx+A(tw*(0.08+st)),cy+sa*hubR,cz+ca*hubR],[cx+A(tw*(0.04+st*0.5)),cy+sa*(hubR+fi)*0.5,cz+ca*(hubR+fi)*0.5],[cx+A(tw*0.02),cy+sa*(fi+0.004),cz+ca*(fi+0.004)]],[r*0.048,r*0.036,r*0.026],lo?3:6,wd,'wood');}
    // ступица: деревянная втулка, металлический фланец с болтами, латунный колпак
    mLathe(M,C,'x',[[hubR*1.25,A(-tw*0.18)],[hubR*1.25,A(tw*0.12)],[hubR*1.05,A(tw*0.18)]],lo?8:16,wd,'wood',{ref});
    mLathe(M,C,'x',[[hubR*1.1,A(tw*0.18)],[hubR*1.1,A(tw*0.24)],[hubR*0.62,A(tw*0.26)]],lo?8:16,'#2a2b2e','paint',{ref});
    if(!lo)for(let k=0;k<ns/2;k++){const a=k/(ns/2)*Math.PI*2,R=hubR*0.88;mLathe(M,[cx+A(tw*0.25),cy+Math.sin(a)*R,cz+Math.cos(a)*R],'x',[[0.01,0],[0.009,A(0.012)],[0.001,A(0.014)]],6,hc,hm,{ref:()=>[cx,cy+Math.sin(a)*R,cz+Math.cos(a)*R]});}
    mLathe(M,C,'x',[[hubR*0.62,A(tw*0.25)],[hubR*0.6,A(tw*0.4)],[hubR*0.5,A(tw*0.5)],[hubR*0.3,A(tw*0.58)],[0.001,A(tw*0.6)]],lo?8:16,hc,hm,{ref});}
  else if(style==='disc'){const dc=o.discC||X.K.discCol||'#2a2b2e';
    mLathe(M,C,'x',[[rr-0.006,A(tw*0.34)],[rr*0.85,A(tw*0.3)],[rr*0.7,A(tw*0.34)],[rr*0.55,A(tw*0.38)]],seg,dc,'paint',{ref:()=>[cx-side,cy,cz]});
    // колпак: хромовый купол и кольцо
    mLathe(M,C,'x',[[rr*0.98,A(tw*0.36)],[rr*0.9,A(tw*0.4)],[rr*0.84,A(tw*0.39)]],seg,'#dfe2e6','chrome',{ref:()=>[cx-side,cy,cz]});
    mLathe(M,C,'x',[[rr*0.6,A(tw*0.37)],[rr*0.55,A(tw*0.43)],[rr*0.42,A(tw*0.5)],[rr*0.22,A(tw*0.56)],[0.001,A(tw*0.58)]],seg,'#dfe2e6','chrome',{ref:()=>[cx-side,cy,cz]});}
  else if(style==='alloy'){const fc=rimC;
    mLathe(M,C,'x',[[rr-0.006,A(tw*0.36)],[rr*0.92,A(tw*0.28)],[hubR*1.5,A(tw*0.2)],[hubR,A(tw*0.24)]],seg,'#3a3c40','metal',{ref:()=>[cx-side,cy,cz]});
    const nsp=lo?5:5;for(let k=0;k<nsp;k++){const a=k/nsp*Math.PI*2,ca=Math.cos(a),sa=Math.sin(a);
      mTube(M,[[cx+A(tw*0.3),cy+sa*hubR*1.1,cz+ca*hubR*1.1],[cx+A(tw*0.34),cy+sa*rr*0.6,cz+ca*rr*0.6],[cx+A(tw*0.37),cy+sa*(rr-0.01),cz+ca*(rr-0.01)]],[0.03,0.036,0.042],lo?3:6,fc,'chrome');}
    mLathe(M,C,'x',[[hubR*1.25,A(tw*0.28)],[hubR*1.2,A(tw*0.36)],[hubR*0.6,A(tw*0.4)],[0.001,A(tw*0.41)]],lo?8:16,fc,'chrome',{ref});
    if(!lo)for(let k=0;k<4;k++){const a=k/4*Math.PI*2+0.4;mLathe(M,[cx+A(tw*0.4),cy+Math.sin(a)*hubR*0.85,cz+Math.cos(a)*hubR*0.85],'x',[[0.012,0],[0.012,A(0.014)],[0.006,A(0.02)],[0.001,A(0.021)]],6,'#d0d3d7','chrome',{ref:()=>[cx,cy+Math.sin(a)*hubR*0.85,cz+Math.cos(a)*hubR*0.85]});}}
  MTAG.w=0;if(!lo&&y>=1910)b81Tread(M,M.wheels[M.wheels.length-1],{tw,wi:M.wheels.length});}

// Фара: хромовый ободок с бортиком, рассеиватель с кольцами-«френелями» и колпачком лампы; горит в темноте (l = 2)
function b81Lamp(M,p,n,r,o){o=o||{};const seg=!MLOD?8:B81.hd?28:18,rim=o.rim||'#d3d7dc',rimM=o.rimM||'chrome',L=o.l===undefined?2:o.l;
  b81Rev(M,p,n,[[r*1.2,-0.012],[r*1.22,0.004],[r*1.16,0.016],[r*1.06,0.024],[r*1.0,0.024]],seg,rim,rimM);
  MTAG.l=L;b81Rev(M,p,n,[[r,0.022],[r*0.8,0.03],[r*0.45,0.036],[0.001,0.038]],seg,o.lens||'#eef0ea','lens');
  if(MLOD){const N=b81nrm(n);[0.32,0.58,0.82].forEach(k=>b81Rev(M,p,N,[[r*k,0.038-0.012*k*k],[r*k+0.003,0.0395-0.012*k*k]],seg,o.ring||'#d9dcd4','lens'));
    b81Rev(M,b81add(p,N,0.039),N,[[r*0.12,0],[r*0.09,0.006],[0.001,0.008]],8,'#f6f3e8','lens');}
  MTAG.l=0;}

// Хромовые (или резиновые) рамки стёкол по краям «теплицы»: пояс, стойки, водосток, рамка лобового и заднего стекла
function b81Frames(M,Hs,H,o){if(!MLOD)return;o=o||{};const col=o.col||'#d6dadf',mat=o.mat||'chrome',r=o.r||0.008,n=B81.hd?28:16,lift=0.004;
  const P=(z,u,sd)=>{const [p,nm]=Hs.at(z,u,sd);return b81add(p,nm,lift);};const line=(f)=>{const pts=[];for(let k=0;k<=n;k++)pts.push(f(k/n));mTube(M,pts,r,4,col,mat);};
  [-1,1].forEach(sd=>{line(t=>P(H.zRb+0.06+(H.zWb-0.06-H.zRb-0.06)*t,0.06,sd));                       // пояс
    line(t=>P(H.zWt-0.02+(H.zRt+0.02-H.zWt+0.02)*t,(H.uS||0.56)-0.01,sd));                               // водосток
    line(t=>P(H.zWb-0.03+(H.zWt+0.03-H.zWb+0.03)*t,0.465,sd));                                         // передняя стойка
    if(H.rear==='notch')line(t=>P(H.zRb+0.1+(H.zRt-0.05-H.zRb-0.1)*t,0.6,sd));});
  line(t=>{const u=1-0.53*Math.abs(t*2-1),sd=t<0.5?1:-1;return P(H.zWb-0.03,u,sd);});                 // низ лобового
  line(t=>{const u=1-0.53*Math.abs(t*2-1),sd=t<0.5?1:-1;return P(H.zWt+0.03,u,sd);});}               // верх лобового

// Мелочи салона: тоннель и рычаг передач, педали, зеркало заднего вида, козырьки, стрелки приборов
function b81Inside(M,o){if(!MLOD)return;const {x,fy,zDash,yDash,zHead,yHead,dark}=o,c=dark||'#1c1c1e';
  if(!o.mini){mRBox(M,-0.12,fy,zDash-0.75,0.12,fy+0.14,zDash-0.02,0.04,c,'cloth');
  mTube(M,[[0,fy+0.14,zDash-0.35],[0,fy+0.38,zDash-0.42]],0.008,4,'#9a9da2','chrome');mSphere(M,0,fy+0.4,zDash-0.43,0.022,'#141414','paint');
  [-0.1,0,0.1].forEach((dx,i)=>mRBox(M,x+dx-0.03,fy+0.06,zDash-0.08,x+dx+0.03,fy+0.12,zDash-0.06,0.005,i===2?'#2a2a2a':'#3a3a3a','paint'));}
  if(zHead!==undefined){mRBox(M,-0.09,yHead-0.06,zHead-0.03,0.09,yHead-0.015,zHead-0.01,0.008,'#1a1a1a','paint');
    [-1,1].forEach(sd=>mRBox(M,(sd*0.38-0.18)*(o.vk||1),yHead-0.02,zHead-0.2,(sd*0.38+0.18)*(o.vk||1),yHead-0.008,zHead-0.03,0.006,o.visor||'#cfc8b8','cloth'));}}
// стрелка прибора: тонкая планка на циферблате (центр c, нормаль n — к водителю)
function b81Needle(M,c,n,r,a){const N=b81nrm(n),u=b81nrm(b81crs([0,1,0],N)),v=b81crs(N,u),d=[u[0]*Math.cos(a)+v[0]*Math.sin(a),u[1]*Math.cos(a)+v[1]*Math.sin(a),u[2]*Math.cos(a)+v[2]*Math.sin(a)],s=b81crs(N,d),w=0.0025,p0=b81add(c,N,0.004),p1=b81add(p0,d,r*0.85);
  mFace(M,[b81add(p0,s,-w),b81add(p0,s,w),b81add(p1,s,w*0.3),b81add(p1,s,-w*0.3)],'#c2361f','paint',b81add(c,N,-1));}

// Кромка колёсной арки: валик по краю выреза (в цвет кузова — отбортовка, чёрный — расширитель арки)
function b81ArchLip(M,Sh,arch,col,r,o){if(!MLOD)return;o=o||{};const [wz,wy,R]=arch,n=B81.hd?28:16;[-1,1].forEach(sd=>{const P=[];
  for(let k=0;k<=n;k++){const a=(o.a0||0.04)+((Math.PI-(o.a1||0.04))-(o.a0||0.04))*k/n,z=wz+Math.cos(a)*R,y=wy+Math.sin(a)*R;const x=Sh.secX(z,Math.max(y,Sh.ys(z)+0.01));P.push([sd*(x+(o.out||0.006)),y,z]);}
  mTube(M,P,r,o.seg||5,col,o.mat||'paint');});}
// Сиденье с прострочкой: подушка и спинка — валики поперёк (диван 1950-х, ковш 1970-х)
function b81Pleats(M,x0,x1,y,z0,z1,n,col){if(!MLOD)return;for(let k=1;k<n;k++){const z=z0+(z1-z0)*k/n;mTube(M,[[x0,y,z],[x1,y,z]],0.006,4,col,'leather');}}

/* ---------- приборы и панели по эпохе (слово автора: «убогая приборная панель… повторить как у реальных моделей») ---------- */
// Прибор: хромовый ободок, тёмная шкала, белые риски, цифровой ряд точками, стрелка; c — центр, n — к водителю
function b81Gauge(M,c,n,r,o){o=o||{};const N=b81nrm(n),u=b81nrm(b81crs([0,1,0],N)),v=b81crs(N,u),seg=!MLOD?8:B81.hd?28:18,P=(a,rr,d)=>[c[0]+(u[0]*Math.cos(a)+v[0]*Math.sin(a))*rr+N[0]*d,c[1]+(u[1]*Math.cos(a)+v[1]*Math.sin(a))*rr+N[1]*d,c[2]+(u[2]*Math.cos(a)+v[2]*Math.sin(a))*rr+N[2]*d];
  b81Rev(M,c,N,[[r*1.18,-0.006],[r*1.2,0.004],[r*1.1,0.01],[r*1.02,0.008]],seg,o.rim||'#d3d7dc',o.rimM||'chrome');
  b81Rev(M,c,N,[[r*1.02,0.002],[0.001,0.002]],seg,o.face||'#121214','paint');
  if(!MLOD)return;const nt=o.ticks||(r>0.04?24:12),a0=-Math.PI*1.25,a1=Math.PI*0.25;
  for(let k=0;k<=nt;k++){const a=a0+(a1-a0)*k/nt,big=k%3===0,r0=r*(big?0.72:0.8),r1=r*0.92,w=big?0.0022:0.0012,d=0.0035,p0=P(a,r0,d),p1=P(a,r1,d),s=[u[0]*-Math.sin(a)+v[0]*Math.cos(a),u[1]*-Math.sin(a)+v[1]*Math.cos(a),u[2]*-Math.sin(a)+v[2]*Math.cos(a)];
    mFace(M,[b81add(p0,s,-w),b81add(p0,s,w),b81add(p1,s,w),b81add(p1,s,-w)],o.tick||'#e9e6dc','paint',b81add(c,N,-1));}
  const a=a0+(a1-a0)*(o.val===undefined?0.3:o.val);b81Needle(M,b81add(c,N,0.002),N,r,a);
  b81Rev(M,b81add(c,N,0.006),N,[[r*0.12,0],[r*0.08,0.004],[0.001,0.005]],8,'#1a1a1a','paint');
  // стекло прибора
  b81Rev(M,b81add(c,N,0.009),N,[[r*1.02,0],[0.001,0.002]],seg,'#6b7a82','glass');}

// Панель 1950-х: металл в цвет кузова, мягкий валик сверху, хромовая полоса во всю ширину, щиток приборов под козырьком
// (спидометр и четыре малых прибора), радио с решёткой и ручками, часы, перчаточный ящик с замком, кнопки света и подсоса,
// руль с двумя спицами и сигнальным кольцом, подрулевые рычаги поворотов и передач, педали
// 0.82: полка между панелью и лобовым стеклом — раньше там зияла чёрная щель моторного щита
function b81Cowl(M,Sh,zd,yd,zw,hw,c){const n=6,G=[[],[]];for(let k=0;k<=n;k++){const x=-hw+2*hw*k/n;G[0].push([x,yd,zd]);G[1].push([Math.max(-hw,Math.min(hw,x)),Math.max(yd,Sh.topY(x,zw)-0.002),zw]);}b81Grid(M,G,()=>({c:c||'#1b1b1d',m:'matte',two:true}),()=>[0,yd-1,zd]);}
function b81Dash50(M,X,o){const {x,zf,ytop,ybot,hw,col,trim}=o,hi=MLOD===1,face=zf,N=[0,0.12,-1];
  // корпус панели: лицевая сторона чуть наклонена, сверху валик
  mRBox(M,-hw,ybot,face,hw,ytop-0.04,face+0.28,0.03,col,'paint');mTube(M,[[-hw,ytop-0.045,face+0.01],[hw,ytop-0.045,face+0.01]],0.045,hi?10:4,trim||'#3a2c24','leather');
  if(!hi)return;mTube(M,[[-hw+0.02,ytop-0.12,face-0.004],[hw-0.02,ytop-0.12,face-0.004]],0.009,4,'#dfe2e6','chrome');
  // щиток перед водителем: козырёк и приборы
  const cy=ytop-0.2,cz=face-0.008;mRBox(M,x-0.2,cy-0.09,cz-0.01,x+0.2,cy+0.1,cz+0.02,0.03,'#d6d9dd','chrome');mRBox(M,x-0.19,cy+0.07,cz-0.06,x+0.19,cy+0.1,cz+0.02,0.02,col,'paint');
  b81Gauge(M,[x,cy,cz-0.012],N,0.07,{val:0.35});[-0.15,-0.105,0.105,0.15].forEach((dx,i)=>b81Gauge(M,[x+dx,cy-(i===1||i===2?0.05:0.0),cz-0.012],N,0.028,{val:0.2+i*0.15,ticks:8}));
  // радио: решётка динамика, шкала, две ручки, кнопки
  const rx=0.02,ry=ytop-0.22;mRBox(M,rx-0.15,ry-0.07,face-0.012,rx+0.15,ry+0.07,face+0.01,0.012,'#cfd3d8','chrome');
  for(let k=0;k<7;k++)mTube(M,[[rx-0.13,ry-0.05+k*0.0166,face-0.016],[rx+0.13,ry-0.05+k*0.0166,face-0.016]],0.003,3,'#8a8e94','chrome');
  mRBox(M,rx-0.1,ry+0.03,face-0.018,rx+0.1,ry+0.06,face-0.012,0.004,'#e8dfc8','paint');
  [-1,1].forEach(sd=>mLathe(M,[rx+sd*0.12,ry+0.045,face-0.012],'z',[[0.016,0],[0.016,-0.02],[0.008,-0.026],[0.001,-0.027]],10,'#e7e2d6','paint'));
  for(let k=0;k<5;k++)mRBox(M,rx-0.07+k*0.035-0.012,ry-0.095,face-0.03,rx-0.07+k*0.035+0.012,ry-0.075,face-0.008,0.003,'#e9e4d8','paint');
  // часы и перчаточный ящик со стороны пассажира
  b81Gauge(M,[-x,ytop-0.2,face-0.012],N,0.045,{val:0.6,ticks:12,face:'#efe9da',tick:'#2a2a2a'});
  b81Rib(M,t=>[[-x-0.18+0.36*t,ybot+0.06,face-0.004],[0,0,-1]],0,1,4,0.006,0.001,'#1a1a1a','matte');b81Rib(M,t=>[[-x-0.18+0.36*t,ybot+0.2,face-0.004],[0,0,-1]],0,1,4,0.006,0.001,'#1a1a1a','matte');
  mLathe(M,[-x,ybot+0.17,face-0.006],'z',[[0.012,0],[0.012,-0.008],[0.001,-0.01]],8,'#dfe2e6','chrome');
  // кнопки света, подсоса, дворников и замок зажигания под щитком
  [-0.12,-0.06,0.06,0.12].forEach(dx=>mLathe(M,[x+dx,ybot+0.05,face-0.004],'z',[[0.011,0],[0.011,-0.018],[0.001,-0.02]],8,'#ebe5d8','paint'));
  mLathe(M,[x+0.17,ybot+0.08,face-0.004],'z',[[0.014,0],[0.014,-0.006],[0.001,-0.007]],8,'#dfe2e6','chrome');}

// Панель 1970-х: чёрная, с козырьком над щитком (тахометр и спидометр, четыре малых прибора), центральная консоль с приборами,
// радио с кассетой, рядом выключателей, дефлекторами; рычаг передач с кулисой
function b81Dash70(M,X,o){const {x,zf,ytop,ybot,hw,fy}=o,hi=MLOD===1,dk=o.col||'#141416',N=[0,0.25,-1];
  mRBox(M,-hw,ybot,zf,hw,ytop-0.02,zf+0.26,0.04,dk,'leather');mTube(M,[[-hw,ytop-0.03,zf+0.02],[hw,ytop-0.03,zf+0.02]],0.035,hi?10:4,dk,'leather');
  if(!hi)return;
  // щиток: козырёк-«бинокль» и шесть приборов
  const cy=ytop-0.06,cz=zf-0.02;mRBox(M,x-0.2,cy-0.08,cz-0.04,x+0.2,cy+0.06,cz+0.02,0.035,dk,'leather');
  [-1,1].forEach(sd=>b81Gauge(M,[x+sd*0.075,cy-0.01,cz-0.042],N,0.058,{val:sd>0?0.4:0.3}));
  [-0.17,0.17].forEach(dx=>[0.025,-0.035].forEach(dy=>b81Gauge(M,[x+dx,cy+dy,cz-0.03],N,0.022,{val:0.5,ticks:6})));
  // дефлекторы по краям и в центре
  [-hw+0.1,0,hw-0.1].forEach(xx=>{mRBox(M,xx-0.05,ytop-0.1,zf-0.012,xx+0.05,ytop-0.05,zf+0.01,0.008,'#232326','matte');for(let k=0;k<4;k++)mTube(M,[[xx-0.045,ytop-0.092+k*0.012,zf-0.014],[xx+0.045,ytop-0.092+k*0.012,zf-0.014]],0.0025,3,'#4a4a4e','metal');});
  // консоль: три прибора, радио с кассетой, ряд выключателей; рычаг передач с хромовой кулисой
  const cx0=0,top=ybot+0.02;mRBox(M,-0.13,fy,zf-0.45,0.13,top,zf+0.02,0.04,dk,'leather');
  [-0.07,0,0.07].forEach((dx,i)=>b81Gauge(M,[cx0+dx,top-0.05,zf-0.006],[0,0.1,-1],0.022,{val:0.3+i*0.2,ticks:6,rim:'#2a2a2c',rimM:'paint'}));
  mRBox(M,-0.09,top-0.16,zf-0.012,0.09,top-0.1,zf+0.005,0.006,'#1e1e20','paint');mRBox(M,-0.05,top-0.14,zf-0.016,0.05,top-0.125,zf-0.01,0.002,'#3a3a3e','paint');
  [-1,1].forEach(sd=>mLathe(M,[sd*0.075,top-0.13,zf-0.012],'z',[[0.01,0],[0.01,-0.014],[0.001,-0.016]],8,'#9a9da2','chrome'));
  for(let k=0;k<6;k++){const tx=-0.075+k*0.03;mLathe(M,[tx,top-0.19,zf-0.004],'z',[[0.007,0],[0.007,-0.006],[0.001,-0.007]],8,'#cfd3d8','chrome');mTube(M,[[tx,top-0.19,zf-0.01],[tx,top-0.18,zf-0.03]],0.0025,4,'#d9dcde','chrome');}
  const gz=zf-0.3;mRBox(M,-0.05,fy+0.13,gz-0.08,0.05,fy+0.135,gz+0.06,0.004,'#cfd3d8','chrome');
  mTube(M,[[0,fy+0.135,gz],[0,fy+0.3,gz-0.03]],0.008,6,'#cfd3d8','chrome');mSphere(M,0,fy+0.31,gz-0.03,0.022,dk,'paint');}

// Подрулевые рычаги (повороты, свет; у 1950-х — и передачи) и педали
function b81Column(M,o){if(!MLOD)return;const {x,y,z,era,fy,zp}=o,ch=era<1965?'#dfe2e6':'#1a1a1c',cm=era<1965?'chrome':'paint';
  [-1,1].forEach(sd=>mTube(M,[[x,y,z+0.05],[x+sd*0.12,y+0.02,z+0.03]],0.006,4,ch,cm));if(era<1965)mTube(M,[[x,y+0.02,z+0.05],[x+0.13,y+0.06,z+0.02]],0.007,4,'#dfe2e6','chrome');
  [-0.12,0,0.1].forEach((dx,i)=>{const px=x+dx,ph=i===2?0.16:0.12;mTube(M,[[px,fy+ph+0.12,zp+0.08],[px,fy+ph,zp]],0.008,4,'#2a2a2c','metal');mRBox(M,px-(i===2?0.025:0.035),fy+ph-0.03,zp-0.015,px+(i===2?0.025:0.035),fy+ph+0.03,zp+0.005,0.006,'#1a1a1a','tyre');});}
// Руль 1950-х: тонкий обод, две спицы, хромовое сигнальное кольцо; 1970-х: кожаный обод, три спицы, накладка
function b81Steer(M,x,y,z,r,tilt,era){const hi=MLOD===1,seg=hi?(B81.hd?32:20):10,P=(a,rr)=>[x+Math.cos(a)*rr,y+Math.sin(a)*rr*Math.cos(tilt),z-Math.sin(a)*rr*Math.sin(tilt)],ring=(rr,t,c,m)=>{const pts=[];for(let k=0;k<=seg;k++)pts.push(P(k/seg*Math.PI*2,rr));mTube(M,pts,t,hi?6:3,c,m);};
  const old=era<1965;ring(r,old?0.011:0.017,old?'#e9e3d3':'#1a1716',old?'paint':'leather');
  (old?[Math.PI*0.1,Math.PI*0.9]:[-Math.PI/2,Math.PI*0.05,Math.PI*0.95]).forEach(a=>mTube(M,[[x,y,z],P(a,r)],old?0.007:0.012,4,old?'#e9e3d3':'#9a9da2',old?'paint':'metal'));
  if(old&&hi)ring(r*0.62,0.004,'#dfe2e6','chrome');
  mLathe(M,[x,y,z],'z',[[r*(old?0.18:0.24),0],[r*(old?0.16:0.22),-0.02],[0.001,-0.028]],hi?14:6,old?'#dfe2e6':'#1a1a1c',old?'chrome':'leather');
  mTube(M,[[x,y,z],[x,y-0.5*Math.sin(tilt),z+0.5*Math.cos(tilt)]],0.022,hi?8:4,'#1e1e20','paint');}

// Фара 1950-х в «брови» крыла: выпуклое гнездо в цвет кузова, хромовый козырёк над стеклом, глубокий ободок
function b81Head50(M,p,n,col,r){const N=b81nrm(n),seg=!MLOD?8:B81.hd?28:18;
  b81Rev(M,b81add(p,N,-0.012),N,[[r*1.3,0],[r*1.36,0.03],[r*1.3,0.065],[r*1.18,0.08]],seg,col,'paint');
  b81Lamp(M,b81add(p,N,0.07),N,r);
  if(MLOD){const u=b81nrm(b81crs([0,1,0],N)),v=b81crs(N,u),P=[];for(let k=0;k<=12;k++){const a=Math.PI*(0.08+0.84*k/12);P.push(b81add(b81add(b81add(p,N,0.095),u,Math.cos(a)*r*1.22),v,Math.sin(a)*r*1.22));}
    mTube(M,P,0.012,5,'#dfe2e6','chrome');}}

/* ---------- 0.81 · 3D (81.6): щиток машин 1895–1919 — доска с катушками зажигания, капельной маслёнкой и латунными приборами ---------- */
// z — задняя грань щитка (смотрит к водителю, −z), y0…y1 — низ и верх доски, w — полуширина, sx — место водителя, y — год
function b81Dash10(M,o){if(!MLOD)return;const {z,y0,y1,w,sx}=o,y=o.y||1905,brass='#c9a24a',bM='metal',zf=z-0.006,n=[0,0,-1],B=(x0,yy0,x1,yy1,d,c,m)=>mRBox(M,x0,yy0,zf-d,x1,yy1,zf,0.008,c,m);
  // доска: лакированное дерево (до 1912 года) или окрашенный металл
  B(-w,y0,w,y1,0.012,y<1912?'#6a4426':'#1d1d20',y<1912?'wood':'paint');
  // катушки зажигания (у «Форда Т» — до 1914 года): деревянный ящик с латунными пластинами и ключом
  if(y<1915){const cx=sx>0?-0.04:0.04,yt=y1-0.03;B(cx-0.13,yt-0.13,cx+0.13,yt,0.09,'#4a2e18','wood');
    for(let k=0;k<4;k++){const xx=cx-0.1+k*0.066;mRBox(M,xx-0.024,yt-0.1,zf-0.098,xx+0.024,yt-0.02,zf-0.088,0.004,'#2a1c10','wood');mSphere(M,xx,yt-0.035,zf-0.1,0.008,brass,bM);}
    mLathe(M,[cx+0.1,yt-0.115,zf-0.09],'z',[[0.014,0],[0.012,-0.02],[0.006,-0.03],[0.001,-0.032]],8,brass,bM);}
  // капельная маслёнка: латунный корпус и смотровые стёкла — по трубке на каждый цилиндр (до 1916 года)
  if(y<1916){const ox=sx>0?0.16:-0.16,oy=(y0+y1)/2;B(ox-0.07,oy-0.045,ox+0.07,oy+0.05,0.04,brass,bM);
    for(let k=0;k<4;k++){const xx=ox-0.048+k*0.032;mRBox(M,xx-0.008,oy-0.03,zf-0.046,xx+0.008,oy+0.03,zf-0.04,0.003,'#cfe0e6','glass');}
    mLathe(M,[ox,oy+0.05,zf-0.02],'y',[[0.03,0],[0.03,0.03],[0.02,0.04],[0.001,0.045]],10,brass,bM);}
  // приборы: спидометр перед водителем (с 1906 года), часы (с 1910), амперметр и давление масла (с 1914)
  const gy=y1-0.09;const G=(x,yy,r,val,t)=>b81Gauge(M,[x,yy,zf-0.012],n,r,{val,ticks:t,rim:brass,rimM:bM,face:'#efe8d6',tick:'#1a1a1a'});
  if(y>=1906)G(sx,gy-(y<1915?0.07:0),0.05,0.3,10);
  if(y>=1910)G(sx>0?sx-0.16:sx+0.16,gy,0.036,0.6,12);
  if(y>=1914){G(0,gy-0.02,0.03,0.5,5);G(sx>0?-0.2:0.2,gy-0.02,0.03,0.4,5);}
  // ручной насос давления в баке (до 1914 года) — латунный цилиндр с ручкой
  if(y<1914&&y>=1904){const px=sx>0?w-0.08:-w+0.08;mLathe(M,[px,y0+0.06,zf-0.03],'y',[[0.02,0],[0.02,0.16],[0.012,0.17]],8,brass,bM);mRBox(M,px-0.035,y0+0.24,zf-0.04,px+0.035,y0+0.255,zf-0.02,0.004,'#2a1c10','wood');}}

/* ---------- 0.82 (82.21): фара — в передней кромке, а не на капоте и не на боку ----------
   Слово автора: «Фары на боках и чёрт знает где». Место фары бралось по высоте и ширине: если кромка носа ниже — точка уезжала назад на
   капот, если фара шире носа — заворачивала на бок крыла. b81Front спускает и сдвигает её внутрь, пока поверхность не смотрит вперёд;
   b81RX — то же для прямоугольной фары шириной ±w; b81Fwd — ось линзы: вперёд, с малым разворотом по крылу. */
function b81Front(Sh,x,y,o){o=o||{};const sd=x<0?-1:1,nx=o.nx||0.58,ny=o.ny||0.55;let ax=Math.abs(x),q=Sh.end(sd*ax,y,true);const zn=Sh.end(0,Math.max(0.3,y-0.15),true)[0][2];
  for(let k=0;k<60;k++){const n=q[1];if((Math.abs(n[0])>nx||zn-q[0][2]>0.7)&&ax>0.12)ax-=0.015;else if(n[1]>ny)y-=0.012;else break;q=Sh.end(sd*ax,y,true);}return [q[0],q[1],sd*ax,y];}
function b81RX(Sh,x,w,y,nx){let ax=Math.abs(x);const z0=Sh.end(0.02,y,true)[0][2];for(let k=0;k<40&&ax>w+0.05;k++){const q=Sh.end(ax+w,y,true);if(Math.abs(q[1][0])<=(nx||0.66)&&z0-q[0][2]<0.4)break;ax-=0.012;}return ax;}
function b81RY(Sh,x,y,h,ny){for(let k=0;k<30;k++){if(Sh.end(x,y+(h||0),true)[1][1]<=(ny||0.6))break;y-=0.012;}return y;}
const b81Fwd=n=>b81nrm([n[0]*0.35,Math.max(-0.12,Math.min(0.2,n[1]*0.35)),1]);
