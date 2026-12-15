/* 0.81 · 3D, сцены карточек легендарных сценариев (81.41 п. 3–4): ядро. Подключается в страницу игры скриптом game/test/scene81snap.py
   (не часть сборки игры: в игру идут только готовые кадры, 60t6-scene81img.js). Берёт из игры: carModel, mbFromMesh, MB, g3Mesh, G3, stuGL, stuTarget. */
(function(){
const SC={scenes:{},H:{}};window.SC81=SC;
const RW=1600,RH=800,W=800,H=400;
const C=hex2rgb,mul=(c,k)=>[Math.min(255,c[0]*k)|0,Math.min(255,c[1]*k)|0,Math.max(0,Math.min(255,c[2]*k))|0];
const clampv=(v,a,b)=>v<a?a:v>b?b:v;
/* ---------- помощники сборки окружения ---------- */
// плитка земли: ячейки с разбросом цвета (брусчатка, доски, асфальт, снег)
SC.H.patch=function(mb,x0,z0,x1,z1,cell,col,jit,mat,y,r){const c=C(col),nx=Math.max(1,Math.round((x1-x0)/cell)),nz=Math.max(1,Math.round((z1-z0)/cell));y=y||0;r=r||Math.random;jit*=0.5;
  for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){const k=1+(r()-0.5)*2*jit,a=x0+(x1-x0)*i/nx,b=x0+(x1-x0)*(i+1)/nx,d=z0+(z1-z0)*j/nz,e=z0+(z1-z0)*(j+1)/nz;
    mb.poly([[a,y,d],[b,y,d],[b,y,e],[a,y,e]],[0,1,0],mul(c,k),mat===undefined?MID.matte:mat);}};
// коробка по углам
SC.H.slab=function(mb,x0,y0,z0,x1,y1,z1,col,mat,a){pBox(mb,(x0+x1)/2,y0,(z0+z1)/2,Math.abs(x1-x0)/2,y1-y0,Math.abs(z1-z0)/2,col,mat===undefined?MID.wall:mat,a);};
// локальная точка поворота (как в pBox)
SC.H.loc=(cx,cz,a,x,z)=>[cx+x*Math.cos(a)+z*Math.sin(a),cz-x*Math.sin(a)+z*Math.cos(a)];
// цилиндр между точками
SC.H.cyl=function(mb,A,B,r0,r1,col,sides,mat){pTrunk(mb,A[0],A[1],A[2],B[0],B[1],B[2],r0,r1,col,sides||8,mat===undefined?MID.metal:mat);};
// светящийся прямоугольник на стене: центр (x,y,z), поворот стены a, ширина w, высота h, наружу по локальной +z (d — вынос)
SC.H.glowRect=function(mb,cx,cy,cz,a,w,h,col,d){const c=C(col),P=(x,y)=>{const p=SC.H.loc(cx,cz,a,x,d||0.03);return [p[0],cy+y,p[1]];},n=[Math.sin(a),0,Math.cos(a)];
  mb.poly([P(-w/2,-h/2),P(w/2,-h/2),P(w/2,h/2),P(-w/2,h/2)],n,c,MID.glow);};
// оконный ряд на стене: центр стены на поверхности (cx,cz), стена повёрнута на a (наружу — локальная +z), полуширина hw
SC.H.windows=function(mb,cx,cz,a,hw,y0,rows,cols,ww,hh,gap,lit,dark,frame,r,frac){r=r||Math.random;const n=[Math.sin(a),0,Math.cos(a)];
  for(let i=0;i<rows;i++)for(let j=0;j<cols;j++){const x=(j-(cols-1)/2)*(2*hw/cols),y=y0+i*gap,on=r()<(frac===undefined?0.7:frac),colr=on?lit:dark,c=C(colr);
    const P=(u,v,o)=>{const q=SC.H.loc(cx,cz,a,x+u,o||0.03);return [q[0],y+v,q[1]];};
    if(frame){const fc=C(frame),t=0.1;mb.poly([P(-ww/2-t,-t,0.02),P(ww/2+t,-t,0.02),P(ww/2+t,hh+t,0.02),P(-ww/2-t,hh+t,0.02)],n,fc,MID.wall);}
    mb.poly([P(-ww/2,0,0.04),P(ww/2,0,0.04),P(ww/2,hh,0.04),P(-ww/2,hh,0.04)],n,c,on?MID.glow:MID.glass);
    if(frame&&ww>0.8){const fc=C(frame);mb.poly([P(-0.025,0,0.05),P(0.025,0,0.05),P(0.025,hh,0.05),P(-0.025,hh,0.05)],n,fc,MID.wall);}}};
// здание: центр, размеры, поворот; окна на лицевой (+z) и боковых стенах; крыша плоская/двускатная/пилой
SC.H.bldg=function(mb,o,r){r=r||Math.random;const {x,z,w,d,h,a=0,col,roof='flat',rcol='#4a4440',win,lit='#ffd48a',dark='#2b3440',frame='#d8d2c0',y0=0}=o;
  pBox(mb,x,y0,z,w/2,h,d/2,col,MID.wall,a);const rp=(dx,dz)=>SC.H.loc(x,z,a,dx,dz),ln=(lx,ly,lz)=>v3n([lx*Math.cos(a)+lz*Math.sin(a),ly,-lx*Math.sin(a)+lz*Math.cos(a)]),top=h+y0;
  if(roof==='gable'){const hh=o.rh||Math.min(w,d)*0.3,rc=C(rcol),ov=0.25;const A=rp(-w/2-ov,-d/2-ov),B=rp(w/2+ov,-d/2-ov),Cc=rp(w/2+ov,d/2+ov),D=rp(-w/2-ov,d/2+ov),m1=rp(-w/2-ov,0),m2=rp(w/2+ov,0);
    mb.poly([[A[0],top,A[1]],[B[0],top,B[1]],[m2[0],top+hh,m2[1]],[m1[0],top+hh,m1[1]]],ln(0,d/2,-hh),mul(rc,0.8),MID.roof);
    mb.poly([[D[0],top,D[1]],[Cc[0],top,Cc[1]],[m2[0],top+hh,m2[1]],[m1[0],top+hh,m1[1]]],ln(0,d/2,hh),rc,MID.roof);
    const a1=rp(-w/2,-d/2),d1=rp(-w/2,d/2),m3=rp(-w/2,0),b1=rp(w/2,-d/2),c1=rp(w/2,d/2),m4=rp(w/2,0),wc=mul(C(col),0.95);
    mb.poly([[a1[0],top,a1[1]],[d1[0],top,d1[1]],[m3[0],top+hh-0.25,m3[1]]],ln(-1,0,0),wc,MID.wall);mb.poly([[b1[0],top,b1[1]],[c1[0],top,c1[1]],[m4[0],top+hh-0.25,m4[1]]],ln(1,0,0),wc,MID.wall);}
  else if(roof==='saw'){const n=Math.max(2,Math.round(w/5)),hh=o.rh||1.9,rc=C(rcol);for(let i=0;i<n;i++){const x0=-w/2+i*w/n,x1=x0+w/n,A=rp(x0,-d/2),B=rp(x1,-d/2),Cc=rp(x1,d/2),D=rp(x0,d/2),A2=rp(x0,-d/2),D2=rp(x0,d/2);
      mb.poly([[A[0],top+hh,A[1]],[D[0],top+hh,D[1]],[D[0],top,D[1]],[A[0],top,A[1]]],ln(-1,0,0),C('#9ab0b8'),MID.glass);
      mb.poly([[A[0],top+hh,A[1]],[B[0],top,B[1]],[Cc[0],top,Cc[1]],[D[0],top+hh,D[1]]],ln(0.5,1,0),rc,MID.roof);}}
  else if(roof==='hip'){pBox(mb,x,top,z,w/2+0.2,0.35,d/2+0.2,rcol,MID.roof,a);}
  else pBox(mb,x,top,z,w/2+0.12,0.25,d/2+0.12,rcol,MID.roof,a);
  if(win){const {rows=2,cols=4,ww=1.1,hh=1.4,gap=2.8,frac=0.7,fy=1.0,sc=3,sfrac}=win,F=rp(0,d/2),Lw=rp(-w/2,0),Rw=rp(w/2,0);
    SC.H.windows(mb,F[0],F[1],a,w/2-0.9,y0+fy,rows,cols,ww,hh,gap,lit,dark,frame,r,frac);
    if(win.sides!==false){const nc=Math.max(2,Math.round(d/ (2*(w/2-0.9)/cols)));SC.H.windows(mb,Lw[0],Lw[1],a-Math.PI/2,d/2-0.9,y0+fy,rows,nc,ww,hh,gap,lit,dark,frame,r,sfrac===undefined?frac:sfrac);SC.H.windows(mb,Rw[0],Rw[1],a+Math.PI/2,d/2-0.9,y0+fy,rows,nc,ww,hh,gap,lit,dark,frame,r,sfrac===undefined?frac:sfrac);}}};
// куча щебня и кирпича: множество мелких брусков, высота убывает от центра
SC.H.pile=function(mb,x,z,R,hgt,cols,r,n){r=r||Math.random;n=n||Math.round(R*R*10);for(let i=0;i<n;i++){const a=r()*6.283,d=Math.sqrt(r())*R,px=x+Math.cos(a)*d,pz=z+Math.sin(a)*d*0.8,f=1-d/R,hh=hgt*f*(0.4+0.6*r());const sz=0.12+r()*0.3;
    pBox(mb,px,Math.max(0,hh-sz*0.5),pz,sz*(0.8+r()),sz*(0.6+r()*0.8),sz*(0.8+r()),cols[(r()*cols.length)|0],MID.stone,r()*3);}};
// деревья из заготовок игры
SC.H.tree=function(mb,x,z,s,kind,r){r=r||Math.random;const G=kind==='night'?['#0e1a12','#122016','#0c160f']:kind==='dark'?['#2f4a2c','#37552f','#2a4228']:kind==='autumn'?['#8a6a2c','#9a7a30','#7a5a28']:['#4d7836','#557d38','#4a7234'];
  pTrunk(mb,x,0,z,x+0.1*s,3.2*s,z,0.22*s,0.12*s,'#5a4632',6);pBlob(mb,x,4.6*s,z,2.2*s,2.0*s,2.2*s,G[0],r,0,MID.leaf,0);pBlob(mb,x+1.0*s,3.8*s,z+0.4*s,1.5*s,1.4*s,1.5*s,G[1],r,0,MID.leaf,0);pBlob(mb,x-0.9*s,3.9*s,z-0.3*s,1.5*s,1.3*s,1.5*s,G[2],r,0,MID.leaf,0);};
SC.H.pine=function(mb,x,z,s,snow,r){r=r||Math.random;pTrunk(mb,x,0,z,x,2.0*s,z,0.2*s,0.14*s,'#4a3a2a',6);
  const g=['#1f3a2a','#244230','#1c3425'];for(let i=0;i<5;i++){const f=i/5;pCone(mb,x,1.2*s+i*1.5*s*0.9,z,(2.1-f*1.5)*s,2.4*s,g[i%3],9,0,MID.leaf,0);
    if(snow)pCone(mb,x,1.2*s+i*1.5*s*0.9+0.9*s,z,(1.45-f*1.0)*s,1.7*s,'#eef2f6',9,0,MID.matte,0);}};
// человек эпохи: kind — crowd|worker|gent|town; x,z,a — позиция и поворот (a=0 — лицом к +z), s — рост
SC.H.person=function(mb,x,z,a,y,kind,cc,seed,o){try{const rnd=mulberry32(hashStr('p81|'+seed)),look=personLook51(rnd,y,kind||'crowd',cc||'us');if(o)Object.assign(look,o);const M=new Mesh();mPerson3(M,Object.assign({},look,{lod:0}),0);
    const sv=mb.X;mb.X=X3(a,1,[x,0,z]);mbFromMesh(mb,M,{lift:0.003,step:0.001});mb.X=sv||null;}catch(e){console.warn('person',e);}};
/* ---------- машины сцены ---------- */
SC.carSpec=function(car,moto,key,lod){const md=sc81Design(moto?Object.assign({},car,{kind:null}):car);if(!md)throw new Error('no design '+JSON.stringify(car));
  if(car.lg)md.legend=car.lg;const sp=modelSpec(md,0,car.y,{country:car.cc||'us'});if(car.spec)Object.assign(sp,car.spec);
  return Object.assign({},sp,{key:'sc81|'+key+'|'+sp.key,crew:1,lod:lod||'hd'});};
/* ---------- камера, проекция ---------- */
function camera(cam){const e=cam.eye,t=cam.tgt,fw=v3n([t[0]-e[0],t[1]-e[1],t[2]-e[2]]),rt=v3n(v3x([0,1,0],fw)),up=v3x(fw,rt),V=m4(),P=m4(),VP=m4();
  m4view(V,e,rt,up,fw);m4persp(P,(cam.fov||34)*Math.PI/180,RW/RH,cam.near||0.4,cam.far||900);if(cam.shift)P[9]=cam.shift;m4mul(VP,P,V);return {VP,eye:e,fw};}
function projOf(VP){return (x,y,z)=>{const cx=VP[0]*x+VP[4]*y+VP[8]*z+VP[12],cy=VP[1]*x+VP[5]*y+VP[9]*z+VP[13],cw=VP[3]*x+VP[7]*y+VP[11]*z+VP[15];if(cw<=0.01)return null;return [(cx/cw*0.5+0.5)*W,(1-(cy/cw*0.5+0.5))*H,cw];};}
SC.tone=function(c,ex){ex=ex||1;return c.map(v=>{v=v*ex;v=Math.max(0,Math.min(1,(v*(2.51*v+0.03))/(v*(2.43*v+0.59)+0.14)));return Math.round(Math.pow(v,1/2.2)*255);});};
SC.lin=c=>hex2rgb(c).map(v=>Math.pow(v/255,2.2));
/* ---------- рендер ---------- */
SC.render=function(id){
  const gl=stuGL();if(!gl)throw new Error('нет WebGL');const B=SC.scenes[id];if(!B)throw new Error('нет сцены '+id);
  const rnd=mulberry32(hashStr('sc81|'+id)),sc=B(rnd),L=sc.L,cm=camera(sc.cam),proj=projOf(cm.VP);
  if(!stuTarget(gl,RW,RH))throw new Error('нет буфера');
  const env=new MB();sc.env(env,rnd);const envM=g3Mesh(env);let flM=null;if(sc.floor){const fb=new MB();sc.floor(fb,rnd);flM=g3Mesh(fb);}
  const items=(sc.cars||[]).map((c,i)=>{const spec=c.mesh?null:SC.carSpec(c.car,c.moto,id+i,c.lod);let M,op=new MB(),gm=new MB();
    if(c.mesh){M=c.mesh(op,gm);}else{M=carModel(spec);if(c.roofFix){const rc=hex2rgb(c.car.paint);M.F.forEach(f=>{if(f.mat&&f.mat.k==='glass'&&!f.l&&f.n[1]>c.roofFix){const cy=f.p.reduce((a,q)=>a+q[1],0)/f.p.length;if(cy>(c.roofY||0.965)){f.mat=MATS.paint;f.col=rc;}}});}mbFromMesh(op,M,{lift:0.003,step:0.0012,glass:gm});}
    const wc=new Float32Array(24);(M&&M.wheels||[]).slice(0,6).forEach((w,k)=>wc.set(w,k*4));const piv=M&&M.wheels&&M.wheels[0]?Math.abs(M.wheels[0][3]):0.42;
    const a=c.yaw||0,cs=Math.cos(a),sn=Math.sin(a),sc2=c.s||1,tc=Math.cos(c.tilt||0),ts=Math.sin(c.tilt||0),mm=m4();mm.set([cs*tc*sc2,ts*sc2,-sn*tc*sc2,0, -cs*ts*sc2,tc*sc2,sn*ts*sc2,0, sn*sc2,0,cs*sc2,0, c.x||0,c.y||0,c.z||0,1]);
    return {M,c,mOp:g3Mesh(op),mGl:gm.n?g3Mesh(gm):null,wc,piv,mm,op};});
  // тень от ключевого света: ортогональная карта вокруг sc.sh
  const SHM=m4();let shOn=!!G3.shFB&&!!sc.sh;
  if(shOn){const s=sc.sh,S=s.S,f=[-L.sun[0],-L.sun[1],-L.sun[2]],srt=v3n(v3x([0,1,0],f)),sup=v3x(f,srt),se=[s.c[0]-f[0]*60,s.c[1]-f[1]*60,s.c[2]-f[2]*60],SV=m4(),SP=m4();
    m4view(SV,se,srt,sup,f);m4ortho(SP,-S,S,-S,S,1,160);m4mul(SHM,SP,SV);
    gl.bindFramebuffer(gl.FRAMEBUFFER,G3.shFB);gl.viewport(0,0,G3.shS,G3.shS);gl.clear(gl.DEPTH_BUFFER_BIT);gl.enable(gl.DEPTH_TEST);gl.depthMask(true);gl.disable(gl.CULL_FACE);gl.disable(gl.BLEND);gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(2,4);
    let Pd=G3.P.dLit;gl.useProgram(Pd.p);gl.uniformMatrix4fv(Pd.u.u_vp,false,SHM);gl.uniform4fv(Pd.u.u_mat,MPAR);gl.uniformMatrix4fv(Pd.u.u_model,false,m4());gl.uniform1f(Pd.u.u_time,0);if(envM&&!sc.noEnvShadow)g3Draw(envM);
    Pd=G3.P.dCar;gl.useProgram(Pd.p);gl.uniformMatrix4fv(Pd.u.u_vp,false,SHM);gl.uniform4fv(Pd.u.u_mat,MPAR);
    items.forEach(it=>{gl.uniform4fv(Pd.u.u_wc,it.wc);gl.uniform4f(Pd.u.u_wr,0.35,0,0,0);gl.uniform4f(Pd.u.u_body,0,0,0,it.piv);if(Pd.u.u_tf)gl.uniform4f(Pd.u.u_tf,0,0,0,0);gl.uniformMatrix4fv(Pd.u.u_model,false,it.mm);g3Draw(it.mOp);});
    gl.disable(gl.POLYGON_OFFSET_FILL);}
  gl.bindFramebuffer(gl.FRAMEBUFFER,STU.fb);gl.viewport(0,0,RW,RH);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.enable(gl.DEPTH_TEST);gl.depthMask(true);gl.disable(gl.CULL_FACE);gl.disable(gl.BLEND);
  const use=(Pp)=>{const u=Pp.u;gl.useProgram(Pp.p);gl.uniformMatrix4fv(u.u_vp,false,cm.VP);if(u.u_shm)gl.uniformMatrix4fv(u.u_shm,false,SHM);
    gl.uniform3fv(u.u_sun,L.sun);gl.uniform3fv(u.u_sunC,L.sunC);gl.uniform3fv(u.u_skyC,L.skyC);gl.uniform3fv(u.u_gndC,L.gndC);gl.uniform3fv(u.u_hzC,L.hzC);gl.uniform3fv(u.u_zeC,L.zeC);gl.uniform3fv(u.u_fogS,L.fogS||L.hzC);
    gl.uniform3fv(u.u_cam,cm.eye);gl.uniform1f(u.u_fogD,L.fogD||0);gl.uniform1f(u.u_exp,L.exp||1);gl.uniform1f(u.u_time,0);gl.uniform1f(u.u_vig,0);gl.uniform2f(u.u_res,RW,RH);
    if(u.u_mat)gl.uniform4fv(u.u_mat,MPAR);if(u.u_sh){gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,G3.sh);gl.uniform1i(u.u_sh,0);gl.uniform3f(u.u_shI,3.2/G3.shS,shOn?1:0,0);}
    if(u.u_hl)gl.uniform1f(u.u_hl,0);if(u.u_lamp)gl.uniform4f(u.u_lamp,0,0,0,0);if(u.u_dark)gl.uniform1f(u.u_dark,0);return u;};
  let u=use(G3.P.lit);gl.uniformMatrix4fv(u.u_model,false,m4());if(envM)g3Draw(envM);
  const Pc=G3.P.car;items.forEach(it=>{u=use(Pc);const lp=it.c.lamps||[0,0,0,0];gl.uniform4f(u.u_lamp,lp[0],lp[1],lp[2],lp[3]);gl.uniform4fv(u.u_wc,it.wc);gl.uniform4f(u.u_wr,it.c.spin===undefined?0.35:it.c.spin,it.c.steer||0,0,0);gl.uniform4f(u.u_body,it.c.roll||0,it.c.pitch||0,0,it.piv);if(u.u_tf)gl.uniform4f(u.u_tf,0,0,0,0);
    gl.uniformMatrix4fv(u.u_model,false,it.mm);gl.enable(gl.CULL_FACE);gl.cullFace(gl.BACK);g3Draw(it.mOp);gl.disable(gl.CULL_FACE);});
  if(flM){// зеркальный пол: отражения машин под полом, поверх — полупрозрачный пол
    items.forEach(it=>{u=use(Pc);const lp=it.c.lamps||[0,0,0,0];gl.uniform4f(u.u_lamp,lp[0],lp[1],lp[2],lp[3]);gl.uniform4fv(u.u_wc,it.wc);gl.uniform4f(u.u_wr,0.35,it.c.steer||0,0,0);gl.uniform4f(u.u_body,0,0,0,it.piv);if(u.u_tf)gl.uniform4f(u.u_tf,0,0,0,0);
      const m=new Float32Array(it.mm);m[1]=-m[1];m[5]=-m[5];m[9]=-m[9];m[13]=2*(sc.floorY||0)-m[13];gl.uniformMatrix4fv(u.u_model,false,m);gl.disable(gl.CULL_FACE);g3Draw(it.mOp);});
    gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(true);u=use(G3.P.decal);gl.uniformMatrix4fv(u.u_model,false,m4());g3Draw(flM);gl.depthMask(false);}
  gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);
  items.forEach(it=>{if(!it.mGl)return;u=use(Pc);gl.uniform4f(u.u_lamp,0,0,0,0);gl.uniform4fv(u.u_wc,it.wc);gl.uniform4f(u.u_wr,0.35,it.c.steer||0,0,0);gl.uniform4f(u.u_body,it.c.roll||0,it.c.pitch||0,0,it.piv);if(u.u_tf)gl.uniform4f(u.u_tf,0,0,0,0);gl.uniformMatrix4fv(u.u_model,false,it.mm);g3Draw(it.mGl);});
  gl.depthMask(true);gl.disable(gl.BLEND);
  gl.bindFramebuffer(gl.READ_FRAMEBUFFER,STU.fb);gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,STU.rfb);gl.blitFramebuffer(0,0,RW,RH,0,0,RW,RH,gl.COLOR_BUFFER_BIT,gl.NEAREST);
  gl.bindFramebuffer(gl.READ_FRAMEBUFFER,STU.rfb);const px=new Uint8Array(RW*RH*4);gl.readPixels(0,0,RW,RH,gl.RGBA,gl.UNSIGNED_BYTE,px);gl.bindFramebuffer(gl.FRAMEBUFFER,null);
  g3Free(envM);g3Free(flM);items.forEach(it=>{g3Free(it.mOp);g3Free(it.mGl);});
  const big=mkCanvas(RW,RH),bg=big.getContext('2d'),idd=bg.createImageData(RW,RH),row=RW*4;for(let yy=0;yy<RH;yy++)idd.data.set(px.subarray((RH-1-yy)*row,(RH-yy)*row),yy*row);bg.putImageData(idd,0,0);
  const cv=mkCanvas(W,H),c=cv.getContext('2d');c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
  // небо и дальний план
  const hp=[cm.eye[0]+cm.fw[0]*40000,cm.eye[1],cm.eye[2]+cm.fw[2]*40000],hq=proj(hp[0],hp[1],hp[2]),hy=hq?hq[1]:H*0.45;
  const ctx={c,W,H,hy,proj,L,eye:cm.eye,rnd,tone:(col)=>SC.tone(col,L.exp)};
  if(sc.back)sc.back(ctx);else{c.fillStyle='#889';c.fillRect(0,0,W,H);}
  c.drawImage(big,0,0,W,H);
  c.globalCompositeOperation='lighter';const O=SC.opt||{};(O.nolights?[]:sc.lights||[]).forEach(l=>{const p=proj(l.p[0],l.p[1],l.p[2]);if(!p)return;const r=(l.r||1)*H/Math.max(2,p[2])*0.5*1.0*(l.px?0:1)+(l.px||0),g=c.createRadialGradient(p[0],p[1],0,p[0],p[1],Math.max(2,r));
    const cc=l.c||[255,220,150];g.addColorStop(0,`rgba(${cc[0]},${cc[1]},${cc[2]},${l.a===undefined?0.7:l.a})`);g.addColorStop(0.25,`rgba(${cc[0]},${cc[1]},${cc[2]},${(l.a===undefined?0.7:l.a)*0.35})`);g.addColorStop(1,`rgba(${cc[0]},${cc[1]},${cc[2]},0)`);c.fillStyle=g;c.beginPath();c.arc(p[0],p[1],Math.max(2,r),0,7);c.fill();});
  // пятна света на земле и конусы фар
  (O.nolights?[]:sc.pools||[]).forEach(l=>{const pts=[];for(let k=0;k<20;k++){const a=k/20*6.2832,q=proj(l.p[0]+Math.cos(a)*l.r,l.p[1]||0.02,l.p[2]+Math.sin(a)*(l.rz||l.r));if(q)pts.push(q);}if(pts.length<5)return;const mid=proj(l.p[0],l.p[1]||0.02,l.p[2]);if(!mid)return;
    const rad=Math.max(...pts.map(q=>Math.hypot(q[0]-mid[0],(q[1]-mid[1])*2.4))),cc=l.c||[255,220,150];c.save();c.translate(mid[0],mid[1]);c.scale(1,0.42);const g=c.createRadialGradient(0,0,0,0,0,rad);
    g.addColorStop(0,`rgba(${cc[0]},${cc[1]},${cc[2]},${l.a||0.4})`);g.addColorStop(1,`rgba(${cc[0]},${cc[1]},${cc[2]},0)`);c.fillStyle=g;c.beginPath();c.arc(0,0,rad,0,7);c.fill();c.restore();});
  (O.nolights?[]:sc.cones||[]).forEach(l=>{const fr=l.from,d=l.dir,sd=[-d[2],d[0]],n=Math.hypot(sd[0],sd[1])||1,s=[sd[0]/n,sd[1]/n],e=l.len,w0=l.w0||0.25,w1=l.w1||e*0.28,f0=proj(fr[0],fr[1],fr[2]);
    const q=[proj(fr[0]+s[0]*w0,l.gy||0.03,fr[2]+s[1]*w0),proj(fr[0]-s[0]*w0,l.gy||0.03,fr[2]-s[1]*w0),proj(fr[0]+d[0]*e-s[0]*w1,l.gy||0.03,fr[2]+d[2]*e-s[1]*w1),proj(fr[0]+d[0]*e+s[0]*w1,l.gy||0.03,fr[2]+d[2]*e+s[1]*w1)];
    if(!f0||q.some(v=>!v))return;const cc=l.c||[255,236,190],far=proj(fr[0]+d[0]*e,0.03,fr[2]+d[2]*e),g=c.createLinearGradient(f0[0],f0[1],far[0],far[1]);g.addColorStop(0,`rgba(${cc[0]},${cc[1]},${cc[2]},${l.a||0.5})`);g.addColorStop(1,`rgba(${cc[0]},${cc[1]},${cc[2]},0)`);
    c.fillStyle=g;c.beginPath();c.moveTo(f0[0],f0[1]);c.lineTo(q[3][0],q[3][1]);c.lineTo(q[2][0],q[2][1]);c.closePath();c.fill();});
  c.globalCompositeOperation='source-over';
  if(sc.bloom&&!O.nobloom){const t=mkCanvas(W,H),tc=t.getContext('2d');tc.filter=`brightness(${sc.bloom.b||1.3}) contrast(${sc.bloom.c||2}) blur(${sc.bloom.r||7}px)`;tc.drawImage(cv,0,0);c.globalCompositeOperation='screen';c.globalAlpha=sc.bloom.a||0.5;c.drawImage(t,0,0);c.globalAlpha=1;c.globalCompositeOperation='source-over';}
  if(sc.post)sc.post(ctx);
  // виньетка и зерно
  {const g=c.createRadialGradient(W/2,H*0.52,H*0.45,W/2,H*0.52,W*0.68);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,`rgba(0,0,0,${sc.vig===undefined?0.35:sc.vig})`);c.fillStyle=g;c.fillRect(0,0,W,H);}
  {const id=c.getImageData(0,0,W,H),d=id.data,rr=mulberry32(7);for(let i=0;i<d.length;i+=4){const n=(rr()-0.5)*7;d[i]=clampv(d[i]+n,0,255);d[i+1]=clampv(d[i+1]+n,0,255);d[i+2]=clampv(d[i+2]+n,0,255);}c.putImageData(id,0,0);}
  return cv;};
})();
