/* ===== 0.81 · 3D (81.28 п.7): армейские и полноприводные машины 1940–1985 — штабной b26, армейский вездеход b36, вездеход b37 («jeep40») =====
   Три облика своего времени, без копии конкретной модели и без эмблем:
   • армейский вездеход (b36): плоские борта с вырезами вместо дверей, узкий капот и плоские крылья-полки, решётка из вертикальных прорезей
     с фарами в её плоскости, складное ветровое стекло, брезентовый верх (сложен на корме), запаска и канистра сзади, буксирные крюки,
     раздатка и три рычага, передний мост с карданами; с 1965 года — стальные полудвери, пластиковые расширители арок, дуга безопасности;
   • штабной автомобиль (b26): крупнее, четыре двери, решётка с горизонтальными брусьями, фары на выпуклых крыльях, подножки, тент
     с окнами на стойках (брезент до 1960-х, позже — стальная крыша), антенна связи, водитель — в форме страны;
   • гражданский вездеход (b37): плоские панели, сетка решётки между фарами, кабина-«шапка» с окнами и открытый кузов сзади, запаска
     на капоте (до 1965 года) или на задней стенке; с 1970 года — квадратнее, пластиковые бамперы и поворотники.
   Салон: металлическая панель с приборами, рычаги раздатки на тоннеле, сиденья-ковши, руль, водитель; вид «За рулём» — изнутри. */

B81_PICK.push(S=>{if(!S||S.style!=='tourer'||!(S.y>=1940))return '';const k=j40Kind(S);return k?'jeep40':'';});
function j40Kind(S){let k='';try{const bd=typeof BODIES!=='undefined'?BODIES.find(q=>q.id===S.b):null;k=bd?bodyKind(bd):'';}catch(e){errQuiet(e);}
  return k==='staff'||k==='jeep'||k==='offroad'?k:'';}

/* ---------- крыша-тент или стальная крыша со стойками и окнами ---------- */
// o: zA (передний край), zE (задний), yB (низ окон), yR (низ крыши), W (полуширина у пояса), posts — z стоек, panes — [[za,zb]], canvas, roofC, postC, rear — стекло сзади
function j40Cab(X,o){const {M,K,hi}=X,W=o.W,Wt=W-o.tum,pm=o.canvas?'cloth':'paint',n=hi?3:1,gl=K.glass;
  const zs=[o.zA+0.12,o.zA+0.03,(o.zA+o.zE)/2,o.zE+0.05,o.zE-0.01];
  const secs=zs.map((z,k)=>({z,p:rsec(W+0.025,Wt+0.04,o.yR,o.yR+(o.canvas?0.05:0.07),0.015,o.rr||0.04,n,'o')}));
  if(hi){mLoft2(M,secs,o.roofC,pm,{wrap:true});mCap(M,secs[0],o.roofC,pm,1);mCap(M,secs[secs.length-1],o.roofC,pm,-1);}else mBox(M,-W-0.02,o.yR,o.zE,W+0.02,o.yR+0.06,o.zA+0.1,o.roofC,pm);
  [-1,1].forEach(sd=>{
    o.posts.forEach(z=>mTube(M,[[sd*W,o.yB,z],[sd*Wt,o.yR,z]],o.canvas?0.02:0.018,hi?5:3,o.postC,pm));
    mTube(M,[[sd*W,o.yB,o.zA],[sd*W,o.yB,o.zE]],0.013,hi?5:3,o.postC,pm);
    (o.panes||[]).forEach(([za,zb])=>{const xa=sd*(W-0.004),xb=sd*(Wt-0.004);
      mFace(M,[[xa,o.yB+0.02,za+0.02],[xa,o.yB+0.02,zb-0.02],[xb,o.yR-0.01,zb-0.02],[xb,o.yR-0.01,za+0.02]],gl,'glass',[0,(o.yB+o.yR)/2,(za+zb)/2],true);
      if(hi&&!o.canvas)mTube(M,[[xa,o.yB+0.02,za+0.02],[xa,o.yB+0.02,zb-0.02],[xb,o.yR-0.01,zb-0.02],[xb,o.yR-0.01,za+0.02],[xa,o.yB+0.02,za+0.02]],0.006,4,'#c9ccd0','chrome');});});
  if(o.rear){const wr=Wt-0.05,yA=o.yB+0.14;mFace(M,[[-wr,yA,o.zE+0.004],[wr,yA,o.zE+0.004],[wr-0.03,o.yR-0.03,o.zE+0.004],[-wr+0.03,o.yR-0.03,o.zE+0.004]],gl,'glass',[0,(yA+o.yR)/2,o.zE+1],true);
    if(hi)mTube(M,[[-wr,yA,o.zE+0.004],[wr,yA,o.zE+0.004],[wr-0.03,o.yR-0.03,o.zE+0.004],[-wr+0.03,o.yR-0.03,o.zE+0.004],[-wr,yA,o.zE+0.004]],0.008,4,o.postC,pm);
    // стенка под задним окном
    mFace(M,[[-W,o.yB,o.zE],[W,o.yB,o.zE],[wr,yA,o.zE],[-wr,yA,o.zE]],o.canvas?o.roofC:o.col,pm,[0,o.yB,o.zE+1]);}}

/* ---------- облик ---------- */
B81_KINDS.jeep40=X=>{const {M,S,K,hi,y}=X,col=S.color||'#4a5236',kd=j40Kind(S),staff=kd==='staff',civil=kd==='offroad',army=kd==='jeep';
  const pw=kd==='staff'&&y>=1950,late=y>=1970,mod=y>=1965,chrome='#d3d7dc',blk='#17181a',rub='#1c1c1e',dkc=shade(col,-0.35);
  const canv=army?'#7d7a58':staff?'#85805a':'#d2cbb4',wc=staff?(late?'#2a2e24':'#4a4c3a'):army?'#4a4c3a':'#3a4a6a';
  X.setWt('disc');
  // размеры: штабной крупнее; армейский и гражданский — на коротком шасси
  const C=pw?{wb:2.9,tF:0.69,r:0.35,z0:-2.0,z1:1.78,zC:1.0,hwC:0.8,hwH:0.8,yHm:0.98,yHt:1.04,yR:0.98,fy:0.52}
    :staff?{wb:2.9,tF:0.69,r:0.35,z0:-2.0,z1:1.78,zC:0.55,hwC:0.64,hwH:0.5,yHm:0.95,yHt:1.1,yR:0.98,fy:0.52}
    :{wb:2.02,tF:0.625,r:0.37,z0:-1.55,z1:1.52,zC:civil?0.4:0.34,hwC:0.67,hwH:civil?0.53:0.43,yHm:civil?0.88:0.86,yHt:civil?1.0:0.98,yR:civil?0.92:0.9,fy:0.5};
  const {wb,tF,r,z0,z1,zC,hwC,hwH,fy}=C,zF=wb/2,zR=-wb/2,tw=0.17,yHm=C.yHm,yHt=C.yHt;
  const notch=army&&!mod;   // вырез вместо двери
  const zb0=staff?-0.0:-0.62;
  // ----- корпус: сечения вдоль машины -----
  const hwP=[[z0,0],[z0+0.004,0.42],[z0+0.02,0.6],[z0+0.07,hwC-0.02],[z0+0.2,hwC],[zC-0.03,hwC],[zC+0.05,hwH+0.02],[zC+0.2,hwH],[z1-0.014,hwH],[z1,hwH-0.1]];
  const ymP=pw?[[z0,C.yR],[z1,C.yR]]:staff?[[z0,C.yR],[zC-0.02,C.yR],[zC+0.05,yHm-0.02],[zC+0.25,yHm],[z1,yHm]]
    :notch?[[z0,0.9],[zb0,0.9],[zb0+0.1,0.78],[zC-0.14,0.78],[zC-0.06,0.86],[zC+0.02,yHm-0.01],[zC+0.14,yHm],[z1,yHm]]
    :[[z0,C.yR],[zC-0.02,C.yR],[zC+0.05,yHm-0.02],[zC+0.2,yHm],[z1,yHm]];
  const ytP=ymP.map(([z,v])=>[z,z<zC?v+0.035:yHt+(z>zC+0.3?-0.04*Math.min(1,(z-zC-0.3)/(z1-zC-0.3)):0)]);
  let Sh=null;
  if(hi){Sh=b81Shell(M,{z0,z1,col,n:late?7:5,tuck:0.04,sL:0.3,endK0:1.6,hw:b81Mono(hwP),ys:b81Mono([[z0,0.5],[z1,0.6]]),ym:b81Mono(ymP),yt:b81Mono(ytP),
    arches:pw?[[zF,r,r+0.08],[zR,r,r+0.08]]:staff?[[zR,r,r+0.08]]:[[zR,r,r+0.09]],cut:{z0:z0+0.05,z1:zC,s:0.5},extraZ:[zC+0.04,zC+0.1,zb0,zb0+0.1],bulk:[[zC,col,-1]],
    inner:{z0:z0+0.05,z1:zC,c:shade(col,-0.18),m:'paint'},floor:{xin:0.45}});
    // торец капота — заглушка за решёткой
    const ring=[];for(let k=0;k<=12;k++){const [x,yy]=Sh.sec(z1,k/12);ring.push([x,yy,z1]);}for(let k=11;k>=1;k--){const [x,yy]=Sh.sec(z1,k/12);ring.push([-x,yy,z1]);}mFace(M,ring,'#18191b','matte',[0,0.8,z1-1]);}
  else{ // простой уровень: коробки — капот, борта с вырезом под заднее колесо, корма, щиток
    const B=X.B,yb=0.5,hwl=hwC,ymR=ymP[0][1],ymN=notch?0.78:ymR,wz0=zR-r-0.04,wz1=zR+r+0.04;
    if(pw){B(-hwH,0.75,zC,hwH,yHt,z1,col,'paint');B(-0.45,0.55,zC,0.45,0.75,z1,col,'paint');}else B(-hwH,yb+0.08,zC,hwH,yHt,z1,col,'paint');B(-hwC,yb,zC-0.04,hwC,yHm,zC,col,'paint');B(-hwC,yb,z0,hwC,ymR,z0+0.04,col,'paint');
    mFace(M,[[-hwC+0.04,0.52,z0+0.04],[hwC-0.04,0.52,z0+0.04],[hwC-0.04,0.52,zC-0.04],[-hwC+0.04,0.52,zC-0.04]],'#2a2a22','cloth',[0,0,0]);
    [-1,1].forEach(sd=>{const x0=sd*hwl,x1=sd*(hwl-0.04),zA=notch?zb0:zC-0.0;
      B(Math.min(x0,x1),yb,z0,Math.max(x0,x1),ymR,wz0,col,'paint');B(Math.min(x0,x1),r*2+0.05,wz0,Math.max(x0,x1),ymR,wz1,col,'paint');B(Math.min(x0,x1),yb,wz1,Math.max(x0,x1),ymR,notch?zb0:zC,col,'paint');
      if(notch)B(Math.min(x0,x1),yb,zb0,Math.max(x0,x1),ymN,zC,col,'paint');});}
  // ----- шасси, полный привод: мосты, раздатка, карданы -----
  X.chassis(wb,tF*2,r,r,tw,{yf:fy,fw:0.36,zEng0:0.3,zEng1:zF-0.1});
  M.wheels.forEach((w,i)=>b81Tread(M,w,{tw:tw*1.1,wi:i+1}));
  if(hi){mLathe(M,[0.08,r,zF],'z',[[0,-0.1],[0.1,-0.08],[0.14,0],[0.1,0.1],[0,0.13]],10,K.chassis,'paint');
    mRBox(M,-0.17,fy-0.3,-0.16,0.17,fy-0.12,0.14,0.03,'#2a2b2e','metal');
    mTube(M,[[0.05,fy-0.2,0.14],[0.08,r+0.02,zF-0.14]],0.024,6,'#2a2b2e','metal');mTube(M,[[0.0,fy-0.2,-0.16],[0.0,r+0.03,zR+0.22]],0.026,6,'#2a2b2e','metal');
  }
  // ----- передний конец: решётка, фары, крылья, бампер -----
  const lampR=staff?0.095:0.085,seg=hi?18:8;
  const lamp=(lp,rr,bucket)=>{if(hi){if(bucket)b81Rev(M,lp,[0,0,1],[[rr*1.1,-0.17],[rr*1.2,-0.06],[rr*1.2,0]],seg,col,'paint');b81Lamp(M,lp,[0,0,1],rr,{});}
    else{MTAG.l=2;mFace(M,[[lp[0]-rr,lp[1]-rr,lp[2]+0.02],[lp[0]+rr,lp[1]-rr,lp[2]+0.02],[lp[0]+rr,lp[1]+rr,lp[2]+0.02],[lp[0]-rr,lp[1]+rr,lp[2]+0.02]],'#eef0ea','lens',[lp[0],lp[1],lp[2]-1]);MTAG.l=0;}};
  if(staff){
    // решётка: хромовая рама, тёмная сердцевина, горизонтальные брусья
    const gw=pw?0.52:hwH-0.06,gb=pw?0.62:0.6,gt=pw?1.0:1.06,zg=z1+0.012;
    mFace(M,[[-gw,gb,zg-0.01],[gw,gb,zg-0.01],[gw,gt,zg-0.01],[-gw,gt,zg-0.01]],'#1a1a18','matte',[0,0.8,z1-1]);
    const nb=hi?7:3;for(let k=0;k<nb;k++){const yy=gb+0.05+(gt-gb-0.1)*k/(nb-1);mTube(M,[[-gw,yy,zg+0.006],[gw,yy,zg+0.006]],0.014,hi?6:3,chrome,'chrome');}
    mTube(M,[[-gw,gb,zg],[gw,gb,zg],[gw,gt,zg],[-gw,gt,zg],[-gw,gb,zg]],0.019,hi?6:3,chrome,'chrome');
    if(hi)mTube(M,[[0,gb,zg+0.004],[0,gt,zg+0.004]],0.011,4,chrome,'chrome');
    mFace(M,[[-hwH,0.5,z1-0.1],[hwH,0.5,z1-0.1],[hwH,0.6,z1],[-hwH,0.6,z1]],col,'paint',[0,0.4,z1-1],true);
    if(pw)[-1,1].forEach(sd=>{lamp([sd*0.66,0.84,zg+0.004],0.088,false);if(hi)mTube(M,[[sd*0.56,0.84,zg+0.006],[sd*0.56,0.84,zg+0.006]],0.001,3,chrome,'chrome');});
    // крылья: выпуклые, над колёсом, спуск к подножке; подножка
    if(!pw)[-1,1].forEach(sd=>{const R=r+0.08,fa=arcPath(r,zF,R,-0.3,Math.PI*0.72,hi?12:5),e=fa[fa.length-1],yb=0.42;
      mSweep(M,sd*tF,fa.concat(bez2(e,[yb+0.12,e[1]-0.05],[yb,zF-r-0.3],hi?5:2)),0.3,0.03,col,[r,zF],{skirt:0.03});
      const ra=arcPath(r,zR,R,Math.PI*0.28,Math.PI*1.2,hi?12:5),s0=ra[0];
      mSweep(M,sd*tF,[[yb,zR+r+0.2]].concat(bez2([yb,zR+r+0.2],[s0[0]-0.02,s0[1]+0.12],s0,hi?4:2)).concat(ra.slice(1)),0.3,0.03,col,[r,zR],{skirt:0.03});
      const bx=sd*(hwC+0.12),bz0=zR+r+0.2,bz1=zF-r-0.3;
      const f=X.B(bx-0.15,yb-0.04,bz0,bx+0.15,yb,bz1,rub,'matte');
      if(hi)for(let k=1;k<9;k++){const zz=bz0+(bz1-bz0)*k/9;mBox(M,bx-0.14,yb+0.001,zz-0.008,bx+0.14,yb+0.004,zz+0.008,'#2c2c2e','matte');}
      mFace(M,[[bx-sd*0.15,yb-0.01,bz0],[bx-sd*0.15,yb-0.01,bz1],[sd*(hwC-0.02),yb+0.16,bz1],[sd*(hwC-0.02),yb+0.16,bz0]],dkc,'paint',[0,yb+1,(bz0+bz1)/2],true);
      // фара на стойке, подфарник
      const lp=[sd*0.62,0.99,zF-0.05],ln=[0,0,1];
      lamp(lp,lampR,true);
      mTube(M,[[sd*0.62,0.8,zF-0.2],[sd*0.62,0.93,zF-0.18]],0.016,4,dkc,'paint');
      if(hi)X.sideLamp(sd*0.5,0.9,zF+0.13);});
    // бампер хромовый
    X.bumper(z1+0.14,pw?0.74:0.68,0.5);if(hi)X.bumper(z0-0.12,pw?0.74:0.66,0.5);
  }else{
    // решётка: армия — вертикальные прорези в плите; гражданская — сетка в раме; фары — в плоскости решётки
    const gw=hwH-0.03,gb=civil?0.62:0.6,gt=civil?0.95:0.94,zg=z1+0.014;
    mRBox(M,-gw,gb,z1-0.012,gw,gt,zg,0.02,col,'paint');
    if(civil){const f=mFace(M,[[-gw+0.04,gb+0.04,zg+0.002],[gw-0.04,gb+0.04,zg+0.002],[gw-0.04,gt-0.04,zg+0.002],[-gw+0.04,gt-0.04,zg+0.002]],'#1a1a18','matte',[0,0.8,zg-1]);
      if(hi){f.deco=[];const nx=11,ny=5;for(let k=0;k<=nx;k++){const x=-gw+0.04+(2*gw-0.08)*k/nx;f.deco.push({a:[x,gb+0.04,zg+0.003],b:[x,gt-0.04,zg+0.003],w:0.004,c:'#8a8d92'});}
        for(let k=0;k<=ny;k++){const yy=gb+0.04+(gt-gb-0.08)*k/ny;f.deco.push({a:[-gw+0.04,yy,zg+0.003],b:[gw-0.04,yy,zg+0.003],w:0.004,c:'#8a8d92'});}}
      if(hi)mTube(M,[[-gw+0.03,gb+0.03,zg+0.004],[gw-0.03,gb+0.03,zg+0.004],[gw-0.03,gt-0.03,zg+0.004],[-gw+0.03,gt-0.03,zg+0.004],[-gw+0.03,gb+0.03,zg+0.004]],0.009,4,'#8a8d92','metal');}
    else{const ns=7,sw=0.017,yb2=gb+0.07,yt2=gt-0.07;for(let k=0;k<ns;k++){const x=-gw*0.78+gw*1.56*k/(ns-1);
        mFace(M,[[x-sw,yb2,zg+0.002],[x+sw,yb2,zg+0.002],[x+sw,yt2,zg+0.002],[x-sw,yt2,zg+0.002]],'#0f100e','matte',[x,0.8,zg-1]);}}
    // фары: подушка на крыле у решётки, фара смотрит вперёд в плоскости решётки
    [-1,1].forEach(sd=>{const lp=[sd*(hwH+0.15),civil?0.93:0.92,zg+0.01],ln=[0,0,1],rr=late?0.09:0.085;
      if(hi)mRBox(M,sd*(hwH+0.15)-rr*1.25,lp[1]-rr*1.25,z1-0.12,sd*(hwH+0.15)+rr*1.25,lp[1]+rr*1.25,zg+0.01,0.03,col,'paint');
      lamp(lp,rr,false);});
    // плоские крылья-полки с загнутым передним краем
    [-1,1].forEach(sd=>{const yT=civil?0.84:0.82,x=sd*(hwH+0.13),w=hwC-hwH+0.26-(civil?0.04:0),path=[[yT-0.12,z1+0.02],[yT-0.03,z1],[yT,z1-0.06],[yT,zF+0.4],[yT,zF-0.2],[yT,zC+0.02]];
      mSweep(M,x,path,w,0.012,col,[r,zF],{skirt:0.035});
      mFace(M,[[sd*(hwH+0.13+w/2),yT-0.02,z1-0.04],[sd*(hwH+0.13+w/2),yT-0.02,zC+0.02],[sd*(hwH+0.13+w/2),yT-0.07,zC+0.02],[sd*(hwH+0.13+w/2),yT-0.07,z1-0.04]],dkc,'paint',[0,yT-1,(z1+zC)/2],true);
      if(mod||civil){ // расширитель арки над колесом
        mSweep(M,sd*tF,arcPath(r,zF,r+0.045,0.0,Math.PI,hi?10:4),0.215,0.01,late?rub:col,[r,zF],{skirt:0.02,mat:late?'matte':'paint'});}
      // буксирные крюки и бампер
      if(hi)mTube(M,[[sd*0.36,0.46,z1+0.04],[sd*0.36,0.44,z1+0.17],[sd*0.28,0.44,z1+0.17],[sd*0.28,0.46,z1+0.04]],0.011,5,dkc,'paint');});
    if(late||civil&&y>=1962)mRBox(M,-0.75,0.4,z1+0.06,0.75,0.55,z1+0.14,0.025,rub,'matte');
    else mRBox(M,-0.74,0.44,z1+0.05,0.74,0.54,z1+0.11,0.012,mod?col:dkc,'paint');
    if(hi)[-1,1].forEach(sd=>mBox(M,sd*0.3-0.03,0.42,z1-0.02,sd*0.3+0.03,0.52,z1+0.06,'#2a2b2e','paint'));
  }
  // капот: шарнир посередине, замки-ремни; запаска на капоте у гражданской машины до 1965 года
  if(hi){b81Rib(M,t=>Sh.top(0,zC+0.16+(z1-zC-0.2)*t),0,1,8,0.016,0.004,shade(col,-0.4),'paint',{h:0.006});
    const zt=z1-0.14;[-1,1].forEach(sd=>b81Rib(M,t=>Sh.top(sd*(hwH-0.02)*(1-t*0.82)*1,zt),0,1,5,0.026,0.004,'#2a2218','leather',{h:0.008}));}
  if(staff&&!pw&&hi)[-1,1].forEach(sd=>{for(let q=0;q<6;q++){const z=zC+0.3+q*0.09;b81Patch(M,(zz,yy)=>Sh.side(zz,yy,sd),z,z+0.03,yHm-0.2,yHm-0.03,1,2,0.004,'#141414','matte');}});
  if(civil&&!late&&y<1965){const zs0=zC+0.16+(z1-zC-0.2)*0.46,ys0=yHt-0.05;
    b81Rev(M,[0,ys0,zs0],[0,1,0],hi?[[0.19,0.0],[0.2,0.055],[0.3,0.1],[0.355,0.07],[0.365,0.01]]:[[0.2,0.02],[0.3,0.1],[0.365,0.01]],hi?28:8,K.tyre||'#141416','tyre');
    if(hi)b81Rev(M,[0,ys0,zs0],[0,1,0],[[0.21,0.07],[0,0.075]],20,shade(col,-0.1),'paint');
    if(hi){[-1,1].forEach(sd=>mTube(M,[[sd*0.1,ys0,zs0-0.34],[sd*0.1,ys0+0.1,zs0-0.1]],0.01,4,'#2a2b2e','metal'));}}
  // ----- ветровое стекло, стойки -----
  const zW=zC+0.06,wW=hwC-0.07,yW0=staff?1.1:(civil?1.0:0.99),yW1=pw?1.52:staff?1.62:(civil?1.5:1.43),lean=staff?0.17:civil?0.12:0.13;
  X.windscreen(zW,wW,yW0,yW1,{lean,stays:1,split:staff});
  if(hi){mTube(M,[[wW,yW0+0.05,zW-0.01],[wW+0.02,yW0-0.04,zW+0.03]],0.011,4,K.dark,'paint');mTube(M,[[-wW,yW0+0.05,zW-0.01],[-wW-0.02,yW0-0.04,zW+0.03]],0.011,4,K.dark,'paint');
    // стеклоочиститель
    [[wW*0.3,1],[wW*0.74,1]].forEach(([x])=>mTube(M,[[x,yW0+0.03,zW-0.004],[x-0.2,yW0+0.2,zW-0.03]],0.006,3,blk,'paint'));
    if(!staff&&!civil)mRBox(M,-wW-0.02,yW1+0.0,zW-lean-0.02,wW+0.02,yW1+0.03,zW-lean+0.02,0.01,dkc,'paint');}
  // ----- салон: пол, тоннель, рычаги, панель, сиденья, руль -----
  const sx=0.27,sY=staff?0.66:0.62,sz=pw?zC-0.85:staff?-0.3:-0.4,fl=fy+0.02;
  mFace(M,[[-hwC+0.04,fl,z0+0.08],[hwC-0.04,fl,z0+0.08],[hwC-0.04,fl,zC-0.02],[-hwC+0.04,fl,zC-0.02]],'#2a2a22','cloth',[0,fl-1,0]);
  if(hi)mRBox(M,-0.14,fl,zb0-0.02+(staff?0.35:0),0.14,fl+0.1,zC-0.04,0.04,shade(col,-0.25),'paint');
  // рычаги: коробка, раздатка, включение переднего моста
  [[0.06,0.13],[0.0,0.09],[-0.06,0.12]].forEach(([dx,h],i)=>{const zl=zC-0.2-i*0.075,lx=dx*0.8;if(!hi)return;
    mTube(M,[[lx,fl+0.1,zl],[lx+0.01+0.01*i,fl+0.2+h+0.14,zl-0.07]],0.009,4,'#8a8d92','chrome');mSphere(M,lx+0.01+0.01*i,fl+0.22+h+0.14,zl-0.075,0.022,'#141414','leather');});
  if(hi)b81Rev(M,[0.0,fl+0.1,zC-0.3],[0,1,0],[[0.1,0],[0.07,0.05],[0.035,0.1]],12,'#1e1e20','matte');
  // щиток приборов
  {const zD=zC-0.012,hw=hwC-0.05,yb=staff?0.66:0.7,yt=staff?1.04:army?0.94:0.95;
    mRBox(M,-hw,yb,zD-0.03,hw,yt,zD,0.015,army?shade(col,-0.12):civil?'#2a2b2c':'#3a3c34','paint');
    if(hi){const N=[0,0,-1],zz=zD-0.032,cy=yt-0.1;
      if(staff){[-0.02,0.1,0.22,0.34].forEach((dx,i)=>b81Gauge(M,[sx+0.02-dx*0+ (dx-0.17)*1.0,cy-(i%2?0.0:0.0),zz],N,i===1||i===2?0.05:0.036,{val:0.25+i*0.15}));
        mRBox(M,-0.5,yb+0.06,zD-0.05,-0.1,yb+0.26,zD-0.03,0.02,'#26261f','paint');mSphere(M,-0.3,yb+0.16,zD-0.055,0.02,chrome,'chrome');}
      else{b81Gauge(M,[sx,cy,zz],N,army?0.06:0.058,{val:0.35});[-0.12,0.12].forEach((dx,i)=>b81Gauge(M,[sx+dx,cy-0.0,zz],N,0.032,{val:0.3+i*0.3,ticks:8}));
        [0.18,0.25,0.31].forEach((dx,i)=>mSphere(M,sx-0.2-dx*0.4+0.0,yb+0.08,zz-0.0,0.014,i?'#c2361f':'#141414','leather'));}
      // ручка перед пассажиром, вещевой лоток
      mTube(M,[[-0.46,yt-0.12,zD-0.03],[-0.46,yt-0.12,zD-0.1],[-0.12,yt-0.12,zD-0.1],[-0.12,yt-0.12,zD-0.03]],0.01,4,'#8a8d92','chrome');}}
  // сиденья: ковши спереди и скамья сзади
  [-1,1].forEach(sd=>X.seat(sd*sx,sz+0.2,sY,staff?0.26:0.22,0.42,staff?0.5:0.42,{bucket:hi?1:0}));
  const rz=pw?sz-0.8:staff?-1.15:-0.95;X.seat(0,rz,sY,staff?0.58:0.5,0.44,0.46,{});if(hi)b81Pleats(M,-0.5,0.5,sY+0.002,rz-0.4,rz-0.02,5,shade(K.leather,-0.25));
  X.steer(sx,army?1.0:civil?1.02:1.0,zC-(staff?0.42:0.32),army?0.19:0.2,army?0.5:0.55);
  X.drvF(sx,sY-0.03,sz,zC-(staff?0.46:0.36),army?1.0:1.0);
  if(hi)b81Legs(X,sx,sY-0.03,sz,zC-0.08,fl+0.04,wc);
  if(S.mech)X.mechF(-sx,sY-0.03,sz);
  M.eye=[sx,sY+0.8,sz+0.06];
  // ----- верх: сложенный тент и дуги (армия), тент с окнами (штабной), кабина (гражданский), дуга (поздний вездеход) -----
  if(army){
    if(!mod){const zb=zR-0.5;mCylX(M,0,0.97,z0+0.17,0.07,-0.62,0.62,hi?12:6,canv,'cloth',shade(canv,-0.15));
      if(hi){[-0.3,0.3].forEach(x=>mTube(M,[[x,0.92,z0+0.07],[x,1.03,z0+0.17],[x,0.92,z0+0.27]],0.012,4,'#2a2218','leather'));
        [-1,1].forEach(sd=>{mTube(M,[[sd*0.64,0.9,z0+0.5],[sd*0.62,1.2,z0+0.62],[sd*0.6,1.0,z0+0.8]],0.011,4,'#3a3c32','paint');});}}
    else if(hi){mTube(M,[[-0.62,0.9,-0.52],[-0.62,1.5,-0.6],[0.62,1.5,-0.6],[0.62,0.9,-0.52]],0.024,8,blk,'paint');
      mTube(M,[[-0.62,1.5,-0.6],[-0.58,1.1,-0.95]],0.016,5,blk,'paint');mTube(M,[[0.62,1.5,-0.6],[0.58,1.1,-0.95]],0.016,5,blk,'paint');
      // стальные полудвери: ручка и рамка нижней части
      [-1,1].forEach(sd=>{const f=(z,yy)=>Sh.side(z,yy,sd);
        mRBox(M,sd*(hwC-0.0)-0.015+(sd>0?0.01:0),0.52,zb0+0.12,sd*(hwC-0.0)+0.015+(sd>0?0.01:0),0.8,zC-0.16,0.012,shade(col,0.02),'paint');
        b81Rib(M,t=>f(zb0+0.12,0.52+0.28*t),0,1,3,0.01,0.012,blk,'matte');b81Rib(M,t=>f(zC-0.16,0.52+0.28*t),0,1,3,0.01,0.012,blk,'matte');
        const [hp,hn]=f(zC-0.3,0.74);mBox(M,hp[0]+sd*0.012-0.03,hp[1]-0.012,hp[2]-0.045,hp[0]+sd*0.012+0.03,hp[1]+0.012,hp[2]+0.045,chrome,'chrome');});}
  }else if(staff){
    const canvas=y<1962;
    j40Cab(X,{zA:zW-lean-0.02,zE:z0+0.1,yB:C.yR+0.08,yR:pw?1.62:1.68,W:hwC+0.01,tum:pw?0.09:0.05,rr:canvas?0.1:0.05,canvas,roofC:canvas?canv:col,postC:canvas?shade(canv,-0.2):col,col,posts:pw?[-0.1,-1.15]:[-0.6,-1.45],panes:pw?[[zW-lean-0.02,-0.1],[-0.1,-1.15],[-1.15,z0+0.1]]:[[zW-lean-0.02,-0.6],[-0.6,-1.45],[-1.45,z0+0.1]],rear:true});
    if(hi){[-1,1].forEach(sd=>{ // стойки А у ветрового стекла
      mTube(M,[[sd*(wW+0.02),yW1-0.04,zW-lean],[sd*(wW+0.0),pw?1.62:1.68,zW-lean-0.02]],0.015,4,canvas?shade(canv,-0.2):col,canvas?'cloth':'paint');});
      // антенна связи с пружинным основанием
      mLathe(M,[0.74,pw?0.98:0.78,zR+0.5],'y',[[0.03,0],[0.028,0.05],[0.02,0.08]],8,'#1e1e20','paint');mTube(M,[[0.74,pw?1.06:0.86,zR+0.5],[0.77,2.5,zR+0.4],[0.8,3.1,zR+0.32]],0.0055,4,'#1c1c1e','paint');}
  }else if(civil){
    const hard=y>=1950,zE=-0.92;
    if(hard)j40Cab(X,{zA:zW-lean-0.02,zE,yB:0.92,yR:1.56,W:hwC+0.0,tum:late?0.025:0.04,canvas:false,roofC:late?shade(col,0.0):'#c9ccc4',postC:col,col,posts:[-0.45,zE+0.02],panes:[[zW-lean-0.02,-0.45],[-0.45,zE]],rear:true});
    else{mCylX(M,0,0.97,z0+0.17,0.07,-0.62,0.62,hi?12:6,canv,'cloth',canv);}
    if(hi&&hard){[-1,1].forEach(sd=>{mTube(M,[[sd*(wW+0.02),yW1-0.04,zW-lean],[sd*wW,1.56,zW-lean-0.02]],0.016,4,col,'paint');});
      if(late)[-0.5,-0.15].forEach(z=>mTube(M,[[-0.66,1.66,z],[0.66,1.66,z]],0.012,4,rub,'matte'));
      // сдвижной люк в крыше у «альпийских» окон нет; водосток вдоль крыши
      [-1,1].forEach(sd=>mTube(M,[[sd*0.7,1.54,zW-lean+0.02],[sd*0.7,1.54,zE]],0.012,4,shade(col,-0.3),'paint'));}
  }
  // двери: швы, ручки, петли (штабной и гражданский), общие рёбра на бортах
  if(hi&&(staff||civil)){const seams=pw?[zC-0.1,-0.1,-1.15]:staff?[zC-0.12,-0.6,-1.45]:[zC-0.1,-0.45];
    [-1,1].forEach(sd=>{seams.forEach(z=>b81Rib(M,t=>Sh.side(z,0.55+(C.yR-0.55)*t,sd),0,1,6,0.008,0.003,blk,'matte'));
      seams.forEach((z,i)=>{if(i<seams.length-1||civil){const [p,nn]=Sh.side(z-0.06,C.yR-0.12,sd);mBox(M,p[0]+sd*0.004-0.012*(sd>0?0:-0)-0.012,p[1]-0.012,p[2]-0.05,p[0]+sd*0.026,p[1]+0.012,p[2]+0.01,chrome,'chrome');}});
      [0.65,C.yR-0.12].forEach(yy=>{const [p]=Sh.side(seams[0]-0.0,yy,sd);mBox(M,p[0]+sd*0.003-0.007,yy-0.035,p[2]-0.012,p[0]+sd*0.017,yy+0.035,p[2]+0.012,chrome,'chrome');});
      // пояс-молдинг
      b81Rib(M,t=>Sh.side(z0+0.1+(zC-0.05-z0-0.1)*t,C.yR-0.04,sd),0,1,12,0.016,0.003,shade(col,0.18),'paint');});}
  // ----- корма: плита, фонари, запаска, канистра, буксирный прибор -----
  const zT=z0-0.01;
  [-1,1].forEach(sd=>X.tailLamp(sd*0.52,0.66,zT-0.02));
  if(S.num||hi)b81Plate(M,(x,yy)=>[[x,yy,zT-0.025],[0,0,-1]],-0.2,0.2,0.46,0.58,{num:S.num});
  mRBox(M,-0.74,0.42,z0-0.03,0.74,0.5,z0+0.06,0.012,late?rub:dkc,late?'matte':'paint');   // задний бампер/балка
  if(hi)[-1,1].forEach(sd=>mTube(M,[[sd*0.34,0.46,z0-0.03],[sd*0.34,0.43,z0-0.14],[sd*0.26,0.43,z0-0.14],[sd*0.26,0.46,z0-0.03]],0.011,5,dkc,'paint'));
  if(army||(civil&&(late||y>=1965))){
    const sx2=civil?0:-0.28;if(hi)X.spare(sx2,0.76,z0-0.12,0.37,0.17,'z');else mLathe(M,[sx2,0.76,z0-0.12],'z',[[0,-0.085],[0.37,-0.085],[0.37,0.085],[0,0.085]],8,'#141416','tyre');
    if(hi){mTube(M,[[sx2,0.5,z0-0.02],[sx2,0.76,z0-0.06]],0.02,5,dkc,'paint');
      // канистра с крестообразным рельефом, ручка и горловина
      if(army){const cx=0.34,cy=0.76,cz=z0-0.1;mRBox(M,cx-0.17,cy-0.23,cz-0.09,cx+0.17,cy+0.23,cz+0.09,0.02,shade(col,0.05),'paint');
        mFace(M,[[cx-0.12,cy-0.18,cz-0.092],[cx+0.12,cy-0.18,cz-0.092],[cx+0.12,cy+0.18,cz-0.092],[cx-0.12,cy+0.18,cz-0.092]],shade(col,-0.1),'paint',[cx,cy,cz+1]);
        mTube(M,[[cx-0.11,cy+0.23,cz],[cx-0.06,cy+0.29,cz],[cx+0.06,cy+0.29,cz],[cx+0.11,cy+0.23,cz]],0.012,4,dkc,'paint');mCylX(M,cx,cy+0.24,cz+0.02,0.025,cx-0.02,cx+0.02,8,chrome,'chrome');}}}
  else if(civil&&hi){const cx=0.35,cy=0.7,cz=z0-0.08;mRBox(M,cx-0.16,cy-0.2,cz-0.08,cx+0.16,cy+0.2,cz+0.08,0.02,shade(col,0.05),'paint');}
  M.eyeDown=0.55;M.exh=[[-0.42,0.34,z0-0.1]];
  return {len:[staff?-2.18:-1.915,staff?1.95:1.615],track:tF*2};};
