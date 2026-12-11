/* ================= 0.80, блок 12 (ТЗ 4.9): ФОРМУЛЬНАЯ МАШИНА 1934–1999 И СПОРТИВНЫЕ ПРОТОТИПЫ ПО ЭПОХАМ =================
   Было: все одноместные гоночные машины после 1925 года (и формула игрока, и соперники на Гран-при) рисовались машиной 1925 года
   (стиль gp1925): узкий корпус, радиатор спереди, спицы; в гонках на выносливость после 1950 года соперники — родстером тридцатых.
   Теперь облик — по эпохе (образцы — research/0.80/looks/forms.jsonl):
     f37 — 1934–1951: мотор спереди, высокий обтекаемый корпус, решётка-«рот», спицы (Mercedes-Benz W125 1937, Alfa Romeo 158);
     f55 — 1952–1960: ниже и длиннее, овальный «рот», обтекатель за головой (Maserati 250F 1954);
     f62 — 1961–1967: мотор за пилотом, «сигара», пилот полулёжа, открытый мотор и выхлопные трубы (Cooper T51, Lotus 25 1962);
     f70 — 1968–1972: антикрылья — заднее на стойках, «усы» на носу; клиновидный корпус (Lotus 49B 1968, Lotus 72 1970);
     f75 — 1973–1977: высокий воздухозаборник над головой, переднее крыло во всю ширину, боковые понтоны с радиаторами (Tyrrell 007, Ferrari 312T);
     f79 — 1978–1982: «граунд-эффект» — длинные понтоны до задних колёс с юбками до земли (Lotus 79 1978, Williams FW07 1979);
     f85 — 1983–1988: плоское дно, короткие понтоны «бутылкой», большое заднее крыло (McLaren MP4/2 1984, MP4/4 1988);
     f95 — 1989–1999: поднятый нос (с 1990 года, Tyrrell 019) с крылом под ним, заборник над шлемом, высокие борта кокпита
           (Williams FW14B 1992, Ferrari F310 1996); с 1998 года — уже колея и шины с канавками.
   Прототипы на выносливость (соперники в гонках типа endurance): p55 — Jaguar D-Type 1954 (обтекаемый, киль за пилотом),
     p64 — Ford GT40 1966 (низкое закрытое купе), p70 — Porsche 917K 1970 (клин и короткий хвост), p82 — Porsche 956 1982
     (закрытый, крыло во всю ширину), p95 — McLaren F1 GTR / Porsche 911 GT1 (широкий, крыло на стойках).
   Надписей спонсоров и знаков марок нет — только цвет, полоса и номер. */
function w80FormulaEra(y){return y<1952?'f37':y<1961?'f55':y<1968?'f62':y<1973?'f70':y<1978?'f75':y<1983?'f79':y<1989?'f85':'f95';}
function w80ProtoEra(y){return y<1962?'p55':y<1969?'p64':y<1980?'p70':y<1992?'p82':'p95';}
const W80_F={};
// общий одноместный кузов: шпангоуты [z, полуширина, низ, верх, радиус верха] спереди назад
function w80Mono(X,st,col,o){o=o||{};const {M,hi}=X,n=hi?3:1,P=st.map(a=>({z:a[0],p:rsec(a[1],a[1]*(o.tum||0.9),a[2],a[3],0.03,a[4]===undefined?0.08:a[4],n,'o')}));
  mLoft2(M,P,col,'paint',{wrap:true});mCap(M,P[0],col,'paint',1);mCap(M,P[P.length-1],col,'paint',-1);return P;}
function w80Wing(X,z,w,y,c,th,col,plates){const {B}=X;B(-w,y,z-c,w,y+th,z,col);if(plates)[-1,1].forEach(sd=>B(sd*w-(sd>0?0.02:0),y-plates,z-c-0.02,sd*w+(sd>0?0:0.02),y+th+plates*0.6,z+0.02,col));}
function w80Cockpit(X,z0,z1,w,yt,drvY,drvZ,o){o=o||{};const {M,K,hi}=X;mFace(M,[[-w,yt+0.006,z0],[w,yt+0.006,z0],[w,yt+0.006,z1],[-w,yt+0.006,z1]],'#141210','leather',[0,0,(z0+z1)/2]);
  if(o.screen!==false)mFace(M,[[-w*0.9,yt,z0+0.02],[w*0.9,yt,z0+0.02],[w*0.8,yt+(o.screenH||0.1),z0-0.04],[-w*0.8,yt+(o.screenH||0.1),z0-0.04]],K.glass,'glass',[0,yt,z0-1],true);
  X.steer(0,yt-0.02,z0-0.12,0.14,0.6);X.drvF(0,drvY,drvZ,z0-0.15,yt);X.eyeAt(0,drvY,drvZ);}
function w80Num(X,x,y,z,nx){if(!X.S.num)return;X.plate([x,y,z],[nx,0,0],[0,0,nx>0?-1:1],0.26,0.22,true);}
// f37 и f55: мотор спереди
W80_F.f37=X=>{const {M,S,K,hi,col,B,tube}=X,late=S.y>=1952,r=late?0.37:0.39,tw=late?0.16:0.14,wb=late?2.28:2.45,t=1.3;X.setWt('wire');
  [-1,1].forEach(sd=>{X.WH(sd*t/2,r,wb/2,r,tw,false,true);X.WH(sd*t/2,r,-wb/2,r,tw,false,false);
    tube([[sd*0.25,r,wb/2],[sd*(t/2-0.06),r,wb/2]],0.022,K.chassis,'paint',4);tube([[sd*0.3,r,-wb/2],[sd*(t/2-0.06),r,-wb/2]],0.03,K.chassis,'paint',4);});
  const top=late?0.82:0.95,zf=wb/2+(late?0.55:0.5),zt=-wb/2-(late?0.85:0.95);
  w80Mono(X,[[zf,0.2,0.3,top-0.2,0.15],[zf-0.25,0.33,0.22,top-0.06,0.2],[0.5,0.38,0.2,top,0.22],[-0.3,0.4,0.2,top,0.18],[-0.9,0.38,0.22,top-0.05,0.18],[zt+0.4,0.24,0.26,top-0.12,0.14],[zt,0.04,0.4,0.5,0.03]],col);
  mLathe(X.M,[0,(top-0.2+0.3)/2+0.02,zf+0.005],'z',[[0.15,0],[0,0.012]],hi?12:6,'#101112','paint');   // «рот» радиатора
  w80Cockpit(X,-0.25,-0.85,0.27,top,0.32,-0.62,{screenH:0.08});
  if(late&&hi)mLoft2(X.M,[{z:-0.88,p:rsec(0.1,0.08,top-0.02,top+0.18,0.02,0.08,1,'n')},{z:-1.4,p:rsec(0.06,0.04,top-0.04,top+0.04,0.02,0.03,1,'n')}],col,'paint');
  [-1,1].forEach(sd=>w80Num(X,sd*0.39,top-0.32,-0.2,sd));if(S.acc)tube([[0,top+0.006,zf-0.2],[0,top+0.006,-0.2]],0.04,S.acc,'paint',4);
  X.M.exh=[[0.38,0.35,-0.4]];return {len:[zt-0.05,zf+0.05],track:t+tw};};
W80_F.f55=W80_F.f37;
// f62: мотор сзади, «сигара»
W80_F.f62=X=>{const {M,S,K,hi,col,B,tube}=X,rF=0.31,rR=0.33,twF=0.15,twR=0.19,wb=2.3,t=1.34;X.setWt('alloy');
  [-1,1].forEach(sd=>{X.WH(sd*t/2,rF,wb/2,rF,twF,false,true);X.WH(sd*t/2,rR,-wb/2,rR,twR,false,false);
    [[0.32,rF,wb/2],[0.32,rR,-wb/2]].forEach(([x0,yy,z])=>{tube([[sd*0.2,yy+0.08,z],[sd*(t/2-0.08),yy,z]],0.015,K.chassis,'paint',3);tube([[sd*0.2,yy-0.08,z],[sd*(t/2-0.08),yy,z]],0.015,K.chassis,'paint',3);});});
  const zf=wb/2+0.55,zt=-wb/2-0.45;
  w80Mono(X,[[zf,0.12,0.18,0.42,0.1],[zf-0.3,0.24,0.14,0.56,0.16],[0.4,0.32,0.12,0.66,0.18],[-0.4,0.33,0.12,0.7,0.16],[-0.85,0.3,0.13,0.56,0.14],[zt+0.35,0.24,0.15,0.48,0.1],[zt,0.18,0.18,0.4,0.08]],col);
  mLathe(M,[0,0.3,zf+0.004],'z',[[0.07,0],[0,0.01]],8,'#101112','paint');
  w80Cockpit(X,0.2,-0.75,0.22,0.66,0.2,-0.5,{screenH:0.1});tube([[-0.12,0.66,-0.82],[-0.12,0.86,-0.86],[0.12,0.86,-0.86],[0.12,0.66,-0.82]],0.02,'#8a8f96','chrome',4);   // дуга
  // открытый мотор и выхлопные трубы
  mRBox(M,-0.2,0.5,-1.55,0.2,0.66,-0.9,0.04,'#7c7f84','metal');if(hi)[-1,1].forEach(sd=>[0,1].forEach(k=>tube([[sd*(0.12+k*0.05),0.6,-1.0],[sd*(0.18+k*0.05),0.5,-1.4],[sd*(0.2+k*0.04),0.45,zt-0.15]],0.018,'#c9ccd0','chrome',4)));
  [-1,1].forEach(sd=>w80Num(X,sd*0.33,0.42,-0.15,sd));if(S.acc)tube([[0,0.565,zf-0.3],[0,0.68,0.2]],0.035,S.acc,'paint',4);
  M.exh=[[0.24,0.45,zt-0.15]];return {len:[zt-0.2,zf+0.05],track:t+twR};};
// f70 … f95: антикрылья и понтоны
function w80Modern(X,o){const {M,S,K,hi,col,B,tube}=X,dk=shade(col,-0.25),wh='#1b1c1e';X.setWt('alloy');
  [-1,1].forEach(sd=>{X.WH(sd*o.tF/2,o.rF,o.wb/2,o.rF,o.twF,false,true);X.WH(sd*o.tR/2,o.rR,-o.wb/2,o.rR,o.twR,false,false);
    [[o.rF,o.wb/2,o.tF],[o.rR,-o.wb/2,o.tR]].forEach(([yy,z,tt])=>{tube([[sd*0.2,yy+0.07,z],[sd*(tt/2-0.12),yy+0.02,z]],0.016,wh,'paint',3);tube([[sd*0.2,yy-0.1,z],[sd*(tt/2-0.12),yy-0.05,z]],0.016,wh,'paint',3);});});
  w80Mono(X,o.body,col,{tum:0.85});
  if(o.pods)[-1,1].forEach(sd=>{const p=o.pods,P=[{z:p.z0,dx:sd*p.x,p:rsec(p.w*0.7,p.w*0.6,p.yb,p.yt*0.85,0.02,0.04,hi?2:1,'o')},{z:p.z0-0.2,dx:sd*p.x,p:rsec(p.w,p.w*0.9,p.yb,p.yt,0.02,0.06,hi?2:1,'o')},{z:p.z1+0.2,dx:sd*p.x,p:rsec(p.w,p.w*0.9,p.yb,p.yt,0.02,0.06,hi?2:1,'o')},{z:p.z1,dx:sd*(p.x-(p.taper||0)),p:rsec(p.w*(p.tail||0.6),p.w*(p.tail||0.6)*0.9,p.yb,p.yt*(p.tailH||0.8),0.02,0.04,hi?2:1,'o')}];
    mLoft2(M,P,col,'paint',{wrap:true});mCap(M,P[0],'#121314','paint',1);mCap(M,P[3],col,'paint',-1);
    if(p.skirt)B(sd*(p.x+p.w)-0.01,0.02,p.z1,sd*(p.x+p.w)+0.01,p.yb+0.02,p.z0,'#2a2b2d','matte');});
  if(o.wingF){const f=o.wingF;if(f.split)[-1,1].forEach(sd=>B(sd>0?f.x0:-f.w,f.y,f.z-f.c,sd>0?f.w:-f.x0,f.y+0.025,f.z,dk));else w80Wing(X,f.z,f.w,f.y,f.c,0.025,dk,f.plates);
    if(f.plates&&f.split)[-1,1].forEach(sd=>B(sd*f.w-0.01,f.y-0.08,f.z-f.c,sd*f.w+0.01,f.y+0.1,f.z,dk));}
  if(o.wingR){const w=o.wingR;w80Wing(X,w.z,w.w,w.y,w.c,0.03,dk,w.plates);if(w.y2)w80Wing(X,w.z+0.02,w.w-0.02,w.y2,w.c*0.6,0.02,dk,0);
    if(w.struts)[-1,1].forEach(sd=>tube([[sd*0.18,0.6,-o.wb/2+0.1],[sd*0.2,w.y,w.z-w.c/2]],0.02,'#2a2b2d','metal',4));}
  const ck=o.ck;w80Cockpit(X,ck.z0,ck.z1,ck.w,ck.yt,ck.dy,ck.dz,{screenH:ck.screenH||0.07,screen:ck.screen});
  if(o.airbox){const a=o.airbox;const P=[{z:a.z0,p:rsec(a.w,a.w*0.8,ck.yt-0.02,a.h,0.02,a.w*0.6,hi?2:1,'o')},{z:a.z0-0.4,p:rsec(a.w*0.9,a.w*0.7,ck.yt-0.04,a.h-0.05,0.02,a.w*0.5,hi?2:1,'o')},{z:a.z1,p:rsec(0.12,0.08,ck.yt-0.1,ck.yt+0.02,0.02,0.04,hi?2:1,'o')}];
    mLoft2(M,P,col,'paint',{wrap:true});mCap(M,P[0],'#121314','paint',1);}
  else tube([[-0.12,ck.yt,ck.z1-0.05],[-0.12,ck.yt+0.24,ck.z1-0.08],[0.12,ck.yt+0.24,ck.z1-0.08],[0.12,ck.yt,ck.z1-0.05]],0.02,'#2a2b2d','metal',4);
  [-1,1].forEach(sd=>w80Num(X,sd*(o.numX||0.3),o.numY||0.4,o.numZ===undefined?-0.3:o.numZ,sd));
  if(S.acc)tube([[0,o.body[1][3]+0.005,o.body[1][0]],[0,o.body[2][3]+0.005,o.body[2][0]]],0.03,S.acc,'paint',3);
  const zt=o.body[o.body.length-1][0];M.exh=[[0.15,0.4,zt-0.1]];return {len:[Math.min(zt,o.wingR?o.wingR.z-o.wingR.c:zt)-0.1,o.body[0][0]+0.1],track:Math.max(o.tF,o.tR)+o.twR};}
W80_F.f70=X=>{const S=X.S,wb=2.42,late=S.y>=1970;return w80Modern(X,{wb,tF:1.45,tR:1.5,rF:0.3,rR:0.34,twF:0.24,twR:0.36,
  body:late?[[wb/2+0.75,0.1,0.12,0.24,0.04],[wb/2+0.4,0.3,0.1,0.34,0.06],[0.4,0.34,0.1,0.56,0.12],[-0.4,0.36,0.1,0.62,0.12],[-0.9,0.32,0.12,0.6,0.1],[-wb/2-0.35,0.26,0.15,0.5,0.08]]
           :[[wb/2+0.65,0.12,0.16,0.38,0.08],[wb/2+0.3,0.24,0.13,0.5,0.12],[0.4,0.32,0.12,0.6,0.14],[-0.4,0.34,0.12,0.64,0.14],[-0.9,0.3,0.13,0.56,0.1],[-wb/2-0.3,0.24,0.16,0.44,0.08]],
  wingF:late?{z:wb/2+0.72,w:0.62,y:0.16,c:0.25,plates:0.05}:{z:wb/2+0.55,w:0.42,x0:0.1,y:0.3,c:0.16,split:1},
  wingR:{z:-wb/2-0.25,w:0.55,y:late?0.86:1.15,c:0.35,plates:late?0.12:0,struts:!late},
  ck:{z0:0.2,z1:-0.62,w:0.22,yt:0.6,dy:0.16,dz:-0.42}});};
W80_F.f75=X=>{const wb=2.5;return w80Modern(X,{wb,tF:1.45,tR:1.52,rF:0.3,rR:0.35,twF:0.25,twR:0.42,
  body:[[wb/2+0.6,0.12,0.12,0.26,0.05],[wb/2+0.2,0.24,0.1,0.38,0.08],[0.4,0.3,0.1,0.56,0.12],[-0.4,0.3,0.1,0.6,0.12],[-1.0,0.28,0.12,0.56,0.1],[-wb/2-0.4,0.22,0.15,0.46,0.08]],
  pods:{x:0.5,w:0.2,yb:0.1,yt:0.42,z0:0.35,z1:-0.85},
  wingF:{z:wb/2+0.62,w:0.72,y:0.12,c:0.3,plates:0.06},wingR:{z:-wb/2-0.35,w:0.55,y:0.86,c:0.4,plates:0.14},
  airbox:{z0:-0.4,z1:-1.3,w:0.18,h:1.0},ck:{z0:0.2,z1:-0.55,w:0.22,yt:0.6,dy:0.16,dz:-0.38}});};
W80_F.f79=X=>{const wb=2.7;return w80Modern(X,{wb,tF:1.5,tR:1.45,rF:0.3,rR:0.35,twF:0.25,twR:0.42,
  body:[[wb/2+0.6,0.09,0.12,0.24,0.04],[wb/2+0.25,0.18,0.1,0.34,0.06],[0.4,0.25,0.1,0.56,0.1],[-0.4,0.26,0.1,0.6,0.12],[-1.1,0.24,0.12,0.56,0.1],[-wb/2-0.3,0.2,0.15,0.48,0.08]],
  pods:{x:0.48,w:0.24,yb:0.06,yt:0.5,z0:0.55,z1:-wb/2+0.35,skirt:1,tail:0.8,tailH:0.6},
  wingF:{z:wb/2+0.6,w:0.42,x0:0.1,y:0.16,c:0.22,split:1,plates:1},wingR:{z:-wb/2-0.35,w:0.52,y:0.82,c:0.4,plates:0.12},
  ck:{z0:0.2,z1:-0.6,w:0.21,yt:0.58,dy:0.14,dz:-0.4}});};
W80_F.f85=X=>{const wb=2.8;return w80Modern(X,{wb,tF:1.8,tR:1.66,rF:0.32,rR:0.33,twF:0.29,twR:0.4,
  body:[[wb/2+0.75,0.1,0.1,0.22,0.04],[wb/2+0.3,0.2,0.08,0.32,0.06],[0.4,0.27,0.08,0.52,0.1],[-0.4,0.28,0.08,0.58,0.12],[-1.1,0.24,0.1,0.5,0.1],[-wb/2-0.3,0.16,0.12,0.4,0.06]],
  pods:{x:0.45,w:0.22,yb:0.06,yt:0.44,z0:0.25,z1:-wb/2+0.3,taper:0.25,tail:0.4,tailH:0.7},
  wingF:{z:wb/2+0.75,w:0.82,y:0.08,c:0.32,plates:0.07},wingR:{z:-wb/2-0.45,w:0.48,y:0.85,y2:0.5,c:0.45,plates:0.2},
  airbox:{z0:-0.55,z1:-1.4,w:0.13,h:0.8},ck:{z0:0.2,z1:-0.5,w:0.2,yt:0.56,dy:0.1,dz:-0.35,screenH:0.05}});};
W80_F.f95=X=>{const S=X.S,wb=2.95,high=S.y>=1990,narrow=S.y>=1998;return w80Modern(X,{wb,tF:narrow?1.6:1.7,tR:narrow?1.56:1.62,rF:0.33,rR:0.33,twF:narrow?0.25:0.28,twR:0.37,
  body:high?[[wb/2+0.85,0.09,0.24,0.32,0.04],[wb/2+0.35,0.15,0.22,0.48,0.06],[0.4,0.25,0.1,0.64,0.1],[-0.4,0.27,0.08,0.7,0.1],[-1.2,0.22,0.1,0.56,0.08],[-wb/2-0.35,0.15,0.12,0.42,0.06]]
           :[[wb/2+0.85,0.1,0.1,0.22,0.04],[wb/2+0.35,0.2,0.08,0.36,0.06],[0.4,0.26,0.08,0.6,0.1],[-0.4,0.27,0.08,0.66,0.1],[-1.2,0.22,0.1,0.52,0.08],[-wb/2-0.35,0.15,0.12,0.4,0.06]],
  pods:{x:0.45,w:0.21,yb:0.06,yt:0.5,z0:0.1,z1:-wb/2+0.35,taper:0.22,tail:0.45,tailH:0.7},
  wingF:{z:wb/2+0.85,w:0.78,y:high?0.07:0.08,c:0.3,plates:0.08},wingR:{z:-wb/2-0.4,w:0.5,y:0.88,y2:0.55,c:0.4,plates:0.22},
  airbox:{z0:-0.45,z1:-1.5,w:0.13,h:0.98},ck:{z0:0.2,z1:-0.45,w:0.19,yt:0.66,dy:0.14,dz:-0.3,screen:false}});};
// прототипы на выносливость: закрытые и открытые купе по эпохе — через w80Car
W80_F.p55=X=>{const {M,S,K,hi,col,B,tube}=X,wb=2.3,zf=wb/2+0.9,zr=-wb/2-0.85,w=0.78;X.setWt('alloy');
  w60Body(X,{wb,t:1.45,r:0.33,tw:0.17,yb:0.2,tumble:0.86,noArch:true,st:[[zf,0.4,0.52,0.3,0.2],[zf-0.2,0.66,0.62,0.24,0.22],[zf-0.7,w,0.72,undefined,0.22],[0.2,w,0.76,undefined,0.2],[-0.7,w,0.78,undefined,0.2],[zr+0.4,w*0.92,0.76,undefined,0.2],[zr+0.1,0.6,0.66,0.26,0.2],[zr,0.36,0.56,0.32,0.15]]});
  mLathe(M,[0,0.42,zf+0.004],'z',[[0.13,0],[0,0.01]],hi?10:6,'#101112','paint');[-1,1].forEach(sd=>X.headlamp(sd*0.55,0.6,zf-0.35,0.08,'bowl'));
  w80Cockpit(X,0.0,-0.6,0.26,0.77,0.32,-0.42,{screenH:0.1});
  mLoft2(M,[{z:-0.62,dx:0.27,p:rsec(0.1,0.06,0.74,0.98,0.02,0.06,1,'n')},{z:zr+0.25,dx:0.27,p:rsec(0.03,0.02,0.72,0.86,0.01,0.01,1,'n')}],col,'paint');   // киль за головой пилота
  [-1,1].forEach(sd=>w80Num(X,sd*(w+0.006),0.5,-0.2,sd));if(S.acc)tube([[0,0.786,zf-0.3],[0,0.786,0.0]],0.04,S.acc,'paint',3);
  return {len:[zr-0.1,zf+0.1],track:1.6};};
function w80Proto(X,o){const {M,S,hi,col,tube,B}=X;const r=w80Car(X,Object.assign({sport:1,bump:'body',bumpF:false,bumpR:false,tails:{type:'rect',x:0.62,y:0.62,w:0.12,h:0.04},grille:{y:0.3,w:0.5,h:0.05,bars:1,frame:false}},o));
  [-1,1].forEach(sd=>w80Num(X,sd*(o.st[2][1]+0.006),0.5,-0.1,sd));if(S.acc)tube([[0,o.st[1][2]+0.01,o.st[1][0]],[0,o.green.yt+0.01,0.0],[0,o.green.yt+0.01,o.green.zC]],0.04,S.acc,'paint',3);return r;}
W80_F.p64=X=>{const wb=2.42,zf=wb/2+0.95,zr=-wb/2-0.8,w=0.88;return w80Proto(X,{wb,t:1.5,r:0.33,yb:0.2,tumble:0.84,
  st:[[zf,0.66,0.46,0.26,0.12],[zf-0.15,0.8,0.52,0.22,0.14],[zf-0.7,w,0.66,undefined,0.16],[0.2,w,0.7,undefined,0.16],[-0.7,w,0.74,undefined,0.14],[zr+0.3,w,0.74,undefined,0.1],[zr+0.04,0.84,0.72,0.24,0.06],[zr,0.8,0.7,0.26,0.04]],
  green:{zA:0.78,zB:0.18,zC:-0.4,zD:-1.45,wB:0.76,wT:0.55,yb:0.7,yt:1.03,wins:[[0.15,-0.42]],rearK:0.5,rear0:0.05},lamps:{type:'covered',x:0.6,y:0.52,w:0.1,h:0.045,z:zf-0.3}});};
W80_F.p70=X=>{const wb=2.3,zf=wb/2+0.95,zr=-wb/2-0.75,w=0.98;return w80Proto(X,{wb,t:1.6,r:0.33,yb:0.18,tumble:0.82,
  st:[[zf,0.8,0.34,0.22,0.06],[zf-0.15,0.92,0.42,0.2,0.08],[zf-0.75,w,0.62,undefined,0.12],[0.1,w,0.68,undefined,0.12],[-0.6,w,0.74,undefined,0.12],[zr+0.3,w,0.78,undefined,0.06],[zr,0.92,0.78,0.22,0.03]],
  green:{zA:0.72,zB:0.12,zC:-0.4,zD:-1.2,wB:0.7,wT:0.5,yb:0.66,yt:0.98,wins:[[0.1,-0.42]],rearK:0.5,rear0:0.05},lamps:{type:'covered',x:0.62,y:0.42,w:0.12,h:0.04,z:zf-0.25}});};
W80_F.p82=X=>{const wb=2.65,zf=wb/2+1.0,zr=-wb/2-0.95,w=1.0,r=w80Proto(X,{wb,t:1.65,r:0.33,yb:0.12,tumble:0.82,
  st:[[zf,0.86,0.32,0.14,0.06],[zf-0.15,0.96,0.4,0.12,0.08],[zf-0.75,w,0.62,undefined,0.12],[0.1,w,0.7,undefined,0.12],[-0.6,w,0.76,undefined,0.1],[zr+0.3,w,0.78,undefined,0.06],[zr,0.96,0.76,0.14,0.03]],
  green:{zA:0.75,zB:0.1,zC:-0.5,zD:-1.6,wB:0.66,wT:0.48,yb:0.66,yt:1.03,wins:[[0.1,-0.52]],rearK:0.5,rear0:0.05},lamps:{type:'covered',x:0.66,y:0.44,w:0.12,h:0.04,z:zf-0.25}});
  w80Wing(X,zr+0.05,0.98,0.9,0.4,0.03,shade(X.col,-0.2),0.16);return r;};
W80_F.p95=X=>{const wb=2.72,zf=wb/2+1.0,zr=-wb/2-0.95,w=0.98,r=w80Proto(X,{wb,t:1.65,r:0.34,yb:0.14,tumble:0.84,
  st:[[zf,0.8,0.4,0.16,0.1],[zf-0.15,0.92,0.48,0.14,0.12],[zf-0.75,w,0.66,undefined,0.14],[0.1,w,0.74,undefined,0.14],[-0.6,w,0.8,undefined,0.12],[zr+0.3,w,0.82,undefined,0.08],[zr,0.92,0.8,0.16,0.05]],
  green:{zA:0.8,zB:0.12,zC:-0.48,zD:-1.55,wB:0.74,wT:0.5,yb:0.74,yt:1.14,wins:[[0.1,-0.5]],rearK:0.5,rear0:0.05},lamps:{type:'rect',x:0.62,y:0.52,w:0.12,h:0.045,z:zf-0.3,frame:false}});
  w80Wing(X,zr-0.05,0.92,1.05,0.36,0.03,shade(X.col,-0.2),0.14);[-1,1].forEach(sd=>X.B(sd*0.5-0.02,0.8,zr+0.05,sd*0.5+0.02,1.05,zr+0.3,shade(X.col,-0.2)));return r;};
