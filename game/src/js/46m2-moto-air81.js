/* ===== 0.81 · 3D (81.2): мотоцикл 1960-х и поршневой истребитель 1940-х — гладкими телами по сечениям =====
   Общие помощники — в 46m-body81.js (b81Grid, b81Rev, b81Patch, b81Rib, b81Lamp, b81Tread). */

// Замкнутое тело по сечениям: sec(z,a) → [x,y] (a — угол по кругу сечения); zs — станции; кромки — по тем же станциям
function b81Pod(M,zs,sec,col,mat,o){o=o||{};const K=o.K||(MLOD?18:8),G=zs.map(z=>{const row=[];for(let k=0;k<=K;k++){const [x,y]=sec(z,k/K*Math.PI*2);row.push(o.xf?o.xf([x,y,z]):[x,y,z]);}return row;});
  const ctr=zs.map(z=>{const [x0,y0]=sec(z,0),[x1,y1]=sec(z,Math.PI);const p=[(x0+x1)/2,(y0+y1)/2,z];return o.xf?o.xf(p):p;});
  return b81Grid(M,G,(i,j,c)=>o.cls?o.cls(i,j,c):{c:col,m:mat||'paint',two:o.two},(c,i)=>ctr[i]);}
const b81Ell=(w,h,cy,n)=>a=>{const c=Math.cos(a),s=Math.sin(a),e=2/(n||2);return [w*Math.sign(c)*Math.pow(Math.abs(c),e),cy+h*Math.sign(s)*Math.pow(Math.abs(s),e)];};

/* ===== дорожный мотоцикл 1960-х: двухцилиндровый мотор с рёбрами, бак-«капля», двухместное седло, хромированные крылья и глушители ===== */
B81_KINDS.moto60=X=>{const {M,S,hi}=X,col=S.color||'#20304a',chrome='#cfd3d8',alu='#b7bbc0',blk='#141416',r=0.335,zF=0.7,zR=-0.7;
  const V=b81Var(S),vs=(i,a,b)=>V?V.span(i,a,b):1,vo=(i,a,b)=>V?V.span(i,a,b):0,tW=vs(2,0.8,1.28),bW=vs(4,0.8,1.2),bH=vo(18,-0.03,0.07),lS=vs(5,0.8,1.3),mL=vs(15,0.7,1.35),mR=vs(14,0.8,1.3),mUp=V&&V.r(19)>0.6?V.span(19,0.08,0.25):0,fwS=vs(6,0.7,1.5),sWd=vs(16,0.8,1.3),sHt=vo(13,-0.03,0.05),fAr=vs(12,0.92,1.12);
  X.setWt('wire');
  // колёса и протектор
  X.WH(0,r,zF,r,0.09,false,true);X.WH(0,r,zR,r,0.1,false,false);M.wheels.forEach((w,i)=>b81Tread(M,w,{tw:i?0.1:0.09,wi:i+1}));
  const HB=[0.45,0.72],HT=[0.37,0.93],SN=[-0.32,0.86],PV=[-0.24,0.36],P=(x,q)=>[x,q[1],q[0]],tb=(a,b,rr,c)=>X.tube([a,b],rr||0.016,c||blk,'paint');
  // рама: рулевая колонка, верхняя труба, две нижние (колыбель), подрамник; маятник и амортизаторы
  X.tube([P(0,HB),P(0,HT)],0.03,blk,'paint');tb(P(0,HT),P(0,SN),0.019);
  [-1,1].forEach(sd=>{X.tube([[0,HB[1],HB[0]],[sd*0.05,0.5,0.32],[sd*0.075,0.19,0.18],[sd*0.075,0.17,-0.22],[sd*0.06,0.42,-0.3],[sd*0.03,SN[1],SN[0]]],0.016,blk,'paint');
    tb([sd*0.06,SN[1]-0.02,SN[0]],[sd*0.09,0.86,-0.72],0.013);tb([sd*0.07,0.42,-0.3],[sd*0.09,0.84,-0.66],0.013);
    tb([sd*0.075,PV[1],PV[0]],[sd*0.075,r,zR],0.02);   // маятник
    const a=[sd*0.095,r+0.04,zR+0.04],b=[sd*0.095,0.83,-0.62];X.tube([a,b],0.018,chrome,'chrome');
    for(let k=0;k<8;k++){const t=0.15+k*0.08,c=[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];b81Rev(M,c,b81sub(b,a),[[0.03,-0.006],[0.033,0],[0.03,0.006]],hi?10:5,chrome,'chrome');}});
  // вилка: хромированные перья, алюминиевые стаканы, траверсы
  [-1,1].forEach(sd=>{const top=[sd*0.085,HT[1]+0.02,HT[0]],mid=[sd*0.085,0.6,HB[0]+(0.6-HB[1])/(r-HB[1])*(zF-HB[0])],bot=[sd*0.085,r+0.02,zF];
    X.tube([top,mid],0.019,chrome,'chrome');X.tube([mid,bot],0.026,alu,'metal');});
  [HT[1]+0.02,HB[1]-0.02].forEach((yy,i)=>{const z=i?HB[0]+0.01:HT[0];mRBox(M,-0.11,yy-0.02,z-0.03,0.11,yy+0.02,z+0.04,0.012,i?alu:chrome,i?'metal':'chrome');});
  // фара в хромовом корпусе, спидометр, руль с ручками и рычагами, зеркало
  const hc=[0,0.93,0.52];b81Rev(M,hc,[0,0,1],[[0.001,-0.13],[0.07*lS,-0.12],[0.1*lS,-0.06],[0.105*lS,0.0],[0.098*lS,0.02]],hi?18:8,chrome,'chrome');b81Lamp(M,[0,0.93,0.535],[0,0,1],0.092*lS,{rim:chrome});
  b81Rev(M,[0,1.04,0.42],[0,0.5,0.85],[[0.001,-0.04],[0.045,-0.035],[0.05,0.0],[0.045,0.005]],hi?14:6,chrome,'chrome');b81Rev(M,[0,1.04,0.42],[0,0.5,0.85],[[0.04,0.006],[0,0.006]],hi?14:6,'#efe8d8','paint');
  // руль шире, ручки длиннее и толще, рычаги сцепления и тормоза — под пальцы (слово автора: «ручки управления короткие, как за них взяться?»)
  const bar=[[-0.44,1.09,0.22],[-0.3,1.08,0.28],[-0.12,1.03,0.36],[0.12,1.03,0.36],[0.3,1.08,0.28],[0.44,1.09,0.22]].map(q=>[q[0]*bW,q[1]+bH,q[2]]);X.tube(bar,0.012,chrome,'chrome');
  [-1,1].forEach(sd=>{X.tube([[sd*0.31,1.081,0.275],[sd*0.45,1.092,0.215]],0.022,blk,'leather');mLathe(M,[sd*0.455,1.093,0.213],'x',[[0.024,0],[0.02,sd*0.012],[0,sd*0.014]],8,blk,'leather');
    X.tube([[sd*0.27,1.09,0.3],[sd*0.33,1.1,0.34],[sd*0.42,1.07,0.33]],0.007,chrome,'chrome');mRBox(M,sd*0.27-0.02,1.075,0.27,sd*0.27+0.02,1.105,0.31,0.008,chrome,'chrome');});
  X.tube([[0.2,1.08,0.31],[0.24,1.22,0.28]],0.006,chrome,'chrome');b81Rev(M,[0.24,1.23,0.28],[0,0.2,-1],[[0.045,-0.01],[0.05,0.0],[0,0.012]],hi?12:6,chrome,'chrome');
  // бак-«капля»: сечения — скруглённые, к носу уже и ниже; хромовые бока, резиновые наколенники, пробка
  const tz=[-0.17,-0.12,-0.04,0.06,0.16,0.26,0.34,0.4,0.43],tw0=b81Mono([[-0.17,0.05],[-0.12,0.12],[0,0.165],[0.2,0.16],[0.36,0.12],[0.43,0.04]]),tw=z=>tw0(z)*tW,tt=b81Mono([[-0.17,0.9],[-0.1,0.97],[0.1,1.03],[0.3,1.04],[0.43,0.99]]),tbm=b81Mono([[-0.17,0.86],[0.43,0.9]]);
  const tsec=(z,a)=>{const w=tw(z),h=(tt(z)-tbm(z))/2;return b81Ell(w,h,(tt(z)+tbm(z))/2,2.4)(a);};
  b81Pod(M,tz.concat(hi?[-0.15,0.0,0.12,0.22,0.3,0.38,0.415]:[]).sort((a,b)=>a-b),tsec,col,'paint',{K:hi?22:8});
  [-1,1].forEach(sd=>{const sp=(z,y)=>{const w=tw(z),h=(tt(z)-tbm(z))/2,cy=(tt(z)+tbm(z))/2,q=Math.max(-1,Math.min(1,(y-cy)/h)),x=w*Math.pow(Math.max(0,1-Math.pow(Math.abs(q),2.4/2*2/2.4*1.2)),0.5);
      const a=Math.asin(Math.max(-0.999,Math.min(0.999,q))),pt=tsec(z,sd>0?a:Math.PI-a),p=[pt[0],pt[1],z],n=b81nrm([pt[0],(pt[1]-cy)*0.6,0]);return [p,n];};
    b81Patch(M,sp,0.0,0.28,-0.55,0.35,6,4,0.003,chrome,'chrome');b81Patch(M,sp,0.03,0.22,-0.35,0.15,4,3,0.006,col,'paint');
    b81Patch(M,sp,-0.14,-0.02,-0.5,0.3,3,3,0.004,'#1a1a1b','matte');});
  b81Rev(M,[0.05,1.035,0.22],[0,1,0],[[0.035,0],[0.035,0.012],[0.025,0.02],[0,0.022]],hi?12:6,chrome,'chrome');
  // двухместное седло с хромовым кантом; боковые крышки
  const sz=[-0.78,-0.74,-0.62,-0.45,-0.3,-0.17,-0.12],sw0=b81Mono([[-0.78,0.1],[-0.72,0.13],[-0.3,0.135],[-0.12,0.09]]),sw=z=>sw0(z)*sWd,st0=b81Mono([[-0.78,0.9],[-0.7,0.94],[-0.4,0.95],[-0.2,0.93],[-0.12,0.9]]),st=z=>st0(z)+sHt;
  b81Pod(M,sz,(z,a)=>{const [x,y]=b81Ell(sw(z),0.05,st(z)-0.04,3)(a);return [x,Math.max(y,st(z)-0.075)];},blk,'leather',{K:hi?18:8});
  b81Rib(M,t=>{const z=-0.76+0.62*t;return [[0,st(z)-0.07,z],[0,-1,0]];},0,1,6,0.26,0.002,chrome,'chrome');
  [-1,1].forEach(sd=>{mRBox(M,sd>0?0.05:-0.16,0.5,-0.52,sd>0?0.16:-0.05,0.78,-0.2,0.05,col,'paint');b81Patch(M,(z,y)=>[[sd*0.165,y,z],[sd,0,0]],-0.45,-0.28,0.58,0.7,2,2,0.002,chrome,'chrome');});
  // мотор: картер, два цилиндра с рёбрами, головка, крышка клапанов, карбюраторы, коробка передач
  b81Pod(M,[-0.3,-0.27,-0.2,0.0,0.12,0.18,0.2],(z,a)=>b81Ell(0.13*(z>0.12?0.8:1),0.13,0.36,3)(a),alu,'metal',{K:hi?18:8});
  const cax=b81nrm([0,1,0.28]);
  for(let k=0;k<9;k++){const c=b81add([0,0.5,0.07],cax,0.03+k*0.026);mRBox(M,-0.12,c[1]-0.006,c[2]-0.085+k*0.0,0.12,c[1]+0.006,c[2]+0.085,0.02,alu,'metal');}
  {const c=b81add([0,0.5,0.07],cax,0.26);mRBox(M,-0.11,c[1]-0.02,c[2]-0.09,0.11,c[1]+0.05,c[2]+0.08,0.03,alu,'metal');mRBox(M,-0.09,c[1]+0.05,c[2]-0.07,0.09,c[1]+0.09,c[2]+0.06,0.03,'#c9cdd2','chrome');}
  for(let k=0;k<9;k++){const c=b81add([0,0.5,0.07],cax,0.03+k*0.026);mRBox(M,-0.085,c[1]-0.012,c[2]-0.07,0.085,c[1]+0.012,c[2]+0.07,0.01,'#7d8186','metal');}
  [-1,1].forEach(sd=>{X.tube([[sd*0.04,0.68,-0.06],[sd*0.05,0.66,-0.16]],0.026,alu,'metal');b81Rev(M,[sd*0.05,0.66,-0.17],[0,0,-1],[[0.026,0],[0.04,0.05],[0.042,0.06]],hi?10:5,chrome,'chrome');});
  mRBox(M,-0.12,0.22,-0.32,0.12,0.42,-0.12,0.05,alu,'metal');b81Rev(M,[0.135,0.34,-0.05],[1,0,0],[[0.1,0],[0.1,0.01],[0.07,0.02],[0,0.02]],hi?16:8,'#c9cdd2','chrome');
  // выпуск: две хромовые трубы вниз и назад к «сигарам» глушителей
  [-1,1].forEach(sd=>{const x=sd*0.07;X.tube([[x,0.66,0.2],[x*1.6,0.56,0.3],[sd*0.14,0.32,0.28],[sd*0.16,0.24,0.05],[sd*0.17,0.26,-0.35],[sd*0.18,0.3+mUp*0.6,-0.5]],0.019,chrome,'chrome');
    b81Rev(M,[sd*0.18,0.3+mUp*0.6,-0.5],[0,0.06+mUp*1.8,-1],[[0.02,0],[0.045*mR,0.08],[0.046*mR,0.42*mL],[0.038*mR,0.47*mL],[0.015,0.48*mL],[0.0,0.48*mL]],hi?14:6,chrome,'chrome');});
  // крылья: переднее — хромированное на стойках, заднее — в цвет, с фонарём и номером
  const fArc=[];for(let k=0;k<=(hi?14:6);k++){const a=-0.35+k/(hi?14:6)*(Math.PI*0.62);fArc.push([r+Math.sin(a+0.2)*0.39*fAr,zF+Math.cos(a+0.2)*0.39*fAr]);}mSweep(M,0,fArc.reverse(),0.12*fwS,0.035,chrome,[r,zF],{mat:'chrome'});
  [-1,1].forEach(sd=>tb([sd*0.065,r,zF],[sd*0.065,r+0.3,zF+0.22],0.006,chrome));
  const rArc=[];for(let k=0;k<=(hi?14:6);k++){const a=Math.PI*0.25+k/(hi?14:6)*(Math.PI*0.6);rArc.push([r+Math.sin(a)*0.4*fAr,zR+Math.cos(a)*0.4*fAr]);}mSweep(M,0,rArc,0.13*fwS,0.035,col,[r,zR]);
  MTAG.l=1;b81Rev(M,[0,0.7,-1.05],[0,0.15,-1],[[0.04,-0.03],[0.045,0.0],[0.03,0.02],[0,0.025]],hi?12:6,'#b3140c','lens');MTAG.l=0;M.lamps.push([0,0.7,-1.08]);
  b81Plate(M,(x,y)=>[[x,y,-1.03],[0,0.2,-1]],-0.1,0.1,0.52,0.64);
  // цепь и щиток, подножки, педаль тормоза, рычаг кикстартера
  X.tube([[-0.11,0.36,-0.08],[-0.11,r+0.02,zR]],0.013,'#2a2b2e','metal');mRBox(M,-0.13,0.37,-0.62,-0.09,0.42,-0.1,0.01,col,'paint');
  [-1,1].forEach(sd=>{X.tube([[sd*0.1,0.3,-0.12],[sd*0.24,0.3,-0.12]],0.013,blk,'paint');X.tube([[sd*0.18,0.3,-0.12],[sd*0.25,0.3,-0.12]],0.019,blk,'leather');});
  X.tube([[0.14,0.38,-0.2],[0.16,0.48,-0.33],[0.2,0.46,-0.36]],0.01,chrome,'chrome');
  // ездок: кожаная куртка, очки, руки на руле, ноги на подножках
  // переключатели на руле: слева — свет и сигнал, справа — «стоп» и стартер; приборы на траверсе — спидометр и тахометр; второе зеркало; ветровой щиток
  [-1,1].forEach(sd=>{mRBox(M,sd*0.29-0.022,1.065,0.262,sd*0.29+0.022,1.11,0.305,0.012,'#1a1a1c','paint');
    [[0.0,1.1],[0.012,1.085],[-0.012,1.085]].forEach(([dz,yy],i)=>mLathe(M,[sd*0.29,yy,0.26+dz*0+0.0],'z',[[0.006,0],[0.006,-0.006],[0.001,-0.007]],6,i?'#d9d6cc':(sd>0?'#c62f22':'#d9d6cc'),'paint'));});
  X.tube([[-0.2,1.08,0.31],[-0.24,1.22,0.28]],0.006,chrome,'chrome');b81Rev(M,[-0.24,1.23,0.28],[0,0.2,-1],[[0.045,-0.01],[0.05,0.0],[0,0.012]],hi?12:6,chrome,'chrome');
  [-0.065,0.065].forEach((x,i)=>{b81Rev(M,[x,1.07,0.4],[0,0.6,-0.8],[[0.001,-0.045],[0.042,-0.04],[0.047,0.0],[0.042,0.005]],hi?14:6,'#1a1a1c','paint');b81Gauge(M,[x,1.07,0.4],[0,0.6,-0.8],0.038,{val:i?0.45:0.3,ticks:16});});
  if(!V||V.r(20)>0.45){const fs=[];const W=0.2,H=0.2;b81Grid(M,[[[-W,1.1,0.47],[W,1.1,0.47]],[[-W*0.95,1.1+H*0.5,0.44],[W*0.95,1.1+H*0.5,0.44]],[[-W*0.8,1.1+H,0.4],[W*0.8,1.1+H,0.4]]],()=>({c:'#7a8a92',m:'glass',two:true}),c=>[0,1.0,0.0]);
    [-1,1].forEach(sd=>X.tube([[sd*W*0.9,1.11,0.47],[sd*0.09,1.0,0.5]],0.006,chrome,'chrome'));}
  // ездок: кожаная куртка, кепка, очки на кепке; волосы, глаза; ноги — плавные бёдра и голени, сапоги
  if(X.crew){const base=crewKit51(S,false),hm=/^h(Full|Open|Half|Pud)$/.test(base.cap||''),kit=Object.assign({},base,{top:'leather',coat:'#2b211b'},hm?{}:{cap:'cap',hat:'#3a3632'},{goggles:false,scarf:0,glove:'#2a1e16',belt:'#141414'});MTAG.l=3;   // шлем года (закрытый с 1970-х, открытый, полушлем) — из набора моды; кепка только там, где шлема не было
    const sy=0.92,sz=-0.36;mCrew3(M,0,sy,sz,kit,false,S,[0,1.085,0.25,0.38]);
    [[0.22,0.3,-0.1],[-0.22,0.3,-0.1]].forEach(ft=>{const sd=ft[0]<0?-1:1,hp=[sd*0.1,sy+0.06,sz+0.02],F=[ft[0],ft[1]+0.08,ft[2]-0.02],kn=legKnee(hp,F,0.44,0.45);kn[0]=sd*Math.max(0.15,Math.abs(kn[0]));
      const mid=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t],sg=hi?(B81.hd?14:10):4;
      mTube(M,[hp,mid(hp,kn,0.35),mid(hp,kn,0.75),kn],[0.08,0.072,0.062,0.056],sg,'#2e3a52','cloth');
      mTube(M,[kn,mid(kn,F,0.3),mid(kn,F,0.75),F],[0.056,0.05,0.042,0.04],sg,'#2e3a52','cloth');
      mTube(M,[[F[0],F[1]+0.08,F[2]],[F[0],F[1]-0.02,F[2]]],[0.045,0.046],sg,'#1e1611','leather');
      mRBox(M,F[0]-0.042,F[1]-0.055,F[2]-0.08,F[0]+0.042,F[1]+0.01,F[2]+0.12,0.03,'#1e1611','leather');mSphere(M,F[0],F[1]-0.03,F[2]+0.12,0.042,'#1e1611','leather',0.7);});
    MTAG.l=0;}
  M.eye=[0,1.62,-0.32];M.eyeDown=1.1;M.exh=[[0.18,0.3,-0.98]];return {len:[-1.08,0.98],track:0.3,lean:1};};

/* ===== поршневой истребитель 1940-х: низкоплан, рядный мотор с коком, фонарь-«капля», убирающиеся стойки ===== */
// Общий облик своего класса и эпохи, без копии конкретного самолёта и без чужих эмблем; знаки — по стране (AIR_MARK)
B81_KINDS.fighter40=X=>{X.setWt('disc');const {M,S,hi}=X,col=S.color||'#3e4a30',under='#a9b3b8',blk='#151617',metal='#7d8186',L0=-5.4,L1=4.05;
  // фюзеляж: высота и ширина по длине; гаргрот за фонарём; низ — к килю
  const fw=b81Mono([[L0,0.06],[-4.6,0.22],[-2.5,0.42],[-0.6,0.52],[1.2,0.5],[3.0,0.46],[3.75,0.4],[L1,0.33]]),
    ft=b81Mono([[L0,1.98],[-4.6,1.95],[-2.5,1.88],[-1.2,1.9],[0.6,1.92],[2.4,1.86],[3.6,1.74],[L1,1.6]]),
    fb=b81Mono([[L0,1.84],[-4.6,1.66],[-2.5,1.2],[-0.8,0.86],[1.0,0.84],[2.8,0.98],[3.6,1.12],[L1,1.24]]);
  const zs=[];for(let k=0;k<=(hi?40:12);k++)zs.push(L0+(L1-L0)*k/(hi?40:12));zs.push(L0+0.03,L1-0.03,L1-0.1);
  b81Pod(M,zs.sort((a,b)=>a-b).filter((z,i,a)=>!i||z-a[i-1]>0.01),(z,a)=>{const w=fw(z),h=(ft(z)-fb(z))/2,c=Math.cos(a),s=Math.sin(a);const n=s>0?2.1:2.4;const e=2/n;return [w*Math.sign(c)*Math.pow(Math.abs(c),e),(ft(z)+fb(z))/2+h*Math.sign(s)*Math.pow(Math.abs(s),e)];},col,'paint',
    {K:hi?24:10,cls:(i,j,c)=>({c:c[1]<(ft(c[2])+fb(c[2]))/2-0.05?under:col,m:'paint'})});
  // кок и винт: три лопасти с закруткой
  b81Rev(M,[0,1.42,L1-0.02],[0,0,1],[[0.33,0],[0.32,0.12],[0.26,0.32],[0.15,0.5],[0.04,0.62],[0,0.64]],hi?20:8,'#d0c8a8','paint');
  for(let q=0;q<3;q++){const a0=q/3*Math.PI*2+0.3,B=[],N=hi?8:3;for(let k=0;k<=N;k++){const t=k/N,rr=0.25+t*1.45,ch=0.24*(1-0.55*t)*(t<0.15?0.7+t*2:1),tw=0.75-t*0.55,ca=Math.cos(a0),sa=Math.sin(a0);
      const cx=ca*rr,cy=1.42+sa*rr,dx=-sa,dy=ca,le=[cx+dx*ch*0.35*Math.cos(tw),cy+dy*ch*0.35*Math.cos(tw),L1+0.12+ch*0.35*Math.sin(tw)],te=[cx-dx*ch*0.65*Math.cos(tw),cy-dy*ch*0.65*Math.cos(tw),L1+0.12-ch*0.65*Math.sin(tw)];B.push([le,te]);}
    b81Grid(M,B,(i)=>({c:i>=B.length-2?'#d8c440':blk,m:'paint',two:true}),c=>[0,1.42,L1-3]);}
  // крыло: профиль 14 % у корня, 9 % у конца; законцовки скруглены; V 6°; элероны и закрылки — швами
  const span=5.65,yW=1.0,zLE0=1.05,c0=2.35,ct=1.0,dh=Math.tan(6*Math.PI/180);
  const chord=x=>{const t=x/span;return (c0+(ct-c0)*t)*Math.sqrt(Math.max(0.02,1-Math.pow(Math.max(0,(t-0.82)/0.18),2)));},zle=x=>zLE0-0.18*x/span-(c0-chord(x))*0.25,foil=(u,th)=>{const yt=5*th*(0.2969*Math.sqrt(u)-0.126*u-0.3516*u*u+0.2843*u*u*u-0.1036*u*u*u*u);return yt;};
  const wingPt=(sd,x,u,up)=>{const c=chord(x),th=0.14-0.05*x/span,z=zle(x)-u*c,y=yW+x*dh+(up?1:-1)*foil(u,th)*c+(up?0.02:0)*c*Math.sin(u*Math.PI);return [sd*x,y,z];};
  const XS=[];for(let k=0;k<=(hi?18:6);k++)XS.push(0.35+(span-0.35)*Math.sin(k/(hi?18:6)*Math.PI/2));const US=[];for(let k=0;k<=(hi?14:5);k++)US.push(Math.pow(k/(hi?14:5),1.8));
  [-1,1].forEach(sd=>{const G=XS.map(x=>US.map(u=>wingPt(sd,x,u,true)).concat(US.slice(0,-1).reverse().map(u=>wingPt(sd,x,u,false))));
    b81Grid(M,G,(i,j,c)=>({c:j>=US.length?under:col,m:'paint'}),(c,i)=>[sd*XS[Math.min(i,XS.length-1)],yW+XS[Math.min(i,XS.length-1)]*dh,zle(XS[Math.min(i,XS.length-1)])-chord(XS[Math.min(i,XS.length-1)])*0.4]);
    // швы элерона и закрылка (сверху), пулемёты в передней кромке, посадочная фара
    b81Rib(M,t=>{const x=3.2+2.0*t;return [wingPt(sd,x,0.74,true),[0,1,0]];},0,1,6,0.006,0.002,'#2a2c2a','matte');b81Rib(M,t=>{const x=0.6+2.5*t;return [wingPt(sd,x,0.76,true),[0,1,0]];},0,1,6,0.006,0.002,'#2a2c2a','matte');
    [2.0,2.25,2.5].forEach(x=>{const p=wingPt(sd,x,0.0,true);X.tube([[p[0],p[1]-0.02,p[2]-0.2],[p[0],p[1]-0.02,p[2]+0.32]],0.018,blk,'metal');});
    // знак на крыле
    const mk=typeof AIR_MARK!=='undefined'&&AIR_MARK[typeof airMarkKey==='function'?airMarkKey(S.cc||'us',S.y):'us'];if(mk&&mk.ring){const xc=4.0,zc=zle(xc)-chord(xc)*0.45;mk.ring.forEach((cc,i)=>{const rr=0.42*(mk.rr?mk.rr[i]:1-i*0.33);b81Patch(M,(a,rho)=>{const x=xc+Math.cos(a)*rho,z=zc+Math.sin(a)*rho;return [[sd*x,yW+x*dh+foil(0.4,0.1)*chord(x)+0.015,z],[0,1,0]];},0,Math.PI*2,0,rr,hi?20:8,1,0.004+i*0.003,cc,'paint');});}});
  // хвост: стабилизатор и киль с рулями
  const tail=(sd,vert)=>{const sp=vert?1.55:2.05,c0t=1.25,G=[];for(let k=0;k<=(hi?8:3);k++){const t=k/(hi?8:3),x=t*sp*Math.sqrt(1-Math.pow(Math.max(0,(t-0.7)/0.3),2)*0.6),c=c0t*(1-0.5*t)*Math.sqrt(Math.max(0.05,1-Math.pow(Math.max(0,(t-0.75)/0.25),2))),zl=-4.25-0.2*t-(c0t-c)*0.3;
      const row=US.map(u=>{const y=foil(u,0.1)*c;return vert?[y,1.9+x,zl-u*c]:[sd*(0.15+x),1.8+y,zl-u*c];}).concat(US.slice(0,-1).reverse().map(u=>{const y=-foil(u,0.1)*c;return vert?[y,1.9+x,zl-u*c]:[sd*(0.15+x),1.8+y,zl-u*c];}));G.push(row);}
    b81Grid(M,G,()=>({c:col,m:'paint'}),c=>vert?[0,c[1],c[2]]:[c[0]*0.5,1.8,c[2]]);};
  tail(1,false);tail(-1,false);tail(1,true);
  // фонарь-«капля»: козырёк с рамой, сдвижная часть; гаргрот
  const cz=[-1.15,-1.0,-0.7,-0.3,0.1,0.42,0.6],cw=b81Mono([[-1.15,0.05],[-0.9,0.26],[-0.3,0.31],[0.3,0.3],[0.6,0.2]]),ch=b81Mono([[-1.15,1.92],[-0.9,2.22],[-0.4,2.36],[0.1,2.33],[0.45,2.12],[0.6,1.93]]);
  b81Pod(M,cz.concat(hi?[-1.08,-0.85,-0.5,-0.1,0.25,0.52]:[]).sort((a,b)=>a-b),(z,a)=>{const s=Math.sin(a),c=Math.cos(a);if(s<0)return [cw(z)*c,1.9];return [cw(z)*Math.sign(c)*Math.pow(Math.abs(c),0.85),1.9+(ch(z)-1.9)*Math.pow(s,0.8)];},'#5d6f78','glass',{K:hi?20:8,two:true,
    cls:(i,j,c)=>c[1]<1.92?null:{c:'#5d6f78',m:'glass',two:true}});
  [0.42,-0.55,-0.95].forEach(z=>{const R=[];for(let k=0;k<=12;k++){const a=k/12*Math.PI,c=Math.cos(a);R.push([cw(z)*Math.sign(c)*Math.pow(Math.abs(c),0.85)*1.02,1.9+(ch(z)-1.9)*Math.pow(Math.sin(a),0.8)+0.008,z]);}X.tube(R,0.016,col,'paint',5);});
  // кабина: приборная доска, прицел, сиденье; лётчик в шлемофоне
  mRBox(M,-0.32,1.5,0.35,0.32,1.88,0.5,0.03,blk,'paint');b81Rev(M,[0,2.0,0.44],[0,0,-1],[[0.04,0],[0.04,0.06],[0,0.06]],8,blk,'metal');
  mRBox(M,-0.24,1.05,-0.85,0.24,1.5,-0.55,0.04,'#3a3f38','paint');
  if(X.crew){MTAG.l=3;mCrew3(M,0,1.32,-0.55,{top:'leather',coat:'#4a3a2a',cap:'helmet',hat:'#3a2a1e',goggles:true,scarf:'#e8e4da',glove:'#3a2a1c'},false,S,[0,1.6,-0.15,0.1]);MTAG.l=0;}
  // радиатор под фюзеляжем, выхлопные патрубки, антенна
  b81Pod(M,[-1.9,-1.75,-1.0,-0.35,-0.2],(z,a)=>{const c=Math.cos(a),s=Math.sin(a);return [0.3*Math.sign(c)*Math.pow(Math.abs(c),0.6),0.8+0.12*Math.sign(s)*Math.pow(Math.abs(s),0.8)];},under,'paint',{K:hi?16:8});
  b81Patch(M,(x,y)=>[[x,y,-0.195],[0,0,1]],-0.25,0.25,0.7,0.9,2,2,0.004,'#121314','matte');
  [-1,1].forEach(sd=>{for(let k=0;k<6;k++){const z=2.9-k*0.2,x=sd*(fw(z)+0.01);b81Rev(M,[x,1.55,z],[sd*0.6,-0.2,-0.8],[[0.035,0],[0.04,0.09],[0.03,0.1]],hi?8:4,'#3b2e26','metal');}});
  X.tube([[0,2.3,-1.6],[0,2.62,-2.2]],0.012,blk,'metal');
  // шасси: стойки со щитками, колёса; хвостовое колесо
  [-1,1].forEach(sd=>{const x=sd*1.7,top=[x,yW+1.7*dh-0.05,0.55],w=[sd*1.92,0.34,0.85];X.tube([top,[w[0]-sd*0.13,w[1]+0.03,w[2]]],0.045,metal,'chrome');
    b81Patch(M,(u,v)=>[[sd*(1.76+u*0.08),0.71+v*0.46,0.9-v*0.22],[sd,0,0]],0,1,0,1,1,3,0.04,col,'paint');X.WH(w[0],w[1],w[2],0.34,0.17,false,false);});
  // стоянка на земле: самолёт с хвостовым колесом стоит носом вверх — поворот вокруг оси главных колёс
  const th=12.5*Math.PI/180,cR=Math.cos(th),sR=Math.sin(th),py=0.34,pz=0.85,rot=q=>[q[0],py+(q[1]-py)*cR+(q[2]-pz)*sR,pz+(q[2]-pz)*cR-(q[1]-py)*sR],rn=q=>[q[0],q[1]*cR+q[2]*sR,q[2]*cR-q[1]*sR];
  M.F.forEach(f=>{f.p=f.p.map(rot);f.n=rn(f.n);if(f.vn)f.vn=f.vn.map(rn);if(f.deco)f.deco.forEach(d=>{if(d.poly)d.poly=d.poly.map(rot);if(d.a)d.a=rot(d.a);if(d.b)d.b=rot(d.b);});});M.wheels=M.wheels.map(w=>{const q=rot(w);return [q[0],q[1],q[2],w[3]];});
  const tb=rot([0,fb(-4.7),-4.7]);X.WH(0,0.15,tb[2],0.15,0.08,false,false);X.tube([[0,0.15,tb[2]],[0,tb[1]+0.05,tb[2]+0.15]],0.03,metal,'metal');
  M.wheels.forEach((w,i)=>b81Tread(M,w,{tw:i<2?0.17:0.08,wi:i+1}));M.eye=rot([0,2.15,-0.5]);
  return {len:[L0,L1+0.7],track:3.8};};

// виды для образца: самолёт рисуется тем же путём, что машина (style:'air81')
(function(){const k0=body81Kind;body81Kind=function(S){if(S&&S.style==='air81')return 'fighter40';if(S&&S.style==='moto'&&S.y>=1955&&S.y<1976&&S.b!=='mb4'&&S.b!=='mb7')return 'moto60';return k0(S);};})();
