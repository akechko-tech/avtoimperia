/* ================= 0.82 · 82.28: ОБОРУДОВАНИЕ ТРАССЫ В 3D =================
   Рисует то, что лежит в T.dress82, — где и что ставить, решает «живой заезд» (данные, физика); здесь только облик по году.
   T.dress82={y, lang?, runs:[…], items:[…]}  (y — год облика; без него — T.rc.y)
   runs — полосы вдоль дороги:  {k, sd:±1, i0, i1, off, …}
     i0…i1 — номера точек трассы (i1<i0 — через линию старта, у кольца); sd: +1 — сторона T.N (слева по ходу), −1 — справа;
     off — метры от оси дороги (число или массив по точкам, off[(i−i0) по кругу]); у полос земли — внутренний край, off2 — внешний.
     k: 'rail'   отбойник; rows 1–3 (по году), fence — высота сетки над ним, м
        'wall'   бетон; h (1,0), c — цвет верха, fence — сетка над стеной, ads — реклама на стене
        'tyres'  шинный барьер; rows 1–3 ряда вглубь, h — шин в стопке (5), belt — лента поверх (с 1990-х), c — цвет ленты или полос
        'bales'  тюки соломы; h 1–2 ряда вверх         'bags'   мешки с песком; h рядов (3)
        'rope'   канат на колышках                      'picket' штакетник для зрителей
        'catch'  сетка-«кетч-фенсинг» на стойках; h (1,5), rows — рядов вглубь
        'fence'  высокая сетка на столбах; h (3)        'boards' рекламные щиты; h (0,9), step — длина щита, м
        'curb'   поребрик; w (0,6) от off наружу, c:[цвет, цвет]      'line' белая линия; w (0,12)
        'gravel' | 'asphalt' | 'sand' | 'grass' — зона вылета от off до off2
   items — предметы:  {k, i, off (со знаком стороны), v?, …}
        'post' пост маршалов (облик по году; flag — цвет поднятого флага)   'lights' стартовый светофор над дорогой (с 1970-х) или помост стартёра
        'bridge' мост с рекламой над дорогой (txt)   'stand' трибуна 16 м (v 0–3 — по году, full 0–1)   'score' табло   'tv' вышка телекамеры
        'med' медпункт с машиной   'podium' подиум   'heli' вертолётная площадка   'crane' кран-эвакуатор   'tower' башня дирекции
        'marker' знак расстояния до поворота (txt: '100')
        'sc' машина безопасности (v:'med' — медицинская; v:'pace' — пейс-кар, сам на овалах и в США) — 49m4-safety82.js; стоит вдоль дороги носом по ходу
   Марок нет: на щитах — «бензин», «шины», «масло», «свечи» на языке страны (решение П-3 автора ждём). */
const DR82={RAIL:[168,172,176],STRAW:[203,176,106],TYRE:[34,33,32],CONC:[186,183,175]};
const dr82Era=y=>y<1930?0:y<1960?1:y<1972?2:y<1990?3:4;
const DR82_ADS={it:['BENZINA','PNEUMATICI','OLIO','CANDELE'],fr:['ESSENCE','PNEUS','HUILE','BOUGIES'],be:['ESSENCE','PNEUS','HUILE','BOUGIES'],mc:['ESSENCE','PNEUS','HUILE','BOUGIES'],de:['BENZIN','REIFEN','MOTORÖL','ZÜNDKERZEN'],at:['BENZIN','REIFEN','MOTORÖL','ZÜNDKERZEN'],
  ch:['BENZIN','REIFEN','MOTORÖL','ZÜNDKERZEN'],us:['GASOLINE','TIRES','MOTOR OIL','SPARK PLUGS'],es:['GASOLINA','NEUMATICOS','ACEITE','BUJIAS'],mx:['GASOLINA','LLANTAS','ACEITE','BUJIAS'],ar:['NAFTA','NEUMATICOS','ACEITE','BUJIAS'],
  br:['GASOLINA','PNEUS','OLEO','VELAS'],pt:['GASOLINA','PNEUS','OLEO','VELAS'],nl:['BENZINE','BANDEN','OLIE','BOUGIES'],se:['BENSIN','DÄCK','OLJA','TÄNDSTIFT'],ru:['БЕНЗИН','ШИНЫ','МАСЛО','СВЕЧИ'],jp:['ガソリン','タイヤ','オイル','プラグ'],cz:['BENZIN','PNEUMATIKY','OLEJ','SVÍČKY'],hu:['BENZIN','GUMI','OLAJ','GYERTYA']};
const DR82_EN=['PETROL','TYRES','MOTOR OIL','SPARK PLUGS'];
const DR82_COL=[['#1f3f7a','#f4ecd2'],['#b8322a','#f7ecd0'],['#1f1f22','#f2c534'],['#f0ead8','#b8322a'],['#2b5a3a','#f1e6c8'],['#f2c534','#1c1406'],['#e9e6dc','#1f3f7a'],['#d9641e','#fff4e0']];
function dr82Words(){const T=R3.T,D=T.dress82,rc=T.rc||{},m=/^([a-z]{2})gp/.exec(rc.id||''),rh=T.real&&T.real.d&&T.real.d.host,h=[D&&D.lang,m&&m[1],rc.c,rh].find(k=>k&&(DR82_ADS[k]||/^(uk|gb|ie|au|ca|za)$/.test(k)));return DR82_ADS[h||T.cfg.host]||DR82_EN;}
const dr82Y=()=>{const T=R3.T;return (T.dress82&&T.dress82.y)||T.rc.y;};
/* ---------- точки и грани ---------- */
// точка: номер i, смещение off (со знаком), высота над землёй dy
function dr82P(i,off,dy,g){const T=R3.T,p=T.pts[i],n=T.N[i];return [p[0]+n[0]*off,(g===undefined?groundAt(i,off):g)+(dy||0),p[2]+n[1]*off];}
const dr82L=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];
// отрезок полосы между точками a и b: Q(t,dx,dy) — t вдоль (0…1), dx — от off в сторону от дороги, dy — над землёй
function dr82Seg(a,b,oa,ob,sd){const T=R3.T,ga=groundAt(a,sd*oa),gb=groundAt(b,sd*ob),na=T.N[a],nb=T.N[b],A=dr82P(a,sd*oa,0,ga),B=dr82P(b,sd*ob,0,gb);
  const Q=(t,dx,dy)=>{const n0=na[0]+(nb[0]-na[0])*t,n1=na[1]+(nb[1]-na[1])*t;return [A[0]+(B[0]-A[0])*t+n0*sd*dx,A[1]+(B[1]-A[1])*t+dy,A[2]+(B[2]-A[2])*t+n1*sd*dx];};
  const nx=(na[0]+nb[0])/2,nz=(na[1]+nb[1])/2,L=Math.hypot(B[0]-A[0],B[2]-A[2]);
  return {Q,L,out:[nx*sd,0,nz*sd],inn:[-nx*sd,0,-nz*sd],ry:Math.atan2(B[0]-A[0],B[2]-A[2])};}
// продольная грань от t0 до t1 по двум линиям поперечника
function dr82Face(mb,S,t0,t1,p,q,n,col,mat){mb.poly([S.Q(t0,p[0],p[1]),S.Q(t1,p[0],p[1]),S.Q(t1,q[0],q[1]),S.Q(t0,q[0],q[1])],n,col,mat);}
const dr82N=(S,x,y)=>[S.out[0]*x,y,S.out[2]*x];
const dr82Hex=c=>typeof c==='string'?hex2rgb(c):c;
// столбик: 4 боковые грани и верх
function dr82Post(mb,P,h,w,col,mat){const x=P[0],y=P[1],z=P[2],c=col,m=mat===undefined?MID.matte:mat;
  for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){const u=[b,a];mb.poly([[x+a*w+u[0]*w,y-0.15,z+b*w+u[1]*w],[x+a*w-u[0]*w,y-0.15,z+b*w-u[1]*w],[x+a*w-u[0]*w,y+h,z+b*w-u[1]*w],[x+a*w+u[0]*w,y+h,z+b*w+u[1]*w]],[a,0,b],c,m);}
  mb.poly([[x-w,y+h,z-w],[x+w,y+h,z-w],[x+w,y+h,z+w],[x-w,y+h,z+w]],[0,1,0],c,m);}
/* ---------- сетка: рисунок ячеек — в общем атласе надписей (просвет настоящий) ---------- */
function dr82Net(S,t0,t1,dx,y0,y1){const s=r3dLabel('dr82net',128,96,(g,w,h)=>{g.clearRect(0,0,w,h);g.strokeStyle='rgba(150,154,158,.95)';g.lineWidth=1.6;for(let k=-h;k<w+h;k+=12){g.beginPath();g.moveTo(k,0);g.lineTo(k+h,h);g.stroke();g.beginPath();g.moveTo(k+h,0);g.lineTo(k,h);g.stroke();}
    g.lineWidth=3;g.beginPath();g.moveTo(0,2);g.lineTo(w,2);g.moveTo(0,h-2);g.lineTo(w,h-2);g.stroke();});if(!s)return;
  const a=S.Q(t0,dx,y0),b=S.Q(t1,dx,y0),c=S.Q(t0,dx,y1);r3dSignQuad(s,a,b,c,S.inn);r3dSignQuad(s,b,a,S.Q(t1,dx,y1),S.out);}
function dr82AdLabel(k){const W=dr82Words(),w=W[k%4],c=DR82_COL[(k*5+(k>>2)*3)%DR82_COL.length];return r3dLabel('dr82ad|'+w+c[0],256,56,(g,cw,ch)=>{g.fillStyle=c[0];g.fillRect(0,0,cw,ch);g.fillStyle=c[1];g.fillRect(0,0,cw,4);g.fillRect(0,ch-4,cw,4);
    let f=44;const F=()=>{g.font='bold '+f+'px "Arial Black",Impact,sans-serif';};F();while(g.measureText(w).width>cw*0.9&&f>12){f-=2;F();}g.textAlign='center';g.textBaseline='middle';g.fillText(w,cw/2,ch*0.54);});}
function dr82AdBig(k){const W=dr82Words(),w=W[k%4],c=DR82_COL[(k*3+1)%DR82_COL.length];return r3dLabel('dr82big|'+w+c[0],320,96,(g,cw,ch)=>{g.fillStyle=c[0];g.fillRect(0,0,cw,ch);g.strokeStyle=c[1];g.lineWidth=4;g.strokeRect(6,6,cw-12,ch-12);g.fillStyle=c[1];
    let f=66;const F=()=>{g.font='bold '+f+'px "Arial Black",Impact,sans-serif';};F();while(g.measureText(w).width>cw*0.86&&f>12){f-=2;F();}g.textAlign='center';g.textBaseline='middle';g.fillText(w,cw/2,ch*0.54);});}
/* ---------- полосы ---------- */
const DR82_RUN={
  rail(mb,r,S,j,q){const y=q.y,rows=r.rows||(y<1968?1:y<1974?2:3),eco=q.eco,c0=dr82Hex(r.c||DR82.RAIL),col=cMul(c0,0.94+0.12*((j*37%11)/11));
    for(let k=0;k<rows;k++){const yc=0.44+k*0.33,P=eco?[[0,-0.155],[0,0.155]]:[[0.045,-0.155],[0,-0.105],[0,-0.055],[0.06,-0.012],[0.06,0.012],[0,0.055],[0,0.105],[0.045,0.155]];
      for(let m=0;m<P.length-1;m++){const a=P[m],b=P[m+1],dx=b[0]-a[0],dy=b[1]-a[1];dr82Face(mb,S,0,1,[a[0],yc+a[1]],[b[0],yc+b[1]],dr82N(S,-dy,dx),col,MID.matte);}
      dr82Face(mb,S,0,1,[0.065,yc-0.15],[0.065,yc+0.15],S.out,cMul(col,0.72),MID.matte);}
    dr82Post(mb,S.Q(0.02,0.12,0),0.44+(rows-1)*0.33+0.2,0.055,[118,116,112]);
    if(r.fence)dr82Mesh(mb,S,0.25,rows*0.33+0.3,rows*0.33+0.3+r.fence,q);},
  wall(mb,r,S,j,q){const H=r.h||1,nj=q.y>=1960,b=nj?0.28:0.2,w=0.2,g=cMul(DR82.CONC,q.y<1950?0.88:1),t=0.97,mt=MID.stone;const e=mb.e[3];mb.e[3]=txLay('concrete',1);
    const F=nj?[[-(b-w),0],[-(b-w)*0.9,0.08],[-0.02,0.33],[0,H]]:[[0,0],[0,H]];
    for(let m=0;m<F.length-1;m++){const a=F[m],c=F[m+1];dr82Face(mb,S,0,t,[a[0],a[1]-(m?0:0.2)],c,dr82N(S,-(c[1]-a[1]),c[0]-a[0]),g,mt);}
    mb.e[3]=e;const top=r.c?dr82Hex(Array.isArray(r.c[0])||typeof r.c==='object'&&typeof r.c[0]==='string'?r.c[j%r.c.length]:r.c):cMul(g,1.06);
    dr82Face(mb,S,0,t,[0,H],[w,H],[0,1,0],top,mt);if(r.c)dr82Face(mb,S,0,t,[-0.004,H-0.22],[-0.004,H],S.inn,top,MID.paint);
    dr82Face(mb,S,0,t,[w,-0.2],[w,H],S.out,cMul(g,0.8),mt);
    mb.poly([S.Q(0,0,-0.1),S.Q(0,w,-0.1),S.Q(0,w,H),S.Q(0,0,H)],[-(S.out[2]),0,S.out[0]],cMul(g,0.8),mt);mb.poly([S.Q(t,0,-0.1),S.Q(t,w,-0.1),S.Q(t,w,H),S.Q(t,0,H)],[S.out[2],0,-S.out[0]],cMul(g,0.8),mt);
    if(r.ads&&j%3!==2){const s=dr82AdLabel(Math.floor(j/3)+(r.seed||0));if(s&&j%3===0&&q.next){const S2=q.next;const n=S.inn,a=S.Q(0.05,-0.012,H*0.36),b=S2.Q(0.9,-0.012,H*0.36),c=S.Q(0.05,-0.012,H*0.92);r3dSignQuad(s,a,b,c,n);}}
    if(r.fence)dr82Mesh(mb,S,w/2,H,H+r.fence,q);},
  tyres(mb,r,S,j,q){const rows=r.rows||2,hN=r.h||5,D=0.62,th=0.2,N=Math.max(2,Math.round(S.L/D)),Hh=hN*th,belt=r.belt!==undefined?r.belt:q.y>=1992;
    const base=j*N;for(let w=belt?rows-1:0;w<rows;w++)for(let k=0;k<N;k++){const c=S.Q((k+0.5)/N,D/2+w*D*0.9,0),rad=D/2*0.98,sg=3,h1=Hh+((base+k)*7%3-1)*0.03,mark=r.c!==undefined?dr82Hex(Array.isArray(r.c)?r.c[(base+k>>1)%r.c.length]:r.c):q.y>=1975&&(base+k)%4===0?[214,210,200]:null,
        a0=Math.atan2(S.inn[2],S.inn[0]);
      const ring=[];for(let m=0;m<=sg;m++){const a=a0-1.55+3.1*m/sg;ring.push([Math.cos(a),Math.sin(a)]);}
      if(w===0)for(let m=0;m<sg;m++){if(w&&!belt)break;const u=ring[m],v=ring[m+1],nm=[(u[0]+v[0])/2,0,(u[1]+v[1])/2];
        // стопка: у каждой шины протектор темнее шва — рисунок виден издалека
        for(let t=0;t<hN;t++){const y0=t*th,y1=y0+th*0.86,rr=rad,cc=mark&&!belt?(t%2?mark:cMul(mark,0.9)):cMul(DR82.TYRE,0.85+0.35*((t*5+k*3)%4)/4);
          mb.poly([[c[0]+u[0]*rr,c[1]+y0,c[2]+u[1]*rr],[c[0]+v[0]*rr,c[1]+y0,c[2]+v[1]*rr],[c[0]+v[0]*rr,c[1]+y1,c[2]+v[1]*rr],[c[0]+u[0]*rr,c[1]+y1,c[2]+u[1]*rr]],nm,cc,MID.tyre);if(q.eco)t=hN;}}
      const cap=[];for(let m=0;m<6;m++){const a=a0+(m+0.5)/6*6.2832;cap.push([c[0]+Math.cos(a)*rad,c[1]+h1-0.03,c[2]+Math.sin(a)*rad]);}mb.poly(cap,[0,1,0],cMul(DR82.TYRE,1.05),MID.tyre);/* 0.82: верх стопки — резина и у крашеных шин: краска только сбоку */
      if(w===0||!q.eco){const hole=[];for(let m=0;m<4;m++){const a=a0+(m+0.5)/4*6.2832;hole.push([c[0]+Math.cos(a)*rad*0.5,c[1]+h1-0.02,c[2]+Math.sin(a)*rad*0.5]);}mb.poly(hole,[0,1,0],[12,12,12],MID.matte);}}
    if(belt){const cc=r.c?(Array.isArray(r.c)?r.c:[r.c]).map(dr82Hex):[[46,46,48]],n=Math.max(1,Math.round(S.L/2));for(let k=0;k<n;k++)dr82Face(mb,S,k/n,(k+1)/n,[-0.02,0.04],[-0.02,Hh+0.04],S.inn,cc[(j*n+k)%cc.length],MID.tyre);
      dr82Face(mb,S,0,1,[-0.02,Hh+0.04],[rows*D*0.45,Hh+0.05],[0,1,0],[52,51,50],MID.tyre);}},
  bales(mb,r,S,j,q){const h=r.h||1,n=Math.max(1,Math.round(S.L/1.05)),e=mb.e[3];mb.e[3]=txLay('thatch',1);
    for(let t=0;t<h;t++)for(let k=0;k<n-(t%2?1:0);k++){const u=(k+0.5+(t%2)*0.5)/n,z=(j*7+k*13+t*5)%9/9,c=S.Q(u,0.27+z*0.08-0.04,t*0.46);pBox(mb,c[0],c[1]-(t?0:0.06),c[2],0.25,0.46+(t?0:0.06),0.49,['#e6c268','#d8b058','#efd07c'][(j+k*2+t)%3],MID.cloth,S.ry+(z-0.5)*0.16);}mb.e[3]=e;},
  bags(mb,r,S,j,q){const h=r.h||3,n=Math.max(1,Math.round(S.L/0.62)),e=mb.e[3];mb.e[3]=txLay('fabric',1);
    for(let t=0;t<h;t++)for(let k=0;k<n;k++){const z=(j*7+k*13+t*5)%9/9,c=S.Q(Math.min(0.99,(k+0.5+(t%2)*0.5)/n),0.2+t*0.04+z*0.04,t*0.2);pBox(mb,c[0],c[1]-(t?0:0.06),c[2],0.2,0.21+(t?0:0.06),0.32,['#b09a70','#a48e66','#bba67e'][(j+k+t)%3],MID.cloth,S.ry+(z-0.5)*0.2);}mb.e[3]=e;},
  rope(mb,r,S,j,q){const n=S.L>3?2:1,H=0.95;for(let k=0;k<n;k++)dr82Post(mb,S.Q(k/n,0,0),H+0.08,0.035,[122,98,68],MID.wood);for(let k=0;k<n;k++){const a=S.Q(k/n,0,H),b=S.Q((k+1)/n,0,H),m=[(a[0]+b[0])/2,(a[1]+b[1])/2-0.12,(a[2]+b[2])/2];mb.rod(a,m,0.03,[196,180,140],MID.cloth);mb.rod(m,b,0.03,[196,180,140],MID.cloth);}},
  picket(mb,r,S,j,q){const n=Math.max(4,Math.round(S.L/0.22)),H=r.h||1.15,c=[142,122,96];for(let k=0;k<n;k++){const t=(k+0.5)/n,w=0.032/S.L*1.1,hh=H+((j*5+k*7)%5)*0.015,cc=cMul(c,0.86+0.28*((k*7+j*3)%6)/6);dr82Face(mb,S,t-w,t+w,[-0.012,0],[-0.012,hh],S.inn,cc,MID.wood);dr82Face(mb,S,t-w,t+w,[0.012,0],[0.012,hh],S.out,cMul(cc,0.85),MID.wood);}
    for(const y of [0.3,H-0.2])mb.rod(S.Q(0,0,y),S.Q(1,0,y),0.022,[90,84,76],MID.matte);dr82Post(mb,S.Q(0,0.05,0),H,0.04,[120,98,72],MID.wood);},
  catch(mb,r,S,j,q){const H=r.h||1.5,rows=r.rows||1;for(let w=0;w<rows;w++){dr82Post(mb,S.Q(0,w*1.6,0),H+0.08,0.03,[150,140,118],MID.wood);dr82Net(S,0,0.5,w*1.6,0.04,H);dr82Net(S,0.5,1,w*1.6,0.04,H);}},
  fence(mb,r,S,j,q){dr82Mesh(mb,S,0,0.05,r.h||3,q);},
  boards(mb,r,S,j,q){const H=r.h||0.9,s=dr82AdLabel(j+(r.seed||0)),y0=0.12;dr82Face(mb,S,0.02,0.98,[0,y0],[0,y0+H],S.inn,[226,220,204],MID.paint);dr82Face(mb,S,0.02,0.98,[0.05,y0],[0.05,y0+H],S.out,[132,112,86],MID.wood);dr82Face(mb,S,0.02,0.98,[0,y0+H],[0.05,y0+H],[0,1,0],[200,194,180],MID.wood);
    for(const t of [0.1,0.9]){const a=S.Q(t,0.05,H*0.8),b=S.Q(t,0.55,0);mb.rod(a,b,0.05,[110,92,70],MID.wood);dr82Post(mb,S.Q(t,0.08,0),H,0.03,[110,92,70],MID.wood);}
    if(s)r3dSignQuad(s,S.Q(0.03,-0.012,y0+0.03),S.Q(0.97,-0.012,y0+0.03),S.Q(0.03,-0.012,y0+H-0.03),S.inn);},
  curb(mb,r,S,j,q){const w=r.w||0.6,C=(r.c||['#b8322a','#e9e4d8']).map(dr82Hex),n=Math.max(1,Math.round(S.L/(r.len||1.5))),h=r.h!==undefined?r.h:0.05;
    for(let k=0;k<n;k++){const c=C[(j*n+k)%C.length];dr82Face(mb,S,k/n,(k+1)/n,[-0.02,0.012],[w*0.45,0.012+h],dr82N(S,-0.12,1),c,MID.paint);dr82Face(mb,S,k/n,(k+1)/n,[w*0.45,0.012+h],[w,0.012+h*0.9],[0,1,0],c,MID.paint);dr82Face(mb,S,k/n,(k+1)/n,[w,-0.1],[w,0.012+h*0.9],S.out,cMul(c,0.7),MID.stone);}},
  // дощатая ограда овала: белые доски на столбах
  planks(mb,r,S,j,q){[0.12,0.46,0.8].forEach((h,k)=>{dr82Face(mb,S,0,1,[0,h],[0,h+0.27],S.inn,cMul([226,220,206],0.94+((j*5+k*3)%4)*0.03),MID.wood);dr82Face(mb,S,0,1,[0.05,h],[0.05,h+0.27],S.out,[170,160,142],MID.wood);dr82Face(mb,S,0,1,[0,h+0.27],[0.05,h+0.27],[0,1,0],[214,208,194],MID.wood);});dr82Post(mb,S.Q(0,0.1,0),1.15,0.06,[128,108,84],MID.wood);dr82Post(mb,S.Q(0.5,0.1,0),1.15,0.06,[128,108,84],MID.wood);},
  line(mb,r,S,j,q){const w=r.w||0.12;dr82Face(mb,S,0,1,[0,0.014],[w,0.014],[0,1,0],dr82Hex(r.c||[236,232,222]),MID.paint);}
};
// высокая сетка на столбах (над стеной и отбойником — с наклоном к трассе наверху с 1980-х)
function dr82Mesh(mb,S,dx,y0,y1,q){dr82Post(mb,S.Q(0,dx,0),y1,0.045,[128,130,132]);const n=y1-y0>2.4?2:1;for(let k=0;k<n;k++){const a=y0+(y1-y0)*k/n,b=y0+(y1-y0)*(k+1)/n;dr82Net(S,0,0.5,dx,a,b);dr82Net(S,0.5,1,dx,a,b);}
  if(q.y>=1980){const t=S.Q(0,dx,y1),u=S.Q(0,dx-0.45,y1+0.4),v=S.Q(1,dx-0.45,y1+0.4),w=S.Q(1,dx,y1);mb.rod(t,u,0.05,[128,130,132],MID.matte);mb.rod(u,v,0.018,[128,130,132],MID.matte);mb.rod(dr82L(t,u,0.5),dr82L(w,v,0.5),0.018,[128,130,132],MID.matte);}}
// зона вылета и другие полосы земли: сетка по рельефу, чуть выше обочины
const DR82_GND={gravel:['gravel',[112,104,90],0.035],sand:['sand',[150,132,96],0.035],asphalt:['asphalt',[116,116,118],0.03],grass:['grass',[92,122,62],0.03]};
function dr82Ground(mb,r,a,b,ja,jb){const G=DR82_GND[r.k],o0=dr82Off(r,'off',ja),o1=dr82Off(r,'off2',ja),p0=dr82Off(r,'off',jb),p1=dr82Off(r,'off2',jb);if(!(o1>o0+0.05||p1>p0+0.05))return;
  // столбцы — на тех же изломах, что у обочины (1,5; 4; 8,5; 14 м от края): иначе склон протыкает полосу
  const W=R3.T.W/2,lo=Math.max(o0,p0)+0.25,hi=Math.min(o1,p1)-0.25,mid=[1.5,4,8.5,14].map(v=>W+v).filter(v=>v>lo&&v<hi),row=(i,u,v)=>[u,...mid,v].map((o,c,A)=>dr82P(i,r.sd*o,c===0||c===A.length-1?0.015:G[2]+0.02));
  const e=mb.e[3];mb.e[3]=txLay(G[0],1);mbGrid(mb,[row(a,o0,o1),row(b,p0,p1)],null,r.c?dr82Hex(r.c):G[1],r.k==='asphalt'?MID.stone:MID.matte);mb.e[3]=e;}
const dr82Off=(r,f,j)=>{const v=r[f];return typeof v==='number'?v:v&&v.length?v[Math.min(v.length-1,j)]:0;};
function dr82Chunk(S,lit){const T=R3.T,D=T.dress82;if(!D||!D.runs)return;const n=T.n,q={y:dr82Y(),eco:gfxQ()==='eco',next:null},e3=lit.e[3];lit.e[3]=0;
  for(const r of D.runs){const len=T.closed?((r.i1-r.i0)%n+n)%n:r.i1-r.i0;if(len<=0)continue;
    for(let s=0;s<S.length-1;s++){const a=S[s].i,b=S[s+1].i;let j=a-r.i0;if(T.closed)j=((j%n)+n)%n;if(j<0||j>=len)continue;
      if(DR82_GND[r.k]){dr82Ground(lit,r,a,b,j,j+1);continue;}const f=DR82_RUN[r.k];if(!f)continue;
      const oa=dr82Off(r,'off',j),ob=dr82Off(r,'off',j+1);if(!(oa>0)||!(ob>0))continue;const sg=dr82Seg(a,b,oa,ob,r.sd);if(sg.L<0.3)continue;
      q.next=null;if(j+1<len){const c=T.closed?(b+1)%n:b+1;if(c<n)q.next=dr82Seg(b,c,ob,dr82Off(r,'off',j+2)||ob,r.sd);}
      f(lit,r,sg,j,q);}}
  const lo=S[0].i,hi=S[S.length-1].i,peo=[];
  for(const it of D.items||[]){const k=S.findIndex((c,m)=>m<S.length-1&&c.i===it.i);if(k<0)continue;dr82Item(lit,it,peo,q);}
  if(peo.length)r3dAddPeople(peo);lit.e[3]=e3;}
/* ---------- предметы: оси +x — к дороге, z — вдоль неё ---------- */
const DR82_IT={};
const dr82B=(m,x0,y0,z0,x1,y1,z1,c,mat)=>pBox(m,(x0+x1)/2,y0,(z0+z1)/2,(x1-x0)/2,y1-y0,(z1-z0)/2,c,mat);
const dr82R=(m,a,b,w,c,mat)=>m.rod(a,b,w,hex2rgb(c),mat===undefined?MID.matte:mat);
// пост маршалов: до 1930 — человек с флагом у столба; 1930–59 — мешки с песком и доска флагов; 1960–71 — навес; 1972–89 — будка с отбойником и огнетушителями; с 1990 — навес из профиля и световое табло
DR82_IT.post=(m,e,L)=>{if(e===0){dr82R(m,[0,0,0.5],[0,1.1,0.5],0.07,'#6b5236',MID.wood);return;}
  const rack=(x,z)=>{dr82B(m,x-0.04,0.5,z-0.6,x+0.04,1.25,z+0.6,'#cfc7b2',MID.wood);['#f2c534','#b8322a','#1f3f7a','#f1ece0','#2b7a4a'].forEach((c,k)=>{dr82B(m,x+0.05,0.55,z-0.52+k*0.22,x+0.07,1.12,z-0.36+k*0.22,c,MID.cloth);});dr82R(m,[x,0,z-0.55],[x,0.55,z-0.55],0.06,'#6b5236',MID.wood);dr82R(m,[x,0,z+0.55],[x,0.55,z+0.55],0.06,'#6b5236',MID.wood);};
  const ext=(x,z)=>{pits81CylMB(m,x,0,z,0.1,0.55,'#b8322a');};
  if(e===1){for(let t=0;t<3;t++)for(let k=0;k<5;k++)dr82B(m,0.5+t*0.04,t*0.22,-1.5+k*0.6+(t%2)*0.2,0.9+t*0.04,t*0.22+0.2,-0.95+k*0.6+(t%2)*0.2,['#b09a70','#a48e66','#bba67e'][(k+t)%3],MID.cloth);rack(-0.2,0.9);ext(0.1,-1);return;}
  if(e===2){dr82B(m,0.55,0,-1.5,0.7,0.95,1.5,'#d8d2c0',MID.wood);[[-1,-1.4],[-1,1.4],[0.6,-1.4],[0.6,1.4]].forEach(([x,z])=>dr82R(m,[x,0,z],[x,2.3,z],0.07,'#4a4c52'));dr82B(m,-1.2,2.3,-1.7,0.95,2.36,1.7,'#b8322a',MID.paint);rack(-0.9,0);ext(0.2,-1.1);ext(0.2,-0.85);return;}
  const mod=e===4,c=mod?'#d9641e':'#d8d2c0';dr82B(m,0.5,0,-1.7,0.7,1.05,1.7,mod?'#c9ccd0':'#b8b4a8',MID.stone);dr82B(m,-1.3,0,-1.7,-1.2,2.4,1.7,c,MID.paint);dr82B(m,-1.3,0,-1.7,0.1,2.4,-1.6,c,MID.paint);dr82B(m,-1.3,0,1.6,0.1,2.4,1.7,c,MID.paint);dr82B(m,-1.5,2.4,-1.9,0.9,2.5,1.9,mod?'#e6e8e8':'#8c8880',MID.metal);
  dr82B(m,-1.19,1.0,-1.2,-1.17,1.9,1.2,'#f1ece0',MID.paint);rack(-0.9,0);ext(0.2,-1.3);ext(0.2,-1.05);ext(0.2,1.2);
  if(mod){dr82R(m,[0.6,0,2.2],[0.6,2.6,2.2],0.1,'#4a4c52');dr82B(m,0.55,2.1,1.75,0.7,3.0,2.65,'#15161a',MID.paint);dr82B(m,0.7,2.2,1.85,0.72,2.9,2.55,'#f2c534',MID.glow);}
  else{dr82R(m,[0.6,0,2.2],[0.6,3.4,2.2],0.07,'#4a4c52');}};
function pits81CylMB(m,cx,y0,cz,r,h,col,mat){pTrunk(m,cx,y0,cz,cx,y0+h,cz,r,r,col,7,mat===undefined?MID.paint:mat);}
// трибуны длиной 16 м: 0 — дерево под навесом (до 1960), 1 — бетон и трубы без крыши (1960–71), 2 — сборная с цветными рядами (1972–89), 3 — под козырьком (с 1990)
const DR82_ST=[{rows:7,st:0.86,rise:0.42,y0:0.9,roof:1},{rows:10,st:0.82,rise:0.42,y0:1.1},{rows:13,st:0.78,rise:0.45,y0:1.5},{rows:15,st:0.8,rise:0.48,y0:2,roof:2}];
DR82_IT.stand=(m,e,L,v)=>{const Q=DR82_ST[v],D=Q.rows*Q.st,xf=D/2,Hb=Q.y0+Q.rows*Q.rise,wood=v===0,cc=wood?'#8a7a62':v===1?'#b4b0a6':'#c4c2ba',mt=wood?MID.wood:MID.stone,seat=[['#6e5238'],['#8a6a46'],['#1f4f8a','#b8322a','#e9e4d8','#1f4f8a'],['#1f3f7a','#e9e4d8','#b8322a']][v],pp=[];
  m.e[3]=txLay(wood?'planks':'concrete',1);
  for(let k=0;k<Q.rows;k++){const x1=xf-k*Q.st,x0=x1-Q.st,y=Q.y0+k*Q.rise;
    m.poly([[x1,k?y-Q.rise:0,-8],[x1,k?y-Q.rise:0,8],[x1,y,8],[x1,y,-8]],[1,0,0],cMul(hex2rgb(cc),k%2?0.9:0.97),mt);m.poly([[x0,y,-8],[x1,y,-8],[x1,y,8],[x0,y,8]],[0,1,0],hex2rgb(cc),mt);}
  m.e[3]=0;
  for(let k=0;k<Q.rows;k++){const x1=xf-k*Q.st,y=Q.y0+k*Q.rise,c=seat[Math.floor(k/3)%seat.length];
    for(const [a,b] of v>=2?[[-7.8,-2.9],[-2.1,2.1],[2.9,7.8]]:[[-7.8,-0.6],[0.6,7.8]])dr82B(m,x1-Q.st+0.08,y,a,x1-Q.st+0.44,y+0.36,b,c,v>=2?MID.paint:MID.wood);
    for(let z=-7.4;z<7.5;z+=0.6)if(Math.abs(Math.abs(z)-(v>=2?2.5:0))>0.6)pp.push([x1-Q.st+0.26,y+0.02,z]);}
  // бока, спинка, опоры
  const side=[[xf,0]];for(let k=0;k<Q.rows;k++){side.push([xf-k*Q.st,Q.y0+k*Q.rise]);side.push([xf-(k+1)*Q.st,Q.y0+k*Q.rise]);}
  for(const z of [-8,8])for(let k=0;k<Q.rows;k++){const x1=xf-k*Q.st,x0=x1-Q.st,y=Q.y0+k*Q.rise;if(v===1||v===2){if(k%3===0)dr82R(m,[x1-0.1,0,z],[x1-0.1,y,z],0.08,'#7a7e84');if(k%3===0&&k)dr82R(m,[x1-0.1,y,z],[x1-0.1+3*Q.st,0,z],0.05,'#7a7e84');}
    else m.poly([[x0,0,z],[x1,0,z],[x1,y,z],[x0,y,z]],[0,0,Math.sign(z)],cMul(hex2rgb(cc),0.85),mt);}
  if(v===1||v===2)for(let z=-8;z<=8;z+=4){dr82R(m,[-xf,0,z],[-xf,Hb+1,z],0.1,'#7a7e84');dr82R(m,[-xf,0,z],[xf-1,Q.y0*0.8,z],0.06,'#7a7e84');}
  dr82B(m,-xf-0.12,wood||v===3?0:Hb-1.2,-8,-xf,Hb+1.1,8,wood?'#7a6a55':v===2?'#1f4f8a':'#d0cec6',wood?MID.wood:MID.paint);
  // перила спереди и лестницы
  for(const y of [0.5,1.0])dr82R(m,[xf-0.05,Q.y0+y,-8],[xf-0.05,Q.y0+y,8],0.05,'#e9e4d8');for(let z=-8;z<=8;z+=2)dr82R(m,[xf-0.05,Q.y0,z],[xf-0.05,Q.y0+1,z],0.05,'#e9e4d8');
  if(Q.roof===1){for(let z=-7.7;z<=7.8;z+=3.85){dr82R(m,[xf-0.2,Q.y0,z],[xf-0.2,Hb+1.9,z],0.13,'#efe8da',MID.wood);dr82R(m,[-xf,Hb+1,z],[-xf,Hb+2.7,z],0.13,'#efe8da',MID.wood);}
    m.e[3]=txLay('metal_roof',1);m.poly([[xf+0.7,Hb+1.9,-8.4],[xf+0.7,Hb+1.9,8.4],[-xf-0.4,Hb+2.8,8.4],[-xf-0.4,Hb+2.8,-8.4]],[0.12,1,0],hex2rgb('#8d3a2e'),MID.roof);m.poly([[xf+0.7,Hb+1.86,-8.4],[xf+0.7,Hb+1.86,8.4],[-xf-0.4,Hb+2.76,8.4],[-xf-0.4,Hb+2.76,-8.4]],[-0.1,-1,0],[120,104,84],MID.wood);m.e[3]=0;
    dr82B(m,xf+0.66,Hb+1.5,-8.4,xf+0.72,Hb+1.95,8.4,'#efe8da',MID.wood);}
  if(Q.roof===2){for(let z=-7.5;z<=7.6;z+=5){dr82R(m,[-xf-0.3,0,z],[-xf-0.3,Hb+4.6,z],0.3,'#e6e8e8');dr82R(m,[-xf-0.3,Hb+4.6,z],[xf-1,Hb+3.6,z],0.2,'#e6e8e8');dr82R(m,[-xf-0.3,Hb+2.2,z],[0,Hb+3.9,z],0.12,'#e6e8e8');}
    m.poly([[xf-0.6,Hb+3.7,-8.2],[xf-0.6,Hb+3.7,8.2],[-xf-0.8,Hb+4.8,8.2],[-xf-0.8,Hb+4.8,-8.2]],[0.12,1,0],[226,228,228],MID.matte);m.poly([[xf-0.6,Hb+3.62,-8.2],[xf-0.6,Hb+3.62,8.2],[-xf-0.8,Hb+4.72,8.2],[-xf-0.8,Hb+4.72,-8.2]],[-0.12,-1,0],[176,180,182],MID.matte);dr82B(m,xf-0.68,Hb+3.5,-8.2,xf-0.58,Hb+4.0,8.2,'#1f3f7a',MID.paint);}
  m.people=pp;m.adAt=v?{x:xf+0.02,y0:0.12,y1:Math.min(Q.y0-0.1,1.1),z:7.7}:null;};
DR82_IT.score=(m,e)=>{const H=e<2?4.6:e<4?7:6.4,w=e<2?2.2:3.4;for(const z of [-w+0.3,w-0.3]){dr82R(m,[-0.2,0,z],[-0.2,H,z],0.16,e<2?'#6b5236':'#5a5e64',e<2?MID.wood:MID.metal);if(e<2)dr82R(m,[-1.4,0,z],[-0.2,H*0.7,z],0.1,'#6b5236',MID.wood);}
  dr82B(m,-0.1,H-(e<2?2.6:3.6),-w,0.1,H,w,e<2?'#efe8da':'#15161a',MID.paint);
  const X=0.112,y1=H-0.55,rn=e<2?5:7,rh=((e<2?2.6:3.6)-0.7)/rn;
  if(e<2){for(let k=0;k<rn;k++)for(let q=0;q<3;q++)dr82B(m,0.1,y1-(k+1)*rh+0.06,-w+0.25+q*w*0.64,X+0.01,y1-k*rh-0.04,-w+0.25+q*w*0.64+w*0.55,'#1d2420',MID.paint);}
  else for(let k=0;k<rn;k++){const y=y1-(k+0.5)*rh,c=e<4?'#f0c330':'#ff9a2e';[[-w+0.3,0.5],[-w+1.1,1.6],[w-1.9,1.5]].forEach(([z,l],q)=>{const nn=Math.round(l/0.2);for(let d=0;d<nn;d++)if((k*7+q*5+d*3)%5)dr82B(m,0.1,y-rh*0.28,z+d*0.2,X,y+rh*0.28,z+d*0.2+0.13,c,MID.glow);});}};
DR82_IT.tv=(m,e)=>{const H=e<3?5:7.5,s=1.1;for(const [x,z] of [[-s,-s],[-s,s],[s,-s],[s,s]])dr82R(m,[x,0,z],[x*0.85,H,z*0.85],0.07,'#7a7e84');for(let y=0;y<H-0.5;y+=1.8)for(const [a,b] of [[[-s,-s],[s,-s]],[[s,-s],[s,s]],[[s,s],[-s,s]],[[-s,s],[-s,-s]]]){const k=1-0.15*y/H,k2=1-0.15*Math.min(H,y+1.8)/H;dr82R(m,[a[0]*k,y,a[1]*k],[b[0]*k2,Math.min(H,y+1.8),b[1]*k2],0.045,'#7a7e84');}
  dr82B(m,-1.2,H,-1.2,1.2,H+0.08,1.2,'#8a7a62',MID.wood);for(const y of [0.5,1])for(const [a,b] of [[[-1.15,-1.15],[1.15,-1.15]],[[1.15,-1.15],[1.15,1.15]],[[1.15,1.15],[-1.15,1.15]],[[-1.15,1.15],[-1.15,-1.15]]])dr82R(m,[a[0],H+y,a[1]],[b[0],H+y,b[1]],0.04,'#7a7e84');
  dr82R(m,[0.4,H,0],[0.4,H+1.2,0],0.08,'#2a2a2e');dr82B(m,0.1,H+1.2,-0.16,0.75,H+1.55,0.16,e<3?'#8c9096':'#2a2a2e',MID.paint);dr82R(m,[0.75,H+1.38,0],[1.0,H+1.38,0],0.16,'#15161a');if(e>=3){dr82B(m,-1.25,H+2.3,-1.25,1.25,H+2.36,1.25,'#e9e4d8',MID.cloth);for(const [x,z] of [[-1.15,-1.15],[-1.15,1.15],[1.15,-1.15],[1.15,1.15]])dr82R(m,[x,H,z],[x,H+2.3,z],0.04,'#7a7e84');}
  m.people=[[-0.2,H+0.08,0.05]];};
DR82_IT.med=(m,e)=>{const cross=(x,y,z,s,ax)=>{const c='#b8322a';if(ax==='x'){dr82B(m,x,y-s/6,z-s/2,x+0.02,y+s/6,z+s/2,c,MID.paint);dr82B(m,x,y-s/2,z-s/6,x+0.025,y+s/2,z+s/6,c,MID.paint);}else{dr82B(m,x-s/2,y-s/6,z,x+s/2,y+s/6,z+0.02,c,MID.paint);dr82B(m,x-s/6,y-s/2,z,x+s/6,y+s/2,z+0.025,c,MID.paint);}};
  if(e<3){dr82B(m,-1.8,0,-3.6,0.8,1.8,-0.4,'#e6dfca',MID.cloth);const c=hex2rgb('#efe8d6');m.poly([[1,1.8,-3.7],[1,1.8,-0.3],[-0.5,2.8,-0.3],[-0.5,2.8,-3.7]],[0.5,1,0],c,MID.cloth);m.poly([[-2,1.8,-3.7],[-2,1.8,-0.3],[-0.5,2.8,-0.3],[-0.5,2.8,-3.7]],[-0.5,1,0],c,MID.cloth);for(const z of [-3.7,-0.3])m.poly([[1,1.8,z],[-2,1.8,z],[-0.5,2.8,z]],[0,0,z<-2?-1:1],cMul(c,0.9),MID.cloth);cross(0.81,1.1,-2,0.9,'x');}
  else{dr82B(m,-2.2,0.3,-4.2,0.6,3,0,'#e9e9e6',MID.paint);dr82B(m,0.6,0.3,-1.3,0.63,2.3,-0.5,'#5a6a78',MID.paint);cross(0.61,1.9,-2.8,1.1,'x');}
  // машина скорой помощи: простой фургон своего времени
  const old=e<2;dr82B(m,-0.9,0.45,1.0,0.9,old?2.0:2.15,4.0,'#f1efe8',MID.paint);dr82B(m,-0.85,0.45,4.0,0.85,1.15,old?5.4:5.0,'#f1efe8',MID.paint);m.poly([[-0.8,1.15,old?4.3:4.8],[0.8,1.15,old?4.3:4.8],[0.75,old?1.85:2.0,4.02],[-0.75,old?1.85:2.0,4.02]],[0,0.5,1],[86,104,118],MID.glass);
  dr82B(m,0.9,1.3,1.6,0.915,1.75,2.4,'#56687a',MID.glass);dr82B(m,-0.93,1.0,1.0,0.93,1.12,4.0,'#b8322a',MID.paint);cross(0.9,1.55,3.1,0.55,'x');if(!old)dr82B(m,-0.3,2.15,3.4,0.3,2.32,3.65,'#2a5cc0',MID.glow);
  for(const x of [-0.82,0.82])for(const z of [1.75,old?4.7:4.35]){const R=0.38,P=[];for(let k=0;k<10;k++){const a=k/10*6.2832;P.push([x+Math.sign(x)*0.12,0.38+Math.sin(a)*R,z+Math.cos(a)*R]);}m.poly(P,[Math.sign(x),0,0],[26,26,26],MID.tyre);m.poly(P.map(p=>[p[0]+Math.sign(x)*0.005,0.38+(p[1]-0.38)*0.5,z+(p[2]-z)*0.5]),[Math.sign(x),0,0],[170,170,168],MID.metal);}};
DR82_IT.podium=(m,e)=>{const c=e<3?'#8a6a46':'#1f3f7a',mt=e<3?MID.wood:MID.paint;dr82B(m,-1.6,0,-3,1.4,0.9,3,e<3?'#a98a5c':'#e9e4d8',mt);dr82B(m,-0.8,0.9,-0.7,0.4,1.7,0.7,c,mt);dr82B(m,-0.8,0.9,-2.2,0.4,1.4,-0.75,c,mt);dr82B(m,-0.8,0.9,0.75,0.4,1.2,2.2,c,mt);
  if(e>=1){for(const z of [-3,3])dr82R(m,[-1.5,0,z],[-1.5,4,z],0.12,'#5a5e64');dr82B(m,-1.6,2.2,-3,-1.5,4,3,'#f1ece0',MID.cloth);}
  m.label={x:-1.48,y0:2.4,y1:3.8,z:2.8};m.people=[[-0.2,1.7,0],[-0.2,1.4,-1.5],[-0.2,1.2,1.5]];};
DR82_IT.heli=(m)=>{const c=[118,118,120],P=[],N=20;for(let k=0;k<N;k++){const a=k/N*6.2832;P.push([Math.cos(a)*7,0.06,Math.sin(a)*7]);}m.poly(P,[0,1,0],c,MID.stone);for(let k=0;k<N;k++){const a=k/N*6.2832,b=(k+1)/N*6.2832,q=(t,r)=>[Math.cos(t)*r,0.075,Math.sin(t)*r];m.poly([q(a,5.6),q(b,5.6),q(b,6),q(a,6)],[0,1,0],[236,232,222],MID.paint);}
  for(const [a,b,x,y] of [[-1.5,-1.0,-2.2,2.2],[1.0,1.5,-2.2,2.2],[-1,1,-0.3,0.3]])m.poly([[x,0.08,a],[x,0.08,b],[y,0.08,b],[y,0.08,a]],[0,1,0],[236,232,222],MID.paint);dr82R(m,[7,0,7],[7,4,7],0.08,'#7a7e84');m.poly([[7,3.9,7],[7,3.4,7],[7,3.55,8.6],[7,3.75,8.6]],[1,0,0],hex2rgb('#d9641e'),MID.cloth);m.poly([[7,3.9,7],[7,3.4,7],[7,3.55,8.6],[7,3.75,8.6]],[-1,0,0],hex2rgb('#d9641e'),MID.cloth);};
DR82_IT.crane=(m)=>{dr82B(m,-1.1,0.5,-2.2,1.1,1.2,2.0,'#d9a01e',MID.paint);dr82B(m,-0.9,1.2,0.2,0.9,2.5,1.7,'#d9a01e',MID.paint);dr82B(m,-0.92,1.6,0.4,0.92,2.35,1.5,'#46586a',MID.glass);dr82R(m,[0,1.9,-1.4],[0.3,4.6,3.6],0.3,'#c8901a',MID.paint);dr82R(m,[0.3,4.6,3.6],[0.3,2.6,3.6],0.05,'#2a2a2e');dr82B(m,0.2,2.4,3.5,0.4,2.6,3.7,'#2a2a2e',MID.metal);
  for(const x of [-1.15,1.15])for(const z of [-1.5,1.4]){const P=[];for(let k=0;k<10;k++){const a=k/10*6.2832;P.push([x+Math.sign(x)*0.16,0.58+Math.sin(a)*0.58,z+Math.cos(a)*0.58]);}m.poly(P,[Math.sign(x),0,0],[26,26,26],MID.tyre);m.poly(P.map(p=>[p[0]+Math.sign(x)*0.006,0.58+(p[1]-0.58)*0.5,z+(p[2]-z)*0.5]),[Math.sign(x),0,0],[200,150,40],MID.paint);dr82B(m,x-0.15,0.1,z-0.4,x+0.15,1.1,z+0.4,'#1a1a1a',MID.tyre);}};
DR82_IT.tower=(m,e)=>{const n=e<2?3:e<4?4:5,c=e<2?'#d8c9a6':e<4?'#c9c5bb':'#dadcdc',w=e<2?2.2:2.8;for(let k=0;k<n;k++){const y=k*3;dr82B(m,-w,y,-w,w,y+3,w,c,MID.wall);if(k){const gx=w+0.012;dr82B(m,w,y+0.9,-w+0.25,gx,y+2.4,w-0.25,k===n-1?'#6f93ad':'#4a6478',MID.glass);dr82B(m,-w+0.25,y+0.9,w,w-0.25,y+2.4,gx,'#4a6478',MID.glass);dr82B(m,-w+0.25,y+0.9,-gx,w-0.25,y+2.4,-w,'#4a6478',MID.glass);}dr82B(m,-w-0.15,y+2.85,-w-0.15,w+0.15,y+3.05,w+0.15,cMulHex(c,0.85),MID.stone);}
  const H=n*3;dr82B(m,-w-0.7,H,-w-0.7,w+0.7,H+0.2,w+0.7,'#e6e2d6',MID.stone);dr82R(m,[0,H,0],[0,H+3.4,0],0.08,'#3a3a3e');m.poly([[0,H+3.3,0],[0,H+2.6,0],[0,H+2.6,1.2],[0,H+3.3,1.2]],[1,0,0],hex2rgb('#b8322a'),MID.cloth);m.poly([[0,H+3.3,0],[0,H+2.6,0],[0,H+2.6,1.2],[0,H+3.3,1.2]],[-1,0,0],hex2rgb('#b8322a'),MID.cloth);};
const cMulHex=(h,k)=>{const c=cMul(hex2rgb(h),k);return '#'+c.slice(0,3).map(v=>Math.max(0,Math.min(255,Math.round(v))).toString(16).padStart(2,'0')).join('');};
// щит с рекламой на опорах, 8 м
DR82_IT.board=(m,e)=>{const c=e<3?'#6b5236':'#7a7e84',mt=e<3?MID.wood:MID.matte;for(const z of [-3.6,-1.2,1.2,3.6]){dr82R(m,[-0.05,0,z],[-0.05,3.6,z],0.12,c,mt);dr82R(m,[-1.5,0,z],[-0.05,2.6,z],0.08,c,mt);}dr82B(m,-0.03,1.2,-4,0.05,3.7,4,'#e6dfca',MID.paint);m.adAt={x:0.065,y0:1.28,y1:3.62,z:3.9,n:1};};
DR82_IT.marker=(m)=>{dr82R(m,[0,0,0],[0,0.6,0],0.06,'#5a5e64');dr82B(m,0.03,0.5,-0.45,0.07,1.35,0.45,'#f1ece0',MID.paint);m.label={x:0.08,y0:0.55,y1:1.3,z:0.4};};
function dr82StandV(y){return y<1960?0:y<1972?1:y<1990?2:3;}
function dr82Item(mb,it,peo,q){const T=R3.T,i=it.i,off=it.off||0,side=off>0?1:-1,t=T.T[i],ry=Math.atan2(t[0],t[1]),e=dr82Era(q.y);
  if(it.k==='lights'){dr82Lights(mb,i,e,peo,it.off,it.gap);return;}if(it.k==='bridge'){dr82Bridge(mb,i,it,e);return;}
  const f=DR82_IT[it.k];if(!f)return;const v=it.k==='stand'?(it.v!==undefined?it.v:dr82StandV(q.y)):it.k==='sc'?dr82ScV(it,q.y,side):it.v||0,P=proto('dr82|'+it.k+'|'+(it.k==='stand'||it.k==='sc'?v:e),m=>f(m,e,null,v));
  // трибуна и башня стоят на своём основании: по самой низкой точке земли под ними
  const hw=it.k==='stand'?6:0;let y=groundAt(i,off);const face=side>0?ry:ry+Math.PI;if(hw){const a=groundAt(i,off-side*hw),b=groundAt(i,off+side*hw);y=Math.max(y,a);if(b<y-0.3||true){const o=side*(Math.abs(off)),p=dr82P(i,o,0,0);const lo=Math.min(a,b,y);if(y-lo>0.15)pBox(mb,p[0],lo-0.4,p[2],DR82_ST[v].rows*DR82_ST[v].st/2,y-lo+0.42,8,'#a8a49a',MID.stone,face);}}
  // лицом к дороге: ось +x модели — к полотну
  const X=X3(face,1,[T.pts[i][0]+T.N[i][0]*off,y,T.pts[i][2]+T.N[i][1]*off]);mb.add(P,X);const nw=(a)=>r3dXf({r:X.r,s:1,t:[0,0,0]},a),rnd=mulberry32(hashStr('dr82'+it.k+i+off));
  if(P.people&&R3.atlas&&R3.atlas.crowd.length){const full=it.full!==undefined?it.full:0.42;P.people.forEach(p=>{if(it.k==='stand'&&rnd()>full)return;const w=r3dXf(X,p);peo.push([w[0],w[1]+0.03,w[2],R3.atlas.crowd[Math.floor(rnd()*R3.atlas.crowd.length)],0.95+rnd()*0.1,rnd()<0.25,faceRoad(i,w[0],w[2],rnd)]);});}
  if(it.k==='post'&&R3.atlas&&R3.atlas.marsh.length){const w=r3dXf(X,[e?-0.1:0,0,e?0.4:0]),s=R3.atlas.marsh[0];peo.push([w[0],w[1],w[2],s,1,s.anim,faceRoad(i,w[0],w[2],rnd)]);}
  if(P.adAt){const A=P.adAt;const N=A.n||3;for(let k=0;k<N;k++){const s=A.n?dr82AdBig(it.v||0):dr82AdLabel(i+k*3+1),z0=-A.z+k*A.z*2/N+(A.n?0:0.1),z1=z0+A.z*2/N-(A.n?0:0.2);if(s)r3dSignQuad(s,r3dXf(X,[A.x,A.y0,z0]),r3dXf(X,[A.x,A.y0,z1]),r3dXf(X,[A.x,A.y1,z0]),nw([1,0,0]));}}
  if(P.label){const L=P.label,tx=String(it.txt||P.tx||(it.k==='podium'?'1 · 2 · 3':'100')),s=r3dLabel('dr82t|'+tx,Math.min(384,64+tx.length*22),96,(g,w,h)=>{g.fillStyle='#f1ece0';g.fillRect(0,0,w,h);g.fillStyle='#15161a';let fs=72;const F=()=>{g.font='bold '+fs+'px "Arial Black",Impact,sans-serif';};F();while(g.measureText(tx).width>w*0.92&&fs>14){fs-=2;F();}g.textAlign='center';g.textBaseline='middle';g.fillText(tx,w/2,h*0.54);});
    if(s)r3dSignQuad(s,r3dXf(X,[L.x,L.y0,(L.cz||0)-L.z]),r3dXf(X,[L.x,L.y0,(L.cz||0)+L.z]),r3dXf(X,[L.x,L.y1,(L.cz||0)-L.z]),nw([1,0,0]));}}
// ферма над дорогой: опоры за краем полотна, низ не ниже clear
function dr82Span(mb,i,clear,H,gap,col){const T=R3.T,p=T.pts[i],n=T.N[i],t=T.T[i],W=T.W,pit=sd=>T.pit&&T.pit.sd===sd?Math.max(T.pitX?T.pitX[i]:0,T.pitFlat?T.pitFlat[i]:0):0,o=sd=>sd*(W/2+gap+pit(sd)),y0=p[1]+clear,P=(f,dy,dz)=>{const a=o(1)+(o(-1)-o(1))*f;return [p[0]+n[0]*a+t[0]*dz,y0+dy,p[2]+n[1]*a+t[1]*dz];};
  for(const sd of [1,-1])for(const dz of [-0.5,0.5]){const f=sd>0?0:1,a=P(f,H,dz),g=groundAt(i,o(sd));mb.rod([a[0],g-0.2,a[2]],a,0.2,hex2rgb(col),MID.matte);}
  const w=Math.abs(o(1)-o(-1)),N=Math.max(4,Math.round(w/2.2));for(const dz of [-0.5,0.5])for(const y of [0,H])mb.rod(P(0,y,dz),P(1,y,dz),0.12,hex2rgb(col),MID.matte);
  for(let k=0;k<N;k++)for(const dz of [-0.5,0.5])mb.rod(P(k/N,k%2?0:H,dz),P((k+1)/N,k%2?H:0,dz),0.07,hex2rgb(col),MID.matte);
  return {P,w,t,n};}
function dr82Lights(mb,i,e,peo,at,gap){const T=R3.T;
  // до 1970-х старт дают флагом с помоста у линии
  if(e<3){const sd=at?Math.sign(at):T.pit?-T.pit.sd:1,off=at||sd*(T.W/2+2.2),m=proto('dr82|rostrum|'+e,m=>{dr82B(m,-0.6,0,-0.7,0.6,1.0,0.7,e?'#e9e4d8':'#8a6a46',MID.wood);for(let k=0;k<3;k++)dr82B(m,-0.95-k*0.28,0,-0.45,-0.6-k*0.28,0.75-k*0.25,0.45,'#8a6a46',MID.wood);for(const z of [-0.68,0.68])for(const x of [-0.55,0.55])dr82R(m,[x,1,z],[x,1.95,z],0.05,'#b8322a');for(const z of [-0.68,0.68])dr82R(m,[-0.55,1.95,z],[0.55,1.95,z],0.05,'#b8322a');dr82R(m,[0.55,1.95,-0.68],[0.55,1.95,0.68],0.05,'#b8322a');}),
      t=T.T[i],ry=Math.atan2(t[0],t[1]),X=X3(sd>0?ry:ry+Math.PI,1,dr82P(i,off,0));mb.add(m,X);if(R3.atlas&&R3.atlas.marsh.length){const w=r3dXf(X,[0,1,0]),s=R3.atlas.marsh[0];peo.push([w[0],w[1],w[2],s,1,s.anim,faceRoad(i,w[0],w[2])]);}return;}
  const S=dr82Span(mb,i,5.6,1.1,gap||1.6,e>3?'#e6e8e8':'#5a5e64'),n=[-S.t[0],0,-S.t[1]],N=dr82Y()>=1996?5:2;/* пять красных огней — с 1996 года */
  for(let k=0;k<N;k++){const f=0.5+(k-(N-1)/2)*(1.1/S.w),q=(df,y,dz)=>S.P(f+df/S.w,y,dz);
    mb.poly([q(-0.4,-0.9,-0.62),q(0.4,-0.9,-0.62),q(0.4,0.7,-0.62),q(-0.4,0.7,-0.62)],n,[20,20,22],MID.paint);mb.poly([q(-0.4,-0.9,-0.5),q(0.4,-0.9,-0.5),q(0.4,0.7,-0.5),q(-0.4,0.7,-0.5)],[S.t[0],0,S.t[1]],[20,20,22],MID.paint);
    [[0.35,'#c0281e'],[-0.45,N>2?'#c0281e':'#123a1e']].forEach(([y,c],lk)=>{const R=[];for(let m=0;m<10;m++){const a=m/10*6.2832;R.push(q(Math.cos(a)*0.26,y+Math.sin(a)*0.26,-0.64));}mb.poly(R,n,hex2rgb(c),lk&&N<3?MID.paint:MID.glow);});}}
function dr82Bridge(mb,i,it,e){const S=dr82Span(mb,i,5.4,1.7,it.gap||2.2,e<3?'#6b5a44':'#7a7e84'),W=dr82Words(),tx=it.txt||W[(it.v!==undefined?it.v:1)%4],c=DR82_COL[(it.v||0)%DR82_COL.length];
  const s=r3dLabel('dr82br|'+tx+c[0],512,64,(g,w,h)=>{g.fillStyle=c[0];g.fillRect(0,0,w,h);g.fillStyle=c[1];g.fillRect(0,0,w,4);g.fillRect(0,h-4,w,4);g.textAlign='center';g.textBaseline='middle';let fs=46;const F=()=>{g.font='bold '+fs+'px "Arial Black",Impact,sans-serif';};F();const n=Math.max(1,Math.min(3,Math.floor(w*0.94/(g.measureText(tx).width+30))));while(g.measureText(tx).width>w*0.94&&fs>12){fs-=2;F();}for(let k=0;k<n;k++)g.fillText(tx,w*(k+0.5)/n,h*0.54);});
  const nf=[-S.t[0],0,-S.t[1]],nb=[S.t[0],0,S.t[1]],bk=hex2rgb(c[0]);
  mb.poly([S.P(0,0,-0.56),S.P(1,0,-0.56),S.P(1,1.7,-0.56),S.P(0,1.7,-0.56)],nf,bk,MID.paint);mb.poly([S.P(0,0,0.56),S.P(1,0,0.56),S.P(1,1.7,0.56),S.P(0,1.7,0.56)],nb,bk,MID.paint);mb.poly([S.P(0,1.7,-0.56),S.P(1,1.7,-0.56),S.P(1,1.7,0.56),S.P(0,1.7,0.56)],[0,1,0],cMul(bk,0.8),MID.paint);mb.poly([S.P(0,0,-0.56),S.P(1,0,-0.56),S.P(1,0,0.56),S.P(0,0,0.56)],[0,-1,0],cMul(bk,0.5),MID.paint);
  if(s){r3dSignQuad(s,S.P(0,0.05,-0.6),S.P(1,0.05,-0.6),S.P(0,1.65,-0.6),nf);r3dSignQuad(s,S.P(1,0.05,0.6),S.P(0,0.05,0.6),S.P(1,1.65,0.6),nb);}}
{const f0=r3dChunkExtras;r3dChunkExtras=function(S,lit){const r=f0.apply(this,arguments);try{if(R3.T.dress82)dr82Chunk(S,lit);}catch(e){errQuiet(e);}return r;};}
// трава не растёт в гравии, на асфальте и под заграждением
function dr82Bare(T,i,o){const D=T.dress82,n=T.n;for(const r of D.runs){if(r.sd!==Math.sign(o)||r.k==='line')continue;const len=T.closed?((r.i1-r.i0)%n+n)%n:r.i1-r.i0;let j=i-r.i0;if(T.closed)j=((j%n)+n)%n;if(j<0||j>len)continue;
    const a=Math.abs(o),u=dr82Off(r,'off',j);if(DR82_GND[r.k]&&r.k!=='grass'?a>u-0.35&&a<dr82Off(r,'off2',j)+0.35:Math.abs(a-u)<(r.k==='tyres'?1.3*(r.rows||2)*0.6+0.3:r.k==='curb'?(r.w||0.6)+0.4:0.55))return true;}
  for(const it of D.items||[]){if((it.off||0)*o<=0)continue;let d=Math.abs(it.i-i);if(T.closed)d=Math.min(d,n-d);const rr=it.k==='stand'?8.5:it.k==='heli'?7:it.k==='med'?5:2.4;if(d*T.step<rr&&Math.abs(it.off-o)<rr)return true;}
  return false;}
{const f0=r3dVeg;r3dVeg=function(i0,i1){const V=f0.apply(this,arguments),T=R3.T;if(!V||!T.dress82||!T.dress82.runs)return V;try{const out=[];for(let q=0;q<V.length;q+=12){let bi=i0,bd=1e18;for(let ii=i0-1;ii<=i1;ii++){const i=T.closed?((ii%T.n)+T.n)%T.n:clamp(ii,0,T.n-1),p=T.pts[i],d=(p[0]-V[q])**2+(p[2]-V[q+2])**2;if(d<bd){bd=d;bi=i;}}
      const p=T.pts[bi],nn=T.N[bi],o=(V[q]-p[0])*nn[0]+(V[q+2]-p[2])*nn[1];if(!dr82Bare(T,bi,o))for(let k=0;k<12;k++)out.push(V[q+k]);}return out.length?new Float32Array(out):null;}catch(e){errQuiet(e);return V;}};}
// Проверка и галерея: всё оборудование года подряд на первых километрах трассы (в игре не вызывается)
function dress82Demo(T,y,at){const n=T.n,b0=at||0,W=T.W/2,R=[],I=[],e=dr82Era(y),L=k=>Math.min(n-2,k+b0),add=(k,sd,a,b,off,o)=>R.push(Object.assign({k,sd,i0:L(a),i1:L(b),off},o||{}));
  add('curb',1,2,22,W);add('curb',-1,2,22,W);add('line',1,0,120,W-0.35);add('line',-1,0,120,W-0.35);
  if(e<2){add('bales',1,4,14,W+1.4,{h:2});add('bags',1,15,22,W+1.4);add('rope',-1,2,16,W+4);add('picket',-1,17,40,W+4);add('boards',1,24,36,W+3);}
  else if(e===2){add('rail',1,2,22,W+2.6);add('bales',1,24,34,W+1.8);add('picket',-1,2,16,W+5);add('rail',-1,18,34,W+2.6,{rows:2});add('boards',1,36,48,W+3);add('sand',-1,36,50,W+1,{off2:W+9});}
  else{add('gravel',1,2,22,W+1.6,{off2:W+12});add('tyres',1,2,22,W+12.4,{c:e>3?['#b8322a','#e9e4d8']:undefined,belt:e>3?1:0});add('rail',1,2,22,W+14.6);add('wall',-1,2,30,W+3,{fence:e>3?3:1.6,ads:1});add('catch',1,24,34,W+5,{rows:2});add('rail',1,24,48,W+8,{fence:e>3?2.6:0});add('boards',1,36,48,W+7);add('tyres',-1,32,40,W+3);if(e>3)add('asphalt',-1,32,46,W+0.7,{off2:W+2.8});}
  const it=(k,i,off,o)=>I.push(Object.assign({k,i:L(i),off},o||{}));it('bridge',14,0,{v:1});it('lights',1,0);it('post',10,-(W+6));it('stand',5,W+(e>2?22:12));it('stand',9,W+(e>2?22:12));it('stand',30,-(W+14));it('score',19,W+(e>2?20:9));it('tv',24,-(W+8));it('med',37,-(W+9));it('podium',13,-(W+7));it('tower',44,-(W+12));it('crane',26,W+13);it('heli',52,-(W+16));it('marker',21,-(W+2),{txt:'100'});
  T.dress82={y,runs:R,items:I};return T.dress82;}
