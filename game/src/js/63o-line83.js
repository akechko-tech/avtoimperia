/* ================= 0.83: ИДЕАЛЬНАЯ ТРАЕКТОРИЯ НА ДОРОГЕ (ТЗ 83.14) =================
   Слово автора: «Для среднего и ниже уровней в гонке на трассе должна быть показана идеальная траектория цветом (красное — зона торможения,
   жёлтое — без газа, зелёная — газ). Подсветка динамичная, в зависимости от той скорости и авто, которое движется».
   • Линия — та, по которой едут лучшие соперники (pathOf82). Цвет — расчёт хода вперёд: от нынешней скорости этой машины, с её мощностью,
     тормозами, шинами, прижимной силой, водой и уклоном. Быстрее едешь — красное начинается раньше.
   • Знак «ТОРМОЗИ!» слушает тот же расчёт. Красная стрелка — с поперечной чертой, жёлтая — тонкая: различимо и без цвета.
   • «Юный магнат», «Лёгкая», «Норма» — включена; «Магнат», «Историк» — нет; выключатель — в меню заезда. */
const LN83={q:0.9,bd:0.8,sec:7,minM:80,maxM:420};
// 83.48 (слово автора 25 декабря: «в режиме то или иное и поменьше знак…, линия не сплошная, а прерывается, как указатель»): либо знак, либо стрелки
const HINT83=[['line','Стрелки на дороге'],['sign','Знак поворота'],['off','Без подсказок']];
function hintMode83(){const v=AU.on.hint83;return HINT83.some(x=>x[0]===v)?v:G&&['kids','easy','normal'].includes(G.diff)?'line':'sign';}
function lineOn83(){return hintMode83()==='line';}
function signOn83(){return hintMode83()==='sign';}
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
{const f0=paceNote;paceNote=function(F){const r=f0.apply(this,arguments);try{if(r&&F&&F.player&&R.mode==='drive'&&lineOn83()){const o=lineNow83(F);if(o){const k=Math.min(o.N,Math.ceil(Math.max(0,F.vx)*0.35/R.trk.step));let red=false,any=false;for(let q=0;q<=k;q++)if(o.C[q]===2)red=true;const z=Math.min(o.N,Math.ceil((r.dist+4)/R.trk.step));let mn=1e9;for(let q=0;q<=Math.min(o.N,z+Math.ceil(60/R.trk.step));q++)mn=Math.min(mn,o.Vc[q]);if(mn>r.vc*1.45)return r;/* линия спрямляет этот изгиб — у знака своё мнение */for(let q=0;q<=z;q++)if(o.C[q])any=true;
      r.lvl=red?'bad':any&&F.vx>r.vc*1.04?'warn':'ok';}}}catch(e){errQuiet(e);}return r;};}
// ---------- полоса ----------
const LN83_COL=[[62,214,96],[250,204,52],[255,84,60]];
function lineMix83(x){const a=Math.floor(clamp(x,0,1.999)),f=clamp(x,0,2)-a;return [0,1,2].map(q=>Math.round(LN83_COL[a][q]+(LN83_COL[a+1][q]-LN83_COL[a][q])*f));}
function lineMesh83(){const S=R3.ln83;if(S)return S;const max=460,mb=new MB();mb.grow(max*4);mb.n=max*4;for(let q=0;q<max;q++){const a=q*4;mb.ix.push(a,a+1,a+2,a,a+2,a+3);}const o={max,mb,mesh:g3Mesh(mb,true),n:0};o.mesh.cnt=0;return R3.ln83=o;}
function lineBuild83(dt){const c=R.me,T=R3.T;if(!c||R.mode!=='drive'||!R3.on||R.film||R.replay||!lineOn83()||c.dnf||c.fin!==null||c.pitRail||R.t<-1){if(R3.ln83)R3.ln83.n=0;return;}
  const o=lineNow83(c),S=lineMesh83(),mb=S.mb,st=T.step,n=T.n;if(!o){S.n=0;return;}const K=T.lc83||(T.lc83={c:new Float32Array(n),t:new Float32Array(n).fill(-9)}),v=Math.max(0,c.vx);
  const len=Math.min(o.look,(o.N-2)*st),off=(c.segT||0)*st,snow=/snow|salt|beach|sand/.test(T.cfg.terr),soft=snow||/dirt|mud|mount|macadam/.test(T.cfg.terr);let q=0;const s=2.6;
  const pit=c.pitCall&&T.pit&&T.pl?((T.pl.sIn!==undefined?T.pl.sIn:0)):null,sd=T.pit&&T.pit.sd||1,here=T.closed?(((c.prog%T.len)+T.len)%T.len):c.prog,bl=Math.max(14,v*1.3),l0=c.lat;
  // четырёхугольник по четырём точкам: цвет и плотность у всей стрелки одни
  const quad=(V,col,al,up)=>{if(q>=S.max)return;for(let k=0;k<4;k++){const p=V[k],oo=(q*4+k)*mb.st,fo=oo>>2;mb.f[fo]=p[0];mb.f[fo+1]=p[1]+up;mb.f[fo+2]=p[2];mb.b[oo+12]=0;mb.b[oo+13]=127;mb.b[oo+14]=0;mb.u[oo+16]=col[0];mb.u[oo+17]=col[1];mb.u[oo+18]=col[2];mb.u[oo+19]=Math.round(255*al);}q++;};
  const pt=(s,w)=>{const u=Math.max(0,s+off)/st,k=Math.min(o.N-1,Math.floor(u)),f=clamp(u-k,0,1),i=o.I[k],j=o.I[k+1];let la=o.P.lat[i]+(o.P.lat[j]-o.P.lat[i])*f;const e=clamp((s-1)/bl,0,1);la=l0+(la-l0)*e*e*(3-2*e);
      if(pit!==null){const d=pit-here-s;if(d<90&&d>-40){const z=clamp((90-d)/90,0,1);la+=(sd*(T.W/2+1.5)-la)*z*z*(3-2*z);}}
      la+=w||0;const x=T.pts[i][0]+(T.pts[j][0]-T.pts[i][0])*f+T.N[i][0]*la,z=T.pts[i][2]+(T.pts[j][2]-T.pts[i][2])*f+T.N[i][1]*la,y=surfAt({idx:i,segT:Math.min(0.999,f)})(la)+(T.rg?roughY(T,(i+f)*st,la):0);return {p:[x,y,z],k,i};};
  // стрелка остриём вперёд: hw — половина ширины, L — длина усов, th — толщина, m — запас тёмной обводки
  const arrow=(z,hw,L,th,col,al,up,m)=>{const A=pt(z+L+m,0).p,B=pt(z+L-th-m*1.6,0).p;for(const g of [1,-1]){const w=g*(hw+m);const c1=pt(z+m,w).p,c2=pt(z-th-m*1.6,w).p;quad(g<0?[A,c1,c2,B]:[B,c2,c1,A],col,al,up);}};/* обход — в одну сторону, иначе один ус отсекается */
  // стрелки стоят на своих местах дороги, а не едут с машиной: через 9 м вблизи, дальше — через 18 и 36; вытянуты вдоль дороги, иначе с высоты камеры видна чёрточка
  const G0=9;let m=Math.ceil((here+s)/G0);for(;q<S.max-8;m++){const z=m*G0-here;if(z>=len)break;const lod=z>170?4:z>75?2:1;if(m%lod)continue;
    const a=pt(z,0),i=a.i,tg=o.C[a.k];if(R.time-K.t[i]>1.5)K.c[i]=tg;else{const dd=R.time-K.t[i];K.c[i]+=clamp(tg-K.c[i],-dd*4.5,dd*4.5);}K.t[i]=R.time;
    const x=K.c[i],col=lineMix83(x),al=0.78*clamp((len-z)/(len*0.35),0,1)*clamp((z-1.5)/4,0,1),k=1+clamp((z-30)/140,0,1)*2.2,hw=0.75*Math.pow(k,0.72),L=2.6*k,th=(x>0.5&&x<=1.5?0.95:1.7)*k;if(al<0.02)continue;
    if(z<95)arrow(z,hw,L,th,[14,16,18],al*(soft?0.6:0.34),0.03,0.09*k);arrow(z,hw,L,th,col,al,0.045,0);
    if(x>1.5){const w=hw,f=z+L+0.7*k;quad([pt(f,-w).p,pt(f+0.9*k,-w).p,pt(f+0.9*k,w).p,pt(f,w).p],col,al,0.045);}}
  S.n=q;S.dirty=true;}
function lineDraw83(E,bw,bh){const S=R3.ln83;if(!S||!S.n)return;const gl=G3.gl;if(S.dirty){gl.bindBuffer(gl.ARRAY_BUFFER,S.mesh.vb);gl.bufferSubData(gl.ARRAY_BUFFER,0,new Uint8Array(S.mb.ab,0,S.n*4*S.mb.st));S.dirty=false;}
  const P=r3dUse('decal',E,bw,bh);gl.uniformMatrix4fv(P.u.u_model,false,m4());gl.depthMask(false);S.mesh.cnt=S.n*6;g3Draw(S.mesh);gl.depthMask(true);}
{const f0=r3dDispose;r3dDispose=function(){try{if(R3.ln83){g3Free(R3.ln83.mesh);R3.ln83=null;}}catch(e){errQuiet(e);}return f0.apply(this,arguments);};}
function lineBtn83(){const b=document.getElementById('rLine');if(!b)return;const m=hintMode83();b.innerHTML=`<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M15 20v-8a3 3 0 0 0-3-3H6m3-3.5L5 9l4 3.5" fill="none" stroke="${m==='sign'?'#efe8d6':'rgba(239,232,214,.28)'}" stroke-width="2.2"/><path d="M17.5 9l3-3.2 3 3.2M17.5 15.5l3-3.2 3 3.2M17.5 22l3-3.2 3 3.2" transform="translate(-1 -1)" stroke="${m==='line'?'#3ed660':'rgba(239,232,214,.28)'}" stroke-width="2.6" fill="none"/></svg>`;b.classList.toggle('off',hintMode83()==='off');b.hidden=!(R&&R.mode==='drive');}
function hintSet83(m){AU.on.hint83=m;auApply();lineBtn83();}
{const b=document.getElementById('rLine');if(b)b.addEventListener('click',()=>{const k=HINT83.findIndex(x=>x[0]===hintMode83()),n=HINT83[(k+1)%HINT83.length];hintSet83(n[0]);rMsg(({sign:'ЗНАК ПОВОРОТА',line:'СТРЕЛКИ НА ДОРОГЕ: ЗЕЛЁНЫЙ — ГАЗ, ЖЁЛТЫЙ — БЕЗ ГАЗА, КРАСНЫЙ — ТОРМОЗ',off:'БЕЗ ПОДСКАЗОК'})[n[0]],2.2);});}
{const f0=rNavUI;rNavUI=function(){const r=f0.apply(this,arguments);try{lineBtn83();}catch(e){errQuiet(e);}return r;};}
ACT.hint83=d=>{hintSet83(d.v);openSettings();};
{const f0=gasSetHTML83;gasSetHTML83=function(){const m=hintMode83();return `<div class="label" style="margin-top:14px">Подсказки на трассе</div><div class="btns" style="margin-top:6px">${HINT83.map(([k,l])=>`<button class="btn ${m===k?'primary':''}" data-act="hint83" data-v="${k}">${l}</button>`).join('')}</div><p class="small muted" style="margin-top:4px">Знак — направление и скорость следующего поворота, а если повороты идут подряд — всей серии. Стрелки лежат на дороге по лучшей траектории: зелёные — газ, жёлтые — без газа, красные с чертой — тормоз.</p>`+f0.apply(this,arguments);};}
// ---------- серия: повороты, идущие подряд за ближайшим ----------
// список поворотов впереди: [направление (+1 — налево), скорость, метров до входа, метров до выхода]
function turnsAhead83(F,max){const T=R.trk,n=T.n,st=T.step,cl=!!T.closed,P=typeof pathOf82==='function'?pathOf82(T,0).K:null,BK=typeof bank82==='function'?bank82(T):null,mu=roadMuAt(T,F.idx)*F.grip*twAll(F)*PACE_MU,mg=mu*GRAV,aK=F.aK82||0,vt=Math.max(6,F.vtop||20),kT=Math.max(1/420,mg*(1+aK*vt*vt)/(vt*vt*0.94)),D=Math.ceil(700/st),off=(F.segT||0)*st,L=[];let s=null;
  const end=d=>{if(!s)return;const kq=s.k-mg*aK*0.85,vc=kq>1e-5?Math.sqrt(mg/kq):1e3;if(vc<vt*0.95&&(d-s.d)*st>4)L.push([s.g,vc,s.d*st-off,d*st-off]);s=null;};
  for(let d=0;d<D&&L.length<max;d++){let j=F.idx+d;if(cl)j%=n;else if(j>=n)break;const k=(P?-P[j]:T.K[j])/(BK?BK.F[j]:1),a=Math.abs(k),g=k<0?-1:1;if(s){if(g===s.g&&a>kT*0.47){if(a>s.k)s.k=a;continue;}end(d);if(L.length>=max)break;}if(a>kT)s={g,k:a,d};}
  return L;}
// серия, начинающаяся знаком pn: следующие, до двух, пока между выходом и входом меньше полутора секунд хода (не меньше 45 м)
function chain83(F,pn){const A=turnsAhead83(F,6);let i=A.findIndex(x=>x[0]===pn.dir&&Math.abs(x[2]-pn.dist)<Math.max(14,R.trk.step*2.5));if(i<0)return [];const o=[];
  while(o.length<2&&A[i+1]&&A[i+1][2]-A[i][3]<Math.max(45,A[i][1]*1.5)){i++;o.push({dir:A[i][0],kmh:Math.max(5,Math.round(A[i][1]*3.6/5)*5)});}return o;}
{const f0=raceAssistHUD;raceAssistHUD=function(){const r=f0.apply(this,arguments);try{const el=document.getElementById('rNote');if(!el||!el.classList)return r;el.classList.toggle('hid83',!signOn83());if(el.hidden||!signOn83()||!R.me)return r;const pn=paceNote(R.me),L=pn?chain83(R.me,pn):[],sig=L.map(x=>x.dir+'|'+x.kmh).join(',');
      let q=el.querySelector('.nx83');if(!q&&el.insertBefore&&L.length){q=document.createElement('i');q.className='nx83';el.insertBefore(q,el.lastChild);}if(q&&q.dataset.s!==sig){q.dataset.s=sig;q.hidden=!L.length;q.innerHTML=L.map(x=>`<em>${x.dir>0?'↰':'↱'} ${x.kmh}</em>`).join('');}}catch(e){errQuiet(e);}return r;};}
