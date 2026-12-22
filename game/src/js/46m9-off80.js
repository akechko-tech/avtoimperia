/* ===== 0.81 · 3D (81.6): партия 5 — внедорожник 1980–1999 и малолитражка 1960–1999 уровня образца =====
   Два вида (раньше их рисовал прежний строитель: luxoff — 46j-work80.js, small — 46h-work60.js; luxoff70 для 1970–1979 — в 46m8-sport60.js, его не трогаем):
     luxoff80 — роскошный внедорожник (b77, с 1980 года): 1980-е — прямой кузов-«ящик», прямоугольные фары (одна или две в стопку), чёрные
                пластиковые бамперы и накладки порогов, жёсткая решётка-щель, рейлинги; 1990-е — скруглённый нос и корма, фары-«крылья» с углом,
                бамперы в цвет кузова с чёрной вставкой, наклонное заднее стекло, спойлер над крышкой, литые диски. Две или четыре двери.
     small60  — малолитражка (b34, с 1960 года; 1940–1959 — cars40): маленький двухобъёмный кузов, колёса по углам. 1960-е — самый короткий и круглый,
                10-дюймовые колёса (радиус 0,24 м), узкая колея, маленькие круглые фары на гребнях крыльев; 1970-е — чуть больше (12 дюймов),
                квадратнее; с 1980-х — хэтчбек с прямоугольными фарами и пластиковыми бамперами.
   Панели: b81Dash50 (1960-е), b81Dash70 (1970-е), b81Dash90 (1980–1990-е). Кузов — b81Shell, «теплица» — b81House. Эмблем нет.
   У легенды (b81Var) — не меньше шести черт: решётка, фары, капот, линия крыши, задняя стойка, фонари, молдинг, бамперы, колёса, двухцветная окраска. */

B81_PICK.push(S=>{if(!S||typeof S.y!=='number')return '';const st=S.style||'';if(st==='moto'||/^gp/.test(st))return '';
  if(S.b==='b77'&&S.y>=1980)return 'luxoff80';if(S.b==='b34'&&S.y>=1960)return 'small60';return '';});

/* ===== роскошный внедорожник 1980–1990-х ===== */
B81_KINDS.luxoff80=b81Lite(X=>{const {M,S,hi,y}=X,V=(S.nv?null:b81Var(S)),T=V?V.T:{},vs=(i,a,c,d)=>V?V.span(i,a,c):d,vp=(i,A,d)=>V?V.pick(i,A):d,E=y>=1990?1:0,
  col=S.color||'#4a6a5a',blk='#151618',chrome='#cfd3d8',plast='#2c2d30',
  wb=2.56+vs(1,-0.06,0.08,0),zF=wb/2,zR=-wb/2,r=0.375+E*0.005+vs(2,-0.012,0.015,0),tt=0.75+vs(3,-0.02,0.025,0),z0=-2.12-E*0.04-vs(4,-0.05,0.07,0),z1=2.18+E*0.04+vs(5,-0.06,0.08,0),
  zWb=0.98+E*0.1+vs(6,-0.06,0.07,0),zWt=0.72-E*0.06+vs(7,-0.05,0.06,0),zRb=z0+(E?0.22:0.12),zRt=(E?-1.52:-1.78)+vs(8,-0.06,0.08,0),roof=(E?1.72:1.76)+vs(9,-0.05,0.06,0),hb=vs(10,-0.02,0.03,0),
  four=T.d==='4'||T.d==='5'||(V&&T.d===undefined?V.r(11)<0.45:E===1),two=T.t2==='1'||(V&&T.t2===undefined&&V.r(12)<0.3),
  gT=T.g||(V?V.pick(13,E?['slot','wide','none','mesh']:['slot','wide','mesh','split']):(E?'slot':'wide')),
  lt=T.l==='4round'?'4':T.l==='2rect'?'rect':T.l==='2round'||T.l==='free'?'2':V?V.pick(14,E?['wrap','wrap','rect','2']:['rect','rect','stack','2','4']):E?'wrap':'rect',
  bu=T.bu==='plastic'?'plastic':T.bu||(V?V.pick(15,E?['plastic','plastic','blade']:['plastic','plastic','blade','full']):'plastic'),
  wn=s60Wheel(V,T,E?'alloy':'disc');
  X.setWt(wn);
  const yt=E?b81Mono([[z0,0.94],[z0+0.12,1.0],[z0+0.45,1.02],[0,1.02],[zWb,1.0+hb],[1.5,0.99+hb*0.5],[z1-0.45,0.95],[z1-0.15,0.89],[z1,0.8]])
    :b81Mono([[z0,0.98],[z0+0.1,1.02],[z0+0.4,1.04],[0,1.05],[zWb,1.04+hb],[1.45,1.05+hb*0.5],[z1-0.35,1.0+hb*0.3],[z1-0.08,0.95],[z1,0.88]]);
  const hwf=E?b81Mono([[z0,0],[z0+0.006,0.55],[z0+0.05,0.8],[z0+0.18,0.88],[-1.2,0.905],[0.5,0.91],[1.4,0.905],[z1-0.45,0.89],[z1-0.18,0.82],[z1-0.05,0.66],[z1-0.01,0.38],[z1,0]])
    :b81Mono([[z0,0],[z0+0.004,0.6],[z0+0.03,0.86],[z0+0.12,0.89],[-1.2,0.9],[0.5,0.9],[1.5,0.9],[z1-0.3,0.89],[z1-0.08,0.84],[z1-0.02,0.7],[z1-0.005,0.4],[z1,0]]),
    ysf=b81Lin([[z0,0.44],[z0+0.12,0.34],[z0+0.4,0.3],[z1-0.4,0.3],[z1-0.12,0.34],[z1,0.42]]);
  const roofC=two&&!E?'#e8e6dc':col,yR=E?b81Mono([[zRb-0.02,roof-0.3],[zRt,roof-0.03],[(zRt+zWt)/2,roof+0.01],[zWt,roof-0.01],[zWb+0.02,roof-0.3]]):b81Mono([[zRb-0.02,roof-0.05],[zRt,roof],[(zRt+zWt)/2,roof+0.01],[zWt,roof],[zWb+0.02,roof-0.06]]);
  const sx=0.38,fy=0.4;
  if(!hi)return s60Lo(X,{wn,z0,z1,zWb,zRb,hw:hwf,ys:ysf,yt,wheels:[[-tt,r,zF,r,0.24,true],[tt,r,zF,r,0.24,true],[-tt,r,zR,r,0.24,false],[tt,r,zR,r,0.24,false]],arch:[[zF,r,r*2+0.02],[zR,r,r*2+0.02]],
    cab:{zWb,zWt,zRt,zRb,roof:roofC,tum:0.92,yR},lamps:[[-0.68,0.78,z1-0.01,0.08],[0.68,0.78,z1-0.01,0.08]],tail:[0.78,0.74],
    drv:{x:sx,y:0.5,z:-0.05,hz:0.4,hy:0.96,sx:sx,sy:0.96,sz:0.34,sr:0.2,st:0.85},eye:[sx,1.34,0.0],len:[z0-0.1,z1+0.1],track:tt*2});
  const sill=T.tr==='rub'||(V&&T.tr===undefined&&V.r(16)<0.45);
  const Sh=b81Shell(M,{z0,z1,col,n:E?4.6:7,tuck:E?0.05:0.03,sL:0.3,N:10,endK0:E?1.3:0.8,endK1:E?1.3:0.8,
    hw:hwf,ys:ysf,
    ym:z=>yt(z)-(E?0.09:0.07),yt,arches:[[zF,r,r+0.07],[zR,r,r+0.07]],cut:{z0:zRb,z1:zWb,s:0.5},extraZ:[zWt,zRt,zWb-0.14,-0.25,-1.3],bulk:[[zWb,'#111112',-1],[zRb+0.02,'#2a2622',1]],
    inner:{z0:zRb+0.04,z1:zWb-0.04,c:'#1e1d1c'},floor:{xin:0.55},
    cls:(z,s,sd)=>s<0.1&&z>zR-0.6&&z<zF+0.6?{c:blk,m:'matte'}:(two&&E===0&&s<0.18&&z>z0+0.2&&z<z1-0.2?{c:shade(col,-0.4),m:'paint'}:null)});
  const Hs=b81House(M,Sh,{s0:0.5,zRb,zRt,zWt,zWb,yR,tum:E?0.9:0.94,ru:E?4:6,uS:0.68,rc:E?0.14:0.08,bow:0.012,
    rear:'fast',zB:four?[-0.3,-1.05]:[-0.28],col,roof:roofC,frame:blk,belt:blk,beltM:'matte',cpil:E?blk:col,bpil:E?blk:col,drip:E?blk:chrome,lin:'#4a4034',glass:E?'#3c5058':'#4a5a62'});
  [-1,1].forEach(sd=>{b81Wheel(X,sd*tt,r,zF,r,0.24,true,wn);b81Wheel(X,sd*tt,r,zR,r,0.24,false,wn);});
  [[zF,r,r+0.07],[zR,r,r+0.07]].forEach(a=>b81ArchLip(M,Sh,a,E?col:blk,E?0.025:0.032,{out:E?0.01:0.016,mat:E?'paint':'matte'}));
  const nose=(x,y2)=>Sh.end(x,y2,true),tail=(x,y2)=>Sh.end(x,y2,false);
  // нос: решётка (щель, широкая, сетка), фары по эпохе, указатели, бампер
  const gw=(E?0.34:0.42)+vs(30,-0.06,0.08,0),gb=(E?0.64:0.56)+vs(31,-0.03,0.04,0),gh=(E?0.17:0.26)+vs(32,-0.03,0.05,0);
  if(gT!=='none'){b81Patch(M,nose,-gw,gw,gb,gb+gh,hi?12:3,3,0.004,'#141516','matte');
    [-gw,gw].forEach(x=>b81Rib(M,t=>nose(x,gb+gh*t),0,1,4,0.02,0.007,'#2a2b2d','paint',{h:0.01}));[gb,gb+gh].forEach(yy=>b81Rib(M,t=>nose(-gw+2*gw*t,yy),0,1,hi?10:3,0.02,0.007,E?plast:'#2a2b2d','paint',{h:0.01}));
    if(hi){const nb=gT==='mesh'?8:gT==='split'?0:gT==='slot'?3:4;for(let k=1;k<nb;k++){const yy=gb+gh*k/nb;b81Rib(M,t=>nose(-gw+2*gw*t,yy),0,1,6,0.008,0.006,'#8a8e94','metal',{h:0.003});}if(gT==='split'||gT==='mesh')b81Rib(M,t=>nose(0,gb+gh*t),0,1,3,0.014,0.007,'#2a2b2d','paint',{h:0.006});}}
  [-1,1].forEach(sd=>{const lo2=sd>0?0.45:-0.8,hi2=sd>0?0.8:-0.45;
    if(lt==='rect'){b81Patch(M,nose,lo2,hi2,0.7,0.84,hi?5:2,2,0.006,'#2a2b2d','matte');b81Patch(M,nose,lo2+0.03*(sd>0?1:-1)*0+(sd>0?0.02:0.04),hi2-(sd>0?0.04:0.02),0.72,0.82,hi?4:2,2,0.009,'#eef0ea','lens',{l:2});}
    else if(lt==='stack'){[0.78,0.68].forEach(yy=>{const a=sd>0?0.5:-0.84,b=sd>0?0.84:-0.5;b81Patch(M,nose,a,b,yy,yy+0.09,hi?4:2,2,0.006,'#eef0ea','lens',{l:2});});}
    else if(lt==='wrap'){b81Patch(M,nose,sd>0?0.38:-0.8,sd>0?0.8:-0.38,0.72,0.84,hi?6:2,2,0.006,'#d9ddde','lens',{l:2});b81Patch(M,nose,sd>0?0.82:-0.8,sd>0?0.8:-0.82,0.66,0.72,2,1,0.006,'#e8b45a','lens',{l:0});}
    else if(lt==='4'){[[0.7,0.84],[0.7,0.68]].forEach(([x,yy])=>{const [p,n]=b81Front(Sh,sd*x,yy);b81Lamp(M,p,b81Fwd(n),0.065);});}
    else{const [p,n]=b81Front(Sh,sd*0.68,0.78);b81Lamp(M,p,b81Fwd(n),0.09);}
    });
  // бамперы: чёрный пластик (1980-е), в цвет кузова с чёрной вставкой (1990-е), стальная балка или хромированный
  const bump=(front)=>{const yy=front?0.46:0.48,bx=Math.min(0.9,Sh.secX(front?z1-0.12:z0+0.12,yy)-0.004),pts=[];for(let k=0;k<=(hi?12:4);k++){const x=-bx+2*bx*k/(hi?12:4),[p,n]=Sh.end(x,yy,front);pts.push(b81add(p,n,0.05));}
    const e0=pts[0],e1=pts[pts.length-1];pts.unshift([e0[0]+0.02,yy,e0[2]+(front?-0.08:0.08)]);pts.push([e1[0]-0.02,yy,e1[2]+(front?-0.08:0.08)]);
    const cc=bu==='full'?chrome:bu==='blade'?'#2a2b2e':E?col:plast;
    b81Tube(M,pts,E?0.062:0.05,cc,bu==='full'?'chrome':bu==='plastic'&&!E?'matte':'paint',hi?8:4);
    if(E&&bu==='plastic'&&hi){const q=pts.map(p=>[p[0],p[1]-0.045,p[2]]);b81Tube(M,q,0.026,plast,'matte',6);}
    if(!E&&bu==='plastic'&&hi)b81Tube(M,pts.map(p=>[p[0],p[1]+0.05,p[2]]),0.012,'#4a4c50','matte',4);};
  bump(true);bump(false);b81Plate(M,nose,-0.25,0.25,0.4,0.48,{num:S.num});
  // капот: швы и кромка
  [-1,1].forEach(sd=>{b81Rib(M,t=>Sh.top(sd*0.74,zWb+0.04+(z1-zWb-0.25)*t),0,1,hi?10:3,0.006,0.002,blk,'matte');});
  b81Rib(M,t=>Sh.top(-0.74+1.48*t,z1-0.22),0,1,hi?10:3,0.006,0.002,blk,'matte');
  // боковина: двери, ручки, накладки, молдинг, подножка, зеркала
  const trm=T.tr==='none'?'none':T.tr==='strip'?'strip':V?V.pick(17,E?['strip','none','low']:['strip','strip','low','none']):'strip';
  [-1,1].forEach(sd=>{const sdz=(z,yy)=>Sh.side(z,yy,sd);
    [zWb-0.04,-0.3].concat(four?[-1.07]:[]).forEach(zz=>b81Rib(M,t=>sdz(zz,0.4+t*(Sh.sec(zz,0.5)[1]-0.42)),0,1,8,0.006,0.002,blk,'matte'));
    [zWb-0.22,-0.46].concat(four?[-1.3]:[]).forEach(zz=>b81Patch(M,(z,yy)=>sdz(z,yy),zz-0.08,zz+0.08,0.95,0.98,2,1,0.003,E?'#2a2b2e':chrome,E?'matte':'chrome'));
    if(trm!=='none')b81Rib(M,t=>sdz(z0+0.3+(z1-z0-0.6)*t,trm==='low'?0.56:0.78),0,1,hi?14:4,0.05,0.004,plast,'matte',{h:0.006});
    if(sill)b81Rib(M,t=>sdz(zF-r-0.12+(zR-zF+2*r+0.24)*t,0.46),0,1,hi?10:3,0.15,0.004,plast,'matte',{h:0.01});
    else b81Rib(M,t=>sdz(zF-r-0.12+(zR-zF+2*r+0.24)*t,0.38),0,1,hi?8:3,0.07,0.004,'#2a2b2e','matte',{h:0.01});
    const [mp]=sdz(zWb-0.16,0.93),hp=[mp[0]+sd*(E?0.07:0.11),mp[1]+(E?0.17:0.2),mp[2]+0.04];b81Tube(M,[mp,hp],0.012,E?col:blk,'paint');
    if(E)mRBox(M,hp[0]-0.02,hp[1]-0.05,hp[2]-0.05,hp[0]+0.045,hp[1]+0.05,hp[2]+0.05,0.03,col,'paint');else mRBox(M,hp[0]-0.02,hp[1]-0.1,hp[2]-0.045,hp[0]+0.04,hp[1]+0.1,hp[2]+0.05,0.012,blk,'paint');});
  if(V?V.r(18)<(E?0.65:0.4):E){[-1,1].forEach(sd=>b81Tube(M,[[sd*0.72,roof+0.045,zRt+0.1],[sd*0.72,roof+0.045,zWt-0.1]],0.014,'#2a2b2e','metal'));
    if(hi)[zRt+0.35,zRt+1.1,zWt-0.35].forEach(z=>b81Tube(M,[[-0.72,roof+0.045,z],[0.72,roof+0.045,z]],0.011,'#2a2b2e','metal'));}
  b81Wipers(M,Hs,0.78,blk);
  b81Frames(M,Hs,{zRb,zRt,zWt,zWb,uS:0.68,rear:'fast'},{col:'#0e0e0f',mat:'paint',r:0.008});
  // корма: фонари (вертикальные или широкие), номер, запаска, спойлер 1990-х
  const tl=T.tl==='horiz'||T.tl==='band'?'wide':T.tl==='vert'||T.tl==='rect'?'vert':V?V.pick(19,E?['wide','vert','wide']:['vert','vert','wide']):E?'wide':'vert';
  [-1,1].forEach(sd=>{MTAG.l=1;const a=sd>0?0.62:-0.8,b=sd>0?0.8:-0.62;
    if(tl==='vert'){b81Patch(M,tail,sd>0?0.74:-0.8,sd>0?0.8:-0.74,0.62,0.9,3,4,0.006,'#b3140c','lens',{l:1});MTAG.l=0;b81Patch(M,tail,sd>0?0.74:-0.8,sd>0?0.8:-0.74,0.52,0.6,3,2,0.006,'#d98a1c','lens',{l:0});}
    else{b81Patch(M,tail,a,b,0.72,0.86,4,3,0.006,'#b3140c','lens',{l:1});MTAG.l=0;b81Patch(M,tail,a,b,0.62,0.7,4,2,0.006,'#d98a1c','lens',{l:0});}
    MTAG.l=0;M.lamps.push([sd*0.78,0.76,z0-0.02]);});
  b81Rib(M,t=>tail(-0.86+1.72*t,0.92),0,1,hi?10:3,0.006,0.002,blk,'matte');b81Plate(M,tail,-0.25,0.25,0.5,0.58,{num:S.num});
  if(E&&hi)mRBox(M,-0.55,roof-0.06,zRt-0.16,0.55,roof-0.03,zRt+0.08,0.015,col,'paint');
  if(!E&&V&&V.r(20)<0.35){const zs=z0-0.12;MTAG.w=0;mLathe(M,[0,1.28,zs],'z',[[0.38,0.0],[0.38,-0.2],[0.3,-0.22],[0.001,-0.22]],hi?20:10,'#141416','tyre');mLathe(M,[0,1.28,zs-0.2],'z',[[0.24,-0.03],[0.001,-0.03]],hi?16:8,'#cfd3d8','paint');}
  // салон: пол, высокие сиденья, панель 1980–1990-х, руль (с подушкой с 1990 года), водитель
  mFace(M,[[-0.7,fy,-1.9],[0.7,fy,-1.9],[0.7,fy,0.86],[-0.7,fy,0.86]],'#2a2622','cloth',[0,fy-1,0]);
  b81Dash90(M,X,{x:sx,zf:0.52,ytop:1.0,ybot:0.74,hw:0.78,fy,col:'#1c1b1a',dig:E&&y>=1994&&(!V||V.r(21)<0.4)});
  const sc=vp(22,E?['#4a4e54','#2a2622','#7a6a58','#c9b890']:['#6a5a46','#2a2622','#7a2f2a','#3a4a6a'],'#6a5a46');
  [-1,1].forEach(sd=>{const x=sd*sx;mRBox(M,x-0.22,0.4,-0.3,x+0.22,0.5,0.2,0.04,sc,'leather',2);mRBox(M,x-0.21,0.42,-0.4,x+0.21,1.05,-0.28,0.06,sc,'leather',2);b81Pleats(M,x-0.2,x+0.2,0.505,-0.28,0.18,4,shade(sc,-0.2));});
  mRBox(M,-0.5,0.4,-1.2,0.5,0.5,-0.55,0.04,sc,'leather',2);
  b81Steer90(M,sx,0.96,0.34,0.2,0.85,y);b81Column(M,{x:sx,y:0.92,z:0.38,era:1985,fy,zp:0.6});b81Inside(M,{x:sx,fy,zDash:0.52,zHead:-0.05,yHead:1.66,visor:'#2a2622',mini:1});
  X.drvF(sx,0.5,-0.05,0.4,0.96);b81Legs(X,sx,0.5,-0.05,0.62,0.4,'#2a2e36');
  M.eye=[sx,1.34,0.0];M.exh=[[0.5,0.3,z0]];return {len:[z0-0.1,z1+0.1],track:tt*2};});

/* ===== малолитражка 1960–1990-х ===== */
B81_KINDS.small60=b81Lite(X=>{const {M,S,hi,y}=X,V=(S.nv?null:b81Var(S)),T=V?V.T:{},vs=(i,a,c,d)=>V?V.span(i,a,c):d,vp=(i,A,d)=>V?V.pick(i,A):d,E=y<1970?0:y<1980?1:2,
  col=S.color||'#6a8aa0',blk='#151618',chrome='#d6dadf',plast='#2c2d30',
  wb=[2.15,2.3,2.4][E]+vs(1,-0.04,0.05,0),zF=wb/2,zR=-wb/2,r=[0.24,0.265,0.28][E]+vs(2,-0.006,0.008,0),tw=[0.13,0.14,0.15][E],tt=[0.55,0.58,0.6][E]+vs(3,-0.012,0.015,0),
  hwm=tt+0.15,z1=zF+[0.58,0.6,0.62][E]+vs(5,-0.04,0.06,0),z0=zR-[0.55,0.6,0.64][E]-vs(4,-0.04,0.06,0),
  roof=[1.33,1.37,1.41][E]+vs(9,-0.03,0.04,0),bh=[0.84,0.86,0.9][E]+vs(10,-0.02,0.025,0),nh=[0.7,0.72,0.74][E]+vs(11,-0.02,0.03,0),
  notch=T.r==='notch'||(V&&T.r===undefined&&E<2&&V.r(12)<0.3),
  two=T.t2==='1'||(V&&T.t2===undefined&&V.r(13)<0.25),roofC=two?(V&&V.r(14)<0.5?'#ecebe4':blk):col,
  zWb=zF-0.46+vs(6,-0.05,0.06,0),zWt=zWb-0.38-E*0.04+vs(7,-0.04,0.05,0),zRt=z0+(notch?1.0:0.82+E*0.04)+vs(8,-0.05,0.06,0),zRb=notch?z0+0.4:z0+0.06;
  const wn=s60Wheel(V,T,E===2?'disc':'disc');X.setWt(wn);
  const lt=T.l==='2round'||T.l==='4round'||T.l==='free'?'round':T.l==='2rect'?'rect':V?V.pick(15,E===2?['rect','rect','round']:E===1?['round','round','rect']:['round','round','round','rect']):E===2?'rect':'round';
  const gT=T.g||(V?V.pick(16,['wide','oval','slot','none']):(E===0?'oval':'slot')),bu=T.bu||(V?V.pick(17,E===2?['plastic','blade']:['blade','blade','overriders','full','none']):(E===2?'plastic':'blade'));
  const yt=b81Mono([[z0,bh-0.06+(notch?0:0.08)],[z0+0.1,bh-0.02+(notch?0:0.1)],[z0+0.45,bh+(notch?0:0.1)],[zR+0.1,bh],[0,bh],[zWb,bh+0.01],[zF-0.1,nh+0.07],[z1-0.3,nh+0.02],[z1-0.08,nh-0.04],[z1,nh-0.1]]);
  const taper=[1,0.97,0.96][E],hwf=b81Mono([[z0,0],[z0+0.006,hwm*0.5],[z0+0.05,hwm*0.78],[z0+0.18,hwm*0.94],[-0.8,hwm],[0.3,hwm],[zF,hwm*taper],[z1-0.3,hwm*0.92],[z1-0.1,hwm*0.82],[z1-0.02,hwm*0.6],[z1-0.006,hwm*0.34],[z1,0]]),
    ysf=b81Lin([[z0,0.34],[z0+0.1,0.27],[z0+0.3,0.24],[z1-0.3,0.24],[z1-0.1,0.27],[z1,0.34]]);
  const yR=b81Mono([[zRb-0.02,roof-0.1],[zRt,roof-0.01],[(zRt+zWt)/2,roof+0.005],[zWt,roof-0.005],[zWb+0.02,roof-0.08]]);
  const sx=[0.27,0.29,0.3][E],fy=0.22,sy=0.32;
  if(!hi)return s60Lo(X,{wn,z0,z1,zWb,zRb,hw:hwf,ys:ysf,yt,wheels:[[-tt,r,zF,r,tw,true],[tt,r,zF,r,tw,true],[-tt,r,zR,r,tw,false],[tt,r,zR,r,tw,false]],arch:[[zF,r,r*2+0.02],[zR,r,r*2+0.02]],
    cab:{zWb,zWt,zRt,zRb,roof:roofC,tum:0.86,yR},lamps:[[-0.4,nh+0.04,z1-0.01,0.065],[0.4,nh+0.04,z1-0.01,0.065]],tail:[0.4,bh-0.14],
    drv:{x:sx,y:sy,z:-0.12,hz:0.24,hy:0.78,sx:sx,sy:0.78,sz:0.2,sr:0.19,st:0.8},eye:[sx,1.12,-0.06],len:[z0-0.08,z1+0.08],track:tt*2});
  const Sh=b81Shell(M,{z0,z1,col,n:[3,3.6,4.4][E],tuck:0.05,sL:0.3,N:9,endK0:1.2,endK1:1.2,
    hw:hwf,ys:ysf,ym:z=>yt(z)-0.06,yt,arches:[[zF,r,r+0.065],[zR,r,r+0.065]],cut:{z0:zRb,z1:zWb,s:0.5},extraZ:[zWt,zRt,zWb-0.1,-0.2],bulk:[[zWb,'#111112',-1],[zRb+0.02,'#2a2622',1]],
    inner:{z0:zRb+0.04,z1:zWb-0.04,c:'#1e1d1c'},floor:{xin:0.34},
    cls:(z,s,sd)=>s<0.08&&z>zR-0.4&&z<zF+0.4?{c:E===2?plast:blk,m:'matte'}:null});
  const Hs=b81House(M,Sh,{s0:0.5,zRb,zRt,zWt,zWb,yR,tum:[0.84,0.86,0.9][E],ru:[3,3.6,4.4][E],uS:0.66,rc:[0.22,0.16,0.12][E],bow:0.012,
    rear:notch?'notch':'fast',zB:E===2||(V&&V.r(18)<0.4)?[-0.18]:[],col,roof:roofC,frame:E===2?blk:chrome,belt:E===2?blk:col,beltM:E===2?'matte':'paint',cpil:col,bpil:col,drip:E===2?blk:chrome,lin:'#4a4034',glass:'#5a6e76'});
  [-1,1].forEach(sd=>{b81Wheel(X,sd*tt,r,zF,r,tw,true,wn);b81Wheel(X,sd*tt,r,zR,r,tw,false,wn);});
  [[zF,r,r+0.065],[zR,r,r+0.065]].forEach(a=>b81ArchLip(M,Sh,a,E===2?blk:col,0.014,{out:0.008,mat:E===2?'matte':'paint'}));
  const nose=(x,yy)=>Sh.end(x,yy,true),tail=(x,yy)=>Sh.end(x,yy,false);
  // нос: решётка (овал 1960-х, щель 1970-х, чёрная полоса 1980-х), фары (круглые на гребнях крыльев или прямоугольные)
  const gw=[0.2,0.26,0.27][E]+vs(30,-0.03,0.04,0),gb=nh-0.16,gh=[0.12,0.1,0.07][E]+vs(31,-0.015,0.02,0);
  if(gT!=='none'){if(E===0&&gT==='oval'){b81Rib(M,t=>{const a=t*Math.PI*2;return nose(gw*Math.cos(a),gb+gh*0.5+gh*0.5*Math.sin(a));},0,1,hi?20:8,0.022,0.006,chrome,'chrome',{h:0.008});}
    b81Patch(M,nose,-gw,gw,gb,gb+gh,hi?8:3,2,0.004,'#141516','matte');
    if(hi){const nb=gT==='slot'?3:5;for(let k=1;k<nb;k++){const yy=gb+gh*k/nb;b81Rib(M,t=>nose(-gw+2*gw*t,yy),0,1,6,0.008,0.006,'#8a8e94','metal',{h:0.003});}}
    if(E>0)[gb,gb+gh].forEach(yy=>b81Rib(M,t=>nose(-gw+2*gw*t,yy),0,1,hi?8:3,0.016,0.006,E===2?plast:chrome,E===2?'matte':'chrome',{h:0.008}));}
  [-1,1].forEach(sd=>{if(lt==='rect')b81Patch(M,nose,sd*b81RX(Sh,0.46,0.16,nh-0.12)-0.16,sd*b81RX(Sh,0.46,0.16,nh-0.12)+0.16,b81RY(Sh,0.4,nh-0.09,0.05,0.5)-0.055,b81RY(Sh,0.4,nh-0.09,0.05,0.5)+0.05,hi?6:2,3,0.012,'#eef0ea','lens',{l:2});
    else{const [p,n]=b81Front(Sh,sd*(0.44+vs(33,-0.02,0.03,0)),nh-0.05,{ny:0.45});b81Lamp(M,b81add(p,n,0.004),b81Fwd(n),E===0?0.068:0.075,E===0?{}:{rim:'#1a1a1c',rimM:'paint'});}
    const [q,m]=nose(sd*(lt==='rect'?0.66:0.56),lt==='rect'?nh-0.22:nh-0.12);c40Park(M,q,m,0.026,'#e8b45a',0);});
  // бамперы: тонкие хромированные с клыками, прямые, пластиковые чёрные с боковыми заходами
  const bump=(front)=>{const yy=front?nh-0.37:bh-0.3,bx=Math.min(hwm*0.74,Sh.secX(front?z1-0.1:z0+0.1,yy)-0.004),pts=[];for(let k=0;k<=(hi?10:4);k++){const x=-bx+2*bx*k/(hi?10:4),[p,n]=Sh.end(x,yy,front);pts.push(b81add(p,n,0.035));}
    const e0=pts[0],e1=pts[pts.length-1];pts.unshift([e0[0]+0.01,yy,e0[2]+(front?-0.03:0.03)]);pts.push([e1[0]-0.01,yy,e1[2]+(front?-0.03:0.03)]);
    if(bu==='none'&&E<2)return;
    b81Tube(M,pts,E===2?0.045:0.026,E===2?plast:chrome,E===2?'matte':'chrome',hi?8:4);
    if(bu==='overriders'&&E<2)[-1,1].forEach(sd=>{const [p,n]=Sh.end(sd*0.32,yy,front),c=b81add(p,n,0.065);b81Rev(M,[c[0],c[1]+0.02,c[2]],[0,1,0],[[0.022,-0.04],[0.025,0.01],[0.018,0.06],[0.001,0.07]],hi?8:4,chrome,'chrome');});};
  bump(true);bump(false);b81Plate(M,nose,-0.2,0.2,nh-0.32,nh-0.24,{num:S.num});
  // боковина: швы капота и дверей, ручки, молдинг, зеркало
  [-1,1].forEach(sd=>{const sdz=(z,yy)=>Sh.side(z,yy,sd);
    [zWb-0.06,zWb-0.06-0.98].forEach(zz=>b81Rib(M,t=>sdz(zz,0.3+t*(Sh.sec(zz,0.5)[1]-0.32)),0,1,6,0.005,0.002,blk,'matte'));
    [zWb-0.06-0.78].concat(E===2||(V&&V.r(18)<0.4)?[zWb-0.06-0.98-0.2]:[]).forEach(zz=>b81Patch(M,(z,yy)=>sdz(z,yy),zz-0.05,zz+0.05,bh-0.1,bh-0.07,2,1,0.003,E===2?plast:chrome,E===2?'matte':'chrome'));
    const trm=T.tr==='none'?'none':V?V.pick(19,E===2?['rub','none','strip']:['none','strip','none']):E===2?'rub':'none';
    if(trm==='strip')b81Rib(M,t=>sdz(z0+0.3+(z1-z0-0.6)*t,bh-0.2),0,1,hi?10:3,0.025,0.004,E===0?chrome:plast,E===0?'chrome':'matte',{h:0.006});
    if(trm==='rub')b81Rib(M,t=>sdz(zF-r-0.1+(zR-zF+2*r+0.2)*t,0.42),0,1,hi?8:3,0.08,0.004,plast,'matte',{h:0.01});
    const [mp]=sdz(zWb-0.12,bh-0.05),hp=[mp[0]+sd*0.08,mp[1]+0.13,mp[2]+0.03];b81Tube(M,[mp,hp],0.01,E===0?chrome:blk,E===0?'chrome':'paint');mRBox(M,hp[0]-0.015,hp[1]-0.04,hp[2]-0.035,hp[0]+0.03,hp[1]+0.04,hp[2]+0.035,0.015,E===0?chrome:blk,E===0?'chrome':'paint');});
  b81Wipers(M,Hs,zWb-0.05,blk);
  b81Frames(M,Hs,{zRb,zRt,zWt,zWb,uS:0.66,rear:notch?'notch':'fast'},{col:E===2?'#0e0e0f':'#d6dadf',mat:E===2?'paint':'chrome',r:0.006});
  // корма: фонари, номер, жалюзи или капот, выхлоп
  const tl=T.tl==='small'?'small':T.tl==='vert'?'vert':T.tl==='horiz'||T.tl==='band'?'wide':V?V.pick(20,E===2?['wide','vert','wide']:['small','round','vert']):E===2?'wide':E===1?'vert':'small';
  [-1,1].forEach(sd=>{MTAG.l=1;
    if(tl==='small'||tl==='round'){const [p,n]=tail(sd*0.5,bh-0.14);b81Rev(M,p,n,[[0.05,-0.005],[0.052,0.008],[0.04,0.016],[0.001,0.018]],hi?10:6,'#b3140c','lens');}
    else if(tl==='vert')b81Patch(M,tail,sd>0?0.46:-0.62,sd>0?0.62:-0.46,bh-0.3,bh-0.02,2,3,0.006,'#b3140c','lens',{l:1});
    else b81Patch(M,tail,sd>0?0.2:-0.62,sd>0?0.62:-0.2,bh-0.2,bh-0.08,3,2,0.006,'#b3140c','lens',{l:1});
    MTAG.l=0;M.lamps.push([sd*0.5,bh-0.14,z0-0.02]);});
  b81Plate(M,tail,-0.2,0.2,bh-0.4,bh-0.32,{num:S.num});
  if(E===2&&hi)b81Rib(M,t=>tail(-hwm*0.9+hwm*1.8*t,bh-0.44),0,1,8,0.03,0.004,plast,'matte',{h:0.006});
  // салон: пол, два сиденья и диван, панель эпохи, руль, водитель
  mFace(M,[[-0.5,fy,-0.88],[0.5,fy,-0.88],[0.5,fy,0.62],[-0.5,fy,0.62]],'#2a2622','cloth',[0,fy-1,0]);
  if(E===0)b81Dash50(M,X,{x:sx,zf:0.4,ytop:0.82,ybot:0.62,hw:0.58,col:'#2a2c30',trim:chrome});
  else if(E===1)b81Dash70(M,X,{x:sx,zf:0.4,ytop:0.84,ybot:0.62,hw:0.6,fy,col:'#1c1b1a'});
  else b81Dash90(M,X,{x:sx,zf:0.42,ytop:0.88,ybot:0.64,hw:0.62,fy,col:'#1c1b1a',dig:false});
  const sc=vp(21,['#6a5a46','#2a2622','#7a2f2a','#3a4a5a','#c9b890'],'#5a4a3a');
  [-1,1].forEach(sd=>{const x=sd*sx;mRBox(M,x-0.2,0.24,-0.34,x+0.2,0.32,0.1,0.035,sc,'leather',2);mRBox(M,x-0.19,0.26,-0.44,x+0.19,0.82,-0.32,0.05,sc,'leather',2);b81Pleats(M,x-0.18,x+0.18,0.322,-0.32,0.08,4,shade(sc,-0.2));});
  mRBox(M,-0.46,0.24,-0.98,0.46,0.32,-0.5,0.035,sc,'leather',2);mRBox(M,-0.45,0.26,-1.04,0.45,0.78,-0.96,0.04,sc,'leather',2);
  if(E===2)b81Steer90(M,sx,0.78,0.22,0.19,0.8,y);else b81Steer(M,sx,0.78,0.22,0.19,0.8,E===0?1962:1973);
  b81Column(M,{x:sx,y:0.74,z:0.26,era:E===0?1962:1975,fy,zp:0.48});b81Inside(M,{x:sx,fy,zDash:0.4,zHead:-0.1,yHead:roof-0.04,visor:'#2a2622',mini:1});
  X.drvF(sx,sy,-0.12,0.24,0.78);b81Legs(X,sx,sy,-0.12,0.5,fy+0.1,'#2a2e36');
  M.eye=[sx,1.12,-0.06];M.exh=[[0.2,0.2,z0]];return {len:[z0-0.08,z1+0.08],track:tt*2};});
