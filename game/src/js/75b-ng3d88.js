/* ================= 0.88 (праздник): КОЛПАКИ В ГОНКЕ И НА СНИМКАХ, САЛЮТ НА ФИНИШЕ ПОБЕДЫ, ЗАВОД В СНЕГУ С ЁЛКОЙ =================
   Колпак строится вместе с экипажем — в той же модели машины, отдельной отрисовки нет. */
const NG3D88={c:0};
// колпак: красный конус с заломом вбок и назад, белая опушка, помпон; лежит поверх шлема, кепки или волос, в закрытой машине не пробивает крышу
function ngHat88(M,cx,cy,cz,s,hi,side){const sg=hi?14:6,red='#c4161f',wt='#f4f3ee',C=[cx,cy,cz],d=side||1,m0=M.F.length;
  // тулья: сечения вдоль загнутой оси
  const ax=[[0,.196,-.006,.115],[.004*d,.232,-.014,.108],[.018*d,.262,-.028,.088],[.044*d,.28,-.048,.062],[.078*d,.279,-.072,.04],[.108*d,.258,-.094,.02]],L=hi?ax:[ax[0],ax[2],ax[4]];
  const G=L.map(([x,y,z,r],i)=>{const a=L[Math.max(0,i-1)],b=L[Math.min(L.length-1,i+1)],t=v3n([b[0]-a[0],b[1]-a[1],b[2]-a[2]]),u=v3n(v3x([0,0,1],t)),w=v3x(t,u),row=[];
    for(let k=0;k<sg;k++){const q=k/sg*Math.PI*2,c=Math.cos(q)*r,sn=Math.sin(q)*r*1.06;row.push([cx+(x+u[0]*c+w[0]*sn)*s,cy+(y+u[1]*c+w[1]*sn)*s,cz+(z+u[2]*c+w[2]*sn)*s]);}return row;});
  mGrid(M,G,red,'cloth',{wrap:true,ref:(c,i)=>{const a=L[i],b=L[i+1];return [cx+(a[0]+b[0])/2*s,cy+(a[1]+b[1])/2*s,cz+(a[2]+b[2])/2*s];}});
  // опушка — валик вокруг головы, спереди чуть выше очков
  mLathe(M,[cx,cy,cz-.006*s],'y',hi?[[.112*s,.172*s],[.127*s,.18*s],[.13*s,.196*s],[.125*s,.211*s],[.11*s,.218*s]]:[[.112*s,.172*s],[.13*s,.195*s],[.11*s,.218*s]],sg,wt,'cloth');
  const m=MLOD;if(!hi)MLOD=0;try{mSphere(M,cx+.118*d*s,cy+.243*s,cz-.102*s,.031*s,wt,'cloth');}finally{MLOD=m;}
  return M.F.length-m0;}
function ngCrewHat88(M,x,seatY,z,kit,mech,S,lo,i0){if(!S||(kit&&kit.role==='air')||S.air)return;const B=typeof crewBuild==='function'?crewBuild(S,mech,kit||{}):{th:1,head:1},th=B.th,hs=(B.head||1),hy=seatY+.02+.7*th-.02;
  const n0=M.F.length;ngHat88(M,x,hy,z-(lo?.045:.03),hs,!lo&&MLOD===1,mech?-1:1);NG3D88.c++;if(NG3D88.q)NG3D88.q.push({F:M.F.slice(n0),C:M.F.slice(i0,n0),x,z:z-.03,hy,s:hs});}
// крыша над головой: колпак приминается под неё, а если места нет совсем — его не видно, и он не пробивает крышу
function ngRoof88(M,Q){Q.forEach(q=>{const own=new Set(q.F),crew=new Set(q.C);let yr=1e9;M.F.forEach(f=>{if(own.has(f)||crew.has(f)||f.l===3)return;let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9,ys=0;f.p.forEach(p=>{x0=Math.min(x0,p[0]);x1=Math.max(x1,p[0]);z0=Math.min(z0,p[2]);z1=Math.max(z1,p[2]);ys+=p[1];});ys/=f.p.length;
      if(x1-x0>.02&&z1-z0>.02&&x0<q.x+.1&&x1>q.x-.1&&z0<q.z+.06&&z1>q.z-.16&&ys>q.hy+.15*q.s&&ys<yr)yr=ys;});
    const b=q.hy+.19*q.s,top=q.hy+.345*q.s,lim=yr-.03;if(lim>=top)return;const k=Math.max(0,(lim-b)/(top-b)),seen=new Set();
    if(k<.3){M.F=M.F.filter(f=>!own.has(f));return;}q.F.forEach(f=>f.p.forEach(p=>{if(seen.has(p))return;seen.add(p);if(p[1]>b)p[1]=b+(p[1]-b)*k;}));});}
{const f0=carModel;carModel=function(){if(!ngOn88())return f0.apply(this,arguments);const p=NG3D88.q,Q=NG3D88.q=[];let M;try{M=f0.apply(this,arguments);}finally{NG3D88.q=p;}if(Q.length&&M&&M.F)try{ngRoof88(M,Q);}catch(e){errQuiet(e);}return M;};}
{const f0=mCrew3;mCrew3=function(M,x,seatY,z,kit,mech,S,hand){const i0=M.F.length,r=f0.apply(this,arguments);if(ngOn88())try{ngCrewHat88(M,x,seatY,z,kit,mech,S,false,i0);}catch(e){errQuiet(e);}return r;};}
// простой уровень (вдали) строит экипаж своей облегчённой заменой
if(typeof LO9_FULL!=='undefined'){const f0=LO9_FULL.mCrew3;LO9_FULL.mCrew3=function(M,x,seatY,z,kit,mech,S,hand){const i0=M.F.length,r=f0.apply(this,arguments);if(ngOn88())try{ngCrewHat88(M,x,seatY,z,kit,mech,S,true,i0);}catch(e){errQuiet(e);}return r;};}
// праздник включили или выключили посреди игры — модели машин строятся заново
{const f0=r3dCarMesh;r3dCarMesh=function(spec,near){const on=ngOn88()?1:0;if(R3.ng88!==on){if(R3.ng88!==undefined&&R3.carM)R3.carM.clear();R3.ng88=on;}return f0.apply(this,arguments);};}
{const f0=stuKey;stuKey=function(){return f0.apply(this,arguments)+(ngOn88()?'|ng':'');};}
/* ---------- салют: поверх экрана, нажатиям не мешает; на финише победы и в праздничных итогах ---------- */
const NG88_SAL={el:null,raf:0,n:0};
function ngSaluteStop88(){const S=NG88_SAL;cancelAnimationFrame(S.raf);S.raf=0;if(S.el){S.el.remove();S.el=null;}}
function ngSalute88(sec){if(!ngOn88()||typeof document==='undefined')return false;ngSaluteStop88();NG88_SAL.n++;if(REDUCE)return false;const cv=document.createElement('canvas');cv.className='ng88-sal';cv.setAttribute('aria-hidden','true');document.body.appendChild(cv);NG88_SAL.el=cv;
  const W=cv.width=innerWidth,H=cv.height=innerHeight,g=cv.getContext('2d');if(!g)return false;const P=[],C=['#ff5a4a','#ffd24a','#6be08a','#6ab8ff','#ff8ad8','#fff1c0'],t0=performance.now();let last=t0,next=0,k=0;
  const boom=(x,y)=>{const q=Math.floor(Math.random()*6),c=C[q],c2=C[(q+2)%6],n=54,v=Math.min(W,H)*(.32+Math.random()*.16);for(let i=0;i<n;i++){const a=i/n*6.283+Math.random()*.1,r=i%3?1:.55;P.push({x,y,vx:Math.cos(a)*v*r,vy:Math.sin(a)*v*r,l:1.25+Math.random()*.5,m:1.7,c:i%3?c:c2,r:1.5+Math.random()*1.3});}};
  const loop=now=>{if(NG88_SAL.el!==cv)return;const dt=Math.min(.05,(now-last)/1000),t=(now-t0)/1000;last=now;if(t>=next&&t<sec-1.4){next=t+.34+Math.random()*.22;P.push({up:1,x:W*(.14+((k*.382)%1)*.72),y:H*.8,ty:H*(.14+Math.random()*.24),vy:-H*1.15,vx:0,c:'#ffe9b0',r:1.8,l:2,m:2});k++;}
    g.globalCompositeOperation='destination-out';g.fillStyle='rgba(0,0,0,.2)';g.fillRect(0,0,W,H);g.globalCompositeOperation='lighter';
    for(let i=P.length-1;i>=0;i--){const p=P[i];p.l-=dt;if(p.up){p.y+=p.vy*dt;if(p.y<=p.ty){P.splice(i,1);boom(p.x,p.y);continue;}}else{p.vx*=Math.pow(.18,dt);p.vy=p.vy*Math.pow(.18,dt)+70*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;}if(p.l<=0){P.splice(i,1);continue;}g.globalAlpha=Math.min(1,p.l/p.m*1.7);g.fillStyle=p.c;g.beginPath();g.arc(p.x,p.y,p.r,0,6.2832);g.fill();}
    g.globalAlpha=1;if(t>sec){ngSaluteStop88();return;}NG88_SAL.raf=requestAnimationFrame(loop);};
  NG88_SAL.raf=requestAnimationFrame(loop);return true;}
// своя машина пришла первой (в совместной гонке — первой в своём классе)
function ngWon88(){const me=R&&R.me;if(!me||me.fin===null||me.fin===undefined||me.dnf)return false;return raceOrder().find(c=>(c.cls||'car')===(me.cls||'car'))===me;}
{const f0=raceTick;raceTick=function(){const r=f0.apply(this,arguments);if(R&&!R.demo&&!R.ng88s&&R.mode==='drive'&&R.me&&R.me.fin!==null&&ngOn88()){R.ng88s=1;try{if(ngWon88())ngSalute88(7);}catch(e){errQuiet(e);}}return r;};}
{const f0=celebrate;celebrate=function(big,sub,icon,kind,opt){const r=f0.apply(this,arguments);try{const o=opt||{};if((o.award||icon==='🏁')&&(o.place||1)===1&&!NG88_SAL.el)ngSalute88(4.5);}catch(e){errQuiet(e);}return r;};}
