/* 0.81 · трассы, 81.Т14: здания боксов у пит-лейна — облик по эпохам (вместо одной постройки «БОКСЫ» всех лет).
   До 1914: деревянные навесы-«депо» на стойках, брезент, столы с шинами. 1914–1945: кирпичный/оштукатуренный ряд гаражей с вывесками и
   балконом-трибуной на крыше. 1946–1969: бетонные боксы, плоская крыша, табло, ложа наверху. 1970–1989: длинный двухэтажный комплекс
   с остеклёнными ложами и рекламой. С 1990: современные гаражи с роллетами, остеклённый верхний этаж, антенны.
   Настоящих марок и логотипов нет: вывески общие («Шины», «Масло», «Турбо»).
   Откуда год: в гонке — R.rc.y (R3.T.rc.y в 3D); 3D-заготовка зданий кэшируется по ключу bld|тип|v, поэтому в v закладывается эпоха
   (v+100·(1+эпоха)) — тот же рисунок не переходит в гонку другого года. Без года (галерея) — прежняя постройка.
   Размер и след M.foot — как у прежней (твёрдый предмет SOLID.pits box [7.5,2.5] в 41-race.js). */
const PITS81_ERAS=['деревянное депо','гаражи с балконом','бетонные боксы','двухэтажный комплекс','современные гаражи'];
function pits81Era(y){return y<1914?0:y<1946?1:y<1970?2:y<1990?3:4;}
function pits81Year(){try{if(typeof R!=='undefined'&&R&&R.rc&&R.rc.y)return R.rc.y;}catch(_){errQuiet(_);}try{if(typeof R3!=='undefined'&&R3&&R3.T&&R3.T.rc&&R3.T.rc.y)return R3.T.rc.y;}catch(_){errQuiet(_);}return 0;}
// цилиндр с вертикальной осью (шины стопкой, бочки)
function pits81CylY(M,cx,y0,cz,rad,h,seg,col,mat){const P=[];for(let k=0;k<seg;k++){const a=k/seg*Math.PI*2;P.push([cx+Math.cos(a)*rad,cz+Math.sin(a)*rad]);}const ctr=[cx,y0+h/2,cz];
  for(let k=0;k<seg;k++){const a=P[k],b=P[(k+1)%seg];mFace(M,[[a[0],y0,a[1]],[b[0],y0,b[1]],[b[0],y0+h,b[1]],[a[0],y0+h,a[1]]],col,mat||'matte',ctr);}
  mFace(M,P.map(a=>[a[0],y0+h,a[1]]),col,mat||'matte',ctr);}
const pits81Q=(P,a,b,c,d)=>[P(a,b),P(c,b),P(c,d),P(a,d)];
const pits81Foot=(D,L)=>[-D/2-0.3,D/2+1.6,-L/2-0.3,L/2+0.3];
// столбик/тонкий брус по вертикали
const pits81Post=(M,x,z,y0,y1,w,col,mat)=>mBox(M,x-w,y0,z-w,x+w,y1,z+w,col,mat||'metal',['d']);

/* ---------- 0. до 1914: деревянные навесы-«депо» ---------- */
function pits81e0(r,v){const M=new Mesh(),D=5,L=15,F=FAC(D),wd='#6e5238',xb=-D/2-0.2,xf=D/2+1.1,yb=3.7,yf=2.75,yAt=x=>yb+(yf-yb)*(x-xb)/(xf-xb);
  mBox(M,xb-0.1,0,-L/2-0.3,xf+0.5,0.04,L/2+0.3,'#a08c68','matte',['d']);
  // задняя стена из досок и торцы
  const bk=mBox(M,-D/2,0,-L/2,-D/2+0.16,3.65,L/2,wd,'wood',['d']);bk.r.deco=[];
  for(let z=-L/2+0.4;z<L/2;z+=0.4)bk.r.deco.push({a:[-D/2+0.17,0.05,z],b:[-D/2+0.17,3.6,z],w:0.03,c:'#3c2c1e'});
  [-1,1].forEach(s=>{const z=s*(L/2+0.01),xe=D/2+0.8,f=mFace(M,[[-D/2,0,z],[xe,0,z],[xe,yAt(xe)-0.1,z],[-D/2,3.65,z]],'#7d6042','wood',[0,1.5,0],true);f.deco=[];
    for(let x=-D/2+0.3;x<xe;x+=0.4)f.deco.push({a:[x,0.04,z+s*0.01],b:[x,yAt(x)-0.15,z+s*0.01],w:0.03,c:'#3c2c1e'});});
  // брезентовая крыша: полотнища по пролётам, фестон спереди
  for(let k=0;k<6;k++){const z0=-L/2+2.5*k,z1=z0+2.5,c=k%2?'#b5523f':'#e3dcc2',dk=k%2?'#8a3a2c':'#b8ae8c';
    const f=mFace(M,[[xb,yb,z0],[xb,yb,z1],[xf,yf,z1],[xf,yf,z0]],c,'cloth',[0,0,(z0+z1)/2],true);f.deco=[{a:[xb,yb+0.02,(z0+z1)/2],b:[xf,yf+0.02,(z0+z1)/2],w:0.04,c:dk}];
    const g=mFace(M,[[xf,yf,z0],[xf,yf,z1],[xf,yf-0.45,z1],[xf,yf-0.45,z0]],c,'cloth',[0,yf,(z0+z1)/2],true);const PV=(u,vv)=>[xf+0.012,vv,u];g.deco=[];
    for(let j=0;j<5;j++){const u=z0+0.5*j;g.deco.push({poly:[PV(u,yf-0.2),PV(u+0.5,yf-0.2),PV(u+0.25,yf-0.45)],c:dk});}}
  // стойки и обвязка
  for(let k=0;k<=6;k++){const z=-L/2+2.5*k;pits81Post(M,D/2+0.85,z,0,yAt(D/2+0.85)-0.05,0.07,'#7d6042','wood');pits81Post(M,-D/2+0.4,z,0,yAt(-D/2+0.4)-0.04,0.06,'#6e5238','wood');}
  mBox(M,D/2+0.78,yAt(D/2+0.85)-0.26,-L/2-0.05,D/2+0.92,yAt(D/2+0.85)-0.1,L/2+0.05,'#6e5238','wood',['d']);
  // вывеска на двух стойках
  [-2.2,2.2].forEach(z=>pits81Post(M,0.1,z,3.1,4.0,0.06,'#5a4430','wood'));
  const sg=mBox(M,0.1,3.6,-2.6,0.2,4.5,2.6,'#e8dcb8','paint',['d']);sg.r.deco=[{text:'ДЕПО',at:[[0.21,3.65,-2.5],[0.21,3.65,2.5],[0.21,4.4,-2.5]],w:5,h:0.75,c:'#3a2412',font:'bold 0.64px Impact,sans-serif'}];
  // внутри: верстаки, бочки, ящики
  [[-5.4,0],[-0.2,0],[4.6,0]].forEach(([z])=>{mBox(M,-D/2+0.2,0,z-0.8,-D/2+0.8,0.95,z+0.8,'#8a6a46','wood',['d']);mBox(M,-D/2+0.25,0.95,z-0.8,-D/2+0.55,1.5,z+0.8,'#5e4630','wood',['d']);});
  [-6.6,-3.4,2.0,6.5].forEach((z,i)=>pits81CylY(M,-1.6+(i%2)*0.5,0,z,0.3,0.92,8,i%2?'#4a5a6a':'#7a4a2a','wood'));
  [[-2.6,1.2],[3.2,-1.5]].forEach(([z,x])=>{mBox(M,x-0.4,0,z-0.4,x+0.4,0.6,z+0.4,'#9a7c52','wood',['d']);});
  // столы для шин и стопки шин у стоек
  for(let k=0;k<6;k++){const zc=-L/2+1.25+2.5*k,xc=D/2+0.3;
    mBox(M,xc-0.45,0.78,zc-0.9,xc+0.45,0.86,zc+0.9,'#a98a5c','wood',['d']);mBox(M,xc-0.4,0,zc-0.85,xc-0.32,0.78,zc-0.75,'#6e5238','wood');mBox(M,xc-0.4,0,zc+0.75,xc-0.32,0.78,zc+0.85,'#6e5238','wood');
    mBox(M,xc+0.32,0,zc-0.85,xc+0.4,0.78,zc-0.75,'#6e5238','wood');mBox(M,xc+0.32,0,zc+0.75,xc+0.4,0.78,zc+0.85,'#6e5238','wood');
    if(k%3!==2)for(let j=0;j<3;j++)pits81CylY(M,xc,0.86+j*0.14,zc-0.35,0.34,0.13,8,'#1c1b1a');
    if(k%2===0)for(let j=0;j<2;j++)pits81CylY(M,xc,0.86+j*0.14,zc+0.4,0.3,0.13,8,'#26221d');
    if(k%2===1)for(let j=0;j<4;j++)pits81CylY(M,D/2+1.55,j*0.15,zc,0.36,0.14,8,'#1c1b1a');}
  // вымпелы
  [-6.2,6.2].forEach(z=>{pits81Post(M,-D/2+0.3,z,3.6,5.2,0.04,'#3a3a3a');mFace(M,[[-D/2+0.34,5.15,z],[-D/2+0.34,5.15,z+1.2],[-D/2+0.34,4.55,z+1.0],[-D/2+0.34,4.55,z]],r()<0.5?'#b8322a':'#f0c330','cloth',[0,0,z],true);});
  M.foot=pits81Foot(D,L);return M;}

/* ---------- 1. 1914–1945: кирпичный/оштукатуренный ряд гаражей с балконом-трибуной ---------- */
function pits81e1(r,v){const M=new Mesh(),D=5,L=15,H=3.5,P=FAC(D),wc='#d8c9a6',W=bWalls(M,D,L,H,wc);W.r.deco=[];W.b.deco=[];W.f.deco=[];
  const brick=(d,PP,u0,u1,h)=>{d.push({poly:pits81Q(PP,u0,0,u1,h),c:'#8f4f3a'});for(let y=0.15;y<h;y+=0.15)d.push({a:PP(u0,y),b:PP(u1,y),w:0.02,c:'#6e3a2a'});};
  brick(W.r.deco,P,-7.5,7.5,0.9);const EN=END(L);brick(W.b.deco,EN,-D/2,D/2,0.9);
  for(let k=0;k<7;k++){const u=-7.5+2.5*k;W.r.deco.push({poly:pits81Q(P,u-0.13,0.9,u+0.13,H-0.3),c:'#efe6cf'});}
  for(let k=0;k<6;k++){const u=-6.25+2.5*k,open=k===1||k===4,col=k%2?'#3f5a45':'#5a3a2e',d=W.r.deco;
    d.push({poly:pits81Q(P,u-1.05,0.0,u+1.05,2.85),c:'#efe6cf'});
    if(open){d.push({poly:pits81Q(P,u-0.95,0,u+0.95,2.75),c:'#1e1a16'},{poly:pits81Q(P,u-0.95,0,u-0.78,2.75),c:col},{poly:pits81Q(P,u+0.78,0,u+0.95,2.75),c:col},{dot:P(u-0.5,0.55),r:0.16,c:'#f2e6a8'},{dot:P(u+0.5,0.55),r:0.16,c:'#f2e6a8'});}
    else{d.push({poly:pits81Q(P,u-0.95,0,u-0.02,2.75),c:col},{poly:pits81Q(P,u+0.02,0,u+0.95,2.75),c:col});
      [[0.25,1.2],[1.5,2.55]].forEach(([a,b])=>{d.push({poly:pits81Q(P,u-0.8,a,u-0.18,b),c:shade(col,-0.14)},{poly:pits81Q(P,u+0.18,a,u+0.8,b),c:shade(col,-0.14)});});d.push({dot:P(u-0.14,1.1),r:0.05,c:'#c9a24a'},{dot:P(u+0.14,1.1),r:0.05,c:'#c9a24a'});}
    d.push({poly:pits81Q(P,u-0.8,2.95,u+0.8,3.3),c:'#2a2622'},{text:'ГАРАЖ '+(k+1),at:[P(u-0.78,2.97),P(u+0.78,2.97),P(u-0.78,3.28)],w:1.56,h:0.31,c:'#f1e4b4',font:'bold 0.25px sans-serif'});}
  mBox(M,D/2,H-0.3,-L/2-0.05,D/2+0.2,H,L/2+0.05,'#efe6cf','matte',['d']);
  // крыша-терраса и трибуна по центру
  mBox(M,-D/2-0.1,H,-L/2-0.1,D/2+0.12,H+0.12,L/2+0.1,'#7a766c','roof',['d']);
  mBox(M,D/2+0.12,H,-3.8,D/2+1.55,H+0.14,3.8,'#cfc3a2','matte',['d']);
  [-3.5,-1.2,1.2,3.5].forEach(z=>pits81Post(M,D/2+1.4,z,0,H,0.09,'#3a3a3e'));mBox(M,D/2+1.3,H-0.25,-3.8,D/2+1.5,H,3.8,'#9a8f78','matte',['d']);
  mBox(M,-D/2,H+0.12,-L/2,-D/2+0.2,H+0.6,L/2,wc,'wall',['d']);
  [-1,1].forEach(s=>{mBox(M,D/2-0.12,H+0.12,s*3.8+(s<0?-3.8:0),D/2+0.12,H+0.6,s*3.8+(s<0?0:3.8),wc,'wall',['d']);mBox(M,-D/2,H+0.12,s*(L/2-0.2)-0.1,D/2+0.12,H+0.6,s*(L/2-0.2)+0.1,wc,'wall',['d']);});
  mBox(M,D/2+1.38,H+0.14,-3.8,D/2+1.48,H+0.18,3.8,'#2a2a2e','metal',['d']);mBox(M,D/2+1.38,H+1.0,-3.8,D/2+1.48,H+1.06,3.8,'#2a2a2e','metal',['d']);
  for(let z=-3.8;z<=3.81;z+=0.95)pits81Post(M,D/2+1.43,z,H+0.14,H+1.06,0.03,'#2a2a2e');
  mBox(M,D/2+1.38,H+0.14,-3.8,D/2+1.48,H+1.06,-3.74,'#2a2a2e','metal',['d']);mBox(M,D/2+1.38,H+0.14,3.74,D/2+1.48,H+1.06,3.8,'#2a2a2e','metal',['d']);
  for(let i=0;i<3;i++)mBox(M,D/2-0.55-0.5*i,H+0.12,-3.4,D/2-0.2-0.5*i,H+0.3+0.22*i,3.4,'#8a7a5a','wood',['d']);
  // тент над трибуной: красно-белые полосы
  [-3.8,3.8].forEach(z=>pits81Post(M,D/2+1.45,z,H+0.14,H+2.7,0.05,'#3a3a3e'));[-3.8,3.8].forEach(z=>pits81Post(M,D/2-1.0,z,H+0.14,H+3.2,0.05,'#3a3a3e'));
  for(let k=0;k<8;k++){const z0=-3.8+k*0.95,z1=z0+0.95;mFace(M,[[D/2-1.0,H+3.2,z0],[D/2-1.0,H+3.2,z1],[D/2+1.6,H+2.6,z1],[D/2+1.6,H+2.6,z0]],k%2?'#f1ece0':'#b8322a','cloth',[0,H+1.5,(z0+z1)/2],true);}
  // вывески на парапете
  [[-7.4,-4.1,'ГАРАЖИ','#1c3a5a'],[4.1,7.4,'МАСЛО','#7a1f1a']].forEach(([a,b,t,c])=>{const bd=mBox(M,D/2-0.35,H+0.6,a,D/2-0.25,H+1.5,b,c,'paint',['d']);const X=D/2-0.24;
    bd.r.deco=[{text:t,at:[[X,H+0.65,a+0.15],[X,H+0.65,b-0.15],[X,H+1.4,a+0.15]],w:b-a-0.3,h:0.75,c:'#f1e4b4',font:'bold 0.55px Impact,sans-serif'}];[a+0.3,b-0.3].forEach(z=>pits81Post(M,D/2-0.3,z,H+0.12,H+0.62,0.05,'#2a2a2e'));});
  // вывеска-«флажок» на угловой стене и дымоход, флаги
  const bs=mBox(M,D/2-0.9,2.4,-L/2-0.9,D/2+0.2,3.4,-L/2-0.8,'#f1ece0','paint',['d']);bs.b.deco=[{text:'БОКСЫ',at:[[D/2+0.2,2.45,-L/2-0.91],[D/2-0.9,2.45,-L/2-0.91],[D/2+0.2,3.35,-L/2-0.91]],w:1.1,h:0.9,c:'#7a1f1a',font:'bold 0.3px Impact,sans-serif'}];
  mBox(M,D/2-0.9,2.4,-L/2-0.85,D/2-0.85,3.4,-L/2,'#2a2a2e','metal',['d']);
  bChimney(M,-1.6,-5.5,H+0.12,1.6,'#8f4f3a');
  [-2.2,2.2].forEach((z,i)=>{pits81Post(M,D/2+1.4,z,H+2.6,H+4.0,0.03,'#3a3a3a');mFace(M,[[D/2+1.4,H+3.95,z],[D/2+1.4,H+3.95,z+1.1],[D/2+1.4,H+3.35,z+1.1],[D/2+1.4,H+3.35,z]],i?'#b8322a':'#f0c330','cloth',[0,0,z],true);});
  W.b.deco.push(...[{poly:pits81Q(EN,-0.8,1.3,0.8,2.9),c:'#efe6cf'},{poly:pits81Q(EN,-0.65,1.45,0.65,2.75),c:'#34465a',gl:1},{a:EN(0,1.45),b:EN(0,2.75),w:0.05,c:'#efe6cf'}]);
  M.foot=pits81Foot(D,L);return M;}

/* ---------- 2. 1946–1969: бетонные боксы, плоская крыша, табло, ложа ---------- */
function pits81e2(r,v){const M=new Mesh(),D=5,L=15,H=3.3,P=FAC(D),W=bWalls(M,D,L,H,'#bcb8ae');W.r.deco=[];W.b.deco=[];
  [0.8,1.6,2.4,3.1].forEach(y=>W.r.deco.push({a:P(-7.5,y),b:P(7.5,y),w:0.025,c:'#a29e94'}));
  for(let k=0;k<6;k++){const u=-6.25+2.5*k,d=W.r.deco;
    d.push({poly:pits81Q(P,u-1.1,0,u+1.1,2.55),c:'#8c8880'},{poly:pits81Q(P,u-1.0,0,u+1.0,2.45),c:'#25221e'},{a:P(u-1.0,0.05),b:P(u+1.0,0.05),w:0.05,c:'#5a574f'});
    if(k===1||k===4)d.push({poly:pits81Q(P,u-0.9,0.12,u+0.9,1.3),c:'#3a342c'},{dot:P(u-0.55,0.5),r:0.14,c:'#e8d890'},{dot:P(u+0.55,0.5),r:0.14,c:'#e8d890'});
    d.push({poly:pits81Q(P,u-0.35,2.68,u+0.35,3.18),c:'#15151a'},{text:String(k+1),at:[P(u-0.3,2.7),P(u+0.3,2.7),P(u-0.3,3.16)],w:0.6,h:0.46,c:'#f2f2ea',font:'bold 0.4px sans-serif'});}
  // навес-козырёк и стойки
  mBox(M,D/2,H-0.55,-L/2-0.1,D/2+1.5,H-0.3,L/2+0.1,'#d2cec4','matte',['d']);[-7.2,-2.4,2.4,7.2].forEach(z=>pits81Post(M,D/2+1.38,z,0,H-0.55,0.05,'#4a4c52'));
  mBox(M,-D/2-0.1,H,-L/2-0.1,D/2+0.25,H+0.2,L/2+0.1,'#cfcbc2','matte',['d']);
  // парапет с надписью и красной полосой
  const pr=mBox(M,D/2-0.1,H+0.2,-L/2,D/2+0.25,H+0.9,-3.9,'#e6e2d6','paint',['d']);pr.r.deco=[{poly:[[D/2+0.26,H+0.2,-L/2],[D/2+0.26,H+0.2,-3.9],[D/2+0.26,H+0.4,-3.9],[D/2+0.26,H+0.4,-L/2]],c:'#b8322a'},
    {text:'БОКСЫ',at:[[D/2+0.26,H+0.48,-L/2+0.4],[D/2+0.26,H+0.48,-4.3],[D/2+0.26,H+0.84,-L/2+0.4]],w:3,h:0.36,c:'#1c1406',font:'bold 0.3px Impact,sans-serif'}];
  mBox(M,D/2-0.1,H+0.2,3.9,D/2+0.25,H+0.9,L/2,'#e6e2d6','paint',['d']);mBox(M,-D/2-0.1,H+0.2,-L/2-0.1,-D/2+0.1,H+0.9,L/2+0.1,'#bcb8ae','wall',['d']);
  // ложа наверху: стеклянный павильон по центру
  const lg=mBox(M,-1.0,H+0.2,-3.8,D/2+0.3,H+2.5,3.8,'#46586a','metal',['d','t']),LP=(u,vv)=>[D/2+0.312,vv,u];lg.r.deco=[];
  for(let k=0;k<5;k++){const u0=-3.6+1.44*k;lg.r.deco.push({poly:pits81Q(LP,u0+0.05,H+0.45,u0+1.39,H+2.3),c:'#6f93ad',gl:1},{poly:pits81Q(LP,u0+0.15,H+1.5,u0+0.7,H+2.2),c:'#9ab8cc',gl:1,k:1.15},{a:LP(u0,H+0.25),b:LP(u0,H+2.4),w:0.07,c:'#e6e2d6'});}
  lg.r.deco.push({a:LP(3.8,H+0.25),b:LP(3.8,H+2.4),w:0.07,c:'#e6e2d6'},{a:LP(-3.8,H+1.4),b:LP(3.8,H+1.4),w:0.05,c:'#e6e2d6'});
  mBox(M,-1.1,H+2.5,-4.0,D/2+0.9,H+2.7,4.0,'#dad6cb','matte',['d']);
  [-3.4,3.4].forEach(z=>pits81Post(M,D/2+0.8,z,H+0.2,H+2.5,0.04,'#4a4c52'));
  // табло результатов на стойках у дальнего края крыши
  const tb=mBox(M,D/2-0.55,H+1.4,-7.0,D/2-0.4,H+3.4,-4.2,'#15161a','paint',['d']),TX2=D/2-0.39,TP=(u,vv)=>[TX2,vv,u];tb.r.deco=[{text:'КРУГ  ВРЕМЯ',at:[TP(-6.8,H+3.0),TP(-4.4,H+3.0),TP(-6.8,H+3.3)],w:2.4,h:0.3,c:'#f0c330',font:'bold 0.24px sans-serif'}];
  for(let i=0;i<4;i++){const y=H+2.55-i*0.38;tb.r.deco.push({text:String(i+1),at:[TP(-6.85,y),TP(-6.5,y),TP(-6.85,y+0.3)],w:0.35,h:0.3,c:'#f2f2ea',font:'bold 0.26px sans-serif'});
    for(let j=0;j<5;j++)tb.r.deco.push({dot:TP(-6.15+j*0.45,y+0.15),r:0.1,c:(i+j)%3?'#e8b020':'#c97a18'});}
  [-6.6,-4.6].forEach(z=>pits81Post(M,D/2-0.47,z,H+0.2,H+1.4,0.05,'#4a4c52'));
  // мачты и антенна
  pits81Post(M,0,6.2,H+0.2,H+4.6,0.05,'#3a3a3e');mBox(M,-0.5,H+3.9,6.15,0.5,H+3.95,6.25,'#3a3a3e','metal');mBox(M,-0.35,H+4.3,6.15,0.35,H+4.34,6.25,'#3a3a3e','metal');
  pits81Post(M,-D/2+0.2,-6.5,H+0.2,H+5.2,0.03,'#3a3a3e');mFace(M,[[-D/2+0.2,H+5.15,-6.5],[-D/2+0.2,H+5.15,-5.4],[-D/2+0.2,H+4.6,-5.4],[-D/2+0.2,H+4.6,-6.5]],'#f0c330','cloth',[0,0,-6],true);
  W.b.deco.push({poly:pits81Q(END(L),-1.0,0,1.0,2.4),c:'#25221e'},{poly:pits81Q(END(L),-0.9,0.1,0.9,2.3),c:'#4a4c52'});
  M.foot=pits81Foot(D,L);return M;}

/* ---------- 3. 1970–1989: длинный двухэтажный комплекс, остеклённые ложи, реклама ---------- */
function pits81e3(r,v){const M=new Mesh(),D=5,L=15,H1=3.1,H2=6.1,P=FAC(D),W=bWalls(M,D,L,H2,'#c9c5bb');W.r.deco=[];W.b.deco=[];
  const d=W.r.deco;d.push({poly:pits81Q(P,-7.5,H1-0.1,7.5,H1+0.25),c:'#b8322a'},{poly:pits81Q(P,-7.5,0,7.5,0.45),c:'#8c8880'});
  for(let k=0;k<6;k++){const u=-6.25+2.5*k;
    d.push({poly:pits81Q(P,u-1.1,0.45,u+1.1,2.65),c:'#6e6a62'},{poly:pits81Q(P,u-1.0,0.45,u+1.0,2.55),c:'#1f1d1a'});
    d.push({poly:pits81Q(P,u-1.0,k%2?0.9:1.5,u+1.0,2.55),c:'#a4aab0'});for(let y=(k%2?0.95:1.55);y<2.55;y+=0.1)d.push({a:P(u-1.0,y),b:P(u+1.0,y),w:0.02,c:'#6a7076'});
    d.push({poly:pits81Q(P,u-0.4,2.7,u+0.4,3.02),c:'#15161a'},{text:String(k+1),at:[P(u-0.35,2.71),P(u+0.35,2.71),P(u-0.35,3.0)],w:0.7,h:0.29,c:'#f2d040',font:'bold 0.26px sans-serif'});}
  // верхний этаж: остеклённые ложи
  for(let k=0;k<6;k++){const u=-5.75+2.3*k;
    d.push({poly:pits81Q(P,u-1.12,H1+0.45,u+1.12,H1+2.05),c:'#e6e2d6'},{poly:pits81Q(P,u-1.04,H1+0.53,u+1.04,H1+1.97),c:'#4f7a96',gl:1},{poly:pits81Q(P,u-0.9,H1+1.2,u-0.2,H1+1.9),c:'#7fa4bd',gl:1,k:1.15},{a:P(u,H1+0.53),b:P(u,H1+1.97),w:0.05,c:'#e6e2d6'},{dot:P(u+0.5,H1+0.85),r:0.12,c:'#f0e6b0'});}
  [-7.5,7.5].forEach(u=>d.push({poly:pits81Q(P,u-0.2,H1+0.25,u+0.2,H2-1.0),c:'#a8a49a'}));
  // рекламные щиты по верху (вымышленные марки)
  [['ТУРБО','#c0392b','#f6f0d8'],['ШИНЫ','#e8b92f','#1c1406'],['ОКТАН 98','#2468a8','#f6f0d8'],['СВЕЧИ','#2f8a52','#f6f0d8']].forEach(([t,bg,fg],i)=>{const u0=-7.3+i*3.7,u1=u0+3.5;
    d.push({poly:pits81Q(P,u0,H2-0.95,u1,H2-0.1),c:bg},{text:t,at:[P(u0+0.1,H2-0.9),P(u1-0.1,H2-0.9),P(u0+0.1,H2-0.2)],w:u1-u0-0.2,h:0.7,c:fg,font:'bold 0.5px Impact,sans-serif'});});
  // галерея-балкон второго этажа: перекрытие, стойки, перила
  mBox(M,D/2,H1-0.2,-L/2-0.1,D/2+1.15,H1,L/2+0.1,'#d8d4c8','matte',['d']);[-7.3,-2.4,2.4,7.3].forEach(z=>pits81Post(M,D/2+1.05,z,0,H1-0.2,0.06,'#4a4c52'));
  mBox(M,D/2+1.08,H1,-L/2-0.1,D/2+1.14,H1+0.06,L/2+0.1,'#2a2a2e','metal',['d']);mBox(M,D/2+1.08,H1+0.9,-L/2-0.1,D/2+1.14,H1+0.96,L/2+0.1,'#2a2a2e','metal',['d']);mBox(M,D/2+1.08,H1+0.45,-L/2-0.1,D/2+1.12,H1+0.5,L/2+0.1,'#2a2a2e','metal',['d']);
  for(let z=-L/2;z<=L/2+0.01;z+=1.25)pits81Post(M,D/2+1.11,z,H1,H1+0.95,0.025,'#2a2a2e');
  // наружная лестница у ближнего торца
  for(let i=0;i<8;i++)mBox(M,D/2+0.2,i*0.39,L/2-0.5-i*0.45-0.45,D/2+1.0,(i+1)*0.39,L/2-0.5-i*0.45,'#8a867c','matte',['d']);
  // кровля: плита, оборудование, мачты, прожекторы
  mBox(M,-D/2-0.1,H2,-L/2-0.1,D/2+0.3,H2+0.15,L/2+0.1,'#d8d4c8','matte',['d']);
  mBox(M,-1.5,H2+0.15,-6.5,0.6,H2+0.9,-4.0,'#a8a49a','matte',['d']);mBox(M,-1.5,H2+0.15,4.5,0.6,H2+0.8,6.5,'#a8a49a','matte',['d']);
  pits81Post(M,-0.5,0,H2+0.15,H2+4.5,0.05,'#3a3a3e');[0.8,1.6].forEach((a,i)=>mBox(M,-0.5-0.6*(1-i*0.3),H2+3.2+a,-0.03,-0.5+0.6*(1-i*0.3),H2+3.25+a,0.03,'#3a3a3e','metal'));
  mBox(M,-1.2,H2+0.15,2.2,-0.9,H2+3.0,2.5,'#3a3a3e','metal',['d']);mBox(M,-1.5,H2+3.0,1.9,-0.6,H2+3.5,2.8,'#d8d070','paint',['d']);
  mBox(M,-1.2,H2+0.15,-2.5,-0.9,H2+3.0,-2.2,'#3a3a3e','metal',['d']);mBox(M,-1.5,H2+3.0,-2.8,-0.6,H2+3.5,-1.9,'#d8d070','paint',['d']);
  W.b.deco.push({poly:pits81Q(END(L),-1.0,0.4,1.0,2.4),c:'#1f1d1a'},{poly:pits81Q(END(L),-1.1,H1+0.5,-0.1,H1+2.0),c:'#4f7a96',gl:1},{poly:pits81Q(END(L),0.1,H1+0.5,1.1,H1+2.0),c:'#4f7a96',gl:1});
  M.foot=pits81Foot(D,L);return M;}

/* ---------- 4. с 1990: современные гаражи с роллетами, остеклённый верхний этаж, антенны ---------- */
function pits81e4(r,v){const M=new Mesh(),D=5,L=15,H1=3.2,H2=6.4,P=FAC(D),W=mBox(M,-D/2,0,-L/2,D/2,H1,L/2,'#dadcdc','wall',['d','t']);W.r.deco=[];W.b.deco=[];
  for(let k=0;k<6;k++){const u=-6.25+2.5*k,d=W.r.deco,half=k===1||k===3||k===4,top=half?1.55:0.05;
    d.push({poly:pits81Q(P,u-1.15,0,u+1.15,2.75),c:'#6b7075'});
    if(half)d.push({poly:pits81Q(P,u-1.05,0,u+1.05,1.55),c:'#2a2822'},{poly:pits81Q(P,u-1.05,0.0,u+1.05,0.12),c:'#8c9096'},{dot:P(u-0.6,1.35),r:0.12,c:'#f6efc8'},{dot:P(u+0.6,1.35),r:0.12,c:'#f6efc8'},{poly:pits81Q(P,u-0.9,0.12,u+0.9,0.9),c:'#3a3830'});
    d.push({poly:pits81Q(P,u-1.05,top,u+1.05,2.65),c:'#c8ccd0'});for(let y=top+0.09;y<2.65;y+=0.18)d.push({a:P(u-1.05,y),b:P(u+1.05,y),w:0.025,c:'#8f949a'});
    d.push({poly:pits81Q(P,u-0.5,2.8,u+0.5,3.12),c:'#101215'},{text:String(k+1),at:[P(u-0.4,2.81),P(u+0.4,2.81),P(u-0.4,3.1)],w:0.8,h:0.29,c:'#ff9a2e',font:'bold 0.26px sans-serif'});}
  mBox(M,D/2,H1-0.14,-L/2-0.1,D/2+1.2,H1,L/2+0.1,'#e6e8e8','metal',['d']);[-7.2,0,7.2].forEach(z=>pits81Post(M,D/2+1.1,z,0,H1-0.14,0.045,'#6b7075'));
  // верхний этаж — стеклянная стена, чуть вынесена вперёд
  const gl=mBox(M,-D/2,H1,-L/2,D/2+0.35,H2,L/2,'#2f4b5e','metal',['d']),GP=(u,vv)=>[D/2+0.362,vv,u];gl.r.deco=[];
  for(let k=0;k<12;k++){const u0=-7.5+1.25*k;gl.r.deco.push({poly:pits81Q(GP,u0+0.03,H1+0.2,u0+1.22,H2-0.2),c:k%3===1?'#7fa7c0':'#3f6682',gl:1},{poly:[GP(u0+0.1,H1+1.4),GP(u0+0.75,H1+1.4),GP(u0+0.45,H2-0.3),GP(u0+0.1,H2-0.3)],c:'#a8c6d8',gl:1,k:1.2},{a:GP(u0,H1+0.15),b:GP(u0,H2-0.15),w:0.06,c:'#d8dcdc'});}
  gl.r.deco.push({a:GP(7.5,H1+0.15),b:GP(7.5,H2-0.15),w:0.06,c:'#d8dcdc'},{a:GP(-7.5,H1+1.4),b:GP(7.5,H1+1.4),w:0.05,c:'#d8dcdc'},{a:GP(-7.5,H1+2.5),b:GP(7.5,H1+2.5),w:0.05,c:'#d8dcdc'},{poly:pits81Q(GP,-7.5,H1,7.5,H1+0.2),c:'#e6e8e8'});
  mBox(M,-D/2-0.1,H2,-L/2-0.1,D/2+0.9,H2+0.25,L/2+0.1,'#eceeee','metal',['d']);
  // светодиодное табло на стойках
  const sb=mBox(M,D/2+0.3,H2+0.25,-3.2,D/2+0.42,H2+1.15,3.2,'#101215','paint',['d']);sb.r.deco=[{text:'БОКСЫ',at:[[D/2+0.43,H2+0.3,-3.0],[D/2+0.43,H2+0.3,3.0],[D/2+0.43,H2+1.1,-3.0]],w:6,h:0.8,c:'#ff9a2e',font:'bold 0.6px sans-serif'}];
  // антенны, тарелка, оборудование
  [[-5.5,5.2],[-3.5,4.0],[5.6,4.6],[6.4,3.4]].forEach(([z,h])=>{pits81Post(M,-1.2,z,H2+0.25,H2+h,0.03,'#3a3a3e');if(h>4.2)mBox(M,-1.6,H2+h-0.8,z-0.02,-0.8,H2+h-0.76,z+0.02,'#3a3a3e','metal');});
  {const cx=0.2,cy=H2+1.6,cz=-5.8,rr=0.7,N=8,ring=[];for(let k=0;k<N;k++){const a=k/N*Math.PI*2;ring.push([cx-0.3,cy+Math.cos(a)*rr,cz+Math.sin(a)*rr]);}
    for(let k=0;k<N;k++){mFace(M,[[cx,cy,cz],ring[k],ring[(k+1)%N]],'#e6e8e8','metal',[cx-0.5,cy,cz],true);}pits81Post(M,cx,cz,H2+0.25,cy,0.05,'#3a3a3e');}
  mBox(M,-1.8,H2+0.25,-1.5,-0.2,H2+1.0,0.5,'#c8ccd0','metal',['d']);mBox(M,-1.8,H2+0.25,1.8,-0.2,H2+0.9,3.4,'#c8ccd0','metal',['d']);
  W.b.deco.push({poly:pits81Q(END(L),-1.0,0,1.0,2.3),c:'#6b7075'},{poly:pits81Q(END(L),-0.9,0.1,0.9,2.2),c:'#c8ccd0'});
  mBox(M,-D/2,H1,-L/2,D/2,H2,-L/2+0.02,'#2f4b5e','metal',['d']);
  M.foot=pits81Foot(D,L);return M;}

const PITS81=[pits81e0,pits81e1,pits81e2,pits81e3,pits81e4];
// BLD.pits: облик по году гонки. v>=100 — эпоха задана явно (v=100·(1+эпоха)+номер): так ключ кэша 3D-заготовки включает эпоху.
{const f0=BLD.pits;BLD.pits=function(r,v){let e=null;v=v||0;if(v>=100){e=Math.min(4,Math.floor(v/100)-1);v%=100;}else{const y=pits81Year();if(y)e=pits81Era(y);}
  if(e===null||!PITS81[e])return f0.call(this,r,v);return PITS81[e](r,v);};}
{const f0=pBld;pBld=function(t,v){if(t==='pits'&&!((v||0)>=100)){const y=pits81Year();if(y)v=(v||0)+100*(1+pits81Era(y));}return f0.call(this,t,v);};}
