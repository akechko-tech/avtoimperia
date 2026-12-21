/* ================= 0.81 · трассы, 81.Т23: ПИТ-ЛЕЙН В 3D =================
   Дорожка пит-лейна по схеме трассы (41w3-pitlane81.js): покрытие от съезда до выезда, белая линия у края, прерывистая линия
   между быстрой и рабочей полосой, бокс каждой команды — белые поперечные линии и полоса цвета команды на рабочей полосе,
   стенка между трассой и пит-лейном (бетон, с 1965 года — с белым верхом). Стоянка у обочины (ранние годы) — прежняя полоса
   у края дороги (49-race3d.js) и разметка боксов на ней. */
function pl3Y81(i,off){return groundAt(i,off)+0.045;}
function pl3P81(i,off,dy){const T=R3.T,p=T.pts[i],nn=T.N[i];return [p[0]+nn[0]*off,pl3Y81(i,off)+(dy||0),p[2]+nn[1]*off];}
function pl3S81(T,i){let s=i*T.step;if(s>T.len/2)s-=T.len;return s;}
function pl3Col81(c){try{const h=typeof c==='string'&&/^#/.test(c)?c:(typeof PAINTS!=='undefined'&&(PAINTS.find(p=>p.id===c)||{}).hex)||'#c8c4b8';return hex2rgb(h);}catch(_){return [200,196,184];}}
function pl3Chunk81(S,lit){const T=R3.T,P=T.pl;if(!P)return;const W=T.W,sd=P.sd,n=T.n;
  const inPl=i=>{const s=pl3S81(T,i);return s>=P.s0-T.step&&s<=P.s1+T.step;};
  const e3=lit.e[3];
  for(let q=0;q<S.length-1;q++){const A=S[q],B=S[q+1];if(!inPl(A.i)&&!inPl(B.i))continue;const sa=pl3S81(T,A.i),sb=sa+T.step;if(sb<P.s0||sa>P.s1)continue;
    const clampS=s=>clamp(s,P.s0,P.s1);
    if(P.form==='lane'){
      // покрытие обеих полос
      const edges=(i,s)=>{const d=plD81(P,clampS(s)),lo=Math.max(W/2-0.05,d-P.lw),hi=Math.max(lo+0.05,d+P.lw),m=clamp(d,lo,hi);return [lo,(lo+m)/2,m,(m+hi)/2,hi];};/* 0.82: у выезда ось дорожки уже на полотне — лента не заходит на трассу (в Монце лежала до осевой) */
      const ra=edges(A.i,sa).map(o=>pl3P81(A.i,sd*o)),rb=edges(B.i,sb).map(o=>pl3P81(B.i,sd*o));
      lit.e[3]=txLay(T.rc.y>=1950?'concrete':'cobble',0);mbGrid(lit,[ra,rb],null,T.rc.y>=1960?[92,92,96]:[150,147,140],MID.stone);lit.e[3]=0;
      // белая линия по внешнему краю и прерывистая между полосами
      const ln=(oa,ob,w,col)=>mbGrid(lit,[[pl3P81(A.i,sd*oa,0.012),pl3P81(A.i,sd*(oa+w),0.012)],[pl3P81(B.i,sd*ob,0.012),pl3P81(B.i,sd*(ob+w),0.012)]],null,col,MID.matte);
      const da=plD81(P,clampS(sa)),db=plD81(P,clampS(sb));
      if(da+P.lw>W/2+0.3&&db+P.lw>W/2+0.3)      ln(da+P.lw-0.25,db+P.lw-0.25,0.12,[236,232,222]);
      if(sa>P.sIn&&sb<P.sOut0&&(Math.floor(sa/4)%2===0))ln(da-0.06,db-0.06,0.12,[236,232,222]);
      // стенка: бетон высотой ~1 м (на прямой боксов), с 1965 года верх белый
      const wa=T.plWall[A.i],wb=T.plWall[B.i];
      if(wa>0&&wb>0){const H=T.rc.y>=1975?1.1:0.9,row=(i,w)=>{const p=T.pts[i],nn=T.N[i],y=groundAt(i,sd*w);return [[p[0]+nn[0]*sd*w,y-0.1,p[2]+nn[1]*sd*w],[p[0]+nn[0]*sd*w,y+H,p[2]+nn[1]*sd*w],[p[0]+nn[0]*sd*(w+0.45),y+H,p[2]+nn[1]*sd*(w+0.45)],[p[0]+nn[0]*sd*(w+0.45),y-0.1,p[2]+nn[1]*sd*(w+0.45)]];};
        lit.e[3]=txLay('concrete',0);mbGrid(lit,[row(A.i,wa),row(B.i,wb)],null,T.rc.y>=1965?[214,212,206]:[176,172,164],MID.stone);lit.e[3]=0;}}}
  // боксы команд: поперечные линии и полоса цвета команды на рабочей полосе (у обочины — на полосе стоянки)
  if(!R||!R.cars||!R.cars.length)return;let A;try{A=plAlloc81(T);}catch(_){return;}const sl=P.slotUse||P.slot;
  const i0=S[0].i,i1=S[S.length-1].i,col={};for(const c of R.cars){const k=plTeam81(c);if(!col[k])col[k]=pl3Col81(c.color);}
  for(const k in A){const b=A[k],s=b.s;for(const [s0,s1,c,dy] of [[s-sl/2,s-sl/2+0.14,[236,232,222],0.014],[s+sl/2-0.14,s+sl/2,[236,232,222],0.014],[s-sl/2+0.6,s+sl/2-0.6,cMix(col[k]||[200,196,184],[96,96,100],0.55),0.01]]){
      const ka=Math.floor(s0/T.step),kb=Math.floor(s1/T.step);if(((ka%n)+n)%n<i0-1||((ka%n)+n)%n>i1+1)continue;
      const pt=(ss,lat)=>{const f=ss/T.step,j0=((Math.floor(f)%n)+n)%n,j1=(j0+1)%n,t=f-Math.floor(f),pa=T.pts[j0],pb=T.pts[j1],na=T.N[j0],nb=T.N[j1],o=sd*lat;
        const x=pa[0]+(pb[0]-pa[0])*t+(na[0]+(nb[0]-na[0])*t)*o,z=pa[2]+(pb[2]-pa[2])*t+(na[1]+(nb[1]-na[1])*t)*o,y=(pl3Y81(j0,o)*(1-t)+pl3Y81(j1,o)*t)+dy;return [x,y,z];};
      const w0=P.form==='lane'?plD81(P,s)+0.1:W/2+PLN81.road/2+0.1,w1=P.form==='lane'?plD81(P,s)+P.lw-0.35:W/2+PLN81.road-0.2;
      mbGrid(lit,[[pt(s0,w0),pt(s0,w1)],[pt(s1,w0),pt(s1,w1)]],null,c,MID.matte);}}
  lit.e[3]=e3;}
{const f0=r3dChunkExtras;r3dChunkExtras=function(S,lit){const r=f0.apply(this,arguments);try{pl3Chunk81(S,lit);}catch(e){errQuiet(e);}return r;};}
// прежняя полоса у края дороги (0.80) — только у стоянки у обочины; у пит-лейна за стенкой дорожку рисует pl3Chunk81
{const f0=r3dChunk;r3dChunk=function(k){const T=R3&&R3.T;if(!T||!T.pl||T.pl.form!=='lane')return f0.apply(this,arguments);const X=T.pitX;T.pitX=null;try{return f0.apply(this,arguments);}finally{T.pitX=X;}};}
