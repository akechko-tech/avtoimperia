/* ================= 0.82 · 82.28 п. 6: МАШИНА БЕЗОПАСНОСТИ, ПЕЙС-КАР, МЕДИЦИНСКАЯ МАШИНА (заказ «живого заезда») =================
   Предмет {k:'sc', i, off, v?} в T.dress82.items. Машина — обычная модель игры своего года (carModel, простой уровень), без имён марок:
     pace — пейс-кар овала: открытая машина года, с 1970-х — купе, на корме два флажка; надпись PACE CAR;
     sc   — машина безопасности Гран-при и гонок на выносливость: белое купе, позже седан; маяк, с конца 1970-х — световая балка; SAFETY CAR;
     med  — медицинская машина: белая, красный пояс, синий маяк; MEDICAL.
   Когда и где ставить (Гран-при — с 1973 года от случая к случаю, постоянно — с 1993-го; Индианаполис — всегда), решает «живой заезд». */
function dr82ScV(it,y,side){const T=R3.T,D=T.dress82||{},rc=T.rc||{},k=it.v==='med'||it.v==='pace'||it.v==='sc'?it.v:it.v===1?'med':D.kind==='oval'||rc.c==='us'?'pace':'sc';return k+'|'+(Math.floor(y/4)*4+2)+'|'+(side>0?1:-1);}
function dr82ScSpec(k,y){const S={y,num:0,mech:false,crew:1,hp:120,cc:k==='pace'?'us':'it'};
  if(k==='pace')return Object.assign(S,y<1930?{style:'tourer',b:'b3',color:'#efe6cf'}:y<1946?{style:'sport',b:'b10',color:'#efe6cf'}:y<1970?{style:'sport',b:'b35',color:y<1958?'#e8e2d0':'#b3262b'}:y<1992?{style:'sport',b:'b71',color:y<1982?'#e07a1c':'#e9e6dc'}:{style:'sport',b:'b80',color:'#b3262b'});
  if(k==='med')return Object.assign(S,y<1946?{style:'sedan',b:'b5',color:'#efece2'}:y<1960?{style:'sedan',b:'b32',color:'#efece2'}:y<1982?{style:'sedan',b:'b70',color:'#efece2'}:{style:'sedan',b:'b78',color:'#efece2'});
  return Object.assign(S,y<1946?{style:'sport',b:'b10',color:'#efe6cf'}:y<1966?{style:'sport',b:'b35',color:'#efe6cf'}:y<1992?{style:'sport',b:'b71',color:'#efece2'}:{style:'sedan',b:'b78',color:'#c9ccd0'});}
DR82_IT.sc=(m,e,L,v)=>{const a=String(v).split('|'),k=a[0],y=+a[1],sd=+a[2],S=dr82ScSpec(k,y),M=carModel(Object.assign({key:'sc82|'+k+y,lod:'lo'},S)),tm=new MB();
  mbFromMesh(tm,M,{lift:0.004,step:0.0016,car:true});m.add(tm,X3(sd>0?0:Math.PI,1,[0,0,0]));// нос — по ходу гонки, борт с надписью — к дороге
  let hw=0.6,roof=0,z0=0;M.F.forEach(f=>{if(f.l===3||f.w)return;f.p.forEach(q=>{z0=Math.min(z0,q[2]);if(q[1]>roof)roof=q[1];if(q[1]>0.35&&q[1]<0.85&&Math.abs(q[2])<1.2)hw=Math.max(hw,Math.abs(q[0]));});});
  const Z=z=>z*sd,open=/^(b3|b10|b35|b80)$/.test(S.b),stripe=k==='med'?'#b8322a':k==='sc'?'#d9641e':'#1f3f7a';
  if(!open){const lc=k==='med'?'#2a5cc0':'#f0a020',zc=Z(-0.25);
    if(y<1977){dr82B(m,-0.09,roof-0.01,zc-0.09,0.09,roof+0.03,zc+0.09,'#2a2a2e',MID.metal);dr82B(m,-0.07,roof+0.03,zc-0.07,0.07,roof+0.15,zc+0.07,lc,MID.glow);}
    else{dr82B(m,-0.52,roof-0.01,zc-0.1,0.52,roof+0.03,zc+0.1,'#2a2a2e',MID.metal);for(const [u,w,c] of [[-0.5,-0.14,lc],[0.14,0.5,lc],[-0.12,0.12,k==='med'?'#e9e9e6':'#e9e6dc']])dr82B(m,u,roof+0.03,zc-0.085,w,roof+0.13,zc+0.085,c,c===lc?MID.glow:MID.paint);}}
  if(k==='pace')for(const x of [-0.55,0.55]){const zz=Z(z0+0.12),h=1.75;dr82R(m,[x,0.55,zz],[x,h,zz-0.12*sd],0.022,'#c9ccd0',MID.metal);// клетчатые флажки на корме
    for(let i=0;i<4;i++)for(let j=0;j<3;j++){const p=(u,w)=>[x,h-0.02-w*0.11,zz-sd*(0.12+u*0.11)],c=(i+j)%2?[24,24,26]:[238,236,228];for(const s of [1,-1])m.poly([p(i,j),p(i+1,j),p(i+1,j+1),p(i,j+1)],[s,0,0],c,MID.cloth);}}
  // пояс по борту и надпись на двери — со стороны дороги; пояс — и с другой стороны
  const x=hw+0.012,st=y<1946?0:1;if(st)for(const s of [1,-1])m.poly([[s*x,0.4,Z(-1.0)],[s*x,0.4,Z(0.72)],[s*x,0.47,Z(0.72)],[s*x,0.47,Z(-1.0)]],[s,0,0],hex2rgb(stripe),MID.paint);
  if(y>=1946||k==='pace'){m.label={x:x+0.006,y0:0.5,y1:0.7,z:0.72,cz:Z(-0.15)};m.tx=k==='pace'?'PACE CAR':k==='med'?'MEDICAL':'SAFETY CAR';}};
