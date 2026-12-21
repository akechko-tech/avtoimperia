/* ================= 0.82 · 3D: ВИНТОВЫЕ МОНОПЛАНЫ 1933–1990-х — СВОИ ПРОПОРЦИИ =================
   fa — лёгкие и учебные (Як-18, Як-52), двух- и четырёхмоторные лайнеры (DC-3, DC-6, «Вайкаунт»); fh — бомбардировщики (B-17, B-29);
   fl — лёгкие высокопланы (Piper Cub, Cessna 172). Было: фюзеляж 1,15 м у всех, главные стойки у самого носа, высокоплан — биплан 1910-х.
   Инструменты — 46m9za-jet82.js. Винты (число и радиус) и размах — прежние: по ним считает физика. */
const P82={fa:1,fh:1,fl:1};
function p82Kind(G,md,y){const f=G.f,b=G.b,n=Math.max(1,G.n||1),mil=['recon','fight','bomb','sea'].includes(md.role),alu=[[196,200,204],[178,182,186]];
  if(f==='fl')return {k:'cub',Lk:G.P.g.id==='g6'?0.75:0.66,D:clamp(b*0.095,0.85,1.15),H:clamp(b*0.13,1.15,1.5),nose:0.31,belly:0.5,def82:y<1950?[[222,172,44],[214,164,40],[30,30,32]]:[[236,236,232],[226,226,222],[176,40,34]]};
  if(f==='fa'&&n<2)return {k:'lite',cab:G.P.k.seats>2,Lk:0.76,D:clamp(b*0.1,0.95,1.35),H:clamp(b*0.125,1.2,1.65),nose:0.34,belly:0.55,def82:mil||md.role==='train'?[[206,160,40],[196,152,40],[30,30,32]]:[[236,236,232],[226,226,222],[176,40,34]]};
  if(f==='fh')return {k:'bomb',Lk:n>=4?0.72:0.68,D:clamp(b*0.075,1.5,2.9),H:clamp(b*0.083,1.7,3.05),nose:0.39,belly:0.95,def82:y<1944?[[92,96,70],[140,146,148]]:alu};
  return {k:'dc',Lk:n>=4?(y>=1945?0.9:0.78):y>=1945?0.84:0.69,D:clamp(b*0.087,1.7,3.35),H:clamp(b*0.092,1.85,3.6),nose:G.P.g.id==='g6'?0.42:0.38,belly:1.05,def82:[alu[0],alu[1],[31,79,138]]};}
{const f0=air3dGeo;air3dGeo=function(md,y){const G=f0.apply(this,arguments);if(!G||!P82[G.f]||G.j82||G.sea)return G;try{p82Geo(G,md,y);}catch(e){errQuiet(e);}return G;};}
function p82Geo(G,md,y){const K=p82Kind(G,md,y),b=G.b,gr=Object.assign({},G.gear),g6=G.P.g.id==='g6',L=b*K.Lk,zF=L*K.nose,D=K.D,H=K.H,big=K.k==='dc'||K.k==='bomb';G.j82=K;
  Object.assign(K,{prop:1,g6,L,zF,zT:zF-L});G.L=L;G.fwd=D;G.fh=H;G.zn=zF-0.35;G.zf=zF-0.08;G.zt=K.zT;G.zNose=zF+0.15;
  G.zc=big?zF-(K.k==='bomb'?D*1.75:Math.max(1.5,D*0.72)):K.k==='cub'?zF-L*0.27:zF-L*0.3;G.eye=big?[D*0.2,H*0.42,G.zc]:K.k==='cub'?[0,H*0.26,G.zc]:[0,H*0.6,G.zc];
  // крыло: четверть средней хорды — в центре тяжести
  const tp=K.k==='cub'?0.92:big?0.42:0.55,cr=2*G.ch/(1+tp),x0=K.k==='cub'?0.05:D*0.36;
  K.W={x0,x1:b/2,cr,ct:cr*tp,tan:K.k==='cub'?0:big?0.13:0.08,th:K.k==='cub'?0.13:0.14,cm:0.035,tip:K.k==='cub'?0.93:0.86,y0:K.k==='cub'?H*0.5-0.02:K.k==='bomb'?-H*0.2:-H*0.34,dh:K.k==='cub'?0.02:0.085};K.W.zR=j82Root(K.W,0);
  // винты: в носу и на крыле; места новые, радиусы прежние
  const S=j82Plan(K.W),wing=G.props.filter(p=>p.eng),nose=G.props.find(p=>!p.eng);if(nose){nose.x=0;nose.y=0;nose.z=zF+0.06;}
  const r0=wing.length?wing[0].r:0,per=wing.length/2,ex=j=>Math.max(b*(per>1?0.142:0.15),D/2+r0+0.25)+j*Math.max(b*0.145,r0*2+0.35);wing.forEach((p,i)=>{const sd=p.x>0?1:-1,j=i%per,x=ex(j);p.x=sd*x;p.y=S.f(1,x,0.1,true)[1]-0.08;p.z=S.zLE(x)+Math.max(1.0,r0*0.75);p.eng=[p.x,p.y,p.z-0.6];});
  const hp=nose?nose.r+0.24:0,wp=wing.length?r0+0.28-wing[0].y:0;gr.gearY=Math.max(H/2+K.belly,hp,wp);
  if(g6){gr.skidY=gr.gearY;gr.gp=0;}else{const z=K.k==='cub'||K.k==='lite'?0.07*L:0.055*L,zs=K.zT+0.1*L,gp=clamp(gr.gp||0.18,0.12,0.24);gr.wheelZ=z;gr.skidZ=zs;gr.skidY=Math.max(H*0.02+0.22,gr.gearY-Math.tan(gp)*(z-zs));gr.gp=clamp(Math.atan2(gr.gearY-gr.skidY,z-zs),0,0.3);}
  gr.zNose=G.zNose;gr.len=L;G.gear=gr;return G;}
// капот: звезда — кольцо с цилиндрами; рядный — острый с патрубками; турбовинтовой — тонкая гондола
function p82Nac(X,mb,p,len,R,col){const e=X.P.e,x=p.x,y=p.y,z=p.z-0.12,rad=e.cool==='r'||e.cool==='a';if(rad){a81Cowl(X,mb,x,y,z,R,len,col);return;}const t=e.cool==='t',r=R*(t?0.72:0.8);
  a81Rev(mb,[x,y,z],[[0.02,r*0.42],[-0.1,r*0.62],[-0.5,r*0.9],[-len*0.35,r],[-len*0.7,r*0.72],[-len,r*0.16]],col,X.skin82,18);
  if(t){a81Rev(mb,[x,y-r*0.55,z+0.01],[[0,r*0.26],[-0.02,0.01]],[20,20,22],MID.matte,12);a81Rod(mb,[x+r*0.7,y+r*0.3,z-len*0.4],[x+r*0.95,y+r*0.4,z-len*0.55],r*0.16,[60,58,60],MID.metal,8);}
  else{for(const s of [1,-1])for(let k=0;k<6;k++)a81Rod(mb,[x+s*r*0.72,y+r*0.34,z-0.45-k*0.17],[x+s*r*0.98,y+r*0.4,z-0.52-k*0.17],0.032,[64,58,54],MID.metal,6);const c=[x,y-r*0.95,z-0.35];a81Rev(mb,c,[[0,r*0.36],[-0.5,r*0.4],[-1.1,r*0.1]],col,X.skin82,14);a81Rev(mb,c,[[0.004,r*0.3],[-0.05,0.01]],[24,24,26],MID.matte,12);}}
function j82Prop(X,mb){const G=X.G,K=G.j82,P=X.P,y=X.y,{L,zF,zT,D,H,k,g6}=K,b=G.b,out={},big=k==='dc'||k==='bomb',nose=G.props.find(p=>!p.eng),wing=G.props.filter(p=>p.eng),e=P.e,zc=G.zc,trim=X.trim||[31,79,138],glassN=k==='bomb'&&!nose,Re=clamp(0.28+Math.sqrt(e.hp)/40,0.32,0.75)*1.1;
  const rn=nose?clamp(Re/D*1.0,0.36,0.52)*2:0,R0=nose?Math.min(rn,1):0;
  const T=big?(nose?[[0,R0*0.94,R0*0.44,-R0*0.46,2],[0.05,Math.max(R0,0.9),0.45,-0.48,2],[0.12,1,0.5,-0.5,2]]:k==='bomb'?[[0,0.16,0.02,-0.22,2],[0.012,0.42,0.16,-0.34,2],[0.04,0.7,0.32,-0.45,2],[0.09,0.88,0.42,-0.5,2],[0.17,1,0.5,-0.5,2]]:[[0,0.06,-0.06,-0.14,2],[0.01,0.3,0.08,-0.28,2],[0.035,0.6,0.26,-0.42,2],[0.07,0.84,0.42,-0.49,2],[0.12,0.98,0.495,-0.5,2],[0.16,1,0.5,-0.5,2]])
      .concat([[0.58,1,0.5,-0.48,2],[0.72,0.8,0.48,-0.28,2],[0.86,0.46,0.42,-0.02,2],[0.96,0.2,0.36,0.14,2],[1,0.08,0.31,0.21,2]])
    :k==='cub'?[[0,0.6,0.16,-0.36,2.4],[0.02,0.72,0.2,-0.42,2.6],[0.14,0.92,0.24,-0.48,3.2],[0.22,1,0.42,-0.5,3.6],[0.3,1,0.5,-0.5,3.6],[0.46,0.96,0.5,-0.46,3.4],[0.6,0.7,0.36,-0.32,3],[0.82,0.34,0.22,-0.14,2.6],[1,0.1,0.14,0.02,2.2]]
    :[[0,Math.min(1,R0)*0.92,0.38,-0.42,2],[0.02,Math.min(1.02,R0),0.4,-0.44,2],[0.16,0.98,0.42,-0.49,2.3],[0.34,1,0.42,-0.5,2.4],[0.52,0.88,0.4,-0.44,2.4],[0.74,0.52,0.3,-0.22,2.2],[1,0.1,0.18,0.04,2]];
  const B=a81Body(T,zF,zT,D,H,false,null,0);out.B=B;const zJ=glassN?zF-L*0.05:zF,zz=[],nz=big?46:36;for(let i=0;i<=nz;i++)zz.push(zJ-(zJ-zT)*Math.pow(i/nz,1.2));const Kr=24;
  a81FuselageSkin(X,mb,B,zz,Kr,(i,j)=>{const s=Math.sin((j+0.5)/Kr*6.2832-1.5708);if(k==='dc')return s<-0.22?X.under:s<0.02?trim:[226,229,232];if(!big&&X.trim&&!X.mil&&s>-0.28&&s<-0.02)return trim;return s<-0.35?X.under:X.c0;},{mat:MID.paint,capA:glassN?[40,44,48]:X.c0,capB:X.c0});
  // нос: мотор, стеклянный нос, обтекатель
  if(nose){const r=Math.min(Re,D*0.56,H*0.5);p82Nac(X,mb,nose,Math.max(1.5,L*0.17),k==='cub'?r*0.72:r,k==='cub'?X.c0:X.c0);
    if(k==='cub'&&y<1950)for(const s of [1,-1])for(const q of [0,0.32])a81Rod(mb,[s*D*0.3,-0.02,zF-0.2-q],[s*D*0.72,0.0,zF-0.2-q],0.06,[78,80,84],MID.metal,8);}
  if(glassN){const rows=[];for(let i=0;i<=6;i++){const z=zF-(zF-zJ)*i/6,s=B.at(z);rows.push(a81Ring(z,0,s.cy,s.w*1.003,s.hT*1.003,s.hB*1.003,20,2,2));}a81Grid(mb,rows,{c:[150,176,190],mat:MID.glass,two:true,ctr:i=>[0,B.at(zF-(zF-zJ)*i/6).cy,zF-(zF-zJ)*i/6],capA:[150,176,190]});for(let q=0;q<20;q+=4)a81Tube(mb,rows.map(r=>r[q]),0.016,4,[60,62,66],MID.metal);for(const i of [2,4,6])a81Tube(mb,rows[i].concat([rows[i][0]]),0.016,4,[60,62,66],MID.metal);}
  // крыло
  const S=j82Plan(K.W);j82Wing(X,mb,out,S,{n:14,top:k==='dc'?[190,194,198]:X.c0});j82Marks(X,mb,S,B,{x0:K.W.x0,mz:zT+L*0.33,my:B.at(zT+L*0.33).cy});
  wing.forEach(p=>{const x=Math.abs(p.x),len=p.z-(S.zLE(x)-S.c(x)*(g6?0.95:0.8));p82Nac(X,mb,p,len,Math.max(Re,0.5)*(big?1.05:0.9),k==='dc'?[190,194,198]:X.c0);});
  // кабина и окна
  if(k==='lite'&&!K.cab){a81Canopy(X,mb,B,zc,X.c0,1);X.pilot(0,H*0.33,zc);if(P.k.seats>1){a81Canopy(X,mb,B,zc-1.25,X.c0,1);X.pilot(0,H*0.33,zc-1.25);}}
  else if(k==='lite'){a81Canopy(X,mb,B,zc,X.c0,1.1);X.pilot(D*0.2,H*0.28,zc);X.pilot(-D*0.2,H*0.28,zc);a81Canopy(X,mb,B,zc-1.0,X.c0,1);}
  else if(k==='cub'){const gl='#9fb8c6',fr=[52,54,58],z0=zF-L*0.165,z1=zF-L*0.245;a81Glaze(X,mb,B,z0,z1,Math.PI/2+0.95,Math.PI/2-0.95,1,3,gl,fr);for(const sd of [1,-1])for(const [a,c] of [[0.25,0.33],[0.345,0.45]]){const q=(z,h)=>{const yy=H*h;return [sd*(B.side(z,yy)+0.012),yy,z];},za=zF-L*a,zb=zF-L*c,p=[q(za,-0.02),q(zb,-0.02),q(zb,0.36),q(za+(a<0.3?-L*0.012:0),0.36)];mb.poly(p,[sd,0,0],hex2rgb(gl),MID.glass);a81Tube(mb,p.concat([p[0]]),0.014,4,fr,MID.metal);}
    X.pilot(P.k.seats>2?D*0.2:0,H*0.1,zc);if(P.k.seats>1)X.pilot(P.k.seats>2?-D*0.2:0,H*0.1,P.k.seats>2?zc:zc-0.85);
    for(const sd of [1,-1]){const x=b*0.23,yw=S.f(1,x,0.4,false)[1],zw=S.zLE(x)-S.c(x)*0.3,q=[sd*D*0.46,-H*0.42,zw+0.05];a81Tube(mb,[q,[sd*x,yw,zw]],[0.03,0.028],8,X.c0,MID.paint,{rz:2.4});if(y<1950)a81Tube(mb,[q,[sd*x,yw,zw-S.c(x)*0.45]],[0.026,0.024],8,X.c0,MID.paint,{rz:2.2});}}
  else{const yn=k==='bomb'?0.95:1.25;if(k==='bomb')a81Glaze(X,mb,B,zc+0.65,zc-0.75,Math.PI/2+1.05,Math.PI/2-1.05,2,6,'#9fb8c6',[52,54,58]);else j82Cockpit(X,mb,B,zc+D*0.16,Math.max(0.9,D*0.36),yn);
    if(k==='dc'&&P.k.closed&&P.k.seats>3)j82Windows(X,mb,B,zF-L*0.21,zT+L*0.3,Math.max(0.9,L/26),0.22,y>=1945?0.42:0.36,0.36);
    if(k==='bomb'){const tur=(yc,z,r,s)=>{a81Rev(mb,[0,yc,z],[[r,0.01],[r*0.8,r*0.6],[r*0.3,r*0.95],[-r*0.3,r*0.95],[-r*0.8,r*0.6],[-r,0.01]],[150,176,190],MID.glass,14);for(const q of [1,-1])a81Rod(mb,[q*r*0.35,yc+s*r*0.3,z-r*0.2],[q*r*0.35,yc+s*r*0.55,z-r*2.1],0.03,[44,44,48],MID.metal,6);};
      const t1=B.at(zc-1.7);tur(t1.top-0.02,zc-1.7,D*0.24,1);const zq=zT+L*0.4,t2=B.at(zq);if(y<1950)tur(t2.bot+0.05,zq,D*0.25,-1);const zt=zT+0.1,s=B.at(zt);a81Rev(mb,[0,s.cy,zt],[[0.5,D*0.12],[0,D*0.14],[-0.45,D*0.09],[-0.6,0.01]],[150,176,190],MID.glass,12);for(const q of [1,-1])a81Rod(mb,[q*D*0.05,s.cy,zt-0.4],[q*D*0.05,s.cy,zt-1.2],0.026,[44,44,48],MID.metal,6);}}
  // хвост: скруглённый; у бомбардировщика и лайнера — с форкилем
  {const hs=b*(k==='cub'?0.15:0.165),hc=hs*(big?0.56:0.66),s=B.at(zT+hc*0.8),fh=b*(k==='bomb'?0.128:k==='dc'?0.125:0.115),cF=fh*(big?1.0:1.02),V={x0:s.top-0.14,x1:s.top+fh,cr:cF*1.18,ct:cF*0.6,tan:big?0.42:0.5,zR:zT+cF*1.32,th:0.09,tip:0.6,trim:k==='dc'?trim:0,trim0:0.55};
    j82Tail(X,mb,out,{x0:s.w*0.2,x1:hs+s.w*0.2,cr:hc*1.15,ct:hc*0.6,tan:0.2,zR:zT+hc*1.35,y0:k==='cub'?s.top-0.06:s.cy+s.hT*0.35,dh:k==='dc'?0.08:0,th:0.09,tip:0.7},V);
    const zf=V.zR,lf=fh*(k==='bomb'?1.35:0.8);for(const q of [1,-1])mb.poly([[q*0.02,B.at(zf+lf).top-0.03,zf+lf],[q*0.05,B.at(zf-0.3).top-0.05,zf-0.3],[q*0.03,V.x0+fh*0.38,zf-fh*0.24]],[q,0.15,0],X.c0,MID.paint);}
  // шасси
  const W=G.A.W,r=big?clamp(0.32+W/42000,0.42,g6?0.62:0.72):clamp(0.24+W/16000,0.24,0.34),mainZ=g6?-0.05*L:G.gear.wheelZ,mx=wing.length?Math.min(...wing.map(p=>Math.abs(p.x))):k==='cub'?D*1.0:Math.max(b*0.12,D*0.95),my=wing.length?S.f(1,mx,0.4,false)[1]-0.1:k==='cub'?-H*0.42:S.f(1,Math.min(mx,b*0.2),0.4,false)[1]+0.02;
  if(g6){const nz=k==='cub'?zF-L*0.12:zF-L*(big?0.1:0.12);j82Gear(X,mb,out,{r,nr:r*0.8,leg:big?0.1:0.035,pair:big&&W>15000,tw:r*0.5,door:big?1:0,main:[[mx,mainZ,my]],nz,nt:B.at(nz).bot+0.08});}
  else p82Tail(X,mb,out,{r,mx,mainZ,my,k,big,B});return out;}
// хвостовое колесо: главные стойки и колесо у хвоста; самолёт стоит на трёх точках
function p82Tail(X,mb,out,o){const gr=X.G.gear,gy=-gr.gearY,st=[70,73,78],W=[],{r,mx,mainZ:z,my}=o;for(const sd of [1,-1]){const x=sd*mx,yw=gy+r;W.push({x,y:yw,z,r});
    if(o.k==='cub'){a81Tube(mb,[[sd*X.G.fwd*0.4,my,z+0.15],[x,yw,z]],[0.035,0.03],7,X.c0,MID.paint,{rz:2});a81Tube(mb,[[sd*X.G.fwd*0.4,my,z-0.65],[x,yw,z]],[0.028,0.026],7,X.c0,MID.paint,{rz:2});a81Rod(mb,[0,my+0.1,z-0.1],[x*0.98,yw,z],0.022,st,MID.metal,6);}
    else{const w=o.big?r*0.42:0;if(w)for(const q of [1,-1])a81Rod(mb,[x+q*w,my,z-0.15],[x+q*w,yw,z],0.06,st,MID.metal,8);else a81Rod(mb,[x*0.98,my,z-0.05],[x,yw,z],0.045,st,MID.metal,8);a81Rod(mb,[x,my,z-(my-yw)*0.75],[x,yw+(my-yw)*0.25,z],o.big?0.045:0.025,st,MID.metal,6);
      if(!o.big){const d=[[x*1.06,my,z+0.22],[x*1.06,my,z-0.22],[x*1.07,yw+0.02,z-0.16],[x*1.07,yw+0.02,z+0.16]];for(const q of [1,-1])mb.poly(d,[q*sd,0,0],X.under,MID.paint);}}}
  const rt=o.big?clamp(r*0.5,0.2,0.32):0.1,zs=gr.skidZ,yt=-gr.skidY+rt;W.push({x:0,y:yt,z:zs,r:rt});a81Rod(mb,[0,o.B.at(zs+0.25).bot+0.08,zs+0.25],[0,yt,zs],o.big?0.05:0.025,st,MID.metal,6);out.wheelsList=W;}
{const f0=a81Mono;a81Mono=function(X,mb){const K=X.G.j82;if(!K||!K.prop)return f0.apply(this,arguments);j82Paint(X,K,X.y);return j82Prop(X,mb);};}
A81_SCHEMES.fl=1;
