/* ===== 0.81 · 3D (81.6): партия 4 — кузова 1960–1979 уровня образца =====
   Три вида (раньше их рисовал прежний строитель 46j-work80.js / 46k-formula80.js — угловатый, без салона и прозрачных стёкол):
     miura60   — среднемоторное купе конца 1960-х (b73, до 1971 года): низкий округлый кузов, выпуклые гребни крыльев, лампы в «стаканах»
                 или в носу или под крышками, жалюзи мотора за кабиной, воздухозаборник за дверью, хромовые бамперки;
     luxoff70  — роскошный внедорожник 1970-х (b77, 1970–1979): высокий прямой кузов, плоский капот, большие стёкла, рейлинги,
                 чёрные расширители арок, стальные бамперы;
     formula60 — формульная машина 1961–1979 (gp1925/gp1912): «сигара» с мотором сзади (до 1967), клин с антикрыльями (1968–1972),
                 высокий воздухозаборник и боковые понтоны (1973–1977), понтоны «граунд-эффекта» (1978–1979); номер, полоса цвета страны,
                 гонщик в шлеме своего года; без копии конкретного шасси. Вид «За рулём» — изнутри кокпита.
   Панель: b81Dash50 (1960-е), b81Dash70 (1970-е). Кузов — b81Shell, «теплица» — b81House. Эмблем нет.
   У легенды (b81Var) — не меньше шести черт: решётка, фары, капот, линия крыши, стойка, фонари, молдинг, бамперы, колёса, окраска. */

B81_PICK.push(S=>{if(!S||typeof S.y!=='number')return '';const st=S.style||'';if(st==='moto'||/^gp/.test(st))return '';
  if(S.b==='b73'&&S.y<1971)return 'miura60';if(S.b==='b77'&&S.y>=1970&&S.y<1980)return 'luxoff70';return '';});
// формула 1961–1979: gp1912 после 1939 года перехватывает gp10 — выбор ставим перед ним
(function(){const k0=body81Kind;body81Kind=function(S){if(S&&(S.style==='gp1912'||S.style==='gp1925')&&typeof S.y==='number'&&S.y>=1961&&S.y<=1979)return 'formula60';return k0(S);};})();

/* ---------- общее: колёса по чертам, лампа в «стакане», рёбра ---------- */
function s60Wheel(V,T,def){const w=T.w;if(w==='steel')return 'disc';if(w==='wire'||w==='disc'||w==='alloy')return w;if(!V)return def;const r=V.r(40);return r<0.4?'wire':r<0.78?'alloy':'disc';}
// фара в цилиндрическом «стакане» на гребне крыла: корпус (цвет кузова) и линза с ободом смотрят вперёд (+z)
function s60Pod(M,hi,c,r,len,col,n2,lr){const N=[0,0.05,1],seg=hi?18:8;
  b81Rev(M,[c[0],c[1],c[2]-len*0.5],N,[[r*0.9,-0.02],[r,0.04],[r,len-0.03],[r*0.84,len]],seg,col,'paint');
  const k=n2||1;for(let q=0;q<k;q++){const dx=k===1?0:(q-(k-1)/2)*r*1.3;b81Lamp(M,[c[0]+dx,c[1],c[2]+len*0.5],N,lr||r*0.78/(k>1?1.5:1),{rim:'#d3d7dc'});}}


// простой уровень (гонка вдали): гладкий лофт низа и кабины, колёса прежнего лёгкого вида, фары, фонари, водитель — не тяжелее прежнего строителя
function s60Lo(X,o){const {M,col}=X,{z0,z1}=o,st=[];X.setWt(o.wn||'disc');o.wheels.forEach(w=>X.WH(w[0],w[1],w[2],w[3],w[4],false,w[5]));
  const Z=[[z1-0.01,0],[z1-0.16,0],[z1-0.7,0],[o.zWb,0],[o.zRb,0],[z0+0.4,0],[z0+0.02,0]];
  o.arch.forEach(([wz,r,hy])=>{const Ra=r+0.03;[[wz+Ra+0.03,0],[wz+Ra,hy],[wz-Ra,hy],[wz-Ra-0.03,0]].forEach(q=>st.push(q));});
  Z.forEach(q=>{if(!o.arch.some(([wz,r])=>Math.abs(q[0]-wz)<r+0.08))st.push(q);});
  st.sort((a,b)=>b[0]-a[0]);const S=st.filter((q,i)=>i===0||st[i-1][0]-q[0]>0.012).map(([z,hy])=>{const w=Math.max(0.02,o.hw(z)),yt=o.yt(z)-0.02,yb=Math.min(Math.max(o.ys(z),hy),yt-0.1);return {z,p:rsec(w,w*0.97,yb,yt,Math.min(0.05,w*0.5),Math.min(0.2,(yt-yb)*0.4),1,'o')};});
  mLoft2(M,S,col,'paint',{wrap:true});mCap(M,S[0],col,'paint',1);mCap(M,S[S.length-1],col,'paint',-1);
  const c=o.cab,cw=z=>o.hw(z)*(c.tum||0.8),bz=z=>o.yt(z)-0.1,C=[[c.zWb,0],[c.zWt,1],[c.zRt,1],[c.zRb,0]].map(([z,f])=>({z,p:rsec(cw(z),cw(z)*0.8,bz(z),f?c.yR(z):bz(z)+0.02,0.02,Math.min(0.15,(c.yR(z)-bz(z))*0.45),1,'o')}));
  mLoft2(M,C,'#4a5e68','glass',{wrap:true,two:true});mRBox(M,-cw(c.zWt)*0.7,c.yR(c.zWt)-0.02,c.zRt-0.1,cw(c.zWt)*0.7,c.yR(c.zWt)+0.006,c.zWt+0.04,0.01,c.roof,'paint');
  o.lamps.forEach(([x,y0,z,r])=>{let yl=o.yt(z);for(let i=1;i<S.length;i++)if(S[i-1].z>=z&&S[i].z<=z){const t=(S[i-1].z-z)/Math.max(1e-4,S[i-1].z-S[i].z);yl=o.yt(S[i-1].z)*(1-t)+o.yt(S[i].z)*t;break;}const y=Math.min(y0,yl-r*0.7);MTAG.l=2;mLathe(M,[x,y,z],'z',[[r,0],[0.001,r*0.5]],6,'#eef0ea','lens');MTAG.l=0;});
  [-1,1].forEach(sd=>{MTAG.l=1;mFace(M,[[sd*o.tail[0]-0.1,o.tail[1]-0.04,z0-0.004],[sd*o.tail[0]+0.1,o.tail[1]-0.04,z0-0.004],[sd*o.tail[0]+0.1,o.tail[1]+0.04,z0-0.004],[sd*o.tail[0]-0.1,o.tail[1]+0.04,z0-0.004]].map(q=>q),'#b3140c','lens',[0,o.tail[1],z0+1]);MTAG.l=0;M.lamps.push([sd*o.tail[0],o.tail[1],z0-0.02]);});
  const d=o.drv;X.steer(d.x,d.sy,d.sz,d.sr,d.st);if(d.rec)b81Sit(X,d.x,d.y,d.z,d.hz,d.hy,d.rec[0],d.rec[1]);else X.drvF(d.x,d.y,d.z,d.hz,d.hy);M.eye=o.eye;M.exh=[[0.2,0.28,z0]];crewFit82(M);return {len:o.len,track:o.track};}

/* ===== купе конца 1960-х: среднемоторное (или переднемоторное, если у легенды мотор спереди) ===== */
// точки профиля по возрастанию z; близкие (менее 0.06) отбрасываем
function s60Mono(P){const Q=P.slice().sort((a,b)=>a[0]-b[0]).filter((q,i,a)=>i===0||q[0]-a[i-1][0]>0.06);return b81Mono(Q);}
B81_KINDS.miura60=b81Lite(X=>{const {M,S,hi}=X,V=(S.nv?null:b81Var(S)),T=V?V.T:{},vs=(i,a,c,d)=>V?V.span(i,a,c):d,vp=(i,A,d)=>V?V.pick(i,A):d,col=S.color||'#b8341f',blk='#151618',chrome='#d6dadf',
  fe=T.e==='front',dz=fe?-0.46:0,
  wb=2.5+vs(1,-0.05,0.07,0),zF=wb/2,zR=-wb/2,rF=0.31+vs(2,-0.01,0.012,0),rR=0.325+vs(2,-0.01,0.012,0),tF=0.7+vs(3,-0.02,0.03,0),tR=0.72+vs(3,-0.02,0.03,0),
  z0=-2.08-vs(4,-0.05,0.08,0),z1=2.2+vs(5,-0.06,0.1,0),zWb=(fe?0.32:0.78)+vs(6,-0.07,0.09,0),zWt=(fe?-0.18:0.28)+vs(7,-0.06,0.07,0),zRt=(fe?-0.95:-0.48)+vs(9,-0.08,0.08,0),zRb=(fe?-1.55:-1.04)+vs(8,-0.07,0.07,0),
  rh=vs(10,-0.035,0.04,0),nh=vs(11,-0.04,0.05,0),hump=vs(12,0.025,0.075,0.05),
  two=T.t2==='1'||(V&&T.t2===undefined&&V.r(20)<0.25),roofC=T.r==='soft'?'#2f2a24':two?(V&&V.r(21)<0.5?blk:'#ecebe4'):col,
  lm=T.l==='hidden'||T.l==='popup'||T.l==='covered'?'hid':T.l==='flush'||T.l==='infender'||T.l==='4round'||T.l==='2round'?'flush':T.l==='free'||T.l==='fender'?'pod':V?V.pick(22,['pod','pod','flush','hid']):'pod',
  wn=s60Wheel(V,T,'alloy'),bu=T.bu||(V?V.pick(23,['blade','none','full']):'blade'),gT=T.g||(V?V.pick(24,['slot','oval','split','wide']):'slot');
  X.setWt(wn);
  const yt=s60Mono([[z0,0.7],[z0+0.1,0.82],[z0+0.5,0.89+rh*0.3],[zRb-0.1,0.92+rh*0.4],[(zRb+zWb)/2,0.9+rh*0.4],[zWb-0.5,0.85],[zWb,0.82+nh*0.3],[zWb+0.57,0.7+nh*0.5],[z1-0.5,0.59+nh*0.7],[z1-0.12,0.5+nh],[z1,0.44+nh]]);
  const hwf=b81Mono([[z0,0],[z0+0.004,0.5],[z0+0.04,0.74],[z0+0.16,0.83],[z0+0.5,0.87],[-1.2,0.88],[-0.4,0.86],[0.6,0.84],[1.3,0.84],[z1-0.5,0.8],[z1-0.18,0.7],[z1-0.05,0.52],[z1-0.01,0.3],[z1,0]]),ysf=b81Lin([[z0,0.42],[z0+0.15,0.26],[z0+0.4,0.2],[z1-0.45,0.2],[z1-0.12,0.26],[z1,0.34]]);
  const yR=b81Mono([[zRb-0.08,0.96+rh*0.5],[zRt,1.02+rh],[zWt+0.02,1.035+rh],[zWb+0.06,0.97+rh*0.6]]);
  if(!hi)return s60Lo(X,{wn,z0,z1,zWb,zRb,hw:hwf,ys:ysf,yt,wheels:[[-tF,rF,zF,rF,0.2,true],[tF,rF,zF,rF,0.2,true],[-tR,rR,zR,rR,0.25,false],[tR,rR,zR,rR,0.25,false]],arch:[[zF,rF,rF*1.9],[zR,rR,rR*1.9]],
    cab:{zWb,zWt,zRt,zRb,roof:roofC,tum:0.74,yR},lamps:[[-0.6,0.84,1.6,0.07],[0.6,0.84,1.6,0.07]],tail:[0.62,0.54],
    drv:{x:0.34,y:0.2,z:-0.22+dz,hz:0.3+dz,hy:0.66,sx:0.34,sy:0.66,sz:0.26+dz,sr:0.18,st:0.5,rec:[0.88,0.28]},eye:[0.34,0.92,-0.14+dz],len:[z0,z1],track:tR*2});
  const Sh=b81Shell(M,{z0,z1,col,n:3.4,tuck:0.1,sL:0.34,N:24,endK0:1.2,endK1:1.2,
    peak:(z,xr)=>hump*(b81ss(0.95,1.3,z)*(1-b81ss(1.9,2.1,z))+1.1*b81ss(-1.95,-1.65,z)*(1-b81ss(zRb-0.25,zRb-0.02,z)))*Math.exp(-Math.pow((xr-0.74)/0.2,2)),
    hw:hwf,ys:ysf,
    ym:z=>yt(z)-0.13,yt,arches:[[zF,rF,rF+0.03],[zR,rR,rR+0.03]],cut:{z0:zRb,z1:zWb,s:0.52},extraZ:[zWt,zRt,zWb-0.14,-0.4+dz],bulk:[[zWb,'#111112',-1],[-0.72+dz,'#111112',1]],
    inner:{z0:-0.9+dz,z1:zWb-0.04,c:'#6a4a30'},floor:{xin:0.52}});
  const Hs=b81House(M,Sh,{s0:0.52,zRb,zRt,zWt,zWb,yR,tum:vs(14,0.62,0.8,0.7),ru:3,uS:0.6,rc:vs(15,0.14,0.26,0.2),bow:0.025,
    rear:fe?'fast':'small',rgl:vs(16,0.2,0.4,0.3),qRear:fe?vs(17,0.25,0.5,0.35):vs(17,0.12,0.36,0.24),col,roof:roofC,frame:V&&V.r(18)<0.3?blk:col,belt:chrome,beltM:'chrome',drip:chrome,lin:'#cfc8b8',glass:'#4a5e68'});
  [-1,1].forEach(sd=>{b81Wheel(X,sd*tF,rF,zF,rF,0.2,true,wn);b81Wheel(X,sd*tR,rR,zR,rR,0.25,false,wn);});
  [[zF,rF,rF+0.03],[zR,rR,rR+0.03]].forEach(a=>b81ArchLip(M,Sh,a,col,0.014,{out:0.01}));
  const nose=(x,y)=>Sh.end(x,y,true),tail=(x,y)=>Sh.end(x,y,false);
  // нос: пасть-решётка (узкая щель, овал или две раздельные; у части машин — только нижний воздухозаборник), указатели, номер
  const gw=0.5+vs(30,-0.1,0.12,0),gb=0.26+vs(31,-0.03,0.05,0),gh=0.1+vs(32,-0.02,0.05,0);
  if(gT==='none'){b81Patch(M,nose,-gw*1.1,gw*1.1,0.17,0.23,hi?10:3,1,0.003,'#101112','matte');}
  else if(gT==='oval'||gT==='round'||gT==='horseshoe'){const ov=t=>{const a=t*Math.PI*2;return nose(gw*0.8*Math.cos(a),gb+gh*0.6+gh*0.7*Math.sin(a));};b81Patch(M,nose,-gw*0.8,gw*0.8,gb,gb+gh*1.3,hi?10:3,2,0.003,'#101112','matte');b81Rib(M,ov,0,1,hi?28:8,0.02,0.006,chrome,'chrome',{h:0.01});}
  else if(gT==='split'){[-1,1].forEach(sd=>{b81Patch(M,nose,sd*0.1-(sd>0?0:gw*0.9),sd*0.1+(sd>0?gw*0.9:0),gb,gb+gh,hi?6:2,2,0.003,'#101112','matte');});}
  else b81Patch(M,nose,-gw,gw,gb,gb+gh,hi?12:3,2,0.003,'#101112','matte');
  if(hi&&gT!=='none'){const nb=gT==='split'?0:vp(33,[2,3,4],3);for(let k=1;k<nb;k++){const y=gb+gh*k/nb;b81Rib(M,t=>nose(-gw*0.9+gw*1.8*t,y),0,1,8,0.008,0.006,chrome,'chrome',{h:0.004});}}
  [-1,1].forEach(sd=>{b81Patch(M,nose,sd>0?gw+0.04:-gw-0.2,sd>0?gw+0.2:-gw-0.04,gb+0.01,gb+0.07,3,1,0.004,'#d98a1c','lens',{l:0});});
  b81Plate(M,nose,-0.22,0.22,gb-0.1,gb-0.04,{num:S.num});
  // фары: в «стаканах» на гребнях крыльев, в носу или под крышками
  const lxo=vs(34,-0.05,0.06,0),lz=1.52+vs(35,-0.08,0.1,0),nl=T.l==='4round'?2:V?V.pick(36,[1,1,2]):1;
  [-1,1].forEach(sd=>{
    if(lm==='pod'){const xl=sd*(0.6+lxo),y0=Sh.topY(xl,lz)+0.01;s60Pod(M,hi,[xl,y0,lz],0.095*(nl>1?1.2:1),0.3,col,nl);}
    else if(lm==='flush'){const [p,n]=b81Front(Sh,sd*(0.62+lxo),0.55);b81Lamp(M,p,b81Fwd(n),0.085);if(nl>1||T.l==='2round'){const [p2,n2]=b81Front(Sh,sd*(0.4+lxo),0.5);b81Lamp(M,p2,b81Fwd(n2),0.065);}}
    else{const x0=Math.min(sd*0.46,sd*0.82),x1=Math.max(sd*0.46,sd*0.82);b81Patch(M,(u,v)=>Sh.top(u,v),x0,x1,lz-0.12,lz+0.12,hi?4:2,2,0.004,shade(col,-0.18),'paint');
      [lz-0.12,lz+0.12].forEach(z=>b81Rib(M,t=>Sh.top(x0+(x1-x0)*t,z),0,1,4,0.006,0.005,blk,'matte'));[x0,x1].forEach(x=>b81Rib(M,t=>Sh.top(x,lz-0.12+0.24*t),0,1,3,0.006,0.005,blk,'matte'));
      const [p,n]=b81Front(Sh,sd*0.66,0.48);b81Lamp(M,p,b81Fwd(n),0.05,{l:2});}});
  // бамперки
  const bumpW=(front)=>{const yy=front?0.3:0.38;if(bu==='none')return;const xs=bu==='full'?[[-0.82,0.82]]:[[-0.84,-0.34],[0.34,0.84]];xs.forEach(([a,c])=>{const pts=[];for(let k=0;k<=(hi?8:3);k++){const x=a+(c-a)*k/(hi?8:3),[p,n]=Sh.end(x,yy,front);pts.push(b81add(p,n,0.03));}b81Tube(M,pts,0.026,chrome,'chrome',hi?8:4);});};
  bumpW(true);bumpW(false);
  // боковина: двери, ручки, воздухозаборник за дверью (у среднемоторных) или жабры на крыле (у переднемоторных), зеркала
  [-1,1].forEach(sd=>{const sdz=(z,y)=>Sh.side(z,y,sd);
    [zWb-0.04,-0.46+dz+vs(37,-0.05,0.06,0)].forEach(zz=>b81Rib(M,t=>sdz(zz,0.27+t*(Sh.sec(zz,0.52)[1]-0.29)),0,1,8,0.006,0.002,blk,'matte'));
    b81Patch(M,(z,y)=>sdz(z,y),-0.3+dz,-0.18+dz,0.7,0.73,2,1,0.003,chrome,'chrome');
    if(!fe){const iz=-0.98+vs(38,-0.08,0.1,0),iw=0.34+vs(39,0,0.14,0);b81Patch(M,(z,y)=>sdz(z,y),iz,iz+iw,0.36,0.62,hi?5:2,3,0.003,'#0c0c0d','matte');
      if(hi)for(let k=1;k<4;k++)b81Rib(M,t=>sdz(iz+0.02+(iw-0.04)*t,0.36+0.065*k),0,1,4,0.006,0.005,chrome,'chrome',{h:0.003});}
    else{const gz=1.0+vs(38,-0.1,0.15,0),n=hi?vp(42,[3,4,5],4):2;for(let k=0;k<n;k++)b81Patch(M,(z,y)=>sdz(z,y),gz+k*0.07,gz+k*0.07+0.035,0.5,0.66,1,2,0.004,'#0c0c0d','matte');}
    const [mp]=sdz(zWb-0.16,0.82),hp=[mp[0]+sd*0.07,mp[1]+0.05,mp[2]-0.04];b81Tube(M,[mp,hp],0.01,chrome,'chrome');mRBox(M,hp[0]-0.012,hp[1]-0.03,hp[2]-0.06,hp[0]+0.035,hp[1]+0.03,hp[2]+0.02,0.012,vp(41,[col,blk],col),'paint');});
  // мотор за кабиной: поперечные жалюзи на крышке; у переднемоторных — капот с вентиляционными щелями и шов багажника
  if(!fe){const nlv=hi?vp(42,[6,8,10,12],9):Math.min(5,vp(42,[6,8,10],8)),zl0=zRb-0.12,sp=Math.min(0.1,(zl0-z0-0.2)/nlv);
    for(let q=0;q<nlv;q++){const z=zl0-q*sp;b81Rib(M,t=>Sh.top(-0.52+1.04*t,z),0,1,hi?8:3,0.028,0.004,blk,'matte',{h:0.004});}}
  else{const nv=hi?vp(42,[3,4,5],4):2;for(let q=0;q<nv;q++){const z=zWb+0.5+q*0.1;[-1,1].forEach(sd=>b81Rib(M,t=>Sh.top(sd*(0.2+0.26*t),z),0,1,hi?4:2,0.02,0.004,blk,'matte',{h:0.004}));}
    b81Rib(M,t=>Sh.top(-0.55+1.1*t,zRb-0.3),0,1,hi?8:3,0.006,0.002,blk,'matte');}
  b81Wipers(M,Hs,zWb-0.18,blk);
  b81Frames(M,Hs,{zRb,zRt,zWt,zWb,uS:0.6,rear:fe?'fast':'small'},{col:chrome,mat:'chrome',r:0.006});
  // полоса вдоль капота (двухцветная окраска — у части машин)
  if(two&&V&&V.r(25)<0.55){const sc=roofC===blk?'#d8d4c4':'#1b1c1e';[-1,1].forEach(sd=>b81Rib(M,t=>Sh.top(sd*0.07,z1-0.15-(z1-zWb-0.2)*t),0,1,hi?10:3,0.07,0.003,sc,'paint'));}
  // корма: тёмная панель, фонари (круглые, малые или горизонтальные), номер, патрубки
  const tl=T.tl==='horiz'||T.tl==='rect'||T.tl==='vert'?'rect':T.tl==='small'?'small':T.tl==='round'?'round':V?V.pick(43,['round','rect','round','small']):'round',rp=vs(44,-0.03,0.04,0);
  b81Patch(M,tail,-0.74,0.74,0.3,0.6+rp,hi?10:3,3,0.003,'#18191b','matte');
  [-1,1].forEach(sd=>{MTAG.l=1;
    if(tl==='round'){[0.62,0.78].forEach((xx,q)=>{const [p,n]=tail(sd*xx*0.98,0.5+rp*0.4);b81Rev(M,p,n,[[0.05,-0.005],[0.052,0.01],[0.044,0.018],[0.001,0.02]],hi?12:6,q?'#d98a1c':'#b3140c','lens');});}
    else if(tl==='small'){const [p,n]=tail(sd*0.7,0.5+rp*0.4);b81Rev(M,p,n,[[0.06,-0.005],[0.062,0.01],[0.05,0.02],[0.001,0.022]],hi?12:6,'#b3140c','lens');}
    else b81Patch(M,tail,sd>0?0.42:-0.84,sd>0?0.84:-0.42,0.48+rp*0.4,0.56+rp*0.5,4,2,0.006,'#b3140c','lens',{l:1});
    MTAG.l=0;M.lamps.push([sd*0.7,0.52,z0-0.02]);
    [0.15,0.3].slice(0,V&&V.r(45)<0.4?1:2).forEach(x=>b81Rev(M,[sd*x,0.28,z0+0.05],[0,0,-1],[[0.034,0],[0.038,0.14],[0.03,0.15],[0.0,0.12]],hi?12:6,'#c8ccd0','chrome'));});
  b81Plate(M,tail,-0.22,0.22,0.36,0.43,{num:S.num});
  // салон: пол, два ковша, панель эпохи, руль, рычаг; водитель полулёжа
  const fy=0.2,sx=0.34;mFace(M,[[-0.6,fy,-1.0+dz],[0.6,fy,-1.0+dz],[0.6,fy,0.7+dz],[-0.6,fy,0.7+dz]],'#1c1b1a','cloth',[0,fy-1,0]);
  b81Dash50(M,X,{x:sx,zf:0.42+dz,ytop:0.72,ybot:0.48,hw:0.66,col:vp(46,['#2a2a2c',col,'#3a2c24'],'#2a2a2c'),trim:'#3a2c24'});
  const sc=vp(47,['#7a5638','#2a2a2c','#8a2a22','#c9b890','#4a3a2a'],'#7a5638');
  [-1,1].forEach(sd=>{const x=sd*sx;mRBox(M,x-0.21,0.19,-0.38+dz,x+0.21,0.235,0.1+dz,0.03,sc,'leather');mRBox(M,x-0.21,0.2,-0.48+dz,x+0.21,0.78,-0.37+dz,0.06,sc,'leather');b81Pleats(M,x-0.19,x+0.19,0.238,-0.36+dz,0.08+dz,5,shade(sc,-0.2));});
  const era=V&&V.r(48)<0.5?1962:1970;b81Steer(M,sx,0.66,0.26+dz,0.18,0.5,era);b81Column(M,{x:sx,y:0.62,z:0.3+dz,era:1968,fy:0.2,zp:0.56+dz});b81Inside(M,{x:sx,fy:0.2,zDash:0.42+dz,zHead:-0.12+dz,yHead:1.0,visor:'#2a2a2c',mini:1});
  b81Sit(X,sx,0.2,-0.22+dz,0.3+dz,0.66,0.78,0.28,{zF:0.64+dz,yF:0.2,c:'#2a2e36'});
  M.eye=[sx,0.92,-0.14+dz];M.exh=[[0.2,0.28,z0]];return {len:[z0,z1],track:tR*2};});

/* ===== роскошный внедорожник 1970-х ===== */
B81_KINDS.luxoff70=b81Lite(X=>{const {M,S,hi}=X,V=(S.nv?null:b81Var(S)),T=V?V.T:{},vs=(i,a,c,d)=>V?V.span(i,a,c):d,vp=(i,A,d)=>V?V.pick(i,A):d,col=S.color||'#c9b27a',blk='#151618',chrome='#cfd3d8',
  wb=2.54+vs(1,-0.06,0.08,0),zF=wb/2,zR=-wb/2,r=0.375+vs(2,-0.012,0.015,0),tt=0.75+vs(3,-0.02,0.025,0),z0=-2.12-vs(4,-0.05,0.07,0),z1=2.18+vs(5,-0.06,0.08,0),
  zWb=0.98+vs(6,-0.06,0.07,0),zWt=0.7+vs(7,-0.05,0.06,0),zRb=z0+0.12,zRt=-1.78+vs(8,-0.06,0.08,0),roof=1.94+vs(9,-0.05,0.06,0),hb=vs(10,-0.02,0.03,0),
  four=T.d==='4'||(V&&T.d===undefined&&V.r(11)<0.3),two=T.t2==='1'||(V&&T.t2===undefined&&V.r(12)<0.3),roofC=two?'#e8e6dc':col,
  gT=T.g||(V?V.pick(13,['wide','mesh','tall','split']):'wide'),lt=T.l==='4round'?'4':T.l==='2round'||T.l==='free'?'2':V?V.pick(14,['2','2','4','rect']):'2',
  bu=T.bu||(V?V.pick(15,['blade','overriders','full']):'blade'),wn=s60Wheel(V,T,'disc');
  X.setWt(wn);
  const L=0.22,yt=b81Mono([[z0,0.98+L],[z0+0.1,1.02+L],[z0+0.4,1.04+L],[0,1.05+L],[zWb,1.04+L+hb],[1.45,1.05+L+hb*0.5],[z1-0.35,1.0+L+hb*0.3],[z1-0.08,0.95+L],[z1,0.88+L]]);
  const hwf=b81Mono([[z0,0],[z0+0.004,0.6],[z0+0.03,0.86],[z0+0.12,0.89],[-1.2,0.9],[0.5,0.9],[1.5,0.9],[z1-0.3,0.89],[z1-0.08,0.84],[z1-0.02,0.7],[z1-0.005,0.4],[z1,0]]),ysf=b81Lin([[z0,0.44+L],[z0+0.12,0.34+L],[z0+0.4,0.3+L],[z1-0.4,0.3+L],[z1-0.12,0.34+L],[z1,0.42+L]]);
  if(!hi)return s60Lo(X,{wn,z0,z1,zWb,zRb,hw:hwf,ys:ysf,yt,wheels:[[-tt,r,zF,r,0.24,true],[tt,r,zF,r,0.24,true],[-tt,r,zR,r,0.24,false],[tt,r,zR,r,0.24,false]],arch:[[zF,r,r*2+0.02],[zR,r,r*2+0.02]],
    cab:{zWb,zWt,zRt,zRb,roof:roofC,tum:0.92,yR:b81Mono([[zRb-0.02,roof-0.05],[zRt,roof],[zWt,roof],[zWb+0.02,roof-0.06]])},lamps:[[-0.68,0.78+L,z1-0.01,0.08],[0.68,0.78+L,z1-0.01,0.08]],tail:[0.78,0.74+L],
    drv:{x:0.38,y:0.82,z:-0.05,hz:0.4,hy:1.18,sx:0.38,sy:1.18,sz:0.34,sr:0.2,st:0.85},eye:[0.38,1.52,0.0],len:[z0-0.1,z1+0.1],track:tt*2});
  const Sh=b81Shell(M,{z0,z1,col,n:7,tuck:0.03,sL:0.3,N:16,endK0:0.8,endK1:0.8,
    hw:hwf,ys:ysf,
    ym:z=>yt(z)-0.07,yt,arches:[[zF,r,r+0.07],[zR,r,r+0.07]],cut:{z0:zRb,z1:zWb,s:0.5},extraZ:[zWt,zRt,zWb-0.14,-0.25,-1.3],bulk:[[zWb,'#111112',-1],[zRb+0.02,'#2a2622',1]],
    inner:{z0:zRb+0.04,z1:zWb-0.04,c:'#6a5a46'},floor:{xin:0.55},
    cls:(z,s,sd)=>s<0.1&&z>zR-0.6&&z<zF+0.6?{c:blk,m:'matte'}:null});
  const Hs=b81House(M,Sh,{s0:0.5,zRb,zRt,zWt,zWb,yR:b81Mono([[zRb-0.02,roof-0.05],[zRt,roof],[(zRt+zWt)/2,roof+0.01],[zWt,roof],[zWb+0.02,roof-0.06]]),tum:0.94,ru:6,uS:0.68,rc:0.08,bow:0.012,
    rear:'fast',zB:four?[-0.3,-1.05]:[-0.28],col,roof:roofC,frame:blk,belt:blk,beltM:'matte',cpil:col,bpil:col,drip:chrome,lin:'#4a4034',glass:'#4a5a62'});
  [-1,1].forEach(sd=>{b81Wheel(X,sd*tt,r,zF,r,0.24,true,wn);b81Wheel(X,sd*tt,r,zR,r,0.24,false,wn);});
  [[zF,r,r+0.07],[zR,r,r+0.07]].forEach(a=>b81ArchLip(M,Sh,a,blk,0.03,{out:0.014,mat:'matte'}));
  const nose=(x,y)=>Sh.end(x,y,true),tail=(x,y)=>Sh.end(x,y,false);
  // нос: решётка, четыре или две круглые (или прямоугольные) фары, указатели, стальной бампер
  const gw=0.42+vs(30,-0.06,0.08,0),gb=0.56+L+vs(31,-0.03,0.04,0),gh=0.26+vs(32,-0.03,0.05,0);
  b81Patch(M,nose,-gw,gw,gb,gb+gh,hi?12:3,3,0.004,'#141516','matte');
  [-gw,gw].forEach(x=>b81Rib(M,t=>nose(x,gb+gh*t),0,1,4,0.02,0.007,gT==='tall'?chrome:'#2a2b2d',gT==='tall'?'chrome':'paint',{h:0.01}));[gb,gb+gh].forEach(y=>b81Rib(M,t=>nose(-gw+2*gw*t,y),0,1,hi?10:3,0.02,0.007,gT==='tall'?chrome:'#2a2b2d',gT==='tall'?'chrome':'paint',{h:0.01}));
  if(hi){const nb=gT==='mesh'?9:gT==='split'?0:5;for(let k=1;k<nb;k++){const y=gb+gh*k/nb;b81Rib(M,t=>nose(-gw+2*gw*t,y),0,1,6,0.008,0.006,'#8a8e94','metal',{h:0.003});}if(gT==='split'||gT==='mesh')b81Rib(M,t=>nose(0,gb+gh*t),0,1,3,0.014,0.007,'#2a2b2d','paint',{h:0.006});}
  [-1,1].forEach(sd=>{if(lt==='rect'){const [p,n]=nose(sd*0.68,0.78+L);b81Patch(M,nose,sd>0?0.5:-0.86,sd>0?0.86:-0.5,0.7+L,0.84+L,hi?4:2,2,0.005,'#eef0ea','lens',{l:2});}
    else if(lt==='4'){[[0.7,0.84+L],[0.7,0.68+L]].forEach(([x,y])=>{const [p,n]=nose(sd*x,y);b81Lamp(M,p,n,0.065);});}
    else{const [p,n]=nose(sd*0.68,0.78+L);b81Lamp(M,p,n,0.09);}
    const [q,m]=nose(sd*0.8,0.56+L);b81Lamp(M,q,m,0.03,{lens:'#e8b45a',l:0});});
  const bump=(front)=>{const yy=(front?0.46:0.48)+0.1,bx=Math.min(0.9,Sh.secX(front?z1-0.12:z0+0.12,yy)-0.004),pts=[];for(let k=0;k<=(hi?12:4);k++){const x=-bx+2*bx*k/(hi?12:4),[p,n]=Sh.end(x,yy,front);pts.push(b81add(p,n,0.05));}
    const e0=pts[0],e1=pts[pts.length-1];pts.unshift([e0[0]+0.02,yy,e0[2]+(front?-0.08:0.08)]);pts.push([e1[0]-0.02,yy,e1[2]+(front?-0.08:0.08)]);
    b81Tube(M,pts,0.05,bu==='full'?chrome:'#2a2b2e',bu==='full'?'chrome':'paint',hi?8:4);
    if(bu==='overriders')[-1,1].forEach(sd=>{const [p,n]=Sh.end(sd*0.55,yy,front),c=b81add(p,n,0.1);b81Rev(M,[c[0],c[1]+0.02,c[2]],[0,1,0],[[0.035,-0.06],[0.04,0.02],[0.03,0.1],[0.001,0.12]],hi?10:5,chrome,'chrome');});};
  bump(true);bump(false);b81Plate(M,nose,-0.25,0.25,0.5,0.58,{num:S.num});
  // капот: швы и кромка «раковины»
  [-1,1].forEach(sd=>{b81Rib(M,t=>Sh.top(sd*0.74,zWb+0.04+(z1-zWb-0.25)*t),0,1,hi?10:3,0.006,0.002,blk,'matte');});
  b81Rib(M,t=>Sh.top(-0.74+1.48*t,z1-0.22),0,1,hi?10:3,0.006,0.002,blk,'matte');
  // боковина: двери, ручки, молдинг, подножка, зеркала, рейлинги
  const trm=T.tr||(V?V.pick(16,['strip','strip','none','low']):'strip');
  [-1,1].forEach(sd=>{const sdz=(z,y)=>Sh.side(z,y,sd);
    [zWb-0.04,-0.3].concat(four?[-1.07]:[]).forEach(zz=>b81Rib(M,t=>sdz(zz,0.4+L+t*(Sh.sec(zz,0.5)[1]-0.42-L)),0,1,8,0.006,0.002,blk,'matte'));
    [zWb-0.22,-0.46].concat(four?[-1.3]:[]).forEach(zz=>b81Patch(M,(z,y)=>sdz(z,y),zz-0.08,zz+0.08,0.95+L,0.98+L,2,1,0.003,chrome,'chrome'));
    if(trm!=='none')b81Rib(M,t=>sdz(z0+0.3+(z1-z0-0.6)*t,trm==='low'?0.5+L:0.76+L),0,1,hi?14:4,0.05,0.004,'#2a2b2e','matte',{h:0.006});
    b81Rib(M,t=>sdz(zF+r+0.12+(zR-zF-2*r-0.24)*t,0.46),0,1,hi?8:3,0.07,0.004,'#2a2b2e','matte',{h:0.01});
    const [mp]=sdz(zWb+0.02,1.04+L),hp=[mp[0]+sd*0.12,mp[1]+0.1,mp[2]+0.04];b81Tube(M,[mp,hp],0.012,blk,'paint');mRBox(M,hp[0]-0.02,hp[1]-0.08,hp[2]-0.04,hp[0]+0.045,hp[1]+0.08,hp[2]+0.05,0.015,blk,'paint');});
  if(V?V.r(17)<0.5:false){[-1,1].forEach(sd=>b81Tube(M,[[sd*0.72,roof+0.045,zRt+0.1],[sd*0.72,roof+0.045,zWt-0.1]],0.014,'#2a2b2e','metal'));
    [zRt+0.35,zRt+1.1,zWt-0.35].forEach(z=>b81Tube(M,[[-0.72,roof+0.045,z],[0.72,roof+0.045,z]],0.011,'#2a2b2e','metal'));}
  b81Wipers(M,Hs,0.78,blk);
  b81Frames(M,Hs,{zRb,zRt,zWt,zWb,uS:0.68,rear:'fast'},{col:'#0e0e0f',mat:'paint',r:0.008});
  // корма: фонари, номер, откидная нижняя створка, запаска
  [-1,1].forEach(sd=>{MTAG.l=1;b81Patch(M,tail,sd>0?0.7:-0.86,sd>0?0.86:-0.7,0.62+L,0.84+L,3,4,0.006,'#b3140c','lens',{l:1});MTAG.l=0;b81Patch(M,tail,sd>0?0.7:-0.86,sd>0?0.86:-0.7,0.5+L,0.59+L,3,2,0.006,'#d98a1c','lens',{l:0});M.lamps.push([sd*0.78,0.74+L,z0-0.02]);});
  b81Rib(M,t=>tail(-0.86+1.72*t,0.9+L),0,1,hi?10:3,0.006,0.002,blk,'matte');b81Plate(M,tail,-0.25,0.25,0.52+0.1,0.6+0.1,{num:S.num});
  if(V&&V.r(18)<0.3){const zs=z0-0.12;MTAG.w=0;mLathe(M,[0,1.28+L,zs],'z',[[0.38,0.0],[0.38,-0.2],[0.3,-0.22],[0.001,-0.22]],hi?20:10,'#141416','tyre');mLathe(M,[0,1.28+L,zs-0.2],'z',[[0.24,-0.03],[0.001,-0.03]],hi?16:8,'#cfd3d8','paint');}
  // салон: пол, высокие сиденья, панель 1970-х, руль, водитель
  const fy=0.62,sx=0.38,sy=0.82;mFace(M,[[-0.7,fy,-1.9],[0.7,fy,-1.9],[0.7,fy,0.86],[-0.7,fy,0.86]],'#2a2622','cloth',[0,fy-1,0]);
  b81Dash70(M,X,{x:sx,zf:0.52,ytop:1.2,ybot:0.96,hw:0.78,fy,col:'#1c1b1a'});
  const sc=vp(19,['#6a5a46','#2a2622','#8a6a46','#c9b890'],'#6a5a46');
  [-1,1].forEach(sd=>{const x=sd*sx;mRBox(M,x-0.22,sy-0.14,-0.3,x+0.22,sy,0.2,0.04,sc,'leather');mRBox(M,x-0.21,sy-0.12,-0.4,x+0.21,sy+0.58,-0.28,0.06,sc,'leather');mRBox(M,x-0.12,sy+0.56,-0.38,x+0.12,sy+0.74,-0.3,0.04,sc,'leather');mRBox(M,x-0.2,fy,-0.28,x+0.2,sy-0.14,0.12,0.02,'#2a2622','cloth');b81Pleats(M,x-0.2,x+0.2,sy+0.005,-0.28,0.18,5,shade(sc,-0.2));});
  mRBox(M,-0.5,sy-0.14,-1.2,0.5,sy,-0.55,0.04,sc,'leather');mRBox(M,-0.5,sy-0.12,-1.28,0.5,sy+0.5,-1.2,0.05,sc,'leather');mRBox(M,-0.5,fy,-1.2,0.5,sy-0.14,-0.6,0.02,'#2a2622','cloth');
  b81Steer(M,sx,1.18,0.34,0.2,0.85,1973);b81Column(M,{x:sx,y:1.14,z:0.38,era:1973,fy,zp:0.6});b81Inside(M,{x:sx,fy,zDash:0.52,zHead:-0.05,yHead:roof-0.1,visor:'#2a2622',mini:1});
  X.drvF(sx,sy,-0.05,0.4,1.18);b81Legs(X,sx,sy,-0.05,0.62,fy,'#2a2e36');
  M.eye=[sx,sy+0.7,0.0];M.exh=[[0.5,0.3,z0]];return {len:[z0-0.1,z1+0.1],track:tt*2};});

/* ===== формульная машина 1961–1979 ===== */
// шлем эпохи: pot — открытый «горшок» с очками (1961–1966), jet — открытый с козырьком (1967–1971), full — закрытый со стеклом (с 1972)
function f60Helmet(M,hi,x,b,hz,o){const c=o.col,band=o.band,s=o.s||1,seg=hi?(B81.hd?28:18):9,C=[x,b,hz],R=(r,t)=>[r*s,t*s],A0=Math.PI/2+1.15,A1=Math.PI/2+Math.PI*2-1.15;MTAG.l=3;
  if(o.kind==='full'){mLathe(M,C,'y',[R(0.086,0.04),R(0.1,0.08),R(0.109,0.13),R(0.109,0.17),R(0.099,0.215),R(0.07,0.255),R(0.03,0.272),R(0.001,0.277)],seg,c,'paint');
    mRBox(M,x-0.07*s,b+0.005*s,hz+0.055*s,x+0.07*s,b+0.085*s,hz+0.126*s,0.03,c,'paint');
    mLathe(M,[x,b,hz],'y',[R(0.113,0.105),R(0.113,0.185)],seg,'#27343c','glass',{a0:Math.PI/2-0.95,a1:Math.PI/2+0.95,two:true});
    if(hi){mRBox(M,x-0.03*s,b+0.03*s,hz+0.124*s,x+0.03*s,b+0.05*s,hz+0.136*s,0.006,'#1a1a1c','matte');mRBox(M,x-0.12*s,b+0.19*s,hz+0.03*s,x+0.12*s,b+0.205*s,hz+0.1*s,0.004,band,'paint');}}
  else{mLathe(M,C,'y',[R(0.106,0.15),R(0.109,0.19),R(0.098,0.23),R(0.07,0.258),R(0.03,0.275),R(0.001,0.279)],seg,c,'paint');
    if(hi)mLathe(M,C,'y',[R(0.092,0.05),R(0.104,0.09),R(0.109,0.13),R(0.106,0.15)],seg,c,'paint',{a0:A0,a1:A1,two:true});
    if(o.kind==='jet'){mRBox(M,x-0.095*s,b+0.185*s,hz+0.085*s,x+0.095*s,b+0.205*s,hz+0.16*s,0.01,band,'paint');[-1,1].forEach(sd=>mRBox(M,x+sd*0.094*s-0.018*s,b+0.07*s,hz-0.03*s,x+sd*0.094*s+0.018*s,b+0.15*s,hz+0.05*s,0.012,shade(c,-0.15),'paint'));}
    if(hi&&o.kind==='pot')mGoggles(M,x,b,hz,false,hi,s);}
  if(hi){const P=[];for(let k=0;k<=8;k++){const a=Math.PI*(0.1+0.8*k/8);P.push([x,b+0.145*s+0.14*s*Math.sin(a),hz+0.116*s*Math.cos(a)+0.0]);}mTube(M,P,0.012*s,4,band,'paint');}
  MTAG.l=0;}
// крыло (антикрыло): плоскость с закрылком и концевыми шайбами
function f60Wing(X,z,w,y,c,col,pl,tilt){const {M,hi}=X,th=0.026;mRBox(M,-w,y,z-c,w,y+th,z,hi?0.008:0,col,'paint');if(hi)mRBox(M,-w*0.96,y+0.05+(tilt||0),z-c-0.12,w*0.96,y+0.07+(tilt||0),z-c*0.3,0.006,col,'paint');
  if(pl&&hi)[-1,1].forEach(sd=>mRBox(M,sd*w-0.01+(sd>0?0:-0.01),y-pl*0.5,z-c-(hi?0.14:0.02),sd*w+0.01+(sd>0?0.01:0),y+th+pl*0.9,z+0.02,0.005,shade(col,-0.1),'paint'));}
// боковой понтон: лофт от z0 к z1 (z0 > z1), x — смещение, w — полуширина, [yb,yt] — низ и верх
function f60Pod(X,col,x,z0,z1,w,yb,yt,tail,skirt){const {M,hi}=X,n=hi?2:1;[-1,1].forEach(sd=>{const mk=(z,k,k2,dx)=>({z,dx:sd*(x+(dx||0)),p:rsec(w*k,w*k*0.9,yb,yt*k2,0.02,0.05,n,'o')});
  const P=[mk(z0,0.55,0.8),mk(z0-0.18,1,1),mk(z1+0.3,1,1),mk(z1,tail||0.6,(tail||0.6)*0.9+0.2,-(tail?0:0.04))];if(!hi)P.shift();mLoft2(M,P,col,'paint',{wrap:true});if(hi)mCap(M,P[0],'#101112','paint',1);mCap(M,P[P.length-1],col,'paint',-1);
  if(skirt&&hi)mRBox(M,sd*(x+w)-0.012,0.075,z1+0.1,sd*(x+w)+0.012,yb+0.14,z0-0.2,0.004,'#26272a','matte');});}

// гонщик полулёжа: тело строится прямым, затем жёстко поворачивается вокруг таза (без сжатия — голова и лицо не искажаются).
// o: sx, ss (сиденье), zS (таз), bT (желаемая высота основания шлема), wy,wz (руль, куда тянутся кисти), hd (смещение шлема вперёд)
function f60Tilt(M,i0,py,pz,a){const c=Math.cos(a),s=Math.sin(a),T=q=>{const h=q[1]-py,d=q[2]-pz;return [q[0],py+h*c+d*s,pz+d*c-h*s];},N=n=>[n[0],n[1]*c+n[2]*s,n[2]*c-n[1]*s];
  for(let i=i0;i<M.F.length;i++){const f=M.F[i];if(f.l!==3)continue;f.p=f.p.map(T);f.n=N(f.n);if(f.vn)f.vn=f.vn.map(N);if(f.deco)f.deco.forEach(d=>{if(d.poly)d.poly=d.poly.map(T);if(d.a)d.a=T(d.a);if(d.b)d.b=T(d.b);});}}
function f60Pilot(X,S,kit,helm,o){const {M,hi}=X,Bd=typeof crewBuild==='function'?crewBuild(S,false,kit):{th:1,head:1},th=Bd.th||1,py=o.ss+0.02,pz=o.zS,lev=0.7*th-0.02,
  a=Math.acos(Math.min(0.95,Math.max(0.35,(o.bT-py)/lev))),c=Math.cos(a),s=Math.sin(a),h=o.wy-py,d=o.wz-pz,pre=[o.sx,py+h*c-d*s,pz+d*c+h*s,0.12],i0=M.F.length;
  MTAG.l=3;mCrew3(M,o.sx,o.ss,pz,kit,false,S,pre);MTAG.l=0;f60Helmet(M,hi,o.sx,py+lev,pz-0.03,Object.assign({s:Bd.head||1},helm));
  f60Tilt(M,i0,py,pz,a);
  const R=(y,z)=>{const hh=y-py,dd=z-pz;return [py+hh*c+dd*s,pz+dd*c-hh*s];},hc=R(py+lev+0.14,pz-0.03),ey=R(py+lev+0.13,pz-0.03+0.1);
  return {a,hy:hc[0],hz:hc[1],eye:[o.sx,ey[0],ey[1]]};}

// подголовник и обтекатель-«горб» за головой гонщика: до верха шлема (up — выше центра головы), плавно сходит на корму
function f60Hump(X,col,P,o){const {M,hi}=X;if(!hi)return;const n=hi?2:1,top=P.hy+o.up,w=o.w||0.15,z1=P.hz-0.1,ze=o.zEnd,Q=[{z:z1,p:rsec(w*0.8,w*0.7,o.rim-0.06,top-0.03,0.02,0.07,n,'o')},{z:z1-0.2,p:rsec(w*0.95,w*0.8,o.rim-0.06,top,0.02,0.08,n,'o')},{z:(z1+ze)/2-0.1,p:rsec(w*0.7,w*0.6,o.eC-0.06,Math.min(top,o.eC+0.16),0.02,0.06,n,'o')},{z:ze,p:rsec(0.06,0.05,o.eC-0.06,o.eC+0.04,0.02,0.03,n,'o')}];
  mLoft2(M,Q,col,'paint');mCap(M,Q[0],'#26211c','leather',1);
  if(hi){const pz=P.hz-0.125,py=P.hy;mRBox(M,-0.085,py-0.13,pz-0.03,0.085,py+0.06,pz+0.012,0.02,'#2a2420','leather');}}

B81_KINDS.formula60=b81Lite(X=>{const {M,S,K,hi,y,col}=X,V=(S.nv?null:b81Var(S)),vs=(i,a,c,d)=>V?V.span(i,a,c):d,vp=(i,A,d)=>V?V.pick(i,A):d,
  E=y<1968?0:y<1973?1:y<1978?2:3,h=hashStr(String(S.cc||'')+(S.num||0)+(S.key||'')),nat=typeof crewNat==='function'?crewNat(S.cc):null,acc=S.acc||nat||'#e8e4d8',dk='#1b1c1e';
  const C=[{wb:2.3,nL:0.58,tL:0.52,w:0.27,wn:0.55,wt:0.5,rim:0.5,nT:0.24,eC:0.6,tT:0.34,yb:0.14,rF:0.305,rR:0.325,twF:0.17,twR:0.23,tF:1.34,tR:1.34,zc1:0.68,zc0:-0.32,sw:0.19,st:0.65},
    {wb:2.42,nL:0.72,tL:0.42,w:0.28,wn:0.5,wt:0.62,rim:0.52,nT:0.17,eC:0.62,tT:0.4,yb:0.1,rF:0.3,rR:0.34,twF:0.27,twR:0.4,tF:1.45,tR:1.5,zc1:0.52,zc0:-0.5,sw:0.16,st:0.55},
    {wb:2.5,nL:0.68,tL:0.4,w:0.27,wn:0.5,wt:0.6,rim:0.56,nT:0.2,eC:0.62,tT:0.4,yb:0.1,rF:0.3,rR:0.35,twF:0.28,twR:0.46,tF:1.45,tR:1.52,zc1:0.5,zc0:-0.52,sw:0.14,st:0.45},
    {wb:2.7,nL:0.75,tL:0.3,w:0.23,wn:0.5,wt:0.7,rim:0.58,nT:0.17,eC:0.62,tT:0.42,yb:0.08,rF:0.3,rR:0.35,twF:0.28,twR:0.46,tF:1.5,tR:1.45,zc1:0.46,zc0:-0.56,sw:0.13,st:0.4}][E];
  const {wb,w,rim,yb,rF,rR,twF,twR,tF,tR,zc1,zc0}=C,zF=wb/2,zR=-wb/2,zn=zF+C.nL+vs(1,-0.04,0.06,0),z0=-zF-C.tL,nT=C.nT,eC=C.eC+vs(2,-0.02,0.04,0),tT=C.tT,sx=0,top=rim,ss=Math.max(yb+0.075,0.195),zS=zc0+0.8;
  X.setWt(hi?'alloy':'disc');
  const HW=[[z0,0.01],[z0+0.3,w*C.wt*0.7],[-1.0,w*C.wt],[zc0-0.1,w*1.0],[zc1+0.1,w],[zn-0.5,w*C.wn*1.3],[zn-0.12,w*C.wn*0.85],[zn,0.03]];
  const YS=[[z0,yb+0.1],[-1.2,yb],[zn-0.4,yb],[zn,yb+0.05]];
  const YT=[[z0,tT],[z0+0.3,tT+0.1],[-1.1,eC-0.04],[zc0-0.2,eC],[zc0,rim+0.04],[zc1,rim],[zc1+0.1,rim-0.01],[zn-0.6,rim-0.1],[zn-0.2,nT+0.06],[zn,nT]];
  const hwf=b81Mono(HW),ysf=b81Mono(YS),ytf=b81Mono(YT),ymf=z=>ysf(z)+(ytf(z)-ysf(z))*0.5;
  const Sh=!hi?gp25LoHull(M,col,z0,zn,hwf,ysf,ytf,zc0,zc1,[zn-0.4,-0.1,z0*0.8]):b81Shell(M,{z0,z1:zn,col,n:2.3,tuck:0.08,sL:0.36,endK0:1.5,N:32,hw:hwf,ys:ysf,ym:ymf,yt:ytf,cut:{z0:zc0,z1:zc1,s:0.66},extraZ:[0.9,0.3,-0.3,-1.0],bulk:[[zc1,'#2a2420',-1],[zc0,'#1a1512',1]],inner:{z0:zc0,z1:zc1,c:'#2a2420'},floor:{xin:0.45}});
  // колёса и подвеска (рычаги от корпуса к ступицам)
  const hub=(sd,r,tt,tw,z)=>{[-1,1].forEach(()=>0);return [sd*(tt/2-tw*0.5),r,z];};
  [-1,1].forEach(sd=>{if(hi){b81Wheel(X,sd*tF/2,rF,zF,rF,twF,true,'alloy');b81Wheel(X,sd*tR/2,rR,zR,rR,twR,false,'alloy');}else{X.WH(sd*tF/2,rF,zF,rF,twF,false,true);X.WH(sd*tR/2,rR,zR,rR,twR,false,false);}
    [[zF,rF,tF,twF],[zR,rR,tR,twR]].forEach(([z,r,tt,tw])=>{const hx=sd*(tt/2-tw*0.5);[[r+0.1,r+0.02,0.14],[r-0.07,r-0.05,0.14]].forEach(([ya,yh,dz])=>{[-1,1].forEach(q=>{if(!hi&&q>0)return;mTube(M,[[sd*(w*0.8),ya,z+q*dz],[hx,yh,z]],0.014,hi?5:3,dk,'paint');});});});
    if(hi){mTube(M,[[sd*0.18,rF+0.12,zF-0.12],[sd*(tF/2-twF*0.5-0.02),rF+0.0,zF+0.02]],0.011,4,'#8a8e94','metal');}});
  // нос: овальная пасть и (с 1968) крыло
  const nose=(x,yy)=>Sh.end(x,yy,true);
  if(E===0){const ov=t=>{const a=t*Math.PI*2;return nose(0.12*Math.cos(a),nT+0.05+0.05*Math.sin(a)+0.02);};if(hi){b81Patch(M,nose,-0.12,0.12,nT-0.0,nT+0.13,6,2,0.004,'#101112','matte');b81Rib(M,ov,0,1,20,0.016,0.006,'#d6dadf','chrome',{h:0.008});}}
  else if(hi)b81Patch(M,nose,-0.14,0.14,nT+0.0,nT+0.06,6,1,0.004,'#101112','matte');
  // крылья по эпохе
  const wcol=E===0?col:shade(col,-0.18);
  if(E===1&&y<1970){// 1968–69: высокое заднее крыло на стойках, «усы» на носу
    f60Wing(X,zR-0.15,0.56,1.08,0.36,wcol,0.12);[-1,1].forEach(sd=>mTube(M,[[sd*0.2,0.5,zR+0.1],[sd*0.28,0.9,zR-0.08],[sd*0.34,1.08,zR-0.2]],0.02,hi?6:3,dk,'metal'));
    if(hi)[-1,1].forEach(sd=>mRBox(M,sd*0.3-0.1,0.2,zn-0.5,sd*0.3+0.1,0.225,zn-0.2,0.01,wcol,'paint'));}
  else if(E===1){if(hi)f60Wing(X,zn+0.1,0.46,0.14,0.28,wcol,0.05);f60Wing(X,zR-0.25,0.55,0.88,0.38,wcol,0.12);if(hi)[-1,1].forEach(sd=>mTube(M,[[sd*0.14,0.5,zR+0.1],[sd*0.2,0.88,zR-0.1]],0.016,5,dk,'metal'));}
  else if(E===2){f60Wing(X,zn+0.06,0.74,0.12,0.32,wcol,0.07);f60Wing(X,zR-0.3,0.56,0.86,0.42,wcol,0.15);if(hi)[-1,1].forEach(sd=>mTube(M,[[sd*0.14,0.5,zR+0.1],[sd*0.22,0.86,zR-0.1]],0.016,5,dk,'metal'));}
  else if(E===3){f60Wing(X,zn+0.05,0.42,0.1,0.26,wcol,0.1);f60Wing(X,zR-0.3,0.5,0.84,0.4,wcol,0.17);if(hi)[-1,1].forEach(sd=>mTube(M,[[sd*0.12,0.46,zR+0.1],[sd*0.2,0.84,zR-0.1]],0.016,5,dk,'metal'));}
  // понтоны: радиаторы по бокам (с 1970 — малые, с 1973 — большие, с 1978 — длинные с юбками)
  if(E===1&&y>=1970)f60Pod(X,col,0.43,0.05,-0.7,0.13,0.1,0.36,0.6);
  if(E===2)f60Pod(X,col,0.46,0.4,-0.85,0.2,0.09,0.44,0.7);
  if(E===3)f60Pod(X,col,0.45,0.55,zR+0.3,0.22,0.075,0.46,0.4,true);
  // выхлоп: пучок труб (1960-е) или трубы с боков (1970-е)
  if(E===0){[-1,1].forEach(sd=>[0,1].forEach(k=>{const P=[[sd*(0.1+k*0.05),0.38+k*0.06,-0.5],[sd*(0.12+k*0.04),0.34+k*0.05,-1.1],[sd*(0.1+k*0.02),0.3+k*0.04,z0-0.14]];if(hi||k===0)mTube(M,P,0.024,hi?8:4,'#c9ccd0','chrome');if(hi)gp25Tail(M,sd*(0.1+k*0.02),0.3+k*0.04,z0-0.14,sd);}));}
  else{[-1,1].forEach(sd=>[0,1].forEach(k=>{if(!hi&&k)return;const yy=0.33+k*0.07;mTube(M,[[sd*0.2,yy,-0.7],[sd*0.16,yy-0.02,-1.2],[sd*0.12,yy-0.04,z0-0.1]],0.022,hi?8:3,'#c9ccd0','chrome');}));}
  // кокпит: валик, сиденье, панель, стекло, руль, гонщик
  const cs=0.66;
  if(hi){[-1,1].forEach(sd=>{const P=[];for(let k=0;k<=12;k++){const z=zc0+(zc1-zc0)*k/12,p=Sh.pt(z,cs,sd);P.push([p[0]+sd*0.006,p[1]+0.008,z]);}mTube(M,P,0.022,6,'#26211c','leather');});
    const P=[];for(let k=0;k<=16;k++){const tt=k/16,sd=tt<0.5?-1:1,u=Math.abs(tt*2-1),p=Sh.pt(zc0,cs+(1-cs)*(1-u),sd);P.push([p[0],p[1]+0.008,zc0-0.004]);}mTube(M,P,0.016,5,'#26211c','leather');
    b81Rib(M,t2=>Sh.top(0,0.05+(zn-0.1)*t2+(-0.0)),0,1,14,0.012,0.004,acc,'paint');}
  const fy=yb+0.03;mFace(M,[[-0.25,fy,zc0+0.02],[0.25,fy,zc0+0.02],[0.25,fy,zc1-0.02],[-0.25,fy,zc1-0.02]],'#241c16','leather',[0,fy-1,0]);
  if(hi)gp10Seat(X,sx,zS,ss,0.15,0.4,0.3,'#26211c');
  const dz=zc1+0.012,pk=E===0?'#1d1d20':'#141416';
  if(hi){mRBox(M,sx-0.2,rim-0.2,dz-0.012,sx+0.2,rim-0.02,dz,0.01,pk,'paint');
    (E===0?[[-0.1,rim-0.09,0.04],[0.0,rim-0.09,0.04],[0.1,rim-0.09,0.04],[-0.05,rim-0.165,0.028],[0.05,rim-0.165,0.028]]:[[0,rim-0.1,0.055],[-0.12,rim-0.15,0.03],[0.12,rim-0.15,0.03]]).forEach(([gx,gy,gr],i)=>b81Gauge(M,[sx+gx,gy,dz-0.014],[0,0,-1],gr,{val:0.25+i*0.15,ticks:10,face:'#16161a'}));}
  const sh=E===0?0.11:0.07,gx0=sx-(E===0?0.17:0.14),gx1=sx+(E===0?0.17:0.14);
  mFace(M,[[gx0,rim+0.01,zc1+0.04],[gx1,rim+0.01,zc1+0.04],[gx1-0.02,rim+sh,zc1],[gx0+0.02,rim+sh,zc1]],K.glass,'glass',[sx,rim+0.05,zc1-1],true);
  if(hi)mTube(M,[[gx0,rim+0.01,zc1+0.04],[gx0+0.02,rim+sh,zc1],[gx1-0.02,rim+sh,zc1],[gx1,rim+0.01,zc1+0.04]],0.007,4,'#d6dadf','chrome');
  const sy=rim-0.02,sz=zc1-0.1;if(hi)b81Steer(M,sx,sy,sz,C.sw,C.st,y);
  // гонщик: комбинезон, шлем своего года; полулёжа глубоко в кокпите (над бортом — шлем и плечи), тело не скручено
  {const kit=Object.assign({},crewKit51(S,false),{top:'overall',coat:E===0?'#e8e4d8':(h&1?'#e8e4d8':nat||'#2a3a5a'),belt:'#3a3a3c',cap:'helmet',hat:'#e8e4d8',goggles:false,scarf:0,tie:undefined,glove:'#d8d4c8'}),
    hcol=E===0?(h%3===0?acc:'#f0eee6'):h%2?(nat||acc):'#f0eee6';
    const P=f60Pilot(X,S,kit,{kind:E===0?'pot':(y<1972||!hi)?'jet':'full',col:hcol,band:hcol===acc?'#f0eee6':acc},{sx,ss,zS,bT:rim+0.1,wy:sy+0.06,wz:sz+0.04});
    if(hi)b81Legs(X,sx,ss,zS,zc1+0.5,ss+0.04,kit.coat,{kneeMax:rim-0.12,reach:0.97,sp:0.5,rs:0.8});   // 15.12: ноги в носу, колени подняты, ступни выше таза
    f60Hump(X,col,P,{rim,eC,up:E<=1?0.0:0.06,zEnd:zc0-0.9,w:E<=1?0.15:0.17});
    M.eye=P.eye;}
  // номер в круге: нос сверху, борта у кокпита, капот двигателя; полоса цвета страны
  if(hi){[-1,1].forEach(sd=>{[[zc1-0.22,rim-0.14],[zc0-0.5,eC-0.12]].forEach(([z,yy],i)=>{const [p,nn]=Sh.side(z,yy,sd);X.plate([p[0]+nn[0]*0.006,p[1],p[2]],nn,[0,0,sd],i?0.26:0.28,i?0.22:0.24,true);});});
    const [p,nn]=Sh.top(0,zn-0.5);X.plate([p[0],p[1]+0.006,p[2]],[0,1,0],[1,0,0],0.34,0.34,true);}
  if(hi)gp25Stripe(X,Sh,acc,rim,zn,z0,ymf,0.07);else mTube(M,[[0,rim+0.012,zc1+0.1],[0,nT+0.05,zn-0.1]],0.03,3,acc,'paint');
  X.tailLamp(0,yb+0.3,z0+0.02);
  M.eyeDown=0.7;M.exh=[[0.12,0.3,z0-0.1]];return {len:[Math.min(z0,zR-0.3-(E?0.42:0))-0.1,zn+0.1+(E?0.06:0)],track:Math.max(tF,tR)+twR};});
