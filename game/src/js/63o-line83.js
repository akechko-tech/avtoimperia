/* ================= 0.83: ИДЕАЛЬНАЯ ТРАЕКТОРИЯ НА ДОРОГЕ (ТЗ 83.14) =================
   Слово автора: «Для среднего и ниже уровней в гонке на трассе должна быть показана идеальная траектория цветом (красное — зона торможения,
   жёлтое — без газа, зелёная — газ). Подсветка динамичная, в зависимости от той скорости и авто, которое движется».
   • Линия — та, по которой едут лучшие соперники (pathOf82). Цвет — расчёт хода вперёд: от нынешней скорости этой машины, с её мощностью,
     тормозами, шинами, прижимной силой, водой и уклоном. Быстрее едешь — красное начинается раньше.
   • Знак «ТОРМОЗИ!» слушает тот же расчёт. Красное — со штрихами поперёк, жёлтое — пунктиром: различимо и без цвета.
   • «Юный магнат», «Лёгкая», «Норма» — включена; «Магнат», «Историк» — нет; выключатель — в меню заезда. */
const LN83={q:0.9,bd:0.8,sec:7,minM:80,maxM:420};
function lineOn83(){const v=AU.on.line83;return v===undefined||v===null||v===''?!!(G&&['kids','easy','normal'].includes(G.diff)):!!+v;}
// ход вперёд: по точкам от машины — предел скорости V, цвет C (0 — газ, 1 — без газа, 2 — тормоз)
function lineRun83(c,T){const n=T.n,st=T.step,cl=!!T.closed,P=pathOf82(T,1),RD=road82(T),BK=typeof bank82==='function'?bank82(T):null,w=R.wetK||0,v=Math.max(0,c.vx),gr=c.grip*twAll(c)*(1-clamp((c.dmg||0)-25,0,75)/75*0.12),vt=Math.max(8,c.vtop||30),aK=c.aK82||0,m=Math.max(200,c.m||900);
  const b0=(()=>{const f=c.aF82;c.aF82=1;const r=brakeReal(c,(RD.dry[c.idx]+(RD.wet[c.idx]-RD.dry[c.idx])*w)*gr,0.86);c.aF82=f;return Math.max(1.2,r)*LN83.bd;})();
  const look=Math.min(LN83.maxM,Math.max(LN83.minM,v*LN83.sec)),tail=Math.min(600,v*v/(2*b0)+60),N=Math.min(cl?n-1:n-1-c.idx,Math.ceil((look+tail)/st));if(N<2)return null;
  const Vc=new Float32Array(N+1),Vb=new Float32Array(N+1),C=new Uint8Array(N+1),I=new Int32Array(N+1);
  for(let k=0;k<=N;k++){const i=cl?(c.idx+k)%n:c.idx+k;I[k]=i;const mg=LN83.q*(RD.dry[i]+(RD.wet[i]-RD.dry[i])*w)*gr*GRAV*(BK?BK.F[i]:1),kq=P.A[i]+1e-4-mg*aK*0.8;Vc[k]=kq>1e-6?Math.min(vt,Math.sqrt(mg/kq)):vt;}
  Vb[N]=Vc[N];for(let k=N-1;k>=0;k--)Vb[k]=Math.min(Vc[k],Math.sqrt(Vb[k+1]*Vb[k+1]+2*Math.max(0.8,b0*(1+aK*Vb[k+1]*Vb[k+1])+GRAV*RD.G[I[k]])*st));
  let u=v;for(let k=0;k<N;k++){const g=GRAV*RD.G[I[k]],co=0.55+(c.kd||0.4)*u*u/m+g,nx=Vb[k+1];
    if(u>nx+0.05){const need=(u*u-nx*nx)/(2*st);C[k]=need>co+0.9?2:1;u=Math.max(nx,Math.sqrt(Math.max(0,u*u-2*Math.min(need,Math.max(co,b0+g))*st)));}
    else{const a=Math.min((RD.dry[I[k]])*gr*GRAV*0.5,(c.P||4e4)*0.9/(m*Math.max(4,u)))-(c.kd||0.4)*u*u/m-0.15-g,u2=Math.sqrt(Math.max(4,u*u+2*a*st));if(Vc[k]<vt*0.96&&u2>=nx-0.05&&u>Vc[k]*0.965){C[k]=1;u=Math.min(u,nx);}else{C[k]=0;u=Math.min(u2,nx);}}}
  C[N]=C[N-1];
  // одиночные точки чужого цвета — не мелькать
  for(let k=1;k<N;k++)if(C[k]!==C[k-1]&&C[k]!==C[k+1]&&C[k]<C[k-1])C[k]=C[k-1];
  return {N,I,C,Vb,Vc,P,look,t:R.time,idx:c.idx,v};}
function lineNow83(c){const T=R.trk,o=c.ln83;if(o&&o.idx===c.idx&&R.time-o.t<0.12&&Math.abs(o.v-c.vx)<0.8)return o;return c.ln83=lineRun83(c,T);}
// совет сейчас — с запасом на реакцию
function lineAdvice83(c){const o=lineNow83(c);if(!o)return 0;const k=Math.min(o.N,Math.round(Math.max(0,c.vx)*0.12/R.trk.step));return Math.max(o.C[0],o.C[k]);}
// знак и линия — одно мнение
{const f0=paceNote;paceNote=function(F){const r=f0.apply(this,arguments);try{if(r&&F&&F.player&&R.mode==='drive'){const o=lineNow83(F);if(o){const k=Math.min(o.N,Math.ceil(Math.max(0,F.vx)*0.35/R.trk.step));let red=false,any=false;for(let q=0;q<=k;q++)if(o.C[q]===2)red=true;const z=Math.min(o.N,Math.ceil((r.dist+4)/R.trk.step));let mn=1e9;for(let q=0;q<=Math.min(o.N,z+Math.ceil(60/R.trk.step));q++)mn=Math.min(mn,o.Vc[q]);if(mn>r.vc*1.45)return r;/* линия спрямляет этот изгиб — у знака своё мнение */for(let q=0;q<=z;q++)if(o.C[q])any=true;
      r.lvl=red?'bad':any&&F.vx>r.vc*1.04?'warn':'ok';}}}catch(e){errQuiet(e);}return r;};}
// ---------- полоса ----------
const LN83_COL=[[62,214,96],[250,204,52],[240,58,46]];
function lineMix83(x){const a=Math.floor(clamp(x,0,1.999)),f=clamp(x,0,2)-a;return [0,1,2].map(q=>Math.round(LN83_COL[a][q]+(LN83_COL[a+1][q]-LN83_COL[a][q])*f));}
function lineMesh83(){const S=R3.ln83;if(S)return S;const max=460,mb=new MB();mb.grow(max*4);mb.n=max*4;for(let q=0;q<max;q++){const a=q*4;mb.ix.push(a,a+1,a+2,a,a+2,a+3);}const o={max,mb,mesh:g3Mesh(mb,true),n:0};o.mesh.cnt=0;return R3.ln83=o;}
function lineBuild83(dt){const c=R.me,T=R3.T;if(!c||R.mode!=='drive'||!R3.on||R.film||R.replay||!lineOn83()||c.dnf||c.fin!==null||c.pitRail||R.t<-1){if(R3.ln83)R3.ln83.n=0;return;}
  const o=lineNow83(c),S=lineMesh83(),mb=S.mb,st=T.step,n=T.n;if(!o){S.n=0;return;}const K=T.lc83||(T.lc83={c:new Float32Array(n),t:new Float32Array(n).fill(-9)}),v=Math.max(0,c.vx);
  const len=Math.min(o.look,(o.N-2)*st),off=(c.segT||0)*st,snow=/snow|salt|beach|sand/.test(T.cfg.terr),soft=snow||/dirt|mud|mount|macadam/.test(T.cfg.terr);let q=0,prev=null,s=2.6;
  const pit=c.pitCall&&T.pit&&T.pl?((T.pl.sIn!==undefined?T.pl.sIn:0)):null,sd=T.pit&&T.pit.sd||1,here=T.closed?(((c.prog%T.len)+T.len)%T.len):c.prog,bl=Math.max(14,v*1.3),l0=c.lat;
  const put=(a,b,wd,col,al,up)=>{if(q>=S.max)return;const dx=b[0]-a[0],dz=b[2]-a[2],l=Math.hypot(dx,dz)||1,sx=-dz/l*wd/2,sz=dx/l*wd/2;[[a,1],[b,1],[b,-1],[a,-1]].forEach(([p,g],k)=>{const oo=(q*4+k)*mb.st,fo=oo>>2;mb.f[fo]=p[0]+sx*g;mb.f[fo+1]=p[1]+up;mb.f[fo+2]=p[2]+sz*g;mb.b[oo+12]=0;mb.b[oo+13]=127;mb.b[oo+14]=0;mb.u[oo+16]=col[0];mb.u[oo+17]=col[1];mb.u[oo+18]=col[2];mb.u[oo+19]=Math.round(255*(k===0||k===3?al[0]:al[1]));});q++;};
  const pt=s=>{const u=(s+off)/st,k=Math.min(o.N-1,Math.floor(u)),f=clamp(u-k,0,1),i=o.I[k],j=o.I[k+1];let la=o.P.lat[i]+(o.P.lat[j]-o.P.lat[i])*f;const e=clamp((s-1)/bl,0,1);la=l0+(la-l0)*e*e*(3-2*e);
      if(pit!==null){const d=pit-here-s;if(d<90&&d>-40){const z=clamp((90-d)/90,0,1);la+=(sd*(T.W/2+1.5)-la)*z*z*(3-2*z);}}
      const x=T.pts[i][0]+(T.pts[j][0]-T.pts[i][0])*f+T.N[i][0]*la,z=T.pts[i][2]+(T.pts[j][2]-T.pts[i][2])*f+T.N[i][1]*la,y=surfAt({idx:i,segT:Math.min(0.999,f)})(la)+(T.rg?roughY(T,(i+f)*st,la):0);return {p:[x,y,z],k,i};};
  while(s<len&&q<S.max-2){const h=s<36?1.1:s<110?2.2:4.4,a=prev||pt(s),b=pt(Math.min(len,s+h)),i=a.i,tg=o.C[a.k];if(R.time-K.t[i]>1.5)K.c[i]=tg;else{const dd=R.time-K.t[i];K.c[i]+=clamp(tg-K.c[i],-dd*4.5,dd*4.5);}K.t[i]=R.time;
    const x=K.c[i],col=lineMix83(x),fade=z=>clamp((len-z)/(len*0.35),0,1)*clamp((z-1.5)/4,0,1),A0=0.6*fade(s),A1=0.6*fade(s+h),seg=Math.floor((here+s)/2.2);
    const hatch=x>1.5&&s<110&&seg%2===0,gap=x>0.5&&x<=1.5&&s<110&&seg%3===2;
    if(soft&&A0>0.03)put(a.p,b.p,0.92,[18,18,20],[A0*0.55,A1*0.55],0.03);
    if(!gap)put(a.p,b.p,0.62,hatch?[Math.min(255,col[0]+12),Math.round(col[1]*2.6),Math.round(col[2]*2.6)]:col,[A0,A1],0.045);
    prev=b;s+=h;}
  S.n=q;S.dirty=true;}
function lineDraw83(E,bw,bh){const S=R3.ln83;if(!S||!S.n)return;const gl=G3.gl;if(S.dirty){gl.bindBuffer(gl.ARRAY_BUFFER,S.mesh.vb);gl.bufferSubData(gl.ARRAY_BUFFER,0,new Uint8Array(S.mb.ab,0,S.n*4*S.mb.st));S.dirty=false;}
  const P=r3dUse('decal',E,bw,bh);gl.uniformMatrix4fv(P.u.u_model,false,m4());gl.depthMask(false);S.mesh.cnt=S.n*6;g3Draw(S.mesh);gl.depthMask(true);}
{const f0=r3dDispose;r3dDispose=function(){try{if(R3.ln83){g3Free(R3.ln83.mesh);R3.ln83=null;}}catch(e){errQuiet(e);}return f0.apply(this,arguments);};}
function lineBtn83(){const b=document.getElementById('rLine');if(!b)return;b.textContent=lineOn83()?'Траектория ✓':'Траектория';b.classList.toggle('off',!lineOn83());b.hidden=!(R&&R.mode==='drive'&&R.gl);}
{const b=document.getElementById('rLine');if(b)b.addEventListener('click',()=>{AU.on.line83=lineOn83()?'0':'1';auApply();lineBtn83();rMsg(lineOn83()?'ТРАЕКТОРИЯ: ЗЕЛЁНЫЙ — ГАЗ, ЖЁЛТЫЙ — БЕЗ ГАЗА, КРАСНЫЙ — ТОРМОЗ':'ТРАЕКТОРИЯ СКРЫТА',2.2);});}
{const f0=rNavUI;rNavUI=function(){const r=f0.apply(this,arguments);try{lineBtn83();}catch(e){errQuiet(e);}return r;};}
