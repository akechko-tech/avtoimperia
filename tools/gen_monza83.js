// 0.83, ТЗ 83.20 и 83.36: Монца до 1972 года — из прямых и дуг. node tools/gen_monza83.js
// Источник линий — дороги OpenStreetMap на готовых картах игры (monza, m81s_monza_4290, m81_monza_1955); радиусы «Лесмо», «Виалоне», «Курва Гранде» — оценка по схемам до 1972 года.
// Выход: docs/terrain/m83r_monza57.js (дорожное кольцо 5,75 км), m83r_monza55.js (дорога + виражи, 1955–1961), m83r_monza65.js (то же, 1965–1969: шиканы перед виражами, 10,1 км).
const fs=require('fs'),path=require('path'),R0=path.join(__dirname,'..');
global.window={};const load=id=>{(0,eval)(fs.readFileSync(R0+'/docs/terrain/'+id+'.js','utf8'));return window.REAL_TRACKS[id];};
const D=load('m81_monza_1955'),kx=111195*Math.cos(D.ll0[0]*Math.PI/180);
const W=d=>d.pts.map(p=>[p[0]/10+(d.ll0[1]-D.ll0[1])*kx,p[1]/10+(d.ll0[0]-D.ll0[0])*111195]);
const road=W(load('monza')),ov0=W(load('m81s_monza_4290')).reverse();
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1]],len=v=>Math.hypot(v[0],v[1]),lenP=P=>{let s=0;for(let i=1;i<P.length;i++)s+=len(sub(P[i],P[i-1]));return s;};
// прямая по точкам (наименьшие квадраты), направление — по ходу
function line(P){let mx=0,mz=0;P.forEach(p=>{mx+=p[0]/P.length;mz+=p[1]/P.length;});let xx=0,zz=0,xz=0;P.forEach(p=>{xx+=(p[0]-mx)**2;zz+=(p[1]-mz)**2;xz+=(p[0]-mx)*(p[1]-mz);});const t=.5*Math.atan2(2*xz,xx-zz);let u=[Math.cos(t),Math.sin(t)];const e=sub(P[P.length-1],P[0]);if(u[0]*e[0]+u[1]*e[1]<0)u=[-u[0],-u[1]];return {p:[mx,mz],u};}
const isect=(A,B)=>{const d=A.u[0]*B.u[1]-A.u[1]*B.u[0],e=sub(B.p,A.p),t=(e[0]*B.u[1]-e[1]*B.u[0])/d;return [A.p[0]+A.u[0]*t,A.p[1]+A.u[1]*t];};
const seg=(a,b)=>road.slice(a,b+1);
const L1=line(road.slice(690).concat(seg(0,60))),L2=line(seg(178,216)),L3=line(seg(236,258)),L4=line(seg(290,312)),L5=line(seg(330,360)),L6=line(seg(380,440)),L7=line(seg(510,588));
// ломаная с дугами: вершина, радиус; дуга — точками через 4 м
function fillet(A,B,R){const V=isect(A,B),c=Math.max(-1,Math.min(1,A.u[0]*B.u[0]+A.u[1]*B.u[1])),th=Math.acos(c),t=R*Math.tan(th/2),s=Math.sign(A.u[0]*B.u[1]-A.u[1]*B.u[0]),a=[V[0]-A.u[0]*t,V[1]-A.u[1]*t],C=[a[0]-A.u[1]*s*R,a[1]+A.u[0]*s*R],n=Math.max(2,Math.ceil(R*th/4)),o=[];
  for(let i=0;i<=n;i++){const q=s*th*i/n,x=a[0]-C[0],z=a[1]-C[1];o.push([C[0]+x*Math.cos(q)-z*Math.sin(q),C[1]+x*Math.sin(q)+z*Math.cos(q)]);}return o;}
// «Параболика»: вход круче, выход раскрывается — две дуги: 95 м на первых 95° и 190 м дальше
function parab(L1){const u=L7.u,th=2*Math.PI-Math.abs(Math.atan2(u[0]*L1.u[1]-u[1]*L1.u[0],u[0]*L1.u[0]+u[1]*L1.u[1]));let T=Math.abs(Math.atan2(u[0]*L1.u[1]-u[1]*L1.u[0],u[0]*L1.u[0]+u[1]*L1.u[1]));const s=-1;void th;/* по часовой */
  // подбираем второй радиус так, чтобы конец лёг на прямую боксов
  const run=(R1,R2,a1,p0)=>{const o=[];let h=Math.atan2(u[1],u[0]),p=p0.slice(),w=0;while(w<T-1e-6){const R=w<a1?R1:R2,d=Math.min(4,(T-w)*R);h+=s*d/R/2;p=[p[0]+Math.cos(h)*d,p[1]+Math.sin(h)*d];h+=s*d/R/2;w+=d/R;o.push(p.slice());}return o;};
  const off=q=>(q[0]-L1.p[0])*-L1.u[1]+(q[1]-L1.p[1])*L1.u[0],p0=road[604];const q0=line(seg(560,592));void q0;const st=[L7.p[0]+u[0]*((p0[0]-L7.p[0])*u[0]+(p0[1]-L7.p[1])*u[1]),L7.p[1]+u[1]*((p0[0]-L7.p[0])*u[0]+(p0[1]-L7.p[1])*u[1])];
  let lo=80,hi=400;const f=R2=>off(run(96,R2,1.75,st).pop());const s0=Math.sign(f(lo));for(let i=0;i<50;i++){const m=(lo+hi)/2;if(Math.sign(f(m))===s0)lo=m;else hi=m;}return {R2:lo,P:[st].concat(run(96,lo,1.75,st))};}
const LANE=11,nR=[L1.u[1],-L1.u[0]],LR={p:[L1.p[0]+nR[0]*LANE,L1.p[1]+nR[1]*LANE],u:L1.u};// вторая полоса — справа: с «Параболики» на северный вираж; левая (L1) — с южного виража на «Курва Гранде»
const PB=parab(L1),PC=parab(LR);
const start=[road[695][0],road[695][1]],onL=(L,p,d)=>{const t=(p[0]-L.p[0])*L.u[0]+(p[1]-L.p[1])*L.u[1]+(d||0);return [L.p[0]+L.u[0]*t,L.p[1]+L.u[1]*t];};
const body=[onL(L1,start)].concat(fillet(L1,L2,430),fillet(L2,L3,700),fillet(L3,L4,125),fillet(L4,L5,108),fillet(L5,L6,900),fillet(L6,L7,340)),ring=body.concat(PB.P);
function resample(P,st,closed){const Q=closed?P.concat([P[0]]):P,c=[0];for(let i=1;i<Q.length;i++)c.push(c[i-1]+len(sub(Q[i],Q[i-1])));const L=c[c.length-1],n=Math.round(L/st),o=[];let j=0;for(let i=0;i<(closed?n:n+1);i++){const s=Math.min(L,i*L/n);while(j<Q.length-2&&c[j+1]<s)j++;const t=(s-c[j])/((c[j+1]-c[j])||1);o.push([Q[j][0]+(Q[j+1][0]-Q[j][0])*t,Q[j][1]+(Q[j+1][1]-Q[j][1])*t]);}return o;}
// овал: две прямые и две дуги; радиус — чтобы круг был 4,25 км
const oN=ov0.length,far=(a,b)=>{const o=[];for(let i=a;i<=b;i++)o.push(ov0[(i+oN)%oN]);return o;};
const nL=[-L1.u[1],L1.u[0]],LW=LR;void far;
const east=line(W(load('m81s_monza_4290')).slice(270,345).reverse()),back=[-L1.u[0],-L1.u[1]];
const wd=L=>Math.abs((east.p[0]-L.p[0])*nL[0]+(east.p[1]-L.p[1])*nL[1]),Rn=wd(LR)/2,Rs=wd(L1)/2,str=(4300-Math.PI*(Rn+Rs))/2;
const zc=[ov0.reduce((a,p)=>a+p[0]/oN,0),ov0.reduce((a,p)=>a+p[1]/oN,0)],mid=onL(LR,zc);
const arc=(p,u,R,s)=>{const C=[p[0]-u[1]*s*R,p[1]+u[0]*s*R],n=Math.ceil(Math.PI*R/4),o=[];for(let i=0;i<=n;i++){const q=s*Math.PI*i/n,x=p[0]-C[0],z=p[1]-C[1];o.push([C[0]+x*Math.cos(q)-z*Math.sin(q),C[1]+x*Math.sin(q)+z*Math.cos(q)]);}return o;};
const nIn=onL(LR,mid,str/2),north=arc(nIn,L1.u,Rn,-1),nE=north[north.length-1],sIn=[nE[0]-L1.u[0]*str,nE[1]-L1.u[1]*str],south=arc(sIn,back,Rs,-1),Ro=(Rn+Rs)/2;
// шикана: змейка перед виражом — на 14 м вбок и обратно на 84 м (шире дороги: напрямую не проехать)
const chic=(end,u,side)=>{const o=[],n=[-u[1]*side,u[0]*side],N=28;for(let i=0;i<=N;i++){const t=i/N,d=14*(1-Math.cos(2*Math.PI*t))/2,s=-190+84*t;o.push([end[0]+u[0]*s+n[0]*d,end[1]+u[1]*s+n[1]*d]);}return o;};
const combined=ch=>body.concat(PC.P,ch?chic(nIn,L1.u,-1):[],north,ch?chic(sIn,back,1):[],south);
// начало круга — линия старта у боксов
const G=D.near,H=(()=>{const b=Buffer.from(G.h,'base64'),A=new Float32Array(G.nx*G.nz);let o=0;for(let j=0;j<G.nz;j++){let v=b.readInt16LE(o);o+=2;A[j*G.nx]=v;for(let k=1;k<G.nx;k++){v+=b.readInt8(o++);A[j*G.nx+k]=v;}}return A;})();
const hAt=(x,z)=>{const fx=Math.max(0,Math.min(G.nx-1.001,(x-G.x0)/G.S)),fz=Math.max(0,Math.min(G.nz-1.001,(z-G.z0)/G.S)),k=Math.floor(fx),j=Math.floor(fz),u=fx-k,v=fz-j,q=j*G.nx+k;return (H[q]*(1-u)+H[q+1]*u)*(1-v)+(H[q+G.nx]*(1-u)+H[q+G.nx+1]*u)*v;};
function make(id,name,year,about,P,opt){opt=opt||{};let Q=resample(P,8,true);const n=Q.length;let y=Q.map(p=>hAt(p[0],p[1]));
  for(let r=0;r<40;r++)y=y.map((v,i)=>(y[(i-1+n)%n]+2*v+y[(i+1)%n])/4);
  let X=null;if(opt.cross){for(let a=0;a<n&&!X;a++)for(let b=a+40;b<n;b++){if(n-b+a<40)continue;const A=Q[a],A2=Q[(a+1)%n],B=Q[b],B2=Q[(b+1)%n],den=(A2[0]-A[0])*(B2[1]-B[1])-(A2[1]-A[1])*(B2[0]-B[0]);if(Math.abs(den)<20)continue;const t=((B[0]-A[0])*(B2[1]-B[1])-(B[1]-A[1])*(B2[0]-B[0]))/den,u=((B[0]-A[0])*(A2[1]-A[1])-(B[1]-A[1])*(A2[0]-A[0]))/den;if(t>=0&&t<1&&u>=0&&u<1){X=[a,b];break;}}
    if(X){const [a,b]=X,m=(y[a]+y[b])/2,put=(c,h,w,f)=>{for(let i=-w;i<=w;i++){const k=(c+i+n)%n,q=Math.abs(i)<=f?1:.5+.5*Math.cos(Math.PI*(Math.abs(i)-f)/(w-f));y[k]=y[k]*(1-q)+h*q;}};put(a,m-2.4,26,3);put(b,m+3.8,34,5);}}
  const y0=y[0],pts=Q.map((p,i)=>[Math.round(p[0]*10),Math.round(p[1]*10),Math.round((y[i]-y0)*10)]);
  // лес и застройка — по прежней карте 1955 года: вид ближайшей её точки
  const O=D.pts,ty=new Uint8Array(O.length);D.seg.forEach(s=>{for(let k=s[1];k<=s[2];k++)ty[k]=s[0];});const T=pts.map(p=>{let b=0,bd=1e18;for(let k=0;k<O.length;k++){const e=(O[k][0]-p[0])**2+(O[k][1]-p[1])**2;if(e<bd){bd=e;b=k;}}return ty[b]===1?0:ty[b];});
  const S=[];T.forEach((t,i)=>{const q=S[S.length-1];if(q&&q[0]===t)q[2]=i;else S.push([t,i,i]);});
  const lm=(D.lm||[]).map(o=>{let b=0,bd=1e18;for(let k=0;k<n;k++){const e=(pts[k][0]/10-o.x)**2+(pts[k][1]/10-o.z)**2;if(e<bd){bd=e;b=k;}}return Object.assign({},o,{i:b,d:Math.round(Math.sqrt(bd))});});
  const ll=p=>[+(D.ll0[0]+p[1]/111195).toFixed(5),+(D.ll0[1]+p[0]/kx).toFixed(5)];
  const F=Object.assign({},D,{id,name,year,about,pts,seg:S,y0:+y0.toFixed(1),lm,notes:[],bridges:[],map:Object.assign({},D.map,{route:Q.filter((p,i)=>i%6===0).map(ll)}),era:Object.assign({},D.era,{year})});if(X)F.over83={lo:X[0],hi:X[1]};if(opt.bank)F.bank83=opt.bank(Q);
  const st=fs.readFileSync(R0+'/docs/terrain/m81_monza_1955.js','utf8').split('\n')[0];
  fs.writeFileSync(R0+'/docs/terrain/'+id+'.js',st+'\nwindow.REAL_TRACKS=window.REAL_TRACKS||{};window.REAL_TRACKS['+JSON.stringify(id)+']='+JSON.stringify(F)+';\n');
  console.log(id,'длина',Math.round(n*8),'точек',n,'перепад',Math.max(...y).toFixed(1)-Math.min(...y).toFixed(1),'пересечение',X&&X.map(i=>i+':'+y[i].toFixed(1)).join(' / '),'вираж',JSON.stringify(F.bank83||''));return F;}
// куски круга, лежащие на дугах овала
const banks=Q=>{const on=(A,p)=>{let bd=1e9;A.forEach(q=>{bd=Math.min(bd,len(sub(q,p)));});return bd<3;},o=[];[north,south].forEach(A=>{const I=Q.map((p,i)=>on(A,p)?i:-1).filter(i=>i>=0);let best=[0,-1],a=I[0];I.forEach((v,k)=>{if(k&&v!==I[k-1]+1)a=v;if(v-a>best[1]-best[0])best=[a,v];});o.push(best);});return o;};
console.log('Параболика R2',PB.R2.toFixed(0),'овал R',Ro.toFixed(0),'прямая',str.toFixed(0));
const A0='по дорогам OpenStreetMap (© участники OSM, ODbL); радиусы поворотов до 1972 года — оценка по схемам — 0.83, 83.20 и 83.36';
make('m83r_monza57','Монца, дорожное кольцо 1955–1971',1957,'Монца без шикан: «Курва Гранде», «Лесмо», «Виалоне», «Параболика»; 5,75 км — '+A0,ring,{});
make('m83r_monza55','Монца, дорога и виражи 1955–1961',1955,'Монца, полный круг: сначала дорожное кольцо, потом скоростное с виражами — '+A0,combined(false),{cross:1,bank:banks});
make('m83r_monza65','Монца, дорога и виражи 1965–1969',1965,'Монца, 10,1 км: сначала дорожное кольцо, потом скоростное; перед каждым виражом — шикана — '+A0,combined(true),{cross:1,bank:banks});
if(process.env.DUMP)fs.writeFileSync(process.env.DUMP,JSON.stringify({ring,comb:resample(combined(true),8,true),road}));
