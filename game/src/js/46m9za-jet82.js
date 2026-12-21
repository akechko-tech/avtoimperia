/* ================= 0.82 · 3D: РЕАКТИВНЫЕ САМОЛЁТЫ, ЛАЙНЕРЫ И ВЕРТОЛЁТЫ — СВОИ ПРОПОРЦИИ ПО ГОДАМ (заказ сессии «авиация») =================
   Было: у всех реактивных один фюзеляж шириной 1,15 м и не длиннее 24 м — «Боинг 747» с размахом 58 м выходил планером с тонким телом и без моторов,
   истребители стояли на ногах в рост человека, «Конкорд» — летающее крыло с отдельной трубой, у вертолёта балка вдвое длиннее корпуса.
   Теперь длина, фюзеляж, крыло, хвост, моторы и шасси — по назначению, году и числу моторов:
     fj — первые реактивные (1944–49): гондолы под прямым крылом или заборник в носу;
     fsw — стреловидные: до 1953 — заборник в носу и 35°, 1953–57 — плоский заборник и 45°, с 1958 — острый нос и заборники по бортам;
     f4g — четвёртое поколение: коробчатые заборники, наплыв крыла, два киля у двухмоторных;
     fjl — узкофюзеляжные: 4 мотора на пилонах; 3 — в хвосте, Т-образное оперение; 2 — в хвосте (до 1983) или под крылом; fwb — широкие, у
     четырёхмоторного — верхняя палуба, у трёхмоторного — мотор в киле; fsst — «оживальное» крыло и моторы парами под ним; fhe — вертолёт.
   Физика полёта (105h-air.js, 41l) берёт из геометрии размах, высоту стойки и базу шасси: размах и база прежние, меняется высота стойки. */
const J82={fj:1,fsw:1,f4g:1,fjl:1,fwb:1,fsst:1,fhe:1};
// вид: по схеме, году и числу моторов; Lk — длина к размаху, D/H — фюзеляж, sw — тангенс стреловидности, tp — сужение, belly — от земли до брюха
function j82Kind(G,md,y){const f=G.f,n=Math.max(1,G.n||1),b=G.b;
  if(f==='fhe')return {k:'heli'};
  if(f==='fj')return {k:'fj',pods:n>=2,Lk:0.88,D:1.12,H:1.4,sw:n>=2?0.28:0.16,tp:0.5,belly:0.72,nose:0.44};
  if(f==='fsw')return y<1953?{k:'sab',Lk:1.02,D:1.32,H:1.62,sw:0.7,tp:0.5,belly:0.8,nose:0.46}:y<1958?{k:'cent',Lk:1.24,D:1.42,H:1.6,sw:1,tp:0.28,belly:0.9,nose:0.5}:{k:'mach2',two:n>=2,Lk:1.62,D:1.46,H:1.66,sw:0.92,tp:0.22,belly:0.95,nose:0.5};
  if(f==='f4g')return {k:'f4g',two:n>=2,Lk:n>=2?1.55:1.6,D:n>=2?1.62:1.35,H:1.62,sw:0.9,tp:0.22,belly:0.95,nose:0.5};
  if(f==='fsst')return {k:'sst',Lk:1.95,D:clamp(b*0.084,2.4,3),H:clamp(b*0.095,2.7,3.3),belly:clamp(b*0.1,2.6,3.6),nose:0.53};
  if(f==='fwb')return {k:'liner',wide:1,n,eng:n===3?'wing2fin':'wing',hump:n>=4,Lk:n>=4?1.14:n===3?1.1:1.15,D:clamp(b*0.105,5,6.5),H:clamp(b*0.108,5.1,6.7),sw:n>=4?0.8:0.68,tp:0.27,belly:2.1,nose:0.46};
  const rear=n===3||n===2&&y<1983;return {k:'liner',n,eng:rear?'rear':'wing',Lk:n===2?(rear?1.12:1.08):n===3?1.3:1.05,D:clamp(b*0.1,2.9,3.95),H:clamp(b*0.105,3.1,4.15),sw:y<1955?0.36:n===2&&!rear?0.47:rear?0.5:0.7,tp:0.27,belly:rear?1.05:1.5,nose:rear?0.53:0.46};}
{const f0=air3dGeo;air3dGeo=function(md,y){const G=f0.apply(this,arguments);if(!G||!J82[G.f]||G.j82)return G;try{j82Geo(G,md,y);}catch(e){errQuiet(e);}return G;};}
function j82Geo(G,md,y){const K=j82Kind(G,md,y),b=G.b,gr=Object.assign({},G.gear);G.j82=K;
  if(K.k==='heli'){const R=b/2,W=clamp(R*0.24,1.25,2.35),H=clamp(R*0.26,1.45,2.3),Lc=clamp(R*0.72,3.2,8.2);Object.assign(K,{R,W,H,Lc,zF:Lc*0.6,zE:-R*1.2,belly:y>=1965&&R>6?0.55:0.5});
    G.fwd=W;G.fh=H;G.zc=K.zF-Lc*0.24;G.eye=[W*0.22,H*0.22,G.zc];G.zNose=K.zF;G.L=K.zF-K.zE;G.zn=G.zf=K.zF-0.2;G.zt=K.zE;gr.gearY=H/2+K.belly;gr.skidY=gr.gearY;}
  else{const L=b*K.Lk,zF=L*K.nose,D=K.D,H=K.H;Object.assign(K,{L,zF,zT:zF-L});G.L=L;G.fwd=D;G.fh=H;G.zn=zF-0.1;G.zf=zF-0.08;G.zt=K.zT;G.zNose=zF;
    const liner=K.k==='liner'||K.k==='sst';G.zc=liner?zF-(K.k==='sst'?L*0.1:Math.max(2.1,D*0.62)):zF-L*(K.k==='fj'?0.36:K.k==='sab'?0.27:0.26);
    G.eye=liner?[0.45,K.hump?H*0.56:H*0.2,G.zc]:[0,H*0.62,G.zc];gr.gearY=H/2+K.belly;gr.skidY=gr.gearY;
    // моторы под крылом (для старых мест, где смотрят G.pods)
    G.pods=K.eng&&/^wing/.test(K.eng)||K.pods?[1,-1].map(s=>[s*b*0.17,-H*0.3,0]):[];}
  gr.gp=0;gr.zNose=G.zNose;gr.len=G.L;G.gear=gr;return G;}
/* ---------- цвета: полотняный цвет по умолчанию у реактивного — некрашеный металл, шаровая краска или белый верх лайнера ---------- */
function j82Paint(X,K,y){const def=(X.md.paint||'#d9cfb2').toLowerCase()==='#d9cfb2',lin=K.k==='liner'||K.k==='sst';
  if(def){if(lin){X.c0=[232,234,236];X.under=y<1975?[172,176,180]:[205,208,211];X.trim=hex2rgb('#1f4f8a');}
    else if(K.k==='heli'){X.c0=X.mil?hex2rgb('#5a6248'):[214,216,218];X.under=a81mul(X.c0,0.9);X.trim=hex2rgb('#b8322a');}
    else if(K.def82){X.c0=K.def82[0];X.under=K.def82[1];X.trim=K.def82[2]||[31,79,138];}
    else if(X.mil&&y>=1962){X.c0=[142,150,158];X.under=[176,182,188];}else{X.c0=[196,200,204];X.under=[178,182,186];}}
  else{X.trim=a81mul(X.c0,0.55);if(lin){X.trim=X.c0;X.c0=[232,234,236];X.under=y<1975?[172,176,180]:[205,208,211];}}
  X.skin82=MID.paint;/* «металл» без отражений чернеет — некрашеный алюминий светлой краской */X.skinM=X.skin82;X.metalSkin=X.skin82===MID.metal;X.dark=[26,26,28];}
/* ---------- несущая поверхность: корневая и концевая хорда, стреловидность, законцовка со скруглением; вертикальная — киль ---------- */
// o: x0,x1 (или высоты), cr,ct, tan (передняя кромка), zR (кромка у корня), y0,dh, th; vert — по высоте; kink — излом задней кромки
function j82Plan(o){const n=x=>a81c((x-o.x0)/(o.x1-o.x0),0,1),t0=o.tip||0.94,tip=s=>s>t0?Math.sqrt(Math.max(0.04,1-Math.pow((s-t0)/(1-t0),2)*0.96)):1;
  const zL=o.zL||(x=>o.zR-(x-o.x0)*o.tan),raw=o.ch||(x=>o.cr+(o.ct-o.cr)*n(x)+(o.kink?Math.max(0,1-n(x)/0.36)*o.kink:0)),c=x=>Math.max(0.1,raw(x)*tip(n(x))),zLE=x=>zL(x)-(raw(x)-c(x))*0.75;
  const f=(sd,x,u,up)=>{const q=c(x),t=a81Foil(u,o.th*(1-0.25*n(x)),o.cm||0,up)*q,z=zLE(x)-q*u;return o.vert?[(o.xc||0)*sd+(o.cant||0)*sd*(x-o.x0)+(up?1:-1)*a81Foil(u,o.th,0,true)*q,x,z]:[sd*x,o.y0+(x-o.x0)*(o.dh||0)+t,z];};
  return {c,zLE,f,o};}
const j82Xs=(a,b,n,add)=>{const r=[];for(let k=0;k<=n;k++)r.push(a+(b-a)*Math.sin(k/n*Math.PI/2));(add||[]).forEach(v=>r.push(v));return r.sort((p,q)=>p-q);};
function j82Skin(X,mb,S,sd,xs,u0,u1,nU,col,caps){a81Skin(mb,xs,(x,u,up)=>S.f(sd,x,u,up),u0,u1,nU,{col:(i,j,up,x)=>typeof col==='function'?col(up,x):col,mat:X.skin82,capA:caps&&caps[0],capB:caps===undefined?X.c0:caps[1]});}
/* ---------- гондола реактивного мотора: кромка заборника, вентилятор, сопло ---------- */
function j82Pod(X,mb,c,R,len,col,o){o=o||{};const [x,y,z]=c,fan=o.fan,m=X.skin82;
  a81Rev(mb,c,[[0,R*0.86],[-0.03*len,R*0.97],[-0.1*len,R],[-0.4*len,R*0.99],[-(fan?0.62:0.8)*len,R*0.86],[-(fan?0.64:0.92)*len,R*(fan?0.78:0.62)]],col,m,20);
  a81Rev(mb,c,[[0.004*len,R*0.87],[0.012*len,R*0.93],[-0.02*len,R*0.985]],[196,200,204],MID.metal,20);
  a81Rev(mb,c,[[-0.01*len,R*0.84],[-0.14*len,R*0.8],[-0.14*len,0.02]],[24,25,28],MID.matte,18);
  a81Rev(mb,c,[[-0.13*len,R*0.3],[-0.07*len,R*0.16],[-0.03*len,0.01]],[120,124,130],MID.metal,10);
  if(fan){a81Rev(mb,c,[[-0.6*len,R*0.62],[-0.82*len,R*0.5],[-0.92*len,R*0.38],[-0.92*len,0.02]],[92,94,98],MID.metal,14);a81Rev(mb,c,[[-0.9*len,R*0.24],[-len,0.02]],[70,70,74],MID.metal,10);}
  else a81Rev(mb,c,[[-0.9*len,R*0.6],[-len,R*0.5],[-0.96*len,R*0.4],[-0.9*len,0.02]],[60,58,60],MID.metal,14);void x;void y;void z;}
// пилон: пластина от гондолы к крылу
function j82Pylon(X,mb,x,z0,z1,yb,yt0,yt1,w){const P=[[z0,yb],[z0-(z0-z1)*0.12,yt0],[z1,yt1],[z1+(z0-z1)*0.2,yb]];for(const s of [1,-1])mb.poly(P.map(([z,y])=>[x+s*w,y,z]),[s,0,0],X.under,X.skin82);mb.poly([[x-w,yb,z0],[x+w,yb,z0],[x+w,yt0,P[1][0]],[x-w,yt0,P[1][0]]],[0,0.3,1],X.under,X.skin82);}
/* ---------- хвост: стабилизатор с рулём высоты, киль с рулём направления ---------- */
function j82Tail(X,mb,out,H,V){const h=j82Plan(H),v=j82Plan(Object.assign({vert:1},V)),el=new MB(),uh=H.all?0:0.7,xs=j82Xs(H.x0,H.x1,7),zh=H.all?h.zLE(H.x0)-h.c(H.x0)*0.5:h.zLE((H.x0+H.x1)/2)-h.c((H.x0+H.x1)/2)*uh,yh=H.y0+(H.all?0:(H.x1-H.x0)/2*(H.dh||0)),col=up=>up?X.c0:X.under;
  if(!H.all)for(const sd of [1,-1])j82Skin(X,mb,h,sd,xs,0,uh,5,col);
  for(const sd of [1,-1]){const S={f:(s,x,u,up)=>{const p=h.f(s,x,u,up);return [p[0],p[1]-yh,p[2]-zh];}};j82Skin(X,el,S,sd,xs,uh,1,H.all?6:4,col,[X.c0,X.c0]);}
  out.elev=a81M(el,'elev');out.elevH=[0,yh,zh];
  const hs=j82Xs(V.x0,V.x1,8),fc=(up,y)=>V.trim&&(y-V.x0)/(V.x1-V.x0)>(V.trim0||0)?V.trim:X.c0;
  if(V.twin){for(const sd of [1,-1])j82Skin(X,mb,j82Plan(Object.assign({vert:1},V,{xc:V.twin,cant:V.cant||0})),sd,hs,0,1,7,fc);out.rud=null;}
  else{const ur=0.72,ym=(V.x0+V.x1)/2,zr=v.zLE(ym)-v.c(ym)*ur,rm=new MB(),S={f:(s,x,u,up)=>{const p=v.f(s,x,u,up);return [p[0],p[1],p[2]-zr];}};j82Skin(X,mb,v,1,hs,0,ur,5,fc);j82Skin(X,rm,S,1,hs,ur,1,4,fc,[X.c0,X.c0]);out.rud=a81M(rm,'rud');out.rudH=[0,0,zr];}
  if(X.marked&&(X.mk.cross||X.mk.star)&&!V.twin){const hh=V.x0+(V.x1-V.x0)*0.5,zz=v.zLE(hh)-v.c(hh)*0.38,r=Math.min(0.34,(V.x1-V.x0)*0.2);for(const sd of [1,-1])X.mark(mb,sd*(V.th*v.c(hh)*0.5+0.01),hh,zz,r,[sd,0,0]);}
  return {h,v};}
/* ---------- шасси: тележки у тяжёлых, одиночные колёса у лёгких ---------- */
function j82Gear(X,mb,out,o){const gy=-X.G.gear.gearY,st=[196,198,200],W=[],r=o.r,nr=o.nr||r*0.78;
  const leg=(x,z,top,bog)=>{const y0=gy+r;a81Rod(mb,[x*0.97,top,z],[x,y0,z],o.leg||0.06,st,MID.metal,8);a81Rod(mb,[x*0.97,top-(top-y0)*0.1,z+(top-y0)*0.5],[x,y0+(top-y0)*0.35,z],(o.leg||0.06)*0.5,st,MID.metal,6);
    const w=o.tw||r*0.5;if(bog)for(const dz of [r*1.12,-r*1.12]){for(const dx of [w,-w])W.push({x:x+dx,y:y0,z:z+dz,r});a81Rod(mb,[x-w,y0,z+dz],[x+w,y0,z+dz],r*0.13,st,MID.metal,6);}
    else if(o.pair){for(const dx of [w,-w])W.push({x:x+dx,y:y0,z,r});a81Rod(mb,[x-w,y0,z],[x+w,y0,z],r*0.13,st,MID.metal,6);}else W.push({x,y:y0,z,r});
    const s=Math.sign(x),d=[[x+s*(w+r*0.35),top,z+r*0.9],[x+s*(w+r*0.35),top,z-r*0.9],[x+s*(w+r*0.55),y0+(top-y0)*0.35,z-r*0.7],[x+s*(w+r*0.55),y0+(top-y0)*0.35,z+r*0.7]];if(o.door!==0)for(const q of [1,-1])mb.poly(d,[q*s,0,0],X.under,MID.paint);};
  for(const m of o.main)for(const sd of [1,-1])leg(sd*m[0],m[1],m[2],o.bog);
  const yn=gy+nr;a81Rod(mb,[0,o.nt,o.nz+0.05],[0,yn,o.nz],(o.leg||0.06)*0.8,st,MID.metal,8);if(o.pair||o.bog){for(const dx of [nr*0.42,-nr*0.42])W.push({x:dx,y:yn,z:o.nz,r:nr});}else W.push({x:0,y:yn,z:o.nz,r:nr});
  for(const s of [1,-1]){const x=s*(nr*0.9),d=[[x,o.nt,o.nz+nr],[x,o.nt,o.nz-nr],[x*1.1,o.nt-(o.nt-yn)*0.45,o.nz-nr*0.8],[x*1.1,o.nt-(o.nt-yn)*0.45,o.nz+nr*0.8]];for(const q of [1,-1])mb.poly(d,[q*s,0,0],X.under,MID.paint);}
  out.wheelsList=W;}
/* ---------- знаки на крыле и борту ---------- */
function j82Marks(X,mb,S,B,o){if(!X.marked)return;const x1=S.o.x1,xm=o.x0+(x1-o.x0)*0.62,zm=S.zLE(xm)-S.c(xm)*0.5,r=Math.min(S.c(xm)*0.3,0.75),sy=(x,z,up)=>{const ax=Math.abs(x),u=a81c((S.zLE(ax)-z)/S.c(ax),0.03,0.97);return S.f(1,ax,u,up)[1]+(up?0.004:-0.004);};
  for(const sd of [1,-1]){X.mark(mb,sd*xm,0,zm,r,[0,1,0],(x,z)=>sy(x,z,true));X.mark(mb,sd*xm,0,zm,r,[0,-1,0],(x,z)=>sy(x,z,false));X.mark(mb,0,o.my||0,o.mz,Math.min(B.at(o.mz).hT*0.62,0.55),[sd,0,0],null,(yq,zq)=>sd*(B.side(zq,yq)+0.006));}}
// крыло с элероном: W для a81Aileron берётся из плана
function j82Wing(X,mb,out,S,o){o=o||{};const x0=S.o.x0,x1=S.o.x1,xa=x0+(x1-x0)*0.66,xb=x0+(x1-x0)*0.93,uc=x=>x>xa-1e-6&&x<xb+1e-6?0.78:1,xs=j82Xs(x0,x1,o.n||12,[xa-0.02,xa,xb,xb+0.02]),col=(up)=>up?(o.top||X.c0):X.under;
  for(const sd of [1,-1])j82Skin(X,mb,S,sd,xs,0,o.noail?1:uc,o.nU||7,col);
  if(o.noail){out.ail=null;return;}const am=new MB(),xm=(xa+xb)/2,zh=S.zLE(xm)-S.c(xm)*0.78,yh=S.f(1,xm,0.78,true)[1]-0.01,F={f:(s,x,u,up)=>{const p=S.f(1,x,u,up);return [p[0],p[1]-yh,p[2]-zh];}},ax=[];for(let k=0;k<=5;k++)ax.push(xa+(xb-xa)*k/5);
  j82Skin(X,am,F,1,ax,0.78,1,4,col,[X.c0,X.c0]);out.ail=a81M(am,'ail');out.ailH=[xm,yh,zh];out.ailX=[xa,xb];}
// корневая кромка так, чтобы четверть средней хорды крыла легла в центр тяжести (z=zq)
function j82Root(o,zq){const l=o.ct/o.cr,sp=o.x1-o.x0,yb=sp/3*(1+2*l)/(1+l),cm=2/3*o.cr*(1+l+l*l)/(1+l);return zq+yb*o.tan+cm*0.25;}

/* ================= ИСТРЕБИТЕЛИ ================= */
function j82Fighter(X,mb){const G=X.G,K=G.j82,y=X.y,{L,zF,zT,D,H,k}=K,b=G.b,out={},side=k==='mach2'||k==='f4g',zc=G.zc,hole=!side&&!K.pods;
  const T={fj:K.pods?[[0,0.03,0.0,-0.06,2],[0.03,0.22,0.12,-0.2,2],[0.1,0.55,0.3,-0.38,2.1],[0.22,0.9,0.46,-0.49,2.2],[0.38,1,0.5,-0.5,2.3],[0.6,0.86,0.44,-0.42,2.2],[0.8,0.5,0.32,-0.18,2.1],[1,0.08,0.2,0.08,2]]
      :[[0,0.5,0.24,-0.3,2],[0.02,0.6,0.3,-0.36,2],[0.14,0.9,0.44,-0.48,2.2],[0.36,1,0.5,-0.5,2.3],[0.6,0.84,0.42,-0.4,2.2],[0.84,0.5,0.28,-0.22,2],[1,0.34,0.2,-0.14,2]],
    sab:[[0,0.46,0.16,-0.34,2.1],[0.012,0.55,0.22,-0.39,2.1],[0.1,0.84,0.38,-0.47,2.2],[0.25,0.98,0.47,-0.5,2.3],[0.5,1,0.5,-0.49,2.3],[0.7,0.86,0.42,-0.4,2.2],[0.88,0.62,0.3,-0.3,2],[1,0.5,0.24,-0.24,2]],
    cent:[[0,0.56,0.02,-0.3,2.6],[0.01,0.62,0.05,-0.34,2.6],[0.1,0.82,0.28,-0.45,2.4],[0.26,0.98,0.46,-0.5,2.4],[0.55,1,0.5,-0.49,2.4],[0.78,0.86,0.42,-0.4,2.3],[0.92,0.66,0.32,-0.32,2],[1,0.56,0.27,-0.27,2]],
    mach2:[[0,0.01,-0.08,-0.1,2],[0.03,0.13,0.0,-0.2,2],[0.1,0.42,0.18,-0.36,2.1],[0.18,0.66,0.34,-0.45,2.2],[0.3,0.8,0.46,-0.5,2.3],[0.5,0.96,0.5,-0.5,2.6],[0.74,1,0.42,-0.44,2.6],[0.9,0.84,0.34,-0.32,2.4],[1,0.7,0.28,-0.24,2.4]],
    f4g:[[0,0.01,-0.1,-0.12,2],[0.03,0.13,-0.02,-0.22,2],[0.1,0.4,0.16,-0.36,2.1],[0.18,0.62,0.32,-0.46,2.2],[0.3,0.74,0.46,-0.5,2.3],[0.46,0.95,0.48,-0.5,2.8],[0.74,1,0.38,-0.46,3],[0.9,0.92,0.3,-0.34,2.8],[1,0.8,0.24,-0.22,2.6]]}[k];
  const B=a81Body(T,zF,zT,D,H,false,null,0);out.B=B;const zz=[],nz=40;for(let i=0;i<=nz;i++)zz.push(zF-L*Math.pow(i/nz,1.12));const Kr=24,rad=side?zF-L*0.115:1e9;
  a81FuselageSkin(X,mb,B,zz,Kr,(i,j)=>{if(side&&zz[i]>rad)return [58,62,68];const a=j/Kr*6.2832-1.5708;return Math.sin(a)<-0.35?X.under:X.c0;},{mat:X.skin82,capA:hole?X.dark:X.c0,capB:X.dark});
  if(hole){const s=B.at(zF),rg=a81Ring(zF+0.005,0,s.cy,s.w,s.hT,s.hB,22,s.nT,s.nB);a81Tube(mb,rg.concat([rg[0]]),0.035,6,[204,208,212],MID.metal);
    const inr=q=>a81Ring(zF-q,0,s.cy,s.w*0.9,s.hT*0.88,s.hB*0.88,18,s.nT,s.nB);a81Grid(mb,[inr(-0.012),inr(-0.01)],{c:[14,14,16],mat:MID.matte,ctr:()=>[0,s.cy,zF-1],capA:[14,14,16]});
    if(k==='cent')a81Rod(mb,[0,s.cy-s.hB-0.02,zF-0.1],[0,s.cy-s.hB+0.02,zF+1.1],0.018,[70,72,76],MID.metal,6);}
  if(side||K.pods)a81Rod(mb,[0,B.at(zF).cy,zF-0.05],[0,B.at(zF).cy,zF+0.55],0.018,[70,72,76],MID.metal,6);
  a81Canopy(X,mb,B,zc,X.c0,side?0.86:1);X.pilot(0,H*0.4,zc);
  // заборники по бортам: коробка от кабины до середины фюзеляжа
  if(side){const zi=zc-L*(k==='f4g'?0.055:0.085),ze=zi-L*0.42,x0=B.at(zi).w,rows=[],ctr=[],bx=k==='f4g'?0.3:0.24,n=9;for(let i=0;i<=n;i++){const t=i/n,z=zi-(zi-ze)*t,s=B.at(z),w=bx*(t<0.05?1:1-0.55*Math.pow(t,1.6)),h=H*(k==='f4g'?0.33:0.3)*(1-0.25*t);rows.push([Math.max(x0*0.9,s.w)+w*0.55-0.1*t,-H*0.04,z,w,h]);}
    for(const sd of [1,-1]){const R=rows.map(q=>a81Ring(q[2]+(k==='f4g'&&q===rows[0]?0:0),sd*q[0],q[1],q[3],q[4],q[4],18,k==='f4g'?6:3.2,k==='f4g'?6:3.2));if(k==='f4g')R[0]=R[0].map(p=>[p[0],p[1],p[2]+(p[1]-rows[0][1])*0.45]);
      a81Grid(mb,R,{col:(i,j)=>j/18>0.56&&j/18<0.94||j/18<0.08?X.under:X.c0,mat:X.skin82,ctr:i=>[sd*rows[i][0],rows[i][1],rows[i][2]],capA:[18,18,20]});a81Tube(mb,R[0].concat([R[0][0]]),0.02,5,[176,180,184],MID.metal);}}
  // сопла
  {const xs=K.two?[D*0.22,-D*0.22]:[0],s=B.at(zT),rn=K.two?D*0.21:Math.min(s.w,s.hT)*(side?1.05:0.92);if(!K.pods)for(const x of xs){const c=[x,s.cy,zT];a81Rev(mb,c,[[0.25,rn*1.02],[-0.05,rn*1.0],[-0.42,rn*0.82],[-0.4,rn*0.72],[-0.05,rn*0.6],[-0.05,0.02]],[72,70,72],MID.metal,18);}}
  // крыло
  const x0=side?D*0.42:D*0.36,ar=k==='fj'?0:1,cm=G.ch*(1+0.1*ar),W={x0,x1:b/2,tan:K.sw,th:k==='fj'?0.11:k==='sab'?0.095:0.055,cm:k==='fj'?0.02:0.01,y0:k==='f4g'?H*0.12:side?-H*0.1:-H*0.26,dh:k==='fj'?0.09:k==='sab'?0.05:k==='mach2'?-0.02:0};
  const cr=2*cm/(1+K.tp);W.cr=cr;W.ct=cr*K.tp;W.zR=j82Root(W,-0.02*L);const S=j82Plan(W);j82Wing(X,mb,out,S);
  if(k==='f4g')for(const sd of [1,-1]){const zR=S.zLE(x0),P=[[sd*(x0+0.42),W.y0,zR-0.4],[sd*x0,W.y0,zR-0.1],[sd*(x0-0.1),W.y0,zR+L*0.17],[sd*(x0+0.08),W.y0,zR+L*0.12]];for(const q of [1,-1])mb.poly(P.map(p=>[p[0],p[1]+q*0.02,p[2]]),[0,q,0],q>0?X.c0:X.under,X.skin82);}
  j82Marks(X,mb,S,B,{x0,mz:zT+L*(side?0.2:0.3),my:B.at(zT+L*(side?0.2:0.3)).cy});
  // гондолы первых реактивных — под крылом
  if(K.pods)for(const sd of [1,-1]){const x=sd*b*0.165,ax=Math.abs(x),Rp=0.43,yv=S.f(1,ax,0.35,false)[1]-Rp*0.72,z=S.zLE(ax)+0.75;j82Pod(X,mb,[x,yv,z],Rp,3.7,X.c0,{});}
  // хвост
  {const hs=b*(k==='fj'?0.17:0.2),hc=hs*(k==='fj'?0.62:0.72),s=B.at(zT+hc*0.9),fh=b*(k==='fj'?0.15:k==='sab'?0.17:0.185),all=k!=='fj'&&k!=='sab',ty=k==='fj'?s.top+fh*0.22:k==='sab'?s.cy+s.hT*0.5:k==='cent'?s.cy-s.hT*0.4:s.cy,hx=s.w*0.6;
    const cF=fh*(side?1.15:1.1),zv=zT+cF*(side?1.35:1.25);j82Tail(X,mb,out,{x0:all?s.w*0.85:0.04,x1:hs+(all?s.w*0.7:0),cr:hc*1.25,ct:hc*0.5,tan:Math.max(0.2,K.sw*0.95),zR:zT+hc*(all?1.0:1.25),y0:ty,dh:k==='sab'?0.15:0,th:0.06,all},
      {x0:s.top-0.12,x1:s.top+fh,cr:cF*1.15,ct:cF*0.48,tan:k==='fj'?0.45:0.95,zR:zv,th:0.06,twin:K.two&&k==='f4g'?D*0.44:0,cant:0.03});void hx;}
  if(X.P.a&&X.P.a.gun>=0.6&&!side)for(const sd of [1,-1])for(let i=0;i<3;i++)a81Rod(mb,a81Surf(B,zF-L*0.12,sd>0?-0.1-i*0.2:Math.PI+0.1+i*0.2,0.0),a81add(a81Surf(B,zF-L*0.12,sd>0?-0.1-i*0.2:Math.PI+0.1+i*0.2,0.02),[0,0,0.25]),0.022,[40,40,44],MID.metal,6);
  // подвески: ракеты под крылом с 1956 года
  if(X.mil&&y>=1956)for(const sd of [1,-1]){const x=x0+(b/2-x0)*0.55,yv=S.f(1,x,0.4,false)[1]-0.2,z=S.zLE(x)+0.3,c=[sd*x,yv,z];a81Rev(mb,c,[[0,0.01],[-0.18,0.06],[-0.3,0.065],[-2.6,0.065],[-2.65,0.01]],[232,232,230],MID.paint,8);for(let q=0;q<4;q++){const a=q/4*6.2832+0.78,ca=Math.cos(a),sa=Math.sin(a);for(const w of [1,-1])mb.poly([[c[0],c[1],z-2.2],[c[0]+ca*0.24,c[1]+sa*0.24,z-2.45],[c[0]+ca*0.24,c[1]+sa*0.24,z-2.6],[c[0],c[1],z-2.6]],[-sa*w,ca*w,0],[210,210,208],MID.paint);}a81Rod(mb,[c[0],yv+0.05,z-1.2],[c[0],yv+0.2,z-1.25],0.04,X.under,MID.paint,6);}
  j82Gear(X,mb,out,{r:0.33,nr:0.26,leg:0.05,main:[[Math.max(D*0.62,b*0.115),-0.055*L,W.y0-0.05]],nz:zF-L*(side?0.24:0.2),nt:B.at(zF-L*(side?0.24:0.2)).bot+0.1});
  return out;}

/* ================= ЛАЙНЕРЫ ================= */
function j82Windows(X,mb,B,z0,z1,sp,a,h,w){const gl=[44,58,70];for(let z=z0;z>z1;z-=sp)for(const sd of [1,-1]){const s=B.at(z),y=s.cy+s.hT*Math.sin(a),x=q=>sd*(B.side(q[1],q[0])+0.012),P=[[y-h/2,z+w/2],[y-h/2,z-w/2],[y+h/2,z-w/2],[y+h/2,z+w/2]].map(q=>[x(q),q[0],q[1]]);mb.poly(P,[sd,0.1,0],gl,MID.glass);}}
function j82Cockpit(X,mb,B,zc,len,ang,dy){const sh=[34,42,50];for(const sd of [1,-1])for(let i=0;i<3;i++){const a0=Math.PI/2-0.05-i*ang/3,a1=Math.PI/2-0.05-(i+1)*ang/3+0.05,q=(z,a)=>a81Surf(B,z,sd>0?a:Math.PI-a,0.014),k=i*len*0.16,P=[q(zc+len*0.5-k,a0),q(zc+len*0.5-k-len*0.1,a1),q(zc-len*0.45-k,a1),q(zc-len*0.35-k,a0)];mb.poly(P,[sd*(0.25+i*0.35),0.8-i*0.25,0.6-i*0.25],sh,MID.glass);}void dy;}
function j82Liner(X,mb){const G=X.G,K=G.j82,y=X.y,{L,zF,zT,D,H}=K,b=G.b,out={},P=X.P,rear=K.eng==='rear',hump=K.hump,nl=clamp(D*1.55/L,0.07,0.16),e=P.e,trim=X.trim||[31,79,138],fan=(e.hp||0)>9000||y>=1968;
  const n=(v)=>v*nl;let T=[[0,0.03,-0.1,-0.16,2],[n(0.05),0.2,-0.0,-0.26,2],[n(0.18),0.42,0.14,-0.36,2],[n(0.38),0.66,0.31,-0.44,2],[n(0.62),0.85,0.43,-0.485,2],[n(0.85),0.96,0.485,-0.5,2],[n(1.1),1,0.5,-0.5,2]];
  if(hump){T=[[0,0.03,-0.12,-0.18,2],[n(0.05),0.2,0.0,-0.28,2],[n(0.16),0.42,0.2,-0.38,2],[n(0.32),0.64,0.44,-0.45,2],[n(0.55),0.84,0.62,-0.49,2.05],[n(0.85),0.97,0.7,-0.5,2.1],[n(1.2),1,0.72,-0.5,2.15],[0.24,1,0.7,-0.5,2.15],[0.31,1,0.58,-0.5,2.05],[0.36,1,0.5,-0.5,2]];}
  T=T.concat([[0.62,1,0.5,-0.5,2],[0.7,0.99,0.5,-0.47,2],[0.8,0.84,0.49,-0.3,2],[0.9,0.55,0.46,-0.04,2],[0.96,0.32,0.42,0.12,2],[1,0.12,0.34,0.22,2]]);
  const B=a81Body(T,zF,zT,D,H,false,null,0);out.B=B;const zz=[],nz=54;for(let i=0;i<=nz;i++){const t=i/nz;zz.push(zF-L*(t<0.35?Math.pow(t/0.35,1.7)*0.2:0.2+(t-0.35)/0.65*0.8));}
  const Kr=26,sY=H*0.02,cg=X.md.role==='bomb'||P.k.mail;
  a81FuselageSkin(X,mb,B,zz,Kr,(i,j)=>{const a=(j+0.5)/Kr*6.2832-1.5708,s=Math.sin(a);return s<-0.12?X.under:s<0.1?trim:X.c0;},{mat:MID.paint,capA:X.c0,capB:X.dark});
  // окна салона, верхняя палуба, двери, кабина
  const zW=zF-L*nl*1.25,zE=zT+L*0.24;if(!cg)j82Windows(X,mb,B,zW,zE,Math.max(0.95,L/62),0.27,0.42,0.28);
  if(hump)for(let z=zF-L*0.115;z>zF-L*0.27;z-=1.25)for(const sd of [1,-1]){const yy=H*0.52,q=(z1,y1)=>[sd*(B.side(z1,y1)+0.012),y1,z1];mb.poly([q(z+0.14,yy-0.2),q(z-0.14,yy-0.2),q(z-0.14,yy+0.2),q(z+0.14,yy+0.2)],[sd,0.4,0],[44,58,70],MID.glass);}
  for(const z of [zW+0.9,(zW+zE)/2,zE-0.6])for(const sd of [1,-1]){const pts=[[z-0.5,-H*0.14],[z+0.5,-H*0.14],[z+0.5,H*0.24],[z-0.5,H*0.24],[z-0.5,-H*0.14]].map(q=>[sd*(B.side(q[0],q[1])+0.012),q[1],q[0]]);a81Tube(mb,pts,0.018,4,[120,126,132],MID.matte);}
  j82Cockpit(X,mb,B,hump?zF-L*nl*0.5:zF-L*nl*0.38,Math.max(1.0,D*0.28),1.35);
  // крыло: с изломом задней кромки у корня
  const x0=D*0.36,W={x0,x1:b/2,tan:K.sw,th:0.115,cm:0.02,y0:-H*0.3,dh:rear?0.05:0.095};const cr=2*G.ch*0.94/(1+K.tp);W.cr=cr;W.ct=cr*K.tp;W.kink=cr*0.24;W.zR=j82Root(W,(rear?-0.05:0.0)*L);const S=j82Plan(W);j82Wing(X,mb,out,S,{n:14,top:[196,200,204]});
  // зализ крыла с фюзеляжем
  {const zR=S.zLE(x0),c=S.c(x0),rows=[],ctr=[];for(let i=0;i<=8;i++){const t=i/8,z=zR+c*0.12-c*1.3*t,q=Math.sin(Math.PI*Math.min(1,Math.max(0.03,t))),h=H*0.2*Math.pow(q,0.6),w=D*0.5*Math.pow(q,0.5);rows.push(a81Ring(z,0,-H*0.36,Math.max(0.05,w),h,h*0.95,16,2.6,2.6));ctr.push([0,-H*0.36,z]);}a81Grid(mb,rows,{c:X.under,mat:MID.paint,ctr:i=>ctr[i],capA:X.under,capB:X.under});}
  j82Marks(X,mb,S,B,{x0,mz:zT+L*0.3,my:B.at(zT+L*0.3).cy});
  // моторы
  const Rp=clamp(0.0089*Math.sqrt(Math.max(1200,e.hp||4000)),0.42,K.wide?1.5:1.15),len=Rp*(fan?4.1:5.4),white=[226,228,230];
  if(/^wing/.test(K.eng)){const F=K.n>=4?[0.4,0.7]:[0.34];for(const q of F)for(const sd of [1,-1]){const x=q*b/2,c=S.c(x),z=S.zLE(x)+len*0.62,yb=S.f(1,x,0.12,false)[1],yv=Math.max(-G.gear.gearY+Rp+0.55,yb-Rp*(fan?1.12:1.35));j82Pod(X,mb,[sd*x,yv,z],Rp,len,y<1965?[190,194,198]:white,{fan});j82Pylon(X,mb,sd*x,z-len*0.18,S.zLE(x)-c*0.5,yv+Rp*0.8,yv+Rp*1.02,S.f(1,x,0.5,false)[1]+0.03,Rp*0.1);}}
  const fh=b*(K.wide?0.175:rear?0.17:0.19),cF=fh*(rear?1.1:1.0),sT=B.at(zT+cF*0.9),yT=sT.top;
  if(rear){const zr=zT+L*0.27;for(const sd of [1,-1]){const s=B.at(zr-len*0.4),x=sd*(s.w+Rp*1.25),yv=s.cy+s.hT*0.25;j82Pod(X,mb,[x,yv,zr],Rp,len,white,{fan:0});for(const q of [1,-1])mb.poly([[sd*s.w*0.7,yv+q*0.08,zr-len*0.2],[x,yv+q*0.08,zr-len*0.25],[x,yv+q*0.08,zr-len*0.75],[sd*s.w*0.6,yv+q*0.08,zr-len*0.8]],[0,q,0],white,MID.paint);}}
  if(K.n===3){// средний мотор: заборник у основания киля
    const R3=Rp*0.95,zi=zT+(rear?L*0.2:cF*1.25),yv=rear?yT+R3*0.95:yT+fh*0.34;if(rear){a81Rev(mb,[0,yv,zi],[[0,R3*0.9],[-0.1,R3],[-0.8,R3],[-2.6,R3*0.8],[-4.6,R3*0.35]],X.c0,MID.paint,18);a81Rev(mb,[0,yv,zi],[[0.01,R3*0.86],[-0.3,R3*0.8],[-0.3,0.02]],[22,22,24],MID.matte,16);const s=B.at(zT+0.3);a81Rev(mb,[0,s.cy,zT],[[0.8,R3*0.8],[0,R3*0.78],[-0.5,R3*0.6],[-0.35,0.02]],[70,70,72],MID.metal,16);}
    else j82Pod(X,mb,[0,yv,zi],R3,cF*1.75,X.c0,{fan:0});}
  // хвост: Т-образный у машин с моторами в хвосте
  {const hs=b*(K.wide?0.185:rear?0.16:0.18),hc=hs*0.62,zv=zT+cF*1.5,V={x0:yT-0.35,x1:yT+fh,cr:cF*1.2,ct:cF*(rear?0.72:0.42),tan:rear?0.75:0.82,zR:zv,th:0.09,trim:trim,trim0:0.16};
    const top=j82Plan(Object.assign({vert:1},V)),zTop=top.zLE(V.x1-0.15);j82Tail(X,mb,out,rear?{x0:0.02,x1:hs,cr:hc*1.05,ct:hc*0.45,tan:0.6,zR:zTop+hc*0.12,y0:V.x1-0.05,dh:-0.03,th:0.08}:{x0:sT.w*0.3,x1:hs+sT.w*0.3,cr:hc*1.3,ct:hc*0.45,tan:0.72,zR:zT+hc*1.55,y0:sT.cy+sT.hT*0.25,dh:0.11,th:0.08},V);}
  const heavy=(X.G.A&&X.G.A.W||0)>60000,r=heavy?0.56:0.5,zm=-0.05*L-(rear?0.02*L:0);
  j82Gear(X,mb,out,{r,nr:r*0.86,tw:r*0.62,leg:0.13,pair:1,bog:heavy,main:K.wide&&K.n>=4?[[b*0.09,zm+0.9,-H*0.3],[D*0.28,zm-2.4,-H*0.44]]:[[Math.max(b*0.088,D*0.62),zm,-H*0.3]],nz:zF-L*(rear?0.1:0.13),nt:B.at(zF-L*0.12).bot+0.15});
  return out;}

/* ================= СВЕРХЗВУКОВОЙ ЛАЙНЕР ================= */
function j82Sst(X,mb){const G=X.G,K=G.j82,{L,zF,zT,D,H}=K,b=G.b,out={},trim=X.trim||[31,79,138];
  const T=[[0,0.02,-0.16,-0.18,2],[0.03,0.16,-0.08,-0.26,2],[0.07,0.4,0.1,-0.36,2],[0.115,0.72,0.38,-0.44,2],[0.15,0.92,0.47,-0.49,2],[0.2,1,0.5,-0.5,2],[0.7,1,0.5,-0.5,2],[0.84,0.74,0.46,-0.28,2],[0.95,0.3,0.4,0.08,2],[1,0.05,0.34,0.28,2]];
  const B=a81Body(T,zF,zT,D,H,false,null,0);out.B=B;const zz=[],nz=56;for(let i=0;i<=nz;i++)zz.push(zF-L*Math.pow(i/nz,1.15));
  a81FuselageSkin(X,mb,B,zz,24,(i,j)=>{const s=Math.sin((j+0.5)/24*6.2832-1.5708);return s<0.1&&s>-0.08?trim:X.c0;},{mat:MID.paint,capA:X.c0,capB:X.dark});
  a81Rod(mb,[0,B.at(zF).cy,zF-0.1],[0,B.at(zF).cy,zF+1.2],0.03,[70,72,76],MID.metal,6);j82Windows(X,mb,B,zF-L*0.19,zT+L*0.28,1.05,0.26,0.2,0.16);j82Cockpit(X,mb,B,zF-L*0.118,1.5,1.2);
  // «оживальное» крыло: доля корневой хорды по размаху
  const sh=b81Mono([[0,1],[0.08,0.86],[0.16,0.7],[0.3,0.54],[0.45,0.43],[0.62,0.31],[0.8,0.18],[0.93,0.085],[1,0.04]]),x0=D*0.3,x1=b/2,C=Math.min(G.ch/0.42,L*0.66),zTE=zT+L*0.115,n=x=>a81c((x-x0)/(x1-x0),0,1),te=x=>zTE+C*0.05*n(x);
  const S=j82Plan({x0,x1,cr:C,ct:1,tan:1,th:0.032,cm:0.004,y0:-H*0.34,dh:-0.02,zL:x=>te(x)+C*sh(n(x)),ch:x=>C*sh(n(x))});j82Wing(X,mb,out,S,{n:18,nU:8});out.ail=null;
  j82Marks(X,mb,S,B,{x0,mz:zT+L*0.3,my:0});
  // моторы парами в коробах под крылом
  for(const sd of [1,-1]){const xc=sd*b*0.2,w=b*0.045,h=b*0.031,z0=zTE+C*0.36,z1=zTE+0.4,ys=S.f(1,Math.abs(xc),0.6,false)[1]-h*0.86,rows=[],m=6;for(let i=0;i<=m;i++){const t=i/m,z=z0-(z0-z1)*t;rows.push(a81Ring(z,xc,ys-(t>0.85?0:0),w*(1-0.06*t),h,h*(0.8+0.2*Math.min(1,t*3)),20,7,7));}
    rows[0]=rows[0].map(p=>[p[0],p[1],p[2]+(p[1]-ys)*0.9]);a81Grid(mb,rows,{c:X.under,mat:MID.paint,ctr:i=>[xc,ys,z0-(z0-z1)*i/m],capA:[20,20,22],capB:[40,40,42]});mb.poly([[xc-0.05,ys-h,z0+0.12],[xc+0.05,ys-h,z0+0.12],[xc+0.05,ys+h,z0+h],[xc-0.05,ys+h,z0+h]],[0,0,1],X.under,MID.paint);
    for(const q of [1,-1])a81Rev(mb,[xc+q*w*0.5,ys,z1],[[0.1,h*0.84],[-0.6,h*0.82],[-1.1,h*0.66],[-1.0,h*0.56],[-0.3,0.02]],[84,82,84],MID.metal,16);}
  // киль без стабилизатора; руль высоты — элевоны на задней кромке крыла
  {const fh=b*0.24,cF=fh*1.55,yT=B.at(zT+cF*0.7).top,V={x0:yT-0.4,x1:yT+fh,cr:cF*1.25,ct:cF*0.34,tan:1.35,zR:zT+cF*1.42,th:0.035,trim,trim0:0.3};j82Tail(X,mb,out,{x0:0.02,x1:0.05,cr:0.1,ct:0.05,tan:0,zR:zT+L*0.3,y0:0,th:0.02},V);
    const em=new MB(),xa=x0+0.6,xb=x0+(x1-x0)*0.8,xm=(xa+xb)/2,zh=te(xm)+0.9,yh=S.f(1,xm,0.95,true)[1]-0.02;for(const sd of [1,-1]){const F={f:(s,x,u,up)=>{const q=S.c(x),u0=1-0.95/q,p=S.f(1,x,u0+(1-u0)*u,up);return [s*x,p[1]-yh+(up?0.03:-0.03)*(1-u),p[2]-zh-u*0.12];}};j82Skin(X,em,F,sd,j82Xs(xa,xb,5),0,1,3,X.c0,[X.c0,X.c0]);}out.elev=a81M(em,'elev');out.elevH=[0,yh,zh];}
  j82Gear(X,mb,out,{r:0.55,nr:0.42,tw:0.35,leg:0.13,pair:1,bog:1,main:[[b*0.135,-0.06*L,-H*0.4]],nz:zF-L*0.27,nt:B.at(zF-L*0.27).bot+0.15});return out;}

/* ================= ВЕРТОЛЁТ ================= */
function j82Heli(X,mb){const G=X.G,K=G.j82,y=X.y,{R,W,H,Lc,zF,zE}=K,out={},zB=zF-Lc,gls='#8fabba',fr=[44,46,50],old=y<1958,gy=-G.gear.gearY;
  const T=old?[[0,0.2,0.04,-0.24,2],[0.03,0.5,0.24,-0.4,2],[0.12,0.86,0.44,-0.5,2.1],[0.32,1,0.5,-0.5,2.2],[0.6,0.92,0.46,-0.44,2.2],[0.85,0.5,0.36,-0.2,2],[1,0.24,0.28,0.02,2]]
    :[[0,0.12,-0.12,-0.26,2],[0.03,0.44,0.02,-0.4,2.2],[0.1,0.76,0.24,-0.48,2.4],[0.2,0.94,0.46,-0.5,2.8],[0.32,1,0.5,-0.5,3],[0.72,1,0.5,-0.5,3],[0.86,0.76,0.48,-0.32,2.5],[1,0.34,0.42,0.06,2]];
  const B=a81Body(T,zF,zB,W,H,false,null,0);out.B=B;const zz=[];for(let k=0;k<=26;k++)zz.push(zF-Lc*Math.pow(k/26,1.1));
  a81FuselageSkin(X,mb,B,zz,22,(i,j)=>{const s=Math.sin((j+0.5)/22*6.2832-1.5708);return s<-0.35?X.under:s<-0.18&&X.trim&&!X.mil?X.trim:X.c0;},{mat:X.skin82,capA:X.c0,capB:X.c0});
  if(old){a81Glaze(X,mb,B,zF-0.12,zF-Lc*0.36,Math.PI/2+1.5,Math.PI/2-1.5,3,6,gls,fr);}
  else{a81Glaze(X,mb,B,zF-Lc*0.07,zF-Lc*0.21,Math.PI/2+1.0,Math.PI/2-1.0,2,4,gls,fr);for(const sd of [1,-1]){const a=sd>0?0.28:Math.PI-0.28,d=sd>0?0.3:-0.3;a81Glaze(X,mb,B,zF-Lc*0.14,zF-Lc*0.3,a+d,a-d,1,1,gls,fr);a81Glaze(X,mb,B,zF-Lc*0.42,zF-Lc*0.68,a+d*0.8,a-d*0.6,1,2,gls,fr);}}
  X.pilot(W*0.22,H*0.12,G.zc);
  // балка: сужается к хвосту, снизу поднята; киль с рулевым винтом
  const yb=B.at(zB+0.1).cy,pts=[],rr=[];for(let k=0;k<=8;k++){const t=k/8;pts.push([0,yb+H*0.1*t,zB+0.35-(zB+0.35-zE)*t]);rr.push(W*(0.2-0.12*t));}a81Tube(mb,pts,rr,12,X.c0,X.skin82);
  const yE=yb+H*0.1,fh=R*0.2;j82Tail(X,mb,out,{x0:0.04,x1:R*0.17,cr:R*0.1,ct:R*0.075,tan:0.1,zR:zE+R*0.2,y0:yE-0.02,th:0.1,all:1},{x0:yE-0.05,x1:yE+fh,cr:R*0.16,ct:R*0.09,tan:0.8,zR:zE+R*0.13,th:0.12});
  {const xr=W*0.1+0.12,yr=yE+fh*0.92,zr=zE-R*0.0,rt=R*0.19;a81Rod(mb,[0,yr,zr],[xr+0.06,yr,zr],0.07,[60,62,66],MID.metal,8);for(let k=0;k<(y>=1975?4:2);k++){const a=k/(y>=1975?4:2)*6.2832+0.4,ca=Math.cos(a),sa=Math.sin(a),w=rt*0.09;for(const q of [1,-1])mb.poly([[xr,yr+ca*0.1-sa*w,zr+sa*0.1+ca*w],[xr,yr+ca*rt-sa*w,zr+sa*rt+ca*w],[xr,yr+ca*rt+sa*w,zr+sa*rt-ca*w],[xr,yr+ca*0.1+sa*w,zr+sa*0.1-ca*w]],[q,0,0],[42,42,46],MID.paint);}}
  // мотор на крыше (турбовальные — двумя трубами), вал и втулка, лопасти
  const mz=0,top=B.at(mz).top,hd=old?H*0.18:H*0.26;{const rows=[],ctr=[];for(let k=0;k<=7;k++){const t=k/7,z=mz+Lc*0.22-Lc*0.6*t,q=Math.pow(Math.sin(Math.PI*a81c(0.08+t*0.86,0,1)),0.5);rows.push(a81Ring(z,0,B.at(z).top-0.04,W*0.36*q,hd*q,0.12,14,2.6,2));ctr.push([0,B.at(z).top,z]);}a81Grid(mb,rows,{c:X.c0,mat:X.skin82,ctr:i=>ctr[i],capA:X.dark,capB:X.dark});}
  if(!old)for(const sd of [1,-1])a81Rod(mb,[sd*W*0.26,top+hd*0.4,mz-Lc*0.22],[sd*W*0.36,top+hd*0.5,mz-Lc*0.42],W*0.075,[70,68,68],MID.metal,10);
  const my=top+hd+R*0.06,nb=y<1958?3:y<1975?2:4,cw=R*(nb===2?0.055:0.04);a81Rod(mb,[0,top,mz],[0,my,mz],R*0.018,[70,72,76],MID.metal,10);a81Rev(mb,[0,my,mz],[[-R*0.03,0.02],[-R*0.02,R*0.03],[R*0.02,R*0.03],[R*0.03,0.02]],[74,76,80],MID.metal,10);
  for(let k=0;k<nb;k++){const a=k/nb*6.2832+0.5,ca=Math.cos(a),sa=Math.sin(a),pt=(r,w,h)=>[ca*r-sa*w,my+0.03-R*0.022*Math.pow(r/R,2)+h,mz+sa*r+ca*w];a81Rod(mb,[ca*R*0.02,my,mz+sa*R*0.02],pt(R*0.13,0,0),R*0.008,[70,72,76],MID.metal,6);
    const F=[R*0.12,R*0.4,R*0.7,R*0.93],last=[R*0.93,R];for(const q of [1,-1]){for(let i=0;i<3;i++)mb.poly([pt(F[i],cw/2,q*0.012),pt(F[i+1],cw/2,q*0.012),pt(F[i+1],-cw/2,q*0.012),pt(F[i],-cw/2,q*0.012)],[0,q,0],[46,47,50],MID.paint);mb.poly([pt(last[0],cw/2,q*0.012),pt(last[1],cw/2,q*0.012),pt(last[1],-cw/2,q*0.012),pt(last[0],-cw/2,q*0.012)],[0,q,0],[214,178,42],MID.paint);}}
  if(X.marked)for(const sd of [1,-1])X.mark(mb,0,0,zB+0.9,Math.min(0.34,H*0.18),[sd,0,0],null,(yq,zq)=>sd*(B.side(zq,yq)+0.008));
  // лыжи у лёгких, колёса у тяжёлых
  const st=[70,72,76];out.wheelsList=[];if(y>=1965&&R>7.4||y<1950){const r=y<1950?0.22:0.32;for(const sd of [1,-1]){const x=sd*W*0.62,z=mz+Lc*(y<1950?-0.12:0.12);a81Rod(mb,[sd*W*0.42,-H*0.3,z],[x,gy+r,z],0.045,st,MID.metal,6);a81Rod(mb,[sd*W*0.42,-H*0.4,z-0.7],[x,gy+r,z],0.03,st,MID.metal,6);out.wheelsList.push({x,y:gy+r,z,r});}
    const zq=y<1950?zF-Lc*0.1:zE+R*0.35,yt=y<1950?B.at(zq).bot+0.05:yE-0.15;a81Rod(mb,[0,yt,zq],[0,gy+r*0.8,zq],0.04,st,MID.metal,6);out.wheelsList.push({x:0,y:gy+r*0.8,z:zq,r:r*0.8});}
  else for(const sd of [-1,1]){const x=sd*W*0.62;a81Tube(mb,[[x*0.98,gy+0.22,zF-Lc*0.02],[x,gy+0.05,zF-Lc*0.1],[x,gy+0.05,zF-Lc*0.75]],0.045,7,st,MID.metal);for(const z of [zF-Lc*0.26,zF-Lc*0.6])a81Tube(mb,[[x,gy+0.06,z],[sd*W*0.5,-H*0.52,z],[sd*W*0.2,-H*0.49,z]],0.04,6,st,MID.metal);}
  return out;}
/* ---------- подключение: вместо общих строителей монопланов и вертолёта ---------- */
{const f0=a81Mono;a81Mono=function(X,mb){const K=X.G.j82;if(!K||K.k==='heli')return f0.apply(this,arguments);j82Paint(X,K,X.y);return K.k==='liner'?j82Liner(X,mb):K.k==='sst'?j82Sst(X,mb):j82Fighter(X,mb);};}
{const f0=a81Heli;a81Heli=function(X,mb){const K=X.G.j82;if(!K||K.k!=='heli')return f0.apply(this,arguments);j82Paint(X,K,X.y);return j82Heli(X,mb);};}
