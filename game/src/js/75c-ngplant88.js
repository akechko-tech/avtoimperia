/* ================= 0.88 (праздник): ЗАВОД — снег, ёлка с огнями у ворот, гирлянда на воротах и ограде =================
   В новогодние дни по дате устройства и в декабре партии. Снег на земле и крышах, свет в окнах — уже есть в сцене (sea: 'w'),
   здесь — ёлка, огни и падающий снег. В Индии и других странах без зимы снега нет, ёлка с огнями — есть. */
const ngPlantOn88=s=>!(AU.on&&AU.on.ng88===false)&&ngForce88()!==0&&(ngOn88()||!!s&&s.m===11);
{const f0=plantState;plantState=function(s){const S=f0.apply(this,arguments);try{if(ngPlantOn88(s)){S.ng=1;if(!NO_SNOW[s.country])S.sea='w';}}catch(e){errQuiet(e);}return S;};}
{const f0=plgMood;plgMood=function(S){return S&&S.ng&&!S.war?'evening':f0.apply(this,arguments);};}
// синие сумерки: солнце низкое и слабое, снег голубой, огни видны
{const f0=plgEnv;plgEnv=function(S,mood){const E=f0.apply(this,arguments);if(!S||!S.ng||S.war)return E;const m=(v,k)=>v.map((q,i)=>q*k[i]);E.sunC=m(E.sunC,[.42,.4,.46]);E.skyC=m(E.skyC,[.62,.78,1.12]);E.gndC=m(E.gndC,[.6,.7,.95]);E.hzC=m(E.hzC,[.62,.72,1]);E.zeC=m(E.zeC,[.5,.62,.95]);E.exp*=.92;E.envK=(E.envK===undefined?.78:E.envK)*.7;E.lamp=.3;return E;};}
function ngFir88(M,x,z,H,snow){const n=18,T=6;mTube(M,[[x,0,z],[x,H*.16,z]],[H*.035,H*.03],8,'#4a3424','wood');
  for(let i=0;i<T;i++){const y0=H*(.1+i*.142),R=H*.25*(1-i/T*.86),h=H*.25,ring=(r,y,j)=>{const o=[];for(let k=0;k<n;k++){const a=k/n*Math.PI*2+i*.4,q=k%2?1:.76;o.push([x+Math.cos(a)*r*(j?q:1),y-(j&&k%2?H*.014:0),z+Math.sin(a)*r*(j?q:1)]);}return o;};
    mGrid(M,[ring(R*.55,y0+H*.012,0),ring(R,y0,1),ring(R*.5,y0+h*.5,0),ring(.02,y0+h,0)],i%2?'#2d6b43':'#24593a','cloth',{wrap:true,ref:(c)=>[x,y0+h*.2,z]});
    if(snow)mGrid(M,[ring(R*.86,y0+H*.022,1),ring(R*.55,y0+h*.44+H*.006,0),ring(R*.36,y0+h*.62+H*.006,0)],'#eef4fb','cloth',{wrap:true,ref:()=>[x,y0,z]});}
  const s=H*.045,y=H*.985;for(let k=0;k<5;k++){const a=k/5*Math.PI*2+Math.PI/2,b=a+Math.PI/5,c=a-Math.PI/5,P=(q,r)=>[x+Math.cos(q)*r,y+Math.sin(q)*r,z];mFace(M,[P(a,s*1.7),P(b,s*.7),[x,y,z-.1],P(c,s*.7)],'#ffd24a','metal',[x,y,z+1],1);}}
const NGL88=[[255,60,40],[255,180,40],[50,215,90],[60,140,255],[255,90,190]];
{const f0=plgLayout;plgLayout=function(S){const L=f0.apply(this,arguments);if(!S||!S.ng)return L;try{const M=new Mesh(),gx=L.gx,z=-5.5,snow=S.sea==='w',H=S.sz>=1?15:12.5,tx=gx-14.5,tz=-1.6,ng=L.ng={l:[],snow};
    ngFir88(M,tx,tz,H,snow);let k=0;const add=(x,y,zz,s)=>{ng.l.push({p:[x,y,zz],c:NGL88[k%5],ph:k*1.7,s:s||.9});k++;};
    for(let i=0;i<46;i++){const t=(i+.5)/46,a=i*2.3999,r=H*.245*(1-t*.93)+.35;add(tx+Math.cos(a)*r,H*(.13+t*.8),tz+Math.sin(a)*r,.8);}ng.star=[tx,H*.985,tz-.2];
    // ворота: хвойная гирлянда по арке и столбам, огни дугами; дальше — по ограде
    const swag=(x0,x1,y,sg,n,g)=>{const P=[];for(let i=0;i<=n;i++){const t=i/n;P.push([x0+(x1-x0)*t,y-4*sg*t*(1-t),z-.26]);}if(g)mTube(M,P,g,5,'#2b6a3f','cloth');for(let i=0;i<n;i++){const t=(i+.5)/n;add(x0+(x1-x0)*t,y-4*sg*t*(1-t)-.12,z-.4,.75);}};
    swag(gx-3.8,gx-1.27,4.95,.42,5,.13);swag(gx-1.27,gx+1.27,4.95,.42,5,.13);swag(gx+1.27,gx+3.8,4.95,.42,5,.13);[-3.8,3.8].forEach(d=>{const P=[];for(let i=0;i<=6;i++)P.push([gx+d+(i%2?.12:-.12),.3+i*.75,z-.22]);mTube(M,P,.11,5,'#2b6a3f','cloth');[1,2.2,3.4].forEach(y=>add(gx+d,y,z-.42,.75));});
    for(let x=gx-9;x>L.X0+2&&x>gx-40;x-=6)swag(x-5.6,x,2.35,.3,3,.05);for(let x=gx+9;x<L.X1-12&&x<gx+46;x+=6)swag(x,x+5.6,2.35,.3,3,.05);
    L.it.push({M,k:'ng88'});}catch(e){errQuiet(e);}return L;};}
// огни и снег — одним набором спрайтов поверх кадра завода
{const f0=plgDraw;plgDraw=function(W,H){f0.apply(this,arguments);const sc=PLG.sc,ng=sc&&sc.L&&sc.L.ng;if(!ng)return;const gl=G3.gl,C=G3.cache,I=PLG.ngI&&PLG.ngG===gl?PLG.ngI:(PLG.ngG=gl,PLG.ngI=g3Inst(420,2,G3.quadC)),d=I.data,t=PLG.t;let n=0;
  const put=(x,y,z,s,c,a)=>{if(n>=I.max)return;const o=n*8;d[o]=x;d[o+1]=y;d[o+2]=z;d[o+3]=s;d[o+4]=c[0]/255;d[o+5]=c[1]/255;d[o+6]=c[2]/255;d[o+7]=a;n++;};
  if(ng.snow&&!REDUCE){const L=sc.L,w=L.X1-L.X0+40,dz=L.zMax+30;for(let i=0;i<170;i++){const u=(i*.61803)%1,v=(i*.41421)%1,q=(i*.73205)%1,y=44-((t*(1.6+q*1.6)+v*44)%44);put(L.X0-20+u*w+Math.sin(t*.5+i)*1.4,y,-24+((i*.27)%1)*dz*.7,.55+q*.4,[255,255,255],.85);}}
  const n1=n;ng.l.forEach(l=>{const b=REDUCE?1:.62+.38*Math.sin(t*2.1+l.ph);put(l.p[0],l.p[1],l.p[2],l.s*4.4,l.c,-.36*b);put(l.p[0],l.p[1],l.p[2],l.s*1.5,[Math.min(255,l.c[0]+8),Math.min(255,l.c[1]+8),Math.min(255,l.c[2]+8)],-.95*b);});
  put(ng.star[0],ng.star[1],ng.star[2],6.5,[255,205,90],-.6);
  const fw=PLG.eye,V=PLG.VP,yaw=sc.cam.yaw+PLG.yaw,pit=clamp(sc.cam.pit+PLG.pit,.1,.75),f=[-Math.sin(yaw)*Math.cos(pit),-Math.sin(pit),-Math.cos(yaw)*Math.cos(pit)],rt=v3n(v3x([0,1,0],f)),up=v3x(f,rt);
  gl.enable(gl.DEPTH_TEST);gl.enable(gl.BLEND);gl.disable(gl.CULL_FACE);const Pp=plgUse('part',W,H);gl.uniform3fv(Pp.u.u_camR,rt);gl.uniform3fv(Pp.u.u_camU,up);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,C.puff||(C.puff=g3Tex(r3dPuff(),{cs:true,ct:true})));gl.uniform1i(Pp.u.u_tex,1);gl.activeTexture(gl.TEXTURE0);
  gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);g3InstDraw(I,n);gl.depthMask(true);gl.disable(gl.BLEND);gl.bindVertexArray(null);};}
