/* ================= 0.83 · 83.20 и 83.36: МОНЦА ДО 1972 ГОДА =================
   Было: дорожное кольцо 1957–1971 — на нынешней карте («Лесмо» радиусом 61 и 29 м, круг 1:43 вместо 1:26–1:31); полный круг 1955–1961 начинался с виражей,
   1000 км 1965–1969 шли по карте 1961 года без шикан, 9,9 км вместо 10,1, а дорога и вираж пересекались на одном уровне.
   Стало: три карты из прямых и дуг (tools/gen_monza83.js): m83r_monza57 — дорожное кольцо 5,75 км; m83r_monza55 — сначала дорога, потом виражи; m83r_monza65 — то же
   с шиканой перед каждым виражом, 10,1 км. Северный вираж проходит над дорогой на 6 м. На прямой боксов — две полосы: с «Параболики» на северный вираж идут правой,
   с южного виража на «Курва Гранде» — левой. Боксы на полном круге — слева: справа лежит вторая полоса (упрощение; в жизни они справа). */
const MONZA83=[{re:/Monza/i,y0:1955,y1:1961,lapMin:9,id:'m83r_monza55',loop:1},{re:/Monza/i,y0:1962,y1:1971,lapMin:9,id:'m83r_monza65',loop:1},{re:/Monza/i,y0:1955,y1:1971,lapMin:5,lapMax:7,id:'m83r_monza57',loop:1}];
REAL_PLACE81.unshift(...MONZA83);
REAL_YEAR81.unshift({map:'monza',y0:1955,y1:1961,lap:[9.5,10.5],id:'m83r_monza55',why:'Монца 1955–1961: дорожное кольцо и виражи, 10 км'},{map:'monza',y0:1962,y1:1971,lap:[9.5,10.5],id:'m83r_monza65',why:'Монца 1965–1969: дорожное кольцо, шиканы и виражи, 10,1 км'},
  {map:'monza',y0:1955,y1:1971,lap:[5.4,6.1],id:'m83r_monza57',why:'Монца 1955–1971: дорожное кольцо без шикан, 5,75 км'});
Object.assign(PITLOC81,{m83r_monza57:{sd:-1,s0:-370,s1:370},m83r_monza55:{sd:1,s0:-230,s1:330},m83r_monza65:{sd:1,s0:-230,s1:330}});
const MZT83=[[45.6300,9.2836,'Курва Гранде'],[45.6313,9.2960,'Лесмо 1'],[45.6285,9.2968,'Лесмо 2'],[45.6219,9.2852,'Виалоне'],[45.6122,9.2822,'Параболика']],MZB83=[[45.6257,9.2869,'северный вираж'],[45.6100,9.2852,'южный вираж']];
Object.assign(TURN83,{m83r_monza57:MZT83,m83r_monza55:MZT83.concat(MZB83),m83r_monza65:MZT83.concat(MZB83)});
/* ---------- виражи: часть круга с уклоном ---------- */
const BANKDEG83=30;   // бетонный вираж Монцы — до 38° у верха (по памяти); по полосе хода — около 30°
function bankPart83(T){const D=T&&T.real&&T.real.d;if(!D||!D.bank83)return null;const n=T.n,m=D.pts.length,B=new Float32Array(n),F=new Float32Array(n).fill(1),tg=Math.tan(BANKDEG83*Math.PI/180),w=Math.round(64/T.step);
  for(const [a,b] of D.bank83){const i0=Math.round(a/m*n),i1=Math.round(b/m*n);for(let i=i0-w;i<=i1+w;i++){const q=i<i0?1+(i-i0)/w:i>i1?1-(i-i1)/w:1,s=q*q*(3-2*q),k=((i%n)+n)%n;B[k]=Math.max(B[k],tg*s);}}
  let sum=0,km=0;for(let i=0;i<n;i++){if(B[i]>0){F[i]=Math.min(2.6,(1+B[i]/.9)/Math.max(.2,1-.9*B[i]));sum+=T.K[i];}km=Math.max(km,Math.abs(T.K[i])/F[i]);}return {B,F,sd:sum>0?-1:1,deg:BANKDEG83,km,part:1};}
{const f0=bank82;bank82=function(T){if(T&&T.bank82===undefined&&T.real&&T.real.d&&T.real.d.bank83)return T.bank82=bankPart83(T);return f0.apply(this,arguments);};}
{const f0=r3dBank;r3dBank=function(T){const b=T&&T.real&&T.real.d&&T.real.d.bank83?bank82(T):null;if(!b)return f0.apply(this,arguments);const o=new Float32Array(T.n);for(let i=0;i<T.n;i++)o[i]=b.sd*b.B[i]*.8;return o;};}
// этапы серий: карта записана в строке этапа — ставим карту своих лет
for(const r of SER81_R){const v=r[5]||r[4]||'',y=r[1],L=r[14]||0;if(!/Monza/i.test(v)||y<1955||y>1971)continue;const q=MONZA83.find(q=>y>=q.y0&&y<=q.y1&&L>=q.lapMin&&(!q.lapMax||L<q.lapMax));if(q){r[15]=q.id;r[16]=0;}}
// облик: гоночная трасса в королевском парке — без осевой, деревень и столбов
{const f0=trackCfg;trackCfg=function(rc){const c=f0.apply(this,arguments);try{if(/^m83r_monza/.test(realIdOf(rc)||'')){c.town=false;c.noln83=1;c.park=1;}}catch(e){errQuiet(e);}return c;};}
/* ---------- эстакада: дорога проходит под виражом ----------
   Проезд под полотном у земли уже есть (низ земли — по нижней дороге); здесь — плита снизу, боковины с парапетом и бетонные устои. */
// карты, где трасса проходит над собой, а высоты сняты со спутника (мост и дорога под ним — почти вровень): верхний проход поднимаем, нижний опускаем
const OVER83=/^(m81c_suzuka|m81s_suzuka|m81s_suzuka_east_circuit_3470|m81_monza_1922)$/;
function overMap83(D){if(D._ov83)return D._ov83;const P=D.pts,n=P.length;let q=null;for(let a=0;a<n&&!q;a++)for(let b=a+20;b<n;b++){if(n-b+a<20)continue;const A=P[a],B=P[b];if(Math.abs(A[0]-B[0])>90||Math.abs(A[1]-B[1])>90)continue;const A2=P[(a+1)%n],B2=P[(b+1)%n],den=(A2[0]-A[0])*(B2[1]-B[1])-(A2[1]-A[1])*(B2[0]-B[0]);if(Math.abs(den)<1900)continue;
      const t=((B[0]-A[0])*(B2[1]-B[1])-(B[1]-A[1])*(B2[0]-B[0]))/den,u=((B[0]-A[0])*(A2[1]-A[1])-(B[1]-A[1])*(A2[0]-A[0]))/den;if(t>=0&&t<1&&u>=0&&u<1){q=[a,b];break;}}
  if(!q)return D._ov83=D;const [lo,hi]=P[q[0]][2]<P[q[1]][2]?q:[q[1],q[0]],m=(P[lo][2]+P[hi][2])/2,N=P.map(p=>p.slice()),put=(c,h,w,f)=>{for(let i=-w;i<=w;i++){const k=((c+i)%n+n)%n,z=Math.abs(i)<=f?1:.5+.5*Math.cos(Math.PI*(Math.abs(i)-f)/(w-f));N[k][2]=Math.round(N[k][2]*(1-z)+h*z);}};put(lo,m-24,24,3);put(hi,m+38,30,4);
  const o=Object.assign({},D,{pts:N,over83:{lo,hi},_ov83:undefined});delete o._wm;return D._ov83=o;}
{const f0=realData;realData=function(rc){const D=f0.apply(this,arguments);try{return D&&D.closed&&OVER83.test(D.id||'')?overMap83(D):D;}catch(e){errQuiet(e);return D;}};}
function overIdx83(T){if(!T||!T.closed)return null;if(T.over83!==undefined)return T.over83;const D=T.real&&T.real.d;let O=D&&D.over83;
  if(!O)return T.over83=null;const f=T.n/D.pts.length;let a=Math.round(O.lo*f),b=Math.round(O.hi*f),bd=1e9,r=null;
  for(let i=a-8;i<=a+8;i++)for(let j=b-8;j<=b+8;j++){const p=T.pts[(i+T.n)%T.n],q=T.pts[(j+T.n)%T.n],d=Math.hypot(p[0]-q[0],p[2]-q[2]);if(d<bd){bd=d;r=[(i+T.n)%T.n,(j+T.n)%T.n];}}return T.over83={lo:r[0],hi:r[1]};}
{const f0=buildTrack;buildTrack=function(){const trk=f0.apply(this,arguments);try{const O=overIdx83(trk);if(O&&!trk.deck83){trk.deck83=1;const n=trk.n,ix=i=>((i%n)+n)%n,pc=trk.pts[O.lo];
      // у проезда — ни деревьев, ни щитов
      for(const c of [O.lo,O.hi])for(let d=-9;d<=9;d++){const i=ix(c+d);trk.spr[i]=(trk.spr[i]||[]).filter(it=>it.off===undefined);for(const o of (trk.segCol&&trk.segCol[i])||[])if(o.x<9e6&&Math.hypot(o.x-pc[0],o.z-pc[2])<40){o.x=1e7;o.z=1e7;}}
      // щиты и заборы верхнего прохода, попавшие на нижнюю дорогу (и наоборот)
      for(const [c,o] of [[O.hi,O.lo],[O.lo,O.hi]])for(let d=-45;d<=45;d++){const i=ix(c+d),p=trk.pts[i],N=trk.N[i];trk.spr[i]=trk.spr[i].filter(it=>{if(it.off===undefined&&it.wx===undefined)return true;const x=it.wx!==undefined?it.wx:p[0]+N[0]*it.off,z=it.wx!==undefined?it.wz:p[2]+N[1]*it.off;for(let k=-30;k<=30;k++){const q=trk.pts[ix(o+k)];if(Math.hypot(q[0]-x,q[2]-z)<trk.W/2+6)return false;}return true;});}
      // отбойники, сетка и щиты вдоль круга: у проезда — разрыв, чужая дорога — чистая
      const Q=trk.dress82;if(Q&&Q.runs){const cl=(i,sd,off)=>{for(const [c,w] of [[O.hi,8],[O.lo,7]]){let d=Math.abs(i-c);d=Math.min(d,n-d);if(d<=w)return false;}const p=trk.pts[i],N=trk.N[i],x=p[0]+N[0]*sd*off,z=p[2]+N[1]*sd*off;for(const [c,o] of [[O.hi,O.lo],[O.lo,O.hi]]){let d=Math.abs(i-c);d=Math.min(d,n-d);if(d<=60)for(let k=-40;k<=40;k++){const q=trk.pts[ix(o+k)];if(Math.hypot(q[0]-x,q[2]-z)<trk.W/2+5)return false;}}return true;};
        const out=[];for(const r of Q.runs){const L=((r.i1-r.i0)%n+n)%n,of=k=>typeof r.off==='number'?r.off:r.off[Math.min(r.off.length-1,k)];let a=-1,cut=false;for(let k=0;k<=L;k++)if(!cl(ix(r.i0+k),r.sd,of(k))){cut=true;break;}if(!cut){out.push(r);continue;}
          for(let k=0;k<=L+1;k++){const g=k<=L&&cl(ix(r.i0+k),r.sd,of(k));if(g&&a<0)a=k;if(!g&&a>=0){if(k-1-a>=2)out.push(Object.assign({},r,{i0:ix(r.i0+a),i1:ix(r.i0+k-1),off:typeof r.off==='number'?r.off:r.off.slice(a,k)}));a=-1;}}}
        Q.runs=out;if(Q.items)Q.items=Q.items.filter(t=>{for(const c of [O.hi,O.lo]){let d=Math.abs(t.i-c);if(Math.min(d,n-d)<=14)return false;}return true;});}
      trk.spr[O.lo].push({t:'deck83',off:trk.W/2+3});}}catch(e){errQuiet(e);}return trk;};}
{const f0=r3dItem;r3dItem=function(it,i,mb){if(it.t!=='deck83')return f0.apply(this,arguments);try{const T=R3.T,O=overIdx83(T),n=T.n,ix=k=>((k%n)+n)%n,W=T.W,cc=[150,146,138],dk=[104,101,96],h=1.0,m=MID.stone,A=j=>{j=ix(j);const p=T.pts[j],N=T.N[j];return s=>[p[0]+N[0]*s,roadY(j,s),p[2]+N[1]*s];},dn=(p,d)=>[p[0],p[1]+d,p[2]];
    const e=W/2+.35;for(let k=-7;k<7;k++){const a=A(O.hi+k),b=A(O.hi+k+1),N=T.N[ix(O.hi+k)];mb.quad(dn(a(e),-h),dn(a(-e),-h),dn(b(-e),-h),dn(b(e),-h),[0,-1,0],dk,m);
      for(const s of [1,-1]){const o=[N[0]*s,0,N[1]*s],i0=s*(e-.35);mb.quad(dn(a(s*e),-h),dn(b(s*e),-h),dn(b(s*e),.75),dn(a(s*e),.75),o,cc,m);mb.quad(dn(a(i0),0),dn(b(i0),0),dn(b(i0),.75),dn(a(i0),.75),[-o[0],0,-o[2]],cc,m);mb.quad(dn(a(i0),.75),dn(b(i0),.75),dn(b(s*e),.75),dn(a(s*e),.75),[0,1,0],cc,m);}}
    // устои вдоль нижней дороги: от земли до плиты; ширина — по косому пересечению
    const t0=T.T[O.lo],t1=T.T[O.hi],sn=Math.max(.35,Math.abs(t0[0]*t1[1]-t0[1]*t1[0])),half=Math.ceil((W/2/sn+3)/T.step),pl=T.pts[O.lo],up=A(O.hi);
    const top=q=>{const q0=T.pts[O.hi],N=T.N[O.hi],s=clamp((q[0]-q0[0])*N[0]+(q[2]-q0[2])*N[1],-e,e);let bd=1e9,bj=O.hi;for(let k=-7;k<=7;k++){const p=T.pts[ix(O.hi+k)],d=Math.hypot(p[0]-q[0],p[2]-q[2]);if(d<bd){bd=d;bj=ix(O.hi+k);}}return A(bj)(s)[1]-h;};
    for(const s of [1,-1]){const off=s*(W/2+2.2),th=s*1.1;for(let k=-half;k<half;k++){const a=A(O.lo+k),b=A(O.lo+k+1),p=a(off),q=b(off),p2=a(off+th),q2=b(off+th),gy=Math.min(p[1],q[1])-.6,tp=top(p),tq=top(q),N=T.N[ix(O.lo+k)];
        mb.quad([p[0],gy,p[2]],[q[0],gy,q[2]],[q[0],tq,q[2]],[p[0],tp,p[2]],[-N[0]*s,0,-N[1]*s],cc,m);if(k===-half)mb.quad([p[0],gy,p[2]],[p2[0],gy,p2[2]],[p2[0],tp,p2[2]],[p[0],tp,p[2]],[-t0[0],0,-t0[1]],cc,m);if(k===half-1)mb.quad([q[0],gy,q[2]],[q2[0],gy,q2[2]],[q2[0],tq,q2[2]],[q[0],tq,q[2]],[t0[0],0,t0[1]],cc,m);}}void pl;void up;
  }catch(err){errQuiet(err);}};}
// машины на разных уровнях не сталкиваются
{const f0=carsCollide;carsCollide=function(A,B){const T=typeof R!=='undefined'&&R&&R.trk;if(T&&T.closed&&T.pts[A.idx]&&T.pts[B.idx]&&Math.abs(T.pts[A.idx][1]-T.pts[B.idx][1])>3.2){let d=Math.abs(A.idx-B.idx);d=Math.min(d,T.n-d);if(d>30)return 0;}return f0.apply(this,arguments);};}
