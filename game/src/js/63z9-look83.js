/* ===== 0.83 (ТЗ 83.9): МОНАКО И МОНЦА ПОХОЖИ НА СЕБЯ =====
   1. Монца и Имола — север Италии: лиственный парк и зелёная трава, а не выжженная равнина с соснами и кипарисами (набор 'itn').
   2. Монако — порт: у набережной нет домов между дорогой и водой, стоят парапет и яхты; со стороны горы — второй и третий ряд домов; ёлок и пустых
      жёлтых склонов нет; на площади — казино (по месту на карте, вид обобщённый).
   3. Облик «Формулы» 1968 года — по месяцу: до июня — без антикрыла (заднее появилось в Спа, 9 июня; по памяти, сверить). */
Object.assign(SCEN_SETS,{itn:Object.assign({},SCEN_SETS.it,{trees:['oak','plane','elm','oak','poplar'],alley:'plane',extra:['bush','hedge','fence','bush'],hills:'#6f8a5a',mount:0,flat:1}),
  mcn:Object.assign({},SCEN_SETS.mc,{hills:'#7f8f72'})});
const NIT83=/^(monza|m81_monza|m83r_monza|m81s_monza|m81_imola|m81c_imola|m81s_.*(imola|dino))/;
{const f0=trackCfg;trackCfg=function(rc){const c=f0.apply(this,arguments);try{const id=realIdOf(rc)||'';if(NIT83.test(id)&&c.host==='it'){c.host='itn';if(/monza/.test(id))c.park=1;}else if(/^m81_monaco/.test(id)&&c.host==='mc'){c.host='mcn';c.port83=1;}}catch(e){errQuiet(e);}return c;};}
// оттенок земли: снимок окрестностей Монако — крыши и асфальт, а не трава
{const f0=realData;realData=function(rc){const D=f0.apply(this,arguments);try{if(D&&!D.pal83&&/^m81_monaco/.test(D.id||'')){D.pal83=1;D.pal=Object.assign({},D.pal,{meadow:[60,68,52]});}}catch(e){errQuiet(e);}return D;};}
const HOUSE83=/^(villa|cafe|house_|pub|cottage|campanile|church)/;
function port83(T){if(!T.cfg.port83||!T.real||!T.real.wm||T.port83)return;T.port83=1;const n=T.n,st=T.step,W2=T.W/2,wet=(i,o)=>{const p=T.pts[i],N=T.N[i];return realWet(T,p[0]+N[0]*o,p[2]+N[1]*o)>.5;};
  // вода у дороги: сторона и расстояние (до 110 м), сглажено по 10 точкам
  const S=new Int8Array(n),D=new Float32Array(n);for(let i=0;i<n;i++)for(const s of [1,-1]){for(let d=16;d<=110;d+=6)if(wet(i,s*d)){if(!S[i]||d<D[i]){S[i]=s;D[i]=d;}break;}}
  // вода за другой улицей круга (бульвар над набережной) — не наша
  for(let i=0;i<n;i++){if(!S[i])continue;const p=T.pts[i],N=T.N[i];let x=0;for(let o=W2+6;o<D[i]+4&&!x;o+=5){const a=p[0]+N[0]*S[i]*o,b=p[2]+N[1]*S[i]*o;for(let k=0;k<n;k+=3){let d=Math.abs(k-i);d=Math.min(d,n-d);if(d*st<60)continue;const q=T.pts[k];if((q[0]-a)**2+(q[2]-b)**2<64){x=1;break;}}}if(x)S[i]=0;}
  const Y=T.real.wm.y,low=i=>T.pts[i][1]-Y<14;let ny=0,nr=0;
  // дом убран — убрано и его твёрдое тело (как в 41z4-dress82: далеко за край)
  const drop=(i,s)=>{T.spr[i]=T.spr[i].filter(it=>{if(!(HOUSE83.test(it.t)&&it.off*s>0))return true;const p=T.pts[i],N=T.N[i],x=p[0]+N[0]*it.off,z=p[2]+N[1]*it.off;for(const o of T.segCol&&T.segCol[i]||[])if(Math.hypot(o.x-x,o.z-z)<2.5){o.x=1e7;o.z=1e7;}return false;});};
  const near=(x,z,i)=>{let b=1e9;for(let k=0;k<n;k+=2){const p=T.pts[k];b=Math.min(b,(p[0]-x)**2+(p[2]-z)**2);}return Math.sqrt(b);};
  for(let i=0;i<n;i++){if(!S[i]||!low(i))continue;const s=S[i];drop(i,s);
    if(i%7===3&&!(T.tunAt&&T.tunAt[i])){const o=s*(D[i]+14+((i*37)%5)*9),p=T.pts[i],N=T.N[i],x=p[0]+N[0]*o,z=p[2]+N[1]*o;if(realWet(T,x,z)>.6&&near(x,z,i)>W2+16){T.spr[i].push({t:'yacht83',off:o,v:(i*13)%4,k:'y'});ny++;}}}
  // набережная: у тротуара — каменный парапет, сразу за ним вода (дальше — carveField); у боксов, трибун и в тоннеле её нет
  const Q=new Int8Array(n),busy=i=>{for(let k=-14;k<=14;k++){const q=((i+k)%n+n)%n;if(T.tunAt&&T.tunAt[q]||(T.spr[q]||[]).some(it=>/^(pits|stand|banner)$/.test(it.t)))return true;}return false;};
  for(let i=0;i<n;i++)if(S[i]&&low(i)&&D[i]<=74&&!busy(i))Q[i]=S[i];
  for(let i=0;i<n;i++)if(Q[i]){let L=1;for(let k=1;k<14&&Q[(i+k)%n]===Q[i];k++)L++;let M=0;for(let k=1;k<14&&Q[(i-k+n)%n]===Q[i];k++)M++;if(L+M<14)Q[i]=0;}
  T.quay83=Q;T.quayD83=D;let nq=0;for(let i=0;i<n;i++){if(!Q[i])continue;nq++;const s=Q[i],k=s>0?'L':'R';T.bar[i]=Object.assign({},T.bar[i]||{});T.bar[i][k]=Math.min(T.bar[i][k]||99,W2+2.6);T.spr[i]=T.spr[i].filter(it=>it.k==='R'||it.t==='yacht83'||it.t==='lamp'||it.t==='banner'||!(it.off*s>W2+2.4));T.spr[i].push({t:'quay83',off:s*(W2+3.6),v:0,k:'y'});
    if(i%5===1){const o=s*(W2+17+((i*29)%4)*8),p=T.pts[i],N=T.N[i];if(near(p[0]+N[0]*o,p[2]+N[1]*o,i)>W2+14){T.spr[i].push({t:'yacht83',off:o,v:(i*7)%4,k:'y'});ny++;}}}
  // гора домов: второй и третий ряд там, где воды рядом нет
  for(let i=4;i<n;i+=9)for(const s of [1,-1]){if(S[i]===s||T.tunAt&&T.tunAt[i])continue;for(const [o,m] of [[30,1],[52,2]]){if((i/9|0)%m)continue;const p=T.pts[i],N=T.N[i],x=p[0]+N[0]*s*(W2+o),z=p[2]+N[1]*s*(W2+o);if(realWet(T,x,z)>.05||near(x,z,i)<W2+16)continue;T.spr[i].push({t:'villa',off:s*(W2+o),v:(i+m)%3,k:'s'});nr++;}}
  // казино: ближайшая точка круга к площади
  {const Dd=T.real.d,kx=111195*Math.cos(Dd.ll0[0]*Math.PI/180),x=(7.4283-Dd.ll0[1])*kx-T.real.dx,z=(43.7392-Dd.ll0[0])*111195-T.real.dz;let b=1e9,j=-1;for(let i=0;i<n;i++){const p=T.pts[i],d=(p[0]-x)**2+(p[2]-z)**2;if(d<b){b=d;j=i;}}
    if(j>=0&&b<150*150){const p=T.pts[j],N=T.N[j],e=(x-p[0])*N[0]+(z-p[2])*N[1],s=e>=0?1:-1,o=s*Math.max(W2+24,Math.min(60,Math.abs(e)));for(let k=-9;k<=9;k++){drop(((j+k)%n+n)%n,s);}T.spr[j].push({t:'casino83',off:o,v:0,k:'s'});T.casino83=j;}}
  T.port83={yachts:ny,rows:nr,quay:nq};}
{const f0=carveField;carveField=function(T,F){const r=f0.apply(this,arguments);try{const Q=T.quay83;if(Q&&F&&F.I&&T.real&&T.real.wm){const y=T.real.wm.y-1.7;for(let q=0;q<F.nx*F.nz;q++){const i=F.I[q];if(i<0||!Q[i])continue;const p=T.pts[i],N=T.N[i];if(((F.x0+(q%F.nx)*F.S-p[0])*N[0]+(F.z0+Math.floor(q/F.nx)*F.S-p[2])*N[1])*Q[i]<=0||F.D[q]<T.W/2+6||F.D[q]>T.quayD83[i]+26)continue;if(F.H[q]>y)F.H[q]=y;if(F.G[q]>y)F.G[q]=y;}}}catch(e){errQuiet(e);}return r;};}
{const f0=buildTrack;buildTrack=function(){const T=f0.apply(this,arguments);try{port83(T);}catch(e){errQuiet(e);}return T;};}
// земля у предмета и рисунок
{const f0=r3dItem;r3dItem=function(it,i,mb){if(it.t!=='yacht83'&&it.t!=='casino83'&&it.t!=='quay83')return f0.apply(this,arguments);try{const T=R3.T,p=T.pts[i],N=T.N[i],t=T.T[i],x=p[0]+N[0]*it.off,z=p[2]+N[1]*it.off;
    if(it.t==='quay83'){const j=(i+1)%T.n,s=Math.sign(it.off),W2=T.W/2,q=(k,e,h)=>{const P=T.pts[k],M=T.N[k];return [P[0]+M[0]*s*e,P[1]+h,P[2]+M[1]*s*e];},yb=T.real.wm.y-1.8,lo=(k,e)=>{const v=q(k,e,0);v[1]=yb;return v;},c1=[176,170,156],c2=[142,136,124],pv=[150,146,138],m=MID.stone,No=[N[0]*s,0,N[1]*s],Ni=[-No[0],0,-No[2]],up=[0,1,0];
      mb.quad(q(i,W2+.1,.05),q(j,W2+.1,.05),q(j,W2+3.5,.12),q(i,W2+3.5,.12),up,pv,m);mb.quad(q(i,W2+3.5,.1),q(j,W2+3.5,.1),q(j,W2+3.5,.85),q(i,W2+3.5,.85),Ni,c1,m);mb.quad(q(i,W2+3.5,.85),q(j,W2+3.5,.85),q(j,W2+4,.85),q(i,W2+4,.85),up,c1,m);mb.quad(q(i,W2+4,.85),q(j,W2+4,.85),lo(j,W2+4.3),lo(i,W2+4.3),No,c2,m);return;}
    if(it.t==='yacht83'){const y=T.real.wm.y,a=Math.atan2(t[0],t[1])+(it.v-1.5)*.5,L=[9,13,18,11][it.v],w=L*.13,hull=['#f2f0ea','#f7f7f4','#e9ebec','#1f2f4a'][it.v],c=Math.cos(a),s=Math.sin(a),P=(u,h,v)=>[x+u*c+v*s,y+h,z-u*s+v*c],cc=hex2rgb(hull),m=MID.stone;
      // корпус: заострённый нос, борта вразвал
      const B=[[-w*.8,-L*.5],[-w,0],[-w*.7,L*.28],[0,L*.5],[w*.7,L*.28],[w,0],[w*.8,-L*.5]],H=L*.085;for(let k=0;k<B.length;k++){const A=B[k],q=B[(k+1)%B.length],nx=q[1]-A[1],nz=-(q[0]-A[0]),l=Math.hypot(nx,nz)||1,No=[-(nx*c+nz*s)/l,.15,-(-nx*s+nz*c)/l];mb.quad(P(A[0]*.82,-.3,A[1]*.94),P(q[0]*.82,-.3,q[1]*.94),P(q[0],H,q[1]),P(A[0],H,A[1]),No,cc,m);}
      for(let k=1;k<B.length-1;k++)mb.quad(P(B[0][0],H,B[0][1]),P(B[k][0],H,B[k][1]),P(B[k+1][0],H,B[k+1][1]),P(B[0][0],H,B[0][1]),[0,1,0],hex2rgb('#c9a877'),m);
      const bx=(u,h,v,hx,hh,hz,col)=>{const q=P(u,h,v);pBox(mb,q[0],q[1],q[2],hx,hh,hz,col,m,a);};bx(0,H,-L*.06,w*.55,L*.075,L*.17,'#f4f4f0');bx(0,H+L*.03,-L*.06,w*.57,L*.022,L*.172,'#24303a');
      if(it.v%2===0){const b=P(0,H,L*.1);pTrunk(mb,b[0],b[1],b[2],b[0],b[1]+L*1.05,b[2],.07,.04,'#d9d4c4',5,m);const e=P(0,H+L*.16,-L*.3);pTrunk(mb,b[0],b[1]+L*.16,b[2],e[0],e[1],e[2],.12,.1,'#2f5d9a',5,m);}else bx(0,H+L*.075,-L*.1,w*.4,L*.05,L*.08,'#ffffff');
      return;}
    // казино: светлый корпус, две башни с зелёными куполами, часы между ними
    const gy=groundAt(i,it.off)-.4,a=Math.atan2(-N[0]*Math.sign(it.off),-N[1]*Math.sign(it.off)),c=Math.cos(a),s=Math.sin(a),at=(u,v)=>[x+u*c+v*s,z-u*s+v*c],bx=(u,h,v,hx,hh,hz,col)=>{const q=at(u,v);pBox(mb,q[0],gy+h,q[1],hx,hh,hz,col,MID.stone,a);};
    bx(0,0,0,21,12,9,'#e9dcb8');bx(0,12,0,21.6,1.1,9.6,'#f6efdc');bx(0,0,9.6,7,8.5,1.6,'#f1e6c8');bx(0,8.5,9.8,7.6,.7,2,'#f6efdc');for(let k=-4;k<=4;k++)if(Math.abs(k)>1)bx(k*4.3,1.2,9.05,1.2,6.4,.14,'#4a5560');for(let k=-1;k<=1;k++)bx(k*4,.6,11.25,1.3,6,.12,'#39424c');
    for(const u of [-12,12]){bx(u,12,3,3.6,9,3.6,'#efe3c2');bx(u,21,3,4.1,.8,4.1,'#f6efdc');bx(u,14,6.65,1.1,4.4,.12,'#4a5560');const q=at(u,3);pBlob(mb,q[0],gy+22.6,q[1],3.5,4.2,3.5,'#6f9a86',()=>.5,1,MID.stone,0);pTrunk(mb,q[0],gy+25.6,q[1],q[0],gy+30,q[1],.35,.08,'#c9a24a',5,MID.stone);}
    bx(0,13,6,4,4.6,1,'#f1e6c8');bx(0,14.4,7.05,1.5,1.5,.12,'#fbfaf4');}catch(err){errQuiet(err);}};}
// лес за домами Монако — ни ёлок, ни рощ
{const f0=r3dMaps;r3dMaps=function(T){const r=f0.apply(this,arguments);try{if(T&&T.cfg&&T.cfg.port83)R3.forest=[];}catch(e){errQuiet(e);}return r;};}
// ---------- 1968 год: антикрылья — с июня ----------
function noWing83(y){if(!(y>=1968&&y<1969))return false;const rc=typeof R!=='undefined'&&R&&R.rc,m=rc&&rc.y===1968?rc.m:G&&G.y===1968?G.m:9;return m<5;}
{const f0=w80FormulaEra;w80FormulaEra=function(y){try{if(noWing83(y))return 'f62';}catch(e){errQuiet(e);}return f0.apply(this,arguments);};}
{const f0=modelSpec;modelSpec=function(md,prep,y){const S=f0.apply(this,arguments);try{if(S&&(S.style==='gp1912'||S.style==='gp1925')&&noWing83(S.y))S.y=1967;}catch(e){errQuiet(e);}return S;};}
