/* ================= 0.82 · живой заезд, 82.28: ОБОРУДОВАНИЕ ТРАССЫ — ПРОСТОЙ ОБЛИК =================
   Что стоит у трассы, решает 41z4-dress82.js (T.dress82: для каждой стороны o — метры от края до барьера, b — чем стоит, gr — откуда гравий).
   Здесь — как это видно: сплошные ленты вдоль круга (отбойник в 1–3 ряда, шинная стенка, тюки, бетон, бетон с сеткой, дощатая ограда),
   гравий, красно-белые поребрики. Облик пока простой, без надписей и марок; подробный — за сессией «0.82 · 3D» (правит этот файл). */
function dr3P82(i,off,dy){const T=R3.T,p=T.pts[i],nn=T.N[i];return [p[0]+nn[0]*off,groundAt(i,off)+(dy||0),p[2]+nn[1]*off];}
function dr3Bar82(S,mb,Q){const T=R3.T,W=T.W,sd=Q.sd,D=T.dress82,yr=T.rc.y;
  for(let q=0;q<S.length-1;q++){const i=S[q].i,j=S[q+1].i,oa=Q.o[i],ob=Q.o[j],b=Q.b[i];if(!oa||!ob||!b)continue;
    const nA=T.N[i],nB=T.N[j],n=[-sd*(nA[0]+nB[0])/2,0,-sd*(nA[1]+nB[1])/2],up=[0,1,0],A0=dr3P82(i,sd*(W/2+oa)),B0=dr3P82(j,sd*(W/2+ob));
    const at=(t,out,y)=>{const x=A0[0]+(B0[0]-A0[0])*t-n[0]*out,z=A0[2]+(B0[2]-A0[2])*t-n[2]*out;return [x,A0[1]+(B0[1]-A0[1])*t+y,z];};
    // щит от a до b по высоте y0–y1 (out — глубина низа и верха)
    const face=(t0,t1,y0,y1,c,m,o0,o1)=>mb.poly([at(t0,o0||0,y0),at(t1,o0||0,y0),at(t1,o1||0,y1),at(t0,o1||0,y1)],[n[0],0.05,n[2]],c,m),top=(t0,t1,y,w,c,m)=>mb.poly([at(t0,0,y),at(t1,0,y),at(t1,w,y),at(t0,w,y)],up,c,m);
    const k=S[q].iu!==undefined?S[q].iu:i;
    if(b.slice(0,4)==='rail'){const N=+b[4],H=N===1?[0.38]:N===2?[0.16,0.56]:[0.1,0.46,0.82],c=yr>=1990?[222,226,230]:[204,208,212];
      for(const h of H){face(0,1,h,h+0.12,cMul(c,0.74),MID.matte,0.06,0);face(0,1,h+0.12,h+0.2,c,MID.matte,0,0);face(0,1,h+0.2,h+0.31,cMul(c,0.9),MID.matte,0,0.06);}
      face(0,0.035,0,H[H.length-1]+0.33,[120,122,124],MID.matte,-0.02,-0.02);if(D.kind==='city'&&N===3)dr3Net82(at,mb,n,H[H.length-1]+0.35,2.6);}
    else if(b==='tyres'||b==='tyresb'){const h=b==='tyres'?0.92:1.08;for(let t=0;t<2;t++){const s=(k+t)%2?30:38,c=[s,s,s+2];face(t/2,(t+1)/2,0,h*0.5,c,MID.tyre||MID.matte,0,0.02);face(t/2,(t+1)/2,h*0.5,h,cMul(c,1.15),MID.tyre||MID.matte,0.02,0);}
      top(0,1,h,0.85,[44,44,46],MID.tyre||MID.matte);if(b==='tyresb')face(0,1,h*0.36,h*0.72,k%4<2?[226,226,222]:[188,44,36],MID.matte,-0.02,-0.02);
      else if(k%3===0)face(0,0.5,h*0.3,h*0.6,[222,220,212],MID.matte,-0.01,-0.01);}
    else if(b==='straw'){for(let t=0;t<3;t++){const f=0.92+0.16*(((k*3+t)*7)%5)/5,c=[208*f,176*f,98*f],a=t/3+0.012,e=(t+1)/3-0.012;face(a,e,0,0.62,c,MID.cloth,0,0.03);top(a,e,0.62,0.55,cMul(c,1.12),MID.cloth);}}
    else if(b==='wood'){[0.18,0.5,0.82].forEach((h,q2)=>face(0,1,h,h+0.24,q2%2?[206,200,186]:[218,212,198],MID.wood,0,0));face(0,0.03,0,1.1,[120,100,78],MID.wood,0.06,0.06);}
    else{const c=yr>=1975?[206,204,198]:[176,172,164];mb.e[3]=txLay('concrete',1);face(0,1,-0.1,0.98,c,MID.stone,0,0.08);top(0,1,0.98,0.34,cMul(c,1.06),MID.stone);mb.e[3]=0;if(b==='concn')dr3Net82(at,mb,n,0.98,2.7);}}}
// сетка над стеной: столб через точку и тонкие тросы
function dr3Net82(at,mb,n,y0,h){const c=[96,100,104];mb.poly([at(0,0.12,y0),at(0.018,0.12,y0),at(0.018,0.12,y0+h),at(0,0.12,y0+h)],n,c,MID.matte);
  for(let r=1;r<=4;r++){const y=y0+h*r/4;mb.poly([at(0,0.12,y-0.025),at(1,0.12,y-0.025),at(1,0.12,y),at(0,0.12,y)],n,c,MID.matte);}}
// гравий: от обочины до барьера, на земле обочины
function dr3Grav82(S,mb,Q){const T=R3.T,W=T.W,sd=Q.sd;const row=(i)=>{const g=Q.gr[i]||Math.max(1.6,Q.o[i]-0.3),o=Math.max(g+0.1,Q.o[i]-0.05);return [0,1,2,3,4].map(k=>dr3P82(i,sd*(W/2+g+(o-g)*k/4),k===0?0.02:0.07));};
  mb.e[3]=txLay('gravel',1);for(let q=0;q<S.length-1;q++){const i=S[q].i,j=S[q+1].i;if(!(Q.gr[i]||Q.gr[j])||!Q.o[i]||!Q.o[j])continue;
    mbGrid(mb,[row(i),row(j)],null,(r,c)=>{const f=0.94+0.12*vnz((S[q+r].iu||0)*0.7,c*0.9,7);return [172*f,158*f,126*f];},MID.stone);}mb.e[3]=0;}
// поребрик: изнутри поворота, красно-белые бруски по 2 м
function dr3Kerb82(S,mb){const T=R3.T,W=T.W,D=T.dress82;if(D.kind==='oval'||D.era<2||D.kind==='road'&&D.era<4)return;
  for(let q=0;q<S.length-1;q++){const i=S[q].i,j=S[q+1].i,k=T.K[i];if(Math.abs(k)<1/260||T.bridge&&T.bridge[i]||T.town&&T.town[i]&&D.kind!=='city')continue;const sd=k>0?1:-1;if(T.pit&&sd===T.pit.sd&&T.pitX&&T.pitX[i]>0)continue;
    const w0=W/2-0.12,w1=W/2+0.72,pt=(t,o,dy)=>{const a=dr3P82(i,sd*o,dy),b=dr3P82(j,sd*o,dy);return [a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];},u=S[q].iu!==undefined?S[q].iu:i;
    for(let t=0;t<2;t++){const c=(u*2+t)%2?[214,48,40]:[236,234,228];mb.poly([pt(t/2,w0,0.012),pt((t+1)/2,w0,0.012),pt((t+1)/2,w1,0.085),pt(t/2,w1,0.085)],[0,1,0],c,MID.paint);mb.poly([pt(t/2,w1,0.085),pt((t+1)/2,w1,0.085),pt((t+1)/2,w1+0.03,-0.06),pt(t/2,w1+0.03,-0.06)],[T.N[i][0]*sd,0.2,T.N[i][1]*sd],cMul(c,0.8),MID.paint);}}}
{const f0=r3dChunkExtras;r3dChunkExtras=function(S,lit){const r=f0.apply(this,arguments),D=R3.T&&R3.T.dress82;if(D){const e3=lit.e[3];lit.e[3]=0;try{for(const Q of [D.L,D.R]){dr3Grav82(S,lit,Q);dr3Bar82(S,lit,Q);}dr3Kerb82(S,lit);}catch(e){errQuiet(e);}lit.e[3]=e3;}return r;};}
/* ---------- 2D-рисовка: те же барьеры — спрайтами по 12 м; в 3D эти предметы не рисуются (там ленты) ---------- */
Object.assign(SCENERY,{
  rail82:{w:12,h:1.3,draw:(c,r,v)=>{gShadow(c,6,0.25,0.2,0.25);const N=v||1,H=N===1?[0.4]:N===2?[0.2,0.6]:[0.12,0.48,0.84];for(let x=-6;x<=6;x+=2){c.fillStyle='#6c6f72';c.fillRect(x-0.05,-(H[H.length-1]+0.36),0.1,H[H.length-1]+0.36);}
    H.forEach(h=>{c.fillStyle=vgrad(c,-(h+0.31),-h,[[0,'#d6dadd'],[0.45,'#8d9296'],[0.55,'#c4c8cc'],[1,'#7b8084']]);c.fillRect(-6,-(h+0.31),12,0.31);});}},
  tyre82:{w:12,h:1.3,draw:(c,r,v)=>{gShadow(c,6,0.3,0.2,0.3);for(let x=-6;x<6;x+=0.62)for(let k=0;k<4;k++){c.fillStyle=['#232324','#2b2b2d','#1d1d1e'][Math.floor(r()*3)];c.beginPath();c.ellipse(x+0.31,-0.13-k*0.26,0.31,0.13,0,0,7);c.fill();}
    if(v)for(let x=-6;x<6;x+=1.5){c.fillStyle=(Math.round(x/1.5)&1)?'#c0372c':'#eceae2';c.fillRect(x,-0.8,1.5,0.36);}}},
  straw82:{w:12,h:0.9,draw:(c,r)=>{gShadow(c,6,0.25,0.2,0.25);for(let x=-6;x<6;x+=1.2){const f=(r()-0.5)*0.2;rrect(c,x+0.03,-0.66,1.14,0.66,0.08,shade('#cfae62',f));c.strokeStyle='rgba(110,80,30,.5)';c.lineWidth=0.03;for(let k=0;k<4;k++){c.beginPath();c.moveTo(x+0.1,-0.12-k*0.14);c.lineTo(x+1.1,-0.1-k*0.14);c.stroke();}}}},
  conc82:{w:12,h:3.9,draw:(c,r,v)=>{gShadow(c,6,0.3,0.2,0.3);c.fillStyle=vgrad(c,-1,0,[[0,'#dcd9d0'],[0.15,'#c4c1b8'],[1,'#8f8c84']]);c.fillRect(-6,-1,12,1);for(let x=-6;x<=6;x+=4){c.fillStyle='rgba(60,58,54,.4)';c.fillRect(x-0.02,-1,0.04,1);}
    if(v){c.strokeStyle='rgba(90,94,98,.8)';c.lineWidth=0.05;for(let x=-6;x<=6;x+=3){c.beginPath();c.moveTo(x,-1);c.lineTo(x,-3.7);c.stroke();}c.lineWidth=0.02;for(let y=1.4;y<3.7;y+=0.45){c.beginPath();c.moveTo(-6,-y);c.lineTo(6,-y);c.stroke();}}}},
  wood82:{w:12,h:1.3,draw:(c,r)=>{gShadow(c,6,0.25,0.2,0.25);for(let x=-6;x<=6;x+=2){c.fillStyle='#7a664e';c.fillRect(x-0.06,-1.15,0.12,1.15);}[0.2,0.52,0.84].forEach(h=>{c.fillStyle=shade('#d8d2c2',(r()-0.5)*0.1);c.fillRect(-6,-(h+0.24),12,0.24);});}}});
const DR2D82={rail1:['rail82',1],rail2:['rail82',2],rail3:['rail82',3],tyres:['tyre82',0],tyresb:['tyre82',1],straw:['straw82',0],conc:['conc82',0],concn:['conc82',1],wood:['wood82',0]};
{const f0=dress82;dress82=function(T){const r=f0.apply(this,arguments),D=T.dress82;if(D)for(const Q of [D.L,D.R])for(let i=0;i<T.n;i+=3)if(Q.o[i]&&DR2D82[Q.b[i]])T.spr[i].push({t:DR2D82[Q.b[i]][0],v:DR2D82[Q.b[i]][1],off:Q.sd*(T.W/2+Q.o[i]+0.1),k:'s',b82:1});return r;};}
{const f0=r3dItem;r3dItem=function(it){if(it.b82&&/82$/.test(it.t))return;return f0.apply(this,arguments);};}
